"""iOS Simulator (Safari na iPhone = WKWebView): balík 1.27.2 – sadzba t22 na šírke iPhonu a zvýraznenie počas animácie.
   python beh-ios.py <koreň> <port> <výstup>"""
import functools, http.server, json, os, subprocess, sys, threading, time
import fitz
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
  return { sirka: innerWidth, pismo: parseFloat(getComputedStyle(t).fontSize), info: WasgensteigVsuvka.sadzbaInfo(a),
    okrajOdPravehoOkraja: [...document.querySelectorAll('.okraj')].map(o => +(tr.right - o.getBoundingClientRect().right).toFixed(2)),
    scrollW: document.documentElement.scrollWidth }; }"""
JS_ZVYR = """() => { const a = document.querySelector('article'); if (a.wasgSleduje) a.wasgSleduje.disconnect();
  WasgensteigAnimacia.ukazVsetko();
  const k = WasgensteigAnimacia.plan(a).kroky.filter(x => x.d && x.popis.indexOf('a Zem') >= 0);
  const tau = (x) => x.t + 0.5 * x.d;
  WasgensteigAnimacia.pretoc(a, tau(k[0]));
  setTimeout(() => WasgensteigAnimacia.pretoc(a, tau(k[k.length - 1])), 2000);
  return { sirka: innerWidth, riadky: k.map(x => [Math.round(x.t), Math.round(x.d), x.popis]),
    vrstvy: document.querySelectorAll('.animacia-podklady').length }; }"""
ULOHY = [("t22", "test-sadzba-v-priestore", JS_SADZBA), ("zvyr", "test-zvyraznenie", JS_ZVYR)]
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
for meno, stranka, js in ULOHY:
    url = f"http://127.0.0.1:{PORT}/sk/texty/{stranka}/"
    p = subprocess.Popen(["xcrun", "simctl", "launch", "--console-pty", "--terminate-running-process", U, BID, url, js],
                         stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    t0 = time.time()
    for riadok in p.stdout:
        riadok = riadok.strip()
        if riadok: print(meno, riadok[:3000], flush=True)
        if riadok.startswith("OBRAZOVKA"):
            sh("xcrun", "simctl", "io", U, "screenshot", f"{OUT}/ios-{meno}-{riadok.split()[0].lower()}-zariadenie.png", check=False)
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
        for i, s in enumerate(fitz.open(f)): s.get_pixmap(dpi=110).save(f"{OUT}/ios-{meno}-tlac-{i + 1}.png")
srv.shutdown()
