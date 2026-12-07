"""Balík 1.41 (Grafika, 6. 12. 2026) – text na stred a sadzba v priestore ako v príspevku (web 7. 12. 2026, a351e5a).
   Spoločné pre všetky prehliadače: poloha a šírka článku s textom (article.text) v stĺpci stránky.
   – každý text: blok v strede stĺpca (odchýlka do 0,6 px), text, vsuvky a náhrady vnútri bloku (do 0,6 px);
   – t22 s okrajom (/sk/texty/test-sadzba-v-priestore/): blok = pole 710/38 em (+0,1 px), na užšom stĺpci celá šírka;
   – t22 bez strofy s okrajom (/sk/texty/test-stlpce/): blok podľa najdlhšieho riadku – pravý okraj textu ako v príspevku
     (7,836 em, do 0,03 em), šírka = potreba / 0,998 + 0,02 em (rezerva skriptu 1.30), mierka písma 1;
   – t09 a t17 (vsuvka a náhrada na konci najdlhšieho riadku): vnútri bloku;
   – zverejnené texty (krátky, s poznámkou pod čiarou, próza, názov s náhradou): blok na stred, text vnútri."""
import json
STRANKY = ["/sk/texty/test-sadzba-v-priestore/", "/sk/texty/test-stlpce/", "/sk/texty/test-vsuvka-na-konci-riadku/",
           "/sk/texty/test-nahrada-okraje/", "/sk/texty/inspiracia/", "/sk/texty/spro-100ty/", "/sk/texty/okienko/",
           "/sk/texty/luby-pan/", "/sk/texty/sila/"]
SIRKY = [1280, 1180, 768, 390, 360]
# modul príspevkov 1.41 (WasgensteigIG.vykresli): blok.sirka / velkostPisma
PRISPEVOK = {"test-sadzba-v-priestore": 18.6842, "test-stlpce": 7.836, "test-vsuvka-na-konci-riadku": 18.0182, "test-nahrada-okraje": 17.7211}
POLE = 710 / 38

JS_STRED = """() => { window.WasgensteigAnimacia && WasgensteigAnimacia.ukazVsetko(); window.scrollTo(0, 0);
  const a = document.querySelector('article.text'), r = a.getBoundingClientRect(), em = parseFloat(getComputedStyle(a).fontSize);
  const st = a.parentElement, cs = getComputedStyle(st), sr = st.getBoundingClientRect();
  const ml = sr.left + parseFloat(cs.paddingLeft), mr = sr.right - parseFloat(cs.paddingRight);
  let L = 1e9, R = -1e9;
  for (const o of a.querySelectorAll('h1, .druh, .text-telo')) {
    const tw = document.createTreeWalker(o, NodeFilter.SHOW_TEXT, null); let n;
    while ((n = tw.nextNode())) {
      if (n.parentElement && n.parentElement.closest('.skryte')) continue;
      const t = n.nodeValue; let i = 0, j = t.length;
      while (i < j && /\\s/.test(t.charAt(i))) i++; while (j > i && /\\s/.test(t.charAt(j - 1))) j--;
      if (i >= j) continue;
      const g = document.createRange(); g.setStart(n, i); g.setEnd(n, j);
      for (const q of g.getClientRects()) if (q.width > 0) { L = Math.min(L, q.left); R = Math.max(R, q.right); }
    }
  }
  const vs = [...a.querySelectorAll('.vsuvka, .nahrada, .okraj')].map(e => { const q = e.getBoundingClientRect(); return [+(q.left - r.left).toFixed(2), +(r.right - q.right).toFixed(2), e.className]; });
  const info = window.WasgensteigVsuvka && WasgensteigVsuvka.sadzbaInfo ? WasgensteigVsuvka.sadzbaInfo(a) : null;
  return { iw: innerWidth, dpr: devicePixelRatio, em: em, sirka_em: r.width / em, stlpec_em: (mr - ml) / em, posun_px: (r.left + r.right) / 2 - (ml + mr) / 2,
    text_vlavo_px: L - r.left, text_vpravo_px: r.right - R, potreba_em: (R - r.left) / em, blok: a.classList.contains('blok-sadzby'),
    blok_sirka: a.style.getPropertyValue('--blok-sirka'), info: info, vsuvky: vs, ua: navigator.userAgent, dbg: window.__blokDbg || null, pisma: document.fonts && document.fonts.status, stav: document.readyState, cas: Math.round(performance.now()) }; }"""


def kluc(url):
    return url.strip("/").split("/")[-1]


def vyhodnot(meno, url, m, out):
    """Vypíše riadok merania; vráti počet chýb (0 alebo 1)."""
    k, p = kluc(url), []
    S, C, em = m["sirka_em"], m["stlpec_em"], m["em"]
    info = m.get("info") or {}
    if abs(m["posun_px"]) > 0.6: p.append(f"blok nie je v strede ({m['posun_px']:+.2f} px)")
    if m["text_vlavo_px"] < -0.6 or m["text_vpravo_px"] < -0.6: p.append("text mimo bloku")
    for l, r, tr in m["vsuvky"]:
        if l < -0.6 or r < -0.6: p.append(f"{tr.split()[0]} mimo bloku ({l:+.1f}/{r:+.1f} px)")
    if S > C + 0.01: p.append("blok širší ako stĺpec")
    if k == "test-sadzba-v-priestore":
        ocak = min(C, POLE + 0.1 / em)
        if abs(S - ocak) > 0.01: p.append(f"šírka {S:.3f} em, čakané {ocak:.3f} em")
        if C >= POLE + 0.01 and info.get("mierka", 1) < 1: p.append(f"mierka {info.get('mierka')} pri širokom stĺpci")
    elif k == "test-stlpce":
        P = PRISPEVOK[k]
        if C > P / 0.998 + 0.05:
            if not m["blok"]: p.append("blok-sadzby nenastavený")
            if abs(m["potreba_em"] - P) > 0.03: p.append(f"pravý okraj textu {m['potreba_em']:.3f} em, príspevok {P:.3f} em")
            if m["blok"] and abs(S - (m["potreba_em"] / 0.998 + 0.02)) > 0.01: p.append(f"šírka {S:.3f} em nesedí s potrebou")
            if info.get("mierka", 1) < 1: p.append(f"mierka {info.get('mierka')}")
    pr = f" (príspevok {PRISPEVOK[k]:.3f} em)" if k in PRISPEVOK else ""
    sad = f" mierka {info.get('mierka')} odstup {info.get('odstup')}" if info.get("stlpce") or info.get("okraj") else ""
    out(f"{meno} {k}: šírka {S:.3f} em{pr}, stĺpec {C:.2f} em, stred {m['posun_px']:+.2f} px, text vľavo {m['text_vlavo_px']:.1f} px "
        f"vpravo {m['text_vpravo_px']:.1f} px, pravý okraj textu {m['potreba_em']:.3f} em{sad}"
        + (f", vsuvky/náhrady/okraj {len(m['vsuvky'])}" if m["vsuvky"] else "") + (" – OK" if not p else " – CHYBA: " + "; ".join(p)))
    if p and m.get("dbg") is not None or (p and "stav" in m): out(f"   ladenie: dbg={json.dumps(m.get('dbg'), ensure_ascii=False)} písma={m.get('pisma')} stav={m.get('stav')} čas={m.get('cas')}")
    return 1 if p else 0
