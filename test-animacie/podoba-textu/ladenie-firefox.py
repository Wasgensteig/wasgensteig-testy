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

import glob, html as _html
TEXTY = {}
for f in sorted(glob.glob(f"{W}/sk/texty/*/index.html")):
    t = f.split("/")[-2]; h = open(f, encoding="utf-8").read()
    m = re.search(r'data-druh-cislo="[^"#]*#t(\d+)"', h); n = re.search(r'<p class="druh">(?:<a[^>]*>)?([^<]+)<', h)
    if m and n: TEXTY[t] = (_html.unescape(n.group(1)).strip(), m.group(1))   # druh: je na 1. liste aj začiatok textu?
def bez(vzor, h, flags=re.S):
    h2 = re.sub(vzor, "", h, flags=flags)
    assert h2 != h, vzor
    return h2
def styl(css):
    return lambda h: h.replace("</head>", f"<style>{css}</style></head>")
# 8. kolo: bez listovania v tlači sa Meditácia vytlačí dobre pri každej dĺžke; s listovaním zlyhá v okne asi 40 px.
# 9. kolo: ktoré zverejnené texty sú dnes v tom okne (tlač vo Firefoxe so súčasným štýlom)?
PODOBY = {"dnes": lambda h: h}
for t in TEXTY:
    zaklad = open(f"{W}/sk/texty/{t}/index.html", encoding="utf-8").read()
    for meno, f in PODOBY.items():
        os.makedirs(f"{W}/__l/{t}-{meno}", exist_ok=True)
        try: h = f(zaklad)
        except AssertionError as e: out(f"  {meno}: vzor sa nenašiel ({e})"); continue
        open(f"{W}/__l/{t}-{meno}/index.html", "w", encoding="utf-8").write(h)

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=W)); threading.Thread(target=srv.serve_forever, daemon=True).start()
o = webdriver.FirefoxOptions(); o.add_argument("-headless")
d = webdriver.Firefox(options=o); d.set_window_size(900, 1200)
out(f"Firefox {d.capabilities.get('browserVersion')}")
for t, (nazov, cislo) in TEXTY.items():
  for meno in PODOBY:
    if not os.path.exists(f"{W}/__l/{t}-{meno}/index.html"): continue
    d.get(f"http://127.0.0.1:{PORT}/__l/{t}-{meno}/")
    for _ in range(50):
        if d.execute_script("return document.fonts.status") == "loaded": break
        time.sleep(0.1)
    time.sleep(1.2)
    d.execute_script("window.WasgensteigAnimacia && WasgensteigAnimacia.ukazVsetko()")
    po = PrintOptions(); po.page_width = 21.0; po.page_height = 29.7
    po.margin_top = po.margin_bottom = po.margin_left = po.margin_right = 1.27
    pdf = f"{OUT}/ladenie-firefox-{t}-{meno}.pdf"; open(pdf, "wb").write(base64.b64decode(d.print_page(po)))
    doc = pymupdf.open(pdf)
    poloha = [f"list {i + 1} na {w[3] / pg.rect.height:.2f}" for i, pg in enumerate(doc) for w in pg.get_text("words") if w[4] == cislo]
    pat = [i + 1 for i, pg in enumerate(doc) if "Impressum" in pg.get_text()]
    zle_t = nazov not in doc[0].get_text()
    out(f"{'ZLE ' if zle_t else 'ok  '}{t:28} listov {len(doc)}, začiatok názvu na 1. liste: {not zle_t}, číslo {poloha[-1] if poloha else '?'}")
d.quit(); srv.shutdown()
