"""Zvýraznenie počas animácie (balík Grafiky 1.27.2): snímky článku v čase tau (WasgensteigAnimacia.pretoc), po konci
   musí byť stránka na pixel ako hotový text.   python zvyr-snimky.py <koreň> <port> <výstup> <chromium|webkit|firefox>"""
import functools, http.server, sys, threading, json
from playwright.sync_api import sync_playwright
ROOT, PORT, OUT, ENGINE = sys.argv[1], int(sys.argv[2]), sys.argv[3], (sys.argv[4] if len(sys.argv) > 4 else "chromium")
import os; os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = getattr(p, ENGINE).launch()
    for w in (390, 1280):
        pg = b.new_page(viewport={"width": w, "height": 1100}, device_scale_factor=2, reduced_motion="reduce")
        pg.goto(f"http://127.0.0.1:{PORT}/sk/texty/test-zvyraznenie/"); pg.wait_for_function("() => document.fonts.status === 'loaded'"); pg.wait_for_timeout(600)
        art = pg.locator("article")
        pred = art.screenshot(); open(f"{OUT}/zvyr-{ENGINE}-{w}-hotovy.png", "wb").write(pred)
        plan = pg.evaluate("() => WasgensteigAnimacia.plan(document.querySelector('article')).kroky.filter(k => k.d).map(k => [Math.round(k.t), Math.round(k.t + k.d), k.popis])")
        print(ENGINE, w, json.dumps([x for x in plan if 'zvýrazn' in x[2]], ensure_ascii=False))
        CASY = [0, 1700, 3000] + [round((x[0] + x[1]) / 2) for x in plan if 'zvýrazn' in x[2]] + [plan[-1][1] + 10]
        for tau in CASY:
            info = pg.evaluate(f"() => WasgensteigAnimacia.pretoc(document.querySelector('article'), {tau})")
            pg.evaluate("() => WasgensteigAnimacia.nacitane()"); pg.wait_for_timeout(80)
            open(f"{OUT}/zvyr-{ENGINE}-{w}-{tau:05d}.png", "wb").write(art.screenshot())
        pg.evaluate("() => WasgensteigAnimacia.ukazVsetko()"); pg.wait_for_timeout(200)
        po = art.screenshot(); open(f"{OUT}/zvyr-{ENGINE}-{w}-po.png", "wb").write(po)
        stav = pg.evaluate("""() => ({ vrstvy: document.querySelectorAll('.animacia-podklady').length,
            styl: [...document.querySelectorAll('article [style], article[style]')].map(e => e.className + ': ' + e.getAttribute('style')) })""")
        print(ENGINE, w, "po animácii zhodné s hotovým:", pred == po, stav)
        pg.close()
    b.close()
srv.shutdown()
