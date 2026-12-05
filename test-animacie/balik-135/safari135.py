"""Safari na Macu (systémový WebKit, WKWebView), balík 1.35: logo oproti súboru Grafiky (200 px), hlavička
   pri 1280 a 390 bodoch (veľkosť, účiarie s menu, úvod na stred, časová os animácie loga), snímky.
   python safari135.py <skúšobný web> <port> <výstup>"""
import functools, http.server, json, os, subprocess, sys, threading
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from vzor135 import STRANKY, VARIANTY, JS_POROVNANIE, JS_HLAVICKA, rozbor, vyhodnot_logo, vyhodnot_hlavicku
ROOT, PORT, OUT = sys.argv[1], int(sys.argv[2]), os.path.abspath(sys.argv[3]); os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
out = lambda x: print(x, flush=True)
out(subprocess.run(["sw_vers"], capture_output=True, text=True).stdout.strip().replace("\n", ", "))
ulohy, mena = [], []
for par, nazov in VARIANTY:
    for skry in ("txt", "svg"):
        mena.append(("porovnanie", skry, par, nazov)); ulohy.append(dict(url=f"http://127.0.0.1:{PORT}/porovnanie-loga/?f=200&skry={skry}{par}", sirka=1280, js=JS_POROVNANIE, snimka=os.path.join(OUT, f"safari-mac-porovnanie-{'subor' if skry == 'txt' else 'text'}{par.replace('&', '-').replace('=', '')}.png"), cakat=2.0))
for w in (1280, 390):
    for s in STRANKY:
        mena.append(("hlavicka", w, s)); ulohy.append(dict(url=f"http://127.0.0.1:{PORT}{s}", sirka=w, js=JS_HLAVICKA, snimka=os.path.join(OUT, f"safari-mac-{w}-{s.strip('/').replace('/', '-')}.png"), cakat=2.0))
json.dump(ulohy, open("/tmp/safari135-ulohy.json", "w"))
r = subprocess.run(["swift", os.path.join(D, "..", "balik-132", "safari-davka.swift"), "/tmp/safari135-ulohy.json"], capture_output=True, text=True, timeout=1200)
vys = {}
for l in r.stdout.splitlines():
    if l.startswith("VYSLEDOK "): i, j = l[9:].split(" ", 1); vys[int(i)] = json.loads(j)
    elif l.strip(): out("  " + l[:300])
if r.returncode: out("swift: " + r.stderr[-1500:])
zle = 0; por = {}
for i, m in enumerate(mena):
    if i not in vys: out(f"safari-mac {m}: bez výsledku"); zle += 1; continue
    if m[0] == "porovnanie": por.setdefault((m[2], m[3]), {})[m[1]] = rozbor(ulohy[i]["snimka"], vys[i])
    else: zle += vyhodnot_hlavicku(f"safari-mac {m[1]} {m[2]}", vys[i], out)
for (par, nazov), v in por.items():
    if len(v) == 2:
        z = vyhodnot_logo(f"safari-mac {nazov} oproti súboru (200 px)", v["txt"], v["svg"], out)
        if not par: zle += z
    elif not par: zle += 1
out(f"safari-mac logo a hlavička: chýb {zle}")
srv.shutdown()
