"""Safari na Macu (systémový WebKit, WKWebView), balík 1.40 (z safari139.py): logo v dvoch riadkoch oproti súboru Grafiky, hlavička podľa
   tabuľky pri 1280, 800, 390 a 360 bodoch (aj posun obsahu oproti 1.38), „Obsah“ vo výške stredu loga, vstupná stránka,
   animácia škrtov loga, snímky.
   python safari140.py <skúšobný web> <port> <výstup> [web 1.39]"""
import functools, http.server, json, os, subprocess, sys, threading
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from vzor140 import (STRANKY, VELKOSTI, CASY, JS_POROVNANIE, JS_HLAVICKA, JS_STARY, JS_VSTUP, js_animacia, rozbor, vyhodnot_logo,
                     vyhodnot_hlavicku, vyhodnot_vstup, rozbor_animacie, vyhodnot_animaciu)
ROOT, PORT, OUT = sys.argv[1], int(sys.argv[2]), os.path.abspath(sys.argv[3]); os.makedirs(OUT, exist_ok=True)
STARY = sys.argv[4] if len(sys.argv) > 4 else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def server(root, port):
    s = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Q, directory=root)); threading.Thread(target=s.serve_forever, daemon=True).start(); return s
srv = server(ROOT, PORT); srv2 = server(STARY, PORT + 100) if STARY else None
out = lambda x: print(x, flush=True)
out(subprocess.run(["sw_vers"], capture_output=True, text=True).stdout.strip().replace("\n", ", "))
ulohy, mena = [], []
def uloha(meno, url, sirka, js, snimka=None, cakat=2.0):
    mena.append(meno); ulohy.append(dict(url=url, sirka=sirka, js=js, snimka=snimka, cakat=cakat))
for f in VELKOSTI:
    for skry in ("txt", "svg"):
        uloha(("porovnanie", f, skry), f"http://127.0.0.1:{PORT}/porovnanie-loga/?f={f}&skry={skry}", 1280, JS_POROVNANIE,
              os.path.join(OUT, f"safari-mac-porovnanie-{f}-{'subor' if skry == 'txt' else 'text'}.png"))
for w in (() if os.environ.get("LEN_POROVNANIE") else (1280, 800, 390, 360)):
    for s in STRANKY:
        if STARY: uloha(("stary", w, s), f"http://127.0.0.1:{PORT + 100}{s}", w, JS_STARY)
        uloha(("hlavicka", w, s), f"http://127.0.0.1:{PORT}{s}", w, JS_HLAVICKA, os.path.join(OUT, f"safari-mac-{w}-{s.strip('/').replace('/', '-')}.png"))
    uloha(("vstup", w), f"http://127.0.0.1:{PORT}/vstup/", w, JS_VSTUP, os.path.join(OUT, f"safari-mac-{w}-vstup.png"))
for w in (() if os.environ.get("LEN_POROVNANIE") else (1280, 390)):
    for tau in CASY:
        uloha(("animacia", w, tau), f"http://127.0.0.1:{PORT}/sk/", w, js_animacia(tau), os.path.join(OUT, f"safari-mac-{w}-animacia-{tau}.png"))
json.dump(ulohy, open("/tmp/safari140-ulohy.json", "w"))
r = subprocess.run(["swift", os.path.join(D, "..", "balik-132", "safari-davka.swift"), "/tmp/safari140-ulohy.json"], capture_output=True, text=True, timeout=2400)
vys = {}
for l in r.stdout.splitlines():
    if l.startswith("VYSLEDOK "): i, j = l[9:].split(" ", 1); vys[int(i)] = json.loads(j)
    elif l.strip(): out("  " + l[:300])
if r.returncode: out("swift: " + r.stderr[-1500:])
zle = 0; por, stare, anim = {}, {}, {}
for i, m in enumerate(mena):
    if i not in vys: out(f"safari-mac {m}: bez výsledku"); zle += 1; continue
    if m[0] == "porovnanie": por.setdefault(m[1], {})[m[2]] = rozbor(ulohy[i]["snimka"], vys[i])
    elif m[0] == "stary": stare[(m[1], m[2])] = vys[i]
    elif m[0] == "hlavicka":
        zle += vyhodnot_hlavicku(f"safari-mac {m[1]} {m[2]}", vys[i], out, stare.get((m[1], m[2])))
    elif m[0] == "vstup": zle += vyhodnot_vstup(f"safari-mac {m[1]}", vys[i], out)
    else: anim.setdefault(m[1], []).append((vys[i], rozbor_animacie(ulohy[i]["snimka"], vys[i])))
for f, v in por.items():
    if len(v) == 2: zle += vyhodnot_logo("safari-mac logo oproti súboru", v["txt"], v["svg"], out)
    else: zle += 1
for w, sn in anim.items(): zle += vyhodnot_animaciu(f"safari-mac {w} animácia škrtov loga", sn, out)
out(f"safari-mac balík 1.40: chýb {zle}")
srv.shutdown()
if srv2: srv2.shutdown()
