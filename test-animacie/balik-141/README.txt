Balík 1.41 (Grafika, 6. 12. 2026): text v príspevku stojí ako celok v strede plochy; pre web pravidlo pre sadzbu v priestore
(text s okrajom = pole 18,684 em v strede, ostatné texty blok podľa najdlhšieho riadku). CSS 1.39, skript 1.30 a písmo bez zmeny.
test = web 7. 12. 2026 (a351e5a) + skúšobné texty t22 (/sk/texty/test-sadzba-v-priestore/), t22 bez strofy s okrajom
       (/sk/texty/test-stlpce/), t09 (/sk/texty/test-vsuvka-na-konci-riadku/) a t17 (/sk/texty/test-nahrada-okraje/).
vzor141.py: poloha a šírka článku s textom, porovnanie s modulom príspevkov 1.41 (blok.sirka / velkostPisma).
stred141.py (Playwright: chromium, firefox, webkit), safari141.py (Safari na Macu, WKWebView), ios/beh-ios141.py (iPhone a iPad).
Chromium 158 lokálne (7. 12. 2026): chýb 0. Prvý beh: Safari na Macu bez bloku pri stĺpcoch – ladenie ukázalo, že
animacia.js sa pri „obmedziť pohyb“ (systém na skúšobnom Macu) ukončí skôr, než spustí blokSadzby. Opravené v animacia.js
(blokSadzby pred „if (!pohyb) return“, bez čakania na snímku); stred141.py skúša aj obmedzený pohyb.
