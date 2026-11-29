"""Firefox (WebDriver print_page, A4): prečo sa text pri tlači presunie na 2. stranu? Varianty CSS (bez @media, overené
   cez getComputedStyle) a stránka bez JavaScriptu.   python tlac-firefox-diag.py <koreň starý> <koreň test> <port> <výstup>"""
import base64, functools, http.server, json, os, sys, threading, time
import fitz
from selenium import webdriver
from selenium.webdriver.common.print_page_options import PrintOptions
OLD, TEST, PORT, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]; os.makedirs(OUT, exist_ok=True)
def server(root, port):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Q, directory=root)); threading.Thread(target=s.serve_forever, daemon=True).start(); return s
s1, s2 = server(OLD, PORT), server(TEST, PORT + 1)
po = PrintOptions(); po.page_width = 21.0; po.page_height = 29.7
po.margin_top = po.margin_bottom = po.margin_left = po.margin_right = 1.27; po.background = False
VAR = {
  "A-nic": "",
  "K-main-bez-spodku": "main { padding-bottom: 0 !important; }",
}
TEXTY = [(PORT, t) for t in sorted(os.listdir(os.path.join(OLD, "sk", "texty"))) if os.path.isdir(os.path.join(OLD, "sk", "texty", t))] + [(PORT + 1, "test-sadzba-v-priestore")]
def vytlac(d, port, cesta, meno, css):
    d.get(f"http://127.0.0.1:{port}/sk/texty/{cesta}/")
    for _ in range(50):
        if d.execute_script("return document.fonts.status") == "loaded": break
        time.sleep(0.1)
    time.sleep(0.8)
    if css: d.execute_script("const s = document.createElement('style'); s.textContent = arguments[0]; document.head.appendChild(s);", css); time.sleep(0.3)
    st = d.execute_script("""const g = s => { const e = document.querySelector(s); if (!e) return '-'; const c = getComputedStyle(e); return c.display + '/' + c.minHeight + '/' + c.breakInside; };
      return ['html', 'body', 'main', 'article', '.text-telo', '.strofa', '.vers', '.listovanie', 'h1'].map(s => s + '=' + g(s)).join(' ');""")
    pdf = os.path.join(OUT, meno + ".pdf"); open(pdf, "wb").write(base64.b64decode(d.print_page(po)))
    doc = fitz.open(pdf); kde = []
    for i, s in enumerate(doc):
        for b in s.get_text("blocks"):
            t = b[4].strip()
            if i == 0 and b[1] > 90 and not kde: kde.append(f"text@1:{round(b[1])}")
            if t.startswith("O mne") or t.isdigit(): kde.append(f"{t[:6]}@{i + 1}:{round(b[1])}")
        if i == 0 and not kde: kde.append("PRVÁ STRANA BEZ TEXTU")
    print(f"{meno:48} strán {len(doc)} | {' '.join(kde)}", flush=True)
    return st
o = webdriver.FirefoxOptions(); o.add_argument("-headless")
d = webdriver.Firefox(options=o); d.set_window_size(900, 1200)
print("Firefox", d.capabilities.get("browserVersion"), flush=True)
for port, cesta in TEXTY:
    for v, css in VAR.items():
        st = vytlac(d, port, cesta, f"{cesta}-{v}", css)
        pass
d.quit(); s1.shutdown(); s2.shutdown()
