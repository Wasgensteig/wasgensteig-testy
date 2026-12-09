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
    # 1. kolo (Firefox 161): pomohlo len to, čo stránku skrátilo (bez záhlavia, druhu, listovania, menšie medzery medzi
    # strofami) – článok sa vo Firefoxe nedelí, celý ide na ďalší list. 2. kolo: čo ho robí nedeliteľným?
    "povodna": lambda h: h,
    "dlhy-text": lambda h: h.replace('<div class="text-telo">', '<div class="text-telo">' + re.search(r'<div class="text-telo">(.*?)</div>', h, re.S).group(1) * 2, 1),
    "bez-styl-css": lambda h: bez(r'<link[^>]*assets/css/styl\.css[^>]*>', h),
    "bez-tried-v-tele": lambda h: re.sub(r'(<div class="text-telo">)(.*?)(</div>)', lambda m: m.group(1) + re.sub(r' class="[^"]*"', "", m.group(2)) + m.group(3), h, count=1, flags=re.S),
    "bez-tried-clanku": lambda h: h.replace('<article class="text text--vers"', '<article'),
    "bez-main-id": lambda h: h.replace('<main id="obsah">', '<main>'),
    "clanok-mimo-main": lambda h: h.replace('<main id="obsah">', '<div>').replace('</main>', '</div>'),
    "bez-lang-hyphens": styl("@media print { * { hyphens: manual !important; text-wrap: wrap !important; } }"),
    "bez-orphans": styl("@media print { * { orphans: 1 !important; widows: 1 !important; break-inside: auto !important; } }"),
    "bez-fit-content": styl("@media print { article.text { width: auto !important; max-width: none !important; margin-inline: 0 !important; } }"),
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
