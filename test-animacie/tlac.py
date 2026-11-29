"""Tlač bez pozadí cez WebDriver (Firefox: geckodriver, Safari: safaridriver) → PDF a PNG do test-animacie/vysledky.
   a) t98 uprostred animácie bez zásahu (či sa pred tlačou zastaví), b) t98 a t99 po ukazVsetko()."""
import base64, functools, http.server, os, sys, threading, time, traceback
from selenium import webdriver
from selenium.webdriver.common.print_page_options import PrintOptions
import fitz
ENGINE, ROOT, PORT = sys.argv[1], sys.argv[2], int(sys.argv[3])
OUT = "test-animacie/vysledky"; os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
if ENGINE == "firefox":
    o = webdriver.FirefoxOptions(); o.add_argument("-headless"); d = webdriver.Firefox(options=o)
else:
    d = webdriver.Safari()
d.set_window_size(1000, 1300)
print(ENGINE, d.capabilities.get("browserName"), d.capabilities.get("browserVersion"), flush=True)
def nacitaj(c):
    d.get(f"http://127.0.0.1:{PORT}/anim/t{c}.html")
    for _ in range(50):
        if d.execute_script("return document.fonts.status") == "loaded": break
        time.sleep(0.1)
def vytlac(meno):
    po = PrintOptions(); po.background = False; po.page_width = 21.0; po.page_height = 29.7
    try:
        pdf = base64.b64decode(d.print_page(po))
    except Exception as e:
        print(f"TLAČ {meno}: nepodarilo sa – {type(e).__name__}: {str(e)[:300]}", flush=True); return
    open(f"{OUT}/{meno}.pdf", "wb").write(pdf)
    doc = fitz.open(f"{OUT}/{meno}.pdf"); doc[0].get_pixmap(dpi=150).save(f"{OUT}/{meno}.png"); doc[0].get_pixmap(dpi=400).save(f"{OUT}/{meno}-400.png")
    print(f"TLAČ {meno}: {len(doc)} str., {len(pdf)} B", flush=True)
try:
    for c in (97, 32):
        nacitaj(c); time.sleep(1)
        d.execute_script("window.WasgensteigAnimacia && WasgensteigAnimacia.ukazVsetko()"); time.sleep(0.3)
        vytlac(f"{ENGINE}-t{c}")
        d.save_screenshot(f"{OUT}/{ENGINE}-t{c}-obrazovka.png")
except Exception:
    traceback.print_exc()
finally:
    d.quit(); srv.shutdown()
