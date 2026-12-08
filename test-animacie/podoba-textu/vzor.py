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
        if abs(m["paticka"]["t"] - m["main"]["b"]) > tol:
            chyby.append(f"pätička {m['paticka']['t']} nie je pod stranou {m['main']['b']}")
        # 2. text v strede: medzera nad textom = medzera pod ním (pri dlhom obe 0)
        if abs(m["hore"] - m["dole"]) > tol:
            chyby.append(f"text nie je v strede: hore {m['hore']}, dole {m['dole']}")
        info.append(f"strana {m['main']['t']}–{m['main']['b']} (svh {m['svh']}, okno {m['okno']}), pätička {m['paticka']['t']}, "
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


# Tlač: má ostať ako pred zmenou (Grafika rieši len obrazovku). Na porovnanie sa tie isté stránky vytlačia aj so štýlom
# webu pred zmenou (styl-pred.css = styl.css z 8. 12. 2026, commit 2120912), adresy /__pred/sk/texty/<text>/.
TLAC = [("usne", "Ušné"), ("zlost", "Zlosť"), ("sloboda", "Sloboda"), ("meditacia", "Meditácia")]


def pridaj_pred(W):
    """Do kópie skúšobného webu W pridá stránky na tlač so starým štýlom."""
    import os, shutil
    shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)), "styl-pred.css"), os.path.join(W, "assets/css/styl-pred.css"))
    for s, _ in TLAC:
        h = open(f"{W}/sk/texty/{s}/index.html", encoding="utf-8").read()
        h2 = h.replace('href="/assets/css/styl.css', 'href="/assets/css/styl-pred.css')
        assert h2 != h
        os.makedirs(f"{W}/__pred/sk/texty/{s}", exist_ok=True)
        open(f"{W}/__pred/sk/texty/{s}/index.html", "w", encoding="utf-8").write(h2)


def vyhodnot_tlac(meno, s, nazov, pdf_po, pdf_pred, out):
    """Porovná tlač po zmene s tlačou pred zmenou: rovnaký počet listov, názov na 1. liste, pätička na poslednom."""
    import pymupdf
    po, pred = pymupdf.open(pdf_po), pymupdf.open(pdf_pred)
    po[0].get_pixmap(dpi=60).save(pdf_po[:-4] + ".png")
    chyby = []
    if len(po) != len(pred): chyby.append(f"listov {len(po)}, pred zmenou {len(pred)}")
    if nazov not in po[0].get_text(): chyby.append("na 1. liste nie je text")
    if "Impressum" not in po[-1].get_text(): chyby.append("pätička nie je na poslednom liste")
    out(("CHYBA " if chyby else "OK    ") + f"{meno} tlač {s}: listov {len(po)} (pred zmenou {len(pred)})" + ("; " + "; ".join(chyby) if chyby else ""))
    return 1 if chyby else 0
