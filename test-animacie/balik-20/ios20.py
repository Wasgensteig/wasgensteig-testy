"""Skúška balíka Grafiky 2.0 v iOS simulátore (iPhone a iPad, skutočné Safari): hlavné stránky (spolocne20.HLAVNE) starého
   (1.47) a nového webu (2.0, s animáciou opráv) – písmo, zlomy oproti dnešku, zalomený verš v strede, vsuvky ako modul,
   konzola; ÚVstup: prekryv „V“ a lomky. Snímky obrazovky nového webu. Všetky stránky v jednej karte Safari (?riadene,
   GET /__dalej), ako ../balik-146/ios.py. iPad na výšku má 22 px ako počítač, preto sa pri ňom zlomy porovnávajú prísne.
   Tlač z iPhonu (Grafika 2.0.1): Jestvoje a Sprostorekosť v aplikácii WKWebView cez celú obrazovku (../balik-132/ios),
   UIPrintPageRenderer na A4 – zalomený verš sa na papieri nemá zalomiť, listov ako 1.47. PDF len dočasne.
   python ios20.py <port> <výstup>   (porty port a port+1)"""
import json, os, shutil, subprocess, sys, tempfile, threading, time
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from spolocne20 import STARY, NOVY, HLAVNE, kluc, priprav, server, vyhodnot, prekryv, TLAC_ZLOM, vers_v_tlaci, pocet_listov
from PIL import Image
PORT, OUT = int(sys.argv[1]), os.path.abspath(sys.argv[2]); os.makedirs(OUT, exist_ok=True)
out = lambda x: print(x, flush=True)
W = {"stary": priprav(STARY, HLAVNE), "novy": priprav(NOVY, HLAVNE)}
P = {"stary": PORT, "novy": PORT + 1}
spolocne = {}
SRV = {k: server(W[k], P[k], spolocne) for k in W}
DOC = tempfile.mkdtemp()

def sh(*a, timeout=900, check=True):
    r = subprocess.run(a, capture_output=True, text=True, timeout=timeout)
    if check and r.returncode: out(f"CHYBA {a} {r.stdout[-1500:]} {r.stderr[-1500:]}"); raise SystemExit(1)
    return r.stdout
def rezim(q):
    return "anim" if "anim" in q else ("skry-" + q[-1] if "skry" in q else "hotovy")
def adresa(web, s, q):
    return f"http://127.0.0.1:{P[web]}{s}{q}{'&' if q else '?'}riadene"
def cakaj(web, s, q, limit):
    t0 = time.time()
    while time.time() - t0 < limit:
        r = SRV[web][1].pop(f"{rezim(q)}:{s}", None)
        if r: return r
        time.sleep(0.25)
    return None

# aplikácia na tlač (WKWebView z balíka 1.32: meranie JS z argumentu, dve snímky, tlač do Documents/tlac.pdf)
A132 = os.path.join(D, "..", "balik-132", "ios"); APP = os.path.join(tempfile.mkdtemp(), "Tlac20.app"); BID = "sk.wasgensteig.balik"
try:
    os.makedirs(APP); sdk = sh("xcrun", "--sdk", "iphonesimulator", "--show-sdk-path").strip()
    sh("xcrun", "-sdk", "iphonesimulator", "swiftc", "-parse-as-library", "-target", "arm64-apple-ios17.0-simulator", "-sdk", sdk, f"{A132}/App.swift", "-o", f"{APP}/Tlac")
    sh("cp", f"{A132}/Info.plist", f"{APP}/Info.plist"); sh("codesign", "-s", "-", "--force", APP)
except SystemExit: APP = None
JS_TLAC = ("() => { window.WasgensteigAnimacia && WasgensteigAnimacia.ukazVsetko(); var a = document.querySelector('article.text');"
           " return {zlom: !!(a && a.classList.contains('blok-zlom')), okno: innerWidth}; }")

def tlac_iphone(U, web, s):
    """Spustí aplikáciu s adresou, počká na tlač; vráti (meranie, cesta k PDF v dočasnom priečinku) alebo (meranie, None)."""
    kont = sh("xcrun", "simctl", "get_app_container", U, BID, "data", check=False).strip()
    if kont and os.path.exists(f"{kont}/Documents/tlac.pdf"): os.remove(f"{kont}/Documents/tlac.pdf")
    args = ["xcrun", "simctl", "launch", "--console-pty", "--terminate-running-process", U, BID, f"http://127.0.0.1:{P[web]}{s}", JS_TLAC,
            "window.scrollTo(0, 0); 'ok'", "window.scrollTo(0, 0); 'ok'"]
    p = subprocess.Popen(args, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    casovac = threading.Timer(240, p.kill); casovac.start()
    meranie, hotovo = None, False
    for riadok in p.stdout:
        riadok = riadok.strip()
        if riadok.startswith("MERANIE "):
            try: meranie = json.loads(riadok[8:])
            except ValueError: pass
        elif riadok.startswith("TLAC_HOTOVO"): hotovo = True; break
        elif riadok.startswith(("CHYBA", "CHYBA_JS")): out(f"  tlač {web} {s}: {riadok[:200]}")
    casovac.cancel()
    try: p.wait(timeout=20)
    except subprocess.TimeoutExpired: p.kill()
    kont = sh("xcrun", "simctl", "get_app_container", U, BID, "data", check=False).strip()
    f = f"{kont}/Documents/tlac.pdf"
    if not (hotovo and os.path.exists(f)): return meranie, None
    ciel = os.path.join(DOC, f"tlac-ios-{web}-{kluc(s)}.pdf"); shutil.copy(f, ciel); os.remove(f)
    return meranie, ciel

dev = json.loads(sh("xcrun", "simctl", "list", "devices", "available", "-j"))["devices"]
vsetky = [(rt, d) for rt, ds in dev.items() if "iOS" in rt for d in ds]
najnov = max(rt for rt, d in vsetky)
def vyber(predpona, pref):
    zoz = [d for rt, d in vsetky if rt == najnov and d["name"].startswith(predpona)]
    for p in pref:
        for d in zoz:
            if p in d["name"]: return d
    return zoz[0] if zoz else None
zariadenia = [x for x in (vyber("iPhone", ["iPhone 17 Pro", "iPhone 17", "iPhone 16"]), vyber("iPad", ["iPad Pro 13", "iPad Pro", "iPad Air 13", "iPad"])) if x]
plan = [(web, s, q) for s in HLAVNE for web, q in (("stary", ""), ("novy", "?anim"))]
plan += [(web, "/sk/texty/uvstup/", f"?skry={x}") for web in ("novy", "stary") for x in ("v", "l")]
zle = 0
for d in zariadenia:
    U, meno = d["udid"], d["name"].replace(" ", "_").replace("(", "").replace(")", "")
    out(f"ZARIADENIE {najnov} {d['name']}")
    sh("xcrun", "simctl", "boot", U, check=False); sh("xcrun", "simctl", "bootstatus", U, "-b", timeout=900)
    for k in SRV: SRV[k][1].clear()
    spolocne.clear()
    zah = ("novy", "/sk/texty/uvstup/", "")   # zahriatie: prvé spustenie Safari
    sh("xcrun", "simctl", "openurl", U, adresa(*zah), check=False)
    r = cakaj(*zah, 150)
    if r is None: sh("xcrun", "simctl", "openurl", U, adresa(*zah), check=False); r = cakaj(*zah, 90)
    out(f"  Safari: {r and (r.get('m') or {}).get('ua')}, okno {r and (r.get('m') or {}).get('okno')}")
    SRV["novy"][1].clear()
    vys, sn = {}, {}
    spolocne["dalej"] = adresa(*plan[0])
    for i, (web, s, q) in enumerate(plan):
        r = cakaj(web, s, q, 150)
        if r is None:
            out(f"  {meno} {s}{q} {web}: bez výsledku, otváram znova"); spolocne.pop("dalej", None)
            sh("xcrun", "simctl", "openurl", U, adresa(web, s, q), check=False); r = cakaj(web, s, q, 90)
        vys[(web, s, q)] = r
        time.sleep(0.6)
        if (web == "novy" and q == "?anim") or "skry" in q:
            f = f"{OUT}/ios-{meno}-{kluc(s)}-2.0.png" if q == "?anim" else os.path.join(DOC, f"{meno}-{web}-uvstup-{q[-1]}.png")
            sh("xcrun", "simctl", "io", U, "screenshot", "--type=png", f, check=False); sn[(web, s, q)] = f
        if i + 1 < len(plan): spolocne["dalej"] = adresa(*plan[i + 1])
    for s in HLAVNE:
        nov = vys.get(("novy", s, "?anim"))
        pocitac = bool(nov and (nov.get("m") or {}).get("okno", [0])[0] >= 768)
        zle += vyhodnot(f"ios {meno}", s, nov, vys.get(("stary", s, "")), out, pocitac)
    for web in ("novy", "stary"):
        fv, fl = sn.get((web, "/sk/texty/uvstup/", "?skry=v")), sn.get((web, "/sk/texty/uvstup/", "?skry=l"))
        rr = prekryv(fv, fl) if fv and fl and os.path.exists(fv) and os.path.exists(fl) else None
        okno = ((vys.get((web, "/sk/texty/uvstup/", "?skry=v")) or {}).get("m") or {}).get("okno") or [1]
        k = Image.open(fv).width / okno[0] if fv and os.path.exists(fv) else 1
        txt = f"ÚVstup {'2.0' if web == 'novy' else '1.47'}: prekryv „V“ a lomky {rr[0] if rr else '?'} bodov, najmenšia vzdialenosť {round(rr[1] / k, 2) if rr and rr[1] is not None else '?'} px"
        if web == "novy" and (not rr or rr[0] > 0): out(f"CHYBA ios {meno} {txt}"); zle += 1
        else: out(f"  ios {meno} {txt}")
    if d["name"].startswith("iPhone"):   # tlač z iPhonu (Grafika 2.0.1)
        if not APP: out(f"CHYBA ios {meno}: aplikáciu na tlač sa nepodarilo zostaviť"); zle += 1
        else:
            sh("xcrun", "simctl", "terminate", U, "com.apple.mobilesafari", check=False)
            sh("xcrun", "simctl", "install", U, APP)
            for s, (zac, kon) in TLAC_ZLOM.items():
                listy = {}
                for web in ("stary", "novy"):
                    m, f = tlac_iphone(U, web, s)
                    if not f:
                        out(f"{'CHYBA' if web == 'novy' else 'ODCHÝLKA'} ios {meno} tlač {s} ({web}): bez PDF"); zle += web == "novy"; continue
                    jeden, listy[web] = vers_v_tlaci(f, zac, kon), pocet_listov(f)[0]; os.remove(f)
                    txt = (f"tlač z iPhonu {s} ({'2.0' if web == 'novy' else '1.47'}): 1. verš {'v jednom riadku' if jeden else 'ZALOMENÝ' if jeden is False else 'sa v PDF nenašiel'},"
                           f" listov {listy[web]}, okno {m and m.get('okno')} px{', na obrazovke blok-zlom' if m and m.get('zlom') else ''}")
                    if web == "novy" and jeden is not True: out(f"CHYBA ios {meno} {txt}"); zle += 1
                    else: out(f"  ios {meno} {txt}")
                if len(listy) == 2 and listy["novy"] != listy["stary"]: out(f"CHYBA ios {meno} tlač z iPhonu {s}: listov {listy['stary']} → {listy['novy']}"); zle += 1
    for f in os.listdir(OUT):   # snímky zmenšiť
        if f.startswith(f"ios-{meno}-") and f.endswith(".png"):
            im = Image.open(os.path.join(OUT, f)); im.thumbnail((im.width // 2, im.height // 2)); im.save(os.path.join(OUT, f), optimize=True)
    sh("xcrun", "simctl", "shutdown", U, check=False)
for k in SRV: SRV[k][0].shutdown()
out(f"ios 2.0: chýb {zle}")
