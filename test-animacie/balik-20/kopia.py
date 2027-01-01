"""Kópia nového webu (2.0) pre skúšku: python kopia.py <zostavený web> <stará kópia> <cieľ>
   Zo zostaveného webu (WEB_CIEL=michaelhock) bez písma 2.0 – Orol 21, Diakritika a Logo (licencia – stiahne ho pisma.sh), bez dočasného /skuska-pisma/,
   bez api/ a právnych stránok. Skúšobné stránky (test-*) zo starej kópie: HTML je rovnaké, zmení sa len ?v= a načítanie
   písma vopred (EB Garamond → Orol 21)."""
import glob, os, re, shutil, sys
ZDROJ, STARA, CIEL = sys.argv[1:4]
if os.path.exists(CIEL): shutil.rmtree(CIEL)
VON = re.compile(r"(^|/)(skuska-pisma|api|impressum|ochrana-udajov|datenschutz|privacy|legal-notice)(/|$)|Orol21-.*\.woff2$|wasgensteig-diakritika-.*\.woff2$|wasgensteig-logo\.woff2$")
for koren, _, subory in os.walk(ZDROJ):
    for f in subory:
        rel = os.path.relpath(os.path.join(koren, f), ZDROJ).replace(os.sep, "/")
        if VON.search(rel) or rel == ".htaccess": continue
        os.makedirs(os.path.dirname(os.path.join(CIEL, rel)), exist_ok=True)
        shutil.copy2(os.path.join(koren, f), os.path.join(CIEL, rel))
VERZIA = re.compile(r"styl\.css\?v=([a-z0-9]+)")
v_novy = VERZIA.search(open(os.path.join(CIEL, "sk", "index.html"), encoding="utf-8").read()).group(1)
for d in sorted(glob.glob(os.path.join(STARA, "sk", "texty", "test-*"))):
    h = open(os.path.join(d, "index.html"), encoding="utf-8").read()
    v_stary = VERZIA.search(h).group(1)
    h = h.replace(f"?v={v_stary}", f"?v={v_novy}").replace("/assets/fonts/eb-garamond-v33-latin_latin-ext-regular.woff2", "/assets/fonts/Orol21-Regular.woff2")
    assert "garamond" not in h.lower(), d
    os.makedirs(os.path.join(CIEL, "sk", "texty", os.path.basename(d)), exist_ok=True)
    open(os.path.join(CIEL, "sk", "texty", os.path.basename(d), "index.html"), "w", encoding="utf-8").write(h)
print(f"kópia {CIEL}: ?v={v_novy}, skúšobné stránky {len(glob.glob(os.path.join(STARA, 'sk', 'texty', 'test-*')))}")
