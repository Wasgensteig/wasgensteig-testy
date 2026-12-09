"""Ladenie tlače vo Firefoxe (9. 12. 2026): Meditácia sa tlačí na 3 listy, prvý len so záhlavím. Ktorá časť stránky
   to spôsobí? Stránka sa vytlačí v rôznych podobách (bez skriptov, bez CSS Grafiky, bez záhlavia …).
   python ladenie-firefox.py <skúšobný web> <port> <výstup>"""
import base64, functools, http.server, os, re, shutil, sys, tempfile, threading, time
import pymupdf
from selenium import webdriver
from selenium.webdriver.common.print_page_options import PrintOptions
ROOT, PORT, OUT = sys.argv[1], int(sys.argv[2]), os.path.abspath(sys.argv[3]); os.makedirs(OUT, exist_ok=True)
W = os.path.join(tempfile.mkdtemp(), "web"); shutil.copytree(ROOT, W)
out = lambda x: print(x, flush=True)

zaklad = open(f"{W}/sk/texty/meditacia/index.html", encoding="utf-8").read()
def bez(vzor, h, flags=re.S):
    h2 = re.sub(vzor, "", h, flags=flags)
    assert h2 != h, vzor
    return h2
def styl(css):
    return lambda h: h.replace("</head>", f"<style>{css}</style></head>")
PODOBY = {
    "povodna": lambda h: h,
    "bez-skriptov": lambda h: bez(r"<script\b.*?</script>", h),
    "bez-css-grafiky": lambda h: bez(r'<link[^>]*wasgensteig-vsuvka\.css[^>]*>', h),
    "bez-zahlavia": lambda h: bez(r'<header class="hlavicka".*?</header>', h),
    "bez-druhu": lambda h: bez(r'<p class="druh">.*?</p>', h),
    "bez-listovania": lambda h: bez(r'<nav class="listovanie".*?</nav>', h),
    "bez-paticky": lambda h: bez(r'<footer class="paticka".*?</footer>', h),
    "vsetko-blok": styl("@media print { html, body, main, article, header, footer, nav, div, p { display: block !important; "
                        "min-height: 0 !important; height: auto !important; width: auto !important; } }"),
    "bez-pisma-kapitalky": styl(".text-hlavicka .druh { font-family: 'EB Garamond' !important; }"),
    "riadkovanie": styl("@media print { .strofa { margin: 0 0 1em !important; } }"),
}
for meno, f in PODOBY.items():
    os.makedirs(f"{W}/__l/{meno}", exist_ok=True)
    try: h = f(zaklad)
    except AssertionError as e: out(f"  {meno}: vzor sa nenašiel ({e})"); continue
    open(f"{W}/__l/{meno}/index.html", "w", encoding="utf-8").write(h)

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=W)); threading.Thread(target=srv.serve_forever, daemon=True).start()
o = webdriver.FirefoxOptions(); o.add_argument("-headless")
d = webdriver.Firefox(options=o); d.set_window_size(900, 1200)
out(f"Firefox {d.capabilities.get('browserVersion')}")
for meno in PODOBY:
    if not os.path.exists(f"{W}/__l/{meno}/index.html"): continue
    d.get(f"http://127.0.0.1:{PORT}/__l/{meno}/")
    for _ in range(50):
        if d.execute_script("return document.fonts.status") == "loaded": break
        time.sleep(0.1)
    time.sleep(1.2)
    d.execute_script("window.WasgensteigAnimacia && WasgensteigAnimacia.ukazVsetko()")
    info = d.execute_script("""var a = document.querySelector('article'); if (!a) return 'bez článku';
      var c = getComputedStyle(a); return 'článok style=' + (a.getAttribute('style') || '') + ' class=' + a.className
        + ' display=' + c.display + ' overflow=' + c.overflow + ' contain=' + c.contain + ' breakInside=' + c.breakInside
        + ' h=' + Math.round(a.getBoundingClientRect().height);""")
    po = PrintOptions(); po.page_width = 21.0; po.page_height = 29.7
    po.margin_top = po.margin_bottom = po.margin_left = po.margin_right = 1.27
    pdf = f"{OUT}/ladenie-firefox-{meno}.pdf"; open(pdf, "wb").write(base64.b64decode(d.print_page(po)))
    doc = pymupdf.open(pdf)
    out(f"{meno:22} listov {len(doc)}, názov na 1. liste: {'Meditácia' in doc[0].get_text()}, 1. list: "
        f"{[b[4][:20].replace(chr(10), ' ') for b in doc[0].get_text('blocks')][:4]} | {info}")
d.quit(); srv.shutdown()
