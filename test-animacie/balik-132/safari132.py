"""Safari na Macu (systémový WebKit), balík 1.32: časová os animácie oproti vzorom (aj farba diakritiky t14, t15), trieda
   diakritika-bez-znamienok (polohy písmen, priehľadné znamienka, farby paliet), kópie znamienok počas animácie oproti
   hotovému textu, snímky uprostred animácie a skutočná tlač (bez pozadí) s rozborom PDF.
   python safari132.py <skúšobný web> <port> <výstup>"""
import functools, http.server, json, os, subprocess, sys, threading
import pymupdf as fitz
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vzor132 import VZORY, JS_PLAN, JS_BEZ, JS_HOTOVY, porovnaj, vyhodnot_bez, vyhodnot_kopie, js_kopie_k, js_pretoc_k
from pdf132 import rozbor
ROOT, PORT, OUT = sys.argv[1], int(sys.argv[2]), os.path.abspath(sys.argv[3]); os.makedirs(OUT, exist_ok=True)
D = os.path.dirname(os.path.abspath(__file__))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
out = lambda x: print(x, flush=True)
out(subprocess.run(["sw_vers"], capture_output=True, text=True).stdout.strip().replace("\n", ", "))
U = lambda s: f"http://127.0.0.1:{PORT}/sk/texty/{s}/"
TMP = "/tmp/safari132"; os.makedirs(TMP, exist_ok=True)
ulohy, mena = [], []
def pridaj(meno, url, sirka, js, snimka=None, cakat=2.0):
    kam = OUT if meno[0] == "anim" or (meno[0] == "bez" and meno[2] == "c") else TMP
    mena.append(meno); ulohy.append(dict(url=url, sirka=sirka, js=js, snimka=snimka and os.path.join(kam, snimka), cakat=cakat))
for s, v in VZORY: pridaj(("plan", s, v), U(s), 1280, JS_PLAN)
KROKY = {"test-diakritika": 12, "test-diakritika-proza": 3, "test-diakritika-blok": 7}
for s, n in KROKY.items():
    pridaj(("bez", s, "a"), U(s), 1280, "() => (" + JS_BEZ + ")(false)", f"safari-mac-{s}-so-znamienkami.png")
    pridaj(("bez", s, "c"), U(s), 1280, "() => (" + JS_BEZ + ")(true)", f"safari-mac-{s}-bez-znamienok.png")
    pridaj(("hotovy", s), U(s), 1280, JS_HOTOVY, f"safari-mac-{s}-hotovy.png")
    for k in range(n):
        pridaj(("kopie", s, k), U(s), 1280, js_kopie_k(k), f"safari-mac-{s}-kopie-{k + 1:02d}.png")
        if (s, k) in (("test-diakritika", 1), ("test-diakritika", 3), ("test-diakritika", 7), ("test-diakritika-proza", 1)):
            pridaj(("anim", s, k), U(s), 1280, js_pretoc_k(k), f"safari-mac-{s}-anim-{k + 1:02d}.png")
json.dump(ulohy, open(os.path.join(TMP, "safari-ulohy.json"), "w"))
r = subprocess.run(["swift", os.path.join(D, "safari-davka.swift"), os.path.join(TMP, "safari-ulohy.json")], capture_output=True, text=True, timeout=2400)
vys = {}
for l in r.stdout.splitlines():
    if l.startswith("VYSLEDOK "): i, j = l[9:].split(" ", 1); vys[int(i)] = json.loads(j)
    elif l.strip(): out("  " + l[:300])
if r.returncode: out("swift: " + r.stderr[-1500:])
zle, bez = 0, {}
obr = lambda m: Image.open(ulohy[mena.index(m)]["snimka"])
for i, m in enumerate(mena):
    if i not in vys: out(f"safari-mac {m}: bez výsledku"); zle += 1; continue
    x = vys[i]
    if m[0] == "plan":
        nv, nw, mx, ok = porovnaj(x, m[2], f"safari-mac {m[1]}", out); zle += not ok or (mx > 0.002 and "proza" not in m[2])
    elif m[0] == "bez": bez.setdefault(m[1], {})[m[2]] = x
    elif m[0] == "kopie":
        if x is None: out(f"safari-mac {m[1]} kópie krok {m[2] + 1}: krok nie je"); continue
        h = obr(("hotovy", m[1])); k = obr(m); sc = h.width / 1280
        zle += vyhodnot_kopie(f"safari-mac {m[1]} kópie {x['tau']:6.3f} s (mierka {sc:g})", x, k, h, sc, out)
    elif m[0] == "anim": out(f"safari-mac snímka uprostred kroku {m[2] + 1} {m[1]}: {x}")
for s, d in bez.items():
    if "a" in d and "c" in d:
        a = obr(("bez", s, "a")); sc = a.width / 1280
        zle += vyhodnot_bez(f"safari-mac {s} trieda diakritika-bez-znamienok (mierka {sc:g}):", d["a"], a, obr(("bez", s, "c")), sc, out)
out(f"safari-mac: chýb {zle}")
# skutočná tlač bez pozadí (pozadia 0): zvýraznenie sa vytlačí aj tak (print-color-adjust: exact)
for s in ("zabehnuty-system", "test-zvyraznenie-nadpis-vsuvka", "test-zvyraznenie-proza", "test-diakritika"):
    pdf = os.path.join(OUT, f"safari-mac-tlac-{s}.pdf")
    r = subprocess.run(["swift", os.path.join(D, "..", "tlac-safari.swift"), U(s), pdf, "1", "2", "0"], capture_output=True, text=True, timeout=300)
    if os.path.exists(pdf):
        fitz.open(pdf)[0].get_pixmap(dpi=200).save(pdf[:-4] + ".png"); rozbor(pdf, out)
    else: out(f"safari-mac tlač {s}: zlyhala {r.stdout[-300:]} {r.stderr[-300:]}")
srv.shutdown()
