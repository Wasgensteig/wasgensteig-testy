"""Balík 1.32 – tlač v Chromiu (Playwright page.pdf, A4, okraje 36 px) a rozbor PDF. python tlac-chromium132.py <koreň> <port> <výstup>"""
import functools, http.server, os, sys, threading
import pymupdf as fitz
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pdf132 import rozbor
ROOT, PORT, OUT = sys.argv[1], int(sys.argv[2]), sys.argv[3]; os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
zle = 0
with sync_playwright() as p:
    b = p.chromium.launch(); print("Chromium", b.version, flush=True); pg = b.new_page(viewport={"width": 900, "height": 1200})
    for s in ("zabehnuty-system", "test-zvyraznenie-nadpis-vsuvka", "test-zvyraznenie-proza", "test-diakritika"):
        pg.goto(f"http://127.0.0.1:{PORT}/sk/texty/{s}/"); pg.wait_for_function("() => document.fonts.status === 'loaded'"); pg.wait_for_timeout(800)
        pdf = os.path.join(OUT, f"chromium-tlac-{s}.pdf")
        pg.pdf(path=pdf, format="A4", margin={"top": "36px", "bottom": "36px", "left": "36px", "right": "36px"})
        fitz.open(pdf)[0].get_pixmap(dpi=200).save(pdf[:-4] + ".png")
        zle += rozbor(pdf, lambda x: print(x, flush=True))
    b.close()
srv.shutdown()
print(f"Chromium tlač: strán s obrázkami {zle}", flush=True)
