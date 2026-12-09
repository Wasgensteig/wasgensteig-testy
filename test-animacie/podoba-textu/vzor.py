"""Podoba stránky textu (Grafika 8. 12. 2026, návrh „Výber“): meranie a vyhodnotenie, spoločné pre všetky prehliadače.
   1. druh textu kapitálkami písmom Wasgensteig Kapitalky (0,9 em),
   2. krátky text v strede medzi čiarou záhlavia a listovaním (dlhý začína hore),
   3. strana s textom cez celú obrazovku (100svh), pätička až pod ňou; úvod, obsah, Autor a stránka dňa bez zmeny."""

# Meranie v stránke: arrow funkcia, výsledok je objekt (Playwright evaluate, WKWebView JSON.stringify((JS)())).
JS = r"""() => {
  const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return {t: +(b.top + scrollY).toFixed(1), b: +(b.bottom + scrollY).toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1), tv: +b.top.toFixed(1), bv: +b.bottom.toFixed(1)}; };
  const main = document.querySelector('main'), cs = getComputedStyle(main);
  const druh = document.querySelector('.text-hlavicka .druh');
  const sonda = (v) => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;top:0;left:0;width:1px;visibility:hidden;height:' + v; document.body.appendChild(d); const h = d.getBoundingClientRect().height; d.remove(); return +h.toFixed(1); };
  const text = document.querySelector('main > .text'), list = document.querySelector('.listovanie');
  const o = {
    okno: innerHeight, sirkaOkna: innerWidth, svh: sonda('100svh'), lvh: sonda('100lvh'), dvh: sonda('100dvh'), scrollY: Math.round(scrollY),
    hlavicka: r(document.querySelector('.hlavicka')), main: r(main), padTop: parseFloat(cs.paddingTop), minH: cs.minHeight,
    text: r(text), druh: r(druh), list: r(list), paticka: r(document.querySelector('.paticka')),
    vyskaStranky: document.documentElement.scrollHeight,
    uvod: document.querySelector('.uvod p') ? getComputedStyle(document.querySelector('.uvod p')).textAlign : null,
    telefon: matchMedia('screen and (pointer: coarse) and (max-width: 40em)').matches,
    rem: parseFloat(getComputedStyle(document.documentElement).fontSize),
  };
  if (text && list) { o.hore = +(o.text.t - (o.main.t + o.padTop)).toFixed(1); o.dole = +(o.list.t - o.text.b).toFixed(1); }
  if (druh) {
    const cd = getComputedStyle(druh);
    o.druhText = druh.textContent.trim(); o.druhPismo = cd.fontFamily; o.druhPx = parseFloat(cd.fontSize);
    o.druhPomer = +(parseFloat(cd.fontSize) / parseFloat(getComputedStyle(druh.parentElement.closest('.text-hlavicka')).fontSize)).toFixed(3);
    o.druhTransform = cd.textTransform; o.druhCaps = cd.fontVariantCaps; o.druhSpacing = cd.letterSpacing;
    const s = document.createElement('span'); s.textContent = o.druhText; s.style.whiteSpace = 'nowrap'; druh.appendChild(s);
    o.druhEm = +(s.getBoundingClientRect().width / o.druhPx).toFixed(4); s.remove();
    o.kapitalky = document.fonts ? [...document.fonts].filter(f => f.family.replace(/"/g, '') === 'Wasgensteig Kapitalky').map(f => f.status).join(',') : '?';
  }
  return o;
}"""

# Šírka slova v Wasgensteig Kapitalky v em (Chromium 8. 12. 2026, s vyrovnaním dvojíc; EB Garamond malými písmenami je asi o štvrtinu užšie).
SIRKY_EM = {"báseň": 2.883, "báseň v próze": 6.929, "lyrická próza": 7.167, "aforizmus": 5.263, "epigram": 4.07,
            "palimpsest": 5.466, "príslovie": 4.736, "oživená fráza": 7.189, "úvaha": 3.178}

# Texty (všetky druhy; sloboda a svet s animáciou opráv, slnko-zhaslo a svet bez názvu) a stránky, ktoré sa meniť nemajú.
TEXTY = ["/sk/texty/usne/", "/sk/texty/zlost/", "/sk/texty/sloboda/", "/sk/texty/meditacia/", "/sk/texty/okienko/",
         "/sk/texty/bez-masiek/", "/sk/texty/zivnost/", "/sk/texty/slnko-zhaslo/", "/sk/texty/svet/",
         "/sk/texty/mysel-v-tichu/", "/sk/texty/bez-otazok-a-ocakavani/"]
INE = ["/sk/", "/sk/texty/", "/sk/autor/", "/sk/druhy/epigramy/", "/sk/den/2026-12-09/"]
STRANKY = TEXTY + INE
# Skutočné Safari v simulátore: menej stránok (každá s dvoma snímkami)
STRANKY_IOS = ["/sk/texty/usne/", "/sk/texty/zlost/", "/sk/texty/sloboda/", "/sk/texty/slnko-zhaslo/", "/sk/texty/meditacia/",
               "/sk/", "/sk/den/2026-12-09/"]
OKNA = [(390, 844), (768, 1024), (1280, 800), (1440, 900)]


def kluc(s):
    k = s.strip("/").replace("/", "-")
    return k or "koren"


def vyhodnot(meno, s, m, out, tol=0.75):
    """Vypíše výsledok stránky a vráti počet chýb."""
    if not isinstance(m, dict) or "main" not in m:
        out(f"CHYBA {meno} {s}: bez merania {str(m)[:200]}")
        return 1
    chyby, info = [], []
    jeText = m.get("list") is not None
    if jeText:
        # 3. strana cez celú obrazovku: spodok main aspoň po spodok malého výrezu (svh), pätička hneď pod ním
        if m["main"]["b"] < m["svh"] - tol:
            chyby.append(f"strana končí na {m['main']['b']}, výrez {m['svh']}")
        # pätička hneď pod stranou; na telefóne (dotyk, úzke okno) o 7 rem nižšie (Grafika 9. 12. 2026)
        odstup = 7 * m["rem"] if m.get("telefon") else 0
        if abs(m["paticka"]["t"] - m["main"]["b"] - odstup) > tol:
            chyby.append(f"pätička {m['paticka']['t']} nie je {odstup:g} px pod stranou {m['main']['b']}")
        # 2. text v strede: medzera nad textom = medzera pod ním (pri dlhom obe 0)
        if abs(m["hore"] - m["dole"]) > tol:
            chyby.append(f"text nie je v strede: hore {m['hore']}, dole {m['dole']}")
        info.append(f"strana {m['main']['t']}–{m['main']['b']} (svh {m['svh']}, okno {m['okno']}), pätička {m['paticka']['t']}{' (telefón)' if m.get('telefon') else ''}, "
                    f"{'dlhý text' if m['hore'] <= tol else 'v strede'} {m['hore']}/{m['dole']}")
    else:
        if m["minH"] not in ("auto", "0px"):
            chyby.append(f"stránka bez listovania má min-height {m['minH']}")
        if s == "/sk/" and m.get("uvod") != "justify":
            chyby.append(f"úvod nie je do bloku ({m.get('uvod')})")
        info.append(f"bez zmeny rozloženia (min-height {m['minH']}, main {m['main']['t']}–{m['main']['b']})")
    # 1. druh kapitálkami
    if m.get("druhText") is not None:
        d = m["druhText"]
        if not m["druhPismo"].replace('"', "").startswith("Wasgensteig Kapitalky"):
            chyby.append(f"druh má písmo {m['druhPismo']}")
        if abs(m["druhPomer"] - 0.9) > 0.002:
            chyby.append(f"druh má {m['druhPomer']} em")
        ocak = SIRKY_EM.get(d)
        if ocak is None:
            chyby.append(f"neznámy druh „{d}“")
        elif abs(m["druhEm"] - ocak) > 0.012:
            chyby.append(f"druh „{d}“ široký {m['druhEm']} em, kapitálky {ocak} em (písmo sa nenačítalo?)")
        if m["druhTransform"] != "none" or m["druhCaps"] != "normal" or m["druhSpacing"] not in ("normal", "0px"):
            chyby.append(f"druh má CSS {m['druhTransform']} / {m['druhCaps']} / {m['druhSpacing']}")
        info.append(f"druh „{d}“ {m['druhEm']} em pri {m['druhPx']} px ({m['kapitalky']})")
    out(("CHYBA " if chyby else "OK    ") + f"{meno} {s}: " + "; ".join(chyby + info))
    return 1 if chyby else 0


# Tlač (9. 12. 2026, Grafika: staršie odchýlky opraviť): krátky text na jeden list, dlhý začína na 1. liste, pätička
# na poslednom. Na porovnanie sa tie isté stránky vytlačia aj so štýlom pred 8. 12. (styl-pred.css, commit 2120912)
# a s variantmi tlače (CSS pridané na koniec styl.css), adresy /__<variant>/sk/texty/<text>/.
TLAC = [("usne", "Ušné", "48", True), ("zlost", "Zlosť", "7", True), ("sloboda", "Sloboda", "24", True),
        ("meditacia", "Meditácia", "28", False)]
V3 = "@media print { html { height: 100%; } body { min-height: 100%; } }"
BLOK = " @media print { body { display: block; } main:has(.listovanie) { display: block; } }"
SIRKA = " @media print { article.text:not(:has(.stlpec, .okraj)) { width: auto; } }"
VARIANTY = {
    # 1. kolo 9. 12.: v3-percenta opravilo Safari (krátky text na 1 list, číslo dole). 2. kolo: Firefox Meditáciu
    # nepomohlo body ani main ako blok, ani mriežka. 3. kolo: obe ako blok naraz a staršie štýly webu (kedy to prestalo).
    "pred": None,
    "v3-percenta": V3,
    "x1-oba-blok": V3 + BLOK,
    "x2-oba-blok-sirka": V3 + BLOK + SIRKA,
    "h1-styl-pred-stredom": "SUBOR:styl-pred-stred.css",     # styl.css pred 97f3a6b (text na stred, 6. 12.)
    "h2-styl-so-stredom": "SUBOR:styl-stred.css",            # styl.css v 97f3a6b
}


def pridaj_varianty(W):
    """Do kópie skúšobného webu W pridá stránky na tlač so starým štýlom a s variantmi tlače."""
    import os, shutil
    zaklad = open(os.path.join(W, "assets/css/styl.css"), encoding="utf-8").read()
    for v, css in VARIANTY.items():
        cesta = os.path.join(W, f"assets/css/styl-{v}.css")
        tu = os.path.dirname(os.path.abspath(__file__))
        if css is None: shutil.copy(os.path.join(tu, "styl-pred.css"), cesta)
        elif css.startswith("SUBOR:"): shutil.copy(os.path.join(tu, css[6:]), cesta)
        else: open(cesta, "w", encoding="utf-8").write(zaklad + "\n" + css + "\n")
        for t, *_ in TLAC:
            h = open(f"{W}/sk/texty/{t}/index.html", encoding="utf-8").read()
            h2 = h.replace('href="/assets/css/styl.css', f'href="/assets/css/styl-{v}.css')
            assert h2 != h
            os.makedirs(f"{W}/__{v}/sk/texty/{t}", exist_ok=True)
            open(f"{W}/__{v}/sk/texty/{t}/index.html", "w", encoding="utf-8").write(h2)


def popis_tlace(pdf, nazov, cislo):
    """Listy, názov na 1. liste, pätička na poslednom, poloha čísla textu (podiel výšky listu, 1 = spodok)."""
    import pymupdf
    d = pymupdf.open(pdf)
    cislo_poloha = None
    for i, pg in enumerate(d):
        for w in pg.get_text("words"):
            if w[4] == cislo:
                cislo_poloha = f"list {i + 1} na {w[3] / pg.rect.height:.2f}"
    return {"listov": len(d), "nazov1": nazov in d[0].get_text(), "paticka": "Impressum" in d[-1].get_text(), "cislo": cislo_poloha}


def vyhodnot_tlac(meno, t, nazov, cislo, kratky, pdf, out, variant=None):
    """Po zmene (variant None): krátky text 1 list, názov na 1. liste, pätička na poslednom. Varianty len vypíše."""
    import pymupdf
    try: pymupdf.open(pdf)[0].get_pixmap(dpi=60).save(pdf[:-4] + ".png")
    except Exception: pass
    p = popis_tlace(pdf, nazov, cislo)
    chyby = []
    if kratky and p["listov"] != 1: chyby.append(f"krátky text na {p['listov']} listy")
    if not p["nazov1"]: chyby.append("na 1. liste nie je text")
    if not p["paticka"]: chyby.append("pätička nie je na poslednom liste")
    popis = f"listov {p['listov']}, číslo {p['cislo']}" + ("; " + "; ".join(chyby) if chyby else "")
    if variant:
        out(f"VARIANT {variant:18} {meno} tlač {t}: " + ("zle  " if chyby else "dobre") + " " + popis)
        return 0
    out(("CHYBA " if chyby else "OK    ") + f"{meno} tlač {t}: {popis}")
    return 1 if chyby else 0
