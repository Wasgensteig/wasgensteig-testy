"""Lomka a čiara: obrazovka vs. @media print (emulácia) – vypočítané ::after a obal farebných bodov v em od vrchu prvku."""
import functools, http.server, io, sys, threading
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT, PORT, ENGINE = sys.argv[1], int(sys.argv[2]), sys.argv[3]; STRANA = sys.argv[4] if len(sys.argv) > 4 else "t97"
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
DPR = 4
PRVKY = """() => [...document.querySelectorAll('article :is(.preciarknute, s, del)')].map((e, i) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e), a = getComputedStyle(e, '::after');
  return { i: i, lomka: e.classList.contains('lomka'), vo: !!e.closest('ins.vsuvka'), t: e.textContent.slice(0, 8), x: r.left, y: r.top, w: r.width, h: r.height, fs: parseFloat(cs.fontSize),
    lx: cs.getPropertyValue('--lomka-x').trim(), ls: cs.getPropertyValue('--lomka-s').trim(), ly: cs.getPropertyValue('--lomka-y').trim(), lv: cs.getPropertyValue('--lomka-v').trim(),
    vyska: cs.getPropertyValue('--vyska-ciary').trim(), after: [a.left, a.top, a.width, a.height, a.transform] }; })"""
with sync_playwright() as p:
    b = getattr(p, ENGINE).launch(); print(ENGINE, b.version)
    pg = b.new_page(viewport={"width": 700, "height": 900}, device_scale_factor=DPR, reduced_motion="reduce")
    pg.goto(f"http://127.0.0.1:{PORT}/anim/{STRANA}.html"); print(STRANA); pg.wait_for_function("() => document.fonts.status === 'loaded'"); pg.wait_for_timeout(1200)
    for media in ("screen", "print"):
        pg.emulate_media(media=media, reduced_motion="reduce"); pg.wait_for_timeout(300)
        for e in pg.evaluate(PRVKY):
            if not (e["lomka"] or e["t"].startswith("slovo")): continue
            clip = {"x": e["x"], "y": e["y"], "width": max(e["w"], 1), "height": e["h"]}
            S = np.asarray(Image.open(io.BytesIO(pg.screenshot(clip=clip))).convert("RGB")).astype(int)
            far = (S.max(axis=2) - S.min(axis=2)) > 60
            ys, xs = np.nonzero(far)
            obal = f"y {ys.min() / DPR / e['fs']:.3f}–{(ys.max() + 1) / DPR / e['fs']:.3f} em, x {xs.min() / DPR / e['fs']:.3f}–{(xs.max() + 1) / DPR / e['fs']:.3f} em, bodov {len(ys)}" if len(ys) else "nič"
            print(f"  {media:6} {e['i']:2} „{e['t']}“{' vsuvka' if e['vo'] else ''}{' lomka' if e['lomka'] else ''}: {obal} | fs {e['fs']} vyska {e['vyska']} lx {e['lx']} ls {e['ls']} ly {e['ly']} lv {e['lv']} | ::after {e['after']}", flush=True)
    b.close()
srv.shutdown()
