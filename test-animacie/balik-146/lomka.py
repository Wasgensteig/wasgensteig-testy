"""Skúška lomky 1.46 v Playwright (chromium, firefox, webkit): skript 1.33 a 1.34 na tom istom webe, okno telefónu a iPadu
   na šírku; poloha lomiek po prvej animácii a po „prehrať znova“, chyby v konzole, snímky celej stránky (1.33 a 1.34 sa
   majú zhodovať); v Chromiu aj tlač stránok textov do PDF (rovnaké strany, rovnaký obraz).
   python lomka.py <prehliadač> <skúšobný web> <port> <výstup>   (port a port+1)"""
import os, sys, time
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from lomka_spolocne import STRANKY, TEXTY, VERZIE, kluc, priprav, server, vyhodnot, porovnaj_obrazky, porovnaj_pdf
from playwright.sync_api import sync_playwright
PREH, ROOT, PORT, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), os.path.abspath(sys.argv[4]); os.makedirs(OUT, exist_ok=True)
out = lambda x: print(x, flush=True)
weby = {v: priprav(ROOT, v) for v in VERZIE}
porty = {"1.33": PORT, "1.34": PORT + 1}
servery = {v: server(weby[v], porty[v])[0] for v in VERZIE}
OKNA = [("390x844", dict(viewport={"width": 390, "height": 844}, device_scale_factor=3)),
        ("1366x1024", dict(viewport={"width": 1366, "height": 1024}, device_scale_factor=2))]
zle = 0
with sync_playwright() as p:
    b = getattr(p, PREH).launch()
    out(f"{PREH} {b.version}")
    for meno, nast in OKNA:
        for s in STRANKY:
            vys, sn = {}, {}
            for v in VERZIE:
                k = b.new_context(**nast); pg = k.new_page()
                konzola = []
                pg.on("console", lambda m: konzola.append(m.text) if m.type == "error" else None)
                pg.on("pageerror", lambda e: konzola.append(str(e)))
                pg.goto(f"http://127.0.0.1:{porty[v]}{s}")
                try:
                    pg.wait_for_function("() => window.__lomka", timeout=120000, polling=250)
                    vys[v] = pg.evaluate("() => window.__lomka")
                    if konzola: vys[v]["chyby"] = (vys[v].get("chyby") or []) + konzola
                    sn[v] = f"{OUT}/{PREH}-{meno}-{kluc(s)}-{v}.png"; pg.screenshot(path=sn[v], full_page=True)
                except Exception as e:
                    out(f"  {PREH} {meno} {s} {v}: {e}")
                k.close()
            zle += vyhodnot(f"{PREH} {meno}", s, vys.get("1.33"), vys.get("1.34"), out)
            if len(sn) == 2:
                r = porovnaj_obrazky(sn["1.33"], sn["1.34"])
                if r is None or r[0] > 0:
                    out(f"CHYBA {PREH} {meno} {s}: snímka 1.34 inak ako 1.33 {r}"); zle += 1
                else:
                    out(f"      snímka po „prehrať znova“ 1.34 = 1.33 (najväčší rozdiel bodu {r[1]})")
                    os.remove(sn["1.33"])
                    if not (s == "/sk/texty/uvstup/"): os.remove(sn["1.34"])
    if PREH == "chromium":   # tlač (A4) stránok textov s 1.33 a 1.34 (hotový text, bez skúšky v stránke)
        pg = b.new_page()
        for s in TEXTY:
            for v in VERZIE:
                pg.goto(f"http://127.0.0.1:{porty[v]}{s}?tlac"); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(600)
                pg.evaluate("window.WasgensteigAnimacia && WasgensteigAnimacia.ukazVsetko()"); pg.wait_for_timeout(300)
                pg.pdf(path=f"{OUT}/chromium-tlac-{kluc(s)}-{v}.pdf", format="A4")
            zle += porovnaj_pdf("chromium", s, f"{OUT}/chromium-tlac-{kluc(s)}-1.33.pdf", f"{OUT}/chromium-tlac-{kluc(s)}-1.34.pdf", out)
    b.close()
for srv in servery.values(): srv.shutdown()
out(f"{PREH} lomka: chýb {zle}")
