"""Safari na Macu (systémový WebKit, WKWebView), balík 1.37.1: znak „píše sa spolu“ (t31, t32, časová os t31), pozorovateľ DOM
   a skript 1.28, výška čiary 16 – 100 px, logo oproti súboru Grafiky (200 px), hlavička, znak „píše sa oddelene“ (t29, t30).
   python safari137.py <skúšobný web> <port> <výstup>"""
import functools, http.server, json, os, subprocess, sys, threading
D = os.path.dirname(os.path.abspath(__file__))
for p_ in (D, os.path.join(D, "..", "balik-136"), os.path.join(D, "..", "balik-135")): sys.path.insert(0, p_)
from vzor135 import STRANKY, JS_POROVNANIE, JS_HLAVICKA, rozbor, vyhodnot_logo, vyhodnot_hlavicku
from vzor136 import SADY, JS_SKRT, ODDELENE, JS_ODDELENE, rozbor_skrtu, vyhodnot_skrt, rozbor_oddelenia, vyhodnot_oddelenie, vyhodnot_kroky
from vzor137 import SPOLU, JS_SPOLU, JS_POZOROVATEL, rozbor_spolu, vyhodnot_spolu, vyhodnot_pozorovatela
import vzor137
ROOT, PORT, OUT = sys.argv[1], int(sys.argv[2]), os.path.abspath(sys.argv[3]); os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
out = lambda x: print(x, flush=True)
out(subprocess.run(["sw_vers"], capture_output=True, text=True).stdout.strip().replace("\n", ", "))
ulohy, mena = [], []
def uloha(meno, url, sirka, js, subor):
    mena.append(meno); ulohy.append(dict(url=f"http://127.0.0.1:{PORT}{url}", sirka=sirka, js=js, snimka=os.path.join(OUT, subor), cakat=2.0))
for i, s in enumerate(SADY): uloha(("skrt", i), s, 800, JS_SKRT, f"safari-mac-skrt-{i + 1}.png")
uloha(("pozorovatel",), "/pozorovatel-dom/", 800, JS_POZOROVATEL, "safari-mac-pozorovatel-dom.png")
for skry in ("txt", "svg"): uloha(("porovnanie", skry), f"/porovnanie-loga/?f=200&skry={skry}", 1280, JS_POROVNANIE, f"safari-mac-porovnanie-{'subor' if skry == 'txt' else 'text'}.png")
for w in (1280, 390):
    for s in STRANKY: uloha(("hlavicka", w, s), s, w, JS_HLAVICKA, f"safari-mac-{w}-{s.strip('/').replace('/', '-')}.png")
    for s in ODDELENE: uloha(("oddelene", w, s), s, w, JS_ODDELENE, f"safari-mac-{w}-{s.strip('/').split('/')[-1]}.png")
    for s in SPOLU: uloha(("spolu", w, s), s, w, JS_SPOLU, f"safari-mac-{w}-{s.strip('/').split('/')[-1]}.png")
json.dump(ulohy, open("/tmp/safari137-ulohy.json", "w"))
r = subprocess.run(["swift", os.path.join(D, "..", "balik-132", "safari-davka.swift"), "/tmp/safari137-ulohy.json"], capture_output=True, text=True, timeout=1500)
vys = {}
for l in r.stdout.splitlines():
    if l.startswith("VYSLEDOK "): i, j = l[9:].split(" ", 1); vys[int(i)] = json.loads(j)
    elif l.strip(): out("  " + l[:300])
if r.returncode: out("swift: " + r.stderr[-1500:])
zle = 0; skrt = []; por = {}
for i, m in enumerate(mena):
    if i not in vys: out(f"safari-mac {m}: bez výsledku"); zle += 1; continue
    v = vys[i]; f = ulohy[i]["snimka"]
    if m[0] == "skrt": skrt += rozbor_skrtu(f, v); ver = v.get("verzia")
    elif m[0] == "porovnanie": por[m[1]] = rozbor(f, v); out(f"safari-mac logo 200 px: --vyska-ciary {v.get('vyska_ciary')}, nad líniou {v.get('nad_liniou')}") if m[1] == "svg" else None
    elif m[0] == "hlavicka": zle += vyhodnot_hlavicku(f"safari-mac {m[1]} {m[2]}", v, out)
    elif m[0] == "pozorovatel": zle += vyhodnot_pozorovatela("safari-mac", v, out)
    elif m[0] == "spolu":
        kl = m[2].strip("/").split("/")[-1]
        zle += vyhodnot_spolu(f"safari-mac {m[1]} {kl}", rozbor_spolu(f, v), out)
        if kl == "test-spolu" and m[1] == 1280: zle += vzor137.vyhodnot_kroky(f"safari-mac {m[1]} {kl}", v["kroky"], out)
    else:
        kl = m[2].strip("/").split("/")[-1]
        zle += vyhodnot_oddelenie(f"safari-mac {m[1]} {kl}", rozbor_oddelenia(f, v), out)
        if kl == "test-oddelene" and m[1] == 1280: zle += vyhodnot_kroky(f"safari-mac {m[1]} {kl}", v["kroky"], out)
if skrt: zle += vyhodnot_skrt("safari-mac (skript " + str(ver) + ")", skrt, out)
if len(por) == 2: zle += vyhodnot_logo("safari-mac logo oproti súboru (200 px)", por["txt"], por["svg"], out)
else: zle += 1
out(f"safari-mac balík 1.37.1: chýb {zle}")
srv.shutdown()
