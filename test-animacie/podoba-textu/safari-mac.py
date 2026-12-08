"""Safari na Macu (systémový WebKit, WKWebView): podoba stránky textu v štyroch oknách (safari-davka-vyska.swift) a tlač
   krátkeho a dlhého textu (../tlac-safari.swift). python safari-mac.py <skúšobný web> <port> <výstup>"""
import functools, http.server, json, os, subprocess, sys, threading
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from vzor import JS, STRANKY, OKNA, vyhodnot, kluc
ROOT, PORT, OUT = sys.argv[1], int(sys.argv[2]), os.path.abspath(sys.argv[3]); os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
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

# Tlač (A4, okraje 36 pt): krátky text na jednu stranu, pätička nesmie odísť na ďalší list.
import pymupdf
for s, strany in (("usne", 1), ("zlost", 1), ("sloboda", 1), ("meditacia", None)):
    pdf = os.path.join(OUT, f"safari-mac-tlac-{s}.pdf")
    try:
        t = subprocess.run(["swift", os.path.join(D, "..", "tlac-safari.swift"), f"http://127.0.0.1:{PORT}/sk/texty/{s}/", pdf, "1", "2.5", "0"],
                           capture_output=True, text=True, timeout=240)
    except subprocess.TimeoutExpired:
        out(f"CHYBA safari-mac tlač {s}: čas vypršal"); zle += 1; continue
    if not os.path.exists(pdf): out(f"CHYBA safari-mac tlač {s}: bez PDF {t.stdout[-300:]} {t.stderr[-300:]}"); zle += 1; continue
    doc = pymupdf.open(pdf); doc[0].get_pixmap(dpi=60).save(pdf[:-4] + ".png")
    n = len(doc); ok = (strany is None or n == strany) and "Impressum" in doc[-1].get_text()
    zle += 0 if ok else 1
    out(("OK    " if ok else "CHYBA ") + f"safari-mac tlač {s}: strán {n}" + ("" if strany is None else f" (má byť {strany})"))
out(f"safari-mac: chýb {zle}")
srv.shutdown()
