import functools, http.server, io, threading, sys, numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", int(sys.argv[3]) if len(sys.argv) > 3 else 8974), functools.partial(Q, directory=sys.argv[2] if len(sys.argv) > 2 else "/tmp/nahlad")); threading.Thread(target=srv.serve_forever, daemon=True).start()
eng = sys.argv[1] if len(sys.argv) > 1 else "chromium"
with sync_playwright() as p:
    b = getattr(p, eng).launch()
    for dpr in (2, 3):
        pg = b.new_page(viewport={"width": 390, "height": 1200}, device_scale_factor=dpr)
        pg.goto("http://127.0.0.1:8974/anim/t94-bez.html"); pg.wait_for_function("() => document.fonts.status === 'loaded'"); pg.wait_for_timeout(800)
        sn = lambda: np.asarray(Image.open(io.BytesIO(pg.locator("article").screenshot())).convert("RGB")).astype(np.int16)
        A = sn()
        for m in ("vodorovné", "lomky"):
            pg.evaluate("(m) => document.querySelectorAll('.preciarknute-znamienko').forEach(e => { const u = parseFloat(e.style.getPropertyValue('--pz-u')) || 0; if ((m === 'lomky') === (Math.abs(u) > 0.01)) e.style.setProperty('--pz-maska', 'linear-gradient(#000, #000)'); else e.style.removeProperty('--pz-maska'); })", m)
            pg.wait_for_timeout(100); M = sn()
            d = np.abs(A - M).max(axis=2)
            print(eng, dpr, m, "rozdiel px", int((d > 0).sum()), "max", int(d.max()))
        pg.close()
    b.close()
srv.shutdown()
