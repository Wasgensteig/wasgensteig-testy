"""Časová os animácie v Playwrighte (firefox, webkit, chromium) oproti vzorom Grafiky a zverejnené texty pred a po.
   python casy.py <engine> <skúšobný web> <starý web> <nový web> <port>"""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vzor130 import VZORY, JS_PLAN, porovnaj
ENG, TEST, OLD, NEW, PORT = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], int(sys.argv[5])
def server(root, port):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Q, directory=root)); threading.Thread(target=s.serve_forever, daemon=True).start()
for i, r in enumerate((TEST, OLD, NEW)): server(r, PORT + i)
with sync_playwright() as p:
    b = getattr(p, ENG).launch(); pg = b.new_page(viewport={"width": 1280, "height": 1000})
    def plan(port, s):
        pg.goto(f"http://127.0.0.1:{port}/sk/texty/{s}/"); pg.wait_for_function("() => document.fonts.status === 'loaded'"); pg.wait_for_timeout(400)
        return pg.evaluate(JS_PLAN)
    for s, v in VZORY: porovnaj(plan(PORT, s), v, f"{ENG} {s}", lambda x: print(x, flush=True))
    texty = sorted(t for t in os.listdir(f"{OLD}/sk/texty") if os.path.isdir(f"{OLD}/sk/texty/{t}") and "data-animacia" in open(f"{OLD}/sk/texty/{t}/index.html").read())
    zmeny = []
    for t in texty:
        if not os.path.isdir(f"{NEW}/sk/texty/{t}"): continue
        a = [[round(x[0], 3), round(x[1], 3), x[2]] for x in plan(PORT + 1, t)]; c = [[round(x[0], 3), round(x[1], 3), x[2]] for x in plan(PORT + 2, t)]
        if a != c: zmeny.append(t)
    print(f"{ENG}: animované zverejnené texty pred a po ({len(texty)}), zmena: {zmeny or 'žiadna'}", flush=True)
    b.close()
