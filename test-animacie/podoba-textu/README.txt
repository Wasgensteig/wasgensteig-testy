Podoba stránky textu (Grafika 8. 12. 2026, návrh „Výber“ – vybral Michael): druh textu kapitálkami písmom Wasgensteig Kapitalky
(0,9 em), krátky text v strede medzi čiarou záhlavia a listovaním, strana s textom cez celú obrazovku (100svh) a pätička pod ňou.
Úvod, obsah, Autor, stránky druhov a stránka dňa sa nemenia. Pri tlači sa strana na celú obrazovku vypne (pätička ostane na liste).
test = web 9. 12. 2026 (po zmene, pred zverejnením), len zverejnené texty, bez právnych stránok.
vzor.py: meranie a vyhodnotenie (spodok strany = 100svh, pätička hneď pod ňou, medzera nad a pod textom rovnaká, druh
         v Kapitalkách 0,9 em so šírkou slova podľa písma, stránky bez listovania bez min-height).
podoba.py (Playwright: chromium, firefox, webkit + iPhone 15 v WebKite; Firefox aj tlač), safari-mac.py (Safari na Macu, okno
s výškou, safari-davka-vyska.swift; tlač ../tlac-safari.swift), ios.py (iPhone a iPad: skutočné Safari s lištami cez simctl openurl,
meranie pošle stránka serveru, snímky hore a dole; WKWebView cez celú obrazovku ako aplikácia na ploche a tlač).
Tlač má ostať ako pred zmenou: porovnáva sa s tlačou so štýlom pred zmenou (styl-pred.css, adresy /__pred/…, vzor.py).
Prvý beh 9. 12.: obrazovka bez chýb všade; tlač so stredom a bez min-height: Firefox dlhý text na 3 listy, Safari krátky na 2 →
na webe sa tlač vrátila k doterajšej podobe (text hore, listovanie dole).
9. 12. (Grafika): na telefóne (dotyk, úzke okno) pätička stránky textu o 7 rem nižšie, aby pod plávajúcou lištou Safari
nebolo z nej nič vidieť. ios.py: pätička v kópii sýtozelená, na snímke prvej obrazovky nesmie byť nič zelené; zo snímky
po posunutí poloha spodku displeja a rezerva; zmenšená lišta cez idb (dotyk), ak sa nainštaluje. Tlač: staršie odchýlky
(Safari krátky text na 2 listy, Firefox Meditácia na 3) – varianty tlače v vzor.py (VARIANTY), výsledky ako VARIANT.
9. 12. výsledky: pätička na telefóne – na iPhone 17 aj 17 Pro Max spodok displeja 98 bodov pod 100svh, so 7 rem rezerva
14 px, na prvej obrazovke nič zelené; zmenšená lišta (idb, potiahnutie) – po prechode na ďalší text má Safari znova plnú
lištu. Tlač: výška v percentách (v3) opravila Safari na Macu a iPade, Chromium a Firefox bez zmeny; je na webe.
Firefox: Meditácia a Slobodná (2 zo 61) – ladenie-firefox.py (9 kôl, mimo workflow): pri tlači sa článok vo Firefoxe
neoddelí od listovania; keď sa článok zmestí a listovanie nie, ide celý na ďalší list. Bez listovania v tlači sa to nestane.
9. 12. (Grafika, POKYNY-web-druh-vlavo-nazov-v-strede): druh vľavo hore pod čiarou (prvý v main, na ľavom okraji stĺpca,
pod ním 2,5 rem, od 48 em 3 rem), názov textu v strede nad textom, tlačidlo „prehrať znova“ pravým okrajom šípky na pravom
okraji stĺpca (ako „Obsah“) a stredom na strede 1. riadku názvu; na stránke dňa to isté (druh medzi dátumom a textom).
test = web 9. 12. 2026 po tejto zmene + skúšobné texty z balik-141 (sadzba v priestore, stĺpce, náhrada) prerobené na
novú podobu. vzor.py meria aj zarovnanie názvu, polohu druhu a tlačidla a či názov nezasahuje do tlačidla.
Tlač „pred“ = stránky a štýl pred touto zmenou (pred/*.html, styl-pred.css z commitu 3b8a1e7).
9. 12. (Grafika): tlač bez šípok, číslo textu priamo pod textom v strede (odstup ako medzi strofami); ak by Firefox
dával Meditáciu a Slobodnú na druhý list, tlačiť bez čísla (variant „bez-cisla“). „pred“ = web 2aa832f (styl-pred.css,
HTML rovnaké). Chromium, Firefox a Safari na Macu tlačia všetky zverejnené texty (pridaj_varianty(W, vsetky=True));
SÚHRN porovná počet listov, text na 1. liste a pätičku s „pred“; PDF ďalších textov sa neukladajú. iOS len TLAC.
9. 12. (Michael): číslo pod textom vo Firefoxe presunulo Žalúzie celé na 2. list (Meditácia a Slobodná už boli dobre),
preto sa listovanie netlačí vôbec (ani číslo); pätička sa pri tlači nedelí (break-inside: avoid – Chromium ju bez čísla
pri Meditácii rozdelil na dva listy). Variant „bez-cisla“ odpadol; „pred“ ostáva.
Safari na Macu (1. beh): Mier a láska po zmene 2 listy, 2. prázdny (text aj pätička na 1. liste, cez list pretiekol
len spodný okraj pätičky) → pri tlači pätička bez spodného okraja; Mier a láska je v TLAC (PDF sa uloží).
11. 12. (Michael: krátky text priveľmi nízko na iPade aj telefóne): viditeľný text (názov a text) stojí v strede medzi
čiarou záhlavia a číslom. Vložka ::after pod textom zoberie z voľného miesta rozdiel odstupov nad textom (strana + druh
+ medzera) a pod ním (listovanie 4 rem), pri skrytom názve aj jeho miesto (2,75 em); zvyšok si rovnako rozdelia okraje.
vzor.py meria stred viditeľného textu oproti stredu čiara–číslo (najviac 3 px nižšie, 12 px vyššie). styl-pred.css =
web d4a5be5 (pred touto zmenou; tlač sa nemení).
11. 12. (Grafika 1.43, skript 1.31): úroveň schodu. test = web 5e4a3f3 + skript 1.31 + nový zápis [schod 2] … (znacky.js,
sadzba.js) + skúšobný text t33 (/sk/texty/test-schody/, zo súboru, ktorý sa do webu nezapisuje). vzor.py: pri každom
schode začiatok verša = koniec kotvy (najbližší verš nad ním s nižšou úrovňou) + 0,2 em (do 0,6 px); /?pismo=38 v okne
aspoň 1000 px: ľavý okraj obrysu písma veršov oproti tabuľke Grafiky (do 1 px); tlač t33: to isté pravidlo v PDF (do 1 pt).
12. 12. (Grafika 1.44, skript 1.32): schod ako tabulátor – [schod] … [schod 9] posunie verš o úroveň × 2 em od ľavého
okraja textu, aj v prvom verši strofy (rozhodol Michael 12. 12.). test = web 316cbd4 + skript 1.32 + sadzba.js (schod aj
v 1. verši strofy) + nový t33 (/sk/texty/test-schody/, zo súboru, ktorý sa do webu nezapisuje). vzor.py: začiatok verša =
okraj verša + úroveň × 2 em (do 0,6 px, všetky prehliadače rovnako; tolerancia WebKitu a tabuľka 38 px z 1.43 odpadli);
tlač t33: to isté v PDF (do 1 pt). Porovnanie s obrázkami modulu 1.42 (Chromium, 42 px) urobené mimo testov.
12. 12. (Michael): na stred medzi čiarou záhlavia a číslom sa ráta len samotný text, názov stojí nad ním (styl.css,
--vyska-hlavicky z animacia.js). vzor.py meria stred samotného textu (predtým názov aj text); medzi testované texty
pribudli H1 Argument a H2 Čo ťa nezahubí (Hrešba). styl-pred.css = styl.css pred zmenou (tlač sa nemá zmeniť).
19. 12. (Grafika 1.45, variant B4, Michael): názov nad textom EB Garamond Medium obyčajným rezom, opravy kurzívou (v názve
Medium Italic). vzor.py bod 5: rez názvu a opráv, písmo Medium načítané, --b vsuviek a náhrad oproti modulu 1.43 do 0,005 em
(MODUL_B; t03, t16 = č. 32, t26, t34, 19), obsah Regular s opravami kurzívou. Nové skúšobné stránky test-vsuvka (t03),
test-zvyraznenie-nadpis-vsuvka (t26) a test-nadpis-medium (t34; zápis podľa vstupov Grafiky). styl-pred.css = styl.css pred 1.45.
20. 12. (Grafika 1.46, skript 1.34 – stráž lomky; CSS a modul bez zmeny): test = web so skriptom 1.34, bez skúšobnej stránky
/skuska-lomky/. Celá sada beží ako regresia (styl-pred.css = styl.css 1.45, CSS sa nemení). Nová skúška ../balik-146:
skript 1.33 a 1.34 na tom istom webe, stránky s lomkou (ÚVstup, Jestvoje, Skromunosnosť, Svedectvo, Duchovné školy,
obsah, druhy aforizmy, básne, úvahy) – poloha lomiek po prvej animácii a po „prehrať znova“, chyby v konzole, snímky
a tlač (Chromium, Firefox, WebKit, Safari na Macu, iPhone a iPad v simulátore).
20. 12. (Grafika 1.47, skript 1.35 – stráž lomky s návratom na zmeranú hodnotu): test = web so skriptom 1.35 ešte pred
nasadením. Skúška ../balik-146 porovnáva skripty 1.33, 1.34 a 1.35 (súbory wasgensteig-vsuvka-<verzia>.js): 1.33 má
v Safari na Macu a v simulátore chybu ešte ukázať (kontrola skúšky), 1.34 a 1.35 sa po „prehrať znova“ musia zhodovať
so stránkou bez animácie, stránky bez animácie sa porovnajú aj medzi verziami, tlač 1.35 sa musí zhodovať s 1.33.
Navyše iPhone, ÚVstup 6× za sebou (vysledky/balik-146/opakovanie).
