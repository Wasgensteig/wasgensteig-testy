"""Skutočná tlač v Safari na Macu (WKWebView, systémový WebKit, A4, okraje 36 pt) testu t22: PDF, PNG a meranie.
   python tlac-safari-mac.py <koreň> <port> <výstup>"""
import functools, http.server, os, subprocess, sys, threading
import fitz
ROOT, PORT, OUT = sys.argv[1], int(sys.argv[2]), sys.argv[3]; os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
print(subprocess.run(["sw_vers"], capture_output=True, text=True).stdout, flush=True)
pdf = os.path.abspath(os.path.join(OUT, "t22-safari-mac-tlac.pdf"))
SW = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tlac-safari.swift")
r = subprocess.run(["swift", SW, f"http://127.0.0.1:{PORT}/sk/texty/test-sadzba-v-priestore/", pdf, "0", "2", "0"], capture_output=True, text=True, timeout=300)
print(r.stdout.strip(), r.stderr.strip()[-800:], flush=True)
srv.shutdown()
if os.path.exists(pdf):
    doc = fitz.open(pdf)
    for i, s in enumerate(doc): s.get_pixmap(dpi=150).save(os.path.join(OUT, f"t22-safari-mac-tlac-{i + 1}.png"))
    subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), "sadzba-pdf.py"), pdf, "safari-mac-tlač"])
