# Kontrola čiary prečiarknutia (CSS 1.13) v hotovom texte: pás čiary súvislý cez písmená,
# písmená mimo pásu bez farby čiary (diakritika v škrte čierna), farebný text vo svojej farbe.
import argparse, functools, http.server, io, threading
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument("--engine", default="chromium"); ap.add_argument("--root", required=True)
ap.add_argument("--port", type=int, default=8860); ap.add_argument("--dpr", default="1,2,3"); ap.add_argument("--texty", default="98,19,24,32")
args = ap.parse_args()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", args.port), functools.partial(Q, directory=args.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
PRVKY = """() => { const a = document.querySelector('article').getBoundingClientRect();
  return [...document.querySelectorAll('article :is(.preciarknute, s, del)')].filter(e => !e.closest('ins.vsuvka')).map(e => {
    const cs = getComputedStyle(e), fs = parseFloat(cs.fontSize), v = cs.getPropertyValue('--vyska-ciary').trim();
    return { text: e.textContent.trim().slice(0, 40), lomka: e.classList.contains('lomka'), fs: fs,
      vyska: parseFloat(v) * (v.endsWith('em') ? fs : 1), farba: cs.getPropertyValue('--farba-skrtu').trim(),
      useky: [...e.getClientRects()].filter(r => r.width > 0).map(r => [r.left - a.left, r.top - a.top, r.width, r.height]) }; }); }"""
def hex2(c):
    c = c.lstrip('#'); return np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)])
with sync_playwright() as p:
    b = getattr(p, args.engine).launch()
    print(args.engine, b.version)
    for dpr in [float(x) for x in args.dpr.split(",")]:
        ctx = b.new_context(viewport={"width": 390, "height": 1600}, device_scale_factor=dpr, reduced_motion="reduce"); page = ctx.new_page()
        for c in args.texty.split(","):
            page.goto(f"http://127.0.0.1:{args.port}/anim/t{c}.html")
            page.wait_for_function("() => document.fonts.status === 'loaded'"); page.wait_for_timeout(900)
            S = np.asarray(Image.open(io.BytesIO(page.locator("article").screenshot(animations="disabled"))).convert("RGB")).astype(int)
            for e in page.evaluate(PRVKY):
                if e["lomka"]:
                    continue
                f = hex2(e["farba"]) if e["farba"].startswith("#") else None
                riadky = []
                for (l, t, w, h) in e["useky"]:
                    y = int((t + e["vyska"] + 0.025 * e["fs"]) * dpr)          # stred pásu
                    x0, x1 = int(np.ceil(l * dpr)) + 1, int((l + w) * dpr) - 1
                    pas = S[y, x0:x1]
                    blizko = (np.abs(pas - f).max(axis=1) <= 40) if f is not None else np.zeros(len(pas), bool)
                    # mimo pásu: pixely farby čiary (nemali by byť, okrem farebného textu)
                    y0, y1 = int(t * dpr), int((t + h) * dpr)
                    hore = S[y0:max(y0, int((t + e["vyska"] - 0.06 * e["fs"]) * dpr)), x0:x1]
                    dole = S[int((t + e["vyska"] + 0.11 * e["fs"]) * dpr):y1, x0:x1]
                    mimo = np.concatenate([hore.reshape(-1, 3), dole.reshape(-1, 3)])
                    farebne = int(((mimo.max(axis=1) - mimo.min(axis=1)) > 40).sum())
                    popis = f"pás {100 * blizko.mean():.1f} % ({len(pas)} px), farebné mimo pásu {farebne} px"
                    if farebne and hore.size:
                        hm = (hore.max(axis=2) - hore.min(axis=2)) > 40
                        if hm.any():
                            ys, xs = np.nonzero(hm); farby = hore[hm]
                            popis += (f" [nad pásom {int(hm.sum())} px, výška {ys.min() / dpr / e['fs']:.2f}–{ys.max() / dpr / e['fs']:.2f} em od vrchu,"
                                      f" x {xs.min() / dpr:.1f}–{xs.max() / dpr:.1f} px, priemerná farba {tuple(int(v) for v in farby.mean(axis=0))},"
                                      f" najsýtejšia {tuple(int(v) for v in farby[(farby.max(axis=1) - farby.min(axis=1)).argmax()])}]")
                    riadky.append(popis)
                print(f"  {dpr:g}x text {c}: „{e['text']}“: " + " | ".join(riadky), flush=True)
        ctx.close()
    b.close()
srv.shutdown()
