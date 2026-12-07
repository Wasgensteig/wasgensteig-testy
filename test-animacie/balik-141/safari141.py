"""Safari na Macu (systémový WebKit, WKWebView, safari-davka.swift z balíka 1.32): text na stred a sadzba v priestore, balík 1.41.
   python safari141.py <skúšobný web> <port> <výstup>"""
import functools, http.server, json, os, subprocess, sys, threading
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from vzor141 import STRANKY, SIRKY, JS_STRED, vyhodnot, kluc
ROOT, PORT, OUT = sys.argv[1], int(sys.argv[2]), os.path.abspath(sys.argv[3]); os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
out = lambda x: print(x, flush=True)
out(subprocess.run(["sw_vers"], capture_output=True, text=True).stdout.strip().replace("\n", ", "))
ulohy, mena = [], []
for w in SIRKY:
    for s in STRANKY:
        sn = os.path.join(OUT, f"safari-mac-{w}-{kluc(s)}.png") if w in (1280, 390) and kluc(s).startswith("test-") else None
        mena.append((w, s)); ulohy.append(dict(url=f"http://127.0.0.1:{PORT}{s}", sirka=w, js=JS_STRED, snimka=sn, cakat=3.0))
json.dump(ulohy, open("/tmp/safari141-ulohy.json", "w"))
r = subprocess.run(["swift", os.path.join(D, "..", "balik-132", "safari-davka.swift"), "/tmp/safari141-ulohy.json"], capture_output=True, text=True, timeout=2400)
vys = {}
for l in r.stdout.splitlines():
    if l.startswith("VYSLEDOK "): i, j = l[9:].split(" ", 1); vys[int(i)] = json.loads(j)
    elif l.strip(): out("  " + l[:300])
if r.returncode: out("swift: " + r.stderr[-1500:])
zle = 0
for i, (w, s) in enumerate(mena):
    if i not in vys: out(f"safari-mac {w} {s}: bez výsledku"); zle += 1; continue
    zle += vyhodnot(f"safari-mac {w}", s, vys[i], out)
out(f"safari-mac balík 1.41: chýb {zle}")
srv.shutdown()
