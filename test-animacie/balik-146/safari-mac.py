"""Skúška lomky v Safari na Macu (WKWebView, systémový WebKit): skripty VERZIE (1.33, 1.34, 1.35), okno telefónu a iPadu
   na šírku, poloha lomiek po prvej animácii a po „prehrať znova“, chyby v konzole, snímka po „prehrať znova“ oproti stránke
   bez animácie (novšie verzie sa musia zhodovať; pri 1.33 sa ukáže chyba Safari) a tlač stránok textov (oproti 1.33).
   python safari-mac.py <skúšobný web> <port> <výstup>   (porty port, port+1, …)"""
import json, os, subprocess, sys, tempfile
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from lomka_spolocne import STRANKY, TEXTY, VERZIE, ZAKLAD, NOVA, kluc, priprav, server, vyhodnot, vyhodnot_snimky, porovnaj_pdf
ROOT, PORT, OUT = sys.argv[1], int(sys.argv[2]), os.path.abspath(sys.argv[3]); os.makedirs(OUT, exist_ok=True)
out = lambda x: print(x, flush=True)
out(subprocess.run(["sw_vers"], capture_output=True, text=True).stdout.strip().replace("\n", ", ") + f"; skripty {', '.join(VERZIE)}")
porty = {v: PORT + i for i, v in enumerate(VERZIE)}
servery = {v: server(priprav(ROOT, v), porty[v])[0] for v in VERZIE}
OKNA = [(390, 844), (1366, 1024)]
ulohy, mena = [], []
for w, h in OKNA:
    for s in STRANKY:
        for v in VERZIE:
            for rezim, q in (("referencia", "?tlac"), ("skuska", "")):
                mena.append((f"{w}x{h}", s, v, rezim))
                ulohy.append(dict(url=f"http://127.0.0.1:{porty[v]}{s}{q}", sirka=w, vyska=h, snimka=f"{OUT}/safari-mac-{w}x{h}-{kluc(s)}-{v}-{rezim}.png"))
json.dump(ulohy, open("/tmp/lomka-safari-ulohy.json", "w"))
r = subprocess.run(["swift", os.path.join(D, "safari-lomka.swift"), "/tmp/lomka-safari-ulohy.json"], capture_output=True, text=True, timeout=7200)
vys = {}
for l in r.stdout.splitlines():
    if l.startswith("VYSLEDOK "): i, j = l[9:].split(" ", 1); vys[mena[int(i)]] = json.loads(j)
    elif l.strip(): out("  " + l[:300])
if r.returncode: out("swift: " + r.stderr[-1500:])
zle = prejavila = 0; prve = True
for w, h in OKNA:
    for s in STRANKY:
        o = f"{w}x{h}"
        if prve and vys.get((o, s, NOVA, "skuska")): out(f"  WebKit: {vys[(o, s, NOVA, 'skuska')].get('ua')}"); prve = False
        zle += vyhodnot(f"safari-mac {o}", s, {(v, rz): vys.get((o, s, v, rz)) for v in VERZIE for rz in ("referencia", "skuska")}, out)
        z, pr = vyhodnot_snimky(f"safari-mac {o}", s, {(v, rz): f"{OUT}/safari-mac-{o}-{kluc(s)}-{v}-{rz}.png" for v in VERZIE for rz in ("referencia", "skuska")}, out)
        zle += z; prejavila += pr

# Tlač (A4, okraje 36 pt; ../tlac-safari.swift, hotový text, bez skúšky v stránke): novšie verzie oproti 1.33.
PROGRAM = os.path.join(tempfile.mkdtemp(), "tlac-safari")
_k = subprocess.run(["swiftc", "-O", "-o", PROGRAM, os.path.join(D, "..", "tlac-safari.swift")], capture_output=True, text=True)
SPUSTIT = [PROGRAM] if _k.returncode == 0 else ["swift", os.path.join(D, "..", "tlac-safari.swift")]
for s in TEXTY:
    for v in VERZIE:
        try: subprocess.run(SPUSTIT + [f"http://127.0.0.1:{porty[v]}{s}?tlac", f"{OUT}/safari-mac-tlac-{kluc(s)}-{v}.pdf", "1", "2.5", "0"],
                            capture_output=True, text=True, timeout=240)
        except subprocess.TimeoutExpired: pass
    for v in VERZIE[1:]:
        zle += porovnaj_pdf("safari-mac", s, f"{OUT}/safari-mac-tlac-{kluc(s)}-{ZAKLAD}.pdf", f"{OUT}/safari-mac-tlac-{kluc(s)}-{v}.pdf", v, out)
    for v in VERZIE:
        f = f"{OUT}/safari-mac-tlac-{kluc(s)}-{v}.pdf"
        if os.path.exists(f): os.remove(f)
for srv in servery.values(): srv.shutdown()
out(f"safari-mac lomka: chýb {zle}; chyba Safari so skriptom {ZAKLAD} sa prejavila na {prejavila} z {len(OKNA) * len(STRANKY)} stránok")
