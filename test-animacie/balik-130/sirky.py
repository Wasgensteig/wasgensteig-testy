import functools, http.server, sys, threading
from playwright.sync_api import sync_playwright
ROOT, PORT, ENG = sys.argv[1], int(sys.argv[2]), sys.argv[3]; STR = sys.argv[4:]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
JS = """() => { const tr = (el) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), r = document.createRange(), q = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) { r.selectNodeContents(n); for (const x of r.getClientRects()) if (x.width) q.push(x); } return q; };
  return [...document.querySelectorAll('.text-telo .vers')].map(v => { const q = tr(v), em = parseFloat(getComputedStyle(v).fontSize);
    return (Math.max(...q.map(x => x.right)) - Math.min(...q.map(x => x.left))) / em; }); }"""
with sync_playwright() as p:
    b = getattr(p, ENG).launch(); pg = b.new_page(viewport={"width": 600, "height": 900})
    res = {}
    for s in STR:
        pg.goto(f"http://127.0.0.1:{PORT}/sk/texty/{s}/"); pg.wait_for_function("document.fonts.status === 'loaded'"); pg.wait_for_timeout(500)
        res[s] = pg.evaluate(JS)
    b.close()
srv.shutdown()
z = STR[0]
for s in STR[1:]: print(f"{ENG} {s:28} oproti {z}:", " ".join(f"{a - c:+.4f}" for a, c in zip(res[s], res[z])))
