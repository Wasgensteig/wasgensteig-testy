"""Balík 1.30 – zvýraznenie: šírka riadkov so zvýraznením a bez, tvar podkladu (výška 1,365 em, presah 0,1 em,
   mix-blend-mode), poloha vsuviek a náhrad so zvýraznením a bez. python kontrola130.py <koreň> <port> <engine> [šírka]"""
import functools, http.server, json, os, sys, threading
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
ROOT, PORT, ENG = sys.argv[1], int(sys.argv[2]), sys.argv[3]
W = int(sys.argv[4]) if len(sys.argv) > 4 else 600
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
from vzor130 import JS_SIRKY, JS_TVAR, JS_VSUVKY, vyhodnot_tvar, vyhodnot_vsuvky, vyhodnot_sirky
def otvor(pg, s):
    pg.goto(f"http://127.0.0.1:{PORT}/sk/texty/{s}/"); pg.wait_for_function("document.fonts.status === 'loaded'"); pg.wait_for_timeout(600)
zle = 0
with sync_playwright() as p:
    b = getattr(p, ENG).launch(); pg = b.new_page(viewport={"width": W, "height": 900}, reduced_motion="reduce")
    out = lambda x: print(x, flush=True)
    otvor(pg, "zabehnuty-system"); a = pg.evaluate(JS_SIRKY)
    otvor(pg, "test-zvyraznenie-bez"); c = pg.evaluate(JS_SIRKY)
    vyhodnot_sirky(f"{ENG} {W}", a, c, out)
    for s in ("zabehnuty-system", "test-zvyraznenie-nadpis-vsuvka", "test-zvyraznenie-proza"):
        otvor(pg, s); zle += vyhodnot_tvar(f"{ENG} {W} {s[:30]:30}", pg.evaluate(JS_TVAR), out)
    otvor(pg, "test-zvyraznenie-nadpis-vsuvka"); a = pg.evaluate(JS_VSUVKY)
    otvor(pg, "test-zvyraznenie-nadpis-vsuvka-bez"); c = pg.evaluate(JS_VSUVKY)
    zle += vyhodnot_vsuvky(f"{ENG} {W}", a, c, out)
    b.close()
print(f"{ENG} {W}: chýb v tvare a polohe {zle}", flush=True)
srv.shutdown()
