"""iOS Simulator (Safari na iPhone a iPade = WKWebView, aplikácia z balíka 1.32): text na stred a sadzba v priestore, balík 1.41.
   python beh-ios141.py <skúšobný web> <port> <výstup>"""
import functools, http.server, json, os, subprocess, sys, threading, time
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(D))
from vzor141 import STRANKY, JS_STRED, vyhodnot, kluc
A132 = os.path.join(os.path.dirname(D), "..", "balik-132", "ios")
ROOT, PORT, OUT = sys.argv[1], int(sys.argv[2]), os.path.abspath(sys.argv[3]); os.makedirs(OUT, exist_ok=True)
BID = "sk.wasgensteig.balik"
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
out = lambda x: print(x, flush=True)
def sh(*a, timeout=900, check=True):
    r = subprocess.run(a, capture_output=True, text=True, timeout=timeout)
    if check and r.returncode: out(f"CHYBA {a} {r.stdout[-1500:]} {r.stderr[-1500:]}"); raise SystemExit(1)
    return r.stdout
HORE = "window.scrollTo(0, 0); 'ok'"
APP = "/tmp/BalikIOS.app"; os.makedirs(APP, exist_ok=True)
sdk = sh("xcrun", "--sdk", "iphonesimulator", "--show-sdk-path").strip()
sh("xcrun", "-sdk", "iphonesimulator", "swiftc", "-parse-as-library", "-target", "arm64-apple-ios17.0-simulator", "-sdk", sdk, f"{A132}/App.swift", "-o", f"{APP}/Tlac")
sh("cp", f"{A132}/Info.plist", f"{APP}/Info.plist"); sh("codesign", "-s", "-", "--force", APP)
dev = json.loads(sh("xcrun", "simctl", "list", "devices", "available", "-j"))["devices"]
vsetky = [(rt, d) for rt, ds in dev.items() if "iOS" in rt for d in ds]
najnov = max(rt for rt, d in vsetky)
iphony = [d for rt, d in vsetky if rt == najnov and d["name"].startswith("iPhone")]
ipady = [d for rt, d in vsetky if rt == najnov and d["name"].startswith("iPad")]
def vyber(zoz, pref):
    for p in pref:
        for d in zoz:
            if p in d["name"]: return d
    return zoz[0] if zoz else None
zariadenia = [x for x in (vyber(iphony, ["SE", "mini", "16e", "17e", "Pro"]), vyber(ipady, ["iPad Air", "iPad (", "iPad mini", "iPad Pro"])) if x]
zle = 0
for d in zariadenia:
    U, meno = d["udid"], d["name"].replace(" ", "_")
    out(f"ZARIADENIE {najnov} {d['name']}")
    sh("xcrun", "simctl", "boot", U, check=False); sh("xcrun", "simctl", "bootstatus", U, "-b", timeout=900)
    sh("xcrun", "simctl", "install", U, APP)
    for s in STRANKY:
        args = ["xcrun", "simctl", "launch", "--console-pty", "--terminate-running-process", U, BID, f"http://127.0.0.1:{PORT}{s}", JS_STRED, HORE, HORE]
        p = subprocess.Popen(args, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        t0 = time.time(); meranie = None
        for riadok in p.stdout:
            riadok = riadok.strip()
            if riadok.startswith("MERANIE "): meranie = json.loads(riadok[8:])
            elif riadok and not riadok.startswith(("OBRAZOVKA", "NACITAVAM", "TLAC_HOTOVO")): out(f"  {meno} {s}: {riadok[:300]}")
            if riadok.startswith("TLAC_HOTOVO") or time.time() - t0 > 200: break
        try: p.wait(timeout=20)
        except subprocess.TimeoutExpired: p.kill()
        kont = sh("xcrun", "simctl", "get_app_container", U, BID, "data").strip()
        if meranie is None: out(f"ios {meno} {s}: bez merania"); zle += 1; continue
        f = f"{kont}/Documents/obrazovka1.png"
        if os.path.exists(f) and kluc(s).startswith("test-"): sh("cp", f, f"{OUT}/ios-{meno}-{kluc(s)}.png")
        zle += vyhodnot(f"ios {meno}", s, meranie, out)
    sh("xcrun", "simctl", "shutdown", U, check=False)
out(f"ios balík 1.41: chýb {zle}")
srv.shutdown()
