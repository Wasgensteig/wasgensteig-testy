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

TEXTY = {"meditacia": ("Meditácia", "28"), "usne": ("Ušné", "48")}
def bez(vzor, h, flags=re.S):
    h2 = re.sub(vzor, "", h, flags=flags)
    assert h2 != h, vzor
    return h2
def styl(css):
    return lambda h: h.replace("</head>", f"<style>{css}</style></head>")
PODOBY = {
    # 5. kolo: medzera pred listovaním okrajom, vložkou ani blokom nepomohla – Firefox článok od listovania neoddelí.
    # 6. kolo: listovanie mimo toku (absolútne, s rezervou dole v main), BFC, posun záhlavia (láme sa vnútri článku?).
    "povodna": lambda h: h,
    "n1-abs-rezerva": styl("@media print { main:has(.listovanie) { position: relative !important; padding-bottom: 6rem !important; } "
                           ".listovanie { position: absolute !important; left: var(--okraj); right: var(--okraj); bottom: 0; padding-top: 0 !important; } }"),
    "n2-flow-root": styl("@media print { article.text { display: flow-root !important; } }"),
    "n3-telo-padding": styl("@media print { .text-telo { padding-bottom: 0.1px !important; } }"),
    "n4-posun-hlavicky": styl("@media print { .hlavicka { margin-bottom: 150px !important; } }"),
    "n5-bez-zapornych": styl("@media print { .listovanie a { margin: 0 !important; padding: 0 !important; } }"),
}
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
    out(f"{t:9} {meno:22} listov {len(doc)}, názov na 1. liste: {nazov in doc[0].get_text()}, číslo {poloha[-1] if poloha else '?'}, pätička na liste {pat}")
d.quit(); srv.shutdown()
