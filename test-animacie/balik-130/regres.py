"""Zverejnené texty pred a po zmene: snímka článku pri 390 a 1280 px. python regres-site.py <engine> <staré> <nové> [print]
   S „print“ porovná zobrazenie pre tlač (emulácia média print)."""
import functools, http.server, io, threading, sys, os, numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
def server(root, port):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Q, directory=root)); threading.Thread(target=s.serve_forever, daemon=True).start(); return s
eng = sys.argv[1] if len(sys.argv) > 1 else "chromium"
A, B = sys.argv[2], sys.argv[3]
MEDIA = sys.argv[4] if len(sys.argv) > 4 else "screen"
sa, sb = server(A, 8811), server(B, 8812)
stranky = sorted(d for d in os.listdir(os.path.join(A, "sk/texty")) if os.path.isdir(os.path.join(A, "sk/texty", d)))
zle = []
with sync_playwright() as p:
    b = getattr(p, eng).launch()
    for w in (390, 1280):
        pg = b.new_page(viewport={"width": w, "height": 900}, device_scale_factor=2, reduced_motion="reduce")
        pg.emulate_media(media=MEDIA)
        for m in stranky:
            im = []
            for port in (8811, 8812):
                pg.goto(f"http://127.0.0.1:{port}/sk/texty/{m}/"); pg.wait_for_function("() => document.fonts.status === 'loaded'"); pg.wait_for_timeout(300)
                im.append(np.asarray(Image.open(io.BytesIO(pg.locator("article").screenshot())).convert("RGB")).astype(np.int16))
            if im[0].shape != im[1].shape: zle.append((w, m, "rozmer")); continue
            d = np.abs(im[0] - im[1]).max(axis=2)
            if d.any(): zle.append((w, m, int((d > 0).sum()), int(d.max())))
        pg.close()
    b.close()
print(eng, MEDIA, len(stranky), "textov, rozdiely:", zle if zle else "žiadne")
