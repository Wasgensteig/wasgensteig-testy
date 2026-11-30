"""iOS Simulator (Safari na iPhone a iPade = WKWebView), balík 1.32: časová os farby diakritiky (t14, t15) oproti vzorom,
   trieda diakritika-bez-znamienok (polohy, priehľadné znamienka, farby paliet), kópie znamienok počas animácie oproti
   hotovému textu, snímka uprostred animácie a tlač zvýraznenia (viewPrintFormatter) s rozborom PDF.
   python beh-ios132.py <koreň> <port> <výstup>"""
import functools, http.server, json, os, subprocess, sys, threading, time
import pymupdf as fitz
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(D))
from vzor132 import JS_PLAN, JS_BEZ, JS_HOTOVY, porovnaj, vyhodnot_bez, vyhodnot_kopie, js_kopie_k, js_pretoc_k
from pdf132 import rozbor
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
POSUN = "document.querySelector('article').scrollIntoView(); 'ok'"
OBAL = "() => { document.querySelector('article').scrollIntoView(); const x = (%s)(); if (x && typeof x === 'object') { x.sx = scrollX; x.sy = scrollY; x.iw = innerWidth; x.ih = innerHeight; } return x; }"
BEZ = OBAL % ("() => (" + JS_BEZ + ")(false)")
TRIEDA = "document.querySelector('article').classList.add('diakritika-bez-znamienok'); 'ok'"
HOTOVY = "WasgensteigAnimacia.ukazVsetko(); 'ok'"
# (kľúč, stránka, JS merania, JS pred snímkou 1, JS pred snímkou 2, vzor)
ULOHY = [("t14", "test-diakritika", JS_PLAN, POSUN, None, "vzor-diakritika-udalosti.json"),
         ("t15", "test-diakritika-proza", JS_PLAN, POSUN, None, "vzor-diakritika-proza-udalosti.json"),
         ("t14bez", "test-diakritika", BEZ, "'ok'", TRIEDA, None), ("t15bez", "test-diakritika-proza", BEZ, "'ok'", TRIEDA, None)]
for k in (1, 3, 7): ULOHY.append((f"t14kopie{k + 1}", "test-diakritika", OBAL % js_kopie_k(k), "'ok'", HOTOVY, None))
ULOHY += [("t14anim", "test-diakritika", OBAL % js_pretoc_k(3), "'ok'", None, None),
          ("58tlac", "zabehnuty-system", JS_HOTOVY, POSUN, None, None), ("26tlac", "test-zvyraznenie-nadpis-vsuvka", JS_HOTOVY, POSUN, None, None)]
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
def na_obrazovku(x, pole):
    """súradnice stránky → výrez (snímka), len rámiky celé na obrazovke"""
    y = []
    for p in x[pole]:
        q = [p[0] - x["sx"], p[1] - x["sy"], p[2] - x["sx"], p[3] - x["sy"]] + list(p[4:])
        if q[0] >= 0 and q[1] >= 0 and q[2] <= x["iw"] and q[3] <= x["ih"]: y.append(q)
    return dict(x, **{pole: y})
zle = 0
for d in zariadenia:
    U, meno = d["udid"], d["name"].replace(" ", "_")
    out(f"ZARIADENIE {najnov} {d['name']}")
    sh("xcrun", "simctl", "boot", U, check=False); sh("xcrun", "simctl", "bootstatus", U, "-b", timeout=900)
    sh("xcrun", "simctl", "install", U, APP)
    for kl, stranka, js, posun1, posun2, vzor in ULOHY:
        url = f"http://127.0.0.1:{PORT}/sk/texty/{stranka}/"
        args = ["xcrun", "simctl", "launch", "--console-pty", "--terminate-running-process", U, BID, url, js, posun1, posun2 or "'ok'"]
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
        sn = []; TMP = "/tmp/ios132"; os.makedirs(TMP, exist_ok=True)
        for n in (1, 2):
            f = f"{kont}/Documents/obrazovka{n}.png"
            if os.path.exists(f):
                sh("cp", f, f"{TMP}/ios-{meno}-{kl}-{n}.png"); sn.append(Image.open(f"{TMP}/ios-{meno}-{kl}-{n}.png"))
                if (kl == "t14anim" and n == 1) or (kl.endswith("bez") and n == 2): sh("cp", f, f"{OUT}/ios-{meno}-{kl}.png")
        f = f"{kont}/Documents/tlac.pdf"
        if os.path.exists(f) and kl.endswith("tlac"):
            sh("cp", f, f"{OUT}/ios-{meno}-{kl}.pdf"); fitz.open(f)[0].get_pixmap(dpi=200).save(f"{OUT}/ios-{meno}-{kl}.png"); rozbor(f"{OUT}/ios-{meno}-{kl}.pdf", out)
        if meranie is None: out(f"ios {meno} {kl}: bez merania"); zle += 1; continue
        if vzor:
            nv, nw, mx, ok = porovnaj(meranie, vzor, f"ios {meno} {stranka}", out); zle += (not ok) or (mx > 0.002 and "proza" not in vzor)
        elif "bez" in kl and len(sn) == 2:
            x = na_obrazovku(meranie, "pismena"); sc = sn[0].width / meranie["iw"]
            zle += vyhodnot_bez(f"ios {meno} {stranka} trieda diakritika-bez-znamienok (mierka {sc:g}, na obrazovke {len(x['pismena'])} z {len(meranie['pismena'])} písmen):", x, sn[0], sn[1], sc, out)
        elif "kopie" in kl and len(sn) == 2 and meranie:
            x = na_obrazovku(meranie, "kopie"); sc = sn[0].width / meranie["iw"]
            zle += vyhodnot_kopie(f"ios {meno} {stranka} kópie {meranie['tau']:6.3f} s (mierka {sc:g})", x, sn[0], sn[1], sc, out)
        elif kl == "t14anim": out(f"ios {meno} snímka uprostred animácie: {meranie}")
    sh("xcrun", "simctl", "shutdown", U, check=False)
out(f"ios: chýb {zle}")
srv.shutdown()
