"""Podoba stránky textu (Grafika 8. 12. 2026, návrh „Výber“): meranie a vyhodnotenie, spoločné pre všetky prehliadače.
   1. druh textu kapitálkami písmom Wasgensteig Kapitalky (0,9 em),
   2. krátky text v strede medzi čiarou záhlavia a listovaním (dlhý začína hore); od 11. 12. 2026 (Michael: text bol
      priveľmi nízko) stojí viditeľný text (názov a text) v strede medzi čiarou záhlavia a číslom (vložka pod textom
      zoberie rozdiel odstupov nad a pod textom, pri skrytom názve aj jeho miesto; pri malom voľnom mieste text začne hore),
   3. strana s textom cez celú obrazovku (100svh), pätička až pod ňou; úvod, obsah, Autor a stránka dňa bez zmeny.
   4. (Grafika 1.43, 11. 12. 2026) úroveň schodu: každý verš so schodom začína pod koncom najbližšieho verša nad ním
      s nižšou úrovňou (po znížení preskočenej úrovne), o 0,2 em ďalej; /sk/texty/test-schody/?pismo=38 (t33 pri písme
      38 px, okno aspoň 1000 px): ľavý okraj obrysu písma veršov oproti 1. veršu strofy ako v tabuľke Grafiky (do 1 px)."""

# Meranie v stránke: arrow funkcia, výsledok je objekt (Playwright evaluate, WKWebView JSON.stringify((JS)())).
JS = r"""() => {
  if (location.search.indexOf('pismo=38') >= 0 && !document.getElementById('pismo38')) {   // t33 pri písme 38 px (Grafika 1.43)
    const st = document.createElement('style'); st.id = 'pismo38'; st.textContent = '.text-telo { font-size: 38px !important; }';
    document.head.appendChild(st); window.WasgensteigVsuvka && WasgensteigVsuvka.uprav(document);
  }
  const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return {t: +(b.top + scrollY).toFixed(1), b: +(b.bottom + scrollY).toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1), tv: +b.top.toFixed(1), bv: +b.bottom.toFixed(1)}; };
  const main = document.querySelector('main'), cs = getComputedStyle(main);
  const druh = document.querySelector('p.druh');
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
  // stĺpec (obsah main) a druh vľavo hore, názov v strede, tlačidlo „prehrať znova“ vpravo (Grafika 9. 12. 2026)
  const mb = main.getBoundingClientRect();
  o.stlpecL = +(mb.left + parseFloat(cs.paddingLeft)).toFixed(1); o.stlpecR = +(mb.right - parseFloat(cs.paddingRight)).toFixed(1);
  o.druhMB = druh ? parseFloat(getComputedStyle(druh).marginBottom) : 0;
  o.druhL = druh ? +druh.getBoundingClientRect().left.toFixed(1) : null;
  o.druhPrvy = druh ? (druh.parentElement === main && main.firstElementChild === druh) : null;
  const h1 = document.querySelector('.text-hlavicka h1'), art = document.querySelector('article.text');
  if (h1) {
    const hb = h1.getBoundingClientRect(), ab = art.getBoundingClientRect();
    o.h1Align = getComputedStyle(h1).textAlign; o.h1Cx = +((hb.left + hb.right) / 2).toFixed(1); o.clanokCx = +((ab.left + ab.right) / 2).toFixed(1);
    o.h1Stred = +(hb.top + hb.height / 2 + scrollY).toFixed(1); o.h1Skryty = h1.classList.contains('bez-nazvu');
    const w = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const i = n.data.search(/\S/); if (i < 0 || n.parentElement.closest('ins, .skryte')) continue;
      const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + 1); const r = rg.getBoundingClientRect(); o.pismenoStred = +(r.top + r.height / 2 + scrollY).toFixed(1); break; }
    const rg = document.createRange(); rg.selectNodeContents(h1); const rs = [...rg.getClientRects()].filter(x => x.width > 0);
    if (rs.length) { const t0 = Math.min(...rs.map(x => x.top)); o.h1PravyOkraj = +Math.max(...rs.filter(x => x.top < t0 + 0.6 * parseFloat(getComputedStyle(h1).fontSize)).map(x => x.right)).toFixed(1); }
  }
  const btn = document.querySelector('.animacia-znova');
  if (btn && !btn.hidden && getComputedStyle(btn).display !== 'none') { o.tlacidlo = r(btn); const bb = btn.getBoundingClientRect(); o.tlacidloL = +bb.left.toFixed(1); o.tlacidloR = +bb.right.toFixed(1); }
  if (text && list) { const vrch = druh && druh.parentElement === main ? o.druh.b + o.druhMB : o.main.t + o.padTop;
    o.hore = +(o.text.t - vrch).toFixed(1); o.dole = +(o.list.t - o.text.b).toFixed(1);
    // viditeľný text: od písmen názvu (pri skrytom názve od textu) po spodok textu; cieľ = stred medzi čiarou a číslom
    const pis = (el) => { if (!el) return []; const g = document.createRange(); g.selectNodeContents(el); return [...g.getClientRects()].filter(x => x.width > 0 && x.height > 0); };
    const nz = h1 && !h1.classList.contains('bez-nazvu') ? pis(h1) : [], tl = pis(text.querySelector('.text-telo'));
    const c = pis(document.querySelector('.listovanie-cislo'));
    if (tl.length && c.length) { const vt = Math.min(...nz.concat(tl).map(x => x.top)), vb = Math.max(...tl.map(x => x.bottom));
      o.viditelnyStred = +((vt + vb) / 2 + scrollY).toFixed(1);
      o.ciel = +((o.hlavicka.b + Math.min(...c.map(x => x.top)) + scrollY) / 2).toFixed(1); } }
  if (druh) {
    const cd = getComputedStyle(druh);
    o.druhText = druh.textContent.trim(); o.druhPismo = cd.fontFamily; o.druhPx = parseFloat(cd.fontSize);
    o.druhPomer = +(parseFloat(cd.fontSize) / parseFloat(getComputedStyle(druh.parentElement).fontSize)).toFixed(3);
    o.druhTransform = cd.textTransform; o.druhCaps = cd.fontVariantCaps; o.druhSpacing = cd.letterSpacing;
    const s = document.createElement('span'); s.textContent = o.druhText; s.style.whiteSpace = 'nowrap'; druh.appendChild(s);
    o.druhEm = +(s.getBoundingClientRect().width / o.druhPx).toFixed(4); s.remove();
    o.kapitalky = document.fonts ? [...document.fonts].filter(f => f.family.replace(/"/g, '') === 'Wasgensteig Kapitalky').map(f => f.status).join(',') : '?';
  }
  // 4. schody (Grafika 1.43): začiatok verša = koniec kotvy (najbližší verš nad ním s nižšou úrovňou) + 0,2 em
  if (document.querySelector('.text-telo .vers.schod')) {
    const prvy = (v) => { const tw = document.createTreeWalker(v, NodeFilter.SHOW_TEXT); let n;
      while ((n = tw.nextNode())) { const i = n.data.search(/\S/); if (i < 0) continue; const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + 1); return {q: g.getBoundingClientRect(), n: n, i: i}; } return null; };
    const koniec = (v) => { const g = document.createRange(); g.selectNodeContents(v); const q = [...g.getClientRects()].filter(x => x.width > 0);
      const b = Math.max(...q.map(x => x.bottom)); return Math.max(...q.filter(x => x.bottom > b - 2).map(x => x.right)); };
    const cv = document.createElement('canvas').getContext('2d');
    o.schody = []; o.schody38 = []; o.lsb = []; o.xy = []; o.dpr = devicePixelRatio;
    [...document.querySelectorAll('.text-telo .strofa')].forEach((p, si) => {
      const vs = [...p.querySelectorAll(':scope > .vers')], u = [], ink = [];
      vs.forEach((v, vi) => {
        let n = 0; if (v.classList.contains('schod') && vi > 0) n = Math.min(parseInt(v.getAttribute('data-schod') || '1', 10), u[vi - 1] + 1);
        u.push(n);
        const f = prvy(v); const cs = getComputedStyle(f.n.parentElement); cv.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
        const lsb = cv.measureText(f.n.data[f.i]).actualBoundingBoxLeft; ink.push(f.q.left - lsb); o.lsb.push(+lsb.toFixed(2));
        o.xy.push(f.q.left);
        if (!n) return;
        let k = vi - 1; while (k > 0 && u[k] >= n) k--;
        const em = parseFloat(getComputedStyle(v).fontSize), kon = koniec(vs[k]), ocak = kon + 0.2 * em; o.xy.push(kon);
        o.schody.push({s: si + 1, v: vi + 1, u: n, kotva: k + 1, rozdiel: +(f.q.left - ocak).toFixed(2)});
      });
      o.schody38.push(ink.map(x => +(x - ink[0]).toFixed(1)));
    });
    o.pismoTextu = parseFloat(getComputedStyle(document.querySelector('.text-telo .vers')).fontSize);
  }
  return o;
}"""

# Šírka slova v Wasgensteig Kapitalky v em (Chromium 8. 12. 2026, s vyrovnaním dvojíc; EB Garamond malými písmenami je asi o štvrtinu užšie).
SIRKY_EM = {"báseň": 2.883, "báseň v próze": 6.929, "lyrická próza": 7.167, "aforizmus": 5.263, "epigram": 4.07,
            "palimpsest": 5.466, "príslovie": 4.736, "oživená fráza": 7.189, "úvaha": 3.178}

# Texty (všetky druhy; sloboda a svet s animáciou opráv, slnko-zhaslo a svet bez názvu) a stránky, ktoré sa meniť nemajú.
TEXTY = ["/sk/texty/usne/", "/sk/texty/zlost/", "/sk/texty/sloboda/", "/sk/texty/meditacia/", "/sk/texty/okienko/",
         "/sk/texty/bez-masiek/", "/sk/texty/zivnost/", "/sk/texty/slnko-zhaslo/", "/sk/texty/svet/",
         "/sk/texty/mysel-v-tichu/", "/sk/texty/bez-otazok-a-ocakavani/", "/sk/texty/ochrana/", "/sk/texty/poucenie/",
         "/sk/texty/cap-zahradnikom/", "/sk/texty/test-sadzba-v-priestore/", "/sk/texty/test-stlpce/",
         "/sk/texty/test-nahrada-okraje/", "/sk/texty/kto-chce-psa/", "/sk/texty/test-schody/", "/sk/texty/test-schody/?pismo=38"]
INE = ["/sk/", "/sk/texty/", "/sk/autor/", "/sk/druhy/epigramy/", "/sk/den/2026-12-09/", "/sk/den/2026-12-22/"]
STRANKY = TEXTY + INE
# Skutočné Safari v simulátore: menej stránok (každá s dvoma snímkami)
STRANKY_IOS = ["/sk/texty/usne/", "/sk/texty/zlost/", "/sk/texty/sloboda/", "/sk/texty/kto-chce-psa/", "/sk/texty/meditacia/",
               "/sk/texty/poucenie/", "/sk/texty/test-sadzba-v-priestore/", "/sk/texty/test-schody/", "/sk/", "/sk/den/2026-12-22/"]
OKNA = [(390, 844), (768, 1024), (1280, 800), (1440, 900)]


def kluc(s):
    k = s.strip("/").replace("/", "-").replace("?", "-").replace("=", "")
    return k or "koren"


# t33 (Grafika 1.43): ľavý okraj obrysu písma veršov oproti 1. veršu strofy pri písme 38 px (Chromium, skript 1.31 = modul)
VZOR_SCHODY = [[0, 67, 67, 163, 67], [0, 176, 330, -2, 204], [0, 163, 208, 1, 147, 407]]


def vyhodnot_schody(m, chyby, info, webkit=False):
    """Schody (Grafika 1.43): pravidlo kotvy pri každej veľkosti; tabuľka t33 pri písme 38 px v okne aspoň 1000 px."""
    if m.get("schody") is None:
        return
    # WebKit (Safari na Macu, iPhone, iPad, aj ako aplikácia): verš so schodom začína o 0,6–1 px skôr, ako hovorí pravidlo
    # (aj pri hustote 3, aj pri [schod] od 1.27 – t22 sa s 1.43 nezmenil, snímky aplikácie na iOS zhodné). Tolerancia 1 px.
    # Tabuľka t33 (obrys písma) je vo WebKite len informácia: canvas actualBoundingBoxLeft tam vracia 0 namiesto záporných
    # hodnôt (Chromium −1 pri „S“, „P“, „O“), takže obrys sa nedá zmerať presne (zistené 11. 12. 2026).
    tol = 1.0 if webkit else 0.6
    zle = [x for x in m["schody"] if abs(x["rozdiel"]) > tol]
    for x in zle: chyby.append(f"schod strofa {x['s']}, verš {x['v']} (úroveň {x['u']}, kotva verš {x['kotva']}): {x['rozdiel']:+} px od konca kotvy + 0,2 em")
    info.append(f"schodov {len(m['schody'])}, odchýlka do {max([abs(x['rozdiel']) for x in m['schody']] or [0])} px (písmo {m.get('pismoTextu')} px"
                + (", WebKit: tolerancia 1 px" if webkit else "") + f", hustota {m.get('dpr')})")
    if abs((m.get("pismoTextu") or 0) - 38) < 0.01 and m.get("sirkaOkna", 0) >= 1000:
        rozd = [[round(a - c, 1) for a, c in zip(x, y)] for x, y in zip(m["schody38"], VZOR_SCHODY)]
        # Obrys písma (ink) = začiatok písmena − actualBoundingBoxLeft z canvasu; vo WebKite je tabuľka len informácia.
        if (any(abs(d) > 1.0 for r_ in rozd for d in r_) and not webkit) or [len(x) for x in m["schody38"]] != [len(x) for x in VZOR_SCHODY]:
            chyby.append(f"t33 pri 38 px: {m['schody38']} (rozdiel od Grafiky {rozd})")
        info.append(f"t33 pri 38 px oproti Grafike {rozd}; canvas actualBoundingBoxLeft prvých písmen {m.get('lsb')}")


def vyhodnot(meno, s, m, out, tol=0.75):
    """Vypíše výsledok stránky a vráti počet chýb."""
    if not isinstance(m, dict) or "main" not in m:
        out(f"CHYBA {meno} {s}: bez merania {str(m)[:200]}")
        return 1
    chyby, info = [], []
    vyhodnot_schody(m, chyby, info, webkit=any(k in meno for k in ("webkit", "safari", "ios")))
    if "pismo=38" in s:   # stránka len na tabuľku schodov (písmo 38 px), ostatné merania by sedeli na iné písmo
        out(("CHYBA " if chyby else "OK    ") + f"{meno} {s}: " + "; ".join(chyby + info))
        return 1 if chyby else 0
    jeText = m.get("list") is not None
    if jeText:
        # 3. strana cez celú obrazovku: spodok main aspoň po spodok malého výrezu (svh), pätička hneď pod ním
        if m["main"]["b"] < m["svh"] - tol:
            chyby.append(f"strana končí na {m['main']['b']}, výrez {m['svh']}")
        # pätička hneď pod stranou; na telefóne (dotyk, úzke okno) o 7 rem nižšie (Grafika 9. 12. 2026)
        odstup = 7 * m["rem"] if m.get("telefon") else 0
        if abs(m["paticka"]["t"] - m["main"]["b"] - odstup) > tol:
            chyby.append(f"pätička {m['paticka']['t']} nie je {odstup:g} px pod stranou {m['main']['b']}")
        # 2. text v strede (Michael 11. 12. 2026): viditeľný text najviac 3 px pod stredom medzi čiarou záhlavia a číslom
        #    a najviac 12 px nad ním (vsuvka nad riadkom ho zdvihne); keď voľné miesto nestačí, text začne hore
        #    (nad ním 0) a stred môže byť nižšie; dlhý text: nad aj pod ním 0
        posun = None
        if m.get("viditelnyStred") is not None and m["hore"] > tol:
            posun = round(m["viditelnyStred"] - m["ciel"], 1)
            if posun > 3 or posun < -12: chyby.append(f"text nie je v strede: {m['viditelnyStred']} / stred {m['ciel']} ({posun:+})")
        if m["hore"] <= tol and m["dole"] > tol and m.get("viditelnyStred") is not None and m["viditelnyStred"] < m["ciel"] - 12:
            chyby.append(f"text hore, hoci by sa zmestil do stredu ({m['viditelnyStred']} / {m['ciel']})")
        info.append(f"strana {m['main']['t']}–{m['main']['b']} (svh {m['svh']}, okno {m['okno']}), pätička {m['paticka']['t']}{' (telefón)' if m.get('telefon') else ''}, "
                    + (f"dlhý text {m['hore']}/{m['dole']}" if m['hore'] <= tol and m['dole'] <= tol else
                       f"text hore (málo miesta) {m['hore']}/{m['dole']}" if m['hore'] <= tol else
                       f"v strede {posun:+} px od stredu čiara–číslo (voľné {m['hore']}/{m['dole']})"))
    else:
        if m["minH"] not in ("auto", "0px"):
            chyby.append(f"stránka bez listovania má min-height {m['minH']}")
        if s == "/sk/" and m.get("uvod") != "justify":
            chyby.append(f"úvod nie je do bloku ({m.get('uvod')})")
        info.append(f"bez zmeny rozloženia (min-height {m['minH']}, main {m['main']['t']}–{m['main']['b']})")
    # druh vľavo hore (na okraji stĺpca; na stránke textu prvý v main), názov v strede, tlačidlo na pravom okraji
    # vo výške 1. riadku názvu a názov do neho nezasahuje (Grafika 9. 12. 2026)
    if m.get("druhL") is not None:
        if abs(m["druhL"] - m["stlpecL"]) > tol: chyby.append(f"druh nie je na ľavom okraji stĺpca ({m['druhL']}, stĺpec {m['stlpecL']})")
        if jeText and not m.get("druhPrvy"): chyby.append("druh nie je prvý v main")
        if jeText and abs(m["druh"]["t"] - (m["main"]["t"] + m["padTop"])) > tol: chyby.append(f"druh nie je hore pod čiarou ({m['druh']['t']})")
    if m.get("h1Align") is not None:
        if m["h1Align"] != "center": chyby.append(f"názov zarovnaný {m['h1Align']}")
        if abs(m["h1Cx"] - m["clanokCx"]) > tol: chyby.append(f"názov nie je v strede článku ({m['h1Cx']} / {m['clanokCx']})")
        info.append(f"druh {m.get('druhL')}, názov v strede {m['h1Cx']}")
    if m.get("tlacidlo"):
        t = m["tlacidlo"]; stred = t["t"] + t["h"] / 2
        ciel = m["h1Stred"] if m.get("h1Skryty") or m.get("pismenoStred") is None else m["pismenoStred"]
        if abs(t["w"] - 44) > tol or abs(t["h"] - 44) > tol: chyby.append(f"tlačidlo {t['w']} × {t['h']}")
        if abs(stred - ciel) > 1.0: chyby.append(f"tlačidlo nie je na strede 1. riadku názvu ({stred:.1f} / {ciel})")
        if m.get("h1PravyOkraj") and m["h1PravyOkraj"] > m["tlacidloL"] + 0.5: chyby.append(f"názov zasahuje do tlačidla ({m['h1PravyOkraj']} > {m['tlacidloL']})")
        if abs(m["tlacidloR"] - (m["stlpecR"] + 10)) > tol: chyby.append(f"tlačidlo nie je na pravom okraji stĺpca ({m['tlacidloR']}, stĺpec {m['stlpecR']})")
        info.append(f"tlačidlo {stred:.1f} / riadok {ciel}, vpravo {m['tlacidloR']} (stĺpec {m['stlpecR']}), medzera od názvu {m['tlacidloL'] - (m.get('h1PravyOkraj') or 0):.0f}")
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


# Tlač: krátky text na jeden list, dlhý začína na 1. liste, pätička na poslednom. Na porovnanie sa tie isté stránky
# vytlačia aj v podobe pred zmenou (HTML je rovnaké, styl-pred.css: web 9. 12. 2026, commit 2aa832f – šípky
# a číslo dole na liste) a s variantmi tlače (CSS pridané na koniec styl.css), adresy /__<variant>/sk/texty/<text>/.
# Tlač bez listovania (Grafika a Michael 9. 12. 2026: bez šípok; číslo pod textom vo Firefoxe presunulo Žalúzie celé
# na 2. list, preto bez čísla): pridaj_varianty(W, vsetky=True) tlačí všetky zverejnené texty a suhrn_tlace porovná
# počet listov s „pred“ (Chromium, Firefox, Safari na Macu; iOS len TLAC).
TLAC = [("usne", "aforizmus", "48", True), ("zlost", "epigram", "7", True), ("sloboda", "palimpsest", "24", True),
        ("meditacia", "báseň", "28", False), ("slobodna", "báseň", "3", False),
        ("mier-a-laska", "báseň", "2", False), ("test-schody", "báseň", "933", False)]   # test-schody: v Safari na 1 list nevyjde (dlhší text)

# t33 pri tlači (Grafika 1.43): prvé slová veršov a úroveň schodu podľa zápisu (po znížení preskočenej úrovne)
SCHODY_VERSE = [[("Svet", 0), ("Priedomie", 1), ("Svetlo", 1), ("Svet", 2), ("Svedomie", 1)],
                [("Slovo", 0), ("Sloboda", 1), ("slovo", 2), ("Ale", 0), ("čítať?", 1)],
                [("Peklo", 0), ("Sú", 1), ("v", 2), ("Oddelené", 0), ("jemným", 1), ("Je", 2)]]


def tlac_schody(pdf):
    """V PDF: začiatok každého schodového verša = koniec kotvy (posledné slovo jej riadku) + 0,2 písma; vráti zoznam odchýlok (pt)."""
    import pymupdf
    pg = pymupdf.open(pdf)[0]
    riadky = []   # (y, x0 prvého slova, x1 posledného slova, prvé slovo, veľkosť písma)
    for b in pg.get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            sp = [x for x in l["spans"] if x["text"].strip()]
            if not sp: continue
            slova = " ".join(x["text"] for x in sp).split()
            riadky.append((round(l["bbox"][1], 1), sp[0]["bbox"][0], sp[-1]["bbox"][2], slova[0], sp[0]["size"]))
    riadky.sort()
    vys, i = [], 0
    for si, strofa in enumerate(SCHODY_VERSE):
        najdene = []
        for slovo, u in strofa:
            while i < len(riadky) and riadky[i][3] != slovo: i += 1
            if i == len(riadky): return [f"strofa {si + 1}: verš „{slovo}“ v PDF nie je"]
            najdene.append((riadky[i], u)); i += 1
        for vi, ((y, x0, x1, sl, vel), u) in enumerate(najdene):
            if not u: continue
            k = vi - 1
            while k > 0 and najdene[k][1] >= u: k -= 1
            ocak = najdene[k][0][2] + 0.2 * vel
            if abs(x0 - ocak) > 1.0: vys.append(f"strofa {si + 1}, verš {vi + 1} „{sl}“: {x0 - ocak:+.1f} pt")
    return vys
V3 = "@media print { html { height: 100%; } body { min-height: 100%; } }"
BLOK = " @media print { body { display: block; } main:has(.listovanie) { display: block; } }"
SIRKA = " @media print { article.text:not(:has(.stlpec, .okraj)) { width: auto; } }"
VARIANTY = {
    # 9. 12.: v3-percenta (výška pri tlači v percentách) opravilo Safari a je na webe. Firefox: Meditácia a Slobodná
    # (2 zo 61 textov) – keď sa článok zmestí a listovanie nie, Firefox presunie celý článok na ďalší list
    # (ladenie-firefox.py, 9 kôl); bez listovania pri tlači sa to nestane – rozhodne Michael.
    "pred": None,
    # 11. 12.: Safari (Mac, iPad ako aplikácia) pri tlači rozdelí pätičku na dva listy, keď sa text s pätičkou na list
    # práve nezmestí (test-schody: „© Michael Hock“ a „Ochrana údajov“ na 2. liste), aj so starým štýlom. Nepomohlo
    # break-inside: avoid ani pätička ako jeden atomický riadok (inline-flex, skúšané 11. 12.): Safari pri tlači delí
    # stránku len medzi riadkami textu. Zverejnené texty to nemajú (SÚHRN).
}
VYSLEDKY_TLACE = {}


def pridaj_varianty(W, vsetky=False):
    """Do kópie skúšobného webu W pridá stránky na tlač so starým štýlom a s variantmi tlače.
       vsetky=True: TLAC sa doplní o všetky zverejnené texty (krátky = None, porovnáva sa len s „pred“)."""
    import os, shutil, glob, re, html as _html
    if vsetky:
        mam = {t for t, *_ in TLAC}
        for f in sorted(glob.glob(f"{W}/sk/texty/*/index.html")):
            t = f.split("/")[-2]; h = open(f, encoding="utf-8").read()
            if t in mam or t.startswith("test-"): continue
            c = re.search(r'class="listovanie-cislo"[^>]*>(\d+)<', h)
            n = re.search(r'<p class="druh">(?:<a[^>]*>)?([^<]+)<', h)   # druh je prvý na liste aj pri skrytom názve
            if c and n: TLAC.append((t, _html.unescape(n.group(1)).strip(), c.group(1), None))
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


PATICKA = {"Pridať", "na", "plochu", "©", "Michael", "Hock", "Impressum", "Ochrana", "údajov"}


def popis_tlace(pdf, druh, cislo):
    """Listy, začiatok textu na 1. liste, pätička na poslednom, poloha čísla textu (podiel výšky listu, 1 = spodok)
       a jeho odstup od posledného riadku textu nad ním (v bodoch). Druh stojí od 9. 12. mimo článku a je na 1. liste
       vždy; text na 1. liste = aspoň 2 slová pod druhom okrem pätičky (Firefox inak presunie celý článok)."""
    import pymupdf
    d = pymupdf.open(pdf)
    cislo_poloha, odstup = None, None
    for i, pg in enumerate(d):
        slova = pg.get_text("words")
        for w in slova:
            if w[4] == cislo:
                cislo_poloha = f"list {i + 1} na {w[3] / pg.rect.height:.2f}"
                nad = [v[3] for v in slova if v[3] < w[1] and v[4] not in PATICKA]
                if nad: odstup = round(w[1] - max(nad), 1)
    s1 = d[0].get_text("words"); prvy = druh.split()[0].lower()
    y = next((w[3] for w in s1 if w[4].lower().strip(".,") == prvy), None)
    text1 = y is not None and sum(1 for w in s1 if w[1] > y + 2 and w[4] not in PATICKA) >= 2
    return {"listov": len(d), "nazov1": text1, "paticka": "Impressum" in d[-1].get_text(), "cislo": cislo_poloha, "odstup": odstup}


def vyhodnot_tlac(meno, t, nazov, cislo, kratky, pdf, out, variant=None):
    """Po zmene (variant None): krátky text 1 list, názov na 1. liste, pätička na poslednom. Varianty len vypíše."""
    import pymupdf
    try: pymupdf.open(pdf)[0].get_pixmap(dpi=60).save(pdf[:-4] + ".png")
    except Exception: pass
    p = popis_tlace(pdf, nazov, cislo)
    chyby = []
    if kratky and p["listov"] != 1: chyby.append(f"krátky text na {p['listov']} listy")
    if not p["nazov1"]: chyby.append("na 1. liste nie je text")
    if not p["paticka"]:
        if t == "test-schody" and variant is None and meno.split()[0] in ("safari-mac", "ios-app"):
            pass   # známe: Safari delí pätičku tohto textu na dva listy aj so starým štýlom (pozri VARIANTY)
        else: chyby.append("pätička nie je na poslednom liste")
    if variant is None and p["cislo"] is not None: chyby.append("tlačí sa číslo")
    if variant is None and t == "test-schody": chyby += ["schod pri tlači " + x for x in tlac_schody(pdf)]
    popis = f"listov {p['listov']}, číslo {p['cislo']}" + (f" ({p['odstup']} pt pod textom)" if p["odstup"] is not None and variant != "pred" else "") + ("; " + "; ".join(chyby) if chyby else "")
    VYSLEDKY_TLACE[(meno, t, variant or "po")] = dict(p, chyby=chyby)
    if kratky is None:   # ďalšie texty: len do súhrnu
        return 0
    if variant:
        out(f"VARIANT {variant:18} {meno} tlač {t}: " + ("zle  " if chyby else "dobre") + " " + popis)
        return 0
    out(("CHYBA " if chyby else "OK    ") + f"{meno} tlač {t}: {popis}")
    return 1 if chyby else 0


def suhrn_tlace(meno, out):
    """Porovná tlač všetkých textov po zmene s „pred“: počet listov, text na 1. liste, pätička na poslednom liste.
       Chyba = po zmene horšie ako pred (viac listov, text nie na 1. liste, pätička nie na poslednom, chýba číslo)."""
    texty = sorted({t for (m, t, v) in VYSLEDKY_TLACE if m == meno})
    zle, rovnako, menej, riadky = 0, 0, 0, []
    for t in texty:
        po, pred, bez = (VYSLEDKY_TLACE.get((meno, t, v)) for v in ("po", "pred", "cislo-pod-textom"))
        if not po or not pred: continue
        horsie = []
        if po["listov"] > pred["listov"]: horsie.append(f"listov {pred['listov']} → {po['listov']}")
        if pred["nazov1"] and not po["nazov1"]: horsie.append("text už nie je na 1. liste")
        if pred["paticka"] and not po["paticka"]: horsie.append("pätička nie je na poslednom liste")
        if po["cislo"] is not None: horsie.append("tlačí sa číslo (listovanie)")
        if po["listov"] < pred["listov"]: menej += 1; riadky.append(f"MENEJ {meno} tlač {t}: listov {pred['listov']} → {po['listov']}")
        elif not horsie: rovnako += 1
        b = f"; s číslom pod textom listov {bez['listov']}, text na 1. liste {bez['nazov1']}" if bez else ""
        if horsie or not po["nazov1"]:
            zle += 1 if horsie else 0
            riadky.append(f"{'CHYBA' if horsie else 'POZOR'} {meno} tlač {t}: pred {pred['listov']} (text na 1. liste {pred['nazov1']}), "
                          f"po {po['listov']} (text na 1. liste {po['nazov1']}, číslo {po['cislo']}){b}" + ("; " + "; ".join(horsie) if horsie else ""))
    for r in riadky: out(r)
    odstupy = sorted({VYSLEDKY_TLACE[(meno, t, 'po')]['odstup'] for t in texty if (meno, t, 'po') in VYSLEDKY_TLACE} - {None})
    out(f"SÚHRN {meno} tlač {len(texty)} textov: listov ako pred {rovnako}, menej {menej}, horšie {zle}")
    for v in VARIANTY:   # varianty oproti stavu po zmene (len informácia)
        if v == "pred": continue
        ine = []
        for t in texty:
            po, x = VYSLEDKY_TLACE.get((meno, t, "po")), VYSLEDKY_TLACE.get((meno, t, v))
            if not po or not x: continue
            if (x["listov"], x["nazov1"], x["paticka"]) != (po["listov"], po["nazov1"], po["paticka"]):
                ine.append(f"{t} (listov {po['listov']} → {x['listov']}, pätička na poslednom {po['paticka']} → {x['paticka']})")
        n = sum(1 for t in texty if (meno, t, v) in VYSLEDKY_TLACE)
        out(f"SÚHRN VARIANT {v} {meno} tlač {n} textov: inak ako po zmene {len(ine)}" + (": " + "; ".join(ine) if ine else ""))
    return zle
