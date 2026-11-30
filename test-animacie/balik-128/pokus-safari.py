"""Pokus webu k skriptu 1.22: t22 v Safari na Macu (systémový WebKit) pri šírkach 300–340 bodov – sadzbaInfo a zalomené verše.
   python pokus-safari.py <koreň> <port> <výstup> <označenie>"""
import functools, http.server, os, subprocess, sys, threading
ROOT, PORT, OUT, MENO = sys.argv[1], int(sys.argv[2]), os.path.abspath(sys.argv[3]), sys.argv[4]; os.makedirs(OUT, exist_ok=True)
D = os.path.dirname(os.path.abspath(__file__))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
JS = """() => { const a = document.querySelector('article'), t = document.querySelector('.text-telo'), tr = t.getBoundingClientRect();
  const zal = [...document.querySelectorAll('.vers')].filter(v => v.getBoundingClientRect().height > 1.9 * parseFloat(getComputedStyle(v).lineHeight)).map(v => v.textContent.slice(0, 25));
  return { sirka: innerWidth, pismo: parseFloat(getComputedStyle(t).fontSize), info: WasgensteigVsuvka.sadzbaInfo(a),
    scrollW: document.documentElement.scrollWidth, zalomene: zal }; }"""
for w in (300, 310, 320, 330, 340):
    r = subprocess.run(["swift", f"{D}/meraj-safari.swift", f"http://127.0.0.1:{PORT}/sk/texty/test-sadzba-v-priestore/", str(w), JS,
                        f"{OUT}/pokus-{MENO}-safari-mac-{w}.png", "2.5"], capture_output=True, text=True, timeout=300)
    m = [l[8:] for l in r.stdout.splitlines() if l.startswith("MERANIE ")]
    print(MENO, "safari-mac", w, m[0] if m else ("CHYBA " + r.stdout[-500:] + r.stderr[-500:]), flush=True)
srv.shutdown()
