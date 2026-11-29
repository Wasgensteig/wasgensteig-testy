"""Polohy sadzby v priestore vo vytlačenom PDF testu t22 (v em od začiatku textu, em = veľkosť písma textu).
   python sadzba-pdf.py <súbor.pdf> [<názov>]
Modul (em): stĺpec 3,6211 · odsadenie 2,6 · schod 4,0658 · okraj vpravo 18,684 (pole 710/38)."""
import json, sys
import fitz

pdf = sys.argv[1]; meno = sys.argv[2] if len(sys.argv) > 2 else pdf
doc = fitz.open(pdf)
riadky = []   # [(text, [x0 znakov], [x1 znakov], [veľkosť], strana, y)]
for si, s in enumerate(doc):
    d = s.get_text("rawdict")
    for b in d["blocks"]:
        for l in b.get("lines", []):
            zn = [(c["c"], c["bbox"][0], c["bbox"][2], sp["size"]) for sp in l["spans"] for c in sp["chars"]]
            if not zn: continue
            riadky.append(("".join(z[0] for z in zn).replace("\u00a0", " "), [z[1] for z in zn], [z[2] for z in zn], [z[3] for z in zn], si, l["spans"][0]["origin"][1]))
# riadky s rovnakou základnou líniou (okraj je menším písmom v samostatnom riadku PDF) spoj podľa x
riadky.sort(key=lambda r: (r[4], round(r[5], 0), r[1][0]))
spojene = []
for r in riadky:
    if spojene and spojene[-1][4] == r[4] and abs(spojene[-1][5] - r[5]) < 1:
        p = spojene[-1]; spojene[-1] = (p[0] + r[0], p[1] + r[1], p[2] + r[2], p[3] + r[3], p[4], p[5])
    else:
        spojene.append(r)

def najdi(vzor, n=0, start=False):
    k = 0
    for t, x0, x1, vel, si, y in spojene:
        i = t.find(vzor)
        if i < 0 or (start and t[:i].strip()): continue
        if k == n: return {"x": x0[i], "x1": x1[i + len(vzor) - 1], "vel": vel[i], "y": y, "s": si, "riadok": t}
        k += 1
    return None

zac = najdi("Jazyk", 0, True)
if not zac:
    print(meno, "test t22 v PDF nenájdený", [r[0] for r in spojene][:40]); sys.exit(0)
em = zac["vel"]; L = zac["x"]
def e(v): return None if v is None else round((v - L) / em, 4)
vys = {"pdf": meno, "strany": len(doc), "em pt": round(em, 3)}
vys["stĺpce"] = [e((najdi(v) or {}).get("x")) for v in ("plodný,", "vhodný.", "rodný,", "plodný.", "vhodný,", "schodný.")]
svet = najdi("Svet", 0, True)
vys["odsadenie (Priedomie, Svet v dome)"] = [e((najdi(v) or {}).get("x")) for v in ("Priedomie", "Svet v dome")]
vys["začiatok strofy Svet"] = e(svet["x"]) if svet else None
vys["schod (slovo dá)"] = e((najdi("slovo dá", 0, True) or {}).get("x"))
ok = []
for v, kon in (("Som", "staromódny,"), ("alebo", "starý"), ("a módny", "módny?"), ("Staromódny", "Staromódny")):
    a = None
    for t, x0, x1, vel, si, y in spojene:
        i = t.rfind(v) if v == "Staromódny" else t.find(v)
        if i >= 0 and (v != "Staromódny" or t.find("vietor") >= 0) and (v != "Som" or "Peklo" in t) and (v != "alebo" or "izbe" in t) and (v != "a módny" or "závesom" in t):
            j = t.rfind(kon); a = {"vľavo": e(x0[i]), "vpravo": e(x1[j + len(kon) - 1]), "písmo %": round(100 * vel[i] / em, 1)}; break
    ok.append(a)
vys["okraj"] = ok
vys["medzera vo verši (čas   čítať)"] = None
c = najdi("čas"); d = najdi("čítať?")
if c and d: vys["medzera vo verši (čas   čítať)"] = round((d["x"] - c["x1"]) / em, 4)
print(json.dumps(vys, ensure_ascii=False), flush=True)
