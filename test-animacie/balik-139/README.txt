Balík 1.39 (Grafika, 6. 12. 2026): logo tvorby „poetické texty“ v dvoch riadkoch („poetické“ / „texty“, zarovnané vľavo,
riadkovanie 0,725 em); CSS 1.39, skript 1.30 a písmo bez zmeny, mení sa len hlavička webu.
old  = web 1.38 (logo v jednom riadku)
new  = web 1.39
test = new + /porovnanie-loga/ so súborom poeticke-texty-logo-dva-riadky.svg (vložený do stránky) a /vstup/
       (vstupná stránka bez presmerovania na /sk/)
logo139.py (Playwright), safari139.py (Safari na Macu), ios/beh-ios139.py (iPhone, iPad): logo oproti súboru po riadkoch,
hlavička podľa tabuľky Grafiky, „Obsah“ vo výške stredu loga, vstupná stránka, animácia škrtov loga.
regres139.py: hlavná časť stránok 1.38 a 1.39 (hlavička skrytá v oboch, okno vysoké 300 bodov).
