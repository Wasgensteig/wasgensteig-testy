"""Farba čiary náhrady (CSS 1.30): pri zelenom/modrom prepise medenka/lazurit, trieda znacka-… na <del> má prednosť.
   Meria farbu čiary na snímke (pás v strede riadku) na obrazovke, pri tlači (emulácia) a počas animácie.
   python nahrada-farby.py <koreň> <port> <výstup> <chromium|webkit|firefox>"""
import functools, http.server, io, json, os, sys, threading
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT, PORT, OUT, ENGINE = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]; os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
PALETA = {"cervena": (0xA7, 0x39, 0x23), "zelena": (0x1E, 0x73, 0x59), "modra": (0x3A, 0x5A, 0xA1)}
def farba_v(img, box):
    x0, y0, x1, y1 = [int(round(v)) for v in box]
    poc = {k: 0 for k in PALETA}
    for y in range(max(y0, 0), min(y1, img.height)):
        for x in range(max(x0, 0), min(x1, img.width)):
            r, g, b = img.getpixel((x, y))[:3]
            for k, (pr, pg, pb) in PALETA.items():
                if (r - pr) ** 2 + (g - pg) ** 2 + (b - pb) ** 2 < 55 ** 2: poc[k] += 1
    k = max(poc, key=poc.get)
    return (k if poc[k] >= 3 else "cierna"), poc
JS = """() => [...document.querySelectorAll('.nahrada > del')].map(d => {
  const ins = d.parentNode.querySelector(':scope > ins.vsuvka'), r = d.getBoundingClientRect();
  const tr = ['cervena', 'zelena', 'modra', 'cierna'].find(c => d.classList.contains('znacka-' + c));
  const ocak = tr || (ins.classList.contains('zelena') ? 'zelena' : ins.classList.contains('modra') ? 'modra' : 'cervena');
  return { text: d.textContent, ocak, skrt: getComputedStyle(d).getPropertyValue('--farba-skrtu').trim(),
           lomka: d.classList.contains('lomka') || d.textContent.trim().length === 1,
           box: [r.left + scrollX, r.top + scrollY + r.height * 0.3, r.right + scrollX, r.top + scrollY + r.height * 0.75] };
})"""
zle = 0
with sync_playwright() as p:
    b = getattr(p, ENGINE).launch()
    for w in (390, 1280):
        for media in ("screen", "print"):
            pg = b.new_page(viewport={"width": w, "height": 1200}, device_scale_factor=2, reduced_motion="reduce")
            pg.emulate_media(media=media)
            pg.goto(f"http://127.0.0.1:{PORT}/sk/texty/test-nahrada-farby/"); pg.wait_for_function("() => document.fonts.status === 'loaded'"); pg.wait_for_timeout(700)
            dely = pg.evaluate(JS)
            png = pg.screenshot(full_page=True); img = Image.open(io.BytesIO(png)).convert("RGB")
            img.save(f"{OUT}/nahrada-{ENGINE}-{w}-{media}.png")
            for d in dely:
                f, poc = farba_v(img, [v * 2 for v in d["box"]])
                ok = f == d["ocak"]; zle += not ok
                print(f"{ENGINE} {w} {media:6} {'OK ' if ok else 'ZLE'} {d['text']!r:10} očakávaná {d['ocak']:7} nameraná {f:7} --farba-skrtu {d['skrt']} {poc}", flush=True)
            pg.close()
    # animácia: farba čiary počas kreslenia (obrazovka, 1280)
    pg = b.new_page(viewport={"width": 1280, "height": 1200}, device_scale_factor=2, reduced_motion="reduce")
    pg.goto(f"http://127.0.0.1:{PORT}/sk/texty/test-nahrada-farby/"); pg.wait_for_function("() => document.fonts.status === 'loaded'"); pg.wait_for_timeout(700)
    kroky = pg.evaluate("() => WasgensteigAnimacia.plan(document.querySelector('article')).kroky.filter(k => k.d && /čiara náhrady/.test(k.popis)).map(k => [k.t, k.d, k.popis])")
    dely = pg.evaluate(JS)
    for i, (t, d, popis) in enumerate(kroky):
        pg.evaluate(f"() => WasgensteigAnimacia.pretoc(document.querySelector('article'), {t + 0.9 * d})"); pg.wait_for_timeout(60)
        img = Image.open(io.BytesIO(pg.screenshot(full_page=True))).convert("RGB")
        meno = popis.split(": ", 1)[1]
        kand = [x for x in dely if x["text"].strip() == meno.strip()]
        if not kand: print("animácia: nenašiel", popis); continue
        x = kand[0]; dely.remove(x)
        f, poc = farba_v(img, [v * 2 for v in x["box"]])
        ok = f == x["ocak"]; zle += not ok
        print(f"{ENGINE} animácia {'OK ' if ok else 'ZLE'} {meno!r:10} t={t/1000:.2f}s očakávaná {x['ocak']:7} nameraná {f:7} {poc}", flush=True)
    pg.evaluate("() => WasgensteigAnimacia.ukazVsetko()")
    pg.close(); b.close()
srv.shutdown()
print(ENGINE, "chýb:", zle)
