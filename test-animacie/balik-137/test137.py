"""Balík 1.37.1 v Playwrighte (chromium, firefox, webkit): znak „píše sa spolu“ (t31, t32; poloha zo snímky a časová os),
   pozorovateľ DOM a skript 1.28, a znova výška čiary, logo a znak oddelene (testy 1.36).
   python test137.py <engine> <skúšobný web> <port> <výstup>"""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.abspath(__file__))
for p_ in (D, os.path.join(D, "..", "balik-136"), os.path.join(D, "..", "balik-135")): sys.path.insert(0, p_)
from vzor135 import STRANKY, JS_POROVNANIE, JS_HLAVICKA, rozbor, vyhodnot_logo, vyhodnot_hlavicku
import vzor136
from vzor136 import SADY, JS_SKRT, ODDELENE, JS_ODDELENE, rozbor_skrtu, vyhodnot_skrt, rozbor_oddelenia, vyhodnot_oddelenie
from vzor137 import SPOLU, JS_SPOLU, JS_POZOROVATEL, rozbor_spolu, vyhodnot_spolu, vyhodnot_kroky, vyhodnot_pozorovatela
ENG, ROOT, PORT, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]; os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
out = lambda x: print(x, flush=True); zle = 0
def nacitaj(pg, url):
    pg.goto(f"http://127.0.0.1:{PORT}{url}"); pg.wait_for_function("document.fonts.status==='loaded'"); pg.wait_for_timeout(500)
with sync_playwright() as p:
    b = getattr(p, ENG).launch(); out(f"{ENG} {b.version}")
    # (1) znak „píše sa spolu“ a časová os t31
    for w, h in ((1280, 900), (390, 844)):
        pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=2)
        for s in SPOLU:
            nacitaj(pg, s); m = pg.evaluate(JS_SPOLU); kl = s.strip("/").split("/")[-1]
            f = os.path.join(OUT, f"{ENG}-{w}-{kl}.png"); pg.screenshot(path=f, full_page=True)
            zle += vyhodnot_spolu(f"{ENG} {w} {kl}", rozbor_spolu(f, m), out)
            if kl == "test-spolu": zle += vyhodnot_kroky(f"{ENG} {w} {kl}", m["kroky"], out)
            else: out(f"{ENG} {w} {kl} časová os: " + "; ".join(f"{a:.2f}–{b2:.2f} {t}" for a, b2, t in m["kroky"]))
        pg.close()
    # (2) pozorovateľ DOM
    pg = b.new_page(viewport={"width": 800, "height": 600}, device_scale_factor=2)
    nacitaj(pg, "/pozorovatel-dom/"); pg.wait_for_timeout(2000)
    zle += vyhodnot_pozorovatela(ENG, pg.evaluate(JS_POZOROVATEL), out)
    pg.screenshot(path=os.path.join(OUT, f"{ENG}-pozorovatel-dom.png")); pg.close()
    # (3) výška čiary (hustota 2), logo, hlavička a znak oddelene ako v 1.36
    pg = b.new_page(viewport={"width": 800, "height": 600}, device_scale_factor=2); vys = []
    for i, s in enumerate(SADY):
        nacitaj(pg, s); m = pg.evaluate(JS_SKRT); f = os.path.join(OUT, f"{ENG}-skrt-2x-{i + 1}.png"); pg.screenshot(path=f); vys += rozbor_skrtu(f, m)
    zle += vyhodnot_skrt(f"{ENG} hustota 2 (skript {m['verzia']})", vys, out); pg.close()
    pg = b.new_page(viewport={"width": 1280, "height": 400}, device_scale_factor=2); v = {}
    for skry in ("txt", "svg"):
        nacitaj(pg, f"/porovnanie-loga/?f=200&skry={skry}"); m = pg.evaluate(JS_POROVNANIE)
        f = os.path.join(OUT, f"{ENG}-porovnanie-{'subor' if skry == 'txt' else 'text'}.png"); pg.screenshot(path=f); v[skry] = rozbor(f, m)
    zle += vyhodnot_logo(f"{ENG} logo oproti súboru (200 px)", v["txt"], v["svg"], out); pg.close()
    for w, h in ((1280, 900), (390, 844)):
        pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=2)
        for s in STRANKY:
            nacitaj(pg, s); zle += vyhodnot_hlavicku(f"{ENG} {w} {s}", pg.evaluate(JS_HLAVICKA), out)
        for s in ODDELENE:
            nacitaj(pg, s); m = pg.evaluate(JS_ODDELENE); kl = s.strip("/").split("/")[-1]
            f = os.path.join(OUT, f"{ENG}-{w}-{kl}.png"); pg.screenshot(path=f, full_page=True)
            zle += vyhodnot_oddelenie(f"{ENG} {w} {kl}", rozbor_oddelenia(f, m), out)
            if kl == "test-oddelene" and w == 1280: zle += vzor136.vyhodnot_kroky(f"{ENG} {w} {kl}", m["kroky"], out)
        pg.close()
    b.close()
out(f"{ENG} balík 1.37.1: chýb {zle}")
srv.shutdown()
