"""Sadzba v priestore na užšej obrazovke (skript 1.21): mierka písma, odstup, okraj pri pravom okraji, nič nevytŕča.
   python uzke.py <koreň> <port> <chromium|webkit|firefox> [výstup snímok]"""
import functools, http.server, sys, threading, json
from playwright.sync_api import sync_playwright
ROOT, PORT, ENGINE = sys.argv[1], int(sys.argv[2]), (sys.argv[3] if len(sys.argv) > 3 else "chromium")
OUT = sys.argv[4] if len(sys.argv) > 4 else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = getattr(p, ENGINE).launch()
    for w in (320, 360, 390, 768, 1280):
        pg = b.new_page(viewport={"width": w, "height": 900}, device_scale_factor=2)
        pg.goto(f"http://127.0.0.1:{PORT}/sk/texty/test-sadzba-v-priestore/"); pg.wait_for_function("() => document.fonts.status === 'loaded'"); pg.wait_for_timeout(700)
        r = pg.evaluate("""() => { const a = document.querySelector('article'), t = document.querySelector('.text-telo');
          const i = WasgensteigVsuvka.sadzbaInfo ? WasgensteigVsuvka.sadzbaInfo(a) : null;
          const tr = t.getBoundingClientRect();
          const ok = [...document.querySelectorAll('.okraj')].map(o => +(tr.right - o.getBoundingClientRect().right).toFixed(2));
          const zal = [...document.querySelectorAll('.vers')].filter(v => v.getClientRects().length && v.getBoundingClientRect().height > 1.9 * parseFloat(getComputedStyle(v).lineHeight)).map(v => v.textContent.slice(0, 25));
          return { pismo: parseFloat(getComputedStyle(t).fontSize), info: i, okrajOdPravehoOkraja: ok,
                   scrollW: document.documentElement.scrollWidth, sirka: innerWidth, zalomene: zal }; }""")
        print(ENGINE, w, json.dumps(r, ensure_ascii=False))
        if OUT: pg.locator("article").screenshot(path=f"{OUT}/t22-{ENGINE}-{w}.png")
        pg.close()
    b.close()
srv.shutdown()
