"""Balík 1.35 v Playwrighte (chromium, firefox, webkit): logo oproti súboru Grafiky, hlavička, snímky.
   python logo135.py <engine> <skúšobný web> <port> <výstup>"""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vzor135 import STRANKY, VARIANTY, JS_POROVNANIE, JS_HLAVICKA, rozbor, vyhodnot_logo, vyhodnot_hlavicku
ENG, ROOT, PORT, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]; os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
out = lambda x: print(x, flush=True); zle = 0
with sync_playwright() as p:
    b = getattr(p, ENG).launch(); out(f"{ENG} {b.version}")
    pg = b.new_page(viewport={"width": 1280, "height": 400}, device_scale_factor=2)
    for par, nazov in VARIANTY:
        vys = {}
        for skry in ("txt", "svg"):
            pg.goto(f"http://127.0.0.1:{PORT}/porovnanie-loga/?f=200&skry={skry}{par}"); pg.wait_for_function("document.fonts.status==='loaded'"); pg.wait_for_timeout(500)
            m = pg.evaluate(JS_POROVNANIE); f = os.path.join(OUT, f"{ENG}-porovnanie-{'subor' if skry == 'txt' else 'text'}{par.replace('&', '-').replace('=', '')}.png"); pg.screenshot(path=f)
            vys[skry] = rozbor(f, m)
        z = vyhodnot_logo(f"{ENG} {nazov} oproti súboru (200 px)", vys["txt"], vys["svg"], out)
        if not par: zle += z
    pg.close()
    for w, h in ((1280, 800), (390, 844)):
        pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=2, reduced_motion="reduce")
        for s in STRANKY:
            pg.goto(f"http://127.0.0.1:{PORT}{s}"); pg.wait_for_function("document.fonts.status==='loaded'"); pg.wait_for_timeout(500)
            zle += vyhodnot_hlavicku(f"{ENG} {w} {s}", pg.evaluate(JS_HLAVICKA), out)
            pg.screenshot(path=os.path.join(OUT, f"{ENG}-{w}-{s.strip('/').replace('/', '-')}.png"))
        pg.close()
    b.close()
out(f"{ENG} logo a hlavička: chýb {zle}")
srv.shutdown()
