"""Skúšobná stránka značiek (anim/t96.html): plán a snímky v zvolených časoch.
   python znacky-snimky.py <engine> <koreň> <port> <výstup.png>"""
import functools, http.server, threading, io, sys
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright
ENG, ROOT, PORT, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=s.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = getattr(p, ENG).launch()
    ctx = b.new_context(viewport={"width": 430, "height": 1200}, device_scale_factor=2, reduced_motion="reduce")
    pg = ctx.new_page(); chyby = []
    pg.on("pageerror", lambda e: chyby.append(str(e)))
    pg.goto(f"http://127.0.0.1:{PORT}/anim/t96.html"); pg.wait_for_function("() => document.fonts.status === 'loaded'"); pg.wait_for_timeout(1000)
    plan = pg.evaluate("""() => WasgensteigAnimacia.plan(document.querySelector('[data-animacia]'), true).kroky.map(k => [Math.round(k.t), Math.round(k.d), k.popis])""")
    for k in plan: print(ENG, k, flush=True)
    casy = [0, 1700, 2800] + [k[0] + k[1] * 0.5 for k in plan if k[1] and k[0] >= 3000] + [20000]
    snimky = []
    for t in casy:
        pg.evaluate("(t) => WasgensteigAnimacia.pretoc(document.querySelector('[data-animacia]'), t)", t)
        im = Image.open(io.BytesIO(pg.locator(".text-telo").screenshot(animations="disabled"))).convert("RGB")
        c = Image.new("RGB", (im.width, im.height + 30), "white"); c.paste(im, (0, 30)); ImageDraw.Draw(c).text((6, 6), f"{ENG} {t/1000:.3f} s", fill=(0, 0, 200))
        snimky.append(c)
    st = 3; w = max(i.width for i in snimky); h = max(i.height for i in snimky); r = (len(snimky) + st - 1) // st
    har = Image.new("RGB", (w * st, h * r), "white")
    for i, im in enumerate(snimky): har.paste(im, ((i % st) * w, (i // st) * h))
    har.save(OUT); print(ENG, "chyby JS:", chyby, flush=True)
    b.close()
