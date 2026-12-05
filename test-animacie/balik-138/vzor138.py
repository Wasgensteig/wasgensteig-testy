"""Balík 1.38 – logo tvorby „poetické texty“ v podobe C2 (Grafika 1.38, 5. 12. 2026: CSS 1.39, skript 1.30,
   písmo Wasgensteig Logo). Spoločné pre všetky prehliadače:
   – porovnanie vysádzaného loga so súborom poeticke-texty-logo.svg (stránka /porovnanie-loga/, dve snímky
     v tom istom prehliadači: len súbor, len text) – škrty (od, do, stred, hrúbka) a písmená (obrys, ťažisko);
   – hlavička (veľkosť a šírka loga, účiarie s menu, jeden riadok, bez výberu jazyka), pätička s jazykmi;
   – animácia škrtov loga (časová os a pás počas kreslenia: začína pri obryse ako hotový škrt, hrana pri okraji kroku)."""
import numpy as np
from PIL import Image

STRANKY = ["/sk/", "/sk/texty/poucenie/", "/de/impressum/"]
VELKOSTI = [29.51, 34.18, 42.72, 100]          # mobil, od 768 px, od 1200 px, veľké (Grafika: kontrola 29,5 / 42,7 / 100 px)
ZAKLAD_SVG = 0.712                             # účiarie súboru v em od vrchu
# súbor Grafiky v em od počiatku pera: škrt „po“ 0,060–1,116, „tex“ 4,824–6,454; stred 0,2265 nad účiarím, hrúbka 0,075
SUBOR = {"skrty": [(0.060, 1.116), (4.824, 6.454)], "stred": -0.2265, "hrubka": 0.075}
PLAN = [[1200, 0, "začiatok zmazania"], [1200, 1000, "spätné zmazanie"], [2200, 0, "pôvodný text"],
        [4200, 250, "výmaz: po"], [4900, 250, "výmaz: tex"], [5150, 0, "hotový text"]]
JAZYKY_PATICKY = {"/sk/": [["Deutsch", "/de/", "de"], ["English", "/en/", "en"]],
                  "/sk/texty/poucenie/": [["Deutsch", "/de/", "de"], ["English", "/en/", "en"]],
                  "/de/impressum/": [["Slovenčina", "/sk/impressum/", "sk"], ["English", "/en/legal-notice/", "en"]]}

JS_POROVNANIE = "() => window.zarovnaj()"

JS_HLAVICKA = """() => { window.WasgensteigAnimacia && WasgensteigAnimacia.ukazVsetko();
  const zonda = el => { const z = document.createElement('span'); z.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; el.prepend(z); const b = z.getBoundingClientRect().bottom; z.remove(); return b; };
  const logo = document.querySelector('.hlavicka .logo-text'), menu = document.querySelector('.menu a'), riadok = document.querySelector('.hlavicka-riadok');
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize), lr = logo.getBoundingClientRect(), mr = menu.getBoundingClientRect(), rr = riadok.getBoundingClientRect();
  const s = [...logo.querySelectorAll('s')].map(x => { const c = getComputedStyle(x); return [c.getPropertyValue('--skrt-od').trim(), c.getPropertyValue('--skrt-do').trim(), x.style.getPropertyValue('--zakladna-linia')]; });
  const out = { iw: innerWidth, dpr: devicePixelRatio, pismo_logo: parseFloat(getComputedStyle(logo).fontSize),
    pismo_ocakavane: (matchMedia('(min-width: 48em)').matches ? 11 : 9.5) * 0.135323 * rem * 650 / 453,
    pismo_rodina: getComputedStyle(logo).fontFamily, trieda: logo.className, sirka_px: lr.width,
    ucarie_rozdiel: zonda(logo) - zonda(menu), jeden_riadok: mr.top < lr.bottom && mr.bottom > lr.top && lr.right <= mr.left && mr.right <= rr.right + 0.5 && lr.left >= rr.left - 0.5,
    logo_vlavo: lr.left - rr.left, menu_vpravo: rr.right - mr.right, cara: rr.bottom + scrollY, main_hore: document.querySelector('main').getBoundingClientRect().top + scrollY,
    vyber_jazyka_v_hlavicke: !!document.querySelector('.hlavicka .jazyky, .hlavicka details'), skrty: s,
    popis: document.querySelector('.hlavicka .logo .skryte').textContent, animacia: logo.hasAttribute('data-animacia'),
    kopirovanie: logo.textContent,
    paticka: [...document.querySelectorAll('.paticka li')].map(li => { const a = li.querySelector('a'); return [a.textContent.trim(), a.getAttribute('href'), a.getAttribute('lang') || '', li.className]; }),
    paticka_riadky: new Set([...document.querySelectorAll('.paticka li')].map(li => Math.round(li.getBoundingClientRect().top))).size,
    paticka_vpravo: (() => { const u = document.querySelector('.paticka ul').getBoundingClientRect(), l = [...document.querySelectorAll('.paticka li')].pop().getBoundingClientRect(); return u.right - l.right; })(),
    hreflang: [...document.querySelectorAll('link[rel=alternate][hreflang]')].length };
  out.plan = window.WasgensteigAnimacia ? WasgensteigAnimacia.plan(document.querySelector('.hlavicka [data-animacia]')).kroky.map(k => [Math.round(k.t), Math.round(k.d), k.popis]) : null;
  return out; }"""

# stav animácie loga v čase tau (ms): okraj práve kresleného kroku a rámiky prvkov s (px okna)
def js_animacia(tau):
    return """() => { const el = document.querySelector('.hlavicka [data-animacia]'); window.scrollTo(0, 0);
  const info = WasgensteigAnimacia.pretoc(el, %s), zl = el.getBoundingClientRect().left;
  const okraj = !info ? null : typeof info.okraj === 'number' ? info.okraj + zl : (info.okraj && info.okraj.x != null ? info.okraj.x + zl : null);
  const r = [...el.querySelectorAll('s')].map(s => { const q = s.getBoundingClientRect(), c = getComputedStyle(s), f = parseFloat(c.fontSize);
    const em = v => { v = (v || '').trim(); return parseFloat(v) * (v.endsWith('em') ? f : 1); };
    return { l: q.left, r: q.right, t: q.top, b: q.bottom, f: f, od: em(c.getPropertyValue('--skrt-od')), po: em(c.getPropertyValue('--skrt-do')), obr: s.style.backgroundImage ? 1 : 0 }; });
  return { tau: %s, okraj: okraj, s: r, iw: innerWidth, dpr: devicePixelRatio, hrana: WasgensteigAnimacia.TEMPO.hrana }; }""" % (tau, tau)

# časy snímok: kroky „po“ (4200–4450) a „tex“ (4900–5150), začiatok, štvrtina, polovica, tri štvrtiny, koniec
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


def rozbor(cesta, m):
    """snímka (len súbor alebo len text) a výsledok zarovnaj() → škrty a písmená v em od počiatku pera a účiaria"""
    X0 = _obr(cesta); sc = X0.shape[1] / m["iw"]; o = m["oblast"]; f = m["f"]; base = 20 + ZAKLAD_SVG * f
    x0, y0 = round(o[0] * sc), round(o[1] * sc)
    X = X0[y0:round((o[1] + o[3]) * sc), x0:round((o[0] + o[2]) * sc)]
    A = _alfa(X)
    ex = lambda v: ((v + x0) / sc - 20) / f          # stĺpec (px snímky v orezaní) → em od počiatku pera
    ey = lambda v: ((v + y0) / sc - base) / f         # riadok → em od účiaria (záporné hore)
    skrty = []
    for a, b in _pasy(A.max(0)):
        if b - a < 3: continue
        B = A[:, a:b + 1]; rows = B.mean(1); stlp = B.max(0)
        w = stlp.sum(); cx = (np.arange(a, b + 1) * stlp).sum() / w
        h = rows.sum() / (B.max() or 1); cy = (np.arange(len(rows)) * rows).sum() / rows.sum()
        skrty.append({"od": ex(cx - w / 2), "do": ex(cx + w / 2), "stred": ey(cy + 0.5), "hrubka": h / sc / f})
    # písmená: tmavosť mimo škrtov (pixely s rumelkou vynechané celé, aj riadky škrtov ± 2 px)
    K = (255 - X.mean(-1)) * (A < 0.02)
    radky = np.nonzero(A.max(1) > 0.02)[0]
    if len(radky): K[max(radky.min() - 2, 0):radky.max() + 3] = 0
    y, x = np.indices(K.shape); s = K.sum()
    M = K > 128; ys, xs = np.nonzero(M)
    return {"skrty": skrty, "tazisko": (ex((x * K).sum() / s + 0.5), ey((y * K).sum() / s + 0.5)),
            "obrys": (ex(xs.min()), ex(xs.max() + 1), ey(ys.min()), ey(ys.max() + 1)) if len(xs) else None,
            "maska": M, "mierka": sc, "f": f, "meranie": {k: m.get(k) for k in ("zakladna", "hrubka", "sirka_em", "verzia")}}


def vyhodnot_logo(meno, a, b, out, tol_body=2.0):
    """a = súbor, b = text. Rozdiely v bodoch displeja (em × písmo × hustota); chyba nad tol_body bodov
       (Grafika: v Chromiu do 1 – 2 bodov) alebo iný počet škrtov."""
    k = a["f"] * a["mierka"]; zle = 0; r = []
    if len(a["skrty"]) != 2 or len(b["skrty"]) != 2:
        out(f"{meno}: škrtov súbor {len(a['skrty'])}, text {len(b['skrty'])} – ODCHÝLKA"); return 1
    for sa, sb, n in zip(a["skrty"], b["skrty"], ("po", "tex")):
        d = {q: (sb[q] - sa[q]) * k for q in ("od", "do", "stred", "hrubka")}
        dm = max(abs(v) for v in d.values()); zle += dm > tol_body
        r.append(f"„{n}“ text {sb['od']:.3f}–{sb['do']:.3f} em, stred {-sb['stred']:.4f}, hrúbka {sb['hrubka']:.4f} "
                 f"(súbor {sa['od']:.3f}–{sa['do']:.3f}, {-sa['stred']:.4f}, {sa['hrubka']:.4f}; rozdiel od {d['od']:+.2f}, do {d['do']:+.2f}, stred {d['stred']:+.2f}, hrúbka {d['hrubka']:+.2f} b.)")
    dt = [(b["tazisko"][i] - a["tazisko"][i]) * k for i in (0, 1)]
    do = [(b["obrys"][i] - a["obrys"][i]) * k for i in range(4)]
    zle += max(abs(v) for v in dt) > tol_body; zle += max(abs(v) for v in do) > tol_body
    Ma, Mb = a["maska"], b["maska"]; h, w = min(Ma.shape[0], Mb.shape[0]), min(Ma.shape[1], Mb.shape[1])
    xor = (Ma[:h, :w] ^ Mb[:h, :w]).sum() / max(1, Ma.sum())
    r.append(f"písmená: ťažisko {dt[0]:+.2f} / {dt[1]:+.2f} b., obrys vľavo {do[0]:+.2f}, vpravo {do[1]:+.2f}, hore {do[2]:+.2f}, dole {do[3]:+.2f} b., "
             f"odlišné body {100 * xor:.1f} % (hrany vyhladenia)")
    mm = b["meranie"]
    out(f"{meno} (písmo {a['f']} px, mierka {a['mierka']:.2f}; šírka loga {mm['sirka_em']:.4f} em, --zakladna-linia {mm['zakladna']}, hrúbka {mm['hrubka']}, skript {mm['verzia']}): "
        + "; ".join(r) + ("  OK" if not zle else f"  ← chýb {zle}"))
    return zle


def vyhodnot_hlavicku(meno, m, out, stary=None):
    zle = 0
    r = [f"šírka okna {m['iw']}", f"písmo loga {m['pismo_logo']:.2f} px (očakávané {m['pismo_ocakavane']:.2f})",
         f"šírka loga {m['sirka_px']:.1f} px", f"účiarie logo − menu {m['ucarie_rozdiel']:+.2f} px",
         "jeden riadok" if m["jeden_riadok"] else "NIE JE V JEDNOM RIADKU",
         f"okraje {m['logo_vlavo']:.1f} / {m['menu_vpravo']:.1f} px"]
    zle += abs(m["pismo_logo"] - m["pismo_ocakavane"]) > 0.05; zle += abs(m["ucarie_rozdiel"]) > 1.5; zle += not m["jeden_riadok"]
    zle += "logo-tvorby" not in m["trieda"] or "Wasgensteig Logo" not in m["pismo_rodina"]
    zle += len(m["skrty"]) != 2 or any(not z for s in m["skrty"] for z in s)
    zle += m["popis"] != "poetické texty – etické ty" or not m["animacia"] or m["kopirovanie"] != "poetické texty"
    zle += m["vyber_jazyka_v_hlavicke"]
    if m["vyber_jazyka_v_hlavicke"]: r.append("VÝBER JAZYKA V HLAVIČKE")
    r.append("škrty od/do " + ", ".join(f"{s[0]}/{s[1]} (línia {s[2]})" for s in m["skrty"]))
    if stary:
        dc, dmain = m["cara"] - stary["cara"], m["main_hore"] - stary["main_hore"]
        r.append(f"čiara hlavičky {dc:+.2f} px, začiatok obsahu {dmain:+.2f} px oproti doterajšiemu webu")
        zle += abs(dc) > 0.01 or abs(dmain) > 0.01
    if m.get("plan") is not None:
        ok = m["plan"] == PLAN; zle += not ok; r.append("časová os loga " + ("ako doteraz (5,15 s)" if ok else "INÁ: " + str(m["plan"])))
    out(f"{meno}: " + "; ".join(r) + ("  OK" if not zle else f"  ← chýb {zle}"))
    return zle


def vyhodnot_paticku(meno, stranka, m, out):
    jaz = [[t, h, l] for t, h, l, c in m["paticka"] if "jazyk" in c]
    ocak = JAZYKY_PATICKY.get(stranka)
    zle = int(ocak is not None and jaz != ocak) + int(m["hreflang"] < 1)
    out(f"{meno}: pätička {' | '.join(t for t, *_ in m['paticka'])} ({m['paticka_riadky']} riadky, posledná položka {m['paticka_vpravo']:.1f} px od okraja); "
        f"jazyky {jaz}; hreflang {m['hreflang']}" + ("  OK" if not zle else f"  ← chýb {zle} (očakávané {ocak})"))
    return zle


def rozbor_animacie(cesta, m):
    """snímka hlavičky v čase tau: pre každý prvok s pás rumelky (od, polovica hrany, koniec) v px okna"""
    X = _obr(cesta); sc = X.shape[1] / m["iw"]; out = []
    for s in m["s"]:
        y0, y1 = int(s["t"] * sc), int(np.ceil(s["b"] * sc)); x0, x1 = int((s["l"] - 2) * sc), int(np.ceil((s["r"] + 2) * sc))
        A = _alfa(X[y0:y1, x0:x1]); prof = A.max(0)
        if prof.max() < 0.05: out.append(None); continue
        idx = np.nonzero(prof > 0.5 * prof.max())[0]
        pln = np.nonzero(prof > 0.02)[0]
        out.append({"od": (x0 + pln[0]) / sc, "pol": (x0 + idx[-1] + 1) / sc, "do": (x0 + pln[-1] + 1) / sc, "max": float(prof.max())})
    return out


def vyhodnot_animaciu(meno, snimky, out, tol=1.5):
    """snimky: [(m, pasy)]. Pás počas kreslenia začína tam, kde hotový škrt (pri obryse, nie pri okraji prvku s),
       polovica mäkkej hrany je pri okraji kroku − hrana/2; na konci kroku je pás celý."""
    zle = 0; r = []
    hotove = None
    for m, pasy in snimky:
        if m["tau"] >= 5150: hotove = pasy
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
            ox = m["okraj"]
            hr = m["hrana"] * s["f"]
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
