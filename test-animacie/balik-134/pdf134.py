"""Balík 1.34 – rez opráv v nadpise vo vytlačenom PDF: písmo farebného úseku s textom opravy (kurzíva = názov písma s „Italic“).
   python pdf134.py <súbor.pdf> <text opravy> [<text opravy> …]"""
import sys
import pymupdf as fitz
def rez_v_pdf(cesta, opravy, vypis=print):
    """chyby: oprava v nadpise sa nenašla alebo nie je kurzívou (prvý farebný výskyt na strane 1 = nadpis)"""
    pg = fitz.open(cesta)[0]; useky = []
    for b in pg.get_text("rawdict")["blocks"]:
        for l in b.get("lines", []):
            for s in l["spans"]:
                t = "".join(c["c"] for c in s["chars"])
                if t.strip(): useky.append((s["bbox"][1], t, s["font"], s["size"], s["color"] != 0))
    useky.sort(); zle = 0; vys = []
    for o in opravy:
        u = [x for x in useky if o.strip() and o.strip() in x[1] and x[4]]
        if not u: vys.append(f"„{o}“ NENÁJDENÉ"); zle += 1; continue
        ok = "italic" in u[0][2].lower(); zle += not ok
        vys.append(f"„{o}“ {u[0][2]} {u[0][3]:.1f} pt {'OK' if ok else 'NIE JE KURZÍVOU'}")
    vypis(f"{cesta.split('/')[-1]}: rez opráv v nadpise: " + "; ".join(vys))
    return zle
if __name__ == "__main__":
    print("chýb:", rez_v_pdf(sys.argv[1], sys.argv[2:]))
