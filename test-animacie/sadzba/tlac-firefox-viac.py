"""Firefox (WebDriver print_page, A4): na ktorej strane začína text? Starý web, test t22, a to isté s body {display: block} pri tlači.
   python tlac-firefox-viac.py <koreň starý> <koreň test> <port> <výstup>"""
import base64, functools, http.server, os, sys, threading, time
import fitz
from selenium import webdriver
from selenium.webdriver.common.print_page_options import PrintOptions
OLD, TEST, PORT, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]; os.makedirs(OUT, exist_ok=True)
def server(root, port):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Q, directory=root)); threading.Thread(target=s.serve_forever, daemon=True).start(); return s
s1, s2 = server(OLD, PORT), server(TEST, PORT + 1)
o = webdriver.FirefoxOptions(); o.add_argument("-headless")
d = webdriver.Firefox(options=o); d.set_window_size(900, 1200)
po = PrintOptions(); po.page_width = 21.0; po.page_height = 29.7
po.margin_top = po.margin_bottom = po.margin_left = po.margin_right = 1.27; po.background = False
FIXY = {"": "", "-main": "main:has(.listovanie) { display: block !important; }", "-main-body": "body { display: block !important; min-height: 0 !important; } main:has(.listovanie) { display: block !important; }"}
for port, cesta in ((PORT, "meditacia"), (PORT, "zaluzie"), (PORT, "kusok-hliny"), (PORT + 1, "test-sadzba-v-priestore")):
    for fix, css in FIXY.items():
        d.get(f"http://127.0.0.1:{port}/sk/texty/{cesta}/")
        for _ in range(50):
            if d.execute_script("return document.fonts.status") == "loaded": break
            time.sleep(0.1)
        time.sleep(1.0)
        if css: d.execute_script("const s = document.createElement('style'); s.textContent = '@media print { ' + arguments[0] + ' }'; document.head.appendChild(s);", css); time.sleep(0.3)
        prvy = d.execute_script("const v = document.querySelector('.text-telo .vers, .text-telo p'); return v.textContent.trim().split(/\\s+/).slice(0, 2).join(' ');")
        meno = f"ff-{cesta}{fix}"
        pdf = os.path.join(OUT, meno + ".pdf"); open(pdf, "wb").write(base64.b64decode(d.print_page(po)))
        doc = fitz.open(pdf); strana = next((i + 1 for i, s in enumerate(doc) if s.search_for(prvy)), None)
        print(meno, "strán:", len(doc), "| text začína na strane:", strana, f"(„{prvy}“)", flush=True)
        doc[strana - 1 if strana else 0].get_pixmap(dpi=60).save(os.path.join(OUT, meno + "-1.png"))
d.quit(); s1.shutdown(); s2.shutdown()
