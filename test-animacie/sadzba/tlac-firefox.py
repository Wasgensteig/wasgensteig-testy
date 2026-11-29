"""Skutočná tlač vo Firefoxe (WebDriver print_page, A4, okraje 36 pt) testu t22 do PDF, PNG a meranie polôh.
   python tlac-firefox.py <koreň> <port> <výstup>"""
import base64, functools, http.server, os, subprocess, sys, threading, time
import fitz
from selenium import webdriver
from selenium.webdriver.common.print_page_options import PrintOptions
ROOT, PORT, OUT = sys.argv[1], int(sys.argv[2]), sys.argv[3]; os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
o = webdriver.FirefoxOptions(); o.add_argument("-headless")
d = webdriver.Firefox(options=o); d.set_window_size(900, 1200)
d.get(f"http://127.0.0.1:{PORT}/sk/texty/test-sadzba-v-priestore/")
for _ in range(50):
    if d.execute_script("return document.fonts.status") == "loaded": break
    time.sleep(0.1)
time.sleep(1.2)
print("Firefox", d.capabilities.get("browserVersion"), flush=True)
po = PrintOptions(); po.page_width = 21.0; po.page_height = 29.7
po.margin_top = po.margin_bottom = po.margin_left = po.margin_right = 1.27; po.background = False
pdf = os.path.join(OUT, "t22-firefox-tlac.pdf")
open(pdf, "wb").write(base64.b64decode(d.print_page(po))); d.quit(); srv.shutdown()
doc = fitz.open(pdf)
for i, s in enumerate(doc): s.get_pixmap(dpi=150).save(os.path.join(OUT, f"t22-firefox-tlac-{i + 1}.png"))
subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), "sadzba-pdf.py"), pdf, "firefox-tlač"])
