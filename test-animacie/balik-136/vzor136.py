"""Balík 1.36 (Grafika, 5. 12. 2026): CSS 1.36 a skript 1.26 na webe.
   (1) výška čiary prečiarknutia meraním (variant B): stred čiary 0,215 em nad účiarím pri 16 – 100 px, obyčajný
       rez aj kurzíva (stránka /meranie-skrtu/), aj v logu v hlavičke (porovnanie so súborom Grafiky);
   (2) znak „píše sa oddelene“ (variant A): poloha a dĺžka čiary (t29 vo veršoch, t30 v próze), --oddelenie-x
       oproti hodnotám zo špecifikácie a časová os animácie oproti vzoru modulu vzor-oddelene-udalosti.json.
   Spoločné pre Playwright (chromium, firefox, webkit), Safari na Macu a iOS simulátor."""
import json, os
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__))
STRED = 0.215                      # stred čiary nad účiarím (em)
SADY = ["/meranie-skrtu/?sada=1", "/meranie-skrtu/?sada=2", "/meranie-skrtu/?sada=3"]
JS_SKRT = "() => window.zmeraj()"
ODDELENE = ["/sk/texty/test-oddelene/", "/sk/texty/test-oddelene-proza/"]
# posun stredu čiary od hranice písmen (em), špecifikácia 1.36, oddiel 4
OCAKAVANE_X = {"k|sebe.": 0.0195, "nie|je": -0.0225}
FARBY = {"cervena": (167, 57, 35), "zelena": (30, 115, 89), "modra": (58, 90, 161)}
JS_ODDELENE = """() => { const a = document.querySelector('article'); if (a.wasgSleduje) a.wasgSleduje.disconnect();
  window.WasgensteigAnimacia && WasgensteigAnimacia.ukazVsetko();
  const V = window.WasgensteigVsuvka, r = document.createRange();
  // účiarie: zonda nulovej veľkosti pred znakom; v odseku do bloku môže zonda (atomický prvok) pridať miesto zlomu a riadok
  // sa zmení – vtedy zonda na začiatku odseku a posun od vrchu rámika jeho prvého písmena, prenesený na písmeno pred znakom
  const novaZonda = () => { const z = document.createElement('span'); z.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; return z; };
  const vrchZnaku = (n, j) => { r.setStart(n, j); r.setEnd(n, j + 1); return r.getClientRects()[0].top; };
  const zonda = el => { const q0 = el.getClientRects()[0], z = novaZonda(); el.parentNode.insertBefore(z, el);
    const b = z.getBoundingClientRect().bottom, q1 = el.getClientRects()[0]; z.remove();
    if (Math.abs(q0.left - q1.left) < 0.01 && Math.abs(q0.top - q1.top) < 0.01) return b;
    const pr = el.previousSibling, blok = el.closest('p, h1, li, .vers'), tw = document.createTreeWalker(blok, NodeFilter.SHOW_TEXT); let n0 = tw.nextNode();
    while (n0 && !n0.data.trim()) n0 = tw.nextNode();
    const z2 = novaZonda(); n0.parentNode.insertBefore(z2, n0); const b0 = z2.getBoundingClientRect().bottom; z2.remove();
    return vrchZnaku(pr, pr.data.length - 1) + (b0 - vrchZnaku(n0, n0.data.search(/\\S/))); };
  const popis = el => { const b = el.closest('p, h1, li, .vers') || el.parentNode; r.selectNodeContents(b); r.setEndBefore(el); const p = r.toString().split(/\\s/).pop();
    r.selectNodeContents(b); r.setStartAfter(el); return p + '|' + r.toString().split(/\\s/)[0]; };
  const znaky = [...a.querySelectorAll('.oddelene')].map(el => { const i = V.oddelenieInfo(el), cs = getComputedStyle(el);
    return { popis: popis(el), farba: el.classList.contains('znacka-zelena') ? 'zelena' : el.classList.contains('znacka-modra') ? 'modra' : 'cervena',
      nadpis: !!el.closest('h1'), f: parseFloat(cs.fontSize), base: zonda(el), x: i.x, y0: i.y0, y1: i.y1, hrubka: i.hrubka, dlzka: i.dlzka, em: i.em,
      od_x: parseFloat(el.style.getPropertyValue('--oddelenie-x')), vyska_ciary: el.style.getPropertyValue('--vyska-ciary') }; });
  const kroky = WasgensteigAnimacia.plan(a).kroky.filter(k => k.d && !/zmazanie/.test(k.popis)).map(k => [k.t / 1000, (k.t + k.d) / 1000, k.popis]);
  return { iw: innerWidth, dpr: devicePixelRatio, sy: scrollY, verzia: V.verzia, znaky, kroky }; }"""
# posunie stránku tak, aby bol prvý znak (nadpis) hore – snímka obrazovky na iOS je len okno
JS_HORE = "window.scrollTo(0, 0); 'ok'"

def _obr(cesta):
    return np.asarray(Image.open(cesta).convert("RGB")).astype(float)

def rozbor_skrtu(cesta, m):
    """stred a hrúbka každej čiary z obrázka (krytie z kanála G proti bielemu podkladu, čiara cez medzery bez písmen)"""
    X = _obr(cesta); sc = X.shape[1] / m["iw"]; out = []
    for c in m["ciary"]:
        f = c["f"]; x0, x1 = round((c["x0"] + 2) * sc), round((c["x1"] - 2) * sc)
        y0, y1 = max(0, round((c["base"] - 0.6 * f) * sc)), round((c["base"] + 0.1 * f) * sc)
        if y1 > X.shape[0] or x1 > X.shape[1]: out.append(dict(c, chyba="mimo snímky")); continue
        A = np.clip((255 - X[y0:y1, x0:x1, 1]) / (255 - 57), 0, 1).mean(1)   # krytie riadkov
        if A.sum() < 0.2: out.append(dict(c, chyba="čiara nenájdená")); continue
        ys = np.arange(y0, y1) + 0.5
        stred = (ys * A).sum() / A.sum() / sc
        vc = float(str(c["vyska_ciary"]).replace("em", "") or 0.767)   # stred podľa rozloženia: vrch prvku + --vyska-ciary + 0,025 em
        out.append(dict(c, stred_em=(c["base"] - stred) / f, hrubka_em=A.sum() / sc / f, odchylka_px=(c["base"] - stred) - STRED * f,
                        rozlozenie_em=(c["base"] - c["top"]) / f - vc - 0.025))
    return out

def vyhodnot_skrt(meno, vys, out, tol_px=0.75):
    """stred čiary 0,215 em: (a) podľa rozloženia (vrch prvku + --vyska-ciary zo skriptu + 0,025 em) najviac 0,002 em od 0,215;
       (b) nakreslený (snímka) najviac 0,01 em alebo tol_px – Chromium kladie pás pozadia na celé px CSS (poloha aj hrúbka),
       odchýlka tak môže byť až 0,75 px aj pri správnej hodnote"""
    zle = 0
    for rez in ("r", "i"):
        r = []; rl = []
        for c in [v for v in vys if v["rez"] == rez]:
            if "chyba" in c: zle += 1; r.append(f"{c['f']:.0f} px {c['chyba']}"); continue
            tol = max(0.01 * c["f"], tol_px); ok = abs(c["odchylka_px"]) <= tol; zle += not ok
            okr = abs(c["rozlozenie_em"] - STRED) <= 0.002; zle += not okr
            r.append(f"{c['f']:.0f}: {c['stred_em']:.3f}{'' if ok else ' ←'}")
            rl.append(abs(c["rozlozenie_em"] - STRED))
        if rl: out(f"{meno} {'obyčajný rez' if rez == 'r' else 'kurzíva'}: stred podľa rozloženia najviac {max(rl):.4f} em od 0,215" + ("" if max(rl) <= 0.002 else " ←"))
        nl = [c for c in vys if c["rez"] == rez and c.get("nad_liniou")]
        info = (f"; --vyska-ciary {nl[0]['vyska_ciary']} – {nl[-1]['vyska_ciary']}" if nl else "; bez skriptu (--vyska-ciary z CSS)")
        out(f"{meno} {'obyčajný rez' if rez == 'r' else 'kurzíva'}: stred čiary nad účiarím (em) " + ", ".join(r) + info)
    hr = [c["hrubka_em"] for c in vys if "hrubka_em" in c]
    if hr: out(f"{meno}: hrúbka čiary {min(hr):.3f} – {max(hr):.3f} em")
    out(f"{meno} výška čiary: " + ("OK" if not zle else f"chýb {zle}"))
    return zle

def rozbor_oddelenia(cesta, m):
    """čiara znaku oddelene z obrázka: stred x, vrch a spodok voči účiariu (krytie z farebnosti, čierne aj sivé nič)"""
    X = _obr(cesta); sc = X.shape[1] / m["iw"]; sy = m.get("sy", 0); out = []
    chroma = X.max(2) - X.min(2)
    for z in m["znaky"]:
        f = z["f"]; plna = max(FARBY[z["farba"]]) - min(FARBY[z["farba"]])
        base = z["base"]
        xa, xb = round((z["x"] - 0.2 * f) * sc), round((z["x"] + 0.2 * f) * sc)
        ya, yb = round((base - 0.5 * f) * sc), round((base + 0.2 * f) * sc)
        if ya < 0 or yb > X.shape[0]: out.append(dict(z, chyba="mimo snímky")); continue
        A = np.clip(chroma[ya:yb, xa:xb] / plna, 0, 1); c = A.sum(0)
        if c.sum() < 1: out.append(dict(z, chyba="čiara nenájdená")); continue
        xs = np.arange(xa, xb) + 0.5; xc = (xs * c).sum() / c.sum()
        ka, kb = int(np.floor(xc - 0.5 * z["hrubka"] * sc - 1)), int(np.ceil(xc + 0.5 * z["hrubka"] * sc + 1))
        ya2, yb2 = round((base - 1.15 * f) * sc), round((base + 0.45 * f) * sc)
        R = np.clip(chroma[max(ya2, 0):yb2, ka:kb] / plna, 0, 1).max(1)
        riadky = np.nonzero(R >= 0.5)[0]
        if not len(riadky): out.append(dict(z, chyba="čiara nenájdená")); continue
        # okraje s krytím: prvý a posledný riadok podľa podielu
        vrch = (max(ya2, 0) + riadky[0] + (1 - R[riadky[0]])) / sc
        spodok = (max(ya2, 0) + riadky[-1] + R[riadky[-1]]) / sc
        out.append(dict(z, x_obr=xc / sc, vrch_em=(base - vrch) / f, spodok_em=(spodok - base) / f))
    return out

def vyhodnot_oddelenie(meno, vys, out, vzor=True):
    """čiara 0,95 em nad a 0,25 em pod účiarím (± 0,02 em alebo 1 px), stred na oddelenieInfo.x (± 0,5 px);
       info y0, y1 a hrúbka podľa pravidla; --oddelenie-x pri k|sebe a nie|je ako v module (± 0,004 em)"""
    zle = 0
    for z in vys:
        f = z["f"]; tol = max(0.02 * f, 1.0); r = []
        if "chyba" in z: zle += 1; out(f"{meno} {z['popis']}: {z['chyba']}"); continue
        ok_v = abs(z["vrch_em"] - 0.95) * f <= tol and abs(z["spodok_em"] - 0.25) * f <= tol
        ok_x = abs(z["x_obr"] - z["x"]) <= 0.5
        ok_i = abs((z["base"] - z["y0"]) / f - 0.95) < 0.03 and abs((z["y1"] - z["base"]) / f - 0.25) < 0.03 and abs(z["hrubka"] / f - 0.05) < 0.001
        exp = OCAKAVANE_X.get(z["popis"]); ok_o = exp is None or abs(z["od_x"] - exp) <= 0.004
        zle += (not ok_v) + (not ok_x) + (not ok_i) + (not ok_o)
        r.append(f"{f:.0f} px {z['farba']}{' nadpis' if z['nadpis'] else ''}")
        r.append(f"čiara {z['vrch_em']:.3f} nad / {z['spodok_em']:.3f} pod{'' if ok_v else ' ←'}")
        r.append(f"stred obr. − info {z['x_obr'] - z['x']:+.2f} px{'' if ok_x else ' ←'}")
        r.append(f"--oddelenie-x {z['od_x']:+.4f} em" + (f" (modul {exp:+.4f}){'' if ok_o else ' ←'}" if exp is not None else ""))
        if not ok_i: r.append(f"info y0/y1/hrúbka mimo pravidla ← {(z['base'] - z['y0']) / f:.3f}/{(z['y1'] - z['base']) / f:.3f}/{z['hrubka'] / f:.3f}")
        out(f"{meno} {z['popis']}: " + "; ".join(r))
    return zle

def vyhodnot_kroky(meno, kroky, out, tol=0.002):
    """časová os animácie t29 oproti vzoru modulu (začiatok a koniec každej udalosti ± 2 ms)"""
    v = json.load(open(os.path.join(D, "vzor-oddelene-udalosti.json")))["udalosti"]
    if len(v) != len(kroky):
        out(f"{meno} časová os: {len(kroky)} krokov, vzor {len(v)} ← " + "; ".join(f"{a:.2f}–{b:.2f} {p}" for a, b, p in kroky)); return 1
    zle = 0; r = []
    for (a, b, p), u in zip(kroky, v):
        d = max(abs(a - u["t0"]), abs(b - u["t1"])); ok = d <= tol + 1e-9; zle += not ok
        druh = u.get("znacka", u["druh"]); sedi = (druh == "oddelenie") == p.startswith("oddelené")
        zle += not sedi
        r.append(f"{a:.2f}–{b:.2f} {p}" + ("" if ok and sedi else f" ← vzor {u['t0']:.2f}–{u['t1']:.2f} {druh} {u['farba']}"))
    out(f"{meno} časová os ({len(kroky)} krokov): " + ("ako vzor modulu" if not zle else "INÁ") + ": " + "; ".join(r))
    return zle
