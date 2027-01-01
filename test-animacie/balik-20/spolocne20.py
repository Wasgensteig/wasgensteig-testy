"""Skúška balíka Grafiky 2.0 (písmo Orol 21 namiesto EB Garamond), 1. 1. 2027 – spoločné časti.
   Porovnáva sa starý web (1.47, ../podoba-textu/test) a nový (2.0, test/; písmo stiahne pisma.sh). V stránke beží merania.js.
   Pokyny Grafiky (POKYNY-2.0, bod 6): Jestvoje a Sprostorekosť pri 390 px zalomený prvý verš, vyvážený a v strede; ÚVstup
   „V“ mimo lomky; Poučenie, Skromunosnosť, Zabehnutý systém, Ochrana („sa“ medzi slovami), Ako som obišiel; obsah, stránka
   dňa a text Hrešby. Vsuvky web – modul 2.0 do 0,005 em, bez chýb v konzole, tlač text hore a rozdelená ako dnes, na počítači
   (22 px) sa žiadny verš ani názov nezalomí inak ako dnes."""
import functools, glob, http.server, json, os, re, shutil, tempfile, threading
D = os.path.dirname(os.path.abspath(__file__))
STARY = os.path.join(D, "..", "podoba-textu", "test")
NOVY = os.path.join(D, "test")
HLAVNE = ["/sk/", "/sk/texty/jestvoje/",   # „/“ len presmeruje na /sk/ (úvod s logom)
          "/sk/texty/sprostorekost/", "/sk/texty/uvstup/", "/sk/texty/poucenie/", "/sk/texty/skromunosnost/",
          "/sk/texty/zabehnuty-system/", "/sk/texty/ochrana/", "/sk/texty/ako-som-obisiel/", "/sk/texty/", "/sk/den/2027-01-01/",
          "/sk/hresba/argument/", "/sk/texty/test-vsuvka/", "/sk/texty/test-zvyraznenie-nadpis-vsuvka/", "/sk/texty/test-nadpis-medium/"]
ZALOMENE = ["/sk/texty/jestvoje/", "/sk/texty/sprostorekost/"]   # pri 390 px zalomený prvý verš (Grafika)
# --b vsuviek a náhrad v module príspevkov 2.0 (Chromium, vstupy z balíka: t03, t26, t16 = č. 32, t34, 19), (názov, text)
MODUL_B = {
    "test-vsuvka": ([0.783], [0.751, 0.704]),
    "test-zvyraznenie-nadpis-vsuvka": ([0.783], [0.751, 0.704, 0.795, 0.795, 0.795, 0.795]),
    "skromunosnost": ([0.798], [0.795, 0.795, 0.795, 0.795, 0.619, 0.619, 0.8, 0.8, 0.8, 0.795, 0.795]),
    "test-nadpis-medium": ([0.795], [0.8, 0.577]),
    "poucenie": ([0.577], [0.8, 0.795, 0.8, 0.579, 0.579, 0.795, 0.795]),
}
TOL_B = 0.005
# výnimka (Grafika 2.0.1): č. 32 „Ne[vsuvka: ob]stojím“ a náhrada „?“ v tom istom riadku – Firefox pri 390 px je výškou presne
# na hranici dvoch hodnôt (písmeno t pod vsuvkou o 0,0003 em inde), obe sú podľa pravidla správne; do 0,05 em je zhoda
TOL_B_VYNIMKY = {"skromunosnost": {5: 0.05, 6: 0.05}}   # poradie v zozname rozdielov (názov, potom text)
# tlač z telefónu (Grafika 2.0.1): zalomený verš z úzkeho okna sa na papieri nemá zalomiť – (začiatok, koniec verša)
TLAC_ZLOM = {"/sk/texty/jestvoje/": ("Sebapozn", "bolo"), "/sk/texty/sprostorekost/": ("slovo", "prostorekos")}


def kluc(s):
    return s.strip("/").replace("/", "-") or "uvod"


def vsetky_texty(root=NOVY):
    """Adresy všetkých textov (aj Hrešby a skúšobných) v kópii."""
    z = []
    for f in sorted(glob.glob(os.path.join(root, "sk", "texty", "*", "index.html")) + glob.glob(os.path.join(root, "sk", "hresba", "*", "index.html"))):
        s = "/" + os.path.relpath(os.path.dirname(f), root).replace(os.sep, "/") + "/"
        if s.rstrip("/").split("/")[-1] in ("texty", "druhy"): continue
        z.append(s)
    return z


def priprav(root, stranky):
    """Dočasná kópia webu, do stránok merania.js; bez sw.js (nič z vyrovnávacej pamäte)."""
    w = os.path.join(tempfile.mkdtemp(), "web"); shutil.copytree(root, w)
    if os.path.exists(f"{w}/sw.js"): os.remove(f"{w}/sw.js")
    shutil.copy(os.path.join(D, "merania.js"), f"{w}/__m20.js")
    for s in set(stranky):
        f = f"{w}{s}index.html"
        if not os.path.exists(f): continue
        h = open(f, encoding="utf-8").read()
        open(f, "w", encoding="utf-8").write(h.replace("</body>", '<script src="/__m20.js"></script></body>', 1))
    return w


def server(w, port, spolocne=None):
    """Statický server kópie; POST /__m20 uloží výsledok (kľúč „režim:adresa“), GET /__dalej vráti a zmaže spolocne["dalej"]."""
    vysledky = {}
    spolocne = spolocne if spolocne is not None else {}
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def end_headers(self):
            self.send_header("Cache-Control", "no-store"); super().end_headers()
        def do_POST(self):
            n = int(self.headers.get("Content-Length", 0)); d = json.loads(self.rfile.read(n) or b"{}")
            vysledky[f"{d.get('rezim', '?')}:{d.get('url', '?')}"] = d
            self.send_response(204); self.end_headers()
        def do_GET(self):
            if self.path.startswith("/__dalej"):
                b = (spolocne.pop("dalej", None) or "").encode()
                self.send_response(200); self.send_header("Content-Type", "text/plain"); self.send_header("Content-Length", str(len(b)))
                self.end_headers(); self.wfile.write(b); return
            return super().do_GET()
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Q, directory=w))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, vysledky


def pocty(m):
    """Počty riadkov názvu a veršov všetkých článkov stránky: [(článok, 'názov'|verš, počet)]."""
    z = []
    for i, c in enumerate(m.get("clanky") or []):
        if c.get("nazov") is not None: z.append((i, "názov", len(c["nazov"])))
        for j, v in enumerate(c.get("versy") or []): z.append((i, j + 1, len(v)))
    return z


def vyhodnot(meno, s, nov, star, out, pocitac):
    """Jedna stránka v jednom okne: nový web (nov) oproti starému (star). pocitac = okno aspoň 48 em (22 px).
       Vráti počet chýb; vypíše CHYBA / ODCHÝLKA / riadok s hodnotami."""
    if not nov: out(f"CHYBA {meno} {s}: nový web bez výsledku"); return 1
    m, zle, info = nov.get("m") or {}, 0, []
    ch = [c for c in nov.get("chyby") or [] if "favicon" not in c]
    ch0 = {c.split(": ", 1)[-1] for c in ((star or {}).get("chyby") or [])}
    nove = [c for c in ch if c.split(": ", 1)[-1] not in ch0]
    if nove: out(f"CHYBA {meno} {s}: konzola {nove[:3]}"); zle += 1
    elif ch: out(f"ODCHÝLKA {meno} {s}: konzola ako v 1.47 {ch[:2]}")
    pis = m.get("pisma") or []
    orol = [p for p in pis if p.startswith("Orol 21") and p.endswith("loaded")]
    if not orol: out(f"CHYBA {meno} {s}: Orol 21 nenačítaný ({pis})"); zle += 1
    if any("Garamond" in p or "Kapitalky" in p for p in pis): out(f"CHYBA {meno} {s}: ešte EB Garamond alebo Kapitalky ({pis})"); zle += 1
    if not (m.get("rodina") or "").replace('"', "").startswith("Orol 21"): out(f"CHYBA {meno} {s}: písmo stránky {m.get('rodina')}"); zle += 1
    # logo tvorby: písmo Logo 2.0 načítané, výška a poloha ako dnes (do 1 px), šírka asi o 9 % menšia (Grafika 2.0)
    lg, lg0 = m.get("logo"), ((star or {}).get("m") or {}).get("logo")
    if lg:
        if not [p for p in pis if p.startswith("Wasgensteig Logo") and p.endswith("loaded")]: out(f"CHYBA {meno} {s}: písmo loga nenačítané ({pis})"); zle += 1
        if lg0:   # rámik prvku závisí od mier písma (Logo 2.0: 0,96 / 0,29 em), preto len informácia; písmená meria atrament_loga
            info.append(f"logo {lg['w']}×{lg['h']} px (1.47: {lg0['w']}×{lg0['h']}, šírka {lg['w'] / lg0['w'] * 100 - 100:+.1f} %)")
    d = m.get("druh")
    if d and not (d["rodina"].replace('"', "").startswith("Orol 21") and d["caps"] == "small-caps" and abs(d["pomer"] - 0.932) < 0.002):
        out(f"CHYBA {meno} {s}: druh {d}"); zle += 1
    # počty riadkov oproti starému webu: na počítači (22 px) sa nesmú zmeniť (Grafika), na telefóne len informácia
    if star and star.get("m"):
        a, b = pocty(star["m"]), pocty(m)
        if len(a) != len(b): out(f"CHYBA {meno} {s}: iný počet názvov a veršov ({len(a)} → {len(b)})"); zle += 1
        else:
            lepsie = [f"{'názov' if x[1] == 'názov' else 'verš ' + str(x[1])}: {x[2]} → {y[2]}" for x, y in zip(a, b) if y[2] < x[2]]
            if lepsie: out(f"ODCHÝLKA {meno} {s}: menej zalomené ako v 1.47 (lepšie) – {'; '.join(lepsie[:6])}")
            ine = [f"{'názov' if x[1] == 'názov' else 'verš ' + str(x[1])}: {x[2]} → {y[2]}" for x, y in zip(a, b) if y[2] > x[2]]
            if ine:
                if pocitac and "/test-" in s: out(f"ODCHÝLKA {meno} {s}: skúšobná stránka (nie zverejnený text) zalomená inak ako dnes – {'; '.join(ine[:6])}")
                elif pocitac: out(f"CHYBA {meno} {s}: zalomené inak ako dnes – {'; '.join(ine[:6])}"); zle += 1
                else: out(f"ODCHÝLKA {meno} {s}: zalomené inak ako dnes (telefón) – {'; '.join(ine[:6])}")
            info.append(f"{len(b)} riadkov ako dnes" if not ine and not lepsie else f"{len(ine) + len(lepsie)} zmien zlomu")
    for i, c in enumerate(m.get("clanky") or []):
        # zalomený verš: vyvážený zlom (riadky podobne dlhé) a článok v strede stĺpca (blokZlom, Grafika 2.0)
        zal = [(j + 1, v) for j, v in enumerate(c.get("versy") or []) if len(v) > 1]
        if zal and not c.get("sadzba"):
            st = m.get("stlpec") or [0, 0]
            dx = (c["l"] + c["r"]) / 2 - (st[0] + st[1]) / 2
            if abs(dx) > 1.0: out(f"CHYBA {meno} {s}: článok so zalomeným veršom mimo stredu o {dx:.2f} px"); zle += 1
            pomery = [round(min(x["w"] for x in v) / max(x["w"] for x in v), 2) for _, v in zal]
            info.append(f"zalomené verše {[j for j, _ in zal]}, pomer riadkov {pomery}, článok v strede {dx:+.2f} px" + (f", --blok-zlom {c.get('blokZlom')}" if c.get("zlom") else ", cez celý stĺpec"))
        elif s in ZALOMENE and not pocitac and i == 0:
            out(f"ODCHÝLKA {meno} {s}: prvý verš sa pri tejto šírke nezalomil")
        # --b oproti modulu 2.0
        k = s.strip("/").split("/")[-1]
        if k in MODUL_B and i == 0:
            rozdiely, mz = [], True
            for kde, ocak in zip(("opravyNazov", "opravyText"), MODUL_B[k]):
                bb = [x["b"] for x in c.get(kde) or [] if x["b"] is not None]
                if len(bb) != len(ocak): out(f"CHYBA {meno} {s}: {kde} {len(bb)} vsuviek, modul {len(ocak)}"); zle += 1; mz = False; continue
                rozdiely += [round(x - y, 3) for x, y in zip(bb, ocak)]
            if rozdiely:
                tol = TOL_B_VYNIMKY.get(k, {})
                if [r for j, r in enumerate(rozdiely) if abs(r) > tol.get(j, TOL_B)]: out(f"CHYBA {meno} {s}: --b iné ako v module 2.0: {rozdiely}"); zle += 1
                info.append(f"--b ako modul 2.0 do {max(abs(r) for r in rozdiely):.3f} em ({len(rozdiely)})")
    # „sa“ medzi slovami (Ochrana): záporný okraj polovica medzery Orla 21 (0,133 em)
    for x in m.get("medzi") or []:
        if abs(x["ml"] + 0.133) > 0.002 or abs(x["mr"] + 0.133) > 0.002: out(f"CHYBA {meno} {s}: vsuvka medzi slovami {x}"); zle += 1
        else: info.append(f"„{x['t']}“ medzi slovami {x['ml']}/{x['mr']} em")
    # stred samotného textu (Michael 12. 12. 2026): najviac 3 px nižšie a 12 px vyššie ako stred čiara–číslo (ako vzor.py)
    # (ako vzor.py: keď voľné miesto nestačí, text začne hore – nad ním 0 – a stred môže byť nižšie)
    st, st0 = m.get("stred"), ((star or {}).get("m") or {}).get("stred")
    if st:
        dy = st["text"] - st["ciel"]; p0 = f" (1.47: {st0['text'] - st0['ciel']:+.1f})" if st0 else ""
        if st["hore"] > 0.75:
            dy0 = st0["text"] - st0["ciel"] if st0 else None
            mimo0 = dy0 is not None and (dy0 > 3 or dy0 < -12)
            if (dy > 3 or dy < -12) and not mimo0 and (dy0 is None or abs(dy - dy0) > 3): out(f"CHYBA {meno} {s}: text mimo stredu o {dy:+.1f} px"); zle += 1
            elif dy > 3 or dy < -12: info.append("mimo stredu už v 1.47 (poznámka pod textom)")
            info.append(f"stred {dy:+.1f} px" + p0)
        else:
            dy0 = st0["text"] - st0["ciel"] if st0 else None
            if (st.get("dole") or 0) > 0.75 and dy < -12 and not (dy0 is not None and dy0 < -12): out(f"CHYBA {meno} {s}: text hore, hoci by sa zmestil do stredu ({dy:+.1f} px)"); zle += 1
            info.append(f"text hore (málo miesta, {dy:+.1f} px)" + p0)
    # po animácii rovnaké zlomy a článok
    pa = nov.get("poAnimacii")
    if pa:
        if pocty(pa) != pocty(m): out(f"CHYBA {meno} {s}: po animácii iné zlomy"); zle += 1
        if [(c["l"], c["r"]) for c in pa.get("clanky") or []] != [(c["l"], c["r"]) for c in m.get("clanky") or []]:
            out(f"ODCHÝLKA {meno} {s}: po animácii iná šírka článku {[(c['l'], c['r']) for c in pa.get('clanky') or []]}")
        info.append(f"animácie {nov.get('animacii')} ({nov.get('ms')} ms)")
    out(f"  {meno} {s}: " + ", ".join(info))
    return zle


def cervene(png, rez=None):
    """Maska červených bodov (rumelka) snímky; rez = (x0, y0, x1, y1) v bodoch obrázka."""
    import numpy as np
    from PIL import Image
    x = np.asarray(Image.open(png).convert("RGB")).astype(int)
    if rez: x = x[rez[1]:rez[3], rez[0]:rez[2]]
    r, g, b = x[:, :, 0], x[:, :, 1], x[:, :, 2]
    return (r > 110) & (r - g > 45) & (r - b > 35)


def prekryv(png_v, png_l, rez=None):
    """ÚVstup: body, ktoré sú červené na snímke so samotnými vsuvkami (skry=v) aj so samotnými lomkami (skry=l),
       a najmenšia vzdialenosť medzi nimi (v bodoch obrázka). Vráti (prekryv, vzdialenosť, bodov V, bodov lomky)."""
    import numpy as np
    a, b = cervene(png_v, rez), cervene(png_l, rez)
    if a.shape != b.shape: return None
    n = int((a & b).sum())
    ya, xa = np.nonzero(a); yb, xb = np.nonzero(b)
    if not len(ya) or not len(yb): return n, None, int(a.sum()), int(b.sum())
    pa = np.stack([ya, xa], 1)[::max(1, len(ya) // 1500)]; pb = np.stack([yb, xb], 1)[::max(1, len(yb) // 1500)]
    dist = float(np.sqrt(((pa[:, None, :] - pb[None, :, :]) ** 2).sum(2)).min())
    return n, round(dist, 1), int(a.sum()), int(b.sum())


def pocet_listov(pdf):
    """Počet listov PDF a poloha prvého riadku textu (druh, názov alebo verš) na 1. liste v pt od vrchu – bez hlavičky
       (logo „poetické texty“, Obsah)."""
    import pymupdf
    d = pymupdf.open(pdf); n = len(d); y = None
    if n:
        for b in sorted(d[0].get_text("blocks"), key=lambda b: b[1]):
            t = " ".join(b[4].split()).lower()
            if not t or t.startswith("poetick") or t in ("obsah", "texty", "dnes", "archív", "dnes archív", "poetické texty obsah"): continue
            y = round(b[1], 1); break
    d.close()
    return n, y


def vers_v_tlaci(pdf, zac, kon):
    """Verš v jednom riadku na papieri: riadok PDF (spany s rovnakou základnou líniou, ±1 pt), v ktorom je začiatok verša,
       obsahuje aj jeho koniec. Vráti True / False, None keď sa začiatok nenašiel."""
    import pymupdf
    d = pymupdf.open(pdf)
    try:
        for p in d:
            spany = [(s["origin"][1], s["text"]) for b in p.get_text("dict")["blocks"] for l in b.get("lines", []) for s in l["spans"]]
            for y, t in spany:
                if zac in t:
                    riadok = " ".join(tt for yy, tt in spany if abs(yy - y) <= 1)
                    return kon in riadok
        return None
    finally:
        d.close()


def porovnaj_tlac(meno, s, star, nov, out):
    """Tlač nového webu oproti starému: listov nie viac ako dnes (viac = CHYBA, menej sa len vypíše), text hore (prvý riadok textu na 1. liste najviac
       o 24 pt nižšie ako dnes; inak CHYBA). star, nov = (listov, y) alebo None."""
    if not nov: out(f"CHYBA {meno} tlač {s}: bez PDF"); return 1
    if not star: out(f"ODCHÝLKA {meno} tlač {s}: starý web bez PDF, nový {nov[0]} list(y)"); return 0
    zle = 0
    if nov[0] > star[0]: out(f"CHYBA {meno} tlač {s}: listov {star[0]} → {nov[0]}"); zle += 1
    elif nov[0] < star[0]: out(f"  {meno} tlač {s}: listov {star[0]} → {nov[0]} (menej, lepšie)")
    if nov[1] is not None and star[1] is not None and nov[1] - star[1] > 24: out(f"CHYBA {meno} tlač {s}: text nižšie o {nov[1] - star[1]:.1f} pt"); zle += 1
    return zle


def atrament_loga(png, prah=110):
    """Písmená a škrty loga na snímke. Vráti ([(vrch, spodok) kapitálok pre každý riadok loga], (ľavý, pravý okraj písmen),
       (vrch, spodok červených bodov)) v bodoch obrázka. Riadok loga je pás riadkov s tmavými bodmi; vrch a spodok kapitálok
       je prvý a posledný riadok pásu, v ktorom je aspoň 30 % najväčšieho počtu tmavých bodov – dĺžeň nad É (v Orlovi 21
       inak ako v EB Garamond) a iné drobnosti sa tak nerátajú."""
    import numpy as np
    from PIL import Image
    x = np.asarray(Image.open(png).convert("RGB")).astype(int)
    r, g, b = x[:, :, 0], x[:, :, 1], x[:, :, 2]
    tmave = (r < prah) & (g < prah) & (b < prah)
    cerv = (r > 110) & (r - g > 45) & (r - b > 35)
    riadky = tmave.sum(1)
    pasy, zac = [], None
    for y, n in enumerate(list(riadky) + [0]):
        if n and zac is None: zac = y
        if not n and zac is not None: pasy.append((zac, y)); zac = None
    if not pasy: return None
    vaha = [int(riadky[a:b].sum()) for a, b in pasy]
    vysl = []
    for (a, b), v in zip(pasy, vaha):
        if v < 0.1 * max(vaha): continue
        m = riadky[a:b].max(); ys = [y for y in range(a, b) if riadky[y] >= 0.3 * m]
        vysl.append((ys[0], ys[-1]))
    xs = np.nonzero(tmave.any(0))[0]; yc = np.nonzero(cerv.any(1))[0]
    return vysl, (int(xs.min()), int(xs.max())), ((int(yc.min()), int(yc.max())) if len(yc) else None)
