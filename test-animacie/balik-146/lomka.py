"""Skúška lomky 1.46 v Playwright (chromium, firefox, webkit): skript 1.33 a 1.34 na tom istom webe, okno telefónu a iPadu
   na šírku; poloha lomiek po prvej animácii a po „prehrať znova“, chyby v konzole; snímka celej stránky po „prehrať znova“
   oproti stránke bez animácie (1.34 sa musí zhodovať, pri 1.33 sa ukáže, či sa chyba z 1.45 prejavila); v Chromiu aj tlač
   stránok textov do PDF (1.33 a 1.34 rovnaké listy aj obraz).
   python lomka.py <prehliadač> <skúšobný web> <port> <výstup>   (port a port+1)"""
import os, sys, time
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from lomka_spolocne import STRANKY, TEXTY, VERZIE, kluc, priprav, server, vyhodnot, vyhodnot_snimky, porovnaj_pdf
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
                for rezim, q in (("referencia", "?tlac"), ("skuska", "")):
                    k = b.new_context(**nast); pg = k.new_page()
                    konzola = []
                    pg.on("console", lambda m: konzola.append(m.text) if m.type == "error" else None)
                    pg.on("pageerror", lambda e: konzola.append(str(e)))
                    pg.goto(f"http://127.0.0.1:{porty[v]}{s}{q}")
                    try:
                        pg.wait_for_function("() => window.__lomka", timeout=120000, polling=250)
                        vys[(v, rezim)] = pg.evaluate("() => window.__lomka")
                        if konzola: vys[(v, rezim)]["chyby"] = (vys[(v, rezim)].get("chyby") or []) + konzola
                        sn[(v, rezim)] = f"{OUT}/{PREH}-{meno}-{kluc(s)}-{v}-{rezim}.png"; pg.screenshot(path=sn[(v, rezim)], full_page=True)
                    except Exception as e:
                        out(f"  {PREH} {meno} {s} {v} {rezim}: {e}")
                    k.close()
            zle += vyhodnot(f"{PREH} {meno}", s, vys.get(("1.33", "skuska")), vys.get(("1.34", "skuska")), out,
                            vys.get(("1.33", "referencia")), vys.get(("1.34", "referencia")))
            zle += vyhodnot_snimky(f"{PREH} {meno}", s, sn, out)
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
