# Tmavé obrysy písmen v čiare: v riadkoch plne pokrytých pásom čiary sa porovná farba s farbou čiary.
# Variant A: CSS Grafiky (tri vrstvy). Variant B: pokus – dve vrstvy (pás navrchu cez celý prvok, pod ním písmená).
import argparse, functools, http.server, io, threading
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument("--engine", default="chromium"); ap.add_argument("--root", required=True)
ap.add_argument("--port", type=int, default=8890); ap.add_argument("--dpr", default="2,3,4"); ap.add_argument("--texty", default="98,19,32")
ap.add_argument("--sirka", type=int, default=390); ap.add_argument("--vyrez", default="")
args = ap.parse_args()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", args.port), functools.partial(Q, directory=args.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
DVE = """
:is(.preciarknute, s, del):not(.lomka):not(ins.vsuvka *),
:is(.preciarknute, s, del):not(.lomka):not(ins.vsuvka *) :is(.zvyraznene, mark):not(ins.vsuvka *) {
  -webkit-background-clip: border-box, text, border-box !important; background-clip: border-box, text, border-box !important;
}
:is(.preciarknute, s, del):not(.lomka):not(ins.vsuvka *) :is(.farba-cervena, .farba-zelena, .farba-modra):not(ins.vsuvka *) {
  -webkit-background-clip: border-box, text !important; background-clip: border-box, text !important;
}"""
PRVKY = """() => { const a = document.querySelector('article').getBoundingClientRect();
  return [...document.querySelectorAll('article :is(.preciarknute, s, del)')].filter(e => !e.classList.contains('lomka') && !e.closest('ins.vsuvka')).map(e => {
    const cs = getComputedStyle(e), fs = parseFloat(cs.fontSize), v = cs.getPropertyValue('--vyska-ciary').trim();
    const p = document.createElement('span'); p.style.cssText = 'display:inline-block;width:0;height:var(--hrubka-ciary,.05em)'; e.appendChild(p); const h = p.getBoundingClientRect().height; p.remove();
    return { text: e.textContent.trim().slice(0, 20), h: h, farba: cs.getPropertyValue('--farba-ciary').trim(), vyska: parseFloat(v) * (v.endsWith('em') ? fs : 1),
      useky: [...e.getClientRects()].filter(r => r.width > 0).map(r => [r.left - a.left, r.top - a.top, r.width]) }; }); }"""
def rgb(c):
    c = c.strip().lstrip('#'); return np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], float) if len(c) == 6 else np.array([167., 57., 35.])
with sync_playwright() as p:
    b = getattr(p, args.engine).launch(); print(args.engine, b.version)
    for dpr in [float(x) for x in args.dpr.split(",")]:
        ctx = b.new_context(viewport={"width": args.sirka, "height": 1800}, device_scale_factor=dpr, reduced_motion="reduce"); page = ctx.new_page()
        for c in args.texty.split(","):
            vys = {}
            for variant in ("A", "B"):
                page.goto(f"http://127.0.0.1:{args.port}/anim/t{c}.html"); page.wait_for_function("() => document.fonts.status === 'loaded'")
                if variant == "B": page.add_style_tag(content=DVE)
                page.wait_for_timeout(800)
                S = np.asarray(Image.open(io.BytesIO(page.locator("article").screenshot(animations="disabled"))).convert("RGB")).astype(float)
                if args.vyrez and c == args.vyrez.split(":")[0]:
                    y0, y1, x0, x1 = [int(float(v) * dpr) for v in args.vyrez.split(":")[1].split(",")]
                    Image.fromarray(S[y0:y1, x0:x1].astype(np.uint8)).resize(((x1 - x0) * 3, (y1 - y0) * 3), Image.NEAREST).save(f"/home/claude/obrys-{variant}-{dpr:g}x.png")
                pocet, maxd, spolu = 0, 0, 0
                for e in page.evaluate(PRVKY):
                    f = rgb(e["farba"])
                    for (l, t, w) in e["useky"]:
                        top, bot = (t + e["vyska"]) * dpr, (t + e["vyska"] + e["h"]) * dpr
                        r0, r1 = int(np.ceil(top + 0.01)), int(np.floor(bot - 0.01))   # riadky celé v páse
                        x0, x1 = int(np.ceil(l * dpr)) + 1, int((l + w) * dpr) - 1
                        if r1 <= r0 or x1 <= x0: continue
                        blok = S[r0:r1, x0:x1]; d = np.abs(blok - f).max(axis=2)
                        pocet += int((d > 30).sum()); maxd = max(maxd, int(d.max())); spolu += d.size
                vys[variant] = (pocet, maxd, spolu)
            print(f"  {dpr:g}x text {c}: pixely v čiare inej farby ako čiara (> 30): A CSS na webe {vys['A'][0]} z {vys['A'][2]} (max {vys['A'][1]}) | B úprava orezania {vys['B'][0]} (max {vys['B'][1]})", flush=True)
        ctx.close()
    b.close()
srv.shutdown()
