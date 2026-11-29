"""Snímky obrazovky textov (Playwright) do test-animacie/vysledky."""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright
ENGINE, ROOT, PORT, DPR = sys.argv[1], sys.argv[2], int(sys.argv[3]), float(sys.argv[4])
OUT = "test-animacie/vysledky"; os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = getattr(p, ENGINE).launch(); print(ENGINE, b.version)
    pg = b.new_page(viewport={"width": 390, "height": 1600}, device_scale_factor=DPR, reduced_motion="reduce")
    for c in sys.argv[5:]:
        pg.goto(f"http://127.0.0.1:{PORT}/anim/t{c}.html"); pg.wait_for_function("() => document.fonts.status === 'loaded'"); pg.wait_for_timeout(900)
        pg.locator("article").screenshot(path=f"{OUT}/{ENGINE}-t{c}-{DPR:g}x.png")
    b.close()
srv.shutdown()
