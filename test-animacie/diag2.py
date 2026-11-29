"""WebKit: porovnanie dvoch spôsobov masky vsuvky (rozšírený rámik / no-clip) a poloha zmeny podkladu."""
import base64, functools, http.server, io, sys, threading
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT, PORT, ENGINE = sys.argv[1], int(sys.argv[2]), sys.argv[3]


class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
SEEK = """([tau, noclip]) => { const A = WasgensteigAnimacia, cl = document.querySelector('[data-animacia]'); A.ukazVsetko(); A.REZIM.noclip = noclip;
  const p = A.plan(cl, true); let info = null;
  for (const k of p.kroky) { if (tau < k.t) break; const q = k.d ? Math.min(1, (tau - k.t) / k.d) : 1, e = k.d ? A.priebeh(q) : 1;
    k.f(e); if (k.d && q < 1 && k.okraj) info = {okraj: k.okraj(e), popis: k.popis}; }
  return info; }"""
PLAN = """() => { const A = WasgensteigAnimacia, cl = document.querySelector('[data-animacia]'); A.ukazVsetko();
  const p = A.plan(cl, true); return p.kroky.map(k => ({t: k.t, d: k.d, popis: k.popis, okraj: !!k.okraj})); }"""
VYPNI = """() => { const st = document.createElement('style'); st.id = 'bez-oprav';
  st.textContent = 'del, s, .preciarknute { background-image: none !important; } ins.vsuvka, .farba-cervena, .farba-zelena, .farba-modra { visibility: hidden !important; }';
  document.head.appendChild(st); }"""
ZAPNI = "() => { const st = document.getElementById('bez-oprav'); if (st) st.remove(); }"


def snimka(page):
    return np.asarray(Image.open(io.BytesIO(page.locator("article").screenshot(animations="disabled"))).convert("RGB")).astype(np.int16)


def png_b64(arr):
    b = io.BytesIO(); Image.fromarray(arr.astype(np.uint8)).save(b, "PNG"); return base64.b64encode(b.getvalue()).decode()


with sync_playwright() as p:
    br = getattr(p, ENGINE).launch()
    for dpr in (2.0, 2.75):
        page = br.new_context(viewport={"width": 390, "height": 1600}, device_scale_factor=dpr, reduced_motion="reduce").new_page()
        for c in (19, 32, 99):
            page.goto(f"http://127.0.0.1:{PORT}/anim/t{c}.html")
            page.wait_for_function("() => window.WasgensteigAnimacia && document.fonts.status === 'loaded'")
            page.wait_for_timeout(900)
            F = snimka(page)
            page.evaluate(VYPNI); B = snimka(page); page.evaluate(ZAPNI)
            kroky = page.evaluate(PLAN)
            zm = next(k for k in kroky if k["popis"] == "spätné zmazanie")
            for noclip in (False, True):
                page.evaluate(SEEK, [zm["t"], noclip]); S = snimka(page)
                d = np.abs(F - S).max(axis=2)
                # kreslenie vsuviek: v polovici textu vsuvky má byť vľavo od hrany ako F, vpravo ako začiatok kroku
                zle = 0
                for k in kroky:
                    if k["d"] and k["okraj"] and (k["popis"].startswith("text:") or k["popis"].startswith("stríška:")):
                        page.evaluate(SEEK, [k["t"] + 0.01, noclip]); S0 = snimka(page)
                        info = page.evaluate(SEEK, [k["t"] + k["d"] + 0.01, noclip]); S1 = snimka(page)
                        # po dokončení kroku má byť vsuvka celá (rozdiel voči F len tam, kde ešte nie sú ďalšie opravy)
                        zle += 0
                print(f"{c}@{dpr:g} noclip={noclip}: nasadené px {int((d > 0).sum())} max {int(d.max())}", flush=True)
            # koniec (po všetkom) s noclip
            page.evaluate(SEEK, [10 ** 6, True]); S = snimka(page)
            print(f"   koniec noclip: {int((np.abs(F - S).max(axis=2) > 0).sum())}", flush=True)
            # pôvodný text s noclip
            pov = next(k for k in kroky if k["popis"] == "pôvodný text")["t"]
            page.evaluate(SEEK, [pov + 100, True]); S = snimka(page)
            print(f"   pôvodný noclip vs B: {int((np.abs(B - S).max(axis=2) > 0).sum())}", flush=True)
            # vsuvka v polovici kreslenia textu (noclip): vidno ju vôbec? porovnaj stav po kroku s F v oblasti vsuvky
            for k in kroky:
                if k["d"] and k["okraj"] and k["popis"].startswith("text:"):
                    page.evaluate(SEEK, [k["t"] + k["d"], True]); S1 = snimka(page)
                    page.evaluate(SEEK, [k["t"], True]); S0 = snimka(page)
                    zmena = int((np.abs(S1 - S0).max(axis=2) > 0).sum())
                    print(f"   {k['popis']}: pribudlo px {zmena}", flush=True)
                    break
            if c == 99:
                vnutri = np.zeros(F.shape[:2], bool)
                for r in page.evaluate("""() => { const a = document.querySelector('article').getBoundingClientRect();
                    return [...document.querySelectorAll('article .zvyraznene')].flatMap(e => [...e.getClientRects()].map(r => [r.left - a.left, r.top - a.top, r.right - a.left, r.bottom - a.top])); }"""):
                    vnutri[max(0, int(r[1] * dpr)):int(r[3] * dpr), max(0, int(r[0] * dpr)):int(r[2] * dpr)] = True
                pod = np.zeros(F.shape[:2], bool)
                for farba in ((0xF3, 0xE3, 0xE0), (0xE0, 0xEB, 0xE8), (0xE3, 0xE8, 0xF2)):
                    pod |= (np.abs(F - np.array(farba)).max(axis=2) <= 1)
                pod &= vnutri
                for noclip in (False, True):
                    for tau in (zm["t"] + 1, zm["t"] + 500, pov + 100):
                        page.evaluate(SEEK, [tau, noclip]); S = snimka(page)
                        dd = (np.abs(S - F).max(axis=2) > 0) & pod
                        yy, xx = np.nonzero(dd)
                        miesta = []
                        for y, x in list(zip(yy, xx))[:4]:
                            el = page.evaluate("([x, y]) => { const a = document.querySelector('article').getBoundingClientRect(); const e = document.elementFromPoint(a.left + x, a.top + y); return e ? e.tagName + '.' + e.className + ' «' + e.textContent.slice(0, 20) + '»' : null; }", [float(x) / dpr, float(y) / dpr])
                            miesta.append((int(y), int(x), list(map(int, F[y, x])), list(map(int, S[y, x])), el))
                        print(f"   podklad noclip={noclip} t={tau:.0f}: {int(dd.sum())} px {miesta}", flush=True)
                        if dd.any() and dpr == 2.75 and not noclip and tau == zm["t"] + 1:
                            y, x = int(yy[0]), int(xx[0])
                            cr = lambda A: A[max(0, y - 12):y + 12, max(0, x - 12):x + 12]
                            print("   OBR_F", png_b64(cr(F)), flush=True)
                            print("   OBR_S", png_b64(cr(S)), flush=True)
    br.close()
srv.shutdown()
