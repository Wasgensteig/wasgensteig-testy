"""Spoločné pre skúšky balíka 1.30: zoznam stránok so vzormi a porovnanie časovej osi webu so vzorom Grafiky."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
# stránka skúšobného webu → súbor udalostí vzoru (vzory/ v tomto priečinku, z balíka Grafiky 1.30)
VZORY = [("test-zvyraznenie", "vzor-zvyraznenie-udalosti.json"), ("test-zvyraznenie-spolu", "vzor-zvyraznenie-spolu-udalosti.json"),
         ("zabehnuty-system", "vzor-zvyraznenie-spolu-udalosti.json"),
         ("test-zvyraznenie-nadpis-vsuvka", "vzor-zvyraznenie-nadpis-vsuvka-udalosti.json"),
         ("test-zvyraznenie-nadpis-vsuvka-spolu", "vzor-zvyraznenie-nadpis-vsuvka-spolu-udalosti.json"),
         ("test-zvyraznenie-proza", "vzor-zvyraznenie-proza-udalosti.json"), ("test-poradie-farieb", "vzor-poradie-farieb-udalosti.json")]
JS_PLAN = """() => { const a = document.querySelector('article[data-animacia]'); if (a.wasgSleduje) a.wasgSleduje.disconnect();
  WasgensteigAnimacia.ukazVsetko();
  return WasgensteigAnimacia.plan(a).kroky.filter(k => k.d && !/zmazanie/.test(k.popis)).map(k => [k.t / 1000, (k.t + k.d) / 1000, k.popis]); }"""
def druh(po):
    if po.startswith(("dopísaný", "text")): return "text"
    if po.startswith("stríška"): return "striska"
    if po.startswith("zvýraznenie"): return "zvyraznenie"
    return "ciara"
def porovnaj(kroky, vzor_subor, meno, vypis=print):
    """vráti (počet udalostí vzoru, webu, najväčší rozdiel času v s, zhoda druhov)"""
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
    if not druhy or (mx > 0.002 and "proza" not in vzor_subor):
        for i in range(max(len(v), len(web))):
            a = v[i] if i < len(v) else None; w = web[i] if i < len(web) else None
            vypis(f"    {(a['druh'] + ' %.3f–%.3f %s' % (a['t0'], a['t1'], a.get('farba', ''))) if a else '-':40} | {('%s %.3f–%.3f %s' % (w[2], w[0], w[1], w[3][:50])) if w else '-'}")
    return len(v), len(web), mx, druhy

# meranie zvýraznenia (kontrola130.py, safari130.py, ios)
JS_SIRKY = """() => { if (window.WasgensteigAnimacia) { document.querySelectorAll('[data-animacia]').forEach(a => a.wasgSleduje && a.wasgSleduje.disconnect()); WasgensteigAnimacia.ukazVsetko(); } const tr = (el) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), r = document.createRange(), q = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) { r.selectNodeContents(n); for (const x of r.getClientRects()) if (x.width) q.push(x); } return q; }; return [...document.querySelectorAll('.text-telo .vers, .text-telo p:not(.strofa)')].map(v => {
  const q = tr(v);
  const em = parseFloat(getComputedStyle(v).fontSize);
  return { t: v.textContent.slice(0, 30), w: (Math.max(...q.map(x => x.right)) - Math.min(...q.map(x => x.left))) / em, h: v.getBoundingClientRect().height / em }; }); }"""
JS_TVAR = """() => { if (window.WasgensteigAnimacia) { document.querySelectorAll('[data-animacia]').forEach(a => a.wasgSleduje && a.wasgSleduje.disconnect()); WasgensteigAnimacia.ukazVsetko(); } return [...document.querySelectorAll('.zvyraznene')].map(z => {
  const cs = getComputedStyle(z), em = parseFloat(cs.fontSize), vs = !!z.closest('ins.vsuvka'), skrt = !!z.closest('.preciarknute, s, del');
  const r = document.createRange(); r.selectNodeContents(z); const t = [...r.getClientRects()].filter(x => x.width);
  const b = [...z.getClientRects()].filter(x => x.width);
  return { t: z.textContent, vs, skrt, blend: cs.mixBlendMode, farba: cs.backgroundColor, pred: z.classList.contains('zvyraznene-pred'), za: z.classList.contains('zvyraznene-za'),
    riadky: b.map((x, i) => ({ h: x.height / em, l: (t[i] ? t[i].left - x.left : NaN) / em, p: (t[i] ? x.right - t[i].right : NaN) / em,
      hore: (t[i] ? t[i].top - x.top : NaN) / em })) }; }); }"""
JS_VSUVKY = """() => { if (window.WasgensteigAnimacia) { document.querySelectorAll('[data-animacia]').forEach(a => a.wasgSleduje && a.wasgSleduje.disconnect()); WasgensteigAnimacia.ukazVsetko(); } const a = document.querySelector('article').getBoundingClientRect(); const tr = (el) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), r = document.createRange(), q = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) { r.selectNodeContents(n); for (const x of r.getClientRects()) if (x.width) q.push(x); } return q; };
  return [...document.querySelectorAll('ins.vsuvka')].map(v => { const q = tr(v); const em = parseFloat(getComputedStyle(v.parentElement).fontSize);
    return { t: v.textContent, b: getComputedStyle(v).getPropertyValue('--b').trim(),
      l: (Math.min(...q.map(x => x.left)) - a.left) / em, top: (Math.min(...q.map(x => x.top)) - a.top) / em }; }); }"""

def vyhodnot_tvar(meno, zoznam, vypis=print):
    """tvar podkladov: výška 1,365 em (v prečiarknutí 1,305), presah 0,1 em okrem susedných podkladov a zlomu riadku"""
    zle = 0
    for z in zoznam:
        for i, r in enumerate(z["riadky"]):
            n = len(z["riadky"])
            oh = 1.305 if z["skrt"] else 1.365
            ol = 0 if (z["skrt"] or z["za"] or i > 0) else 0.1
            op = 0 if (z["skrt"] or z["pred"] or i < n - 1) else 0.1
            ok = abs(r["h"] - oh) < 0.02 and abs(r["l"] - ol) < 0.01 and abs(r["p"] - op) < 0.01 and (z["skrt"] or z["blend"] == "multiply")
            zle += not ok
            vypis(f"{meno} {'OK ' if ok else 'ZLE'} {z['t'][:22]!r:24} {'vsuvka ' if z['vs'] else ''}{'prečiarknuté ' if z['skrt'] else ''}"
                  f"výška {r['h']:.3f} em (očak. {oh}), presah vľavo {r['l']:.3f} vpravo {r['p']:.3f} em, {z['blend']}, {z['farba']}")
    return zle
def vyhodnot_vsuvky(meno, a, c, vypis=print):
    zle = 0
    for x, y in zip(a, c):
        d = max(abs(x["l"] - y["l"]), abs(x["top"] - y["top"])); ok = d < 0.005 and x["b"] == y["b"]; zle += not ok
        vypis(f"{meno} vsuvka {'OK ' if ok else 'ZLE'} {x['t']!r:6} --b {x['b']} / bez zvýraznenia {y['b']}, posun {d:.4f} em")
    return zle
def vyhodnot_sirky(meno, a, c, vypis=print):
    r = [x["w"] - y["w"] for x, y in zip(a, c)]
    vypis(f"{meno}: šírka riadkov textu 58 oproti textu bez značiek (em): " + " ".join(f"{x:+.4f}" for x in r))
    return max(abs(x) for x in r)
