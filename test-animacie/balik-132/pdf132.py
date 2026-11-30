"""Tlač zvýraznenia (CSS 1.34) – rozbor PDF: obrázky (ostré písmená = text nie je obrázok), podklady (výplne) a presah
   podkladu cez písmená v em ich písma (v texte 0, vo vsuvke a v texte náhrady 0,1 em vsuvky), výška podkladu.
   python pdf132.py <súbor.pdf> [<súbor.pdf> …]"""
import sys
import pymupdf as fitz
def rozbor(cesta, vypis=print):
    d = fitz.open(cesta); zle = 0
    for i, pg in enumerate(d):
        obr = pg.get_images(full=True)
        znaky = []
        for b in pg.get_text("rawdict")["blocks"]:
            for l in b.get("lines", []):
                for s in l["spans"]:
                    for c in s["chars"]: znaky.append((c["c"], fitz.Rect(c["bbox"]), s["size"], c["origin"]))
        text = "".join(z[0] for z in znaky)
        vyplne = [x for x in pg.get_drawings() if x.get("fill") and x["type"] in ("f", "fs") and min(x["fill"]) > 0.5 and x["rect"].width < 400]
        vypis(f"{cesta.split('/')[-1]} strana {i + 1}: obrázkov {len(obr)}, znakov textu {len(znaky)}, podkladov {len(vyplne)}")
        if obr: zle += 1
        for v in vyplne:
            r = v["rect"]
            zn = [z for z in znaky if z[0].strip() and r.x0 - 1 <= (z[1].x0 + z[1].x1) / 2 <= r.x1 + 1 and r.y0 <= z[3][1] <= r.y1]
            if not zn: vypis(f"   podklad {tuple(round(x, 1) for x in r)} bez písmen"); continue
            em = max(z[2] for z in zn)
            l = (min(z[1].x0 for z in zn) - r.x0) / em; p = (r.x1 - max(z[1].x1 for z in zn)) / em
            farba = "#%02X%02X%02X" % tuple(round(c * 255) for c in v["fill"])
            vypis(f"   podklad {farba} „{''.join(z[0] for z in zn)}“ písmo {em:.2f} pt: presah vľavo {l:+.3f} em, vpravo {p:+.3f} em, výška {r.height / em:.3f} em")
    return zle
if __name__ == "__main__":
    zle = sum(rozbor(c) for c in sys.argv[1:])
    print("strán s obrázkami:", zle)
