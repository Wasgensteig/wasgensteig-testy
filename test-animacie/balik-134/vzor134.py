"""Balík 1.34 – opravy v nadpise kurzívou (CSS 1.35, na webe --rez-opravy: italic na nadpise stránky textu).
   Spoločné: meranie nadpisu (rez opráv, --b a poloha vsuviek v em: vodorovne od ľavého okraja nadpisu, zvislo od vrchu jeho prvého písmena, kroky animácie), meranie obsahu
   a vyhodnotenie oproti vzoru z Chromia (vzory/nadpis-chromium.json) a hodnotám modulu 1.33."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
# nadpisy s opravou: zverejnené texty 19, 32, 36, 38, 44, 46, 55, 56 a skúšky t02, t03, t16, t17, t19, t26
STRANKY = ["poucenie", "skromunosnost", "ako-som-obisiel", "jestvoje", "duchovne-skoly", "cap-zahradnikom", "carodej", "luby-pan",
           "test-formatovany-nazov", "test-vsuvka", "test-nahrada", "test-nahrada-okraje", "test-dopisany-text", "test-zvyraznenie-nadpis-vsuvka"]
# modul 1.33 (špecifikácia 1.34): výška vsuvky a náhrady v nadpise, trvanie textu opravy v nadpise
MODUL_B = {"poucenie": [0.739], "test-vsuvka": [0.739], "skromunosnost": [0.788], "test-nahrada": [0.788], "test-nahrada-okraje": [0.788]}
MODUL_KROK = {"test-formatovany-nazov": ("dopísaný text: šťastie", 0.369), "test-nahrada-okraje": ("text: PokusSkúška", 0.374)}
OPRAVY = "ins.vsuvka, .farba-cervena, .farba-zelena, .farba-modra"
JS_NADPIS = """() => { const a = document.querySelector('article'); if (a.wasgSleduje) a.wasgSleduje.disconnect();
  window.WasgensteigAnimacia && WasgensteigAnimacia.ukazVsetko();
  const h = a.querySelector('h1'), em = parseFloat(getComputedStyle(h).fontSize), hb = h.getBoundingClientRect(), r = document.createRange();
  // zvislá poloha od vrchu prvého písmena nadpisu mimo vsuviek (rámik písma nezávisí od výšky riadku)
  const tw = document.createTreeWalker(h, NodeFilter.SHOW_TEXT); let n0 = tw.nextNode(); while (n0 && (n0.parentNode.closest('ins.vsuvka') || !n0.nodeValue.trim())) n0 = tw.nextNode();
  r.setStart(n0, 0); r.setEnd(n0, 1); const y0 = r.getBoundingClientRect().top;
  // účiarie: zondy nulovej veľkosti (inline-block, vertical-align: baseline) – nezávisí od zaokrúhlenia rámikov písma
  const zonda = rodic => { const z = document.createElement('span'); z.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; rodic.prepend(z); const b = z.getBoundingClientRect().bottom; z.remove(); return b; };
  const bh = zonda(h);
  const druh = e => e.matches('ins.vsuvka') ? (e.closest('.nahrada') ? 'náhrada' : 'vsuvka') : 'dopísaný';
  const opravy = [...h.querySelectorAll('OPRAVY')].map(e => { r.selectNodeContents(e); const q = r.getBoundingClientRect();
    return { druh: druh(e), text: e.textContent, rez: getComputedStyle(e).fontStyle, b: e.matches('ins.vsuvka') ? parseFloat(getComputedStyle(e).getPropertyValue('--b')) : null,
             x: (q.left - hb.left) / em, y: (q.top - y0) / em, w: q.width / em, yb: (zonda(e) - bh) / em }; });
  const telo = [...a.querySelectorAll('.text-telo ins.vsuvka, .text-telo .farba-cervena, .text-telo .farba-zelena, .text-telo .farba-modra')].map(e => getComputedStyle(e).fontStyle);
  const kroky = a.hasAttribute('data-animacia') ? WasgensteigAnimacia.plan(a).kroky.filter(k => k.d && !/zmazanie/.test(k.popis)).map(k => [k.t / 1000, k.d / 1000, k.popis]) : [];
  const rh = Math.min(hb.top, ...opravy.map(o => hb.top + o.y * em));
  return { em, iw: innerWidth, rez_nadpisu: getComputedStyle(h).fontStyle, opravy, telo, kroky,
           vyrez: [hb.left + scrollX - 0.3 * em, rh + scrollY - 0.3 * em, hb.width + 0.6 * em, hb.bottom - rh + 0.6 * em] }; }""".replace("OPRAVY", OPRAVY)
JS_OBSAH = """(kluce) => { document.querySelectorAll('[data-animacia]').forEach(a => a.wasgSleduje && a.wasgSleduje.disconnect());
  window.WasgensteigAnimacia && WasgensteigAnimacia.ukazVsetko(); const v = {};
  for (const k of kluce) { const s = document.querySelector('a[href$="/' + k + '/"] .obsah-nazov'); if (!s) continue;
    v[k] = { rez_nazvu: getComputedStyle(s).fontStyle, opravy: [...s.querySelectorAll('OPRAVY')].map(e => [e.textContent, getComputedStyle(e).fontStyle,
      e.matches('ins.vsuvka') ? parseFloat(getComputedStyle(e).getPropertyValue('--b')) : null]) }; }
  return v; }""".replace("OPRAVY", OPRAVY)
def js_obsah(): return "() => (" + JS_OBSAH + ")(" + json.dumps(STRANKY) + ")"
def vzor(): return json.load(open(os.path.join(D, "vzory", "nadpis-chromium.json")))
def vyhodnot_nadpis(meno, s, x, out, vz=None, tol_b=0.005, tol_xy=0.02, cas=True):
    """chyby: oprava v nadpise nie je kurzívou, oprava v texte nie je obyčajným rezom, --b mimo modulu alebo vzoru z Chromia,
       poloha vsuvky (vodorovne od ľavého okraja nadpisu, zvislo účiarie vsuvky od účiaria nadpisu) ďalej ako tol_xy em od Chromia, trvanie kroku mimo modulu o viac ako 0,002 s"""
    zle = 0
    if not x or not x.get("opravy"): out(f"{meno} {s}: nadpis bez opráv / bez merania"); return 1
    rez = {o["rez"] for o in x["opravy"]}; zle += rez != {"italic"}
    zle += any(t != "normal" for t in x["telo"])
    riadok = [f"{meno} {s}: nadpis {x['rez_nadpisu']}, opravy {'kurzívou' if rez == {'italic'} else 'REZ ' + str(rez)}"
              + (f", v texte {'obyčajným rezom' if all(t == 'normal' for t in x['telo']) else 'REZ ' + str(set(x['telo']))} ({len(x['telo'])})" if x["telo"] else "")]
    vb = [o["b"] for o in x["opravy"] if o["b"] is not None]
    if s in MODUL_B:
        ok = len(vb) == len(MODUL_B[s]) and all(abs(a - b) <= tol_b for a, b in zip(vb, MODUL_B[s])); zle += not ok
        riadok.append(f"--b {vb} (modul {MODUL_B[s]}) {'OK' if ok else 'ODCHÝLKA'}")
    if vz and s in vz:
        r = [o for o in vz[s]["opravy"]]
        if len(r) != len(x["opravy"]): riadok.append("POČET OPRÁV INÝ AKO V CHROMIU"); zle += 1
        else:
            for o, c in zip(x["opravy"], r):
                if o["b"] is None: continue
                db, dx, dy, dyb = o["b"] - c["b"], o["x"] - c["x"], o["y"] - c["y"], o["yb"] - c["yb"]
                ok = abs(db) <= tol_b and abs(dx) <= tol_xy and abs(dyb) <= tol_xy; zle += not ok
                riadok.append(f"{o['druh']} „{o['text']}“ --b {o['b']:.3f} oproti Chromiu {db:+.4f} em, poloha vodorovne {dx:+.4f} em, "
                              f"účiarie {dyb:+.4f} em (vrch rámika {dy:+.4f} em) {'OK' if ok else 'ODCHÝLKA'}")
    if s in MODUL_KROK:
        po, d = MODUL_KROK[s]; k = [q for q in x["kroky"] if q[2] == po]
        ok = bool(k) and abs(k[0][1] - d) <= 0.002; zle += not ok
        riadok.append(f"krok „{po}“ {k[0][1]:.4f} s (modul {d}) {'OK' if ok else 'ODCHÝLKA'}" if k else f"krok „{po}“ CHÝBA")
    if cas and vz and s in vz:
        a = [[round(q[0], 3), round(q[1], 3), q[2]] for q in x["kroky"]]; c = [[round(q[0], 3), round(q[1], 3), q[2]] for q in vz[s]["kroky"]]
        # ako pri vzoroch: začiatok a koniec kroku, každý najviac 0,002 s (+1e-9 za zaokrúhlenie)
        mx = max([max(abs(p[0] - q[0]), abs(p[0] + p[1] - q[0] - q[1])) for p, q in zip(a, c)] or [0])
        ok = len(a) == len(c) and all(p[2] == q[2] for p, q in zip(a, c)) and mx <= 0.002 + 1e-9; zle += not ok
        riadok.append(f"časová os {'ako v Chromiu' if ok else 'INÁ ako v Chromiu'} ({len(a)} krokov, najviac {mx:.4f} s)")
    out(("; ".join(riadok)) + ("" if not zle else f"  ← chýb {zle}"))
    return zle
def vyhodnot_obsah(meno, v, out):
    """v obsahu je názov obyčajným rezom, preto aj opravy v ňom (premenná sa v obsahu nenastavuje)"""
    zle = 0
    for s in STRANKY:
        if s not in v: out(f"{meno} obsah {s}: názov nie je v obsahu"); zle += 1; continue
        o = v[s]; ok = o["rez_nazvu"] == "normal" and o["opravy"] and all(q[1] == "normal" for q in o["opravy"]); zle += not ok
        out(f"{meno} obsah {s}: názov {o['rez_nazvu']}, opravy {[q[0] + ' ' + q[1] + ('' if q[2] is None else ' --b %.3f' % q[2]) for q in o['opravy']]} {'OK' if ok else 'ODCHÝLKA'}")
    return zle
# skutočná tlač: stránka a texty opráv v nadpise, ktoré majú byť v PDF kurzívou
TLAC = [("poucenie", ["Po"]), ("skromunosnost", ["Únos"]), ("cap-zahradnikom", ["Cap", "om"]), ("test-vsuvka", ["ť"]),
        ("test-nahrada-okraje", ["Skúška"]), ("test-dopisany-text", ["text"])]
SNIMKY = ["poucenie", "test-formatovany-nazov", "test-vsuvka", "test-nahrada", "test-nahrada-okraje", "test-dopisany-text", "luby-pan"]
