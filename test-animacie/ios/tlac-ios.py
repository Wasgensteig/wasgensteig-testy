"""Postaví malú aplikáciu pre iOS Simulator, spustí ju pre varianty kontrolnej stránky a PDF vyreže pri oblúčikoch."""
import functools, http.server, json, os, subprocess, sys, threading, time
import fitz
ROOT, PORT = sys.argv[1], int(sys.argv[2]); OUT = os.path.abspath("test-animacie/vysledky"); os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
def sh(*a, timeout=600, check=True):
    r = subprocess.run(a, capture_output=True, text=True, timeout=timeout)
    if check and r.returncode: print("CHYBA", a, r.stdout[-1500:], r.stderr[-1500:], flush=True); raise SystemExit(1)
    return r.stdout
D = "test-animacie/ios"; APP = "/tmp/Tlac.app"; os.makedirs(APP, exist_ok=True)
sdk = sh("xcrun", "--sdk", "iphonesimulator", "--show-sdk-path").strip(); print("SDK", sdk, flush=True)
sh("xcrun", "-sdk", "iphonesimulator", "swiftc", "-parse-as-library", "-target", "arm64-apple-ios17.0-simulator", "-sdk", sdk, f"{D}/App.swift", "-o", f"{APP}/Tlac")
sh("cp", f"{D}/Info.plist", f"{APP}/Info.plist"); sh("codesign", "-s", "-", "--force", APP)
dev = json.loads(sh("xcrun", "simctl", "list", "devices", "available", "-j"))["devices"]
kand = [(rt, d) for rt, ds in dev.items() if "iOS" in rt for d in ds if d["name"].startswith("iPhone")]
kand.sort(key=lambda x: (x[0], "Pro" in x[1]["name"] and "Max" not in x[1]["name"]))
rt, d = kand[-1]; U = d["udid"]; print("ZARIADENIE", rt, d["name"], flush=True)
sh("xcrun", "simctl", "boot", U, check=False); sh("xcrun", "simctl", "bootstatus", U, "-b", timeout=900)
sh("xcrun", "simctl", "install", U, APP)
for v in sys.argv[3:]:
    url = f"http://127.0.0.1:{PORT}/ob/k-{v}.html"
    try:
        r = subprocess.run(["xcrun", "simctl", "launch", "--console-pty", "--terminate-running-process", U, "sk.wasgensteig.tlac", url], capture_output=True, text=True, timeout=180)
        print(v, r.stdout.strip()[-3000:], r.stderr.strip()[-500:], flush=True)
    except subprocess.TimeoutExpired as e:
        print(v, "čas vypršal", (e.stdout or b"")[-2000:] if isinstance(e.stdout, bytes) else e.stdout, flush=True); continue
    kont = sh("xcrun", "simctl", "get_app_container", U, "sk.wasgensteig.tlac", "data").strip()
    pdf = f"{kont}/Documents/tlac.pdf"
    if os.path.exists(pdf):
        cil = f"{OUT}/ob-ios-{v}.pdf"; sh("cp", pdf, cil); os.remove(pdf)
        doc = fitz.open(cil); hl = "Oblúčiky nenájdené"
        for s in doc:
            q = s.search_for("Teraz:")
            if q:
                q = q[0]; s.get_pixmap(dpi=250, clip=fitz.Rect(0, q.y0 - 15, s.rect.width, q.y1 + 170)).save(cil[:-4] + ".png"); hl = "ok"; break
        print(v, len(doc), "str.", hl, flush=True)
    sh("xcrun", "simctl", "io", U, "screenshot", f"{OUT}/ob-ios-{v}-obrazovka.png", check=False)
srv.shutdown()
