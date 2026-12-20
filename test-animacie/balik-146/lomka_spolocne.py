"""Skúška lomky (Grafika: balík 1.46 so skriptom 1.34 – stráž lomky, balík 1.47 so skriptom 1.35), 20. 12. 2026 – spoločné časti.
   Na tom istom zostavenom webe sa porovnávajú skripty wasgensteig-vsuvka-<verzia>.js (VERZIE; 1.33 je základ z balíka 1.45,
   ešte bez stráže): stránky s lomkou (Grafika: text 10 ÚVstup, Jestvoje, Skromunosnosť, Svedectvo, Duchovné školy, obsah,
   druhy aforizmy, básne, úvahy). V stránke beží lomka-v-stranke.js: hotový text, prvá animácia, „prehrať znova“; po každom
   kroku poloha lomiek (--lomka-x, ::after) – má sa zhodovať medzi verziami aj medzi krokmi (do 0,02 px), bez chýb v konzole.
   Snímka po „prehrať znova“ sa porovná so stránkou bez animácie: pri 1.33 ukáže chybu Safari (kontrola, že ju skúška vyvolá),
   novšie verzie sa musia zhodovať. Tlač: novšie verzie oproti 1.33. Verzie sa dajú zúžiť premennou LOMKA_VERZIE (1.33,1.35)."""
import functools, http.server, json, os, shutil, tempfile, threading
D = os.path.dirname(os.path.abspath(__file__))
STRANKY = ["/sk/texty/uvstup/", "/sk/texty/jestvoje/", "/sk/texty/skromunosnost/", "/sk/texty/svedectvo/",
           "/sk/texty/duchovne-skoly/", "/sk/texty/", "/sk/druhy/aforizmy/", "/sk/druhy/basne/", "/sk/druhy/uvahy/"]
TEXTY = [s for s in STRANKY if s.count("/") == 4]          # stránky textov (tlač)
VERZIE = tuple((os.environ.get("LOMKA_VERZIE") or "1.33,1.34,1.35").split(","))
ZAKLAD, NOVA = VERZIE[0], VERZIE[-1]                         # 1.33 bez stráže; posledná = nasadzovaná
TOL_PX = 0.02


def kluc(s):
    return s.strip("/").replace("/", "-") or "uvod"


def priprav(root, verzia):
    """Dočasná kópia webu so skriptom danej verzie, do stránok s lomkou skúška v stránke; bez sw.js (nič z vyrovnávacej pamäte)."""
    w = os.path.join(tempfile.mkdtemp(), "web"); shutil.copytree(root, w)
    if os.path.exists(f"{w}/sw.js"): os.remove(f"{w}/sw.js")
    shutil.copy(os.path.join(D, f"wasgensteig-vsuvka-{verzia}.js"), f"{w}/assets/js/wasgensteig-vsuvka.js")
    shutil.copy(os.path.join(D, "lomka-v-stranke.js"), f"{w}/__lomka.js")
    for s in STRANKY:
        f = f"{w}{s}index.html"; h = open(f, encoding="utf-8").read()
        assert "</body>" in h, f
        open(f, "w", encoding="utf-8").write(h.replace("</body>", '<script src="/__lomka.js"></script></body>'))
    return w


def server(w, port, spolocne=None):
    """Statický server kópie; POST /__lomka uloží výsledok skúšky (kľúč „režim:adresa“), GET /__dalej vráti a zmaže
       spolocne["dalej"] (adresa, kam má stránka s ?riadene ísť ďalej; spoločné pre všetky servery)."""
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


def _rozdiel(a, b, kluce=("l", "t", "w", "h", "rl", "rt")):
    """Najväčší rozdiel polohy dvoch zoznamov lomiek (px; --lomka-x v em); None, ak sa nezhoduje počet alebo znak.
       l, t, w, h: ::after voči prvku lomky; rl, rt: prvok na stránke (závisí od okna, medzi verziami sa neporovnáva)."""
    if a is None or b is None or len(a) != len(b): return None
    dpx = dx = 0.0
    for p, q in zip(a, b):
        if p["znak"] != q["znak"]: return None
        for k in kluce:
            dpx = max(dpx, abs((p[k] or 0) - (q[k] or 0)))
        try: dx = max(dx, abs(float(p["x"].replace("em", "")) - float(q["x"].replace("em", ""))))
        except ValueError: dx = 9
    return dpx, dx


def vyhodnot(meno, s, vys, out):
    """Výsledky jednej stránky: vys[(verzia, „skuska“ | „referencia“)]. Konzola, kroky v rámci verzie, stav po „prehrať znova“
       oproti stránke bez animácie a každá verzia oproti 1.33. Vráti počet chýb."""
    zle, info = 0, []
    for v in VERZIE:
        t, r = vys.get((v, "skuska")), vys.get((v, "referencia"))
        if not t: out(f"CHYBA {meno} {s} {v}: bez výsledku"); zle += 1; continue
        for x in (t, r):
            if x and x.get("chyby"): out(f"CHYBA {meno} {s} {v} {x.get('rezim')}: konzola {x['chyby'][:3]}"); zle += 1
        for krok in ("poPrvej", "poZnova"):
            d = _rozdiel(t.get("hotovy"), t.get(krok))
            if d is None or d[0] > TOL_PX: out(f"CHYBA {meno} {s} {v}: {krok} inak ako hotový text {d}"); zle += 1
        if r:
            d = _rozdiel(r.get("hotovy"), t.get("poZnova"), ("l", "t", "w", "h"))
            if d is None or d[0] > TOL_PX or d[1] > 0.00011: out(f"CHYBA {meno} {s} {v}: po „prehrať znova“ inak ako text bez animácie {d}"); zle += 1
        if v != ZAKLAD and vys.get((ZAKLAD, "skuska")):
            m = 0.0
            for krok in ("hotovy", "poPrvej", "poZnova"):
                d = _rozdiel(vys[(ZAKLAD, "skuska")].get(krok), t.get(krok), ("l", "t", "w", "h"))
                if d is None or d[0] > TOL_PX or d[1] > 0.00011: out(f"CHYBA {meno} {s}: {krok} {v} inak ako {ZAKLAD} {d}"); zle += 1
                else: m = max(m, d[0])
            info.append(f"{v} oproti {ZAKLAD} do {m:.4f} px")
    n = vys.get((NOVA, "skuska")) or {}
    lom = n.get("poZnova") or []
    if not lom: out(f"CHYBA {meno} {s}: na stránke nie je lomka"); zle += 1
    out(("OK    " if not zle else "      ") + f"{meno} {s}: lomiek {len(lom)} ({''.join(x['znak'] for x in lom)}), animácia "
        f"{n.get('prva', {}).get('ms')} + {n.get('znova', {}).get('ms')} ms, {', '.join(info)}, --lomka-x {NOVA} {','.join(x['x'] for x in lom)}")
    return zle


def vyhodnot_snimky(meno, s, sn, out, rez=None):
    """Snímky po „prehrať znova“ (skuska) a bez animácie (referencia); sn[(verzia, režim)] = súbor. Stránky bez animácie
       majú byť pri všetkých verziách rovnaké; za správnu sa berie tá, s ktorou sa zhoduje najviac ostatných (inak 1.33).
       Iná stránka bez animácie je pri nasadzovanej verzii CHYBA, pri starších ODCHÝLKA (lomka stojí inde aj bez animácie).
       Po „prehrať znova“ sa novšie verzie musia zhodovať so správnou stránkou bez animácie (inak CHYBA); pri 1.33 sa vypíše,
       či sa chyba Safari prejavila. rez = (od, do) zlomky výšky (iOS: bez stavového riadku a lišty).
       Vráti (počet chýb, či sa chyba pri 1.33 prejavila)."""
    import numpy as np
    from PIL import Image
    def nacitaj(f):
        if not (f and os.path.exists(f)): return None
        x = np.asarray(Image.open(f).convert("RGB")).astype(int)
        if rez: h = x.shape[0]; x = x[int(h * rez[0]):int(h * rez[1])]
        return x
    def rozdiel(x, y):
        if x is None or y is None: return None
        if x.shape != y.shape: return -1
        return int((np.abs(x - y).max(axis=2) > 32).sum())
    zle, txt, prejavila, nechat = 0, [], False, set()
    R = {v: nacitaj(sn.get((v, "referencia"))) for v in VERZIE}
    T = {v: nacitaj(sn.get((v, "skuska"))) for v in VERZIE}
    for v in VERZIE:
        if R[v] is None or T[v] is None: out(f"CHYBA {meno} {s} {v}: chýba snímka"); zle += 1
    ok = [v for v in VERZIE if R[v] is not None]
    if not ok: return zle, False
    spravna = max(ok, key=lambda v: (sum(1 for u in ok if rozdiel(R[v], R[u]) == 0), -VERZIE.index(v)))
    for v in ok:
        n = rozdiel(R[v], R[spravna])
        if n:
            nechat |= {sn[(v, "referencia")], sn[(spravna, "referencia")]}
            if v == NOVA: out(f"CHYBA {meno} {s} {v}: stránka bez animácie inak ako pri ostatných verziách ({n} bodov)"); zle += 1
            else: out(f"ODCHÝLKA {meno} {s} {v}: stránka bez animácie inak ako pri ostatných verziách ({n} bodov)")
    for v in VERZIE:
        n = rozdiel(T[v], R[spravna])
        if n is None: continue
        if n: nechat |= {sn[(v, "skuska")], sn[(spravna, "referencia")]}
        if v == ZAKLAD:
            prejavila = bool(n)
            txt.append(f"{v} {'INAK ako bez animácie (' + str(n) + ' bodov) – chyba Safari sa prejavila' if n else '= bez animácie'}")
        elif n: out(f"CHYBA {meno} {s} {v}: po „prehrať znova“ inak ako text bez animácie ({n} bodov)"); zle += 1
        else: txt.append(f"{v} = bez animácie")
    if txt: out("      snímky po „prehrať znova“: " + "; ".join(txt))
    for k, f in sn.items():
        if f and os.path.exists(f) and f not in nechat and not (k[1] == "skuska" and s == "/sk/texty/uvstup/" and k[0] in (ZAKLAD, NOVA)):
            os.remove(f)
    return zle, prejavila


def porovnaj_pdf(meno, s, fz, fv, v, out):
    """Tlač verzie v oproti 1.33 (fz, fv): rovnaký počet listov je podmienka (inak CHYBA). Pri nasadzovanej verzii (NOVA) sa
       obraz musí zhodovať (150 dpi, rozdiel nad 32 je CHYBA); pri staršej (1.34) je malá plôška (do 5 mm) ODCHÝLKA – vypíše sa
       posun farebných ťahov (1200 dpi; 1 px CSS je 0,26 mm). Vráti počet chýb."""
    import numpy as np, pymupdf
    if not (os.path.exists(fz) and os.path.exists(fv)): out(f"CHYBA {meno} tlač {s} {v}: bez PDF"); return 1
    def siva(pm): return np.frombuffer(pm.samples, dtype=np.uint8).reshape(pm.h, pm.w, pm.n)[:, :, :3].mean(axis=2)
    da, db = pymupdf.open(fz), pymupdf.open(fv)
    if len(da) != len(db): out(f"CHYBA {meno} tlač {s}: listov {ZAKLAD} {len(da)}, {v} {len(db)}"); return 1
    zle, info = 0, []
    for i in range(len(da)):
        x, y = siva(da[i].get_pixmap(dpi=150)), siva(db[i].get_pixmap(dpi=150))
        if x.shape != y.shape: out(f"CHYBA {meno} tlač {s} {v}: list {i + 1} iný rozmer"); return 1
        d = np.abs(x - y) > 32
        if not d.any(): continue
        ys, xs = np.nonzero(d); k = 72 / 150; r = 6   # body PDF; okraj 6 pt
        clip = pymupdf.Rect(xs.min() * k - r, ys.min() * k - r, (xs.max() + 1) * k + r, (ys.max() + 1) * k + r)
        def cervena(pm):   # len farebné ťahy (lomka, čiary opráv): červená zložka nad modrou; čierne písmená sa nehýbu
            a = np.frombuffer(pm.samples, dtype=np.uint8).reshape(pm.h, pm.w, pm.n)[:, :, :3].astype(int); return np.clip(a[:, :, 0] - a[:, :, 2], 0, 255)
        X, Y = cervena(da[i].get_pixmap(dpi=1200, clip=clip)), cervena(db[i].get_pixmap(dpi=1200, clip=clip))
        m = 20; best = None   # posun do ±19 bodov pri 1200 dpi = ±0,4 mm
        for dy in range(-19, 20):
            for dx in range(-19, 20):
                c = np.abs(X[m:-m, m:-m] - Y[m + dy:Y.shape[0] - m + dy, m + dx:Y.shape[1] - m + dx]).mean()
                if best is None or c < best[0]: best = (c, dx, dy)
        mm = lambda q: q / 1200 * 25.4
        info.append(f"list {i + 1}: plôška {clip.width / 72 * 25.4 - 4.2:.1f} × {clip.height / 72 * 25.4 - 4.2:.1f} mm na "
                    f"{clip.x0 / 72 * 25.4 + 2.1:.0f}, {clip.y0 / 72 * 25.4 + 2.1:.0f} mm, posun farebných ťahov {mm(best[1]):+.3f} mm "
                    f"vodorovne, {mm(best[2]):+.3f} mm zvislo")
        if v == NOVA or max(clip.width, clip.height) / 72 * 25.4 - 4.2 > 5: zle = 1
    if not info: out(f"OK    {meno} tlač {s}: listov {len(db)}, obraz {v} = {ZAKLAD}"); return 0
    out(("CHYBA " if zle else "ODCHÝLKA ") + f"{meno} tlač {s}: listov {len(db)} ako pri {ZAKLAD}, obraz {v} sa líši – " + "; ".join(info))
    return zle
