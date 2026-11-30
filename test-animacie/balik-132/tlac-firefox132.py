"""Balík 1.32 – skutočná tlač vo Firefoxe (WebDriver print_page, A4, okraje 36 pt; pozadia vypnuté aj zapnuté) do PDF a PNG
   a rozbor PDF (pdf132.py): obrázky, presah podkladu, podklad vo vsuvke. python tlac-firefox132.py <koreň> <port> <výstup>"""
import base64, functools, http.server, os, sys, threading, time
import pymupdf as fitz
from selenium import webdriver
from selenium.webdriver.common.print_page_options import PrintOptions
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pdf132 import rozbor
ROOT, PORT, OUT = sys.argv[1], int(sys.argv[2]), sys.argv[3]; os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
o = webdriver.FirefoxOptions(); o.add_argument("-headless")
d = webdriver.Firefox(options=o); d.set_window_size(900, 1200)
print("Firefox", d.capabilities.get("browserVersion"), flush=True)
zle = 0
for s in ("zabehnuty-system", "test-zvyraznenie-nadpis-vsuvka", "test-zvyraznenie-proza", "test-diakritika"):
    d.get(f"http://127.0.0.1:{PORT}/sk/texty/{s}/")
    for _ in range(50):
        if d.execute_script("return document.fonts.status") == "loaded": break
        time.sleep(0.1)
    time.sleep(1.2)
    d.execute_script("window.WasgensteigAnimacia && WasgensteigAnimacia.ukazVsetko()")
    for poz in (False, True):
        po = PrintOptions(); po.page_width = 21.0; po.page_height = 29.7
        po.margin_top = po.margin_bottom = po.margin_left = po.margin_right = 1.27; po.background = poz
        pdf = os.path.join(OUT, f"firefox-tlac-{s}{'-pozadia' if poz else ''}.pdf")
        open(pdf, "wb").write(base64.b64decode(d.print_page(po)))
        fitz.open(pdf)[0].get_pixmap(dpi=200).save(pdf[:-4] + ".png")
        zle += rozbor(pdf, lambda x: print(x, flush=True))
d.quit(); srv.shutdown()
print(f"Firefox tlač: strán s obrázkami {zle}", flush=True)
