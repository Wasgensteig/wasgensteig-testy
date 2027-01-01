Balík Grafiky 2.0 (1. 1. 2027): písmo Orol 21 1.001 namiesto EB Garamond – text Regular, opravy Italic, názov Medium,
opravy v názve Medium Italic; Wasgensteig Diakritika 2.0 a Logo 2.0 z Orla 21; ikony MH a Ty z Orla 21. Web: 18,6 px
s riadkovaním 1,6667 (31 px), od 48 em 22 px; druh kapitálkami Orla 21 (small-caps, 0,932 em); vyvážený zlom verša
(text-wrap: balance) a článok so zalomeným veršom v strede (blokZlom v animacia.js).
2.0.1 (Grafika 1. 1. 2027, odpoveď na hlásenie): tlač na list od 48 em písmom 1,279 rem (20,46 px, riadky 34,1 px ako v 1.47),
medzera pod druhom pri tlači o 0,5 rem menšia, blok-zlom len na obrazovke (verš z telefónu sa na papieri nezalomí).
Chromium v CI ako plný prehliadač (channel „chromium“; chrome-headless-shell zaokrúhľuje šírky písmen na celé px – --b
v č. 32 vychádzal 0,579 / 0,663). Vsuvka „ob“ v č. 32 a náhrada „?“ v jej riadku: do 0,05 em je zhoda (Firefox pri 390 px
na hranici dvoch hodnôt; Grafika 2.0.1).

Písmo: Orol 21, Diakritika 2.0 a Logo 2.0 majú všetky práva vyhradené (Michael Hock). Do tohto verejného repozitára
nepatria (Michael 1. 1. 2027): pisma.sh ich pri každom behu stiahne z michaelhock.net (najprv dočasný /skuska-pisma/, po
nasadení /assets/fonts/ a /assets/css/), overí odtlačky (pisma.sha256) a dá do test/. .gitignore ich nepustí do
repozitára a PDF z tlače (obsahujú časti písma) sa neukladajú – tlač sa vyhodnotí a PDF sa zmaže.

test/   = web 2.0 pred nasadením (vetva grafika-2.0), bez písma 2.0, bez /skuska-pisma/, api/ a právnych stránok;
          skúšobné stránky test-* zo starej kópie (kopia.py: rovnaké HTML, nové ?v= a načítanie písma vopred).
starý   = ../podoba-textu/test (web 1.47, EB Garamond).
merania.js   meranie v stránke (písmo, druh, zlomy názvov a veršov, článok a stĺpec, --b vsuviek, vsuvka medzi slovami,
             stred textu, logo); ?anim aj s animáciou opráv, ?skry=v / ?skry=l len názov so vsuvkami / s lomkami.
spolocne20.py vyhodnotenie: konzola bez chýb, Orol 21 a logo načítané, druh small-caps 0,932 em; na počítači (22 px,
             okno aspoň 48 em; aj iPad na výšku) rovnaké zlomy názvov a veršov ako dnes (skúšobné stránky len ODCHÝLKA),
             na telefóne len informácia; zalomený verš v strede stĺpca (do 1 px) a pomer dĺžky riadkov; --b ako modul
             príspevkov 2.0 (MODUL_B, Chromium, vstupy balíka t03, t26, t16 = č. 32, t34, 19) do 0,005 em; „sa“ medzi
             slovami −0,133 em z každej strany; stred samotného textu ako podoba-textu/vzor.py; logo: kapitálky (vrch
             a základná línia každého riadku) do 1 px ako dnes; ÚVstup: žiadny bod „V“ na lomke; tlač: listov nie viac
             ako dnes (menej sa len vypíše) a text najviac o 24 pt nižšie ako dnes; tlač z telefónu (TLAC_ZLOM):
             1. verš Jestvoje a Sprostorekosti v PDF v jednom riadku.
pw20.py      Playwright: chromium, firefox, webkit (aj iPhone 15); okná 390 × 844 a 1366 × 1024; tlač Chromium (okraj 0
             a 0,4 palca) a Firefox, v oboch aj tlač z okna 390 px.
safari20.py  Safari na Macu (safari20.swift, WKWebView) a tlač (../tlac-safari.swift).
ios20.py     iPhone a iPad v simulátore (skutočné Safari, jedna karta, ?riadene); tlač z iPhonu v aplikácii WKWebView
             (../balik-132/ios, UIPrintPageRenderer, A4).
Lomka so skriptom 2.0: ../balik-146 s LOMKA_VERZIE=2.0a,2.0 (dve kópie skriptu 2.0; 1.33 s Orlom 21 porovnať nedá).
Výsledky: ../vysledky/balik-20 (chromium.txt, firefox.txt, webkit.txt, safari-mac.txt, ios.txt, lomka/).

Výsledky 1. 1. 2027 (beh 53083076906; Chromium 161 a Firefox 162 na Linuxe, WebKit 27.2, Safari na Macu macOS 26.7.3,
iPhone 17 Pro a iPad Pro 13 v iOS 26.5):
- písmo Orol 21, Diakritika a Logo 2.0 načítané všade, druh small-caps 0,932 em; konzola bez nových chýb (ResizeObserver
  na skúšobnej test-stlpce vo WebKite/Safari je aj v 1.47);
- na počítači (22 px, aj iPad) všetky názvy a verše zalomené ako dnes; Firefox: č. 58 Zabehnutý systém, verš 9 bol v 1.47
  zalomený, teraz nie (oprava blokZlom vo webe: článok užší ako stĺpec sa pri zalomenom verši rozšíri, nezúži – Firefox
  ráta fit-content bez presahu zvýraznenia na konci verša); skúšobná test-sadzba-v-priestore: verš 18 v poli 18,684 em
  zalomený (Orol 21 je širší);
- Jestvoje a Sprostorekosť pri 390 px: prvý verš zalomený vyvážene (pomer riadkov 0,81 a 0,94), článok v strede (do 0,01 px);
- --b ako modul 2.0 do 0,001 em vo WebKite, Safari, iPhone a iPade; v Chromiu 161 a Firefoxe č. 32 Skromunosnosť,
  „Ne[vsuvka: ob]stojím“ a náhrada „?“ v tom istom riadku 0,579 em (390 px; Chromium aj pri 1366 px 0,663) – modul 0,619;
- „sa“ / „aj“ / „mu“ medzi slovami −0,133 em z každej strany; ÚVstup: „V“ 2 – 4 px od lomky (1.47: 1 – 3 px);
- logo: kapitálky do 1 px ako v 1.47, o 7,5 – 8 % užšie (Chromium na Linuxe pri 390 px 2 px – meranie pri farebnom
  vyhladzovaní písma, na snímke je logo v poriadku);
- lomka so skriptom 2.0 (../balik-146, 2.0a/2.0): po „prehrať znova“ ako bez animácie všade (iPad: rozdiel len v paneli
  Safari – iná adresa), iPhone ÚVstup 6× bez chyby;
- tlač (78 textov oproti 1.47): Chromium Okienko 1 → 2 listy (posledný riadok a pätička) a Kúsok hliny 3 → 4 (pätička),
  Safari na Macu Mier a láska 1 → 2 (aj skúšobná test-schody), Firefox Meditácia a Slobodná 2 → 1; ostatné rovnako.

Výsledky 2.0.1 (beh 53117350219, 1. 1. 2027; plný Chromium 161, Firefox 162, WebKit 27.2, Safari na Macu, iPhone 17 Pro
a iPad Pro 13 v iOS 26.5): chýb 0.
- --b ako modul 2.0 v plnom Chromiu do 0,002 em (aj č. 32); Firefox pri 390 px č. 32 „ob“ a „?“ −0,04 em (výnimka do 0,05);
- tlač 78 textov: nikde viac listov ako v 1.47 (Chromium s okrajom 0 aj 0,4 palca, Firefox, Safari na Macu); Meditácia
  a Slobodná o list menej (Chromium s okrajom 0, Firefox); Mier a láska a test-schody v Safari na Macu 1 list ako v 1.47;
- tlač z telefónu: Chromium z okna 390 px (okraj 0 aj 0,4 palca) a iPhone 17 Pro v simulátore (WKWebView) – 1. verš
  Jestvoje a Sprostorekosti v jednom riadku, 1 list, hoci bol na obrazovke článok zúžený (blok-zlom); kontrola chybu
  odhalí (so styl.css 2.0 verš zalomený). Firefox: v okne 390 px sa verš nezalomil, jeho tlač z telefónu nič neoverí;
- lomka so skriptom 2.0 všade ako bez animácie (iPhone ÚVstup 6×).
Web 2.0.1 nasadený 1. 1. 2027 (wasgensteig-web b8a0a1c); /skuska-pisma/ zo servera zmazaný, pisma.sh berie písmo z /assets/.
