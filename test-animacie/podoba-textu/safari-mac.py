"""Safari na Macu (systémový WebKit, WKWebView): podoba stránky textu v štyroch oknách (safari-davka-vyska.swift) a tlač
   krátkeho a dlhého textu (../tlac-safari.swift). python safari-mac.py <skúšobný web> <port> <výstup>"""
import functools, http.server, json, os, shutil, subprocess, sys, tempfile, threading
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from vzor import JS, STRANKY, OKNA, TLAC, VARIANTY, vyhodnot, vyhodnot_tlac, pridaj_varianty, kluc, suhrn_tlace
ROOT, PORT, OUT = sys.argv[1], int(sys.argv[2]), os.path.abspath(sys.argv[3]); os.makedirs(OUT, exist_ok=True)
W = os.path.join(tempfile.mkdtemp(), "web"); shutil.copytree(ROOT, W); pridaj_varianty(W, vsetky=True)
DOCASNE = tempfile.mkdtemp()   # PDF ďalších textov (len do súhrnu, nie do výsledkov)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=W)); threading.Thread(target=srv.serve_forever, daemon=True).start()
out = lambda x: print(x, flush=True)
out(subprocess.run(["sw_vers"], capture_output=True, text=True).stdout.strip().replace("\n", ", "))
SNIMKY = ("/sk/texty/usne/", "/sk/texty/sloboda/", "/sk/texty/meditacia/", "/sk/")
ulohy, mena = [], []
for w, h in OKNA:
    for s in STRANKY:
        sn = os.path.join(OUT, f"safari-mac-{w}x{h}-{kluc(s)}.png") if s in SNIMKY and (w, h) in ((390, 844), (1280, 800)) else None
        mena.append((f"{w}x{h}", s)); ulohy.append(dict(url=f"http://127.0.0.1:{PORT}{s}", sirka=w, vyska=h, js=JS, snimka=sn, cakat=2.5))
json.dump(ulohy, open("/tmp/podoba-safari-ulohy.json", "w"))
r = subprocess.run(["swift", os.path.join(D, "safari-davka-vyska.swift"), "/tmp/podoba-safari-ulohy.json"], capture_output=True, text=True, timeout=2400)
vys = {}
for l in r.stdout.splitlines():
    if l.startswith("VYSLEDOK "): i, j = l[9:].split(" ", 1); vys[int(i)] = json.loads(j)
    elif l.strip(): out("  " + l[:300])
if r.returncode: out("swift: " + r.stderr[-1500:])
zle = 0
for i, (okno, s) in enumerate(mena):
    if i not in vys: out(f"CHYBA safari-mac {okno} {s}: bez výsledku"); zle += 1; continue
    zle += vyhodnot(f"safari-mac {okno}", s, vys[i], out)

# Tlač (A4, okraje 36 pt) po zmene a so štýlom pred zmenou; všetky texty (9. 12. 2026), preto skript tlače preložený raz.
PROGRAM = os.path.join(tempfile.mkdtemp(), "tlac-safari")
_k = subprocess.run(["swiftc", "-O", "-o", PROGRAM, os.path.join(D, "..", "tlac-safari.swift")], capture_output=True, text=True)
SPUSTIT = [PROGRAM] if _k.returncode == 0 else ["swift", os.path.join(D, "..", "tlac-safari.swift")]
if _k.returncode: out("swiftc: " + _k.stderr[-500:])
def tlac(cesta, pdf):
    try:
        t = subprocess.run(SPUSTIT + [f"http://127.0.0.1:{PORT}{cesta}", pdf, "1", "2.5", "0"],
                           capture_output=True, text=True, timeout=240)
    except subprocess.TimeoutExpired:
        return "čas vypršal"
    return None if os.path.exists(pdf) else f"bez PDF {t.stdout[-300:]} {t.stderr[-300:]}"
for t, nazov, cislo, kratky in TLAC:
    for v in [None] + list(VARIANTY):
        pdf = os.path.join(OUT if kratky is not None else DOCASNE, f"safari-mac-tlac-{v or 'po'}-{t}.pdf")
        chyba = tlac(f"/sk/texty/{t}/" if v is None else f"/__{v}/sk/texty/{t}/", pdf)
        if chyba: out(f"CHYBA safari-mac tlač {t} {v or ''}: {chyba}"); zle += 1; continue
        zle += vyhodnot_tlac("safari-mac", t, nazov, cislo, kratky, pdf, out, v)
zle += suhrn_tlace("safari-mac", out)
out(f"safari-mac: chýb {zle}")
srv.shutdown()
