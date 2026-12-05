"""Balík 1.37.1 (Grafika, 5. 12. 2026): CSS 1.37 a skript 1.28 na webe.
   (1) znak „píše sa spolu“ (variant A): oblúčik od stredu písmena pred značkou po stred písmena za ňou, konce 0,13 em
       pod účiarím (pod podčiarknutím 0,275 em), hĺbka 0,16 em, čiara 0,05 em (t31 vo veršoch, t32 v próze);
       kreslí ho maska SVG (mask-image) – snímka ukáže, či ho prehliadač naozaj nakreslí a kde; časová os t31
       oproti vzoru modulu vzor-spolu-udalosti.json;
   (2) skript 1.28 nemení stránku pri meraní: stránka s MutationObserver, ktorý volá uprav(), ho zavolá najviac raz;
   (3) výška čiary, logo a znak oddelene ako v 1.36 (vzor136)."""
import json, os
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__))
SPOLU = ["/sk/texty/test-spolu/", "/sk/texty/test-spolu-proza/"]
FARBY = {"cervena": (167, 57, 35), "zelena": (30, 115, 89), "modra": (58, 90, 161)}
JS_SPOLU = """() => { const a = document.querySelector('article'); if (a.wasgSleduje) a.wasgSleduje.disconnect();
  window.WasgensteigAnimacia && WasgensteigAnimacia.ukazVsetko();
  const V = window.WasgensteigVsuvka, r = document.createRange();
  const novaZonda = () => { const z = document.createElement('span'); z.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; return z; };
  const blokEl = el => el.closest('p, h1, li, .vers') || el.parentNode;
  const textPred = el => { const tw = document.createTreeWalker(blokEl(el), NodeFilter.SHOW_TEXT); let n, p = null;
    while ((n = tw.nextNode())) { if (el.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_PRECEDING && /\\S/.test(n.data.replace(/\\u00a0/g, ' '))) p = n; } return p; };
  const vrch = (n, j) => { r.setStart(n, j); r.setEnd(n, j + 1); return r.getClientRects()[0].top; };
  // účiarie: zonda pred prvkom; ak zmení riadok (miesto zlomu v odseku do bloku), zonda na začiatku bloku a posun od
  // vrchu jeho prvého písmena prenesený na posledné písmeno pred prvkom
  const ucarie = el => { const q0 = el.getClientRects()[0], z = novaZonda(); el.parentNode.insertBefore(z, el);
    const b = z.getBoundingClientRect().bottom, q1 = el.getClientRects()[0]; z.remove();
    if (Math.abs(q0.left - q1.left) < 0.01 && Math.abs(q0.top - q1.top) < 0.01) return b;
    const tw = document.createTreeWalker(blokEl(el), NodeFilter.SHOW_TEXT); let n0 = tw.nextNode(); while (n0 && !n0.data.trim()) n0 = tw.nextNode();
    const z2 = novaZonda(); n0.parentNode.insertBefore(z2, n0); const b0 = z2.getBoundingClientRect().bottom; z2.remove();
    const pr = textPred(el), j = pr.data.replace(/\\s+$/, '').length - 1;
    return vrch(pr, j) + (b0 - vrch(n0, n0.data.search(/\\S/))); };
  const popis = el => { const b = blokEl(el); r.selectNodeContents(b); r.setEndBefore(el); const p = r.toString().replace(/\\s+$/, '').split(/\\s/).pop();
    r.selectNodeContents(b); r.setStartAfter(el); return p + '|' + r.toString().replace(/^\\s+/, '').split(/\\s/)[0]; };
  const znaky = [...a.querySelectorAll('.spolu')].map(el => { const i = V.spoluInfo(el), cs = getComputedStyle(el), bf = getComputedStyle(el, '::before');
    return { popis: popis(el), farba: el.classList.contains('znacka-zelena') ? 'zelena' : el.classList.contains('znacka-modra') ? 'modra' : 'cervena',
      nadpis: !!el.closest('h1'), podc: !!el.closest('.podciarknute'), f: parseFloat(cs.fontSize), base: ucarie(el), info: i,
      tvar: !!el.style.getPropertyValue('--sp-tvar'), zobrazene: bf.display !== 'none', maska: bf.maskImage || bf.webkitMaskImage || '' }; });
  const kroky = WasgensteigAnimacia.plan(a).kroky.filter(k => k.d && !/zmazanie/.test(k.popis)).map(k => [k.t / 1000, (k.t + k.d) / 1000, k.popis]);
  return { iw: innerWidth, dpr: devicePixelRatio, verzia: V.verzia, znaky, kroky }; }"""
JS_POZOROVATEL = "() => window.stavPozorovatela()"

def rozbor_spolu(cesta, m):
    """oblúčik zo snímky: rámik bodov farby znaku (krytie z farebnosti ≥ 0,5) v okolí očakávanej polohy"""
    X = np.asarray(Image.open(cesta).convert("RGB")).astype(float); sc = X.shape[1] / m["iw"]
    chroma = X.max(2) - X.min(2); out = []
    for z in m["znaky"]:
        i = z["info"]
        if not i: out.append(dict(z, chyba="spoluInfo null (oblúčik sa nekreslí)")); continue
        f = z["f"]; plna = max(FARBY[z["farba"]]) - min(FARBY[z["farba"]])
        xa, xb = round((i["x0"] - 0.25 * f) * sc), round((i["x1"] + 0.25 * f) * sc)
        ya, yb = round((i["y0"] - 0.12 * f) * sc), round((i["y0"] + i["h"] + 0.2 * f) * sc)
        if ya < 0 or yb > X.shape[0]: out.append(dict(z, chyba="mimo snímky")); continue
        A = np.clip(chroma[ya:yb, xa:xb] / plna, 0, 1) >= 0.5
        if A.sum() < 3: out.append(dict(z, chyba="oblúčik nenakreslený")); continue
        ys, xs = np.nonzero(A)
        l, r, t, b = (xa + xs.min()) / sc, (xa + xs.max() + 1) / sc, (ya + ys.min()) / sc, (ya + ys.max() + 1) / sc
        spodok = ys == ys.max(); xdno = (xa + xs[spodok].mean() + 0.5) / sc
        # tvar: v strednej tretine je oblúčik len dole (vrch farby pod koncami aspoň o hĺbku − hrúbku); obdĺžnik je farebný od vrchu
        xm0, xm1 = round(((i["x0"] * 2 + i["x1"]) / 3) * sc) - xa, round(((i["x0"] + i["x1"] * 2) / 3) * sc) - xa
        stred = A[:, max(xm0, 0):max(xm1, xm0 + 1)]
        vrch_stredu = (ya + np.nonzero(stred.any(1))[0].min()) / sc if stred.any() else None
        out.append(dict(z, l=l, r=r, t=t, b=b, xdno=xdno, vrch_stredu=vrch_stredu))
    return out

def vyhodnot_spolu(meno, vys, out):
    """oblúčik: konce 0,13 em pod účiarím (pod podčiarknutím 0,275 em) ± 0,02 em, hĺbka 0,16 em, hrúbka 0,05 em (spoluInfo);
       nakreslený rámik oproti spoluInfo ± 1 px (ľavý a pravý okraj, vrch, spodok), dno v strede ± 1 px"""
    zle = 0
    for z in vys:
        if "chyba" in z: zle += 1; out(f"{meno} {z['popis']}: {z['chyba']}"); continue
        i, f = z["info"], z["f"]; r = []
        y_exp = 0.275 if z["podc"] else 0.13
        ok_i = abs((i["y0"] - z["base"]) / f - y_exp) <= 0.02 and abs(i["h"] / f - 0.16) < 0.002 and abs(i["hrubka"] / f - 0.05) < 0.001
        hr = i["hrubka"]
        exp = (i["x0"] - hr / 2, i["x1"] + hr / 2, i["y0"] - hr / 2, i["y0"] + i["h"] + hr / 2)
        d = [z["l"] - exp[0], z["r"] - exp[1], z["t"] - exp[2], z["b"] - exp[3]]
        ok_o = max(abs(x) for x in d) <= 1.0
        ok_d = abs(z["xdno"] - (i["x0"] + i["x1"]) / 2) <= 1.0
        vs = z.get("vrch_stredu"); ok_t = vs is not None and vs - i["y0"] >= 0.6 * i["h"] - 1.0
        zle += (not ok_i) + (not ok_o) + (not ok_d) + (not ok_t)
        r.append(f"{f:.0f} px {z['farba']}{' nadpis' if z['nadpis'] else ''}{' podčiarknuté' if z['podc'] else ''}")
        r.append(f"dĺžka {(i['x1'] - i['x0']) / f:.3f} em, konce {(i['y0'] - z['base']) / f:.3f} em pod účiarím{'' if ok_i else ' ←'}")
        r.append("rámik zo snímky − spoluInfo " + "/".join(f"{x:+.2f}" for x in d) + f" px{'' if ok_o else ' ←'}")
        r.append(f"dno {z['xdno'] - (i['x0'] + i['x1']) / 2:+.2f} px od stredu{'' if ok_d else ' ←'}")
        r.append("tvar oblúčika" if ok_t else "← NIE JE OBLÚČIK (farba aj hore v strede, maska tvaru sa nepoužila)")
        out(f"{meno} {z['popis']}: " + "; ".join(r))
    return zle

def vyhodnot_kroky(meno, kroky, out, vzor="vzor-spolu-udalosti.json", znacka="spolu", predpona="spolu:", tol=0.002):
    """časová os oproti vzoru modulu (začiatok a koniec každej udalosti ± 2 ms)"""
    v = json.load(open(os.path.join(D, vzor)))["udalosti"]
    if len(v) != len(kroky):
        out(f"{meno} časová os: {len(kroky)} krokov, vzor {len(v)} ← " + "; ".join(f"{a:.2f}–{b:.2f} {p}" for a, b, p in kroky)); return 1
    zle = 0; r = []
    for (a, b, p), u in zip(kroky, v):
        d = max(abs(a - u["t0"]), abs(b - u["t1"])); ok = d <= tol + 1e-9; zle += not ok
        sedi = (u.get("znacka") == znacka) == p.startswith(predpona); zle += not sedi
        r.append(f"{a:.2f}–{b:.2f} {p}" + ("" if ok and sedi else f" ← vzor {u['t0']:.2f}–{u['t1']:.2f} {u.get('znacka', u['druh'])} {u['farba']}"))
    out(f"{meno} časová os ({len(kroky)} krokov): " + ("ako vzor modulu" if not zle else "INÁ") + ": " + "; ".join(r))
    return zle

def vyhodnot_pozorovatela(meno, m, out):
    """skript 1.28: pozorovateľ DOM, ktorý volá uprav(), sa zavolá najviac dvakrát (vloženie meracieho prvku)"""
    ok = m["volania"] <= 2 and m["meracov"] == 1
    out(f"{meno} pozorovateľ DOM (skript {m['verzia']}): uprav() zavolaný {m['volania']}-krát, zmien {m['mutacie']}, pridané {m['pridane']}, "
        f"meracích prvkov {m['meracov']}" + ("  OK" if ok else "  ← stránka sa mení dookola"))
    return 0 if ok else 1
