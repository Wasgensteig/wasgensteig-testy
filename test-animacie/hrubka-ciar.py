# Hrúbka čiary prečiarknutia (CSS 1.17): v medzerách medzi písmenami sa zráta pokrytie farbou čiary
# v stĺpci okolo pásu (v bodoch displeja). Vypíše hodnotu z CSS (--hrubka-ciary / ::after vsuvky)
# a nakreslenú hrúbku každého úseku; na konci rozptyl za text a hustotu.
import argparse, functools, http.server, io, threading
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument("--engine", default="chromium"); ap.add_argument("--root", required=True)
ap.add_argument("--port", type=int, default=8880); ap.add_argument("--dpr", default="1,2,3"); ap.add_argument("--texty", default="98,19,24,30,31,32")
ap.add_argument("--sirka", type=int, default=390); ap.add_argument("--podrobne", action="store_true"); ap.add_argument("--zariadenia", default="")
args = ap.parse_args()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", args.port), functools.partial(Q, directory=args.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
PRVKY = """() => { const a = document.querySelector('article').getBoundingClientRect();
  return [...document.querySelectorAll('article :is(.preciarknute, s, del)')].filter(e => !e.classList.contains('lomka')).map(e => {
    const cs = getComputedStyle(e), fs = parseFloat(cs.fontSize), vo = !!e.closest('ins.vsuvka');
    let css;
    if (vo) css = parseFloat(getComputedStyle(e, '::after').height);
    else { const p = document.createElement('span'); p.style.cssText = 'display:inline-block;width:0;height:var(--hrubka-ciary,.05em)'; e.appendChild(p); css = p.getBoundingClientRect().height; p.remove(); }
    const v = cs.getPropertyValue('--vyska-ciary').trim();
    const stred = vo ? (0.8545 - 0.215) * fs : parseFloat(v) * (v.endsWith('em') ? fs : 1) + css / 2;
    return { text: e.textContent.trim().slice(0, 24), vsuvka: vo, fs: fs, css: css, farba: cs.getPropertyValue('--farba-ciary').trim(),
      useky: [...e.getClientRects()].filter(r => r.width > 0).map(r => [r.left - a.left, r.top - a.top + stred, r.width]) }; }); }"""
def rgb(c):
    c = c.strip().lstrip('#')
    return np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)], float) if len(c) == 6 else np.array([167., 57., 35.])
with sync_playwright() as p:
    b = getattr(p, args.engine).launch(); print(args.engine, b.version, flush=True)
    behy = [(f"{float(x):g}x", dict(viewport={"width": args.sirka, "height": 1600}, device_scale_factor=float(x))) for x in args.dpr.split(",") if x]
    behy += [(z, dict(p.devices[z])) for z in args.zariadenia.split(",") if z]
    for nazov_behu, nastavenie in behy:
        nastavenie = {k: v for k, v in nastavenie.items() if k != "default_browser_type"}
        dpr = nastavenie["device_scale_factor"]
        ctx = b.new_context(reduced_motion="reduce", **nastavenie); page = ctx.new_page()
        for c in args.texty.split(","):
            page.goto(f"http://127.0.0.1:{args.port}/anim/t{c}.html")
            page.wait_for_function("() => document.fonts.status === 'loaded'"); page.wait_for_timeout(900)
            S = np.asarray(Image.open(io.BytesIO(page.locator("article").screenshot(animations="disabled"))).convert("RGB")).astype(float)
            vsetky, css_hodnoty = [], set()
            for e in page.evaluate(PRVKY):
                f = rgb(e["farba"]) if e["farba"].startswith("#") else np.array([167., 57., 35.]); bg = np.array([255., 255., 255.])
                d = bg - f; nn = float(d @ d)
                css_hodnoty.add(round(e["css"] * dpr, 3))
                for (l, yc, w) in e["useky"]:
                    yc_d = yc * dpr; okno = max(3, int(round(0.15 * e["fs"] * dpr)))
                    y0, y1 = int(yc_d) - okno, int(yc_d) + okno + 1
                    x0, x1 = int(np.ceil(l * dpr)) + 1, int((l + w) * dpr) - 1
                    if y0 < 0 or y1 > S.shape[0] or x1 <= x0: continue
                    blok = S[y0:y1, x0:x1]
                    T = np.clip(((bg - blok) @ d) / nn, 0, 1)                               # pokrytie farbou čiary
                    ys = np.arange(y0, y1)[:, None]
                    jadro = np.abs(ys + 0.5 - yc_d) <= e["css"] * dpr / 2 + 1.5                  # pás a 1,5 bodu okolo
                    mimo = ~jadro[:, 0]
                    # čistý stĺpec: mimo pásu biely (nijaké písmeno ani iná farba)
                    medzera = (blok[mimo].min(axis=2) > 245).all(axis=0)
                    t = (T * jadro).sum(axis=0)
                    hr = t[medzera]
                    if len(hr) >= 2:
                        m = float(np.median(hr)); vsetky.append(m)
                        if args.podrobne: print(f"    {nazov_behu} t{c} „{e['text']}“{' (vsuvka)' if e['vsuvka'] else ''}: CSS {e['css'] * dpr:.3f} b., nakreslené {m:.2f} b. ({len(hr)} stĺpcov, {hr.min():.2f}–{hr.max():.2f})")
            if vsetky:
                print(f"  {nazov_behu} text {c}: CSS {sorted(css_hodnoty)} bodov | nakreslené {min(vsetky):.2f}–{max(vsetky):.2f} bodov ({len(vsetky)} úsekov)", flush=True)
        ctx.close()
    b.close()
srv.shutdown()
