"""iOS Simulator (Safari na iPhone): test t22 – meranie polôh, snímky obrazovky a tlač do PDF.
   python tlac-ios.py <koreň> <port> <výstup>"""
import functools, http.server, json, os, re, subprocess, sys, threading, time
import fitz
ROOT, PORT, OUT = sys.argv[1], int(sys.argv[2]), os.path.abspath(sys.argv[3]); os.makedirs(OUT, exist_ok=True)
D = os.path.dirname(os.path.abspath(__file__))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
def sh(*a, timeout=600, check=True):
    r = subprocess.run(a, capture_output=True, text=True, timeout=timeout)
    if check and r.returncode: print("CHYBA", a, r.stdout[-1500:], r.stderr[-1500:], flush=True); raise SystemExit(1)
    return r.stdout
src = open(os.path.join(D, "..", "sadzba-test.py"), encoding="utf-8").read()
JS = re.search(r'JS = """(.*?)"""', src, re.S).group(1).replace("\\\\", "\\")
APP = "/tmp/TlacSadzba.app"; os.makedirs(APP, exist_ok=True)
sdk = sh("xcrun", "--sdk", "iphonesimulator", "--show-sdk-path").strip(); print("SDK", sdk, flush=True)
sh("xcrun", "-sdk", "iphonesimulator", "swiftc", "-parse-as-library", "-target", "arm64-apple-ios17.0-simulator", "-sdk", sdk, f"{D}/App.swift", "-o", f"{APP}/Tlac")
sh("cp", f"{D}/Info.plist", f"{APP}/Info.plist"); sh("codesign", "-s", "-", "--force", APP)
dev = json.loads(sh("xcrun", "simctl", "list", "devices", "available", "-j"))["devices"]
kand = [(rt, d) for rt, ds in dev.items() if "iOS" in rt for d in ds if d["name"].startswith("iPhone")]
kand.sort(key=lambda x: (x[0], "Pro" in x[1]["name"] and "Max" not in x[1]["name"]))
rt, d = kand[-1]; U = d["udid"]; print("ZARIADENIE", rt, d["name"], flush=True)
sh("xcrun", "simctl", "boot", U, check=False); sh("xcrun", "simctl", "bootstatus", U, "-b", timeout=900)
sh("xcrun", "simctl", "install", U, APP)
url = f"http://127.0.0.1:{PORT}/sk/texty/test-sadzba-v-priestore/"
p = subprocess.Popen(["xcrun", "simctl", "launch", "--console-pty", "--terminate-running-process", U, "sk.wasgensteig.sadzba", url, JS], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
t0 = time.time()
for riadok in p.stdout:
    riadok = riadok.strip()
    if riadok: print(riadok[:3000], flush=True)
    if riadok.startswith("OBRAZOVKA"):
        sh("xcrun", "simctl", "io", U, "screenshot", f"{OUT}/t22-ios-{riadok.split()[0].lower()}-zariadenie.png", check=False)
    if riadok.startswith("TLAC_HOTOVO") or time.time() - t0 > 200: break
try: p.wait(timeout=20)
except subprocess.TimeoutExpired: p.kill()
kont = sh("xcrun", "simctl", "get_app_container", U, "sk.wasgensteig.sadzba", "data").strip()
pdf = f"{kont}/Documents/tlac.pdf"
for n in (1, 2):
    if os.path.exists(f"{kont}/Documents/obrazovka{n}.png"): sh("cp", f"{kont}/Documents/obrazovka{n}.png", f"{OUT}/t22-ios-obrazovka{n}.png")
if os.path.exists(pdf):
    cil = f"{OUT}/t22-ios-tlac.pdf"; sh("cp", pdf, cil)
    doc = fitz.open(cil)
    for i, s in enumerate(doc): s.get_pixmap(dpi=150).save(f"{OUT}/t22-ios-tlac-{i + 1}.png")
    subprocess.run([sys.executable, os.path.join(D, "..", "sadzba-pdf.py"), cil, "ios-tlač"])
srv.shutdown()
