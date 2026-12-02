"""Safari na Macu (systémový WebKit, WKWebView), balík 1.34: opravy v nadpise kurzívou – rez, --b a poloha vsuviek
   a náhrad v nadpise oproti modulu a Chromiu (1280 a 390 bodov), kroky animácie nadpisu, opravy v texte obyčajným rezom,
   obsah obyčajným rezom, vzory časovej osi z 1.32 (t24, t26 …), snímky nadpisov a skutočná tlač (rez opráv v PDF).
   python safari134.py <skúšobný web> <port> <výstup>"""
import functools, http.server, json, os, subprocess, sys, threading
import pymupdf as fitz
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D); sys.path.insert(0, os.path.join(D, "..", "balik-132"))
from vzor134 import STRANKY, JS_NADPIS, js_obsah, vzor, vyhodnot_nadpis, vyhodnot_obsah, TLAC, SNIMKY
from vzor132 import VZORY, JS_PLAN, porovnaj
from pdf134 import rez_v_pdf
ROOT, PORT, OUT = sys.argv[1], int(sys.argv[2]), os.path.abspath(sys.argv[3]); os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
out = lambda x: print(x, flush=True)
out(subprocess.run(["sw_vers"], capture_output=True, text=True).stdout.strip().replace("\n", ", "))
U = lambda s: f"http://127.0.0.1:{PORT}/sk/texty/{s}/"
TMP = "/tmp/safari134"; os.makedirs(TMP, exist_ok=True)
ulohy, mena = [], []
def pridaj(meno, url, sirka, js, snimka=None, cakat=2.0):
    mena.append(meno); ulohy.append(dict(url=url, sirka=sirka, js=js, snimka=snimka and os.path.join(TMP, snimka), cakat=cakat))
for s in STRANKY:
    pridaj(("nadpis", s, 1280), U(s), 1280, JS_NADPIS, f"safari-mac-{s}.png" if s in SNIMKY else None)
    pridaj(("nadpis", s, 390), U(s), 390, JS_NADPIS)
pridaj(("obsah", 1280), f"http://127.0.0.1:{PORT}/sk/texty/", 1280, js_obsah(), "safari-mac-obsah.png")
for s, v in VZORY: pridaj(("plan", s, v), U(s), 1280, JS_PLAN)
json.dump(ulohy, open(os.path.join(TMP, "safari-ulohy.json"), "w"))
r = subprocess.run(["swift", os.path.join(D, "..", "balik-132", "safari-davka.swift"), os.path.join(TMP, "safari-ulohy.json")], capture_output=True, text=True, timeout=2400)
vys = {}
for l in r.stdout.splitlines():
    if l.startswith("VYSLEDOK "): i, j = l[9:].split(" ", 1); vys[int(i)] = json.loads(j)
    elif l.strip(): out("  " + l[:300])
if r.returncode: out("swift: " + r.stderr[-1500:])
vz = vzor(); zle = 0
for i, m in enumerate(mena):
    if i not in vys: out(f"safari-mac {m}: bez výsledku"); zle += 1; continue
    x = vys[i]
    if m[0] == "nadpis":
        zle += vyhodnot_nadpis(f"safari-mac {m[2]}", m[1], x, out, vz if m[2] == 1280 else None)
        sn = ulohy[i]["snimka"]
        if sn and os.path.exists(sn):
            im = Image.open(sn); sc = im.width / 1280; v = x["vyrez"]
            im.crop((max(0, round(v[0] * sc)), max(0, round(v[1] * sc)), round((v[0] + v[2]) * sc), round((v[1] + v[3]) * sc))).save(os.path.join(OUT, os.path.basename(sn)))
    elif m[0] == "obsah":
        zle += vyhodnot_obsah("safari-mac 1280", x, out)
        sn = ulohy[i]["snimka"]
        if sn and os.path.exists(sn): Image.open(sn).save(os.path.join(OUT, os.path.basename(sn)))
    elif m[0] == "plan":
        nv, nw, mx, ok = porovnaj(x, m[2], f"safari-mac {m[1]}", out); zle += not ok or (mx > 0.002 and "proza" not in m[2])
out(f"safari-mac: chýb {zle}")
# skutočná tlač bez pozadí: opravy v nadpise kurzívou aj v PDF
zt = 0
for s, opravy in TLAC:
    pdf = os.path.join(OUT, f"safari-mac-tlac-{s}.pdf")
    r = subprocess.run(["swift", os.path.join(D, "..", "tlac-safari.swift"), U(s), pdf, "1", "2", "0"], capture_output=True, text=True, timeout=300)
    if os.path.exists(pdf):
        fitz.open(pdf)[0].get_pixmap(dpi=150, clip=fitz.Rect(0, 0, 595, 260)).save(pdf[:-4] + ".png"); zt += rez_v_pdf(pdf, opravy, out)
    else: out(f"safari-mac tlač {s}: zlyhala {r.stdout[-300:]} {r.stderr[-300:]}"); zt += 1
out(f"safari-mac tlač nadpisov: chýb {zt}")
srv.shutdown()
