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
