"""Sadzba v priestore na webe: polohy v em od začiatku textu (ako modul: stĺpec 137,6 px, odsadenie 98,8 px,
schod 154,5 px, okraj 532,7 px pri 38 px) a pretečenie poľa. python sadzba-test.py <engine> <koreň> <port> [snímky]"""
import functools, http.server, threading, sys, json, os
from playwright.sync_api import sync_playwright
ENG, ROOT, PORT = sys.argv[1], sys.argv[2], int(sys.argv[3]); OUT = sys.argv[4] if len(sys.argv) > 4 else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
JS = """() => { const t = document.querySelector('.text-telo'), tr = t.getBoundingClientRect(), em = parseFloat(getComputedStyle(t).fontSize);
  const x = (el) => (el.getBoundingClientRect().left - tr.left) / em;
  const textX = (v) => { const r = document.createRange(); const tw = document.createTreeWalker(v, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { if (n.parentElement.closest('.okraj')) continue; if (n.data.trim()) { r.setStart(n, n.data.search(/\\S/)); r.setEnd(n, n.data.search(/\\S/) + 1); return (r.getBoundingClientRect().left - tr.left) / em; } } return null; };
  const st = [...document.querySelectorAll('.stlpec')].map(s => { const r = document.createRange(); r.setStartAfter(s); r.collapse(true); const n = s.nextSibling; r.setStart(n, 0); r.setEnd(n, 1); return +((r.getBoundingClientRect().left - tr.left) / em).toFixed(4); });
  const ods = [...document.querySelectorAll('.vers[style*=odsadenie]')].map(v => +textX(v).toFixed(4));
  const sch = [...document.querySelectorAll('.vers.schod')].map(v => +textX(v).toFixed(4));
  const ok = [...document.querySelectorAll('.okraj')].map(o => ({l: +x(o).toFixed(4), r: +((o.getBoundingClientRect().right - tr.left) / em).toFixed(4), y: +(o.getBoundingClientRect().bottom - o.closest('.vers').getBoundingClientRect().bottom).toFixed(2)}));
  return { em, sirkaTextu: +(tr.width / em).toFixed(3), sirkaOkna: innerWidth, scrollW: document.documentElement.scrollWidth, stlpce: st, odsadenie: ods, schod: sch, okraj: ok }; }"""
with sync_playwright() as p:
    b = getattr(p, ENG).launch()
    for w in (320, 390, 768, 1280):
        pg = b.new_page(viewport={"width": w, "height": 900}, device_scale_factor=2)
        pg.goto(f"http://127.0.0.1:{PORT}/sk/texty/test-sadzba-v-priestore/"); pg.wait_for_function("() => document.fonts.status === 'loaded'"); pg.wait_for_timeout(700)
        r = pg.evaluate(JS)
        print(ENG, b.version, "šírka", w, json.dumps(r, ensure_ascii=False), flush=True)
        if OUT:
            os.makedirs(OUT, exist_ok=True); pg.locator("article").screenshot(path=os.path.join(OUT, f"sadzba-{ENG}-{w}.png"))
        if w == 390:
            pg.emulate_media(media="print"); pg.wait_for_timeout(400)
            r = pg.evaluate(JS); print(ENG, "tlač", json.dumps(r, ensure_ascii=False), flush=True)
            if OUT: pg.pdf(path=os.path.join(OUT, f"sadzba-{ENG}-tlac.pdf")) if ENG == "chromium" else pg.locator("article").screenshot(path=os.path.join(OUT, f"sadzba-{ENG}-tlac.png"))
        pg.close()
    b.close()
srv.shutdown()
print("modul (em pri 38 px): stĺpec", round(137.6/38, 4), "odsadenie", round(98.8/38, 4), "schod", round(154.5/38, 4), "okraj", round(532.7/38, 4))
