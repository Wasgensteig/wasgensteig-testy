"""Balík 1.38 v Playwrighte (chromium, firefox, webkit): logo C2 oproti súboru Grafiky, hlavička (aj pri 360 bodoch),
   pätička s jazykmi, animácia škrtov loga, snímky.
   python logo138.py <engine> <skúšobný web> <port> <výstup> [doterajší web]"""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vzor138 import (STRANKY, VELKOSTI, CASY, JS_POROVNANIE, JS_HLAVICKA, js_animacia, rozbor, vyhodnot_logo,
                     vyhodnot_hlavicku, vyhodnot_paticku, rozbor_animacie, vyhodnot_animaciu)
ENG, ROOT, PORT, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]; os.makedirs(OUT, exist_ok=True)
STARY = sys.argv[5] if len(sys.argv) > 5 else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def server(root, port):
    s = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Q, directory=root)); threading.Thread(target=s.serve_forever, daemon=True).start(); return s
srv = server(ROOT, PORT); srv2 = server(STARY, PORT + 100) if STARY else None
out = lambda x: print(x, flush=True); zle = 0
def nacitaj(pg, url):
    pg.goto(url); pg.wait_for_function("document.fonts.status==='loaded'"); pg.wait_for_timeout(500)
with sync_playwright() as p:
    b = getattr(p, ENG).launch(); out(f"{ENG} {b.version}")
    for dpr, velkosti in ((2, VELKOSTI), (1, VELKOSTI[:3])):
        pg = b.new_page(viewport={"width": 1280, "height": 400}, device_scale_factor=dpr)
        for f in velkosti:
            vys = {}
            for skry in ("txt", "svg"):
                nacitaj(pg, f"http://127.0.0.1:{PORT}/porovnanie-loga/?f={f}&skry={skry}")
                m = pg.evaluate(JS_POROVNANIE); fn = os.path.join(OUT, f"{ENG}-dpr{dpr}-porovnanie-{f}-{'subor' if skry == 'txt' else 'text'}.png"); pg.screenshot(path=fn)
                vys[skry] = rozbor(fn, m)
            zle += vyhodnot_logo(f"{ENG} hustota {dpr} logo oproti súboru", vys["txt"], vys["svg"], out)
        pg.close()
    for w, h in (() if os.environ.get("LEN_POROVNANIE") else ((1280, 800), (390, 844), (360, 740))):
        pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=2, reduced_motion="reduce")
        for s in STRANKY:
            stary = None
            if STARY:
                nacitaj(pg, f"http://127.0.0.1:{PORT + 100}{s}")
                stary = pg.evaluate("() => ({ cara: document.querySelector('.hlavicka-riadok').getBoundingClientRect().bottom + scrollY, main_hore: document.querySelector('main').getBoundingClientRect().top + scrollY })")
            nacitaj(pg, f"http://127.0.0.1:{PORT}{s}")
            m = pg.evaluate(JS_HLAVICKA)
            zle += vyhodnot_hlavicku(f"{ENG} {w} {s}", m, out, stary)
            zle += vyhodnot_paticku(f"{ENG} {w} {s}", s, m, out)
            pg.screenshot(path=os.path.join(OUT, f"{ENG}-{w}-{s.strip('/').replace('/', '-')}.png"), full_page=True)
        if w in (1280, 390):
            nacitaj(pg, f"http://127.0.0.1:{PORT}/sk/")
            snimky = []
            for tau in CASY:
                m = pg.evaluate(js_animacia(tau)); pg.wait_for_timeout(60)
                fn = os.path.join(OUT, f"{ENG}-{w}-animacia-{tau}.png"); pg.screenshot(path=fn, clip={"x": 0, "y": 0, "width": w, "height": 140})
                snimky.append((m, rozbor_animacie(fn, m)))
            zle += vyhodnot_animaciu(f"{ENG} {w} animácia škrtov loga", snimky, out)
        pg.close()
    b.close()
out(f"{ENG} balík 1.38: chýb {zle}")
srv.shutdown()
if srv2: srv2.shutdown()
