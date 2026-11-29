"""WebKit: kde vzniká P4 (text 99) – pixely podkladu, ktoré sa menia."""
import functools, http.server, io, math, sys, threading
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT, PORT, ENGINE = sys.argv[1], int(sys.argv[2]), sys.argv[3]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
src = open(sys.argv[4] if len(sys.argv) > 4 else "test-animacie/meranie.py", encoding="utf-8").read()
VYPNI = src.split('VYPNI = """')[1].split('"""')[0]; ZAPNI = src.split('ZAPNI = "')[1].split('"\n')[0]
SEEK = src.split('SEEK = """')[1].split('"""')[0]; PLAN = src.split('PLAN = """')[1].split('"""')[0]
STAV = """() => [...document.querySelectorAll('article *')].filter(e => e.getAttribute('style') && !e.matches('ins.vsuvka:not(.animacia-ramik)') || /animacia|bez-ciary/.test(e.className)).map(e => e.tagName + '.' + e.className + ' „' + e.textContent.slice(0, 12) + '“ ' + (e.getAttribute('style') || '')).join(' | ')"""
PRVKY = """() => { const a = document.querySelector('article').getBoundingClientRect();
  return [...document.querySelectorAll('article :is(.preciarknute, s, del, ins.vsuvka, .zvyraznene)')].map(e => { const r = e.getBoundingClientRect();
    return e.tagName + '.' + e.className + ' „' + e.textContent.slice(0, 15) + '“ ' + [r.left - a.left, r.top - a.top, r.right - a.left, r.bottom - a.top].map(x => x.toFixed(1)).join(','); }); }"""
def snimka(page): return np.asarray(Image.open(io.BytesIO(page.locator("article").screenshot(animations="disabled"))).convert("RGB")).astype(np.int16)
def oblasti(d, dpr):
    ys, xs = np.nonzero(d)
    if not len(ys): return ""
    out = []
    for y0 in range(0, d.shape[0], 30):
        m = (ys >= y0) & (ys < y0 + 30)
        if m.any(): out.append(f"css y {ys[m].min() / dpr:.1f}-{ys[m].max() / dpr:.1f} x {xs[m].min() / dpr:.1f}-{xs[m].max() / dpr:.1f} ({int(m.sum())} px, max {int(d[ys[m], xs[m]].max())})")
    return "; ".join(out[:5])
with sync_playwright() as p:
    b = getattr(p, ENGINE).launch()
    for dpr in (3.0, 1.0):
        page = b.new_context(viewport={"width": 390, "height": 1600}, device_scale_factor=dpr, reduced_motion="reduce").new_page()
        page.goto(f"http://127.0.0.1:{PORT}/anim/t99.html")
        page.wait_for_function("() => window.WasgensteigAnimacia && document.fonts.status === 'loaded'"); page.wait_for_timeout(900)
        F = snimka(page); page.evaluate(VYPNI); page.wait_for_timeout(50); B = snimka(page); page.evaluate(ZAPNI)
        print(f"== text 99 {dpr:g}x", flush=True)
        if dpr == 3.0: print("\n".join(page.evaluate(PRVKY)))
        vnutri = np.zeros(F.shape[:2], bool)
        for r in page.evaluate("""() => { const a = document.querySelector('article').getBoundingClientRect();
            return [...document.querySelectorAll('article .zvyraznene')].flatMap(e => [...e.getClientRects()].map(r => [r.left - a.left, r.top - a.top, r.right - a.left, r.bottom - a.top])); }"""):
            vnutri[max(0, int(r[1] * dpr)):int(r[3] * dpr), max(0, int(r[0] * dpr)):int(r[2] * dpr)] = True
        podklad = np.zeros(F.shape[:2], bool)
        for farba in ((0xF3, 0xE3, 0xE0), (0xE0, 0xEB, 0xE8), (0xE3, 0xE8, 0xF2), (0xE2, 0xE2, 0xE2)):
            podklad |= (np.abs(F - np.array(farba)).max(axis=2) <= 1)
        podklad &= vnutri & (np.abs(F - B).max(axis=2) == 0)
        pl = page.evaluate(PLAN); kroky = pl["kroky"]
        zm = next(k for k in kroky if k["popis"] == "spätné zmazanie")
        casy = [("zmazanie %.2f" % q, zm["t"] + q * zm["d"]) for q in (0.05, 0.25, 0.5, 0.75, 0.95)]
        pov = next(k for k in kroky if k["popis"] == "pôvodný text")["t"]
        casy.append(("pôvodný", pov + 0.01))
        for k in kroky:
            if k["d"] and k["t"] > pov:
                casy += [(k["popis"][:30] + " %s" % q, k["t"] + q * k["d"]) for q in (0.01, 0.25, 0.5, 0.75)]
                casy.append((k["popis"][:30] + " koniec", k["t"] + k["d"] + 0.01))
        for nazov, tau in casy:
            page.evaluate(SEEK, tau); S = snimka(page)
            d = np.abs(S - F).max(axis=2) * podklad
            if d.any():
                print(f"P4 {nazov}: {oblasti(d, dpr)}", flush=True)
                print("   stav:", page.evaluate(STAV)[:500], flush=True)
        page.context.close()
    b.close()
srv.shutdown()
