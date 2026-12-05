"""Balík 1.36 v Playwrighte (chromium, firefox, webkit): výška čiary prečiarknutia (16 – 100 px, hustota 1, 2, 3),
   logo oproti súboru Grafiky a hlavička, znak „píše sa oddelene“ (t29, t30) a časová os animácie t29.
   python test136.py <engine> <skúšobný web> <port> <výstup> [<starý web>]
   So starým webom (predchádzajúci balík) zmeria výšku čiary aj pred zmenou – len na porovnanie, chyby sa nerátajú."""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D); sys.path.insert(0, os.path.join(D, "..", "balik-135"))
from vzor135 import STRANKY, JS_POROVNANIE, JS_HLAVICKA, rozbor, vyhodnot_logo, vyhodnot_hlavicku
from vzor136 import SADY, JS_SKRT, ODDELENE, JS_ODDELENE, rozbor_skrtu, vyhodnot_skrt, rozbor_oddelenia, vyhodnot_oddelenie, vyhodnot_kroky
ENG, ROOT, PORT, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]; os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
STARY = sys.argv[5] if len(sys.argv) > 5 else None
if STARY:
    srv2 = http.server.ThreadingHTTPServer(("127.0.0.1", PORT + 100), functools.partial(Q, directory=STARY)); threading.Thread(target=srv2.serve_forever, daemon=True).start()
out = lambda x: print(x, flush=True); zle = 0
def nacitaj(pg, url, port=None):
    pg.goto(f"http://127.0.0.1:{port or PORT}{url}"); pg.wait_for_function("document.fonts.status==='loaded'"); pg.wait_for_timeout(500)
with sync_playwright() as p:
    b = getattr(p, ENG).launch(); out(f"{ENG} {b.version}")
    # (1) výška čiary
    for dpr in (1, 2, 3):
        pg = b.new_page(viewport={"width": 800, "height": 600}, device_scale_factor=dpr)
        vys = []
        for i, s in enumerate(SADY):
            nacitaj(pg, s); m = pg.evaluate(JS_SKRT); f = os.path.join(OUT, f"{ENG}-skrt-{dpr}x-{i + 1}.png"); pg.screenshot(path=f)
            vys += rozbor_skrtu(f, m)
        zle += vyhodnot_skrt(f"{ENG} hustota {dpr} (skript {m['verzia']})", vys, out)
        if STARY:   # pred zmenou: CSS 1.35 (0,767 em, na zariadeniach Apple 0,8 em), skript 1.25 – len na porovnanie
            vys = []
            for i, s in enumerate(SADY):
                nacitaj(pg, s, PORT + 100); m = pg.evaluate(JS_SKRT); f = os.path.join(OUT, f"{ENG}-skrt-135-{dpr}x-{i + 1}.png"); pg.screenshot(path=f)
                vys += rozbor_skrtu(f, m)
            vyhodnot_skrt(f"{ENG} hustota {dpr} PRED ZMENOU (starý web, len porovnanie)", vys, lambda x: out("  " + x))
        pg.close()
    # (2) logo oproti súboru a hlavička
    pg = b.new_page(viewport={"width": 1280, "height": 400}, device_scale_factor=2)
    v = {}
    for skry in ("txt", "svg"):
        nacitaj(pg, f"/porovnanie-loga/?f=200&skry={skry}"); m = pg.evaluate(JS_POROVNANIE)
        f = os.path.join(OUT, f"{ENG}-porovnanie-{'subor' if skry == 'txt' else 'text'}.png"); pg.screenshot(path=f); v[skry] = rozbor(f, m)
    out(f"{ENG} logo 200 px: --vyska-ciary {m.get('vyska_ciary')}, nad líniou {m.get('nad_liniou')}")
    zle += vyhodnot_logo(f"{ENG} logo oproti súboru (200 px)", v["txt"], v["svg"], out)
    pg.close()
    for w, h in ((1280, 800), (390, 844)):
        pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=2, reduced_motion="reduce")
        for s in STRANKY:
            nacitaj(pg, s); zle += vyhodnot_hlavicku(f"{ENG} {w} {s}", pg.evaluate(JS_HLAVICKA), out)
            pg.screenshot(path=os.path.join(OUT, f"{ENG}-{w}-{s.strip('/').replace('/', '-')}.png"))
        pg.close()
    # (3) znak „píše sa oddelene“ a časová os
    for w, h in ((1280, 900), (390, 844)):
        pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=2)
        for s in ODDELENE:
            nacitaj(pg, s); m = pg.evaluate(JS_ODDELENE); kl = s.strip("/").split("/")[-1]
            f = os.path.join(OUT, f"{ENG}-{w}-{kl}.png"); pg.screenshot(path=f, full_page=True)
            zle += vyhodnot_oddelenie(f"{ENG} {w} {kl}", rozbor_oddelenia(f, m), out)
            if kl == "test-oddelene" and w == 1280: zle += vyhodnot_kroky(f"{ENG} {w} {kl}", m["kroky"], out)
            elif m["kroky"]: out(f"{ENG} {w} {kl} časová os: " + "; ".join(f"{a:.2f}–{b2:.2f} {t}" for a, b2, t in m["kroky"]))
        pg.close()
    b.close()
out(f"{ENG} balík 1.36: chýb {zle}")
srv.shutdown()
