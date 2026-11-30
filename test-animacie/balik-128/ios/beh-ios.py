"""iOS Simulator (Safari na iPhone = WKWebView), balík 1.28: sadzba t22 na šírke iPhonu (sadzbaInfo s doladením)
   a farba čiary náhrady na obrazovke (snímka) aj pri tlači (PDF cez viewPrintFormatter).
   python beh-ios.py <koreň> <port> <výstup>"""
import functools, http.server, json, os, subprocess, sys, threading, time
import fitz
from PIL import Image
ROOT, PORT, OUT = sys.argv[1], int(sys.argv[2]), os.path.abspath(sys.argv[3]); os.makedirs(OUT, exist_ok=True)
D = os.path.dirname(os.path.abspath(__file__)); BID = "sk.wasgensteig.balik"
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
def sh(*a, timeout=600, check=True):
    r = subprocess.run(a, capture_output=True, text=True, timeout=timeout)
    if check and r.returncode: print("CHYBA", a, r.stdout[-1500:], r.stderr[-1500:], flush=True); raise SystemExit(1)
    return r.stdout
JS_SADZBA = """() => { const a = document.querySelector('article'), t = document.querySelector('.text-telo'), tr = t.getBoundingClientRect();
  const zal = [...document.querySelectorAll('.vers')].filter(v => v.getBoundingClientRect().height > 1.9 * parseFloat(getComputedStyle(v).lineHeight)).map(v => v.textContent.slice(0, 25));
  return { sirka: innerWidth, pismo: parseFloat(getComputedStyle(t).fontSize), info: WasgensteigVsuvka.sadzbaInfo(a),
    okrajOdPravehoOkraja: [...document.querySelectorAll('.okraj')].map(o => +(tr.right - o.getBoundingClientRect().right).toFixed(2)),
    scrollW: document.documentElement.scrollWidth, zalomene: zal }; }"""
POSUN_N = "document.querySelector('article').scrollIntoView(); 'ok'"
JS_N = """() => { const a = document.querySelector('article'); if (a.wasgSleduje) a.wasgSleduje.disconnect();
  if (window.WasgensteigAnimacia) WasgensteigAnimacia.ukazVsetko();
  a.scrollIntoView();
  return { sirka: innerWidth, dely: [...document.querySelectorAll('.nahrada > del')].map(d => {
    const ins = d.parentNode.querySelector(':scope > ins.vsuvka'), r = d.getBoundingClientRect();
    const tr = ['cervena', 'zelena', 'modra', 'cierna'].find(c => d.classList.contains('znacka-' + c));
    return { text: d.textContent, ocak: tr || (ins.classList.contains('zelena') ? 'zelena' : ins.classList.contains('modra') ? 'modra' : 'cervena'),
             skrt: getComputedStyle(d).getPropertyValue('--farba-skrtu').trim(), box: [r.left, r.top + r.height * 0.3, r.right, r.top + r.height * 0.75] }; }) }; }"""
ULOHY = [("t22", "test-sadzba-v-priestore", JS_SADZBA, None), ("nahrada", "test-nahrada-farby", JS_N, POSUN_N)]
PALETA = {"cervena": (0xA7, 0x39, 0x23), "zelena": (0x1E, 0x73, 0x59), "modra": (0x3A, 0x5A, 0xA1)}
def farba_v(img, box):
    x0, y0, x1, y1 = [int(round(v)) for v in box]; poc = {k: 0 for k in PALETA}
    for y in range(max(y0, 0), min(y1, img.height)):
        for x in range(max(x0, 0), min(x1, img.width)):
            r, g, b = img.getpixel((x, y))[:3]
            for k, (pr, pg, pb) in PALETA.items():
                if (r - pr) ** 2 + (g - pg) ** 2 + (b - pb) ** 2 < 55 ** 2: poc[k] += 1
    k = max(poc, key=poc.get); return (k if poc[k] >= 3 else "cierna"), poc
APP = "/tmp/BalikIOS.app"; os.makedirs(APP, exist_ok=True)
sdk = sh("xcrun", "--sdk", "iphonesimulator", "--show-sdk-path").strip()
sh("xcrun", "-sdk", "iphonesimulator", "swiftc", "-parse-as-library", "-target", "arm64-apple-ios17.0-simulator", "-sdk", sdk, f"{D}/App.swift", "-o", f"{APP}/Tlac")
sh("cp", f"{D}/Info.plist", f"{APP}/Info.plist"); sh("codesign", "-s", "-", "--force", APP)
dev = json.loads(sh("xcrun", "simctl", "list", "devices", "available", "-j"))["devices"]
kand = [(rt, d) for rt, ds in dev.items() if "iOS" in rt for d in ds if d["name"].startswith("iPhone")]
kand.sort(key=lambda x: (x[0], "Pro" in x[1]["name"] and "Max" not in x[1]["name"]))
rt, d = kand[-1]; U = d["udid"]; print("ZARIADENIE", rt, d["name"], flush=True)
sh("xcrun", "simctl", "boot", U, check=False); sh("xcrun", "simctl", "bootstatus", U, "-b", timeout=900)
sh("xcrun", "simctl", "install", U, APP)
zle = 0
for meno, stranka, js, posun in ULOHY:
    url = f"http://127.0.0.1:{PORT}/sk/texty/{stranka}/"
    args = ["xcrun", "simctl", "launch", "--console-pty", "--terminate-running-process", U, BID, url, js] + ([posun, posun] if posun else [])
    p = subprocess.Popen(args, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    t0 = time.time(); meranie = None
    for riadok in p.stdout:
        riadok = riadok.strip()
        if riadok: print(meno, riadok[:3000], flush=True)
        if riadok.startswith("MERANIE "): meranie = json.loads(riadok[8:])
        if riadok.startswith("TLAC_HOTOVO") or time.time() - t0 > 200: break
    try: p.wait(timeout=20)
    except subprocess.TimeoutExpired: p.kill()
    kont = sh("xcrun", "simctl", "get_app_container", U, BID, "data").strip()
    for n in (1, 2):
        f = f"{kont}/Documents/obrazovka{n}.png"
        if os.path.exists(f): sh("cp", f, f"{OUT}/ios-{meno}-obrazovka{n}.png")
    f = f"{kont}/Documents/tlac.pdf"
    if os.path.exists(f):
        sh("cp", f, f"{OUT}/ios-{meno}-tlac.pdf")
        for i, s in enumerate(fitz.open(f)): s.get_pixmap(dpi=150).save(f"{OUT}/ios-{meno}-tlac-{i + 1}.png")
    if meno == "nahrada" and meranie and os.path.exists(f"{OUT}/ios-nahrada-obrazovka1.png"):
        img = Image.open(f"{OUT}/ios-nahrada-obrazovka1.png").convert("RGB"); s = img.width / meranie["sirka"]
        for dl in meranie["dely"]:
            fa, poc = farba_v(img, [v * s for v in dl["box"]]); ok = fa == dl["ocak"]; zle += not ok
            print(f"ios {meranie['sirka']} {'OK ' if ok else 'ZLE'} {dl['text']!r:10} očakávaná {dl['ocak']:7} nameraná {fa:7} --farba-skrtu {dl['skrt']} {poc}", flush=True)
        print("ios náhrada na obrazovke, chýb:", zle, flush=True)
srv.shutdown()
