Balík 1.40 (Grafika, 6. 12. 2026): riadkovanie loga tvorby v celých bodoch, .logo { line-height: round(.725em, 1px) }
(21 / 25 / 31 px, vstupná stránka 30 px); CSS, skript a písmo bez zmeny. Opravená tabuľka hlavičky (pri 768: 99,0 px).
old  = web 1.39 (riadkovanie 0,725)
new  = web 1.40
test = new + /porovnanie-loga/ (súbor poeticke-texty-logo-dva-riadky.svg vložený do stránky, text s riadkovaním webu)
       a /vstup/ (vstupná stránka bez presmerovania)
logo140.py, safari140.py, ios/beh-ios140.py: vzdialenosť riadkov round(0,725 × písmo) vo všetkých prehliadačoch, tabuľka
hlavičky, „Obsah“ v strede loga, vstupná stránka, animácia škrtov, logo oproti súboru. regres140.py: hlavná časť stránok.
