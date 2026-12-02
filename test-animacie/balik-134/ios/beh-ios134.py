"""iOS Simulator (Safari na iPhone a iPade = WKWebView), balík 1.34: opravy v nadpise kurzívou – rez, --b a poloha vsuviek
   a náhrad v nadpise oproti modulu a Chromiu, krok animácie nadpisu (t02, t17), opravy v texte obyčajným rezom, obsah
   obyčajným rezom, snímky nadpisov a tlač (viewPrintFormatter) s rezom opráv v PDF. Aplikácia je z balíka 1.32.
   python beh-ios134.py <koreň> <port> <výstup>"""
import functools, http.server, json, os, subprocess, sys, threading, time
import pymupdf as fitz
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(D))
from vzor134 import STRANKY, JS_NADPIS, js_obsah, vzor, vyhodnot_nadpis, vyhodnot_obsah, TLAC, SNIMKY
from pdf134 import rez_v_pdf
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
TL = dict(TLAC)
ULOHY = [(s, f"/sk/texty/{s}/", JS_NADPIS) for s in STRANKY] + [("obsah", "/sk/texty/", js_obsah())]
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
vz = vzor(); zle = 0; zt = 0
for d in zariadenia:
    U, meno = d["udid"], d["name"].replace(" ", "_")
    out(f"ZARIADENIE {najnov} {d['name']}")
    sh("xcrun", "simctl", "boot", U, check=False); sh("xcrun", "simctl", "bootstatus", U, "-b", timeout=900)
    sh("xcrun", "simctl", "install", U, APP)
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
        f = f"{kont}/Documents/obrazovka1.png"
        if kl == "obsah":
            zle += vyhodnot_obsah(f"ios {meno}", meranie, out)
            if os.path.exists(f): sh("cp", f, f"{OUT}/ios-{meno}-obsah.png")
            continue
        zle += vyhodnot_nadpis(f"ios {meno}", kl, meranie, out, vz, cas=False)
        if kl in SNIMKY and os.path.exists(f):
            im = Image.open(f); sc = im.width / meranie["iw"]; v = meranie["vyrez"]   # snímka okna pri scrollY 0
            im.crop((max(0, round(v[0] * sc)), max(0, round(v[1] * sc)), min(im.width, round((v[0] + v[2]) * sc)), round((v[1] + v[3]) * sc))).save(f"{OUT}/ios-{meno}-{kl}.png")
        pdf = f"{kont}/Documents/tlac.pdf"
        if kl in TL and os.path.exists(pdf):
            sh("cp", pdf, f"{OUT}/ios-{meno}-tlac-{kl}.pdf")
            fitz.open(pdf)[0].get_pixmap(dpi=150, clip=fitz.Rect(0, 0, 595, 260)).save(f"{OUT}/ios-{meno}-tlac-{kl}.png")
            zt += rez_v_pdf(f"{OUT}/ios-{meno}-tlac-{kl}.pdf", TL[kl], out)
    sh("xcrun", "simctl", "shutdown", U, check=False)
out(f"ios: chýb {zle}, tlač nadpisov: chýb {zt}")
srv.shutdown()
