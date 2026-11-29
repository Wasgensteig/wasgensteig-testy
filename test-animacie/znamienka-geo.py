"""Geometria prečiarknutých znamienok (wasgensteig-vsuvka 1.19): tvar, dĺžka v em, uhol; vzor modulu pre t95.
   python znamienka-geo.py <engine> <koreň> <port> [priečinok na výrezy]"""
import functools, http.server, threading, sys, json, math, io, os
from playwright.sync_api import sync_playwright
ENG, ROOT, PORT = sys.argv[1], sys.argv[2], int(sys.argv[3]); OUT = sys.argv[4] if len(sys.argv) > 4 else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
VZOR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "vzor-znamienka-znacky.json")
JS = """() => [...document.querySelectorAll('.preciarknute-znamienko')].map(e => { const i = WasgensteigVsuvka.znamienkoInfo(e);
  const n = e.nextSibling, za = n ? (n.nodeType === 3 ? n.data : n.textContent).charAt(0) : '';
  const pr = e.previousSibling, pred = pr ? (pr.nodeType === 3 ? pr.data : pr.textContent).slice(-2) : '';
  const cs = getComputedStyle(e);
  return { ch: e.textContent, kontext: pred + e.textContent + za, h1: !!e.closest('h1'), vsuvka: !!e.closest('ins.vsuvka'),
    tvar: i && i.tvar, dlzkaEm: i && i.dlzka / i.em, uhol: i && Math.atan2(i.y1 - i.y0, i.x1 - i.x0) * 180 / Math.PI,
    pzu: e.style.getPropertyValue('--pz-u'), pzw: e.style.getPropertyValue('--pz-w'),
    box: (() => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; })() }; })"""
with sync_playwright() as p:
    b = getattr(p, ENG).launch()
    pg = b.new_page(viewport={"width": 390, "height": 1200}, device_scale_factor=3)
    for c in (95, 94):
        pg.goto(f"http://127.0.0.1:{PORT}/anim/t{c}-bez.html"); pg.wait_for_function("() => document.fonts.status === 'loaded'"); pg.wait_for_timeout(800)
        z = pg.evaluate(JS)
        print(f"== {ENG} {b.version} text {c}")
        vz = json.load(open(VZOR)) if c == 95 and os.path.exists(VZOR) else None
        for k, u in enumerate(z):
            r = f"  {u['kontext']:7} {'nadpis ' if u['h1'] else 'vsuvka ' if u['vsuvka'] else '       '}{u['tvar']:6} dĺžka {u['dlzkaEm']:.4f} em  uhol {u['uhol']:6.2f}°"
            if vz and k < len(vz):
                m = vz[k]; um = math.degrees(math.atan2(m['y1'] - m['y0'], m['x1'] - m['x0']))
                r += f"   modul: {m['tvar']:6} {m['dlzka'] / 38:.4f} em {um:6.2f}°" + ("" if u['h1'] else f"  rozdiel {u['dlzkaEm'] - m['dlzka'] / 38:+.4f} em {u['uhol'] - um:+.2f}°")
            print(r, flush=True)
        if OUT:
            os.makedirs(OUT, exist_ok=True)
            from PIL import Image
            im = Image.open(io.BytesIO(pg.screenshot(full_page=True)))
            vyrezy = []
            for u in z:
                x, y, w, h = u['box']; s = 3
                vyrezy.append(im.crop((int((x - 26) * s), int((y - 6) * s), int((x + w + 34) * s), int((y + h + 4) * s))))
            W = max(v.width for v in vyrezy); H = sum(v.height for v in vyrezy)
            m = Image.new("RGB", (W, H), "white"); yy = 0
            for v in vyrezy: m.paste(v, (0, yy)); yy += v.height
            m.save(os.path.join(OUT, f"znamienka-t{c}-{ENG}.png"))
    b.close()
srv.shutdown()
