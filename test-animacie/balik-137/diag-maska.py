"""Diagnostika masky oblúčika „spolu“ (balík 1.37.1) v systémovom WebKite: Safari na Macu (safari-davka) a iOS simulátor
   (aplikácia z balíka 1.32). Varianty A (skript), B (viewBox ×1000), C (width/height ×1000) na stránke /maska-spolu/.
   python diag-maska.py <mac|ios> <koreň> <port> <výstup>"""
import functools, http.server, json, os, subprocess, sys, threading, time
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from vzor137 import rozbor_spolu
KDE, ROOT, PORT, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), os.path.abspath(sys.argv[4]); os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
out = lambda x: print(x, flush=True)
JS = "() => { const v = window.varianty(); document.body.offsetHeight; return v; }"
def vyhodnot(meno, cesta, m):
    for z in m["znaky"]: z["popis"] = z["v"]; z["nadpis"] = False; z["podc"] = False; z["base"] = z["info"]["y0"] - 0.13 * z["f"] if z["info"] else 0
    for z in rozbor_spolu(cesta, m):
        if "chyba" in z: out(f"{meno} {z['v']}: {z['chyba']}"); continue
        i = z["info"]; vs = z["vrch_stredu"]
        tvar = vs is not None and vs - i["y0"] >= 0.6 * i["h"] - 1.0
        out(f"{meno} variant {z['v']}: {'OBLÚČIK' if tvar else 'OBDĹŽNIK'} (vrch farby v strede {((vs or 0) - i['y0']) / z['f']:+.3f} em od koncov, "
            f"rámik {(z['r'] - z['l']) / z['f']:.3f} × {(z['b'] - z['t']) / z['f']:.3f} em); svg {z['svg'][:160]}")
if KDE == "mac":
    out(subprocess.run(["sw_vers"], capture_output=True, text=True).stdout.strip().replace("\n", ", "))
    ulohy = [dict(url=f"http://127.0.0.1:{PORT}/maska-spolu/", sirka=900, js=JS, snimka=os.path.join(OUT, "safari-mac-maska-spolu.png"), cakat=2.5)]
    json.dump(ulohy, open("/tmp/diag-maska.json", "w"))
    r = subprocess.run(["swift", os.path.join(D, "..", "balik-132", "safari-davka.swift"), "/tmp/diag-maska.json"], capture_output=True, text=True, timeout=600)
    for l in r.stdout.splitlines():
        if l.startswith("VYSLEDOK "): vyhodnot("safari-mac", ulohy[0]["snimka"], json.loads(l[9:].split(" ", 1)[1]))
        elif l.strip(): out("  " + l[:300])
else:
    A132 = os.path.join(D, "..", "balik-132", "ios"); BID = "sk.wasgensteig.balik"; APP = "/tmp/BalikIOS.app"; os.makedirs(APP, exist_ok=True)
    sh = lambda *a, timeout=900: subprocess.run(a, capture_output=True, text=True, timeout=timeout).stdout
    sdk = sh("xcrun", "--sdk", "iphonesimulator", "--show-sdk-path").strip()
    sh("xcrun", "-sdk", "iphonesimulator", "swiftc", "-parse-as-library", "-target", "arm64-apple-ios17.0-simulator", "-sdk", sdk, f"{A132}/App.swift", "-o", f"{APP}/Tlac")
    sh("cp", f"{A132}/Info.plist", f"{APP}/Info.plist"); sh("codesign", "-s", "-", "--force", APP)
    dev = json.loads(sh("xcrun", "simctl", "list", "devices", "available", "-j"))["devices"]
    vsetky = [(rt, d) for rt, ds in dev.items() if "iOS" in rt for d in ds]; najnov = max(rt for rt, d in vsetky)
    for pref in ("iPhone", "iPad"):
        d = [x for rt, x in vsetky if rt == najnov and x["name"].startswith(pref)][0]; U = d["udid"]
        sh("xcrun", "simctl", "boot", U); sh("xcrun", "simctl", "bootstatus", U, "-b"); sh("xcrun", "simctl", "install", U, APP)
        p = subprocess.Popen(["xcrun", "simctl", "launch", "--console-pty", "--terminate-running-process", U, BID, f"http://127.0.0.1:{PORT}/maska-spolu/", JS,
                              "window.scrollTo(0, 0); 'ok'", "window.scrollTo(0, 0); 'ok'"], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        t0 = time.time(); m = None
        for riadok in p.stdout:
            riadok = riadok.strip()
            if riadok.startswith("MERANIE "): m = json.loads(riadok[8:])
            if riadok.startswith("TLAC_HOTOVO") or time.time() - t0 > 200: break
        try: p.wait(timeout=20)
        except subprocess.TimeoutExpired: p.kill()
        kont = sh("xcrun", "simctl", "get_app_container", U, BID, "data").strip(); ciel = f"{OUT}/ios-{d['name'].replace(' ', '_')}-maska-spolu.png"
        sh("cp", f"{kont}/Documents/obrazovka1.png", ciel)
        out(f"ZARIADENIE {najnov} {d['name']}")
        if m: vyhodnot(f"ios {d['name']}", ciel, m)
        sh("xcrun", "simctl", "shutdown", U)
srv.shutdown()
