"""Podoba stránky textu v Playwright (chromium, firefox, webkit): štyri okná, iPhone v WebKite a snímky; vo Firefoxe aj tlač.
   python podoba.py <prehliadač> <skúšobný web> <port> <výstup>"""
import base64, functools, http.server, os, shutil, sys, tempfile, threading, time
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from vzor import JS, STRANKY, OKNA, TLAC, vyhodnot, vyhodnot_tlac, pridaj_pred, kluc
from playwright.sync_api import sync_playwright
PREH, ROOT, PORT, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), os.path.abspath(sys.argv[4]); os.makedirs(OUT, exist_ok=True)
W = os.path.join(tempfile.mkdtemp(), "web"); shutil.copytree(ROOT, W); pridaj_pred(W)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=W)); threading.Thread(target=srv.serve_forever, daemon=True).start()
out = lambda x: print(x, flush=True)
SNIMKY = ("/sk/texty/usne/", "/sk/texty/sloboda/", "/sk/texty/meditacia/")
zle = 0
with sync_playwright() as p:
    b = getattr(p, PREH).launch()
    out(f"{PREH} {b.version}")
    kontexty = [(f"{w}x{h}", dict(viewport={"width": w, "height": h})) for w, h in OKNA]
    if PREH == "webkit":
        kontexty.append(("iPhone", dict(p.devices["iPhone 15"])))
    for meno, nast in kontexty:
        k = b.new_context(**nast); pg = k.new_page()
        for s in STRANKY:
            pg.goto(f"http://127.0.0.1:{PORT}{s}"); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(400)
            zle += vyhodnot(f"{PREH} {meno}", s, pg.evaluate(JS), out)
            if s in SNIMKY and meno in ("390x844", "1280x800", "iPhone"):
                pg.screenshot(path=f"{OUT}/{PREH}-{meno}-{kluc(s)}.png")
        k.close()
    if PREH == "chromium":   # tlač v Chromiu (len Playwright Chromium vie PDF)
        pg = b.new_page()
        for t, nazov in TLAC:
            for cesta, pdf in ((f"/sk/texty/{t}/", f"{OUT}/chromium-tlac-{t}.pdf"), (f"/__pred/sk/texty/{t}/", f"{OUT}/chromium-tlac-pred-{t}.pdf")):
                pg.goto(f"http://127.0.0.1:{PORT}{cesta}"); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(400); pg.pdf(path=pdf, format="A4")
            zle += vyhodnot_tlac("chromium", t, nazov, f"{OUT}/chromium-tlac-{t}.pdf", f"{OUT}/chromium-tlac-pred-{t}.pdf", out)
    b.close()
out(f"{PREH}: chýb {zle}")

# Tlač vo Firefoxe (WebDriver print_page, A4, okraje 1,27 cm): krátky text na jednu stranu, pätička nesmie odísť na ďalší list.
if PREH == "firefox":
    import pymupdf
    from selenium import webdriver
    from selenium.webdriver.common.print_page_options import PrintOptions
    o = webdriver.FirefoxOptions(); o.add_argument("-headless")
    d = webdriver.Firefox(options=o); d.set_window_size(900, 1200)
    def tlac(cesta, pdf):
        d.get(f"http://127.0.0.1:{PORT}{cesta}")
        for _ in range(50):
            if d.execute_script("return document.fonts.status") == "loaded": break
            time.sleep(0.1)
        time.sleep(1.2)
        d.execute_script("window.WasgensteigAnimacia && WasgensteigAnimacia.ukazVsetko()")
        po = PrintOptions(); po.page_width = 21.0; po.page_height = 29.7
        po.margin_top = po.margin_bottom = po.margin_left = po.margin_right = 1.27
        open(pdf, "wb").write(base64.b64decode(d.print_page(po)))
    for s, nazov in TLAC:
        po, pred = f"{OUT}/firefox-tlac-{s}.pdf", f"{OUT}/firefox-tlac-pred-{s}.pdf"
        tlac(f"/sk/texty/{s}/", po); tlac(f"/__pred/sk/texty/{s}/", pred)
        zle += vyhodnot_tlac("firefox", s, nazov, po, pred, out)
    d.quit()
    out(f"firefox s tlačou: chýb {zle}")
srv.shutdown()
