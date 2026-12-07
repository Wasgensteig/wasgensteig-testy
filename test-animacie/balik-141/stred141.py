"""Playwright (chromium, firefox, webkit): text na stred a sadzba v priestore, balík 1.41.
   python stred141.py <prehliadač> <skúšobný web> <port> <výstup>"""
import asyncio, functools, http.server, os, sys, threading
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from vzor141 import STRANKY, SIRKY, JS_STRED, vyhodnot, kluc
from playwright.async_api import async_playwright
PR, ROOT, PORT, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), os.path.abspath(sys.argv[4]); os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
out = lambda x: print(x, flush=True)
async def main():
    zle = 0
    async with async_playwright() as p:
        b = await getattr(p, PR).launch()
        out(f"{PR} {b.version}")
        for w in SIRKY:
            for dpr, pohyb in ((1, "no-preference"), (2, "no-preference"), (1, "reduce")):   # reduce: obmedziť pohyb (animácia neprebehne)
                for s in STRANKY:
                    ctx = await b.new_context(viewport={"width": w, "height": 900}, device_scale_factor=dpr, reduced_motion=pohyb)
                    pg = await ctx.new_page()
                    await pg.goto(f"http://127.0.0.1:{PORT}{s}", wait_until="load"); await pg.wait_for_timeout(2500)
                    m = await pg.evaluate(JS_STRED)
                    zle += vyhodnot(f"{PR} {w} dpr{dpr}" + (" bez pohybu" if pohyb == "reduce" else ""), s, m, out)
                    if dpr == 2 and w in (1280, 390) and kluc(s).startswith("test-"):
                        await pg.screenshot(path=os.path.join(OUT, f"{PR}-{w}-{kluc(s)}.png"), full_page=True)
                    await ctx.close()
        await b.close()
    out(f"{PR} balík 1.41: chýb {zle}")
asyncio.run(main()); srv.shutdown()
