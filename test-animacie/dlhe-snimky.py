"""Kde vznikajú dlhé snímky (> 34 ms) pri skutočnom behu animácie: časy snímok, volania skriptu Grafiky.
   python dlhe-snimky.py <engine> <koreň> <port> <url> [bez]"""
import functools, http.server, threading, sys, json
from playwright.sync_api import sync_playwright
ENG, ROOT, PORT, URL = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
BEZ = len(sys.argv) > 5 and sys.argv[5] == "bez"
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=s.serve_forever, daemon=True).start()
INIT = """window.__snimky = []; (function f(t){ window.__snimky.push(performance.now()); requestAnimationFrame(f); })(0);
window.__log = [];
document.addEventListener('DOMContentLoaded', () => { window.__log.push(['DOMContentLoaded', performance.now()]);
  const V = window.WasgensteigVsuvka; if (!V) return;
  const o = V.oblucikyOdkry, pr = V.oblucikyPriprav, up = V.uprav;
  V.oblucikyOdkry = function (sp, st) { const t = performance.now(); const r = o.apply(this, arguments); const d = performance.now() - t;
    window.__log.push(['odkry', t, d, st === null ? 'null' : JSON.stringify(st)]); return r; };
  V.oblucikyPriprav = """ + ("function () { window.__log.push(['priprav (vypnuté)', performance.now()]); return Promise.resolve(); };" if BEZ else
  """function (sp, stavy) { const t = performance.now(); const r = pr.apply(this, arguments); window.__log.push(['priprav', t, performance.now() - t, stavy.length]);
    r.then(() => window.__log.push(['priprav hotové', performance.now()])); return r; };""") + """
  V.uprav = function () { const t = performance.now(); const r = up.apply(this, arguments); window.__log.push(['uprav', t, performance.now() - t]); return r; };
});
window.addEventListener('load', () => window.__log.push(['load', performance.now()]));
if (document.fonts) document.fonts.ready.then(() => window.__log.push(['fonts.ready', performance.now()]));"""
with sync_playwright() as p:
    b = getattr(p, ENG).launch()
    ctx = b.new_context(viewport={"width": 430, "height": 640}, device_scale_factor=2)
    pg = ctx.new_page(); pg.add_init_script(INIT)
    pg.goto(f"http://127.0.0.1:{PORT}/{URL}")
    pg.wait_for_timeout(13500)
    r = pg.evaluate("() => ({s: window.__snimky, log: window.__log})")
    ctx.close(); b.close()
s.shutdown()
sn, log = r["s"], r["log"]
dlhe = [(round(sn[i - 1]), round(sn[i] - sn[i - 1])) for i in range(1, len(sn)) if sn[i] - sn[i - 1] > 34]
tag = f"{ENG} {URL}{' bez prípravy' if BEZ else ''}"
print(tag, "snímok", len(sn), "dlhé (začiatok ms, trvanie ms):", dlhe, flush=True)
odk = [x for x in log if x[0] == "odkry"]
print(tag, "udalosti:", [[x[0], round(x[1])] + ([round(x[2], 1)] if len(x) > 2 and isinstance(x[2], (int, float)) else []) for x in log if x[0] != "odkry"], flush=True)
if odk:
    print(tag, "odkry: volaní", len(odk), "prvé", round(odk[0][1]), "posledné", round(odk[-1][1]), "najdlhšie volanie", round(max(x[2] for x in odk), 1), "ms", flush=True)
    for z, d in dlhe:
        blizko = [x[3] for x in odk if z - 5 <= x[1] <= z + d + 5]
        print(tag, "  dlhá snímka", z, d, "ms, volania odkry v nej:", len(blizko), blizko[:3], flush=True)
