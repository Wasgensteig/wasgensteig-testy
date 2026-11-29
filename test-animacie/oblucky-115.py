"""Nálezy webu k oblúčikom v skripte 1.15 (22. 11. 2026):
  1  posun stránky: stav nastavený po posune (bez uprav) = ten istý stav po uprav (pixely)
  2  {oblucik: 0, podiel: 0} = oblúčiky úplne skryté (pixely oproti background-image: none)
  python oblucky-115.py <engine> <koreň> <port>"""
import functools, http.server, io, threading, sys, json
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
ENG, ROOT, PORT = sys.argv[1], sys.argv[2], int(sys.argv[3])
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
vys = {}
with sync_playwright() as p:
    b = getattr(p, ENG).launch()
    for dpr in (2, 3):
        pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=dpr)
        pg.goto(f"http://127.0.0.1:{PORT}/anim/t96-posun.html"); pg.wait_for_function("() => document.fonts.status === 'loaded'"); pg.wait_for_timeout(1200)
        pg.evaluate("window.scrollTo(0, 1500)"); pg.wait_for_timeout(300)
        n = pg.evaluate("document.querySelectorAll('.slabiky').length")
        def clip():
            r = pg.evaluate("() => { const r = document.querySelector('article').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }")
            return {"x": r[0], "y": r[1], "width": r[2], "height": min(r[3], 844 - r[1])}
        def snimka():
            return np.asarray(Image.open(io.BytesIO(pg.screenshot(clip=clip(), animations="disabled"))).convert("RGB")).astype(np.int16)
        STAVY = {"celé": "null", "skryté (podiel 0)": "{oblucik: 0, podiel: 0}", "oblúčik 2 z polovice": "{oblucik: 1, podiel: 0.5}",
                 "hrana v strede": "(() => { const q = sp.getBoundingClientRect(); return {hrana: (q.left + q.right) / 2}; })()"}
        def nastav(st):
            pg.evaluate("async () => { await Promise.all([...document.querySelectorAll('.slabiky')].map(sp => WasgensteigVsuvka.oblucikyOdkry(sp, " + st + "))); }")
            pg.wait_for_timeout(150)
        r = {}
        for meno, st in STAVY.items():
            nastav(st); S = snimka()                                     # po posune, bez uprav
            pg.evaluate("WasgensteigVsuvka.uprav(document)"); nastav(st); R = snimka()   # po uprav
            d = np.abs(S - R).max(axis=2)
            r[meno] = {"px": int((d > 0).sum()), "max": int(d.max())}
            # späť na stav z načítania: znova načítať a posunúť (aby ďalší stav nemal uprav po posune)
            pg.goto(f"http://127.0.0.1:{PORT}/anim/t96-posun.html"); pg.wait_for_function("() => document.fonts.status === 'loaded'"); pg.wait_for_timeout(1200)
            pg.evaluate("window.scrollTo(0, 1500)"); pg.wait_for_timeout(300)
        # 2: podiel 0 oproti úplne vypnutým oblúčikom
        nastav("{oblucik: 0, podiel: 0}"); S = snimka()
        pg.evaluate("document.querySelectorAll('.slabiky').forEach(e => e.style.setProperty('background-image', 'none', 'important'))"); pg.wait_for_timeout(150); N = snimka()
        d = np.abs(S - N).max(axis=2)
        r["podiel 0 oproti bez oblúčikov"] = {"px": int((d > 0).sum()), "max": int(d.max())}
        vys[str(dpr)] = r
        print(ENG, b.version, "hustota", dpr, "prvkov", n, json.dumps(r, ensure_ascii=False), flush=True)
        pg.close()
    b.close()
srv.shutdown()
