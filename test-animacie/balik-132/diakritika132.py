"""Balík 1.32 – farba diakritiky v Playwrighte (firefox, webkit, chromium): trieda diakritika-bez-znamienok (polohy písmen,
   znamienka priehľadné, farby paliet), kópie znamienok počas animácie oproti hotovému textu a snímky uprostred animácie.
   python diakritika132.py <engine> <skúšobný web> <port> <výstup> [mierka]"""
import functools, http.server, io, os, sys, threading
from PIL import Image
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vzor132 import JS_BEZ, JS_KROKY_ZN, js_kopie, vyhodnot_bez, vyhodnot_kopie
ENG, ROOT, PORT, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]; os.makedirs(OUT, exist_ok=True)
SC = float(sys.argv[5]) if len(sys.argv) > 5 else 2
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
out = lambda x: print(x, flush=True)
zle = 0
with sync_playwright() as p:
    b = getattr(p, ENG).launch(); out(f"{ENG} {b.version}")
    pg = b.new_page(viewport={"width": 1280, "height": 1400}, device_scale_factor=SC)
    snimka = lambda: Image.open(io.BytesIO(pg.screenshot(full_page=True)))
    def uloz(img, x, meno):   # do výsledkov len výrez s textom (písmená so znamienkom ± 60 px)
        p = x["pismena"]; r = [min(q[0] for q in p) - 60, min(q[1] for q in p) - 60, max(q[2] for q in p) + 60, max(q[3] for q in p) + 60]
        img.crop(tuple(int(v * SC) for v in r)).save(os.path.join(OUT, meno))
    for s in ("test-diakritika", "test-diakritika-proza", "test-diakritika-blok"):
        pg.goto(f"http://127.0.0.1:{PORT}/sk/texty/{s}/"); pg.wait_for_function("() => document.fonts.status === 'loaded'"); pg.wait_for_timeout(800)
        x = pg.evaluate(JS_BEZ, False); bez = snimka()
        pg.evaluate(JS_BEZ, True); s_triedou = snimka(); uloz(s_triedou, x, f"{ENG}-{s}-bez-znamienok.png")
        pg.evaluate("() => document.querySelector('article').classList.remove('diakritika-bez-znamienok')")
        zle += vyhodnot_bez(f"{ENG} {s} trieda diakritika-bez-znamienok:", x, bez, s_triedou, SC, out)
        kroky = pg.evaluate(JS_KROKY_ZN); hotovy = snimka()
        for i, (tau, popis) in enumerate(kroky):
            pg.evaluate("([t]) => WasgensteigAnimacia.pretoc(document.querySelector('article[data-animacia]'), t)", [tau * 1000])
            if (s, i) in (("test-diakritika", 1), ("test-diakritika", 3), ("test-diakritika", 7), ("test-diakritika-proza", 1)):
                uloz(snimka(), x, f"{ENG}-{s}-krok{i + 1:02d}-{tau:.2f}s.png")
            k = pg.evaluate(js_kopie(tau)); zle += vyhodnot_kopie(f"{ENG} {s} kópie {tau:6.3f} s", k, snimka(), hotovy, SC, out)
            pg.evaluate("() => WasgensteigAnimacia.ukazVsetko()")
    b.close()
out(f"{ENG}: chýb {zle}")
srv.shutdown()
