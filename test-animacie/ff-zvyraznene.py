"""Firefox: zvýraznený text v prečiarknutí – A ako na webe (box-decoration-break: clone), B so slice, C bez vrstvy text."""
import functools, http.server, io, os, sys, threading
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT, PORT, ENGINE = sys.argv[1], int(sys.argv[2]), sys.argv[3]; OUT = "test-animacie/vysledky"; os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
VARIANTY = {"A-web": "", "B-slice": ".zvyraznene { -webkit-box-decoration-break: slice !important; box-decoration-break: slice !important; }",
            "D-bez-farby-podkladu": ".zvyraznene { background-color: transparent !important; }",
            "E-dve-vrstvy": ":is(.preciarknute, s, del) .zvyraznene { background-image: linear-gradient(var(--farba-skrtu), var(--farba-skrtu)), linear-gradient(currentColor, currentColor) !important; background-size: 100% var(--hrubka-ciary, .05em), 100% 100% !important; background-position: 0 var(--vyska-ciary, .767em), 0 0 !important; background-clip: border-box, text !important; -webkit-background-clip: border-box, text !important; }",
            "G-vrstva3-ako-1.18": ":is(.preciarknute, s, del) .zvyraznene { background-size: 100% var(--hrubka-ciary, .05em), 100% 100%, 100% var(--hrubka-ciary, .05em) !important; }",
            "H-podklad-ako-obrazok": ":is(.preciarknute, s, del) .zvyraznene { background-color: transparent !important; background-image: linear-gradient(var(--farba-skrtu), var(--farba-skrtu)), linear-gradient(currentColor, currentColor), linear-gradient(var(--seda-svetla), var(--seda-svetla)) !important; background-size: 100% var(--hrubka-ciary, .05em), 100% 100%, 100% 100% !important; background-position: 0 var(--vyska-ciary, .767em), 0 0, 0 0 !important; }"}
with sync_playwright() as p:
    b = getattr(p, ENGINE).launch(); print(ENGINE, b.version)
    pg = b.new_page(viewport={"width": 390, "height": 1600}, device_scale_factor=2, reduced_motion="reduce")
    for meno, css in VARIANTY.items():
        pg.goto(f"http://127.0.0.1:{PORT}/anim/t98.html"); pg.wait_for_function("() => document.fonts.status === 'loaded'")
        if css: pg.add_style_tag(content=css)
        pg.wait_for_timeout(700)
        el = pg.locator("article .preciarknute:has(.zvyraznene)").first
        S = np.asarray(Image.open(io.BytesIO(el.screenshot())).convert("RGB")).astype(int)
        Image.fromarray(S.astype(np.uint8)).save(f"{OUT}/{ENGINE}-zvyraznene-{meno}.png")
        zb = pg.evaluate("""() => { const z = document.querySelector('article .preciarknute .zvyraznene'), e = z.closest('.preciarknute').getBoundingClientRect(), r = z.getBoundingClientRect();
          return [r.left - e.left, r.top - e.top, r.width, r.height, getComputedStyle(z).backgroundClip, getComputedStyle(z).boxDecorationBreak]; }""")
        x0, y0, w, h = [int(v * 2) for v in zb[:4]]
        blok = S[y0:y0 + h, x0:x0 + w]
        cierne = float((blok.max(axis=2) < 60).mean()); sive = float((np.abs(blok - 226).max(axis=2) <= 6).mean())
        print(f"  {meno}: v zvýraznení čiernych {100 * cierne:.0f} %, sivých {100 * sive:.0f} % | {zb[4]} | {zb[5]}", flush=True)
    b.close()
srv.shutdown()
