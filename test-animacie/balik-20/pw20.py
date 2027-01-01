"""Skúška balíka Grafiky 2.0 v Playwright (chromium, firefox, webkit): starý web (1.47) a nový (2.0) v oknách 390 × 844
   (telefón, 18,6 px) a 1366 × 1024 (počítač, 22 px), vo WebKite aj iPhone 15. Všetky texty: zlomy názvov a veršov oproti
   dnešku; hlavné stránky (spolocne20.HLAVNE) aj s animáciou opráv (konzola), snímky; ÚVstup: prekryv „V“ a lomky.
   Tlač (Chromium pg.pdf s okrajom 0 a 0,4 palca, Firefox WebDriver): počet listov a text hore oproti dnešku; Chromium aj tlač
   z úzkeho okna (390 px) – zalomený verš sa na papieri nemá zalomiť (Grafika 2.0.1). PDF len do dočasného priečinka.
   Chromium v CI ako plný prehliadač (channel „chromium“): chrome-headless-shell zaokrúhľuje šírky písmen na celé px (Grafika 2.0.1).
   python pw20.py <prehliadač> <port> <výstup>   (porty port a port+1)"""
import base64, os, sys, tempfile, time
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from spolocne20 import STARY, NOVY, HLAVNE, kluc, vsetky_texty, priprav, server, vyhodnot, prekryv, pocet_listov, porovnaj_tlac, atrament_loga, TLAC_ZLOM, vers_v_tlaci
from playwright.sync_api import sync_playwright
PREH, PORT, OUT = sys.argv[1], int(sys.argv[2]), os.path.abspath(sys.argv[3]); os.makedirs(OUT, exist_ok=True)
out = lambda x: print(x, flush=True)
TEXTY = vsetky_texty()
if os.environ.get("M20_STRANKY"): TEXTY = [t for t in TEXTY if t in os.environ["M20_STRANKY"].split(",")]   # zúženie pri ladení
STRANKY = list(dict.fromkeys(HLAVNE + TEXTY))
W = {"stary": priprav(STARY, STRANKY), "novy": priprav(NOVY, STRANKY)}
P = {"stary": PORT, "novy": PORT + 1}
S = {k: server(W[k], P[k]) for k in W}
DOC = tempfile.mkdtemp()
zle = 0


def nacitaj(pg, web, s, q=""):
    pg.goto(f"http://127.0.0.1:{P[web]}{s}{q}")
    pg.wait_for_function("window.__m20 !== undefined", timeout=90000)
    return pg.evaluate("window.__m20")


with sync_playwright() as p:
    kw = {"executable_path": "/usr/bin/google-chrome", "args": ["--no-sandbox"]} if PREH == "chromium" and os.path.exists("/usr/bin/google-chrome") and not os.environ.get("CI") else {}
    if PREH == "chromium" and not kw:
        try: b = p.chromium.launch(channel="chromium"); rez = "plný Chromium (channel chromium)"
        except Exception as e:
            b = p.chromium.launch(args=["--font-render-hinting=none"]); rez = f"headless shell s --font-render-hinting=none ({str(e)[:80]})"
    else:
        b = getattr(p, PREH).launch(**kw); rez = ""
    out(f"{PREH} {b.version} {rez}".rstrip())
    okna = [("390x844", dict(viewport={"width": 390, "height": 844}), False), ("1366x1024", dict(viewport={"width": 1366, "height": 1024}), True)]
    if PREH == "webkit": okna.append(("iPhone", dict(p.devices["iPhone 15"]), False))
    for meno, nast, pocitac in okna:
        k = b.new_context(**nast); pg = k.new_page()
        konzola = []
        pg.on("console", lambda m: konzola.append(m.text) if m.type == "error" else None)
        pg.on("pageerror", lambda e: konzola.append(str(e)))
        for s in STRANKY:
            star = nacitaj(pg, "stary", s)
            konzola.clear()
            nov = nacitaj(pg, "novy", s, "?anim" if s in HLAVNE else "")
            if konzola: nov.setdefault("chyby", []).extend(f"konzola: {c}" for c in konzola if "favicon" not in c)
            zle += vyhodnot(f"{PREH} {meno}", s, nov, star, out, pocitac)
            if s in HLAVNE and meno != "iPhone":
                nacitaj(pg, "novy", s); pg.screenshot(path=f"{OUT}/{PREH}-{meno}-{kluc(s)}-2.0.png")
                if s in ("/sk/texty/jestvoje/", "/sk/texty/sprostorekost/", "/sk/texty/uvstup/"):
                    nacitaj(pg, "stary", s); pg.screenshot(path=f"{OUT}/{PREH}-{meno}-{kluc(s)}-1.47.png")
        # logo tvorby (Grafika 2.0): písmená (tmavé body) rovnako vysoko a rovnako vysoké ako dnes (do 1 px), o 9 % užšie
        if meno != "iPhone":
            at = {}
            for web in ("stary", "novy"):
                for s in ("/sk/", "/sk/texty/uvstup/"):
                    nacitaj(pg, web, s)
                    h = pg.locator(".logo-tvorby").first.bounding_box()
                    f = os.path.join(DOC, f"logo-{web}-{kluc(s)}.png")
                    pg.screenshot(path=f, clip={"x": 0, "y": 0, "width": h["x"] + h["width"] + 30, "height": h["y"] + h["height"] + 20})
                    at[(web, s)] = atrament_loga(f)
                    if web == "novy" and s == "/sk/": pg.screenshot(path=f"{OUT}/{PREH}-{meno}-logo-2.0.png", clip={"x": max(0, h["x"] - 10), "y": max(0, h["y"] - 10), "width": h["width"] + 20, "height": h["height"] + 20})
            dpr = pg.evaluate("devicePixelRatio")
            for s in ("/sk/", "/sk/texty/uvstup/"):
                a0, a1 = at[("stary", s)], at[("novy", s)]
                if not (a0 and a1 and a1[2]): out(f"CHYBA {PREH} {meno} logo {s}: písmená alebo škrty loga sa nenašli"); zle += 1; continue
                if len(a0[0]) != len(a1[0]): out(f"CHYBA {PREH} {meno} logo {s}: riadkov loga {len(a0[0])} → {len(a1[0])}"); zle += 1; continue
                d = [((y1[0] - y0[0]) / dpr, (y1[1] - y0[1]) / dpr) for y0, y1 in zip(a0[0], a1[0])]
                sirka = (a1[1][1] - a1[1][0]) / max(1, a0[1][1] - a0[1][0]) * 100 - 100
                txt = (f"logo {s}: kapitálky (vrch, základná línia) oproti 1.47 " + ", ".join(f"{v:+.1f}/{p:+.1f}" for v, p in d) + f" px, šírka {sirka:+.1f} %"
                       + (f", škrty {a1[2][0] / dpr:.1f}–{a1[2][1] / dpr:.1f} px (1.47: {a0[2][0] / dpr:.1f}–{a0[2][1] / dpr:.1f})" if a0[2] else ""))
                if any(abs(v) > 1 or abs(p) > 1 for v, p in d): out(f"CHYBA {PREH} {meno} {txt}"); zle += 1
                else: out(f"  {PREH} {meno} {txt}")
        # ÚVstup: „V“ mimo lomky – snímka názvu so samotnou vsuvkou a so samotnou lomkou
        for web in ("novy", "stary"):
            fs = {}
            for x in ("v", "l"):
                nacitaj(pg, web, "/sk/texty/uvstup/", f"?skry={x}")
                h = pg.locator("article.text h1").first.bounding_box()
                f = os.path.join(DOC, f"uvstup-{web}-{x}.png")
                pg.screenshot(path=f, clip={"x": max(0, h["x"] - 20), "y": max(0, h["y"] - 30), "width": h["width"] + 40, "height": h["height"] + 50})
                fs[x] = f
            r = prekryv(fs["v"], fs["l"])
            dpr = pg.evaluate("devicePixelRatio")
            txt = f"ÚVstup {'2.0' if web == 'novy' else '1.47'}: prekryv „V“ a lomky {r[0] if r else '?'} bodov, najmenšia vzdialenosť {round(r[1] / dpr, 2) if r and r[1] is not None else '?'} px"
            if web == "novy" and (not r or r[0] > 0): out(f"CHYBA {PREH} {meno} {txt}"); zle += 1
            else: out(f"  {PREH} {meno} {txt}")
        k.close()
    if PREH == "chromium":   # tlač (len Chromium vie PDF v Playwright): okraj 0 (list 794 px, od 48 em) a 0,4 palca (717 px)
        pg = b.new_page()
        for okraj, meno_o in (("0", "okraj 0"), ("0.4in", "okraj 0,4 palca")):
            for s in TEXTY:
                v = {}
                for web in ("stary", "novy"):
                    f = os.path.join(DOC, f"tlac-{web}-{kluc(s)}.pdf")
                    nacitaj(pg, web, s); pg.pdf(path=f, format="A4", margin={x: okraj for x in ("top", "right", "bottom", "left")})
                    v[web] = pocet_listov(f); os.remove(f)
                zle += porovnaj_tlac(f"chromium ({meno_o})", s, v["stary"], v["novy"], out)
            out(f"  chromium tlač ({meno_o}): {len(TEXTY)} textov porovnaných s 1.47")
        # tlač z telefónu: stránka načítaná v okne 390 × 844 (verš zalomený, článok zúžený), potom tlač na A4
        k = b.new_context(viewport={"width": 390, "height": 844}); pg = k.new_page()
        for s, (zac, kon) in TLAC_ZLOM.items():
            for okraj in ("0", "0.4in"):
                for web in ("stary", "novy"):
                    f = os.path.join(DOC, f"tlac-tel-{web}-{kluc(s)}.pdf")
                    nacitaj(pg, web, s); zl = pg.evaluate("!!document.querySelector('article.text.blok-zlom')"); pg.pdf(path=f, format="A4", margin={x: okraj for x in ("top", "right", "bottom", "left")})
                    jeden, listy = vers_v_tlaci(f, zac, kon), pocet_listov(f)[0]; os.remove(f)
                    txt = f"tlač z okna 390 px {s} (okraj {okraj}, {'2.0' if web == 'novy' else '1.47'}): 1. verš {'v jednom riadku' if jeden else 'ZALOMENÝ' if jeden is False else 'sa v PDF nenašiel'}, listov {listy}{', na obrazovke blok-zlom' if zl else ''}"
                    if jeden is not True and web == "novy": out(f"CHYBA chromium {txt}"); zle += 1
                    else: out(f"  chromium {txt}")
        k.close()
    b.close()

if PREH == "firefox":   # tlač vo Firefoxe (WebDriver print_page, A4, okraje 1,27 cm; ako podoba-textu/podoba.py)
    from selenium import webdriver
    from selenium.webdriver.common.print_page_options import PrintOptions
    o = webdriver.FirefoxOptions(); o.add_argument("-headless")
    d = webdriver.Firefox(options=o); d.set_window_size(900, 1200)
    for s in TEXTY:
        v = {}
        for web in ("stary", "novy"):
            d.get(f"http://127.0.0.1:{P[web]}{s}")
            for _ in range(100):
                if d.execute_script("return window.__m20 !== undefined"): break
                time.sleep(0.1)
            po = PrintOptions(); po.page_width = 21.0; po.page_height = 29.7
            po.margin_top = po.margin_bottom = po.margin_left = po.margin_right = 1.27
            f = os.path.join(DOC, f"ff-{web}-{kluc(s)}.pdf")
            open(f, "wb").write(base64.b64decode(d.print_page(po))); v[web] = pocet_listov(f); os.remove(f)
        zle += porovnaj_tlac("firefox", s, v["stary"], v["novy"], out)
    d.set_window_size(390, 844)   # tlač z úzkeho okna: zalomený verš sa na papieri nemá zalomiť (Grafika 2.0.1)
    for s, (zac, kon) in TLAC_ZLOM.items():
        for web in ("stary", "novy"):
            d.get(f"http://127.0.0.1:{P[web]}{s}")
            for _ in range(100):
                if d.execute_script("return window.__m20 !== undefined"): break
                time.sleep(0.1)
            zl = d.execute_script("return !!document.querySelector('article.text.blok-zlom')")
            po = PrintOptions(); po.page_width = 21.0; po.page_height = 29.7
            po.margin_top = po.margin_bottom = po.margin_left = po.margin_right = 1.27
            f = os.path.join(DOC, f"ff-tel-{web}-{kluc(s)}.pdf")
            open(f, "wb").write(base64.b64decode(d.print_page(po))); jeden, listy = vers_v_tlaci(f, zac, kon), pocet_listov(f)[0]; os.remove(f)
            txt = f"tlač z okna 390 px {s} ({'2.0' if web == 'novy' else '1.47'}): 1. verš {'v jednom riadku' if jeden else 'ZALOMENÝ' if jeden is False else 'sa v PDF nenašiel'}, listov {listy}{', na obrazovke blok-zlom' if zl else ''}"
            if jeden is not True and web == "novy": out(f"CHYBA firefox {txt}"); zle += 1
            else: out(f"  firefox {txt}")
    d.quit()
    out(f"  firefox tlač: {len(TEXTY)} textov porovnaných s 1.47")
for x in S.values(): x[0].shutdown()
out(f"{PREH} 2.0: chýb {zle}")
