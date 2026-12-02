"""Balík 1.34: zverejnené stránky pred a po zmene (CSS 1.35, --rez-opravy na nadpise): všetky texty v sk, de, en,
   obsahy a úvodné stránky; snímka hlavnej časti pri 390 a 1280 px, bez pohybu (konečný stav).
   python regres134.py <engine> <starý web> <nový web> [print]"""
import functools, http.server, io, threading, sys, os, numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
def server(root, port):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Q, directory=root)); threading.Thread(target=s.serve_forever, daemon=True).start(); return s
eng = sys.argv[1]; A, B = sys.argv[2], sys.argv[3]; MEDIA = sys.argv[4] if len(sys.argv) > 4 else "screen"
sa, sb = server(A, 8821), server(B, 8822)
stranky = ["sk/", "de/", "en/", "sk/texty/", "de/texte/", "en/texts/"]
for jaz, prie in (("sk", "texty"), ("de", "texte"), ("en", "texts")):
    d = os.path.join(A, jaz, prie)
    stranky += [f"{jaz}/{prie}/{m}/" for m in sorted(os.listdir(d)) if os.path.isdir(os.path.join(d, m))]
zle = []
with sync_playwright() as p:
    b = getattr(p, eng).launch()
    for w in (390, 1280):
        pg = b.new_page(viewport={"width": w, "height": 900}, device_scale_factor=2, reduced_motion="reduce")
        pg.emulate_media(media=MEDIA)
        for m in stranky:
            im = []
            for port in (8821, 8822):
                pg.goto(f"http://127.0.0.1:{port}/{m}"); pg.wait_for_function("() => document.fonts.status === 'loaded'"); pg.wait_for_timeout(300)
                im.append(np.asarray(Image.open(io.BytesIO(pg.locator("main").screenshot())).convert("RGB")).astype(np.int16))
            if im[0].shape != im[1].shape: zle.append((w, m, "rozmer", im[0].shape[:2], im[1].shape[:2])); continue
            d = np.abs(im[0] - im[1]).max(axis=2)
            if d.any():
                ys = np.nonzero(d.any(axis=1))[0]
                zle.append((w, m, int((d > 0).sum()), int(d.max()), f"riadky {ys.min() / 2:.0f}–{ys.max() / 2:.0f} px"))
        pg.close()
    b.close()
print(eng, MEDIA, len(stranky), "stránok, rozdiely:", len(zle))
for z in zle: print("  ", *z)
