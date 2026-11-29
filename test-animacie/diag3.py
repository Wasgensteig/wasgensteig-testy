"""WebKit: ktorá časť rozšíreného rámika vsuvky posúva jej text (bez masky, len rozloženie)."""
import functools, http.server, io, sys, threading
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT, PORT, ENGINE = sys.argv[1], int(sys.argv[2]), sys.argv[3]


class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()

NASTAV = """(v) => { document.querySelectorAll('article ins.vsuvka').forEach(i => {
  const s = i.style, cs = getComputedStyle(i);
  if (!i.__pov) i.__pov = s.cssText;
  s.cssText = i.__pov; i.classList.remove('animacia-ramik');
  if (v === 'nic') return;
  i.classList.add('animacia-ramik');
  const m = {top: 15, right: 30, bottom: 25, left: 60}, okr = {top: cs.marginTop, right: cs.marginRight, bottom: cs.marginBottom, left: cs.marginLeft};
  const strany = {hore: ['top'], dole: ['bottom'], boky: ['left', 'right'], vsetko: ['top', 'right', 'bottom', 'left'],
                  hore_okraj: ['top'], vsetko_calc: ['top', 'right', 'bottom', 'left'], hore_ramik: ['top'], vsetko_ramik: ['top', 'right', 'bottom', 'left']}[v];
  strany.forEach(k => {
    if (k === 'left') s.setProperty('--anim-pl', m[k] + 'px');
    if (k === 'top') s.setProperty('--anim-pt', m[k] + 'px');
    if (v.endsWith('_ramik')) { s.setProperty('border-' + k, m[k] + 'px solid transparent'); s.setProperty('margin-' + k, 'calc(' + okr[k] + ' - ' + m[k] + 'px)'); return; }
    s.setProperty('padding-' + k, m[k] + 'px');
    if (v === 'hore_okraj') return;
    s.setProperty('margin-' + k, v === 'vsetko_calc' ? 'calc(' + okr[k] + ' - ' + m[k] + 'px)' : (parseFloat(okr[k]) - m[k]).toFixed(2) + 'px');
  });
}); }"""
GEO = """() => [...document.querySelectorAll('article ins.vsuvka')].map(i => { const g = document.createRange(); g.selectNodeContents(i); const o = g.getBoundingClientRect(); return [+(o.left).toFixed(4), +(o.top).toFixed(4)]; })"""
INFO = """() => { const i = document.querySelector('article .text-telo ins.vsuvka'), cs = getComputedStyle(i), t = getComputedStyle(i.parentElement);
  return {margin: [cs.marginTop, cs.marginRight, cs.marginBottom, cs.marginLeft], top: cs.top, fs: cs.fontSize, rodic_fs: t.fontSize, lh: t.lineHeight}; }"""


def snimka(page):
    return np.asarray(Image.open(io.BytesIO(page.locator("article").screenshot(animations="disabled"))).convert("RGB")).astype(np.int16)


with sync_playwright() as p:
    br = getattr(p, ENGINE).launch()
    for dpr in (2.0, 2.75):
        page = br.new_context(viewport={"width": 390, "height": 1600}, device_scale_factor=dpr, reduced_motion="reduce").new_page()
        for c in (19, 32):
            page.goto(f"http://127.0.0.1:{PORT}/anim/t{c}.html")
            page.wait_for_function("() => window.WasgensteigAnimacia && document.fonts.status === 'loaded'")
            page.wait_for_timeout(900)
            if c == 19 and dpr == 2.0:
                print("info", page.evaluate(INFO), flush=True)
            F = snimka(page); g0 = page.evaluate(GEO)
            for v in ("hore", "dole", "boky", "vsetko", "vsetko_calc", "hore_ramik", "vsetko_ramik"):
                page.evaluate(NASTAV, v); S = snimka(page); g1 = page.evaluate(GEO)
                if F.shape != S.shape:
                    print(f"{c}@{dpr:g} {v:13s}: iná výška stránky {S.shape} vs {F.shape}", flush=True); page.evaluate(NASTAV, "nic"); continue
                d = np.abs(F - S).max(axis=2)
                posun = max(max(abs(a[0] - b[0]), abs(a[1] - b[1])) for a, b in zip(g0, g1))
                print(f"{c}@{dpr:g} {v:13s}: rozdielne px {int((d > 0).sum()):6d} max {int(d.max()):3d} | najväčší posun textu {posun:.4f} px", flush=True)
                page.evaluate(NASTAV, "nic")
    br.close()
srv.shutdown()
