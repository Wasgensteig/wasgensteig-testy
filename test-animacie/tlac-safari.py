"""Spustí tlac-safari.swift pre texty 98 a 99 (a 98 uprostred animácie) a PDF prevedie na PNG."""
import functools, http.server, os, subprocess, sys, threading
import fitz
ROOT, PORT = sys.argv[1], int(sys.argv[2]); OUT = "test-animacie/vysledky"; os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
print(subprocess.run(["sw_vers"], capture_output=True, text=True).stdout)
for meno, cesta, zast, cakat, poz in (("safari-t97", "anim/t97.html", "1", "1.5", "0"), ("safari-t32", "anim/t32.html", "1", "1.5", "0")):
    pdf = os.path.abspath(f"{OUT}/{meno}.pdf")
    try:
        r = subprocess.run(["swift", "test-animacie/tlac-safari.swift", f"http://127.0.0.1:{PORT}/{cesta}", pdf, zast, cakat, poz], capture_output=True, text=True, timeout=240)
        print(r.stdout.strip(), r.stderr.strip()[-800:], flush=True)
    except subprocess.TimeoutExpired:
        print(f"TLAČ {meno}: čas vypršal", flush=True); continue
    if os.path.exists(pdf):
        d = fitz.open(pdf); d[0].get_pixmap(dpi=150).save(f"{OUT}/{meno}.png"); d[0].get_pixmap(dpi=400).save(f"{OUT}/{meno}-400.png"); print(f"{meno}: {len(d)} str.", flush=True)
srv.shutdown()
