"""Safari na Macu (systémový WebKit), balík 1.30: sadzba t22 pri 300–340 bodoch (skript 1.25, rezerva 0,2 %), časová os
   animácie oproti vzorom, tvar zvýraznenia, šírka riadkov a poloha vsuviek, snímky (aj uprostred animácie) a skutočná
   tlač bez pozadí. python safari130.py <skúšobný web> <port> <výstup>"""
import functools, http.server, json, os, subprocess, sys, threading
import fitz
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vzor130 import VZORY, JS_PLAN, JS_SIRKY, JS_TVAR, JS_VSUVKY, porovnaj, vyhodnot_tvar, vyhodnot_vsuvky, vyhodnot_sirky
ROOT, PORT, OUT = sys.argv[1], int(sys.argv[2]), os.path.abspath(sys.argv[3]); os.makedirs(OUT, exist_ok=True)
D = os.path.dirname(os.path.abspath(__file__))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
out = lambda x: print(x, flush=True)
out(subprocess.run(["sw_vers"], capture_output=True, text=True).stdout.strip().replace("\n", ", "))
U = lambda s: f"http://127.0.0.1:{PORT}/sk/texty/{s}/"
JS_T22 = """() => { const a = document.querySelector('article');
  const zal = [...document.querySelectorAll('.vers')].filter(v => v.getBoundingClientRect().height > 1.9 * parseFloat(getComputedStyle(v).lineHeight)).map(v => v.textContent.slice(0, 25));
  return { sirka: innerWidth, verzia: WasgensteigVsuvka.verzia, info: WasgensteigVsuvka.sadzbaInfo(a), scrollW: document.documentElement.scrollWidth, zalomene: zal }; }"""
def pretoc(tau): return """() => { const a = document.querySelector('article[data-animacia]'); if (a.wasgSleduje) a.wasgSleduje.disconnect();
  const i = WasgensteigAnimacia.pretoc(a, %d); return i ? i.popis : null; }""" % (tau * 1000)
ulohy, mena = [], []
def pridaj(meno, url, sirka, js, snimka=None, cakat=2.0):
    mena.append(meno); ulohy.append(dict(url=url, sirka=sirka, js=js, snimka=snimka and os.path.join(OUT, snimka), cakat=cakat))
for w in (300, 310, 320, 330, 340, 390): pridaj(("t22", w), U("test-sadzba-v-priestore"), w, JS_T22, f"safari-mac-t22-{w}.png")
for s, v in VZORY: pridaj(("plan", s, v), U(s), 1280, JS_PLAN)
for w in (390, 1280):
    pridaj(("sirky", w, "a"), U("zabehnuty-system"), w, JS_SIRKY, f"safari-mac-58-{w}.png", 3.0)
    pridaj(("sirky", w, "c"), U("test-zvyraznenie-bez"), w, JS_SIRKY)
    for s in ("test-zvyraznenie-nadpis-vsuvka", "test-zvyraznenie-proza"): pridaj(("tvar", w, s), U(s), w, JS_TVAR, f"safari-mac-{s}-{w}.png", 3.0)
    pridaj(("tvar", w, "zabehnuty-system"), U("zabehnuty-system"), w, JS_TVAR)
    pridaj(("vsuvky", w, "a"), U("test-zvyraznenie-nadpis-vsuvka"), w, JS_VSUVKY)
    pridaj(("vsuvky", w, "c"), U("test-zvyraznenie-nadpis-vsuvka-bez"), w, JS_VSUVKY)
for s, tau in (("zabehnuty-system", 3.6), ("zabehnuty-system", 11.0), ("test-zvyraznenie-nadpis-vsuvka-spolu", 14.45), ("test-zvyraznenie-proza", 7.8)):
    pridaj(("snimka", s, tau), U(s), 600, pretoc(tau), f"safari-mac-anim-{s}-{tau}.png")
json.dump(ulohy, open(os.path.join(OUT, "safari-ulohy.json"), "w"))
r = subprocess.run(["swift", os.path.join(D, "safari-davka.swift"), os.path.join(OUT, "safari-ulohy.json")], capture_output=True, text=True, timeout=1500)
vys = {}
for l in r.stdout.splitlines():
    if l.startswith("VYSLEDOK "): i, j = l[9:].split(" ", 1); vys[int(i)] = json.loads(j)
    elif l.strip(): out("  " + l[:300])
if r.returncode: out("swift: " + r.stderr[-1500:])
zle, sirky, vsuvky = 0, {}, {}
for i, m in enumerate(mena):
    if i not in vys: out(f"safari-mac {m}: bez výsledku"); zle += 1; continue
    x = vys[i]
    if m[0] == "t22": out(f"safari-mac t22 {m[1]}: šírka {x['sirka']}, skript {x['verzia']}, {json.dumps(x['info'])}, scrollWidth {x['scrollW']}, zalomené {x['zalomene']}")
    elif m[0] == "plan":
        nv, nw, mx, ok = porovnaj(x, m[2], f"safari-mac {m[1]}", out); zle += not ok or (mx > 0.002 and "proza" not in m[2])
    elif m[0] == "sirky": sirky.setdefault(m[1], {})[m[2]] = x
    elif m[0] == "tvar": zle += vyhodnot_tvar(f"safari-mac {m[1]} {m[2][:30]:30}", x, out)
    elif m[0] == "vsuvky": vsuvky.setdefault(m[1], {})[m[2]] = x
    elif m[0] == "snimka": out(f"safari-mac snímka {m[1]} {m[2]} s: {x}")
for w, d in sirky.items(): vyhodnot_sirky(f"safari-mac {w}", d["a"], d["c"], out)
for w, d in vsuvky.items(): zle += vyhodnot_vsuvky(f"safari-mac {w}", d["a"], d["c"], out)
out(f"safari-mac: chýb {zle}")
# skutočná tlač bez pozadí (pozadia 0): zvýraznenie sa má vytlačiť (print-color-adjust: exact)
for s in ("zabehnuty-system", "test-zvyraznenie-nadpis-vsuvka", "test-zvyraznenie-proza"):
    pdf = os.path.join(OUT, f"safari-mac-tlac-{s}.pdf")
    r = subprocess.run(["swift", os.path.join(D, "..", "tlac-safari.swift"), U(s), pdf, "1", "2", "0"], capture_output=True, text=True, timeout=300)
    if os.path.exists(pdf):
        dok = fitz.open(pdf); dok[0].get_pixmap(dpi=150).save(os.path.join(OUT, f"safari-mac-tlac-{s}.png")); out(f"safari-mac tlač {s}: {len(dok)} strán")
    else: out(f"safari-mac tlač {s}: zlyhala {r.stdout[-300:]} {r.stderr[-300:]}")
srv.shutdown()
