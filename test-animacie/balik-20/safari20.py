"""Skúška balíka Grafiky 2.0 v Safari na Macu (WKWebView, systémový WebKit): starý web (1.47) a nový (2.0) v oknách
   390 × 844 a 1366 × 1024 – všetky texty (zlomy názvov a veršov oproti dnešku), hlavné stránky aj s animáciou opráv
   (konzola), logo (kapitálky oproti dnešku), ÚVstup (prekryv „V“ a lomky); tlač všetkých textov (počet listov, text hore).
   python safari20.py <port> <výstup>   (porty port a port+1)"""
import json, os, subprocess, sys, tempfile
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from spolocne20 import STARY, NOVY, HLAVNE, kluc, vsetky_texty, priprav, server, vyhodnot, prekryv, pocet_listov, porovnaj_tlac, atrament_loga
PORT, OUT = int(sys.argv[1]), os.path.abspath(sys.argv[2]); os.makedirs(OUT, exist_ok=True)
out = lambda x: print(x, flush=True)
out(subprocess.run(["sw_vers"], capture_output=True, text=True).stdout.strip().replace("\n", ", "))
TEXTY = vsetky_texty()
STRANKY = list(dict.fromkeys(HLAVNE + TEXTY))
W = {"stary": priprav(STARY, STRANKY), "novy": priprav(NOVY, STRANKY)}
P = {"stary": PORT, "novy": PORT + 1}
S = {k: server(W[k], P[k]) for k in W}
DOC = tempfile.mkdtemp()
OKNA = [(390, 844, False), (1366, 1024, True)]
ulohy, mena = [], []
def uloha(meno, web, s, q, w, h, snimka=None):
    mena.append((meno, web, s, q)); ulohy.append(dict(url=f"http://127.0.0.1:{P[web]}{s}{q}", sirka=w, vyska=h, snimka=snimka))
for w, h, _ in OKNA:
    o = f"{w}x{h}"
    for s in STRANKY:
        uloha(o, "stary", s, "", w, h, os.path.join(DOC, f"{o}-stary-{kluc(s)}.png") if s in ("/sk/", "/sk/texty/uvstup/") else None)
        sn = f"{OUT}/safari-mac-{o}-{kluc(s)}-2.0.png" if s in HLAVNE else None
        uloha(o, "novy", s, "?anim" if s in HLAVNE else "", w, h, os.path.join(DOC, f"{o}-novy-{kluc(s)}.png") if s in ("/sk/", "/sk/texty/uvstup/") and not sn else sn)
    for web in ("novy", "stary"):
        for x in ("v", "l"): uloha(o, web, "/sk/texty/uvstup/", f"?skry={x}", w, h, os.path.join(DOC, f"{o}-{web}-uvstup-{x}.png"))
json.dump(ulohy, open("/tmp/m20-safari-ulohy.json", "w"))
r = subprocess.run(["swift", os.path.join(D, "safari20.swift"), "/tmp/m20-safari-ulohy.json"], capture_output=True, text=True, timeout=7200)
vys = {}
for l in r.stdout.splitlines():
    if l.startswith("VYSLEDOK "): i, j = l[9:].split(" ", 1); vys[mena[int(i)]] = json.loads(j)
    elif l.strip(): out("  " + l[:300])
if r.returncode: out("swift: " + r.stderr[-1500:])
zle, prve = 0, True
for w, h, pocitac in OKNA:
    o = f"{w}x{h}"
    for s in STRANKY:
        nov = vys.get((o, "novy", s, "?anim" if s in HLAVNE else ""))
        if prve and nov: out(f"  WebKit: {(nov.get('m') or {}).get('ua')}"); prve = False
        zle += vyhodnot(f"safari-mac {o}", s, nov, vys.get((o, "stary", s, "")), out, pocitac)
    # logo: kapitálky oproti dnešku (snímka okna, výrez podľa merania v stránke)
    from PIL import Image
    for s in ("/sk/", "/sk/texty/uvstup/"):
        at = {}
        for web in ("stary", "novy"):
            f = next((u["snimka"] for u, m in zip(ulohy, mena) if m[:3] == (o, web, s) and "skry" not in m[3] and u["snimka"]), None)
            lg = ((vys.get((o, web, s, "?anim" if web == "novy" and s in HLAVNE else "")) or {}).get("m") or {}).get("logo")
            if not (f and os.path.exists(f) and lg): continue
            im = Image.open(f); k = im.width / w
            c = os.path.join(DOC, f"logo-{o}-{web}-{kluc(s)}.png")
            im.crop((0, 0, int((lg["l"] + lg["w"] + 30) * k), int((lg["t"] + lg["h"] + 20) * k))).save(c)
            at[web] = (atrament_loga(c), k)
        if len(at) < 2 or not at["stary"][0] or not at["novy"][0]: out(f"ODCHÝLKA safari-mac {o} logo {s}: bez snímky"); continue
        (a0, k), (a1, _) = at["stary"], at["novy"]
        if len(a0[0]) != len(a1[0]): out(f"CHYBA safari-mac {o} logo {s}: riadkov loga {len(a0[0])} → {len(a1[0])}"); zle += 1; continue
        d = [((y1[0] - y0[0]) / k, (y1[1] - y0[1]) / k) for y0, y1 in zip(a0[0], a1[0])]
        txt = f"logo {s}: kapitálky oproti 1.47 " + ", ".join(f"{v:+.1f}/{p:+.1f}" for v, p in d) + f" px, šírka {(a1[1][1] - a1[1][0]) / max(1, a0[1][1] - a0[1][0]) * 100 - 100:+.1f} %"
        if any(abs(v) > 1 or abs(p) > 1 for v, p in d): out(f"CHYBA safari-mac {o} {txt}"); zle += 1
        else: out(f"  safari-mac {o} {txt}")
    for web in ("novy", "stary"):
        fv, fl = (os.path.join(DOC, f"{o}-{web}-uvstup-{x}.png") for x in ("v", "l"))
        rr = prekryv(fv, fl) if os.path.exists(fv) and os.path.exists(fl) else None
        k = Image.open(fv).width / w if os.path.exists(fv) else 1
        txt = f"ÚVstup {'2.0' if web == 'novy' else '1.47'}: prekryv „V“ a lomky {rr[0] if rr else '?'} bodov, najmenšia vzdialenosť {round(rr[1] / k, 2) if rr and rr[1] is not None else '?'} px"
        if web == "novy" and (not rr or rr[0] > 0): out(f"CHYBA safari-mac {o} {txt}"); zle += 1
        else: out(f"  safari-mac {o} {txt}")

# Tlač (A4, okraje 36 pt; ../tlac-safari.swift, hotový text): počet listov a text hore oproti dnešku. PDF len dočasne.
PROGRAM = os.path.join(tempfile.mkdtemp(), "tlac-safari")
_k = subprocess.run(["swiftc", "-O", "-o", PROGRAM, os.path.join(D, "..", "tlac-safari.swift")], capture_output=True, text=True)
SPUSTIT = [PROGRAM] if _k.returncode == 0 else ["swift", os.path.join(D, "..", "tlac-safari.swift")]
for s in TEXTY:
    v = {}
    for web in ("stary", "novy"):
        f = os.path.join(DOC, f"tlac-{web}-{kluc(s)}.pdf")
        try: subprocess.run(SPUSTIT + [f"http://127.0.0.1:{P[web]}{s}", f, "1", "2.5", "0"], capture_output=True, text=True, timeout=240)
        except subprocess.TimeoutExpired: pass
        v[web] = pocet_listov(f) if os.path.exists(f) else None
        if os.path.exists(f): os.remove(f)
    zle += porovnaj_tlac("safari-mac", s, v["stary"], v["novy"], out)
out(f"  safari-mac tlač: {len(TEXTY)} textov porovnaných s 1.47")
for x in S.values(): x[0].shutdown()
out(f"safari-mac 2.0: chýb {zle}")
