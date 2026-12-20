"""Skúška lomky 1.46 v Safari na Macu (WKWebView, systémový WebKit): skript 1.33 a 1.34, okno telefónu a iPadu na šírku,
   poloha lomiek po prvej animácii a po „prehrať znova“, chyby v konzole, snímky (1.33 = 1.34) a tlač stránok textov.
   python safari-mac.py <skúšobný web> <port> <výstup>   (port a port+1)"""
import json, os, subprocess, sys, tempfile
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from lomka_spolocne import STRANKY, TEXTY, VERZIE, kluc, priprav, server, vyhodnot, porovnaj_obrazky, porovnaj_pdf
ROOT, PORT, OUT = sys.argv[1], int(sys.argv[2]), os.path.abspath(sys.argv[3]); os.makedirs(OUT, exist_ok=True)
out = lambda x: print(x, flush=True)
out(subprocess.run(["sw_vers"], capture_output=True, text=True).stdout.strip().replace("\n", ", "))
weby = {v: priprav(ROOT, v) for v in VERZIE}
porty = {"1.33": PORT, "1.34": PORT + 1}
servery = {v: server(weby[v], porty[v])[0] for v in VERZIE}
OKNA = [(390, 844), (1366, 1024)]
ulohy, mena = [], []
for w, h in OKNA:
    for s in STRANKY:
        for v in VERZIE:
            mena.append((f"{w}x{h}", s, v))
            ulohy.append(dict(url=f"http://127.0.0.1:{porty[v]}{s}", sirka=w, vyska=h, snimka=f"{OUT}/safari-mac-{w}x{h}-{kluc(s)}-{v}.png"))
json.dump(ulohy, open("/tmp/lomka-safari-ulohy.json", "w"))
r = subprocess.run(["swift", os.path.join(D, "safari-lomka.swift"), "/tmp/lomka-safari-ulohy.json"], capture_output=True, text=True, timeout=3600)
vys = {}
for l in r.stdout.splitlines():
    if l.startswith("VYSLEDOK "): i, j = l[9:].split(" ", 1); vys[int(i)] = json.loads(j)
    elif l.strip(): out("  " + l[:300])
if r.returncode: out("swift: " + r.stderr[-1500:])
zle = 0; prve = True
for w, h in OKNA:
    for s in STRANKY:
        i33 = mena.index((f"{w}x{h}", s, "1.33")); i34 = mena.index((f"{w}x{h}", s, "1.34"))
        if prve and i34 in vys: out(f"  WebKit: {vys[i34].get('ua')}"); prve = False
        zle += vyhodnot(f"safari-mac {w}x{h}", s, vys.get(i33), vys.get(i34), out)
        a, b = ulohy[i33]["snimka"], ulohy[i34]["snimka"]
        if os.path.exists(a) and os.path.exists(b):
            rr = porovnaj_obrazky(a, b)
            if rr is None or rr[0] > 0: out(f"CHYBA safari-mac {w}x{h} {s}: snímka 1.34 inak ako 1.33 {rr}"); zle += 1
            else:
                out(f"      snímka po „prehrať znova“ 1.34 = 1.33 (najväčší rozdiel bodu {rr[1]})")
                os.remove(a)
                if s != "/sk/texty/uvstup/": os.remove(b)
        else: out(f"CHYBA safari-mac {w}x{h} {s}: chýba snímka"); zle += 1

# Tlač (A4, okraje 36 pt; ../tlac-safari.swift, hotový text, bez skúšky v stránke): 1.33 a 1.34 rovnaké listy aj obraz.
PROGRAM = os.path.join(tempfile.mkdtemp(), "tlac-safari")
_k = subprocess.run(["swiftc", "-O", "-o", PROGRAM, os.path.join(D, "..", "tlac-safari.swift")], capture_output=True, text=True)
SPUSTIT = [PROGRAM] if _k.returncode == 0 else ["swift", os.path.join(D, "..", "tlac-safari.swift")]
for s in TEXTY:
    for v in VERZIE:
        try: subprocess.run(SPUSTIT + [f"http://127.0.0.1:{porty[v]}{s}?tlac", f"{OUT}/safari-mac-tlac-{kluc(s)}-{v}.pdf", "1", "2.5", "0"],
                            capture_output=True, text=True, timeout=240)
        except subprocess.TimeoutExpired: pass
    zle += porovnaj_pdf("safari-mac", s, f"{OUT}/safari-mac-tlac-{kluc(s)}-1.33.pdf", f"{OUT}/safari-mac-tlac-{kluc(s)}-1.34.pdf", out)
for srv in servery.values(): srv.shutdown()
out(f"safari-mac lomka: chýb {zle}")
