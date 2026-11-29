"""Diagnostika rozdielov vo WebKite: čo sa zmení pri nasadení masiek a kde sa mení podklad pasáže."""
import functools, http.server, io, json, math, os, sys, threading
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT, PORT, OUT, ENGINE = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else "webkit"
os.makedirs(OUT, exist_ok=True)


class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
SEEK = """(tau) => { const A = WasgensteigAnimacia, cl = document.querySelector('[data-animacia]'); A.ukazVsetko();
  const p = A.plan(cl, true); let info = null;
  for (const k of p.kroky) { if (tau < k.t) break; const q = k.d ? Math.min(1, (tau - k.t) / k.d) : 1, e = k.d ? A.priebeh(q) : 1;
    k.f(e); if (k.d && q < 1 && k.okraj) info = {okraj: k.okraj(e), popis: k.popis}; }
  return info; }"""
GEO = """() => { const a = document.querySelector('article').getBoundingClientRect();
  return [...document.querySelectorAll('article ins.vsuvka')].map(i => { const r = i.getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(i);
    const o = g.getBoundingClientRect(), c = getComputedStyle(i, '::after'), s = getComputedStyle(i);
    return {text: i.textContent, box: [r.left - a.left, r.top - a.top, r.width, r.height].map(x => +x.toFixed(2)),
      obsah: [o.left - a.left, o.top - a.top, o.right - a.left, o.bottom - a.top].map(x => +x.toFixed(2)),
      after: {content: c.content, top: c.top, left: c.left, width: c.width, height: c.height, ml: c.marginLeft, mt: c.marginTop, transform: c.transform},
      pad: [s.paddingLeft, s.paddingTop, s.paddingRight, s.paddingBottom], margin: [s.marginLeft, s.marginTop, s.marginRight, s.marginBottom],
      maska: [s.webkitMaskPosition || s.maskPosition, s.webkitMaskSize || s.maskSize], vis: s.visibility, trieda: i.className}; }); }"""
PLAN = """() => { const A = WasgensteigAnimacia, cl = document.querySelector('[data-animacia]'); A.ukazVsetko();
  const p = A.plan(cl, true); return {dlzka: p.dlzka, kroky: p.kroky.map(k => ({t: k.t, d: k.d, popis: k.popis, okraj: !!k.okraj}))}; }"""


def snimka(page):
    return np.asarray(Image.open(io.BytesIO(page.locator("article").screenshot(animations="disabled"))).convert("RGB")).astype(np.int16)


def vyrez(F, S, ys, xs, meno, okolie=24, zv=4):
    y0, y1 = max(0, ys.min() - okolie), min(F.shape[0], ys.max() + okolie)
    x0, x1 = max(0, xs.min() - okolie), min(F.shape[1], xs.max() + okolie)
    d = np.abs(F - S).max(axis=2)[y0:y1, x0:x1]
    dv = np.stack([np.clip(d * 3, 0, 255)] * 3, axis=2)
    obr = np.hstack([F[y0:y1, x0:x1], np.full((y1 - y0, 4, 3), 128), S[y0:y1, x0:x1], np.full((y1 - y0, 4, 3), 128), dv]).astype(np.uint8)
    Image.fromarray(obr).resize((obr.shape[1] * zv, obr.shape[0] * zv), Image.NEAREST).save(os.path.join(OUT, meno))


vystup = {}
with sync_playwright() as p:
    b = getattr(p, ENGINE).launch()
    for dpr in (2.0, 2.75):
        ctx = b.new_context(viewport={"width": 390, "height": 1600}, device_scale_factor=dpr, reduced_motion="reduce")
        page = ctx.new_page()
        for c in (19, 32, 99):
            page.goto(f"http://127.0.0.1:{PORT}/anim/t{c}.html")
            page.wait_for_function("() => window.WasgensteigAnimacia && document.fonts.status === 'loaded'")
            page.wait_for_timeout(900)
            F = snimka(page)
            geo_pred = page.evaluate(GEO)
            kroky = page.evaluate(PLAN)["kroky"]
            zm = next(k for k in kroky if k["popis"] == "spätné zmazanie")
            page.evaluate(SEEK, zm["t"])
            S = snimka(page)
            geo_po = page.evaluate(GEO)
            d = np.abs(F - S).max(axis=2)
            ys, xs = np.nonzero(d > 0)
            kl = f"{c}@{dpr:g}"
            vystup[kl] = {"nasadene_px": int(len(ys)), "pred": geo_pred, "po": geo_po}
            if len(ys):
                vystup[kl]["oblast"] = [int(ys.min()), int(ys.max()), int(xs.min()), int(xs.max())]
                # zhluky po riadkoch (každý zhluk osobitný výrez)
                riadky = sorted(set((ys // 40).tolist()))
                for i, rr in enumerate(riadky[:6]):
                    m = (ys // 40) == rr
                    vyrez(F, S, ys[m], xs[m], f"nasadene-{c}-{dpr:g}-{i}.png")
            # podklad pasáže v čase (len text 99)
            if c == 99:
                vnutri = np.zeros(F.shape[:2], bool)
                for r in page.evaluate("""() => { const a = document.querySelector('article').getBoundingClientRect();
                    return [...document.querySelectorAll('article .zvyraznene')].flatMap(e => [...e.getClientRects()].map(r => [r.left - a.left, r.top - a.top, r.right - a.left, r.bottom - a.top])); }"""):
                    vnutri[max(0, int(r[1] * dpr)):int(r[3] * dpr), max(0, int(r[0] * dpr)):int(r[2] * dpr)] = True
                pod = np.zeros(F.shape[:2], bool)
                for farba in ((0xF3, 0xE3, 0xE0), (0xE0, 0xEB, 0xE8), (0xE3, 0xE8, 0xF2)):
                    pod |= (np.abs(F - np.array(farba)).max(axis=2) <= 1)
                pod &= vnutri
                casy = [600, zm["t"]] + [zm["t"] + q * zm["d"] for q in (0.1, 0.3, 0.5, 0.7, 0.9)]
                for k in kroky:
                    if k["d"] and k["okraj"] and k["popis"] != "spätné zmazanie":
                        casy += [k["t"] + 0.01] + [k["t"] + q * k["d"] for q in (0.25, 0.5, 0.75)]
                zaznam = []
                for tau in casy:
                    info = page.evaluate(SEEK, tau)
                    S = snimka(page)
                    dd = (np.abs(S - F).max(axis=2) > 0) & pod
                    if dd.any():
                        yy, xx = np.nonzero(dd)
                        zaznam.append({"t": tau, "popis": info and info["popis"], "px": int(dd.sum()), "max": int(np.abs(S - F).max(axis=2)[dd].max()),
                                       "oblast": [int(yy.min()), int(yy.max()), int(xx.min()), int(xx.max())],
                                       "farby": [[list(map(int, F[y, x])), list(map(int, S[y, x]))] for y, x in list(zip(yy, xx))[:3]]})
                        if len(zaznam) <= 3:
                            vyrez(F, S, yy, xx, f"podklad-{dpr:g}-{len(zaznam)}.png", okolie=16, zv=6)
                vystup[kl]["podklad"] = zaznam
            print(kl, "nasadené px:", vystup[kl]["nasadene_px"], "oblasť:", vystup[kl].get("oblast"), "| podklad:", [(z["popis"], z["px"], z["max"]) for z in vystup[kl].get("podklad", [])], flush=True)
            for g0, g1 in zip(geo_pred, geo_po):
                print("   ", json.dumps({"text": g0["text"], "obsah_pred": g0["obsah"], "obsah_po": g1["obsah"], "box_po": g1["box"], "after_pred": g0["after"], "after_po": g1["after"], "pad_po": g1["pad"], "margin_po": g1["margin"], "maska": g1["maska"]}, ensure_ascii=False), flush=True)
        ctx.close()
    b.close()
srv.shutdown()
json.dump(vystup, open(os.path.join(OUT, "diag.json"), "w"), ensure_ascii=False, indent=1)
