"""Safari na Macu (WKWebView, systémový WebKit): t22 pri 320/360/390 bodoch (sadzbaInfo vrátane doladenia, zalomené verše,
   nič nevytŕča), farba čiary náhrady na obrazovke (snímka) a skutočná tlač náhrady do PDF.
   python safari-mac.py <koreň> <port> <výstup>"""
import functools, http.server, io, json, os, subprocess, sys, threading
import fitz
from PIL import Image
ROOT, PORT, OUT = sys.argv[1], int(sys.argv[2]), os.path.abspath(sys.argv[3]); os.makedirs(OUT, exist_ok=True)
D = os.path.dirname(os.path.abspath(__file__))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
print(subprocess.run(["sw_vers"], capture_output=True, text=True).stdout, flush=True)
def meraj(stranka, sirka, js, snimka):
    r = subprocess.run(["swift", f"{D}/meraj-safari.swift", f"http://127.0.0.1:{PORT}/sk/texty/{stranka}/", str(sirka), js, snimka, "2.5"],
                       capture_output=True, text=True, timeout=300)
    out = {}
    for l in r.stdout.splitlines():
        if l.startswith("MERANIE "): out["meranie"] = l[8:]
        if l.startswith("SNIMKA"): out["snimka"] = l
    if "meranie" not in out: print("CHYBA", r.stdout[-800:], r.stderr[-800:], flush=True)
    return out
JS_T22 = """() => { const a = document.querySelector('article'), t = document.querySelector('.text-telo'), tr = t.getBoundingClientRect();
  const zal = [...document.querySelectorAll('.vers')].filter(v => v.getBoundingClientRect().height > 1.9 * parseFloat(getComputedStyle(v).lineHeight)).map(v => v.textContent.slice(0, 25));
  return { sirka: innerWidth, pismo: parseFloat(getComputedStyle(t).fontSize), info: WasgensteigVsuvka.sadzbaInfo(a),
    okrajOdPravehoOkraja: [...document.querySelectorAll('.okraj')].map(o => +(tr.right - o.getBoundingClientRect().right).toFixed(2)),
    scrollW: document.documentElement.scrollWidth, zalomene: zal }; }"""
for w in (320, 360, 390):
    m = meraj("test-sadzba-v-priestore", w, JS_T22, f"{OUT}/safari-mac-t22-{w}.png")
    print("safari-mac t22", w, m.get("meranie"), m.get("snimka"), flush=True)
# farba čiary náhrady na obrazovke
PALETA = {"cervena": (0xA7, 0x39, 0x23), "zelena": (0x1E, 0x73, 0x59), "modra": (0x3A, 0x5A, 0xA1)}
def farba_v(img, box):
    x0, y0, x1, y1 = [int(round(v)) for v in box]; poc = {k: 0 for k in PALETA}
    for y in range(max(y0, 0), min(y1, img.height)):
        for x in range(max(x0, 0), min(x1, img.width)):
            r, g, b = img.getpixel((x, y))[:3]
            for k, (pr, pg, pb) in PALETA.items():
                if (r - pr) ** 2 + (g - pg) ** 2 + (b - pb) ** 2 < 55 ** 2: poc[k] += 1
    k = max(poc, key=poc.get); return (k if poc[k] >= 3 else "cierna"), poc
JS_N = """() => { const a = document.querySelector('article'); if (a.wasgSleduje) a.wasgSleduje.disconnect();
  if (window.WasgensteigAnimacia) WasgensteigAnimacia.ukazVsetko();
  return { sirka: innerWidth, dely: [...document.querySelectorAll('.nahrada > del')].map(d => {
  const ins = d.parentNode.querySelector(':scope > ins.vsuvka'), r = d.getBoundingClientRect();
  const tr = ['cervena', 'zelena', 'modra', 'cierna'].find(c => d.classList.contains('znacka-' + c));
  return { text: d.textContent, ocak: tr || (ins.classList.contains('zelena') ? 'zelena' : ins.classList.contains('modra') ? 'modra' : 'cervena'),
           skrt: getComputedStyle(d).getPropertyValue('--farba-skrtu').trim(), box: [r.left, r.top + r.height * 0.3, r.right, r.top + r.height * 0.75] }; }) }; }"""
zle = 0
for w in (390, 1280):
    sn = f"{OUT}/safari-mac-nahrada-{w}.png"
    m = meraj("test-nahrada-farby", w, JS_N, sn)
    if "meranie" not in m: continue
    data = json.loads(m["meranie"]); img = Image.open(sn).convert("RGB"); s = img.width / data["sirka"]
    for d in data["dely"]:
        f, poc = farba_v(img, [v * s for v in d["box"]]); ok = f == d["ocak"]; zle += not ok
        print(f"safari-mac {w} {'OK ' if ok else 'ZLE'} {d['text']!r:10} očakávaná {d['ocak']:7} nameraná {f:7} --farba-skrtu {d['skrt']} {poc}", flush=True)
print("safari-mac náhrada na obrazovke, chýb:", zle, flush=True)
# skutočná tlač
pdf = f"{OUT}/safari-mac-nahrada-tlac.pdf"
r = subprocess.run(["swift", os.path.join(D, "..", "tlac-safari.swift"), f"http://127.0.0.1:{PORT}/sk/texty/test-nahrada-farby/", pdf, "1", "2", "0"], capture_output=True, text=True, timeout=300)
print(r.stdout.strip()[-300:], flush=True)
if os.path.exists(pdf):
    for i, s in enumerate(fitz.open(pdf)): s.get_pixmap(dpi=150).save(f"{OUT}/safari-mac-nahrada-tlac-{i + 1}.png")
srv.shutdown()
