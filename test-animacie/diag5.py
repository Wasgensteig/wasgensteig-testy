"""WebKit: kde vzniká P3 (text 98, 2x) a rozdiel po nasadení (text 99, 3x)."""
import functools, http.server, io, math, sys, threading
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT, PORT, ENGINE = sys.argv[1], int(sys.argv[2]), sys.argv[3]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
src = open("test-animacie/meranie.py", encoding="utf-8").read()
VYPNI = src.split('VYPNI = """')[1].split('"""')[0]; ZAPNI = src.split('ZAPNI = "')[1].split('"\n')[0]
SEEK = src.split('SEEK = """')[1].split('"""')[0]; PLAN = src.split('PLAN = """')[1].split('"""')[0]
STAV = """() => [...document.querySelectorAll('article *')].filter(e => e.getAttribute('style') || /animacia|bez-ciary/.test(e.className)).map(e => e.tagName + '.' + e.className + ' ' + (e.getAttribute('style') || '')).join(' | ')"""
def snimka(page): return np.asarray(Image.open(io.BytesIO(page.locator("article").screenshot(animations="disabled"))).convert("RGB")).astype(np.int16)
def oblasti(d, n=6):
    ys, xs = np.nonzero(d)
    if not len(ys): return "žiadne"
    out = []
    for y0 in range(0, d.shape[0], 40):
        m = (ys >= y0) & (ys < y0 + 40)
        if m.any(): out.append(f"y {ys[m].min()}-{ys[m].max()} x {xs[m].min()}-{xs[m].max()} ({int(m.sum())} px, max {int(d[ys[m], xs[m]].max())})")
    return "; ".join(out[:n])
with sync_playwright() as p:
    b = getattr(p, ENGINE).launch()
    for c, dpr in ((99, 3.0), (98, 2.0)):
        page = b.new_context(viewport={"width": 390, "height": 1600}, device_scale_factor=dpr, reduced_motion="reduce").new_page()
        page.goto(f"http://127.0.0.1:{PORT}/anim/t{c}.html")
        page.wait_for_function("() => window.WasgensteigAnimacia && document.fonts.status === 'loaded'"); page.wait_for_timeout(900)
        F = snimka(page); page.evaluate(VYPNI); page.wait_for_timeout(50); B = snimka(page); page.evaluate(ZAPNI)
        print(f"== text {c} {dpr:g}x", flush=True)
        print("stav F:", page.evaluate(STAV)[:600])
        neutr = (F.max(axis=2) - F.min(axis=2)) <= 8
        cierny = neutr & (F.max(axis=2) <= 110) & (np.abs(F - B).max(axis=2) == 0)
        pl = page.evaluate(PLAN); kroky = pl["kroky"]
        zm = next(k for k in kroky if k["popis"] == "spätné zmazanie")
        page.evaluate(SEEK, 600); S = snimka(page); print("pokoj vs F:", oblasti(np.abs(S - F).max(axis=2)))
        page.evaluate(SEEK, zm["t"]); S = snimka(page); print("nasadené vs F:", oblasti(np.abs(S - F).max(axis=2)))
        print("stav nasadené:", page.evaluate(STAV)[:900])
        casy = [("zmazanie %.1f" % q, zm["t"] + q * zm["d"]) for q in (0.1, 0.3, 0.5, 0.7, 0.9)]
        pov = next(k for k in kroky if k["popis"] == "pôvodný text")["t"]
        for k in kroky:
            if k["d"] and k["t"] > pov and k["okraj"]:
                casy += [(k["popis"][:28] + " %s" % q, k["t"] + q * k["d"]) for q in (0.01, 0.25, 0.5, 0.75)]
                casy.append((k["popis"][:28] + " koniec", k["t"] + k["d"] + 0.01))
        for nazov, tau in casy:
            page.evaluate(SEEK, tau); S = snimka(page)
            d = np.abs(S - F).max(axis=2) * cierny
            if d.any(): print(f"P3 {nazov}: {oblasti(d)}", flush=True)
            if c == 99 and nazov.startswith("zmazanie 0.1"): print("stav zmazanie 0.1:", page.evaluate(STAV)[:900])
        page.context.close()
    b.close()
srv.shutdown()
