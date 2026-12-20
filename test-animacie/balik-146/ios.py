"""Skúška lomky v iOS simulátore (iPhone a iPad, skutočné Safari): skripty VERZIE (1.33, 1.34, 1.35), poloha lomiek po prvej
   animácii a po „prehrať znova“, chyby v konzole; snímka obrazovky po „prehrať znova“ oproti stránke bez animácie (novšie
   verzie sa musia zhodovať; pri 1.33 sa ukáže, či sa chyba Safari prejavila) a stránky bez animácie medzi verziami. Všetky
   stránky v jednej karte Safari: stránka po výsledku ide sama na ďalšiu adresu (?riadene, GET /__dalej), aby sa lišta
   a karty medzi snímkami nemenili. Opakovanie: LOMKA_OPAK, LOMKA_STRANKY, LOMKA_ZARIADENIE.
   python ios.py <skúšobný web> <port> <výstup>   (porty port, port+1, …)"""
import json, os, subprocess, sys, time
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from lomka_spolocne import STRANKY, VERZIE, ZAKLAD, NOVA, kluc, priprav, server, vyhodnot, vyhodnot_snimky
from PIL import Image
ROOT, PORT, OUT = sys.argv[1], int(sys.argv[2]), os.path.abspath(sys.argv[3]); os.makedirs(OUT, exist_ok=True)
out = lambda x: print(x, flush=True)
weby = {v: priprav(ROOT, v) for v in VERZIE}
porty = {v: PORT + i for i, v in enumerate(VERZIE)}
spolocne = {}
srv = {v: server(weby[v], porty[v], spolocne) for v in VERZIE}

def sh(*a, timeout=900, check=True):
    r = subprocess.run(a, capture_output=True, text=True, timeout=timeout)
    if check and r.returncode: out(f"CHYBA {a} {r.stdout[-1500:]} {r.stderr[-1500:]}"); raise SystemExit(1)
    return r.stdout
def adresa(v, rezim, s):
    return f"http://127.0.0.1:{porty[v]}{s}?{'tlac&' if rezim == 'referencia' else ''}riadene"
def cakaj(v, rezim, s, limit):
    t0 = time.time()
    while time.time() - t0 < limit:
        r = srv[v][1].pop(f"{rezim}:{s}", None)
        if r: return r
        time.sleep(0.25)
    return None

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
# opakovanie (env LOMKA_OPAK, LOMKA_STRANKY, LOMKA_ZARIADENIE): tie isté stránky viac ráz za sebou, ako často sa lomka posunie
OPAK = int(os.environ.get("LOMKA_OPAK") or 1)
if os.environ.get("LOMKA_STRANKY"): STRANKY = os.environ["LOMKA_STRANKY"].split(",")
if os.environ.get("LOMKA_ZARIADENIE"): zariadenia = [d for d in zariadenia if d["name"].startswith(os.environ["LOMKA_ZARIADENIE"])]
plan = [(v, rz, s, o) for o in range(OPAK) for s in STRANKY for v in VERZIE for rz in ("referencia", "skuska")]
zle = prejavila = 0
for d in zariadenia:
    U, meno = d["udid"], d["name"].replace(" ", "_").replace("(", "").replace(")", "")
    out(f"ZARIADENIE {najnov} {d['name']}")
    sh("xcrun", "simctl", "boot", U, check=False); sh("xcrun", "simctl", "bootstatus", U, "-b", timeout=900)
    for v in VERZIE: srv[v][1].clear()
    spolocne.clear()
    # zahriatie: prvé spustenie Safari (bublina s radou po prvom spustení zmizne pri ďalšej stránke)
    zah = (NOVA, "referencia", "/sk/texty/uvstup/")
    sh("xcrun", "simctl", "openurl", U, adresa(*zah), check=False)
    r = cakaj(*zah, 150)
    if r is None: sh("xcrun", "simctl", "openurl", U, adresa(*zah), check=False); r = cakaj(*zah, 90)
    out(f"  Safari: {r and r.get('ua')}, okno {r and r.get('okno')}")
    srv[NOVA][1].clear()
    vys, sn = {}, {}
    spolocne["dalej"] = adresa(*plan[0][:3])
    for i, (v, rz, s, o) in enumerate(plan):
        r = cakaj(v, rz, s, 120)
        if r is None:   # stránka sa nepohla: otvoriť priamo
            out(f"  {meno} {s} {v} {rz}: bez výsledku, otváram znova"); spolocne.pop("dalej", None)
            sh("xcrun", "simctl", "openurl", U, adresa(v, rz, s), check=False); r = cakaj(v, rz, s, 90)
        vys[(v, rz, s, o)] = r
        time.sleep(0.6)
        f = f"{OUT}/ios-{meno}-{kluc(s)}-{v}-{rz}{'-' + str(o + 1) if OPAK > 1 else ''}.png"
        sh("xcrun", "simctl", "io", U, "screenshot", "--type=png", f, check=False); sn[(v, rz, s, o)] = f
        if i + 1 < len(plan): spolocne["dalej"] = adresa(*plan[i + 1][:3])
    for o in range(OPAK):
        for s in STRANKY:
            g = lambda v, rz: vys.get((v, rz, s, o)); m = f"ios {meno}" + (f" ({o + 1}. raz)" if OPAK > 1 else "")
            zle += vyhodnot(m, s, {(v, rz): g(v, rz) for v in VERZIE for rz in ("referencia", "skuska")}, out)
            z, pr = vyhodnot_snimky(m, s, {(v, rz): sn.get((v, rz, s, o)) for v in VERZIE for rz in ("referencia", "skuska")}, out, rez=(0.07, 0.82))
            zle += z; prejavila += pr
    for f in os.listdir(OUT):   # ponechané snímky zmenšiť
        if f.startswith(f"ios-{meno}-") and f.endswith(".png"):
            im = Image.open(os.path.join(OUT, f)); im.thumbnail((im.width // 2, im.height // 2)); im.save(os.path.join(OUT, f), optimize=True)
    sh("xcrun", "simctl", "shutdown", U, check=False)
for v in VERZIE: srv[v][0].shutdown()
out(f"ios lomka: chýb {zle}; chyba Safari so skriptom {ZAKLAD} sa prejavila na {prejavila} z {len(zariadenia) * OPAK * len(STRANKY)} stránok")
