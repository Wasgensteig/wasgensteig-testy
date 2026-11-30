"""Balík 1.32 – spoločné: vzory časovej osi (aj farba diakritiky t14, t15), meranie triedy diakritika-bez-znamienok,
   kópií znamienok počas animácie a farebných bodov v písmenách."""
import json, os
import numpy as np
D = os.path.dirname(os.path.abspath(__file__))
# text 58 má od 30. 11. 2026 voľbu „nadpis ako posledný“, preto už nie je vzorom „spolu“
VZORY = [("test-zvyraznenie", "vzor-zvyraznenie-udalosti.json"), ("test-zvyraznenie-spolu", "vzor-zvyraznenie-spolu-udalosti.json"),
         ("test-zvyraznenie-nadpis-vsuvka", "vzor-zvyraznenie-nadpis-vsuvka-udalosti.json"),
         ("test-zvyraznenie-nadpis-vsuvka-spolu", "vzor-zvyraznenie-nadpis-vsuvka-spolu-udalosti.json"),
         ("test-zvyraznenie-proza", "vzor-zvyraznenie-proza-udalosti.json"), ("test-poradie-farieb", "vzor-poradie-farieb-udalosti.json"),
         ("test-diakritika", "vzor-diakritika-udalosti.json"), ("test-diakritika-proza", "vzor-diakritika-proza-udalosti.json")]
STOP = "document.querySelectorAll('[data-animacia]').forEach(a => a.wasgSleduje && a.wasgSleduje.disconnect()); WasgensteigAnimacia.ukazVsetko();"
JS_PLAN = """() => { const a = document.querySelector('article[data-animacia]'); if (a.wasgSleduje) a.wasgSleduje.disconnect();
  WasgensteigAnimacia.ukazVsetko();
  return WasgensteigAnimacia.plan(a).kroky.filter(k => k.d && !/zmazanie/.test(k.popis)).map(k => [k.t / 1000, (k.t + k.d) / 1000, k.popis]); }"""
def druh(po):
    if po.startswith(("dopísaný", "text")): return "text"
    if po.startswith("stríška"): return "striska"
    if po.startswith("zvýraznenie"): return "zvyraznenie"
    if po.startswith("znamienka"): return "diakritika"
    return "ciara"
def porovnaj(kroky, vzor_subor, meno, vypis=print):
    """vráti (počet udalostí vzoru, webu, najväčší rozdiel času v s, zhoda druhov); próza: zalomenie podľa webu"""
    v = json.load(open(os.path.join(D, "vzory", vzor_subor)))["udalosti"]
    web = []
    for t0, t1, po in kroky:
        web.append((t0, t1, druh(po), po))
        if " + zvýraznenie spolu s textom: " in po:
            for n in po.split(" + zvýraznenie spolu s textom: ")[1].split(", "): web.append((t0, t1, "zvyraznenie", "(s textom) " + n))
    mx, druhy = 0.0, len(v) == len(web)
    for a, w in zip(v, web):
        mx = max(mx, abs(a["t0"] - w[0]), abs(a["t1"] - w[1])); druhy = druhy and a["druh"] == w[2]
    vypis(f"{meno}: udalostí vzor {len(v)}, web {len(web)}, druhy {'zhodné' if druhy else 'INÉ'}, najväčší rozdiel času {mx:.4f} s")
    if not druhy or (mx > 0.002 and "proza" not in vzor_subor) or "diakritika" in vzor_subor:
        for i in range(max(len(v), len(web))):
            a = v[i] if i < len(v) else None; w = web[i] if i < len(web) else None
            vypis(f"    {(a['druh'] + ' %.3f–%.3f %s' % (a['t0'], a['t1'], a.get('farba', ''))) if a else '-':40} | {('%s %.3f–%.3f %s' % (w[2], w[0], w[1], w[3][:50])) if w else '-'}")
    return len(v), len(web), mx, druhy

# trieda diakritika-bez-znamienok (CSS 1.33): polohy všetkých textových uzlov s triedou na článku a bez nej,
# rámiky čiernych písmen s farebným znamienkom (farba podľa úseku: 0 rumelka, 1 medenka, 2 lazurit)
JS_BEZ = """(zapnut) => { if (window.WasgensteigAnimacia) { """ + STOP + """ }
  const a = document.querySelector('article'); const r = document.createRange();
  const polohy = () => { const w = document.createTreeWalker(a, NodeFilter.SHOW_TEXT), q = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) { r.selectNodeContents(n); for (const x of r.getClientRects()) if (x.width) q.push(x.left, x.top, x.right); } return q; };
  const p0 = polohy(); a.classList.add('diakritika-bez-znamienok'); const p1 = polohy(); if (!zapnut) a.classList.remove('diakritika-bez-znamienok');
  let odch = p0.length === p1.length ? 0 : 1e9; p0.forEach((x, i) => { odch = Math.max(odch, Math.abs(x - p1[i])); });
  const pis = [];
  for (const el of a.querySelectorAll('.diakritika')) {
    if (el.closest('.preciarknute, s, del, ins.vsuvka, .farba-cervena, .farba-zelena, .farba-modra')) continue;
    const f = el.classList.contains('znacka-zelena') ? 1 : el.classList.contains('znacka-modra') ? 2 : 0;
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (n.parentNode.closest('.preciarknute, s, del, ins.vsuvka, .farba-cervena, .farba-zelena, .farba-modra')) continue;
      for (let k = 0; k < n.nodeValue.length; k++) { const c = n.nodeValue[k], d = c.normalize('NFD');
        if (d.length < 2 || /[\\u0327\\u0328]/.test(d)) continue;
        r.setStart(n, k); r.setEnd(n, k + 1); const q = [...r.getClientRects()].filter(x => x.width)[0];
        if (q) pis.push([q.left + scrollX, q.top + scrollY, q.right + scrollX, q.bottom + scrollY, c, f]); } } }
  return { palety: CSS.supports('font-palette', 'normal'), maska: CSS.supports('mask-image', 'linear-gradient(#000, #000)') || CSS.supports('-webkit-mask-image', 'linear-gradient(#000, #000)'),
           uzlov: p0.length / 3, odchylka: odch, pismena: pis, trieda: a.classList.contains('diakritika-bez-znamienok') }; }"""
PALETA = [(0xA7, 0x39, 0x23), (0x1E, 0x73, 0x59), (0x3A, 0x5A, 0xA1)]
def farebne_body(img, pismena, mierka):
    """v rámikoch písmen: počet sýtych bodov a ich priemerná farba pre každú paletu"""
    A = np.asarray(img.convert("RGB")).astype(np.int16); out = {0: [0, []], 1: [0, []], 2: [0, []]}
    for l, t, r, b, c, f in pismena:
        x0, y0, x1, y1 = (int(round(v * mierka)) for v in (l, t, r, b))
        x0 -= int(mierka * 4); x1 += int(mierka * 4)   # znamienko môže presahovať posun pera (ľ, ť, Ľ)
        reg = A[max(0, y0):max(0, y1), max(0, x0):max(0, x1)].reshape(-1, 3)
        if not len(reg): continue
        sat = reg[(reg.max(axis=1) - reg.min(axis=1)) > 50]
        out[f][0] += len(sat)
        if len(sat): out[f][1].append(sat.mean(axis=0))
    return {f: (n, tuple(int(x) for x in np.mean(m, axis=0)) if m else None) for f, (n, m) in out.items()}
def vyhodnot_bez(meno, x, img_bez, img_s, mierka, vypis=print):
    """x: výsledok JS_BEZ; img_bez: snímka bez triedy, img_s: s triedou"""
    a = farebne_body(img_bez, x["pismena"], mierka); b = farebne_body(img_s, x["pismena"], mierka)
    ok = x["odchylka"] < 0.01 and all(b[f][0] <= 2 for f in b) and all(a[f][0] > 20 for f in a if any(p[5] == f for p in x["pismena"]))
    vypis(f"{meno} {'OK ' if ok else 'ZLE'} font-palette {x['palety']}, maska {x['maska']}, textových úsekov {x['uzlov']:.0f}, "
          f"posun písmen s triedou {x['odchylka']:.4f} px, písmen so znamienkom {len(x['pismena'])}")
    for f, nazov in enumerate(("rumelka", "medenka", "lazurit")):
        vypis(f"    {nazov} #%02X%02X%02X: farebných bodov bez triedy {a[f][0]} (priemer {a[f][1]}), s triedou {b[f][0]}" % PALETA[f])
    return 0 if ok else 1

# kópie znamienok: uprostred kroku „znamienka“ odkryje všetky kópie aktívnej opravy (stav 1 celý) a vráti ich rámiky
def js_kopie(tau, posun=False):
    return """() => { const a = document.querySelector('article[data-animacia]'); if (a.wasgSleduje) a.wasgSleduje.disconnect();
  %s const i = WasgensteigAnimacia.pretoc(a, %d); const out = [], r = document.createRange();
  for (const v of document.querySelectorAll('.animacia-znamienka')) { if (v.style.display === 'none') continue;
    for (const c of v.children) { c.style.visibility = ''; c.style.maskImage = 'none'; c.style.webkitMaskImage = 'none';
      r.selectNodeContents(c.firstChild); const q = r.getBoundingClientRect(); out.push([q.left + scrollX, q.top + scrollY, q.right + scrollX, q.bottom + scrollY, c.textContent]); } }
  return { popis: i ? i.popis : null, kopie: out }; }""" % ("a.scrollIntoView();" if posun else "", tau * 1000)
JS_KROKY_ZN = """() => { const a = document.querySelector('article[data-animacia]'); if (a.wasgSleduje) a.wasgSleduje.disconnect(); WasgensteigAnimacia.ukazVsetko();
  return WasgensteigAnimacia.plan(a).kroky.filter(k => k.d && /^znamienka/.test(k.popis)).map(k => [(k.t + k.d / 2) / 1000, k.popis]); }"""
def vyhodnot_kopie(meno, x, img_kopie, img_hotovy, mierka, vypis=print):
    """rozdiel bodov v rámikoch písmien: kópie odkryté (stav 1) oproti hotovému textu (stav 2)"""
    A = np.asarray(img_kopie.convert("RGB")).astype(np.int16); B = np.asarray(img_hotovy.convert("RGB")).astype(np.int16)
    mx, n, zle = 0, 0, []
    for l, t, r, b, c in x["kopie"]:
        x0, y0, x1, y1 = (int(round(v * mierka)) for v in (l, t, r, b))
        if x0 < 0 or y0 < 0 or y1 > min(A.shape[0], B.shape[0]) or x1 > min(A.shape[1], B.shape[1]): continue
        d = np.abs(A[y0:y1, x0:x1] - B[y0:y1, x0:x1]).max(axis=2)
        n += 1; mx = max(mx, int(d.max())); vel = int((d > 64).sum())
        if vel: zle.append((c, int(d.max()), vel))
    # najviac 2 body nad 64 v písmene = vyhladzovanie na hranici orezania (znamienko tesne pri písmene, napr. ť)
    ok = n == len(x["kopie"]) and all(v <= 2 for c, m, v in zle)
    vypis(f"{meno} {'OK ' if ok else 'ZLE'} {x['popis']}: kópií {len(x['kopie'])}, porovnaných {n}, najväčší rozdiel bodu {mx}, písmená s bodmi nad 64 (znak, max, počet): {zle}")
    return 0 if ok else 1

def js_kopie_k(k, posun=False):
    """ako js_kopie, ale uprostred k-teho kroku „znamienka“ podľa plánu v prehliadači (zalomenie prózy podľa neho)"""
    return """() => { const a = document.querySelector('article[data-animacia]'); if (a.wasgSleduje) a.wasgSleduje.disconnect(); WasgensteigAnimacia.ukazVsetko();
  const kr = WasgensteigAnimacia.plan(a).kroky.filter(k => k.d && /^znamienka/.test(k.popis)); if (%d >= kr.length) return null;
  const tau = kr[%d].t + kr[%d].d / 2; %s const i = WasgensteigAnimacia.pretoc(a, tau); const out = [], r = document.createRange();
  for (const v of document.querySelectorAll('.animacia-znamienka')) { if (v.style.display === 'none') continue;
    for (const c of v.children) { c.style.visibility = ''; c.style.maskImage = 'none'; c.style.webkitMaskImage = 'none';
      r.selectNodeContents(c.firstChild); const q = r.getBoundingClientRect(); out.push([q.left + scrollX, q.top + scrollY, q.right + scrollX, q.bottom + scrollY, c.textContent]); } }
  return { popis: i ? i.popis : null, tau: tau / 1000, kopie: out }; }""" % (k, k, k, "a.scrollIntoView();" if posun else "")
def js_pretoc_k(k, posun=False):
    """skutočný stav animácie uprostred k-teho kroku „znamienka“ (na snímku)"""
    return """() => { const a = document.querySelector('article[data-animacia]'); if (a.wasgSleduje) a.wasgSleduje.disconnect(); WasgensteigAnimacia.ukazVsetko();
  const kr = WasgensteigAnimacia.plan(a).kroky.filter(k => k.d && /^znamienka/.test(k.popis)); if (%d >= kr.length) return null;
  %s const i = WasgensteigAnimacia.pretoc(a, kr[%d].t + kr[%d].d / 2); return i ? i.popis : null; }""" % (k, "a.scrollIntoView();" if posun else "", k, k)
JS_HOTOVY = "() => { " + STOP + " return 'hotový text'; }"
