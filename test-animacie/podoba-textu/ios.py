"""iOS Simulator, iPhone a iPad: podoba stránky textu
   A) v skutočnom Safari (simctl openurl, s lištami prehliadača): stránka pošle meranie skúšobnému serveru, snímka obrazovky
      hore a po posunutí na koniec (pätička pod stranou),
   B) vo WKWebView cez celú obrazovku (ako aplikácia pridaná na plochu; aplikácia z balíka 1.32) aj s tlačou do PDF.
   Pätička je v kópii webu sýtozelená (/__zelena.css): na snímke prvej obrazovky stránky textu nesmie byť nič zelené
   (Grafika 9. 12. 2026: na telefóne pätička o 7 rem nižšie). Zmenšená lišta Safari: cez idb (dotyk), ak je nainštalované.
   python ios.py <skúšobný web> <port> <výstup>"""
import functools, http.server, json, os, shutil, subprocess, sys, tempfile, threading, time
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from vzor import JS, STRANKY_IOS, TLAC, VARIANTY, vyhodnot, vyhodnot_tlac, pridaj_varianty, kluc
import numpy as np
from PIL import Image
A132 = os.path.join(D, "..", "balik-132", "ios")
ROOT, PORT, OUT = sys.argv[1], int(sys.argv[2]), os.path.abspath(sys.argv[3]); os.makedirs(OUT, exist_ok=True)
out = lambda x: print(x, flush=True)

# Kópia skúšobného webu so skriptom, ktorý pošle meranie (len v tejto dočasnej kópii; bez sw.js, aby nič nebolo z vyrovnávacej pamäte).
W = os.path.join(tempfile.mkdtemp(), "web"); shutil.copytree(ROOT, W); pridaj_varianty(W)
if os.path.exists(f"{W}/sw.js"): os.remove(f"{W}/sw.js")
open(f"{W}/__meranie.js", "w").write("""(function () {
  var meraj = %s;
  function posli(krok) {
    var d; try { d = meraj(); } catch (e) { d = {chyba: String(e)}; }
    d.krok = krok; d.url = location.pathname; d.ua = navigator.userAgent;
    d.vv = window.visualViewport ? [Math.round(visualViewport.width), Math.round(visualViewport.height)] : null;
    var p = document.querySelector('.paticka').getBoundingClientRect(); d.patickaVOkne = [Math.round(p.top), Math.round(p.bottom), innerHeight];
    return fetch('/__meranie', {method: 'POST', body: JSON.stringify(d), cache: 'no-store'});
  }
  // pokyny servera: cakaj, posun (na koniec stránky a meranie „dole“), meraj:<krok>, chod:<adresa>
  function cakaj() {
    return fetch('/__krok?' + Date.now(), {cache: 'no-store'}).then(function (r) { return r.text(); }).then(function (t) {
      if (t.indexOf('chod:') === 0) { location.href = t.slice(5); return new Promise(function () {}); }
      if (t.indexOf('meraj:') === 0) return posli(t.slice(6)).then(cakaj);
      if (t !== 'posun') return new Promise(function (r) { setTimeout(r, 300); }).then(cakaj);
    });
  }
  function start() {
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
      setTimeout(function () {
        posli('hore').then(cakaj).then(function () {
          window.scrollTo(0, document.documentElement.scrollHeight);
          setTimeout(function () { posli('dole'); }, 1500);
        });
      }, 2500);
    });
  }
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();
""" % JS)
open(f"{W}/__zelena.css", "w").write(".paticka, .paticka * { color: #00ff00 !important; border-color: #00ff00 !important; }\n")
for s in STRANKY_IOS:
    f = f"{W}{s}index.html"; h = open(f, encoding="utf-8").read()
    h = h.replace("</head>", '<link rel="stylesheet" href="/__zelena.css"></head>')
    open(f, "w", encoding="utf-8").write(h.replace("</body>", '<script src="/__meranie.js"></script></body>'))

stav = {"merania": {}, "posun": False, "prikaz": None}
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header("Cache-Control", "no-store"); super().end_headers()
    def do_POST(self):
        n = int(self.headers.get("Content-Length", 0)); d = json.loads(self.rfile.read(n) or b"{}")
        stav["merania"][d.get("krok", "?")] = d
        self.send_response(204); self.end_headers()
    def do_GET(self):
        if self.path.startswith("/__krok"):
            if stav["prikaz"]: b = stav["prikaz"].encode(); stav["prikaz"] = None
            else: b = b"posun" if stav["posun"] else b"cakaj"
            self.send_response(200); self.send_header("Content-Type", "text/plain"); self.send_header("Content-Length", str(len(b)))
            self.end_headers(); self.wfile.write(b); return
        return super().do_GET()
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=W)); threading.Thread(target=srv.serve_forever, daemon=True).start()

def sh(*a, timeout=900, check=True):
    r = subprocess.run(a, capture_output=True, text=True, timeout=timeout)
    if check and r.returncode: out(f"CHYBA {a} {r.stdout[-1500:]} {r.stderr[-1500:]}"); raise SystemExit(1)
    return r.stdout
def snimka(U, cesta):
    """Snímka obrazovky (zmenšená na tretinu); vráti zelené (pätička) v plnom rozlíšení: (počet bodov, najvyšší riadok, výška)."""
    sh("xcrun", "simctl", "io", U, "screenshot", "--type=png", cesta, check=False)
    if not os.path.exists(cesta): return None
    im = Image.open(cesta).convert("RGB")
    a = np.asarray(im).astype(int); m = (a[:, :, 1] - np.maximum(a[:, :, 0], a[:, :, 2])) > 40
    ys = np.nonzero(m.any(axis=1))[0]
    zel = (int(m.sum()), int(ys.min()) if len(ys) else None, im.height, im.width)
    im.thumbnail((im.width // 3, im.height // 3)); im.save(cesta, optimize=True)
    return zel
def cakaj(krok, limit):
    t0 = time.time()
    while time.time() - t0 < limit:
        if krok in stav["merania"]: return stav["merania"][krok]
        time.sleep(0.25)
    return None

# Aplikácia WKWebView z balíka 1.32 (časť B)
APP = "/tmp/PodobaIOS.app"; os.makedirs(APP, exist_ok=True)
sdk = sh("xcrun", "--sdk", "iphonesimulator", "--show-sdk-path").strip()
sh("xcrun", "-sdk", "iphonesimulator", "swiftc", "-parse-as-library", "-target", "arm64-apple-ios17.0-simulator", "-sdk", sdk, f"{A132}/App.swift", "-o", f"{APP}/Tlac")
sh("cp", f"{A132}/Info.plist", f"{APP}/Info.plist"); sh("codesign", "-s", "-", "--force", APP)
BID = "sk.wasgensteig.balik"

dev = json.loads(sh("xcrun", "simctl", "list", "devices", "available", "-j"))["devices"]
vsetky = [(rt, d) for rt, ds in dev.items() if "iOS" in rt for d in ds]
najnov = max(rt for rt, d in vsetky)
def vyber(predpona, pref):
    zoz = [d for rt, d in vsetky if rt == najnov and d["name"].startswith(predpona)]
    for p in pref:
        for d in zoz:
            if d["name"] == p: return d
    for p in pref:
        for d in zoz:
            if p in d["name"]: return d
    return zoz[0] if zoz else None
zariadenia = [x for x in (vyber("iPhone", ["iPhone 17", "iPhone 16", "iPhone 16e", "iPhone 17 Pro"]),
                          vyber("iPad", ["iPad Air 11-inch (M3)", "iPad Air", "iPad (A16)", "iPad mini", "iPad Pro"])) if x]
# ďalšie telefóny len v Safari a len s krátkymi textami (pätička pod lištou: iný displej, iná lišta)
dalsie = []
for pref in (["iPhone 17 Pro Max", "iPhone 16 Pro Max"], ["iPhone 16e", "iPhone SE (3rd generation)"]):
    x = vyber("iPhone", pref)
    if x and x not in zariadenia and x not in dalsie and any(p in x["name"] for p in pref): dalsie.append(x)
zariadenia += dalsie
def pod_listou(meno, s, hore, dole, zel_hore, zel_dole, stav_listy="plná lišta"):
    """Na prvej obrazovke stránky textu nesmie byť z pätičky nič vidieť (ani pod plávajúcou lištou Safari).
    Zo snímky po posunutí: kde je spodok displeja v súradniciach stránky a koľko miesta má pätička v rezerve."""
    if not s.startswith("/sk/texty/") or not zel_hore: return 0
    pocet, _, h, w = zel_hore
    info = ""
    if dole and zel_dole and zel_dole[1] is not None:
        mierka = w / hore["sirkaOkna"]
        posun = zel_dole[1] / mierka - dole["patickaVOkne"][0]        # začiatok okna stránky na displeji (body)
        spodok = h / mierka - posun                                   # spodok displeja v súradniciach okna stránky
        info = (f"spodok displeja {spodok:.0f} (svh {hore['svh']}), pätička od {hore['paticka']['t']:.0f} → rezerva "
                f"{hore['paticka']['t'] - spodok:.0f} px; potrebný odstup pätičky od strany aspoň {spodok - hore['main']['b']:.0f} px")
    elif dole and zel_dole: info = "po posunutí zelené nevidno (meranie polohy nejde)"
    zle = pocet > 0
    out(("CHYBA " if zle else "OK    ") + f"ios-safari {meno} {s} {stav_listy}: z pätičky na prvej obrazovke {pocet} zelených bodov; {info}")
    return 1 if zle else 0

zle = 0
for d in zariadenia:
    U, meno = d["udid"], d["name"].replace(" ", "_").replace("(", "").replace(")", "")
    out(f"ZARIADENIE {najnov} {d['name']}")
    sh("xcrun", "simctl", "boot", U, check=False); sh("xcrun", "simctl", "bootstatus", U, "-b", timeout=900)
    len_safari = d in dalsie
    # A) skutočné Safari; prvé otvorenie s dlhším čakaním (Safari sa spúšťa prvý raz)
    for i, s in enumerate(["/sk/texty/usne/", "/sk/texty/sloboda/"] if len_safari else STRANKY_IOS):
        stav["merania"].clear(); stav["posun"] = False
        sh("xcrun", "simctl", "openurl", U, f"http://127.0.0.1:{PORT}{s}", check=False)
        hore = cakaj("hore", 120 if i == 0 else 45)
        if hore is None:   # Safari po prvom spustení niekedy ukáže len prázdnu kartu (9. 12. 2026, iPad): ešte raz
            sh("xcrun", "simctl", "openurl", U, f"http://127.0.0.1:{PORT}{s}", check=False); hore = cakaj("hore", 60)
        if hore is None:
            snimka(U, f"{OUT}/ios-safari-{meno}-{kluc(s)}-bez-merania.png"); out(f"CHYBA ios-safari {meno} {s}: bez merania"); zle += 1; continue
        time.sleep(0.8); zel_hore = snimka(U, f"{OUT}/ios-safari-{meno}-{kluc(s)}-hore.png")
        stav["posun"] = True
        dole = cakaj("dole", 30)
        time.sleep(0.8); zel_dole = snimka(U, f"{OUT}/ios-safari-{meno}-{kluc(s)}-dole.png")
        if i == 0: out(f"  {meno} Safari: {hore.get('ua')}")
        out(f"  {meno} {s}: okno {hore['okno']} × {hore['sirkaOkna']}, svh {hore['svh']}, lvh {hore['lvh']}, dvh {hore['dvh']}, visualViewport {hore.get('vv')}"
            + (f"; po posunutí pätička {dole['patickaVOkne']} (hore, dole, výška okna), okno {dole['okno']}" if dole else "; bez merania po posunutí"))
        zle += vyhodnot(f"ios-safari {meno}", s, hore, out)
        if dole is None or dole["patickaVOkne"][1] > dole["patickaVOkne"][2] + 1:
            out(f"CHYBA ios-safari {meno} {s}: pätička po posunutí nie je celá v okne {dole and dole['patickaVOkne']}"); zle += 1
        zle += pod_listou(meno, s, hore, dole, zel_hore, zel_dole)
    # Zmenšená lišta (len iPhone, ak je idb): dlhý text, potiahnutie prstom nahor (lišta sa zmenší), potom šípkou
    # na krátky text – prvá obrazovka nového textu so zmenšenou lištou, ak ju Safari pri prechode nechá.
    if len_safari:
        sh("xcrun", "simctl", "shutdown", U, check=False); continue
    if d["name"].startswith("iPhone") and shutil.which("idb"):
        try:
            r = subprocess.run(["idb", "connect", U], capture_output=True, text=True, timeout=180); out(f"  idb connect: {r.returncode} {r.stdout.strip()[-200:]} {r.stderr.strip()[-200:]}")
            stav["merania"].clear(); stav["posun"] = False; stav["prikaz"] = None
            sh("xcrun", "simctl", "openurl", U, f"http://127.0.0.1:{PORT}/sk/texty/meditacia/", check=False)
            if cakaj("hore", 60):
                for _ in range(2):
                    r = subprocess.run(["idb", "ui", "swipe", "--udid", U, "--duration", "0.3", "200", "620", "200", "420"], capture_output=True, text=True, timeout=60)
                    if r.returncode: out(f"  idb swipe: {r.returncode} {r.stderr.strip()[-300:]}")
                    time.sleep(1.2)
                stav["prikaz"] = "meraj:kompakt"; k = cakaj("kompakt", 20)
                snimka(U, f"{OUT}/ios-safari-{meno}-kompakt-meditacia.png")
                out(f"  {meno} zmenšená lišta (Meditácia po potiahnutí): okno {k and k['okno']}, posunuté o {k and k['scrollY']}, lvh {k and k['lvh']}")
                stav["merania"].clear(); stav["prikaz"] = "chod:/sk/texty/usne/"
                h2 = cakaj("hore", 45)
                if h2:
                    time.sleep(0.8); z2 = snimka(U, f"{OUT}/ios-safari-{meno}-kompakt-usne-hore.png")
                    out(f"  {meno} Ušné po prechode: okno {h2['okno']} (svh {h2['svh']}, lvh {h2['lvh']}) – {'zmenšená' if h2['okno'] > h2['svh'] + 1 else 'plná'} lišta")
                    stav["posun"] = True; d2 = cakaj("dole", 30); time.sleep(0.8)
                    z2d = snimka(U, f"{OUT}/ios-safari-{meno}-kompakt-usne-dole.png")
                    zle += pod_listou(meno, "/sk/texty/usne/", h2, d2, z2, z2d, "po prechode zo zmenšenej lišty")
            else: out("  zmenšená lišta: Meditácia sa nenačítala")
        except Exception as e:
            out(f"  zmenšená lišta: idb nejde ({e})")
    elif d["name"].startswith("iPhone"): out("  zmenšená lišta: idb nie je nainštalované, preskočené")
    sh("xcrun", "simctl", "terminate", U, "com.apple.mobilesafari", check=False)
    # B) WKWebView cez celú obrazovku a tlač (skript merania v stránke tu len čaká, stránku neposúva)
    stav["posun"] = False
    sh("xcrun", "simctl", "install", U, APP)
    def spust(cesta):
        args = ["xcrun", "simctl", "launch", "--console-pty", "--terminate-running-process", U, BID, f"http://127.0.0.1:{PORT}{cesta}", JS,
                "window.scrollTo(0, 0); 'ok'", "window.scrollTo(0, document.documentElement.scrollHeight); 'ok'"]
        p = subprocess.Popen(args, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        t0 = time.time(); meranie = None; strany = None
        for riadok in p.stdout:
            riadok = riadok.strip()
            if riadok.startswith("MERANIE "): meranie = json.loads(riadok[8:])
            elif riadok.startswith("TLAC_HOTOVO"): strany = int(riadok.split("strany=")[1].split()[0])
            elif riadok and not riadok.startswith(("OBRAZOVKA", "NACITAVAM")): out(f"  {meno} {cesta}: {riadok[:300]}")
            if riadok.startswith("TLAC_HOTOVO") or time.time() - t0 > 200: break
        try: p.wait(timeout=20)
        except subprocess.TimeoutExpired: p.kill()
        return meranie, strany, sh("xcrun", "simctl", "get_app_container", U, BID, "data").strip()
    tlacene = {f"/sk/texty/{t}/": (t, nazov, cislo, kratky) for t, nazov, cislo, kratky in TLAC}
    def tlac_app(cesta, kont_pdf_meno, t, nazov, cislo, kratky, v):
        _, strany, kont = spust(cesta)
        f = f"{kont}/Documents/tlac.pdf"
        if strany is None or not os.path.exists(f): out(f"CHYBA ios-app {meno} tlač {t} {v or ''}: bez PDF"); return 1
        ciel = f"{OUT}/ios-tlac-{meno}-{v or 'po'}-{t}.pdf"; shutil.copy(f, ciel)
        return vyhodnot_tlac(f"ios-app {meno}", t, nazov, cislo, kratky, ciel, out, v)
    for s in STRANKY_IOS:
        meranie, strany, kont = spust(s)
        for n in (1, 2):
            f = f"{kont}/Documents/obrazovka{n}.png"
            if os.path.exists(f) and s.startswith("/sk/texty/"):
                ciel = f"{OUT}/ios-app-{meno}-{kluc(s)}-{'hore' if n == 1 else 'dole'}.png"; shutil.copy(f, ciel)
                im = Image.open(ciel); im.thumbnail((im.width // 2, im.height // 2)); im.save(ciel, optimize=True)
        if meranie is None: out(f"CHYBA ios-app {meno} {s}: bez merania"); zle += 1; continue
        zle += vyhodnot(f"ios-app {meno}", s, meranie, out)
        if s in tlacene:   # tlač (UIPrintPageRenderer, A4) po zmene, so štýlom pred 8. 12. a s variantmi tlače (Ušné, Meditácia)
            t, nazov, cislo, kratky = tlacene[s]
            f = f"{kont}/Documents/tlac.pdf"
            if strany is None or not os.path.exists(f): out(f"CHYBA ios-app {meno} tlač {t}: bez PDF"); zle += 1
            else:
                ciel = f"{OUT}/ios-tlac-{meno}-po-{t}.pdf"; shutil.copy(f, ciel)
                zle += vyhodnot_tlac(f"ios-app {meno}", t, nazov, cislo, kratky, ciel, out)
            if t in ("usne", "meditacia"):
                for v in VARIANTY: zle += tlac_app(f"/__{v}{s}", None, t, nazov, cislo, kratky, v)
    sh("xcrun", "simctl", "shutdown", U, check=False)
out(f"ios: chýb {zle}")
srv.shutdown()
