"""iOS Simulator (Safari na iPhone a iPade = WKWebView), balík 1.35: logo oproti súboru Grafiky (60 px),
   hlavička (veľkosť, účiarie s menu, úvod na stred, časová os animácie loga), snímky. Aplikácia z balíka 1.32.
   python beh-ios135.py <koreň> <port> <výstup>"""
import functools, http.server, json, os, subprocess, sys, threading, time
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(D))
from vzor135 import STRANKY, VARIANTY, JS_POROVNANIE, JS_HLAVICKA, rozbor, vyhodnot_logo, vyhodnot_hlavicku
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
ULOHY = [(f"porovnanie-{k}{par.replace('&', '-').replace('=', '')}", f"/porovnanie-loga/?f=60&skry={s}{par}", JS_POROVNANIE) for par, _ in VARIANTY for k, s in (("subor", "txt"), ("text", "svg"))] + \
        [(s.strip("/").replace("/", "-"), s, JS_HLAVICKA) for s in STRANKY]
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
    por = {}
    for kl, cesta, js in ULOHY:
        args = ["xcrun", "simctl", "launch", "--console-pty", "--terminate-running-process", U, BID, f"http://127.0.0.1:{PORT}{cesta}", js, HORE, HORE]
        p = subprocess.Popen(args, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        t0 = time.time(); meranie = None
        for riadok in p.stdout:
            riadok = riadok.strip()
            if riadok.startswith("MERANIE "): meranie = json.loads(riadok[8:])
            elif riadok and not riadok.startswith(("OBRAZOVKA", "NACITAVAM", "TLAC_HOTOVO")): out(f"  {meno} {kl}: {riadok[:300]}")
            if riadok.startswith("TLAC_HOTOVO") or time.time() - t0 > 200: break
        try: p.wait(timeout=20)
        except subprocess.TimeoutExpired: p.kill()
        kont = sh("xcrun", "simctl", "get_app_container", U, BID, "data").strip()
        if meranie is None: out(f"ios {meno} {kl}: bez merania"); zle += 1; continue
        f = f"{kont}/Documents/obrazovka1.png"; ciel = f"{OUT}/ios-{meno}-{kl}.png"
        if os.path.exists(f): sh("cp", f, ciel)
        if kl.startswith("porovnanie"): por[kl] = rozbor(ciel, meranie)
        else: zle += vyhodnot_hlavicku(f"ios {meno} {kl}", meranie, out)
    for par, nazov in VARIANTY:
        k = par.replace('&', '-').replace('=', '')
        if f"porovnanie-subor{k}" in por and f"porovnanie-text{k}" in por:
            z = vyhodnot_logo(f"ios {meno} {nazov} oproti súboru (60 px)", por[f"porovnanie-subor{k}"], por[f"porovnanie-text{k}"], out)
            if not par: zle += z
        elif not par: zle += 1
    sh("xcrun", "simctl", "shutdown", U, check=False)
out(f"ios logo a hlavička: chýb {zle}")
srv.shutdown()
