"""Balík 1.34 v Playwrighte (chromium, firefox, webkit): opravy v nadpise kurzívou (rez, --b, poloha vsuviek, kroky
   animácie) oproti modulu a Chromiu, opravy v texte obyčajným rezom, obsah obyčajným rezom; snímky nadpisov.
   python nadpis134.py <engine> <skúšobný web> <port> <výstup> [vzor]  (s „vzor“ zapíše vzory/nadpis-<engine>.json)"""
import functools, http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vzor134 import STRANKY, JS_NADPIS, js_obsah, vzor, vyhodnot_nadpis, vyhodnot_obsah, D
ENG, ROOT, PORT, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]; ZAPIS = len(sys.argv) > 5; os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
out = lambda x: print(x, flush=True)
vz = None if ZAPIS else vzor(); vys = {}; zle = 0
with sync_playwright() as p:
    b = getattr(p, ENG).launch(); out(f"{ENG} {b.version}")
    for sirka in (1280, 390):
        pg = b.new_page(viewport={"width": sirka, "height": 1000}, device_scale_factor=2)
        for s in STRANKY:
            pg.goto(f"http://127.0.0.1:{PORT}/sk/texty/{s}/"); pg.wait_for_function("() => document.fonts.status === 'loaded'"); pg.wait_for_timeout(500)
            x = pg.evaluate(JS_NADPIS)
            if sirka == 1280:
                vys[s] = x; zle += vyhodnot_nadpis(f"{ENG}", s, x, out, vz)
                v = x["vyrez"]; pg.screenshot(path=os.path.join(OUT, f"{ENG}-nadpis-{s}.png"), clip=dict(x=max(v[0], 0), y=max(v[1], 0), width=v[2], height=v[3]), full_page=True)
            else:
                # užšia obrazovka: rez a --b len oproti modulu, poloha závisí od zalomenia
                zle += vyhodnot_nadpis(f"{ENG} {sirka} px", s, dict(x, kroky=x["kroky"]), out, None)
        pg.goto(f"http://127.0.0.1:{PORT}/sk/texty/"); pg.wait_for_timeout(800)
        zle += vyhodnot_obsah(f"{ENG} {sirka} px", pg.evaluate(js_obsah()), out)
        if sirka == 1280: pg.screenshot(path=os.path.join(OUT, f"{ENG}-obsah.png"), full_page=True)
        pg.close()
    b.close()
if ZAPIS: json.dump(vys, open(os.path.join(D, "vzory", f"nadpis-{ENG}.json"), "w"), ensure_ascii=False, indent=1)
out(f"{ENG} nadpisy a obsah: chýb {zle}")
srv.shutdown()
