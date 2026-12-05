"""Balík 1.35 – logo tvorby „poetické texty“ v hlavičke webu (Grafika 1.35, 5. 12. 2026).
   Spoločné: porovnanie vysádzaného loga so súborom poeticke-texty-logo.svg (stránka /porovnanie-loga/,
   dve snímky v tom istom prehliadači: len súbor, len text), meranie hlavičky (veľkosť loga, účiarie
   loga a menu, úvod na stred medzi čiarami) a časová os animácie loga."""
import numpy as np
from PIL import Image
STRANKY = ["/sk/", "/sk/texty/poucenie/"]
# varianty porovnania: logo ako na webe; riadkovanie textov 1,55; výška čiary 0,767 em aj na zariadeniach Apple (skúška)
VARIANTY = [("", "logo"), ("&lh=1.55", "riadkovanie 1,55"), ("&v=0.767", "výška čiary 0,767 em")]
JS_POROVNANIE = "() => window.zarovnaj()"
JS_HLAVICKA = """() => { window.WasgensteigAnimacia && WasgensteigAnimacia.ukazVsetko();
  const zonda = el => { const z = document.createElement('span'); z.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; el.prepend(z); const b = z.getBoundingClientRect().bottom; z.remove(); return b; };
  const logo = document.querySelector('.hlavicka .logo-text'), menu = document.querySelector('.menu a'), cara = document.querySelector('.hlavicka-riadok').getBoundingClientRect().bottom;
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const out = { iw: innerWidth, pismo_logo: parseFloat(getComputedStyle(logo).fontSize),
    pismo_ocakavane: (matchMedia('(min-width: 48em)').matches ? 11 : 9.5) * 0.135323 * rem,
    ucarie_rozdiel: zonda(logo) - zonda(menu), sirka_em: logo.getBoundingClientRect().width / parseFloat(getComputedStyle(logo).fontSize),
    skrty: logo.querySelectorAll('s').length, popis: document.querySelector('.hlavicka .logo .skryte').textContent,
    animacia: !!logo.hasAttribute('data-animacia'), heslo: !!document.querySelector('.heslo') };
  const u = document.querySelector('.uvodna-strana .uvod p'), pr = document.querySelector('.uvodna-strana .predel');
  if (u && pr) { const rs = u.getClientRects(); out.uvod_hore = rs[0].top - cara; out.uvod_dole = pr.getBoundingClientRect().top - rs[rs.length - 1].bottom; }
  out.plan = window.WasgensteigAnimacia ? WasgensteigAnimacia.plan(document.querySelector('.hlavicka [data-animacia]')).kroky.map(k => [Math.round(k.t), Math.round(k.d), k.popis]) : null;
  return out; }"""
PLAN = [[1200, 0, "začiatok zmazania"], [1200, 1000, "spätné zmazanie"], [2200, 0, "pôvodný text"],
        [4200, 250, "výmaz: po"], [4900, 250, "výmaz: tex"], [5150, 0, "hotový text"]]
def _cervena(X): return (X[..., 0] > 120) & (X[..., 1] < 110) & (X[..., 2] < 110) & (X[..., 0] - X[..., 1] > 60)
def _pasy(M):
    cols = np.nonzero(M.any(0))[0]; out = []
    if not len(cols): return out
    zac = pr = cols[0]
    for c in cols[1:]:
        if c > pr + 1: out.append((zac, pr)); zac = c
        pr = c
    out.append((zac, pr)); return out
def rozbor(cesta, m):
    """snímka okna (súbor) a výsledok zarovnaj() → škrty a ťažisko písmen v em od počiatku p a účiaria"""
    im = Image.open(cesta).convert("RGB"); sc = im.width / m["iw"]; o = m["oblast"]; f = m["f"]
    X = np.asarray(im.crop((round(o[0] * sc), round(o[1] * sc), round((o[0] + o[2]) * sc), round((o[1] + o[3]) * sc)))).astype(int)
    R = _cervena(X); rows = np.nonzero(R.any(1))[0]
    px = lambda v: v / sc + o[0]; py = lambda v: v / sc + o[1]
    skrty = [((px(a) - 20) / f, (px(b + 1) - 20) / f) for a, b in _pasy(R)]
    sy = ((py(rows.min()) - (20 + 0.705 * f)) / f, (py(rows.max() + 1) - (20 + 0.705 * f)) / f) if len(rows) else None
    K = (255 - X.mean(-1)) * ~R   # písmená bez škrtov (sivá hodnota)
    if len(rows): K[max(rows.min() - 2, 0):rows.max() + 3] = 0
    y, x = np.indices(K.shape); s = K.sum()
    return {"skrty": skrty, "skrt_y": sy, "tazisko": ((px((x * K).sum() / s) - 20) / f, (py((y * K).sum() / s) - (20 + 0.705 * f)) / f), "mierka": sc}
def vyhodnot_logo(meno, a, b, out, tol=0.01):
    """a = súbor, b = text; chyba: škrty alebo ťažisko písmen ďalej ako tol em"""
    zle = 0; r = []
    if len(a["skrty"]) != 2 or len(b["skrty"]) != 2: out(f"{meno}: škrtov súbor {len(a['skrty'])}, text {len(b['skrty'])} – ODCHÝLKA"); return 1
    for (x0, x1), (y0, y1), n in zip(a["skrty"], b["skrty"], ("po", "tex")):
        d = max(abs(x0 - y0), abs(x1 - y1)); zle += d > tol
        r.append(f"škrt „{n}“ súbor {x0:.3f}–{x1:.3f}, text {y0:.3f}–{y1:.3f} em (najviac {d:.4f})")
    dy = max(abs(a["skrt_y"][0] - b["skrt_y"][0]), abs(a["skrt_y"][1] - b["skrt_y"][1])); zle += dy > tol
    r.append(f"zvislo súbor {a['skrt_y'][0]:.3f}–{a['skrt_y'][1]:.3f}, text {b['skrt_y'][0]:.3f}–{b['skrt_y'][1]:.3f} em (najviac {dy:.4f})")
    dt = max(abs(a["tazisko"][0] - b["tazisko"][0]), abs(a["tazisko"][1] - b["tazisko"][1])); zle += dt > tol
    r.append(f"ťažisko písmen rozdiel {b['tazisko'][0] - a['tazisko'][0]:+.4f} / {b['tazisko'][1] - a['tazisko'][1]:+.4f} em")
    out(f"{meno} (mierka {a['mierka']:.2f}): " + "; ".join(r) + ("  OK" if not zle else f"  ← chýb {zle}"))
    return zle
def vyhodnot_hlavicku(meno, m, out):
    zle = 0; r = [f"šírka okna {m['iw']}", f"písmo loga {m['pismo_logo']:.2f} px (očakávané {m['pismo_ocakavane']:.2f})",
                  f"účiarie logo − menu {m['ucarie_rozdiel']:+.2f} px", f"šírka {m['sirka_em']:.3f} em", f"škrty {m['skrty']}", f"heslo pod čiarou {'ÁNO' if m['heslo'] else 'nie'}"]
    zle += abs(m["pismo_logo"] - m["pismo_ocakavane"]) > 0.05; zle += abs(m["ucarie_rozdiel"]) > 1.5; zle += m["skrty"] != 2 or m["heslo"]
    zle += m["popis"] != "poetické texty – etické ty" or not m["animacia"]
    if "uvod_hore" in m:
        r.append(f"úvod: hore {m['uvod_hore']:.1f}, dole {m['uvod_dole']:.1f} px"); zle += abs(m["uvod_hore"] - m["uvod_dole"]) > 1
    if m.get("plan") is not None:
        ok = m["plan"] == PLAN; zle += not ok; r.append("časová os loga " + ("ako vzor (5,15 s)" if ok else "INÁ: " + str(m["plan"])))
    out(f"{meno}: " + "; ".join(r) + ("  OK" if not zle else f"  ← chýb {zle}"))
    return zle
