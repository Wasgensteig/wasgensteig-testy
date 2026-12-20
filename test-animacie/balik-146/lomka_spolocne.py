"""Skúška lomky pre balík Grafiky 1.46 (skript wasgensteig-vsuvka.js 1.34, stráž lomky), 20. 12. 2026 – spoločné časti.
   Porovnáva sa skript 1.33 (balík 1.45, súbor wasgensteig-vsuvka-1.33.js) so skriptom 1.34 na tom istom zostavenom webe:
   stránky s lomkou (Grafika: text 10 ÚVstup, Jestvoje, Skromunosnosť, Svedectvo, Duchovné školy, obsah, druhy aforizmy,
   básne, úvahy). V stránke beží lomka-v-stranke.js: hotový text, prvá animácia, „prehrať znova“; po každom kroku poloha
   lomiek (--lomka-x, ::after). Má sa zhodovať medzi 1.33 a 1.34 aj medzi krokmi (do 0,02 px), bez chýb v konzole."""
import functools, http.server, json, os, shutil, tempfile, threading
D = os.path.dirname(os.path.abspath(__file__))
STRANKY = ["/sk/texty/uvstup/", "/sk/texty/jestvoje/", "/sk/texty/skromunosnost/", "/sk/texty/svedectvo/",
           "/sk/texty/duchovne-skoly/", "/sk/texty/", "/sk/druhy/aforizmy/", "/sk/druhy/basne/", "/sk/druhy/uvahy/"]
TEXTY = [s for s in STRANKY if s.count("/") == 4]          # stránky textov (tlač)
VERZIE = ("1.33", "1.34")
TOL_PX = 0.02


def kluc(s):
    return s.strip("/").replace("/", "-") or "uvod"


def priprav(root, verzia):
    """Dočasná kópia webu: pri 1.33 starý skript, do stránok s lomkou skúška v stránke; bez sw.js (nič z vyrovnávacej pamäte)."""
    w = os.path.join(tempfile.mkdtemp(), "web"); shutil.copytree(root, w)
    if os.path.exists(f"{w}/sw.js"): os.remove(f"{w}/sw.js")
    if verzia == "1.33": shutil.copy(os.path.join(D, "wasgensteig-vsuvka-1.33.js"), f"{w}/assets/js/wasgensteig-vsuvka.js")
    shutil.copy(os.path.join(D, "lomka-v-stranke.js"), f"{w}/__lomka.js")
    for s in STRANKY:
        f = f"{w}{s}index.html"; h = open(f, encoding="utf-8").read()
        assert "</body>" in h, f
        open(f, "w", encoding="utf-8").write(h.replace("</body>", '<script src="/__lomka.js"></script></body>'))
    return w


def server(w, port, spolocne=None):
    """Statický server kópie; POST /__lomka uloží výsledok skúšky (kľúč „režim:adresa“), GET /__dalej vráti a zmaže
       spolocne["dalej"] (adresa, kam má stránka s ?riadene ísť ďalej; spoločné pre oba servery)."""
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


def vyhodnot(meno, s, v33, v34, out, r33=None, r34=None):
    """Porovná výsledky skúšky 1.33 a 1.34 jednej stránky (v) a referencie bez animácie (r); vráti počet chýb."""
    zle = 0
    if not v33 or not v34:
        out(f"CHYBA {meno} {s}: bez výsledku ({'1.33' if not v33 else ''} {'1.34' if not v34 else ''})"); return 1
    poz = []
    for v, r, ver in ((v33, r33, "1.33"), (v34, r34, "1.34")):
        for x in (v, r):
            if x and x.get("chyby"): out(f"CHYBA {meno} {s} {ver} {x.get('rezim')}: konzola {x['chyby'][:3]}"); zle += 1
        for krok in ("poPrvej", "poZnova"):
            d = _rozdiel(v.get("hotovy"), v.get(krok))
            if d is None or d[0] > TOL_PX:
                out(f"CHYBA {meno} {s} {ver}: {krok} inak ako hotový text {d}"); zle += 1
        if r:
            d = _rozdiel(r.get("hotovy"), v.get("poZnova"), ("l", "t", "w", "h"))
            if d is None or d[0] > TOL_PX or d[1] > 0.00011:
                out(f"CHYBA {meno} {s} {ver}: po „prehrať znova“ inak ako text bez animácie {d}"); zle += 1
    for krok in ("hotovy", "poPrvej", "poZnova"):
        d = _rozdiel(v33.get(krok), v34.get(krok), ("l", "t", "w", "h"))
        if d is None or d[0] > TOL_PX or d[1] > 0.00011:
            out(f"CHYBA {meno} {s}: {krok} 1.34 inak ako 1.33 {d}"); zle += 1
        else: poz.append(d[0])
    n = len(v34.get("hotovy") or [])
    znaky = "".join(x["znak"] for x in (v34.get("hotovy") or []))
    if n == 0: out(f"CHYBA {meno} {s}: na stránke nie je lomka"); zle += 1
    out(("OK    " if not zle else "      ") + f"{meno} {s}: lomiek {n} ({znaky}), animácia {v34.get('prva', {}).get('ms')} + "
        f"{v34.get('znova', {}).get('ms')} ms, 1.34 oproti 1.33 do {max(poz) if poz else 0:.4f} px, --lomka-x 1.34 "
        f"{','.join(x['x'] for x in (v34.get('poZnova') or []))}")
    return zle


def vyhodnot_snimky(meno, s, sn, out, rez=None):
    """Snímky po „prehrať znova“ (skuska) a bez animácie (referencia) pre 1.33 a 1.34; sn[(verzia, režim)] = súbor.
       1.34 sa musí zhodovať s referenciou (inak CHYBA); pri 1.33 sa vypíše, či sa chyba z 1.45 prejavila (lomka po animácii
       inde ako v hotovom texte). rez = (od, do) zlomky výšky (iOS: bez stavového riadku a lišty). Vráti počet chýb."""
    import numpy as np
    from PIL import Image
    zle, txt = 0, []
    for ver in VERZIE:
        a, b = sn.get((ver, "referencia")), sn.get((ver, "skuska"))
        if not (a and b and os.path.exists(a) and os.path.exists(b)):
            out(f"CHYBA {meno} {s} {ver}: chýba snímka"); zle += 1; continue
        x = np.asarray(Image.open(a).convert("RGB")).astype(int); y = np.asarray(Image.open(b).convert("RGB")).astype(int)
        if x.shape != y.shape: out(f"CHYBA {meno} {s} {ver}: snímky majú iný rozmer {x.shape} {y.shape}"); zle += 1; continue
        if rez: h = x.shape[0]; x, y = x[int(h * rez[0]):int(h * rez[1])], y[int(h * rez[0]):int(h * rez[1])]
        d = np.abs(x - y).max(axis=2) > 32; n = int(d.sum())
        if ver == "1.34":
            if n: out(f"CHYBA {meno} {s} 1.34: po „prehrať znova“ inak ako text bez animácie ({n} bodov)"); zle += 1
            else: txt.append("1.34 po „prehrať znova“ = bez animácie")
        else:
            txt.append(f"1.33 po „prehrať znova“ {'INAK ako bez animácie (' + str(n) + ' bodov) – chyba z 1.45 sa tu prejavila' if n else '= bez animácie'}")
        if not n:
            for f in (a,) + ((b,) if s != "/sk/texty/uvstup/" else ()): os.remove(f)
    if txt: out("      snímky: " + "; ".join(txt))
    return zle


def porovnaj_obrazky(a, b):
    """Rozdiel dvoch snímok (rovnaký rozmer): (bodov s rozdielom nad 32, najväčší rozdiel) alebo None."""
    import numpy as np
    from PIL import Image
    x = np.asarray(Image.open(a).convert("RGB")).astype(int); y = np.asarray(Image.open(b).convert("RGB")).astype(int)
    if x.shape != y.shape: return None
    d = np.abs(x - y).max(axis=2)
    return int((d > 32).sum()), int(d.max())


def porovnaj_pdf(meno, s, f33, f34, out):
    """Tlač 1.33 a 1.34: rovnaký počet listov je podmienka (inak CHYBA). Rozdiel obrazu (150 dpi, nad 32): plôška sa
       vykreslí pri 1200 dpi (len farebné ťahy) a hľadá sa posun 1.34 voči 1.33 (do ±0,4 mm); plôška do 5 mm (jeden znak s lomkou) je ODCHÝLKA
       na posúdenie (vypíše sa posun farebných ťahov; 1 px CSS je 0,26 mm), väčšia CHYBA. Vráti počet chýb."""
    import numpy as np, pymupdf
    if not (os.path.exists(f33) and os.path.exists(f34)): out(f"CHYBA {meno} tlač {s}: bez PDF"); return 1
    def siva(pm): return np.frombuffer(pm.samples, dtype=np.uint8).reshape(pm.h, pm.w, pm.n)[:, :, :3].mean(axis=2)
    da, db = pymupdf.open(f33), pymupdf.open(f34)
    if len(da) != len(db): out(f"CHYBA {meno} tlač {s}: listov 1.33 {len(da)}, 1.34 {len(db)}"); return 1
    zle, info = 0, []
    for i in range(len(da)):
        x, y = siva(da[i].get_pixmap(dpi=150)), siva(db[i].get_pixmap(dpi=150))
        if x.shape != y.shape: out(f"CHYBA {meno} tlač {s}: list {i + 1} iný rozmer"); return 1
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
        mm = lambda v: v / 1200 * 25.4
        c0 = np.abs(X[m:-m, m:-m] - Y[m:-m, m:-m]).mean(); vysvetli = 1 - best[0] / c0 if c0 else 1
        info.append(f"list {i + 1}: plôška {clip.width / 72 * 25.4 - 4.2:.1f} × {clip.height / 72 * 25.4 - 4.2:.1f} mm na "
                    f"{clip.x0 / 72 * 25.4 + 2.1:.0f}, {clip.y0 / 72 * 25.4 + 2.1:.0f} mm, posun 1.34 o {mm(best[1]):+.3f} mm vodorovne, "
                    f"{mm(best[2]):+.3f} mm zvislo (posun vysvetlí {vysvetli:.0%} rozdielu)")
        if max(clip.width, clip.height) / 72 * 25.4 - 4.2 > 5: zle = 1   # väčšia plocha ako jeden znak s lomkou
    if not info: out(f"OK    {meno} tlač {s}: listov {len(db)}, obraz 1.34 = 1.33"); os.remove(f33); return 0
    out(("CHYBA " if zle else "ODCHÝLKA ") + f"{meno} tlač {s}: listov {len(db)} ako pri 1.33, obraz sa líši – " + "; ".join(info))
    return zle
