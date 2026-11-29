"""Oblúčiky pri tlači: kontrolná stránka v šírke iPhonu (390) a desktopu (900), varianty s prekreslením.
   python oblucky.py safari|firefox <koreň> <port>  -> vysledky/ob-<engine>-<variant>-<sirka>.png + udalosti"""
import base64, functools, http.server, os, subprocess, sys, threading, time, traceback
import fitz
ENGINE, ROOT, PORT = sys.argv[1], sys.argv[2], int(sys.argv[3])
OUT = "test-animacie/vysledky"; os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
def vyrez(pdf, png):
    d = fitz.open(pdf)
    for s in d:
        r = s.search_for("Teraz:")
        if r:
            r = r[0]; s.get_pixmap(dpi=250, clip=fitz.Rect(0, r.y0 - 15, s.rect.width, r.y1 + 170)).save(png); return f"{len(d)} str."
    return "Oblúčiky nenájdené"
PLAN = [("navrh", 390), ("navrh", 900)]
if ENGINE == "safari":
    print(subprocess.run(["sw_vers"], capture_output=True, text=True).stdout, flush=True)
    for v, w in PLAN:
        pdf = os.path.abspath(f"{OUT}/ob-safari-{v}-{w}.pdf")
        try:
            r = subprocess.run(["swift", "test-animacie/tlac-safari2.swift", f"http://127.0.0.1:{PORT}/ob/k-{v}.html", pdf, str(w)], capture_output=True, text=True, timeout=240)
            print(v, w, r.stdout.strip(), r.stderr.strip()[-600:], flush=True)
        except subprocess.TimeoutExpired:
            print(v, w, "čas vypršal", flush=True); continue
        if os.path.exists(pdf): print(v, w, vyrez(pdf, pdf[:-4] + ".png"), flush=True)
else:
    from selenium import webdriver
    from selenium.webdriver.common.print_page_options import PrintOptions
    o = webdriver.FirefoxOptions(); o.add_argument("-headless"); d = webdriver.Firefox(options=o)
    print("firefox", d.capabilities.get("browserVersion"), flush=True)
    try:
        for v, w in PLAN:
            d.set_window_size(w, 900)
            d.get(f"http://127.0.0.1:{PORT}/ob/k-{v}.html"); time.sleep(2)
            d.execute_script("window.WasgensteigAnimacia && WasgensteigAnimacia.ukazVsetko()"); time.sleep(0.3)
            iw = d.execute_script("return innerWidth")
            po = PrintOptions(); po.background = True; po.page_width = 21.0; po.page_height = 29.7
            pdf = f"{OUT}/ob-firefox-{v}-{w}.pdf"
            open(pdf, "wb").write(base64.b64decode(d.print_page(po))); time.sleep(0.5)
            print(v, w, "innerWidth", iw, vyrez(pdf, pdf[:-4] + ".png"), "udalosti:", d.execute_script("return JSON.stringify(window.__log)"), flush=True)
    except Exception:
        traceback.print_exc()
    finally:
        d.quit()
srv.shutdown()
