"""iOS Simulator (Safari na iPhone a iPade = WKWebView), balík 1.30: sadzba t22, časová os animácie oproti vzorom, tvar
   zvýraznenia, snímky (aj uprostred animácie) a tlač (viewPrintFormatter). python beh-ios.py <koreň> <port> <výstup>"""
import functools, http.server, json, os, subprocess, sys, threading, time
import fitz
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(D))
from vzor130 import JS_PLAN, JS_TVAR, porovnaj, vyhodnot_tvar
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
JS_T22 = """() => { const a = document.querySelector('article');
  const zal = [...document.querySelectorAll('.vers')].filter(v => v.getBoundingClientRect().height > 1.9 * parseFloat(getComputedStyle(v).lineHeight)).map(v => v.textContent.slice(0, 25));
  return { sirka: innerWidth, verzia: WasgensteigVsuvka.verzia, info: WasgensteigVsuvka.sadzbaInfo(a), scrollW: document.documentElement.scrollWidth, zalomene: zal }; }"""
POSUN = "document.querySelector('article').scrollIntoView(); 'ok'"
def pretoc(tau): return """() => { const a = document.querySelector('article[data-animacia]'); if (a.wasgSleduje) a.wasgSleduje.disconnect();
  a.scrollIntoView(); const i = WasgensteigAnimacia.pretoc(a, %d); return i ? i.popis : null; }""" % (tau * 1000)
ULOHY = [("t22", "test-sadzba-v-priestore", JS_T22, None, None), ("58", "zabehnuty-system", JS_PLAN, POSUN, "vzor-zvyraznenie-spolu-udalosti.json"),
         ("26", "test-zvyraznenie-nadpis-vsuvka-spolu", JS_PLAN, POSUN, "vzor-zvyraznenie-nadpis-vsuvka-spolu-udalosti.json"),
         ("26tvar", "test-zvyraznenie-nadpis-vsuvka", JS_TVAR, POSUN, None), ("58tvar", "zabehnuty-system", JS_TVAR, POSUN, None),
         ("proza", "test-zvyraznenie-proza", JS_TVAR, POSUN, None), ("58anim", "zabehnuty-system", pretoc(11.0), "'ok'", None)]
APP = "/tmp/BalikIOS.app"; os.makedirs(APP, exist_ok=True)
sdk = sh("xcrun", "--sdk", "iphonesimulator", "--show-sdk-path").strip()
sh("xcrun", "-sdk", "iphonesimulator", "swiftc", "-parse-as-library", "-target", "arm64-apple-ios17.0-simulator", "-sdk", sdk, f"{D}/App.swift", "-o", f"{APP}/Tlac")
sh("cp", f"{D}/Info.plist", f"{APP}/Info.plist"); sh("codesign", "-s", "-", "--force", APP)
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
    for kl, stranka, js, posun, vzor in ULOHY:
        url = f"http://127.0.0.1:{PORT}/sk/texty/{stranka}/"
        args = ["xcrun", "simctl", "launch", "--console-pty", "--terminate-running-process", U, BID, url, js] + ([posun, "'ok'"] if posun else [])
        p = subprocess.Popen(args, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        t0 = time.time(); meranie = None
        for riadok in p.stdout:
            riadok = riadok.strip()
            if riadok.startswith("MERANIE "): meranie = json.loads(riadok[8:])
            elif riadok and not riadok.startswith(("OBRAZOVKA", "NACITAVAM")): out(f"  {meno} {kl}: {riadok[:300]}")
            if riadok.startswith("TLAC_HOTOVO") or time.time() - t0 > 200: break
        try: p.wait(timeout=20)
        except subprocess.TimeoutExpired: p.kill()
        kont = sh("xcrun", "simctl", "get_app_container", U, BID, "data").strip()
        f = f"{kont}/Documents/obrazovka1.png"
        if os.path.exists(f): sh("cp", f, f"{OUT}/ios-{meno}-{kl}.png")
        f = f"{kont}/Documents/tlac.pdf"
        if os.path.exists(f) and kl in ("58", "26", "proza"):
            dok = fitz.open(f); dok[0].get_pixmap(dpi=150).save(f"{OUT}/ios-{meno}-{kl}-tlac.png"); out(f"ios {meno} {kl}: tlač {len(dok)} strán")
        if meranie is None: out(f"ios {meno} {kl}: bez merania"); zle += 1; continue
        if kl == "t22": out(f"ios {meno} t22: šírka {meranie['sirka']}, skript {meranie['verzia']}, {json.dumps(meranie['info'])}, scrollWidth {meranie['scrollW']}, zalomené {meranie['zalomene']}")
        elif vzor:
            nv, nw, mx, ok = porovnaj(meranie, vzor, f"ios {meno} {stranka}", out); zle += (not ok) or mx > 0.002
        elif kl.endswith("anim"): out(f"ios {meno} snímka uprostred animácie: {meranie}")
        else: zle += vyhodnot_tvar(f"ios {meno} {stranka[:30]:30}", meranie, out)
    sh("xcrun", "simctl", "shutdown", U, check=False)
out(f"ios: chýb {zle}")
srv.shutdown()
