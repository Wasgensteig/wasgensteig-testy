"""iOS Simulator, iPhone a iPad: podoba stránky textu
   A) v skutočnom Safari (simctl openurl, s lištami prehliadača): stránka pošle meranie skúšobnému serveru, snímka obrazovky
      hore a po posunutí na koniec (pätička pod stranou),
   B) vo WKWebView cez celú obrazovku (ako aplikácia pridaná na plochu; aplikácia z balíka 1.32) aj s tlačou do PDF.
   python ios.py <skúšobný web> <port> <výstup>"""
import functools, http.server, json, os, shutil, subprocess, sys, tempfile, threading, time
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from vzor import JS, STRANKY_IOS, TLAC, vyhodnot, pridaj_pred, kluc
from PIL import Image
A132 = os.path.join(D, "..", "balik-132", "ios")
ROOT, PORT, OUT = sys.argv[1], int(sys.argv[2]), os.path.abspath(sys.argv[3]); os.makedirs(OUT, exist_ok=True)
out = lambda x: print(x, flush=True)

# Kópia skúšobného webu so skriptom, ktorý pošle meranie (len v tejto dočasnej kópii; bez sw.js, aby nič nebolo z vyrovnávacej pamäte).
W = os.path.join(tempfile.mkdtemp(), "web"); shutil.copytree(ROOT, W); pridaj_pred(W)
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
  function cakaj() {
    return fetch('/__krok?' + Date.now(), {cache: 'no-store'}).then(function (r) { return r.text(); }).then(function (t) {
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
for s in STRANKY_IOS:
    f = f"{W}{s}index.html"; h = open(f, encoding="utf-8").read()
    open(f, "w", encoding="utf-8").write(h.replace("</body>", '<script src="/__meranie.js"></script></body>'))

stav = {"merania": {}, "posun": False}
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
            b = b"posun" if stav["posun"] else b"cakaj"
            self.send_response(200); self.send_header("Content-Type", "text/plain"); self.send_header("Content-Length", str(len(b)))
            self.end_headers(); self.wfile.write(b); return
        return super().do_GET()
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=W)); threading.Thread(target=srv.serve_forever, daemon=True).start()

def sh(*a, timeout=900, check=True):
    r = subprocess.run(a, capture_output=True, text=True, timeout=timeout)
    if check and r.returncode: out(f"CHYBA {a} {r.stdout[-1500:]} {r.stderr[-1500:]}"); raise SystemExit(1)
    return r.stdout
def snimka(U, cesta):
    sh("xcrun", "simctl", "io", U, "screenshot", "--type=png", cesta, check=False)
    if os.path.exists(cesta):
        im = Image.open(cesta); im.thumbnail((im.width // 3, im.height // 3)); im.save(cesta, optimize=True)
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
zle = 0
for d in zariadenia:
    U, meno = d["udid"], d["name"].replace(" ", "_").replace("(", "").replace(")", "")
    out(f"ZARIADENIE {najnov} {d['name']}")
    sh("xcrun", "simctl", "boot", U, check=False); sh("xcrun", "simctl", "bootstatus", U, "-b", timeout=900)
    # A) skutočné Safari; prvé otvorenie s dlhším čakaním (Safari sa spúšťa prvý raz)
    for i, s in enumerate(STRANKY_IOS):
        stav["merania"].clear(); stav["posun"] = False
        sh("xcrun", "simctl", "openurl", U, f"http://127.0.0.1:{PORT}{s}", check=False)
        hore = cakaj("hore", 120 if i == 0 else 45)
        if hore is None:   # Safari po prvom spustení niekedy ukáže len prázdnu kartu (9. 12. 2026, iPad): ešte raz
            sh("xcrun", "simctl", "openurl", U, f"http://127.0.0.1:{PORT}{s}", check=False); hore = cakaj("hore", 60)
        if hore is None:
            snimka(U, f"{OUT}/ios-safari-{meno}-{kluc(s)}-bez-merania.png"); out(f"CHYBA ios-safari {meno} {s}: bez merania"); zle += 1; continue
        time.sleep(0.8); snimka(U, f"{OUT}/ios-safari-{meno}-{kluc(s)}-hore.png")
        stav["posun"] = True
        dole = cakaj("dole", 30)
        time.sleep(0.8); snimka(U, f"{OUT}/ios-safari-{meno}-{kluc(s)}-dole.png")
        if i == 0: out(f"  {meno} Safari: {hore.get('ua')}")
        out(f"  {meno} {s}: okno {hore['okno']} × {hore['sirkaOkna']}, svh {hore['svh']}, lvh {hore['lvh']}, dvh {hore['dvh']}, visualViewport {hore.get('vv')}"
            + (f"; po posunutí pätička {dole['patickaVOkne']} (hore, dole, výška okna), okno {dole['okno']}" if dole else "; bez merania po posunutí"))
        zle += vyhodnot(f"ios-safari {meno}", s, hore, out)
        if dole is None or dole["patickaVOkne"][1] > dole["patickaVOkne"][2] + 1:
            out(f"CHYBA ios-safari {meno} {s}: pätička po posunutí nie je celá v okne {dole and dole['patickaVOkne']}"); zle += 1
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
    tlacene = {f"/sk/texty/{t}/": t for t, _ in TLAC}
    for s in STRANKY_IOS:
        meranie, strany, kont = spust(s)
        for n in (1, 2):
            f = f"{kont}/Documents/obrazovka{n}.png"
            if os.path.exists(f) and s.startswith("/sk/texty/"):
                ciel = f"{OUT}/ios-app-{meno}-{kluc(s)}-{'hore' if n == 1 else 'dole'}.png"; shutil.copy(f, ciel)
                im = Image.open(ciel); im.thumbnail((im.width // 2, im.height // 2)); im.save(ciel, optimize=True)
        if meranie is None: out(f"CHYBA ios-app {meno} {s}: bez merania"); zle += 1; continue
        zle += vyhodnot(f"ios-app {meno}", s, meranie, out)
        if s in tlacene:   # tlač (UIPrintPageRenderer, A4) po zmene a so štýlom pred zmenou: rovnaký počet listov
            _, pred, _ = spust(f"/__pred{s}")
            ok = strany is not None and strany == pred
            zle += 0 if ok else 1
            out(("OK    " if ok else "CHYBA ") + f"ios-app {meno} tlač {tlacene[s]}: listov {strany} (pred zmenou {pred})")
    sh("xcrun", "simctl", "shutdown", U, check=False)
out(f"ios: chýb {zle}")
srv.shutdown()
