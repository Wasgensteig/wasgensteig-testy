"""Balík 1.34 – skutočná tlač vo Firefoxe (WebDriver print_page, A4, okraje 36 pt, bez pozadí) do PDF a PNG:
   opravy v nadpise majú byť v PDF kurzívou (pdf134.py). python tlac-firefox134.py <koreň> <port> <výstup>"""
import base64, functools, http.server, os, sys, threading, time
import pymupdf as fitz
from selenium import webdriver
from selenium.webdriver.common.print_page_options import PrintOptions
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pdf134 import rez_v_pdf
from vzor134 import TLAC
ROOT, PORT, OUT = sys.argv[1], int(sys.argv[2]), sys.argv[3]; os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
o = webdriver.FirefoxOptions(); o.add_argument("-headless")
d = webdriver.Firefox(options=o); d.set_window_size(900, 1200)
print("Firefox", d.capabilities.get("browserVersion"), flush=True)
zle = 0
for s, opravy in TLAC:
    d.get(f"http://127.0.0.1:{PORT}/sk/texty/{s}/")
    for _ in range(50):
        if d.execute_script("return document.fonts.status") == "loaded": break
        time.sleep(0.1)
    time.sleep(1.2)
    d.execute_script("window.WasgensteigAnimacia && WasgensteigAnimacia.ukazVsetko()")
    po = PrintOptions(); po.page_width = 21.0; po.page_height = 29.7
    po.margin_top = po.margin_bottom = po.margin_left = po.margin_right = 1.27; po.background = False
    pdf = os.path.join(OUT, f"firefox-tlac-{s}.pdf")
    open(pdf, "wb").write(base64.b64decode(d.print_page(po)))
    fitz.open(pdf)[0].get_pixmap(dpi=150, clip=fitz.Rect(0, 0, 595, 260)).save(pdf[:-4] + ".png")
    zle += rez_v_pdf(pdf, opravy, lambda x: print(x, flush=True))
d.quit(); srv.shutdown()
print(f"Firefox tlač nadpisov: chýb {zle}", flush=True)
