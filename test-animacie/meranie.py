"""
Meranie animácie opráv podľa podmienok Grafiky (20. 11. 2026).

Pre každý text a hustotu obrazovky:
  F = hotový text (bez animácie), B = pôvodný text podľa definície (opravy vypnuté štýlom:
      pozadie čiar none, vsuvky a farebný text visibility: hidden).
Snímky animácie sa robia „pretočením“ časovej osi (WasgensteigAnimacia.plan) do zvoleného času.

  P1  pôvodný text: snímka = B (žiadny pixel iný), a pri textoch bez podkladu ani jeden farebný pixel
  P2  pred hranou nič nepresvitá: pri zmazaní stĺpce za hranou = B; pri kreslení stĺpce za hranou
      = snímka na začiatku toho istého kroku (od začiatku kroku tam nič nepribudlo)
  P3  pixely čierneho textu (v F neutrálne a tmavé) sú v každej snímke rovnaké ako v F
  P4  pixely podkladu pasáže (v F farba podkladu a oprava sa ich nedotýka, F = B) sú v každej snímke ako v F
  navyše: Z = vľavo od mäkkej hrany je všetko ako v hotovom stave (pri zmazaní ako F, pri kreslení ako
      po dokončení kroku) – ukáže, či sa maskovaná oprava vykreslí inak než hotová;
      hneď po nasadení (začiatok zmazania) = F; po skončení = F

Použitie: python3 meranie.py --engine chromium|webkit --root DIR --port N [--dpr 1,2,2.75,3] [--out vysledky.json]
"""
import argparse, functools, http.server, io, json, math, threading, time
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument("--engine", default="chromium")
ap.add_argument("--root", required=True)
ap.add_argument("--port", type=int, default=8830)
ap.add_argument("--dpr", default="1,2,2.75,3")
ap.add_argument("--texty", default="19,24,30,31,32,99,98")
ap.add_argument("--out", default="vysledky.json")
ap.add_argument("--sirka", type=int, default=390)   # šírka okna (390 mobil; 820 iPad: písmo 22 px)
args = ap.parse_args()


class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


srv = http.server.ThreadingHTTPServer(("127.0.0.1", args.port), functools.partial(Q, directory=args.root))
threading.Thread(target=srv.serve_forever, daemon=True).start()

VYPNI = """() => { const st = document.createElement('style'); st.id = 'bez-oprav';
  st.textContent = 'del, s, .preciarknute { --dlzka-ciary: 0% !important; } :is(del, s, .preciarknute).lomka::after { content: none !important; } ins.vsuvka, :is(.farba-cervena, .farba-zelena, .farba-modra):not(:is(.preciarknute, s, del) *) { visibility: hidden !important; } :is(.slabiky, .obluciky):is(.znacka-cervena, .znacka-zelena, .znacka-modra):not(ins.vsuvka *) { background-image: none !important; } .podciarknute:is(.znacka-cervena, .znacka-zelena, .znacka-modra):not(ins.vsuvka *) { background-image: none !important; } .zakruzkovane:is(.znacka-cervena, .znacka-zelena, .znacka-modra):not(ins.vsuvka *)::before { content: none !important; } .preciarknute-znamienko:not(ins.vsuvka *)::after { content: none !important; }';
  document.head.appendChild(st); }"""
ZAPNI = "() => { const st = document.getElementById('bez-oprav'); if (st) st.remove(); }"
PLAN = """() => { const A = WasgensteigAnimacia, cl = document.querySelector('[data-animacia]'); A.ukazVsetko();
  const p = A.plan(cl, true); return {dlzka: p.dlzka, kroky: p.kroky.map(k => ({t: k.t, d: k.d, popis: k.popis, okraj: !!k.okraj}))}; }"""
SEEK = """async (tau) => { const A = WasgensteigAnimacia, cl = document.querySelector('[data-animacia]');
  if (A.pretoc) { const r = A.pretoc(cl, tau); if (A.nacitane) await A.nacitane(); return r; }
  A.ukazVsetko();
  const p = A.plan(cl, true); let info = null;
  for (const k of p.kroky) { if (tau < k.t) break; const q = k.d ? Math.min(1, (tau - k.t) / k.d) : 1, e = k.d ? A.priebeh(q) : 1;
    k.f(e); if (k.d && q < 1 && k.okraj) info = {okraj: k.okraj(e), popis: k.popis}; }
  return info; }"""


def snimka(page):
    return np.asarray(Image.open(io.BytesIO(page.locator("article").screenshot(animations="disabled"))).convert("RGB")).astype(np.int16)


def rozdiel(a, b, maska=None):
    if a.shape != b.shape:
        return {"px": -1, "max": -1}
    d = np.abs(a - b).max(axis=2)
    if maska is not None:
        d = d[maska]
    return {"px": int((d > 0).sum()), "max": int(d.max()) if d.size else 0}


vysledky = {"engine": args.engine, "hustoty": {}}
with sync_playwright() as p:
    prehliadac = getattr(p, args.engine).launch()
    vysledky["verzia"] = prehliadac.version
    for dpr in [float(x) for x in args.dpr.split(",")]:
        ctx = prehliadac.new_context(viewport={"width": args.sirka, "height": 1600}, device_scale_factor=dpr, reduced_motion="reduce")
        page = ctx.new_page()
        chyby = []
        page.on("pageerror", lambda e: chyby.append(str(e)))
        sum_h = {"P1": [0, 0], "P2": [0, 0], "P3": [0, 0], "P4": [0, 0], "Z": [0, 0], "nasadene": [0, 0], "koniec": [0, 0], "farebne_povodny": 0, "snimok": 0}
        texty = {}
        for c in [int(x) for x in args.texty.split(",")]:
            page.goto(f"http://127.0.0.1:{args.port}/anim/t{c}.html")
            page.wait_for_function("() => window.WasgensteigAnimacia && document.fonts.status === 'loaded'")
            page.wait_for_timeout(900)
            F = snimka(page)
            page.evaluate(VYPNI); page.wait_for_timeout(50); B = snimka(page); page.evaluate(ZAPNI)
            neutr = (F.max(axis=2) - F.min(axis=2)) <= 8
            # čierny text: v F neutrálny a tmavý a oprava sa ho nedotýka (F = B); pixel hrany písmena
            # na čiare sa po odstránení čiary zmení nutne, ten sa nepočíta
            cierny = neutr & (F.max(axis=2) <= 110) & (np.abs(F - B).max(axis=2) == 0)
            # podklad pasáže: vnútri prvkov .zvyraznene, farby #F3E3E0, #E0EBE8, #E3E8F2 (rubrika na 14 %)
            vnutri = np.zeros(F.shape[:2], bool)
            for r in page.evaluate("""() => { const a = document.querySelector('article').getBoundingClientRect();
                return [...document.querySelectorAll('article .zvyraznene')].flatMap(e => [...e.getClientRects()].map(r => [r.left - a.left, r.top - a.top, r.right - a.left, r.bottom - a.top])); }"""):
                vnutri[max(0, int(r[1] * dpr)):int(r[3] * dpr), max(0, int(r[0] * dpr)):int(r[2] * dpr)] = True
            podklad = np.zeros(F.shape[:2], bool)
            for farba in ((0xF3, 0xE3, 0xE0), (0xE0, 0xEB, 0xE8), (0xE3, 0xE8, 0xF2), (0xE2, 0xE2, 0xE2)):
                podklad |= (np.abs(F - np.array(farba)).max(axis=2) <= 1)
            podklad &= vnutri & (np.abs(F - B).max(axis=2) == 0)
            pl = page.evaluate(PLAN)
            kroky = pl["kroky"]
            zm = next(k for k in kroky if k["popis"] == "spätné zmazanie")
            povodny_t = next(k for k in kroky if k["popis"] == "pôvodný text")["t"]
            prvy_kresba = next(k for k in kroky if k["d"] and k["t"] > povodny_t)["t"]
            vys = {"P1": None, "P2": [0, 0], "P3": [0, 0], "P4": [0, 0], "Z": [0, 0], "podklad_px": int(podklad.sum()), "cierny_px": int(cierny.sum())}
            hmax = page.evaluate("() => 0.25 * Math.max(...[...document.querySelectorAll('article h1, article .text-telo')].map(e => parseFloat(getComputedStyle(e).fontSize)))")

            def zarataj(kluc, r):
                vys[kluc][0] += max(r["px"], 0); vys[kluc][1] = max(vys[kluc][1], r["max"])

            def kontrola_34(S):
                zarataj("P3", rozdiel(S, F, cierny))
                if podklad.any():
                    zarataj("P4", rozdiel(S, F, podklad))
                sum_h["snimok"] += 1

            # pokoj (hotový text pred zmazaním)
            page.evaluate(SEEK, 600); S = snimka(page); kontrola_34(S)
            # hneď po nasadení masiek
            page.evaluate(SEEK, zm["t"]); S = snimka(page); vys["nasadene"] = rozdiel(S, F); kontrola_34(S)
            # spätné zmazanie
            for q in (0.1, 0.3, 0.5, 0.7, 0.9):
                info = page.evaluate(SEEK, zm["t"] + q * zm["d"]); S = snimka(page); kontrola_34(S)
                x = int(math.floor(info["okraj"] * dpr)) + 2
                zarataj("P2", rozdiel(S[:, x:], B[:, x:]))
                xl = int(math.floor((info["okraj"] - hmax) * dpr)) - 2
                if xl > 0:
                    zarataj("Z", rozdiel(S[:, :xl], F[:, :xl]))
            # pôvodný text
            page.evaluate(SEEK, (povodny_t + prvy_kresba) / 2); S = snimka(page); kontrola_34(S)
            vys["P1"] = rozdiel(S, B)
            if not podklad.any() and not (B.max(axis=2) - B.min(axis=2) > 6).any():
                vys["farebne_povodny"] = int(((S.max(axis=2) - S.min(axis=2)) > 6).sum())
            else:
                vys["farebne_povodny"] = int((np.abs(S - B).max(axis=2) > 0).sum())
            # kreslenie každej opravy
            for k in kroky:
                if not k["d"] or k["t"] < prvy_kresba or not k["okraj"]:
                    continue
                page.evaluate(SEEK, k["t"] + 0.01); S0 = snimka(page); kontrola_34(S0)
                page.evaluate(SEEK, k["t"] + k["d"] + 0.01); S1 = snimka(page); kontrola_34(S1)
                for q in (0.25, 0.5, 0.75):
                    info = page.evaluate(SEEK, k["t"] + q * k["d"]); S = snimka(page); kontrola_34(S)
                    o = info["okraj"]
                    if isinstance(o, dict):
                        # zalomená čiara: hrana je v riadku úseku; riadky pod ním sa nemenia celé,
                        # riadky nad ním sú hotové (ak hrana už prešla mäkkou hranou do úseku)
                        h, d = int(math.floor(o["hore"] * dpr)), int(math.ceil(o["dole"] * dpr))
                        x = int(math.floor(o["x"] * dpr)) + 2
                        zarataj("P2", rozdiel(S[h:d, x:], S0[h:d, x:]))
                        zarataj("P2", rozdiel(S[d + 1:], S0[d + 1:]))
                        xl = int(math.floor((o["x"] - hmax) * dpr)) - 2
                        if xl > 0:
                            zarataj("Z", rozdiel(S[h:d, :xl], S1[h:d, :xl]))
                        if o["vUseku"] > hmax and h > 1:
                            zarataj("Z", rozdiel(S[:h - 1], S1[:h - 1]))
                        continue
                    x = int(math.floor(o * dpr)) + 2
                    zarataj("P2", rozdiel(S[:, x:], S0[:, x:]))
                    xl = int(math.floor((o - hmax) * dpr)) - 2
                    if xl > 0:
                        zarataj("Z", rozdiel(S[:, :xl], S1[:, :xl]))
            # koniec
            page.evaluate(SEEK, pl["dlzka"] + 10); S = snimka(page); vys["koniec"] = rozdiel(S, F); kontrola_34(S)
            texty[c] = vys
            for kl in ("P2", "P3", "P4", "Z"):
                sum_h[kl][0] += vys[kl][0]; sum_h[kl][1] = max(sum_h[kl][1], vys[kl][1])
            for kl in ("P1", "nasadene", "koniec"):
                sum_h[kl][0] += max(vys[kl]["px"], 0); sum_h[kl][1] = max(sum_h[kl][1], vys[kl]["max"])
            sum_h["farebne_povodny"] += vys["farebne_povodny"]
        vysledky["hustoty"][str(dpr)] = {"spolu": sum_h, "texty": texty, "chyby": chyby}
        s = sum_h
        print(f"{args.engine} {vysledky['verzia']} hustota {dpr:g}: P1 {s['P1'][0]} px (farebné v pôvodnom {s['farebne_povodny']}) | "
              f"P2 {s['P2'][0]} px | P3 {s['P3'][0]} px | P4 {s['P4'][0]} px | Z {s['Z'][0]} px (max {s['Z'][1]}) | nasadené {s['nasadene'][0]} | koniec {s['koniec'][0]} | "
              f"snímok {s['snimok']} | chyby JS {len(chyby)}", flush=True)
        for c, v in texty.items():
            print(f"    text {c}: P1 {v['P1']} P2 {v['P2']} P3 {v['P3']} P4 {v['P4']} Z {v['Z']} (podklad {v['podklad_px']} px) nasadené {v['nasadene']} koniec {v['koniec']}", flush=True)
        ctx.close()
    prehliadac.close()
srv.shutdown()
json.dump(vysledky, open(args.out, "w"), ensure_ascii=False, indent=1)
