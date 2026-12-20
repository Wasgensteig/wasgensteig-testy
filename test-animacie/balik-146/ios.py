"""Skúška lomky 1.46 v iOS simulátore (iPhone a iPad, skutočné Safari): skript 1.33 a 1.34, poloha lomiek po prvej animácii
   a po „prehrať znova“, chyby v konzole; snímka obrazovky po skúške (bez stavového riadku a lišty) 1.33 = 1.34.
   Simulátor chybu z iPadu Michaela neukazuje (Grafika); overuje sa, že 1.34 nič nezmenilo a nehlási chyby.
   python ios.py <skúšobný web> <port> <výstup>   (port a port+1)"""
import json, os, subprocess, sys, time
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from lomka_spolocne import STRANKY, VERZIE, kluc, priprav, server, vyhodnot
import numpy as np
from PIL import Image
ROOT, PORT, OUT = sys.argv[1], int(sys.argv[2]), os.path.abspath(sys.argv[3]); os.makedirs(OUT, exist_ok=True)
out = lambda x: print(x, flush=True)
weby = {v: priprav(ROOT, v) for v in VERZIE}
porty = {"1.33": PORT, "1.34": PORT + 1}
srv = {v: server(weby[v], porty[v]) for v in VERZIE}

def sh(*a, timeout=900, check=True):
    r = subprocess.run(a, capture_output=True, text=True, timeout=timeout)
    if check and r.returncode: out(f"CHYBA {a} {r.stdout[-1500:]} {r.stderr[-1500:]}"); raise SystemExit(1)
    return r.stdout
def cakaj(v, s, limit):
    t0 = time.time()
    while time.time() - t0 < limit:
        if s in srv[v][1]: return srv[v][1][s]
        time.sleep(0.25)
    return None
def snimka(U, cesta):
    sh("xcrun", "simctl", "io", U, "screenshot", "--type=png", cesta, check=False)
    return cesta if os.path.exists(cesta) else None

dev = json.loads(sh("xcrun", "simctl", "list", "devices", "available", "-j"))["devices"]
vsetky = [(rt, d) for rt, ds in dev.items() if "iOS" in rt for d in ds]
najnov = max(rt for rt, d in vsetky)
def vyber(predpona, pref):
    zoz = [d for rt, d in vsetky if rt == najnov and d["name"].startswith(predpona)]
    for p in pref:
        for d in zoz:
            if p in d["name"]: return d
    return zoz[0] if zoz else None
zariadenia = [x for x in (vyber("iPhone", ["iPhone 17", "iPhone 16"]), vyber("iPad", ["iPad Pro 13", "iPad Pro", "iPad Air 13", "iPad"])) if x]
zle = 0
for d in zariadenia:
    U, meno = d["udid"], d["name"].replace(" ", "_").replace("(", "").replace(")", "")
    out(f"ZARIADENIE {najnov} {d['name']}")
    sh("xcrun", "simctl", "boot", U, check=False); sh("xcrun", "simctl", "bootstatus", U, "-b", timeout=900)
    prvy = True
    for s in STRANKY:
        vys, sn = {}, {}
        for v in VERZIE:
            srv[v][1].pop(s, None)
            sh("xcrun", "simctl", "openurl", U, f"http://127.0.0.1:{porty[v]}{s}", check=False)
            r = cakaj(v, s, 150 if prvy else 90)
            if r is None:   # Safari po prvom spustení niekedy ukáže prázdnu kartu: ešte raz
                sh("xcrun", "simctl", "openurl", U, f"http://127.0.0.1:{porty[v]}{s}", check=False); r = cakaj(v, s, 90)
            if prvy and r: out(f"  Safari: {r.get('ua')}, okno {r.get('okno')}"); prvy = False
            vys[v] = r
            time.sleep(0.5); sn[v] = snimka(U, f"{OUT}/ios-{meno}-{kluc(s)}-{v}.png")
        zle += vyhodnot(f"ios {meno}", s, vys.get("1.33"), vys.get("1.34"), out)
        if sn.get("1.33") and sn.get("1.34"):
            x = np.asarray(Image.open(sn["1.33"]).convert("RGB")).astype(int); y = np.asarray(Image.open(sn["1.34"]).convert("RGB")).astype(int)
            if x.shape == y.shape:
                h = x.shape[0]; a, b = int(h * 0.07), int(h * 0.82)     # bez stavového riadku (hodiny) a lišty Safari (adresa s portom)
                dd = np.abs(x[a:b] - y[a:b]).max(axis=2); n = int((dd > 32).sum())
                if n: out(f"CHYBA ios {meno} {s}: snímka 1.34 inak ako 1.33 ({n} bodov, rozdiel {int(dd.max())})"); zle += 1
                else:
                    out(f"      snímka po „prehrať znova“ 1.34 = 1.33 (najväčší rozdiel bodu {int(dd.max())})")
                    os.remove(sn["1.33"])
                    if s != "/sk/texty/uvstup/": os.remove(sn["1.34"])
            for f in (sn.get("1.34"),):
                if f and os.path.exists(f): im = Image.open(f); im.thumbnail((im.width // 2, im.height // 2)); im.save(f, optimize=True)
    sh("xcrun", "simctl", "shutdown", U, check=False)
for v in VERZIE: srv[v][0].shutdown()
out(f"ios lomka: chýb {zle}")
