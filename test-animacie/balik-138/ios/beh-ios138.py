"""iOS Simulator (Safari na iPhone a iPade = WKWebView), balík 1.38: logo C2 oproti súboru Grafiky (iPhone 29,51 a 42,72 px,
   iPad aj 100 px), hlavička (veľkosť, účiarie s menu, jeden riadok, bez výberu jazyka; aj oproti doterajšiemu webu),
   pätička s jazykmi, animácia škrtov loga, snímky. Aplikácia z balíka 1.32.
   python beh-ios138.py <koreň> <port> <výstup> [doterajší web]"""
import functools, http.server, json, os, subprocess, sys, threading, time
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(D))
from vzor138 import (STRANKY, CASY, JS_POROVNANIE, JS_HLAVICKA, js_animacia, rozbor, vyhodnot_logo,
                     vyhodnot_hlavicku, vyhodnot_paticku, rozbor_animacie, vyhodnot_animaciu)
A132 = os.path.join(os.path.dirname(D), "..", "balik-132", "ios")
ROOT, PORT, OUT = sys.argv[1], int(sys.argv[2]), os.path.abspath(sys.argv[3]); os.makedirs(OUT, exist_ok=True)
STARY = sys.argv[4] if len(sys.argv) > 4 else None
BID = "sk.wasgensteig.balik"
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def server(root, port):
    s = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Q, directory=root)); threading.Thread(target=s.serve_forever, daemon=True).start(); return s
srv = server(ROOT, PORT); srv2 = server(STARY, PORT + 100) if STARY else None
out = lambda x: print(x, flush=True)
def sh(*a, timeout=900, check=True):
    r = subprocess.run(a, capture_output=True, text=True, timeout=timeout)
    if check and r.returncode: out(f"CHYBA {a} {r.stdout[-1500:]} {r.stderr[-1500:]}"); raise SystemExit(1)
    return r.stdout
HORE = "window.scrollTo(0, 0); 'ok'"
JS_STARY = "() => ({ cara: document.querySelector('.hlavicka-riadok').getBoundingClientRect().bottom + scrollY, main_hore: document.querySelector('main').getBoundingClientRect().top + scrollY })"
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
    U, meno = d["udid"], d["name"].replace(" ", "_"); ipad = d["name"].startswith("iPad")
    out(f"ZARIADENIE {najnov} {d['name']}")
    sh("xcrun", "simctl", "boot", U, check=False); sh("xcrun", "simctl", "bootstatus", U, "-b", timeout=900)
    sh("xcrun", "simctl", "install", U, APP)
    ulohy = [(("porovnanie", f, s), f"http://127.0.0.1:{PORT}/porovnanie-loga/?f={f}&skry={s}", JS_POROVNANIE)
             for f in ((29.51, 42.72, 100) if ipad else (29.51, 42.72)) for s in ("txt", "svg")]
    for s in ([] if os.environ.get("LEN_POROVNANIE") else STRANKY):
        if STARY: ulohy.append((("stary", s), f"http://127.0.0.1:{PORT + 100}{s}", JS_STARY))
        ulohy.append((("hlavicka", s), f"http://127.0.0.1:{PORT}{s}", JS_HLAVICKA))
    if not os.environ.get("LEN_POROVNANIE"): ulohy += [(("animacia", tau), f"http://127.0.0.1:{PORT}/sk/", js_animacia(tau)) for tau in CASY]
    por, stare, anim = {}, {}, []
    for kl, url, js in ulohy:
        args = ["xcrun", "simctl", "launch", "--console-pty", "--terminate-running-process", U, BID, url, js, HORE, HORE]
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
        nazov = "-".join(str(x) for x in kl).replace("/", "_")
        f = f"{kont}/Documents/obrazovka1.png"; ciel = f"{OUT}/ios-{meno}-{nazov}.png"
        if os.path.exists(f): sh("cp", f, ciel)
        if kl[0] == "porovnanie": por.setdefault(kl[1], {})[kl[2]] = rozbor(ciel, meranie)
        elif kl[0] == "stary": stare[kl[1]] = meranie
        elif kl[0] == "hlavicka":
            zle += vyhodnot_hlavicku(f"ios {meno} {kl[1]}", meranie, out, stare.get(kl[1]))
            zle += vyhodnot_paticku(f"ios {meno} {kl[1]}", kl[1], meranie, out)
        else: anim.append((meranie, rozbor_animacie(ciel, meranie)))
    for f, v in por.items():
        if len(v) == 2: zle += vyhodnot_logo(f"ios {meno} logo oproti súboru", v["txt"], v["svg"], out)
        else: zle += 1
    if anim: zle += vyhodnot_animaciu(f"ios {meno} animácia škrtov loga", anim, out)
    sh("xcrun", "simctl", "shutdown", U, check=False)
out(f"ios balík 1.38: chýb {zle}")
srv.shutdown()
if srv2: srv2.shutdown()
