"""Balík 1.36: zverejnené stránky pred zmenou (CSS 1.35, skript 1.25) a po nej (CSS 1.36, skript 1.26) – všetky texty
   v sk, de, en, obsahy, úvodné stránky a O mne; snímka hlavnej časti pri 390 a 1280 px, bez pohybu (konečný stav).
   Výška čiary prečiarknutia sa mení zámerne (meraním, na zariadeniach Apple bez výnimky 0,8 em), preto sa rozdiely
   triedia: v rámiku prečiarknutého prvku (s, del, .preciarknute, .preciarknute-znamienko, ± 0,3 em), vo vsuvke
   (ins.vsuvka, ± 0,3 em) a inde. Inde nesmie byť nič.
   python regres136.py <engine> <starý web> <nový web> [print] – hustota displeja z premennej REGRES_DPR (predvolene 2)"""
import functools, http.server, io, threading, sys, os, numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
def server(root, port):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Q, directory=root)); threading.Thread(target=s.serve_forever, daemon=True).start(); return s
JS_RAMIKY = """() => { const m = document.querySelector('main').getBoundingClientRect(), out = { ciara: [], vsuvka: [] };
  const pridaj = (k, el) => { const em = parseFloat(getComputedStyle(el).fontSize);
    for (const q of el.getClientRects()) out[k].push([q.left - m.left - 0.3 * em, q.top - m.top - 0.3 * em, q.right - m.left + 0.3 * em, q.bottom - m.top + 0.3 * em]); };
  document.querySelectorAll('main s, main del, main .preciarknute, main .preciarknute-znamienko').forEach(el => pridaj('ciara', el));
  document.querySelectorAll('main ins.vsuvka').forEach(el => pridaj('vsuvka', el));
  return out; }"""
def maska(tvar, ramiky, sc):
    M = np.zeros(tvar, bool)
    for x0, y0, x1, y1 in ramiky:
        M[max(0, int(y0 * sc)):max(0, int(np.ceil(y1 * sc))), max(0, int(x0 * sc)):max(0, int(np.ceil(x1 * sc)))] = True
    return M
eng = sys.argv[1]; A, B = sys.argv[2], sys.argv[3]; MEDIA = sys.argv[4] if len(sys.argv) > 4 else "screen"
DPR = float(os.environ.get("REGRES_DPR", "2"))
pa, pb = (8831, 8832) if MEDIA == "screen" else (8833, 8834)
sa, sb = server(A, pa), server(B, pb)
stranky = ["sk/", "de/", "en/", "sk/texty/", "de/texte/", "en/texts/", "sk/o-mne/"]
for jaz, prie in (("sk", "texty"), ("de", "texte"), ("en", "texts")):
    d = os.path.join(A, jaz, prie)
    stranky += [f"{jaz}/{prie}/{m}/" for m in sorted(os.listdir(d)) if os.path.isdir(os.path.join(d, m))]
zle, ciary, vsuvky, rovnake = [], [], [], 0
with sync_playwright() as p:
    b = getattr(p, eng).launch()
    for w in (390, 1280):
        pg = b.new_page(viewport={"width": w, "height": 900}, device_scale_factor=DPR, reduced_motion="reduce")
        pg.emulate_media(media=MEDIA)
        for m in stranky:
            im, ram = [], {"ciara": [], "vsuvka": []}
            for port in (pa, pb):
                pg.goto(f"http://127.0.0.1:{port}/{m}"); pg.wait_for_function("() => document.fonts.status === 'loaded'"); pg.wait_for_timeout(300)
                im.append(np.asarray(Image.open(io.BytesIO(pg.locator("main").screenshot())).convert("RGB")).astype(np.int16))
                r = pg.evaluate(JS_RAMIKY); ram["ciara"] += r["ciara"]; ram["vsuvka"] += r["vsuvka"]
            if im[0].shape != im[1].shape: zle.append((w, m, "rozmer", im[0].shape[:2], im[1].shape[:2])); continue
            d = np.abs(im[0] - im[1]).max(axis=2) > 0
            if not d.any(): rovnake += 1; continue
            mc, mv = maska(d.shape, ram["ciara"], DPR), maska(d.shape, ram["vsuvka"], DPR)
            inde = d & ~mc & ~mv
            if inde.any():
                ys, xs = np.nonzero(inde)
                zle.append((w, m, int(inde.sum()), f"riadky {ys.min() / DPR:.0f}–{ys.max() / DPR:.0f} px, stĺpce {xs.min() / DPR:.0f}–{xs.max() / DPR:.0f} px"))
            if (d & mc).any(): ciary.append(f"{w} {m} ({int((d & mc).sum())} b.)")
            if (d & mv & ~mc).any(): vsuvky.append(f"{w} {m} ({int((d & mv & ~mc).sum())} b.)")
        pg.close()
    b.close()
print(eng, MEDIA, f"hustota {DPR:g},", len(stranky), "stránok × 2 šírky; bez rozdielu", rovnake)
print("  rozdiely v rámiku prečiarknutia (zámerné):", len(ciary), "; ".join(ciary))
print("  rozdiely vo vsuvke mimo prečiarknutia:", len(vsuvky), "; ".join(vsuvky))
print("  rozdiely inde:", len(zle))
for z in zle: print("    ", *z)
