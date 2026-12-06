"""Balík 1.40 (z vzor139.py) – logo tvorby „poetické texty“ v dvoch riadkoch s riadkovaním zaokrúhleným na celé body,
   .logo { line-height: round(.725em, 1px) } (Grafika 1.40, 6. 12. 2026; CSS 1.39, skript 1.30 a písmo bez zmeny):
   vzdialenosť riadkov má byť vo všetkých prehliadačoch round(0,725 × písmo) – 21 / 25 / 31 px, vstupná stránka 30 px.
   Pôvodný popis 1.39 – logo tvorby „poetické texty“ v dvoch riadkoch („poetické“ / „texty“, zarovnané vľavo, riadkovanie
   0,725 em; Grafika 1.39, 6. 12. 2026; CSS 1.39, skript 1.30 a písmo bez zmeny). Spoločné pre všetky prehliadače:
   – porovnanie vysádzaného loga so súborom poeticke-texty-logo-dva-riadky.svg (vložený do stránky, dve snímky: len súbor,
     len text) – po riadkoch: škrt (od, do, stred, hrúbka), písmená (ťažisko, obrys) a vzdialenosť riadkov;
   – hlavička podľa tabuľky Grafiky (vrch kapitálok 1. riadku, základná línia 2. riadku, čiara, odstup), „Obsah“ vo výške
     stredu loga, jeden riadok aj pri 360 bodoch, posun obsahu oproti 1.38;
   – vstupná stránka (logo ako blok na stred, riadky zarovnané vľavo);
   – animácia škrtov loga (časová os ako v 1.38, pás počas kreslenia)."""
import numpy as np
from PIL import Image

STRANKY = ["/sk/", "/sk/texty/poucenie/"]  # /de/impressum/ odstránené 6. 12. 2026 (adresa; nemčina vypnutá)
VELKOSTI = [29.51, 34.18, 42.72, 100]
ZAKLAD = (0.712, 1.437)                        # základné línie súboru v em od vrchu
DELENIE = 0.85                                 # hranica riadkov v em od vrchu (medzi líniou 1. riadku a vrchom kapitálok 2.)
# súbor Grafiky v em od počiatku pera: škrt „po“ 0,060–1,116 (1. riadok), „tex“ 0,065–1,695 (2. riadok); stred 0,2265 nad líniou
SUBOR = {"skrty": [(0.060, 1.116), (0.065, 1.695)], "stred": -0.2265, "hrubka": 0.075}
PLAN = [[1200, 0, "začiatok zmazania"], [1200, 1000, "spätné zmazanie"], [2200, 0, "pôvodný text"],
        [4200, 250, "výmaz: po"], [4900, 250, "výmaz: tex"], [5150, 0, "hotový text"]]
# tabuľka Grafiky (pokyny 1.40, Web, bod 2): vrch kapitálok 1. riadku, základná línia 2. riadku, čiara hlavičky, odstup línia → čiara;
# posun obsahu oproti webu 1.39 (výška hlavičky sa nemení, teda 0)
TABULKA = {"mobil": (44.5, 78.9, 90, 11.1, 0), "768": (58.5, 99.0, 110, 11.0, 0), "1200": (72.5, 122.9, 137, 14.1, 0)}


def riadkovanie(f):
    """round(.725em, 1px): CSS round() zaokrúhľuje k najbližšiemu, polovicu nahor"""
    import math
    return math.floor(0.725 * f + 0.5)

JS_POROVNANIE = "() => window.zarovnaj()"

_ZONDA = """const zonda = (el, pred) => { const z = document.createElement('span'); z.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    pred ? el.insertBefore(z, pred) : el.prepend(z); const r = z.getBoundingClientRect(); z.remove(); return r; };"""

JS_HLAVICKA = """() => { window.WasgensteigAnimacia && WasgensteigAnimacia.ukazVsetko(); window.scrollTo(0, 0);
  %s
  const logo = document.querySelector('.hlavicka .logo-text'), br = logo.querySelector('br'), menu = document.querySelector('.menu a'), riadok = document.querySelector('.hlavicka-riadok');
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize), F = parseFloat(getComputedStyle(logo).fontSize), mf = parseFloat(getComputedStyle(menu).fontSize);
  const z1 = zonda(logo), z2 = br ? zonda(logo, br.nextSibling) : z1, zm = zonda(menu);
  const lr = document.querySelector('.hlavicka .logo').getBoundingClientRect(), mr = menu.getBoundingClientRect(), rr = riadok.getBoundingClientRect();
  const s = [...logo.querySelectorAll('s')].map(x => { const c = getComputedStyle(x); return [c.getPropertyValue('--skrt-od').trim(), c.getPropertyValue('--skrt-do').trim(), x.style.getPropertyValue('--zakladna-linia')]; });
  const pasmo = matchMedia('(min-width: 75em)').matches ? '1200' : matchMedia('(min-width: 48em)').matches ? '768' : 'mobil';
  const out = { iw: innerWidth, dpr: devicePixelRatio, pasmo: pasmo, pismo_logo: F,
    pismo_ocakavane: (pasmo === 'mobil' ? 9.5 : 11) * 0.135323 * rem * 650 / 453, riadkovanie: getComputedStyle(document.querySelector('.hlavicka .logo')).lineHeight,
    pismo_rodina: getComputedStyle(logo).fontFamily, trieda: logo.className, zalomenie: !!br, sirka_px: lr.width,
    vrch: z1.bottom - 0.453 * F, linia1: z1.bottom, linia2: z2.bottom, x1: z1.left, x2: z2.left, cara: rr.bottom - 1, odstup: rr.bottom - 1 - z2.bottom,
    stred_loga: (z1.bottom - 0.453 * F + z2.bottom) / 2, stred_o: zm.bottom - 0.325 * mf,
    jeden_riadok: mr.top < lr.bottom && mr.bottom > lr.top && lr.right <= mr.left && mr.right <= rr.right + 0.5 && lr.left >= rr.left - 0.5,
    logo_vlavo: lr.left - rr.left, menu_vpravo: rr.right - mr.right, main_hore: document.querySelector('main').getBoundingClientRect().top,
    vyber_jazyka_v_hlavicke: !!document.querySelector('.hlavicka .jazyky, .hlavicka details'), skrty: s,
    popis: document.querySelector('.hlavicka .logo .skryte').textContent, animacia: logo.hasAttribute('data-animacia'),
    kopirovanie: logo.textContent.replace(/\\s+/g, ' ') };
  out.plan = window.WasgensteigAnimacia ? WasgensteigAnimacia.plan(document.querySelector('.hlavicka [data-animacia]')).kroky.map(k => [Math.round(k.t), Math.round(k.d), k.popis]) : null;
  return out; }""" % _ZONDA

JS_STARY = "() => ({ main_hore: document.querySelector('main').getBoundingClientRect().top + scrollY })"

JS_VSTUP = """() => { %s
  const logo = document.querySelector('.vstup .logo-text'), br = logo.querySelector('br'), F = parseFloat(getComputedStyle(logo).fontSize);
  const blok = document.querySelector('.vstup .logo').getBoundingClientRect(), z1 = zonda(logo), z2 = br ? zonda(logo, br.nextSibling) : z1;
  const r1 = logo.querySelectorAll('s')[0].getBoundingClientRect();
  return { iw: innerWidth, pismo: F, zalomenie: !!br, x1: z1.left, x2: z2.left, riadky_em: (z2.bottom - z1.bottom) / F, riadky_px: z2.bottom - z1.bottom,
    stred_bloku: (blok.left + blok.right) / 2, stred_okna: document.documentElement.clientWidth / 2, sirka_bloku: blok.width,
    skrty: logo.querySelectorAll('s').length, trieda: logo.className, vyber: [...document.querySelectorAll('.vyber-jazyka a')].map(a => a.textContent.trim()) }; }""" % _ZONDA


def js_animacia(tau):
    return """() => { const el = document.querySelector('.hlavicka [data-animacia]'); window.scrollTo(0, 0);
  const info = WasgensteigAnimacia.pretoc(el, %s), zl = el.getBoundingClientRect().left;
  const okraj = !info ? null : typeof info.okraj === 'number' ? info.okraj + zl : (info.okraj && info.okraj.x != null ? info.okraj.x + zl : null);
  const r = [...el.querySelectorAll('s')].map(s => { const q = s.getBoundingClientRect(), c = getComputedStyle(s), f = parseFloat(c.fontSize);
    const em = v => { v = (v || '').trim(); return parseFloat(v) * (v.endsWith('em') ? f : 1); };
    return { l: q.left, r: q.right, t: q.top, b: q.bottom, f: f, od: em(c.getPropertyValue('--skrt-od')), po: em(c.getPropertyValue('--skrt-do')), obr: s.style.backgroundImage ? 1 : 0 }; });
  return { tau: %s, okraj: okraj, s: r, iw: innerWidth, dpr: devicePixelRatio, hrana: WasgensteigAnimacia.TEMPO.hrana }; }""" % (tau, tau)

CASY = [4150, 4262, 4325, 4388, 4460, 4962, 5025, 5088, 5160]


def _obr(cesta):
    return np.asarray(Image.open(cesta).convert("RGB")).astype(float)


def _alfa(X):
    """podiel rumelky #A73923 v pixeli: R − G je 110 × podiel na bielom aj na čiernom (písmeno pod škrtom)"""
    return np.clip((X[..., 0] - X[..., 1]) / 110.0, 0, 1)


def _pasy(prof, prah=0.02):
    idx = np.nonzero(prof > prah)[0]; out = []
    if not len(idx): return out
    zac = pr = idx[0]
    for c in idx[1:]:
        if c > pr + 1: out.append((zac, pr)); zac = c
        pr = c
    out.append((zac, pr)); return out


def _riadok(X, x0, y0, sc, f, base, ex):
    """jeden riadok loga: škrty a písmená; y v em od základnej línie riadku"""
    ey = lambda v: ((v + y0) / sc - base) / f
    A = _alfa(X); skrty = []
    for a, b in _pasy(A.max(0)):
        if b - a < 3: continue
        B = A[:, a:b + 1]; rows = B.mean(1); stlp = B.max(0)
        w = stlp.sum(); cx = (np.arange(a, b + 1) * stlp).sum() / w
        h = rows.sum() / (B.max() or 1); cy = (np.arange(len(rows)) * rows).sum() / rows.sum()
        skrty.append({"od": ex(cx - w / 2), "do": ex(cx + w / 2), "stred": ey(cy + 0.5), "hrubka": h / sc / f})
    K = (255 - X.mean(-1)) * (A < 0.02)
    radky = np.nonzero(A.max(1) > 0.02)[0]
    if len(radky): K[max(radky.min() - 2, 0):radky.max() + 3] = 0
    y, x = np.indices(K.shape); s = K.sum() or 1
    M = K > 128; ys, xs = np.nonzero(M)
    return {"skrty": skrty, "tazisko": (ex((x * K).sum() / s + 0.5), ey((y * K).sum() / s + 0.5)),
            "tazisko_abs": ((y * K).sum() / s + 0.5 + y0) / sc,
            "obrys": (ex(xs.min()), ex(xs.max() + 1), ey(ys.min()), ey(ys.max() + 1)) if len(xs) else None, "maska": M}


def rozbor(cesta, m):
    """snímka (len súbor alebo len text) a výsledok zarovnaj() → po riadkoch škrty a písmená v em od počiatku pera a línie riadku"""
    X0 = _obr(cesta); sc = X0.shape[1] / m["iw"]; o = m["oblast"]; f = m["f"]
    x0, y0 = round(o[0] * sc), round(o[1] * sc); x1 = round((o[0] + o[2]) * sc); y1 = round((o[1] + o[3]) * sc)
    ys = round((20 + DELENIE * f) * sc)
    ex = lambda v: ((v + x0) / sc - 20) / f
    r1 = _riadok(X0[y0:ys, x0:x1], x0, y0, sc, f, 20 + ZAKLAD[0] * f, ex)
    r2 = _riadok(X0[ys:y1, x0:x1], x0, ys, sc, f, 20 + ZAKLAD[1] * f, ex)
    return {"riadky": [r1, r2], "mierka": sc, "f": f,
            "meranie": {k: m.get(k) for k in ("zakladna", "hrubka", "sirka_em", "verzia", "base", "base2", "x0", "x2")}}


def _posun_riadku(r, d):
    """kópia rozboru riadku s y posunutým o d em (2. riadok textu je pri zaokrúhlenom riadkovaní o d posunutý zámerne)"""
    q = dict(r); q["skrty"] = [dict(s, stred=s["stred"] - d) for s in r["skrty"]]
    q["tazisko"] = (r["tazisko"][0], r["tazisko"][1] - d)
    q["obrys"] = None if r["obrys"] is None else (r["obrys"][0], r["obrys"][1], r["obrys"][2] - d, r["obrys"][3] - d)
    return q


def vyhodnot_logo(meno, a, b, out, tol_body=2.0):
    """a = súbor, b = text. Rozdiely v bodoch displeja (em × písmo × hustota) po riadkoch; chyba nad tol_body bodov.
       Súbor má riadky 0,725 em od seba, text round(0,725 × písmo) px: 2. riadok textu sa pred porovnaním posunie späť o rozdiel."""
    f = a["f"]; d = (riadkovanie(f) - 0.725 * f) / f
    b = dict(b); b["riadky"] = [b["riadky"][0], _posun_riadku(b["riadky"][1], d)]
    k = a["f"] * a["mierka"]; zle = 0; r = []; posuny = []
    for i, (ra, rb, n) in enumerate(zip(a["riadky"], b["riadky"], ("po", "tex"))):
        if len(ra["skrty"]) != 1 or len(rb["skrty"]) != 1:
            r.append(f"{i + 1}. riadok: škrtov súbor {len(ra['skrty'])}, text {len(rb['skrty'])} ←"); zle += 1; continue
        sa, sb = ra["skrty"][0], rb["skrty"][0]
        d = {q: (sb[q] - sa[q]) * k for q in ("od", "do", "stred", "hrubka")}
        dm = max(abs(v) for v in d.values()); zle += dm > tol_body
        dt = [(rb["tazisko"][j] - ra["tazisko"][j]) * k for j in (0, 1)]
        do = [(rb["obrys"][j] - ra["obrys"][j]) * k for j in range(4)]
        zle += max(abs(v) for v in dt) > tol_body; zle += max(abs(v) for v in do) > tol_body
        posuny.append(dt[1])
        r.append(f"{i + 1}. riadok „{n}“ text {sb['od']:.3f}–{sb['do']:.3f} em, stred {-sb['stred']:.4f}, hrúbka {sb['hrubka']:.4f} "
                 f"(súbor {sa['od']:.3f}–{sa['do']:.3f}, {-sa['stred']:.4f}, {sa['hrubka']:.4f}; rozdiel od {d['od']:+.2f}, do {d['do']:+.2f}, stred {d['stred']:+.2f}, hrúbka {d['hrubka']:+.2f} b.), "
                 f"písmená ťažisko {dt[0]:+.2f} / {dt[1]:+.2f} b., obrys {do[0]:+.2f} / {do[1]:+.2f} / {do[2]:+.2f} / {do[3]:+.2f} b.")
    # vzdialenosť riadkov: o koľko je 2. riadok textu posunutý zvisle oproti súboru viac než 1. riadok (ťažiská písmen)
    dv = posuny[1] - posuny[0] if len(posuny) == 2 else float("nan"); zle += not abs(dv) <= tol_body
    mm = b["meranie"]
    vr = mm['base2'] - mm['base']; zle += abs(vr - riadkovanie(f)) > 0.02
    r.append(f"riadky textu {vr:.2f} px od seba (round(0,725 × {f}) = {riadkovanie(f)}, súbor {0.725 * f:.2f}); 2. riadok po odpočítaní "
             f"zaokrúhlenia oproti súboru {dv:+.2f} b., začiatky riadkov {mm['x2'] - mm['x0']:+.2f} px")
    out(f"{meno} (písmo {f} px, mierka {a['mierka']:.2f}; --zakladna-linia {mm['zakladna']}, hrúbka {mm['hrubka']}, skript {mm['verzia']}): "
        + "; ".join(r) + ("  OK" if not zle else f"  ← chýb {zle}"))
    return zle


def vyhodnot_hlavicku(meno, m, out, stary=None, tol=1.0):
    zle = 0; t = TABULKA[m["pasmo"]]
    hod = [("vrch kapitálok", m["vrch"], t[0]), ("línia 2. riadku", m["linia2"], t[1]), ("čiara", m["cara"], t[2]), ("odstup", m["odstup"], t[3])]
    r = [f"šírka okna {m['iw']} ({m['pasmo']})", f"písmo loga {m['pismo_logo']:.2f} px (očakávané {m['pismo_ocakavane']:.2f}), riadkovanie {m['riadkovanie']}"]
    r.append(", ".join(f"{n} {v:.2f} (tabuľka {e})" for n, v, e in hod))
    zle += sum(abs(v - e) > tol for n, v, e in hod)
    dO = m["stred_o"] - m["stred_loga"]; r.append(f"„Obsah“ − stred loga {dO:+.2f} px"); zle += abs(dO) > 1
    vr = m["linia2"] - m["linia1"]
    r.append(f"riadky loga začínajú {m['x2'] - m['x1']:+.2f} px, vzdialenosť línií {vr:.2f} px (round(0,725 × {m['pismo_logo']:.2f}) = {riadkovanie(m['pismo_logo'])})")
    zle += abs(m["x2"] - m["x1"]) > 0.5 or abs(vr - riadkovanie(m["pismo_logo"])) > 0.02
    r.append("jeden riadok" if m["jeden_riadok"] else "NIE JE V JEDNOM RIADKU"); zle += not m["jeden_riadok"]
    zle += abs(m["pismo_logo"] - m["pismo_ocakavane"]) > 0.05 or not m["zalomenie"]
    zle += "logo-tvorby" not in m["trieda"] or "Wasgensteig Logo" not in m["pismo_rodina"]
    zle += len(m["skrty"]) != 2 or any(not z for s in m["skrty"] for z in s)
    zle += m["popis"] != "poetické texty – etické ty" or not m["animacia"] or m["kopirovanie"] != "poetické texty"
    if m["kopirovanie"] != "poetické texty": r.append(f"KOPÍROVANIE „{m['kopirovanie']}“")
    zle += m["vyber_jazyka_v_hlavicke"]
    if stary:
        dmain = m["main_hore"] - stary["main_hore"]; r.append(f"obsah začína {dmain:+.2f} px oproti 1.39")
        zle += abs(dmain - t[4]) > tol
    if m.get("plan") is not None:
        ok = m["plan"] == PLAN; zle += not ok; r.append("časová os loga " + ("ako v 1.38 (5,15 s)" if ok else "INÁ: " + str(m["plan"])))
    out(f"{meno}: " + "; ".join(r) + ("  OK" if not zle else f"  ← chýb {zle}"))
    return zle


def vyhodnot_vstup(meno, m, out):
    dx = m["stred_bloku"] - m["stred_okna"]
    zle = int(not m["zalomenie"]) + int(abs(m["x2"] - m["x1"]) > 0.5) + int(abs(m["riadky_px"] - riadkovanie(m["pismo"])) > 0.02) + int(abs(dx) > 1) + int(m["skrty"] != 2)
    out(f"{meno}: vstupná stránka – písmo loga {m['pismo']:.2f} px, blok {m['sirka_bloku']:.1f} px, stred bloku − stred okna {dx:+.2f} px, "
        f"riadky začínajú {m['x2'] - m['x1']:+.2f} px, vzdialenosť línií {m['riadky_px']:.2f} px (round(0,725 × {m['pismo']:.2f}) = {riadkovanie(m['pismo'])}), "
        f"výber {m['vyber']}" + ("  OK" if not zle else f"  ← chýb {zle}"))
    return zle


def rozbor_animacie(cesta, m):
    """snímka hlavičky v čase tau: pre každý prvok s pás rumelky (od, polovica hrany, koniec) v px okna"""
    X = _obr(cesta); sc = X.shape[1] / m["iw"]; out = []
    for s in m["s"]:
        # len pásmo škrtu: rámik prvku s je vysoký ako písmo (1,305 em) a pri riadkovaní 0,725 siaha až k škrtu riadku nad ním;
        # spodok rámika je 0,298 em pod základnou líniou, škrt je 0,189–0,264 em nad ňou
        y0, y1 = int((s["b"] - 0.62 * s["f"]) * sc), int(np.ceil((s["b"] - 0.42 * s["f"]) * sc)); x0, x1 = int((s["l"] - 2) * sc), int(np.ceil((s["r"] + 2) * sc))
        A = _alfa(X[y0:y1, x0:x1]); prof = A.max(0)
        if prof.max() < 0.05: out.append(None); continue
        idx = np.nonzero(prof > 0.5 * prof.max())[0]
        pln = np.nonzero(prof > 0.02)[0]
        out.append({"od": (x0 + pln[0]) / sc, "pol": (x0 + idx[-1] + 1) / sc, "do": (x0 + pln[-1] + 1) / sc, "max": float(prof.max())})
    return out


def vyhodnot_animaciu(meno, snimky, out, tol=1.5):
    """Pás počas kreslenia začína tam, kde hotový škrt (pri obryse), polovica mäkkej hrany je pri okraji kroku − hrana/2;
       na konci kroku je pás celý; pred krokom nevidno nič."""
    zle = 0; r = []
    for m, pasy in snimky:
        tau, ok = m["tau"], True
        krok = 0 if tau < 4700 else 1
        s = m["s"][krok]; ocak_od = s["l"] + s["od"]; ocak_do = s["r"] - s["po"]; p = pasy[krok]
        if tau <= 4200:
            stav = "skrytý" if p is None else f"VIDNO {p}"; ok = p is None
        elif (krok == 0 and tau >= 4450) or (krok == 1 and tau >= 5150):
            ok = p is not None and abs(p["od"] - ocak_od) <= tol and abs(p["do"] - ocak_do) <= tol
            stav = f"celý {p['od'] - s['l']:.2f}–{p['do'] - s['l']:.2f} px od okraja s (očakávané {s['od']:.2f}–{ocak_do - s['l']:.2f})" if p else "CHÝBA"
        else:
            ox = m["okraj"]; hr = m["hrana"] * s["f"]
            if p is None:
                ok = ox is not None and ox - hr <= ocak_od + tol; stav = f"zatiaľ nevidno (okraj {ox - s['l']:.2f} px)" if ox is not None else "CHÝBA"
            else:
                ok = abs(p["od"] - ocak_od) <= tol and (ox is None or abs(p["pol"] - (ox - hr / 2)) <= tol + 1)
                stav = (f"pás {p['od'] - s['l']:.2f}–{p['do'] - s['l']:.2f} px od okraja s (začiatok očakávaný {s['od']:.2f}), polovica hrany {p['pol'] - s['l']:.2f}"
                        + (f" (okraj kroku − hrana/2 = {ox - hr / 2 - s['l']:.2f})" if ox is not None else ""))
        zle += not ok
        r.append(f"{tau} ms „{'po' if krok == 0 else 'tex'}“: {stav}" + ("" if ok else " ←"))
    out(f"{meno}: " + "; ".join(r) + ("  OK" if not zle else f"  ← chýb {zle}"))
    return zle
