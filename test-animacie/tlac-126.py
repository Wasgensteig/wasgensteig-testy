"""Tlač uprostred animácie prečiarknutých znamienok (balík 1.26): v čase t sa prepne médium na print, snímka článku sa porovná
s tlačou hotového textu; zvlášť sa spočítajú rozdiely v oblastiach oblúčikov. Potom späť na obrazovku:
sú pripravené obrázky oblúčikov stále k dispozícii (stav sa nastaví hneď)?
   python tlac-1231.py <engine> <koreň> <port>"""
import functools, http.server, io, threading, sys, json
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
ENG, ROOT, PORT = sys.argv[1], sys.argv[2], int(sys.argv[3])
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{PORT}/anim/t95.html"
BOXY = "() => { const a = document.querySelector('article').getBoundingClientRect(); return [...document.querySelectorAll('.preciarknute-znamienko')].map(e => { const r = e.getBoundingClientRect(); return [r.left - a.left, r.top - a.top - 12, r.right - a.left, r.bottom - a.top + 12]; }); }"
def snimka(pg):
    return np.asarray(Image.open(io.BytesIO(pg.locator("article").screenshot(animations="disabled"))).convert("RGB")).astype(np.int16)
with sync_playwright() as p:
    b = getattr(p, ENG).launch()
    dpr = 2
    # vzor: tlač hotového textu (bez animácie)
    pg = b.new_page(viewport={"width": 390, "height": 1000}, device_scale_factor=dpr, reduced_motion="reduce")
    pg.goto(URL); pg.wait_for_function("() => document.fonts.status === 'loaded'"); pg.wait_for_timeout(900)
    pg.emulate_media(media="print"); pg.wait_for_timeout(300); R = snimka(pg); boxy = pg.evaluate(BOXY); pg.close()
    vys = []
    for cas in (1700, 3500, 9800, 11550, 12300):
        pg = b.new_page(viewport={"width": 390, "height": 1000}, device_scale_factor=dpr)
        pg.goto(URL); pg.wait_for_function("() => document.fonts.status === 'loaded'")
        pg.wait_for_timeout(cas)
        stav = pg.evaluate("() => [...document.querySelectorAll('.slabiky')].map(e => (e.style.getPropertyValue('--obluciky-obr') || '').length)")
        pg.emulate_media(media="print"); pg.wait_for_timeout(60)
        S = snimka(pg)
        r = {"čas ms": cas}
        if S.shape != R.shape: r["rozmer"] = [S.shape, R.shape]
        else:
            d = np.abs(S - R).max(axis=2)
            r["článok px"] = int((d > 0).sum()); r["článok max"] = int(d.max())
            m = np.zeros(d.shape, bool)
            for x0, y0, x1, y1 in boxy:
                m[max(0, int(y0 * dpr)):int(y1 * dpr), max(0, int(x0 * dpr)):int(x1 * dpr)] = True
            r["znamienka px"] = int((d[m] > 0).sum()); r["znamienka max"] = int(d[m].max()) if m.any() else 0
        vys.append(r); pg.close()
        print(ENG, b.version, json.dumps(r, ensure_ascii=False), flush=True)
    # priamo CSS 1.28: maska čiary ponechaná (skrytá, z polovice), potom tlač
    URLB = f"http://127.0.0.1:{PORT}/anim/t95-bez.html"
    for m in ("linear-gradient(transparent, transparent)", "linear-gradient(to right, #000 0px, transparent 3px)"):
        pg = b.new_page(viewport={"width": 390, "height": 1000}, device_scale_factor=dpr)
        pg.goto(URLB); pg.wait_for_function("() => document.fonts.status === 'loaded'"); pg.wait_for_timeout(900)
        pg.emulate_media(media="print"); pg.wait_for_timeout(300); RB = snimka(pg); pg.emulate_media(media="screen"); pg.wait_for_timeout(300)
        pg.evaluate("(m) => document.querySelectorAll('.preciarknute-znamienko').forEach(e => e.style.setProperty('--pz-maska', m))", m)
        pg.wait_for_timeout(150); OBR = snimka(pg)
        pg.emulate_media(media="print"); pg.wait_for_timeout(60); S = snimka(pg)
        d = np.abs(S - RB).max(axis=2); d2 = np.abs(OBR - RB).max(axis=2) if OBR.shape == RB.shape else None
        print(ENG, "maska ponechaná", m[:40], json.dumps({"tlač oproti celým px": int((d > 0).sum()), "max": int(d.max()), "(na obrazovke sa líši px)": None if d2 is None else int((d2 > 0).sum())}, ensure_ascii=False), flush=True)
        pg.close()
    b.close()
srv.shutdown()
