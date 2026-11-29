"""Kde kreslí prehliadač podčiarknutie (text-decoration) a kde pás v pozadí s rovnakou polohou? (text 96)"""
import functools, http.server, threading, io, sys, json
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
eng, root, port = sys.argv[1], sys.argv[2], int(sys.argv[3])
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Q, directory=root)); threading.Thread(target=srv.serve_forever, daemon=True).start()
def riadky(X):
    cerv = (X[:, :, 0] - X[:, :, 1] > 40) & (X[:, :, 0] - X[:, :, 2] > 30)
    sila = cerv.sum(1)
    return {int(y): int(sila[y]) for y in np.nonzero(sila > cerv.shape[1] * 0.2)[0]}
with sync_playwright() as p:
    b = getattr(p, eng).launch()
    for dpr in (2, 3):
        for sirka in (390, 820):
            ctx = b.new_context(viewport={"width": sirka, "height": 1200}, device_scale_factor=dpr, reduced_motion="reduce"); pg = ctx.new_page()
            pg.goto(f"http://127.0.0.1:{port}/anim/t96-bez.html"); pg.wait_for_function("() => document.fonts.status === 'loaded'"); pg.wait_for_timeout(700)
            el = pg.locator(".podciarknute").first
            info = pg.evaluate("""() => { const el = document.querySelector('.podciarknute'), cs = getComputedStyle(el), r = el.getBoundingClientRect();
              const s = document.createElement('span'); s.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; el.appendChild(s);
              const zl = s.getBoundingClientRect().top - r.top; s.remove();
              const c = document.createElement('canvas').getContext('2d'); c.font = cs.font; const m = c.measureText('hviezdam');
              return {top: r.top, h: r.height, fs: cs.fontSize, off: cs.textUnderlineOffset, th: cs.textDecorationThickness, zl, asc: m.fontBoundingBoxAscent, desc: m.fontBoundingBoxDescent}; }""")
            bb = el.bounding_box(); clip = {"x": bb["x"], "y": bb["y"], "width": bb["width"], "height": bb["height"] + 4}
            F = np.asarray(Image.open(io.BytesIO(pg.screenshot(clip=clip))).convert("RGB")).astype(int)
            fs = float(info["fs"][:-2]); zl = info["zl"]
            vys = {}
            for d in [x / 4 for x in range(-8, 9)]:
                y = zl + 0.15 * fs + d
                pg.evaluate("""(y) => { const el = document.querySelector('.podciarknute'); el.style.textDecorationColor = 'transparent';
                  el.style.backgroundImage = 'linear-gradient(rgb(167,57,35), rgb(167,57,35))'; el.style.backgroundSize = '100% 1px';
                  el.style.backgroundPosition = '0 ' + y + 'px'; el.style.backgroundRepeat = 'no-repeat'; }""", y)
                S = np.asarray(Image.open(io.BytesIO(pg.screenshot(clip=clip))).convert("RGB")).astype(int)
                vys[d] = int((np.abs(S - F).max(axis=2) > 30).sum())
            naj = min(vys, key=vys.get)
            print(json.dumps({"eng": eng, "dpr": dpr, "sirka": sirka, **info, "riadky_F": riadky(F), "rozdiel_podla_posunu": vys, "najlepsi_posun": naj}), flush=True)
            ctx.close()
    b.close()
srv.shutdown()
