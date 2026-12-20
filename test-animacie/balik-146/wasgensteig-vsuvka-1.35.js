/*!
 * Wasgensteig – vsuvka: výška nad písmenami (variant B) a značky vo vsuvke (D), lomka, oblúčiky, náhrada, krúžok v texte, prečiarknuté znamienko, sadzba v priestore, zvýraznenie, výška čiary, znak oddelene, znak spolu, logo tvorby, verzia 1.35, 20. 12. 2026
 * Pravidlá sú v dokumente „Wasgensteig – identita“, bod Vsuvka. Pri rozpore platí dokument.
 * Rovnaké pravidlo a rovnakú tabuľku používa modul príspevkov wasgensteig-ig.js (od verzie 1.12).
 * 1.35: stráž lomky vždy skončí na zmeranej hodnote (hlásenie Webu k 1.46, 20. 12. 2026): --lomka-x sa posunie
 *      o 0,0001 em, rozloženie sa prepočíta (getBoundingClientRect) a hodnota sa hneď vráti na zmeranú. Lomka tak stojí
 *      presne ako v 1.33 aj pri tlači (pri 1.34 ostala po tlačovom prepočte niekedy na +0,0001 em a v Skromunosnosti sa pri
 *      zaokrúhlení na celý px posunula o 0,2 – 0,25 mm). To isté robí každé meranie lomky (lomky() v uprav()), takže každé
 *      uprav() – načítanie, písmo, zmena veľkosti okna, tlač – lomku v Safari umiestni znova, aj keď sa jej poloha nezmenila.
 *      Opravené aj číslo verzie v hlavičke a vo WasgensteigVsuvka.verzia (v 1.34 ostalo 1.33).
 * 1.34: stráž lomky (hlásenie Michaela Hocka 19. 12. 2026, iPad Pro 12,9″, iPadOS 27.2.1, Safari aj Chrome): keď sa v bloku
 *      s lomkou zmení iný prvok (animácia vsuvky – výplň, okraj, maska –, trieda lomky), Safari na iPade nechal ::after lomky
 *      na starom mieste, o --posun vsuvky vľavo (na šírku, text 10 ÚVstup). Meranie bolo správne. Skript preto sleduje blok
 *      s lomkou (MutationObserver, atribúty class a style v celom bloku; zmeny štýlu samotnej lomky nie) a pri každej zmene
 *      prepne --lomka-x o 0,0001 em tam a späť. Safari lomku umiestni znova, ešte pred vykreslením snímku. Poloha sa nemení
 *      (0,0001 em), v pokoji sa nedeje nič. Overené na iPade na skúšobnej stránke webu (variant G, 20. 12. 2026).
 * 1.33: názov v reze Medium (Michael Hock 19. 12. 2026, variant B4; modul príspevkov 1.43): rez prvku sa určí
 *      z font-style aj font-weight – hrúbka 500 je Medium (R, kurzíva I), inak Regular (r) a Italic (i) ako doteraz.
 *      Tabuľky TAB, PROFILY, ZNAMIENKA, ZNAMIENKA_LOMKA a ZNAMIENKA_VYSSIE majú rezy R a I (rovnaké ako v module 1.43).
 *      Opravy sú od CSS 1.40 kurzívou; skript meria podľa vypočítaného rezu ako doteraz.
 * 1.32: schod ako tabulátor (ako modul príspevkov 1.42, Michael Hock 12. 12. 2026): .vers.schod s data-schod="2" … "9"
 *      (bez atribútu = 1) začne úroveň × 2 em (SADZBA.schod) od ľavého okraja textu, nezávisle od verša nad ním, aj prvý
 *      verš strofy (--schod = úroveň × 2 em). Do 1.31 pod koncom verša nad ním.
 * 1.31: úroveň schodu (ako modul príspevkov 1.41, Michael Hock 11. 12. 2026): .vers.schod s data-schod="2" … "9"
 *      (bez atribútu = 1) začne pod koncom najbližšieho .vers nad ním v tej istej strofe, ktorý má nižšiu úroveň (verš bez
 *      schodu má 0), o 0,2 em ďalej; dva schody s rovnakou úrovňou za sebou začnú na rovnakom mieste. Úroveň je najviac
 *      o 1 vyššia ako pri verši nad ním (vyššia sa zníži). Jeden schod pod veršom bez schodu bez zmeny.
 * 1.30: na prečiarknutých prvkoch zapíše aj zmeranú základnú líniu od vrchu písma (--zakladna-linia, em), z ktorej CSS 1.39
 *      počíta škrt loga tvorby (.logo-tvorby: stred 0,2265 em nad líniou, hrúbka 0,075 em). Ostatné škrty bez zmeny.
 * 1.29: maska znaku „píše sa spolu“ (--sp-tvar) v tisícinách em a so šírkou a výškou: Safari na Macu, iPhone a iPad
 *      kreslili namiesto oblúčika obdĺžnik, lebo masku s viewBoxom v em bez width a height vykreslili ako obrázok
 *      menší ako pixel (hlásenie webu 5. 12. 2026). Poloha a rozmery sa nemenia.
 * 1.28: meranie výšky písma (1.26) bez zmien stránky: meracie písmeno je v jednom skrytom prvku s vlastným tieňovým stromom
 *      (shadow DOM, atribút data-wasgensteig-merac), ktorý sa do body vloží raz pri prvom meraní a ostane. Do 1.27 sa pri
 *      každom meraní pridal a odobral prvok v body; stránka, ktorá pri zmene DOM (MutationObserver) volá uprav(), to potom
 *      robila každú snímku (hlásenie Veršovej dielne 5. 12. 2026). Výsledky merania sa nemenia.
 * 1.27: znak „píše sa spolu“ (.spolu, CSS 1.37, modul 1.36; Michael Hock 5. 12. 2026, variant A): uprav() nájde posledné
 *      písmeno pred prvkom a prvé za ním (medzery sa preskočia, mimo vsuvky, v tom istom riadku) a nastaví --sp-x (začiatok
 *      oblúčika od prvku = stred obrysu písmena pred ním), --sp-w (dĺžka po stred obrysu písmena za ním), --sp-y (konce pod
 *      základnou líniou: 0,13 em, pod podčiarknutím nižšie) a --sp-tvar (maska SVG s tvarom oblúčika); oblúčik kreslí CSS.
 *      Bez suseda v tom istom riadku --sp-w 0 (oblúčik sa nekreslí). spoluInfo(prvok) vráti polohu pre animáciu.
 * 1.26: (1) výška čiary prečiarknutia meraním (CSS 1.36, Michael Hock 5. 12. 2026, variant B): uprav() zmeria pre každé
 *      písmo (rez, váha, veľkosť, rodina), kde prehliadač kreslí základnú líniu pod horným okrajom písma (WebKit v iOS
 *      a iPadOS zaokrúhľuje výšku nahor na celé px, Chromium na najbližšie, Safari na Macu nie), a zapíše na každý
 *      prečiarknutý prvok (.preciarknute, s, del, .preciarknute-znamienko, mimo vsuvky) a na .oddelene premennú
 *      --vyska-ciary = (zmeraná výška nad líniou − 0,24 em), takže vrch čiary leží 0,24 em nad základnou líniou
 *      (stred 0,215 em) pri každej veľkosti. Tou istou výškou počítajú základnú líniu znamienkoInfo a lomka.
 *      Meria sa v skrytom prvku mimo textu (text sa nemení). WasgensteigVsuvka.vyskaNadLiniou(prvok) vráti výšku v px.
 *      (2) znak „píše sa oddelene“ (.oddelene, variant A, modul 1.35): skript nastaví --oddelenie-x (posun stredu čiary
 *      od hranice písmen do stredu medzery medzi ich obrysmi, v em; tabuľka TAB ako v module), čiara je prekážkou pre
 *      výšku vsuvky nad ňou (0,95 em nad základnou líniou); oddelenieInfo(prvok) vráti polohu čiary pre animáciu.
 * 1.25: zvýraznenie (CSS 1.32): dva podklady, medzi ktorými je len vsuvka (nezaberá miesto), sú tiež hneď vedľa seba
 *      (editor, ktorý stavia HTML po úsekoch: <mark>sm</mark><ins class="vsuvka">ú</ins><mark>tku</mark>).
 *      Zvýraznenie vo vsuvke a v texte náhrady: presah podkladu sa nepočíta do šírky vsuvky (poloha, odstup od
 *      susednej vsuvky a okraj textu ako bez zvýraznenia).
 * 1.24: zvýraznenie (CSS 1.31): dva podklady hneď vedľa seba (<mark> alebo .zvyraznene bez textu medzi nimi) dostanú
 *      triedy zvyraznene-pred a zvyraznene-za, aby mali hranicu medzi písmenami a jeden nepresahoval cez druhý.
 * 1.23: rezerva 0,2 % šírky textu už pri prvom výpočte (hlásenie webu 30. 11. 2026: WebKit pri presnej zhode potreby
 *      a poľa verš zalomí – Safari na Macu pri 310 a 320 px; potreba vychádzala presne rovná poľu, takže kontrola 1.22
 *      sa nespustila). Skrátený odstup aj mierka počítajú s užšou šírkou W × (1 − rezerva); kontrola pri konečnom
 *      písme dolaďuje, ak zostane menej ako polovica rezervy. SADZBA.uzke.rezerva. Pri šírke textu aspoň 18,684 em
 *      sa nič nemení.
 * 1.22: kontrola pri konečnom písme (hlásenie webu 29. 11. 2026: Safari na Macu pri 320 px zalomil verš pred okrajom,
 *      hoci mierka mala stačiť – WebKit pri menšom písme meria inak). Po zmenšení sa text zmeria znova; ak sa nezmestí,
 *      skráti sa odstup (najmenej 0,5 em) a mierka sa doladí, najviac dvakrát, s rezervou 0,2 %. Hranice sa nemenia
 *      (pri texte s okrajom najmenej 0,85, nikdy menej ako zmenšenie celého poľa). sadzbaInfo vráti aj doladenie.
 * 1.21: sadzba v priestore na užšej obrazovke (Michael Hock 29. 11. 2026, podnet webu): keď je text článku užší ako
 *      pole (18,684 em), pole je široké ako text a okraj stojí pri jeho pravom okraji. Ak sa verše s okrajom alebo so
 *      stĺpcami nezmestia, najprv sa skráti odstup okraja (z 1 em najviac na 0,5 em), potom skript zapíše na <article>
 *      --sadzba-mierka (zmenšenie písma len o toľko, koľko chýba; pri texte s okrajom najmenej 0,85, potom sa verš
 *      zalomí pred okrajom; text len so stĺpcami bez dolnej hranice, najviac však na šírku poľa). Medzera stĺpca sa
 *      neskracuje. Potrebnú šírku určujú len verše s okrajom a so stĺpcami (merané nezalomené). Písmo zmenší CSS webu
 *      alebo editora (font-size: calc(var(--sadzba-mierka, 1) * 1em)); bez neho sa verše s okrajom zalomia.
 *      sadzbaInfo(článok) vráti výsledok. Pri šírke textu aspoň 18,684 em sa nič nemení.
 * 1.20: sadzba v priestore (ako modul príspevkov 1.27, CSS 1.29): verše strofy sú prvky .vers (blok); odsadenie
 *      --odsadenie (počet medzier, 0,2 em každá) kreslí CSS; skript nastaví .vers.schod (--schod: začiatok pod koncom
 *      predchádzajúceho .vers o 0,2 em ďalej), .stlpec (--stlpec: šírka, n-tá značka v celom článku na jednom mieste,
 *      0,5 em za najdlhším textom pred ňou) a .okraj (súbežný stĺpec 70 %, pravý okraj 18,684 em od začiatku verša =
 *      710 px pri 38 px, stĺpec zarovnaný podľa najširšieho okraja v článku; verš s okrajom sa zalomí 1 em pred ním:
 *      --vers-max, --okraj-l, --okraj-r). Blok pre výšku vsuvky ostáva strofa (prvok .vers sa preskočí).
 * 1.19: lomka len pri ľ, Ľ a ď (znamienko vedľa písmena), ĺ a Ĺ opäť vodorovne; pri ľ a ď pred vysokým písmenom
 *      (k, h, l …) vyššia lomka, tabuľka ZNAMIENKA_VYSSIE (ako modul 1.26). CSS 1.28.
 * 1.18: pri ľ, ĺ, Ľ, Ĺ a ď opačná lomka zľava zhora doprava dole (ako modul 1.25); --pz-x je odteraz stred čiary
 *      (od začiatku prvku), --pz-w dĺžka, --pz-y stred nad základnou líniou, --pz-u uhol (0deg = vodorovná čiara);
 *      znamienkoInfo vracia tvar ('ciara', 'lomka') a konce stredovej čiary x0, y0, x1, y1. CSS 1.27.
 * 1.17: prečiarknuté znamienko (.preciarknute-znamienko, jedno písmeno v prvku): skript nastaví --pz-x, --pz-w (začiatok
 *      a dĺžka čiary od začiatku prvku) a --pz-y (stred čiary nad základnou líniou), všetko v em prvku, podľa tabuľky
 *      ZNAMIENKA a susedných znakov – rovnako ako modul príspevkov 1.24; čiaru kreslí CSS 1.26 (::after). Čiara je aj
 *      prekážkou pre výšku vsuvky nad ňou. znamienkoInfo(prvok) vráti polohu čiary pre animáciu.
 * 1.16: oblúčiky pri tlači a pri uprav() (návrh webu z 22. 11. 2026): (1) ak sa rozloženie oblúčikov prvku nezmenilo,
 *      uprav() nechá pripravené obrázky aj obrázok práve nastavený animáciou; prvok si pamätá posledné tri rozloženia,
 *      takže po návrate z tlače na obrazovku sú pripravené obrázky znova k dispozícii; (2) skript nastaví aj
 *      --obluciky-cele (obrázok všetkých oblúčikov bez stavu animácie) a hneď ho načíta; CSS 1.25 ho použije pri tlači,
 *      takže sa vždy tlačia celé oblúčiky, aj keď animácia práve beží alebo sa zastavila uprostred. Bez CSS 1.25 sa
 *      tlačí obrázok podľa stavu ako v 1.15. Na obrazovke sa nič nemení.
 * 1.15: (1) krúžok v texte (.zakruzkovane mimo vsuvky) má stred v strede písmen slova: skript nastaví --kr-stred
 *      (em nad základnou líniou) podľa najvyššieho a najnižšieho písmena; kreslí ho CSS 1.24. kruzokInfo(prvok) vráti
 *      polosi stredovej čiary, hrúbku a dĺžku dráhy krúžku (v texte aj vo vsuvke) pre animáciu.
 *      (2) oblúčiky, nálezy webu z 22. 11. 2026: polohy sa ukladajú voči prvku, takže oblucikyOdkry a oblucikyInfo
 *      platia aj po posune stránky; pri podiele 0 je oblúčik skrytý celý aj so zaobleným začiatkom a rozpracovaný
 *      oblúčik má vlastnú masku (hotové oblúčiky sa pri ďalšom nemenia); nový obrázok sa nastaví až po načítaní
 *      (predošlý dovtedy ostáva, vo WebKite nič neblikne), oblucikyOdkry vracia Promise a oblucikyPriprav(prvok, stavy)
 *      pripraví obrázky vopred. Bez volania sa kreslí rovnako ako v 1.14.
 * 1.14: odkrývanie oblúčikov pre animáciu opráv: WasgensteigVsuvka.oblucikyOdkry(prvok, stav) a oblucikyInfo(prvok).
 *      stav {oblucik: i, podiel: p} = oblúčiky pred i celé, oblúčik i odkrytý zľava do podielu p (mäkká hrana 0,25 em),
 *      ďalšie skryté; {hrana: X} = viditeľné len vľavo od zvislej hrany X (px stránky, spätné zmazanie); null = celé.
 *      Bez volania sa kreslí rovnako ako vo verzii 1.13. CSS ostáva 1.23.
 * 1.13: tlač: (1) poloha a šírka znaku pod lomkou (--lomka-x, --lomka-s) sú v em namiesto px, takže lomka sedí aj pri
 *      tlači s inou veľkosťou písma (iPad: obrazovka 27,5 px, tlač 20 px – lomka bola o 37 % širšia a posunutá);
 *      (2) pri prepnutí na tlač (matchMedia('print'), beforeprint) a späť sa všetko prepočíta, aby vsuvky, lomky
 *      a oblúčiky zodpovedali rozloženiu pri tlači, kde ho prehliadač v tej chvíli hlási (iPad). Safari na Macu
 *      a v simulátore iOS hlási aj pri tlači rozloženie obrazovky, tam ostane rozloženie z obrazovky. CSS 1.23.
 * 1.12: lomka pri prečiarknutí rozdelenom na viac prvkov: prvky .preciarknute, s, del s rovnakým atribútom data-skrt
 *      v tom istom bloku sú jedno prečiarknutie (ako vlastnosť skrt v module); lomka len vtedy, keď majú spolu jediný
 *      viditeľný znak. Bez data-skrt sa nič nemení (každý prvok je samostatné prečiarknutie). Patrí k CSS 1.14.
 * 1.11: medzera 0,05 em k písmenám pod textom aj vodorovne (presah 0,05 em namiesto 0,02 em), takže aj šikmá vzdialenosť
 *      obrysov je aspoň 0,05 em. Ako modul príspevkov 1.19. CSS ostáva 1.11.
 * 1.10: posun nabok aj od písmen pod textom: keď by pri hornej hranici 0,79 em spodok textu nad riadkom (dolný ťah
 *      p, j, y, lomka) ostal bližšie ako 0,05 em k písmenu pod ním (bodka nad i, mäkčeň, horný ťah, lomka), posunie sa
 *      rovnako ako od dolných ťahov riadku nad ním; nová poloha musí vyhovieť obom. Spodky po pásoch obrysu (PROFILY d),
 *      vrchy písmen pod textom po pásoch (PROFILY h), lomka ako pás stúpajúci doprava (okrem lomky vlastného škrtu
 *      náhrady). Ako modul príspevkov 1.18. CSS ostáva 1.11.
 * 1.9: značky vo vsuvke (podčiarknutie, krúžok, oblúčiky), ktoré sa nezmestia pod riadok nad ňou: najprv posun nabok
 *      (rovnaké pravidlá ako posun od dolných ťahov), až keď nepomôže, značka sa skryje. Ako modul príspevkov 1.17.
 * 1.8: vsuvka a náhrada 0,85 em (--k v CSS), výška 0,48 – 0,79 em; posun od dolných ťahov: text nad riadkom, ktorý by
 *      sa k dolnému ťahu riadku nad ním (p, j, y, g, q, čiarka …) priblížil na menej ako 0,05 em, sa posunie vodorovne
 *      (--posun) na tú stranu, kde stačí menší posun (pri rovnosti doprava), po krokoch 0,005 em; náhrada ostane stredom
 *      nad škrtom, vsuvka nad stríškou, od susedov aspoň 0,15 em, z bloku nevytŕča. Písmená sa porovnávajú po pásoch
 *      obrysu (tabuľka PROFILY, rovnaká ako v module príspevkov 1.16). Riadkovanie sa nemení; ak posun nestačí,
 *      v konzole sa vypíše upozornenie. Patrí k CSS 1.11.
 * 1.7: náhrada (<span class="nahrada"><del>pôvodné</del><ins class="vsuvka">nové</ins></span>): nový text je vsuvka bez
 *      stríšky, na strede škrtu (lomka: na strede znaku), vo výške vsuvky; od susednej vsuvky alebo náhrady aspoň 0,15 em
 *      (posúva sa náhrada), nad lomkou aspoň 0,05 em; v riadku s náhradou je všetok text nad riadkom na jednej línii.
 *      Pôvodný text je všetko v .nahrada pred novým textom (na webe <del>, v aplikácii aj prvky prečiarknutia).
 *      Patrí k CSS 1.10.
 * 1.6: oblúčiky pod slabikami (<span class="slabiky">) a ručné oblúčiky (<span class="obluciky"> s hranicami
 *      <span class="hranica-oblucika"></span>); kreslia sa ako pozadie prvku, pri prekryve s inou značkou ustúpia.
 *      Patrí k CSS 1.8.
 * 1.5: presné polohy písmen aj v Safari: WebKit vracia obdĺžnik jedného znaku zaokrúhlený navonok na celé px,
 *      takže výška vsuvky sa v Safari líšila až o 0,07 em. Poloha písmena sa teraz počíta od presného okraja
 *      textového uzla na riadku a šírkou textu zmeranou písmom prvku (canvas, ako modul príspevkov); obdĺžnik znaku
 *      slúži len na zaradenie do riadku a na kontrolu. Rovnako sa počíta poloha lomky.
 * 1.4: výška bez skokov: písmená sa vodorovne merajú podľa obrysu (tabuľka má aj ľavý a pravý okraj písmena),
 *      nie podľa rámika, a písmeno vedľa vsuvky sa počíta podľa vzdialenosti (šikmá hranica). Výška sa mení plynulo,
 *      takže nepatrne iné meranie (Chromium a Safari, zlomky pixela) ju nezmení skokom. Patrí k CSS 1.7.
 * 1.3: lomka pri prečiarknutí jedného znaku (v celom texte, aj vo vsuvke a v nadpise): prvku .preciarknute,
 *      s alebo del s jediným viditeľným znakom pridá triedu „lomka“ a nastaví jej tvar podľa znaku
 *      (--lomka-x, --lomka-s, --lomka-y, --lomka-v); okrúhle znaky (o, ó, ô, ö, O, Ó, Ô, Ö, 0) ostanú s vodorovnou čiarou.
 *      Bez skriptu ostane vodorovná čiara.
 * 1.2: vsuvka nevytŕča z textu – ak by presahovala okraj bloku (začiatok alebo koniec riadku), posunie sa
 *      dovnútra tak, aby lícovala s okrajom textu (--posun); stríška ostáva na mieste vsuvky.
 * 1.1: podčiarknutie a krúžok vo vsuvke (D) – vsuvka vystúpi, aby bola značka 0,07 em nad písmenami pod ňou;
 *      ak by sa vsuvka alebo krúžok priblížili k riadku nad ňou na menej ako 0,05 em, značka sa skryje
 *      (najprv krúžok, potom podčiarknutie; trieda „bez-znacky“) a v konzole sa vypíše upozornenie.
 *      Krúžku vo vsuvke skript nastaví tvar podľa písmen (--kr-a, --kr-b, --kr-y).
 *
 * Použitie (web aj aplikácia):
 *   do hlavičky stránky pripoj štýl wasgensteig-vsuvka.css a za ním tento skript (s atribútom defer).
 * Skript po načítaní písma nastaví každej <ins class="vsuvka"> výšku (--b) a prepočíta ju pri zmene šírky okna.
 * Keď sa text mení bez načítania stránky (editor, náhľad), zavolaj po zmene WasgensteigVsuvka.uprav(prvok).
 * Bez skriptu stojí vsuvka 0,79 em nad riadkom (bezpečná výška aj nad vysokými písmenami).
 *
 * Pravidlo (hodnoty v em textu): vsuvka sa postaví 0,07 em nad najvyššie písmeno riadku pod ňou; ak má písmeno
 * vsuvky dolný ťah (j, p, y …), o jeho hĺbku vyššie. Písmená sa merajú podľa obrysu. Písmeno, ktorého obrys sa
 * s obrysom písmena vsuvky vodorovne prekrýva alebo je bližšie ako 0,02 em, sa počíta celou výškou; písmeno ďalej
 * vedľa vsuvky nižšie o 0,03 em za každú 0,01 em vzdialenosti (šikmá hranica). Výsledok je najmenej 0,48 em
 * a najviac 0,79 em nad základnou líniou (do 1.7 0,74 em).
 * Výšky a hĺbky písmen sú z písma EB Garamond (Regular a Italic); neznámy znak sa berie ako vysoký.
 */
(function (global) {
  'use strict';
  // sklon: písmeno vedľa vsuvky sa počíta nižšie o sklon × vzdialenosť za okrajom (0,03 em za každú 0,01 em)
  var V = { velkost: 0.85, min: 0.48, max: 0.79, medzera: 0.07, okraj: 0.02, sklon: 3, neznamaVyska: 0.75, neznamaHlbka: 0.30 };
  // posun od dolných ťahov (1.8) a od písmen pod textom (1.10) – rovnaké ako SABLONA.posun v module príspevkov: krok v em textu
  var P = { krok: 0.005 };
  // značky vo vsuvke (em vsuvky, čiary v em textu) – rovnaké ako SABLONA.vsuvka.znacky v module príspevkov
  var Z = { podciarknutie: { odLinie: 0.15, hrubka: 0.05 }, kruzok: { hrubka: 0.075, bok: 0.25, okraj: 0.06 }, medzeraHore: 0.05 };
  // písmo EB Garamond: výška nad a pod základnou líniou (em) – rámik písma v riadku
  var NAD = 1.007, POD = 0.298;
  // náhrada – rovnaké ako SABLONA.nahrada v module príspevkov: od susednej vsuvky alebo náhrady aspoň 0,15 em,
  // od lomky pod ňou aspoň 0,05 em (em textu)
  var N = { odstup: 0.15, odSkrtu: 0.05 };
  // prečiarknuté znamienko (1.17) – rovnaké ako SABLONA.znamienko v module príspevkov 1.24 (em písma):
  // čiara 0,05 em cez stred rámika znamienka, o 0,07 em dlhšia na každú stranu, od písmena a susedných znakov
  // aspoň 0,04 em, nikdy kratšia ako znamienko; tabuľka ZNAMIENKA = [mx0, mx1, x0, x1, y] v tisícinách em
  var ZN = { hrubka: 0.05, presah: 0.07, odstup: 0.04, medzeraZvisle: 0.02, odstupVyssie: 0.02 };
  var ZNAMIENKA = {"r":{"č":[129,345,59,415,552],"ň":[163,379,93,449,552],"š":[68,284,-2,354,552],"ť":[222,285,152,355,550],"ž":[93,309,23,379,552],"á":[169,326,99,396,553],"é":[190,347,120,417,553],"í":[92,249,22,319,553],"ó":[222,379,152,449,553],"ú":[220,377,150,447,553],"ý":[210,367,140,437,553],"ŕ":[159,316,89,386,553],"ô":[146,362,76,432,552],"ä":[63,340,-7,410,558],"Č":[256,547,186,617,762],"Ď":[219,510,149,580,762],"Ň":[261,552,191,622,762],"Š":[124,415,54,485,762],"Ť":[195,486,125,556,762],"Ž":[170,461,100,531,762],"Á":[324,491,254,561,762],"É":[259,426,189,496,762],"Í":[131,298,61,368,762],"Ó":[352,519,282,589,762],"Ú":[351,518,281,588,762],"Ý":[281,448,211,518,762],"Ŕ":[243,410,173,480,762],"Ô":[245,536,175,606,759],"Ä":[216,511,146,581,745],"ĺ":[20,240,-50,310,800],"Ĺ":[148,315,78,385,762]},"i":{"č":[201,396,131,466,560],"ň":[276,471,206,541,560],"š":[193,388,123,458,560],"ť":[283,391,213,461,560],"ž":[227,422,157,492,560],"á":[340,482,270,552,570],"é":[272,414,202,484,570],"í":[225,367,155,437,570],"ó":[283,425,213,495,570],"ú":[334,476,264,546,570],"ý":[244,386,174,456,570],"ŕ":[266,408,196,478,570],"ô":[199,394,129,464,544],"ä":[244,505,174,575,563],"Č":[378,669,308,739,760],"Ď":[365,656,295,726,760],"Ň":[424,715,354,785,760],"Š":[260,551,190,621,760],"Ť":[345,636,275,706,760],"Ž":[313,604,243,674,760],"Á":[561,728,491,798,774],"É":[389,556,319,626,774],"Í":[294,461,224,531,774],"Ó":[452,619,382,689,774],"Ú":[467,634,397,704,774],"Ý":[400,567,330,637,774],"Ŕ":[379,546,309,616,774],"Ô":[350,641,280,711,758],"Ä":[466,761,396,831,750],"ĺ":[212,432,142,502,806],"Ĺ":[316,483,246,553,774]},"R":{"č":[123,348,53,418,556],"ň":[167,392,97,462,556],"š":[72,297,2,367,556],"ť":[242,318,172,388,571],"ž":[101,326,31,396,556],"á":[175,338,105,408,554],"é":[193,356,123,426,554],"í":[99,262,29,332,554],"ó":[222,385,152,455,554],"ú":[229,392,159,462,554],"ý":[221,384,151,454,554],"ŕ":[181,344,111,414,554],"ô":[143,368,73,438,556],"ä":[59,358,-11,428,560],"Č":[251,554,181,624,766],"Ď":[218,521,148,591,766],"Ň":[261,564,191,634,766],"Š":[119,422,49,492,766],"Ť":[195,498,125,568,766],"Ž":[166,469,96,539,766],"Á":[321,508,251,578,763],"É":[252,439,182,509,763],"Í":[129,316,59,386,763],"Ó":[345,532,275,602,763],"Ú":[349,536,279,606,763],"Ý":[292,479,222,549,763],"Ŕ":[247,434,177,504,763],"Ô":[239,542,169,612,762],"Ä":[212,524,142,594,750],"ĺ":[32,258,-38,328,803],"Ĺ":[141,328,71,398,763]},"I":{"č":[204,415,134,485,566],"ň":[288,499,218,569,566],"š":[190,401,120,471,566],"ť":[327,455,257,525,576],"ž":[233,444,163,514,566],"á":[330,483,260,553,574],"é":[271,424,201,494,574],"í":[229,382,159,452,573],"ó":[290,443,220,513,574],"ú":[348,501,278,571,574],"ý":[256,409,186,479,574],"ŕ":[279,432,209,502,574],"ô":[204,415,134,485,556],"ä":[225,517,155,587,564],"Č":[390,694,320,764,764],"Ď":[357,661,287,731,764],"Ň":[421,725,351,795,764],"Š":[272,576,202,646,764],"Ť":[357,661,287,731,764],"Ž":[322,626,252,696,764],"Á":[573,755,503,825,773],"É":[377,559,307,629,773],"Í":[288,470,218,540,773],"Ó":[451,633,381,703,773],"Ú":[474,656,404,726,773],"Ý":[416,598,346,668,773],"Ŕ":[388,570,318,640,773],"Ô":[348,651,278,721,762],"Ä":[476,791,406,861,754],"ĺ":[221,442,151,512,805],"Ĺ":[309,491,239,561,773]}};
  // opačná lomka pri ľ, Ľ, ď (1.18 aj ĺ, Ĺ) – [mx0, mx1, my0, my1, ax, ay, bx, by] v tisícinách em (ako ZNAMIENKA_LOMKA v module 1.26)
  var ZNAMIENKA_LOMKA = {"r":{"ľ":[214,277,512,705,214,660,347,442],"Ľ":[407,470,476,669,397,641,540,406],"ď":[479,542,512,705,479,660,612,442]},"i":{"ľ":[340,448,519,704,340,682,518,449],"Ľ":[518,626,479,664,518,642,696,409],"ď":[561,669,519,704,561,682,739,449]},"R":{"ľ":[232,308,499,709,232,666,378,429],"Ľ":[406,482,461,671,403,633,552,391],"ď":[499,575,499,709,499,666,645,429]},"I":{"ľ":[347,475,499,707,347,686,545,429],"Ľ":[510,638,460,668,510,647,708,390],"ď":[583,711,499,707,583,686,781,429]}};
  // vyššia lomka (1.26, variant B, 26. 11. 2026) pri ľ a ď, keď lomke nadol prekáža vysoké písmeno za nimi
  // (k, h, l …): [ax, ay, bx, by, nie] – konce stredovej čiary v tisícinách em (o niečo strmšia, ide cez horný koniec
  // znamienka a presahuje nad písmená; dĺžka ako bežná lomka, dolný koniec 0,02 em za atramentom znamienka); od
  // vlastného písmena a od znaku za ním aspoň hrúbka/2 + 0,02 em (presný obrys); nie = znaky, s ktorými neobstojí
  var ZNAMIENKA_VYSSIE = {"r":{"ľ":[168,803,269,569,"bBDĎIÍJKNŇTŤUÚVWXYÝZŽÜ7“‘*%"],"ď":[433,803,534,569,"bBDĎIÍJKNŇTŤUÚVWXYÝZŽÜ7“‘*%"]},"i":{"ľ":[267,836,432,594,"DĎEÉJNŇSŠTŤUÚXYÝZŽÜ7?“‘*%&"],"ď":[476,829,654,596,"DĎEÉJNŇSŠTŤUÚXYÝZŽÜ7?“‘*%&"]},"R":{"ľ":[185,803,292,546,"äbBDĎIÍKNŇSŠTŤUÚVWXYÝZŽÜ7“‘*%"],"ď":[450,803,559,547,"äbjBDĎIÍKNŇSŠTŤUÚVWXYÝZŽÜ7“‘*%"]},"I":{"ľ":[271,853,456,586,"DĎEÉNŇSŠTŤUÚXYÝZŽÜ7?“‘*%&"],"ď":[494,843,692,586,"DĎEÉNŇSŠTŤUÚXYÝZŽÜ7?“‘'\"*%&"]}};
  // lomka pri jednom prečiarknutom znaku – rovnaké ako SABLONA.lomka v module príspevkov
  var L = { presah: 0.07, minVyska: 0.45, vynimky: 'oóôöOÓÔÖ0', nezname: [0.41, 0] };
  function tvarLomky(t) {
    t = t || L.nezname;
    var cy = (t[0] + t[1]) / 2;
    return { cy: cy, pol: Math.max(L.minVyska / 2, (t[0] - t[1]) / 2 + L.presah) };
  }
  // písmeno v em: [horný okraj, dolný okraj, ľavý a pravý okraj obrysu od začiatku písmena]; r = Regular, i = Italic
  var TAB = {"r":{"a":[0.414,-0.014,0.037,0.398],"á":[0.649,-0.014,0.037,0.398],"ä":[0.608,-0.014,0.037,0.398],"b":[0.705,-0.014,0.016,0.48],"c":[0.414,-0.015,0.035,0.372],"č":[0.648,-0.015,0.035,0.372],"d":[0.704,-0.019,0.035,0.504],"ď":[0.705,-0.019,0.035,0.542],"e":[0.414,-0.015,0.03,0.365],"é":[0.649,-0.015,0.03,0.365],"f":[0.706,-0.003,0.024,0.42],"g":[0.416,-0.29,0.011,0.441],"h":[0.705,-0.003,0.019,0.492],"i":[0.617,-0.003,0.024,0.226],"í":[0.649,-0.003,0.024,0.249],"j":[0.617,-0.287,-0.02,0.167],"k":[0.705,-0.003,0.019,0.479],"l":[0.705,-0.003,0.019,0.221],"ĺ":[0.86,-0.003,0.019,0.24],"ľ":[0.705,-0.003,0.019,0.277],"m":[0.43,-0.003,0.024,0.755],"n":[0.43,-0.003,0.024,0.505],"ň":[0.648,-0.003,0.024,0.505],"o":[0.414,-0.014,0.035,0.46],"ó":[0.649,-0.014,0.035,0.46],"ô":[0.648,-0.014,0.035,0.46],"p":[0.426,-0.285,0.019,0.484],"q":[0.421,-0.285,0.035,0.522],"r":[0.43,-0.003,0.029,0.329],"ŕ":[0.649,-0.003,0.029,0.329],"s":[0.414,-0.014,0.029,0.291],"š":[0.648,-0.014,0.029,0.291],"t":[0.475,-0.014,0.035,0.306],"ť":[0.646,-0.014,0.035,0.306],"u":[0.415,-0.019,0.029,0.517],"ú":[0.649,-0.019,0.029,0.517],"v":[0.405,-0.021,0.005,0.443],"w":[0.405,-0.023,0.005,0.69],"x":[0.405,-0.004,0.01,0.425],"y":[0.405,-0.285,0.005,0.443],"ý":[0.649,-0.285,0.005,0.443],"z":[0.416,-0.005,0.025,0.374],"ž":[0.648,-0.005,0.025,0.374],"ö":[0.608,-0.014,0.035,0.46],"ü":[0.608,-0.019,0.029,0.517],"ß":[0.706,-0.015,0.024,0.474],"A":[0.686,-0.005,-0.002,0.697],"Á":[0.838,-0.005,-0.002,0.697],"Ä":[0.795,-0.005,-0.002,0.697],"B":[0.657,-0.005,0.019,0.547],"C":[0.663,-0.015,0.046,0.655],"Č":[0.823,-0.015,0.046,0.655],"D":[0.659,-0.007,0.029,0.719],"Ď":[0.823,-0.007,0.029,0.719],"E":[0.653,-0.005,0.037,0.539],"É":[0.838,-0.005,0.037,0.539],"F":[0.66,-0.005,0.03,0.485],"G":[0.663,-0.014,0.045,0.693],"H":[0.653,-0.005,0.037,0.77],"I":[0.653,-0.005,0.019,0.322],"Í":[0.838,-0.005,0.019,0.322],"J":[0.653,-0.2,-0.069,0.3],"K":[0.655,-0.005,0.031,0.688],"L":[0.653,-0.005,0.027,0.575],"Ĺ":[0.838,-0.005,0.027,0.575],"Ľ":[0.669,-0.005,0.027,0.575],"M":[0.656,-0.011,0.019,0.865],"N":[0.658,-0.017,0.012,0.782],"Ň":[0.823,-0.017,0.012,0.782],"O":[0.664,-0.014,0.045,0.718],"Ó":[0.838,-0.014,0.045,0.718],"Ô":[0.823,-0.014,0.045,0.718],"P":[0.658,-0.005,0.024,0.527],"Q":[0.664,-0.248,0.045,0.879],"R":[0.657,-0.021,0.024,0.718],"Ŕ":[0.838,-0.021,0.024,0.718],"S":[0.664,-0.016,0.04,0.422],"Š":[0.823,-0.016,0.04,0.422],"T":[0.694,-0.005,0.027,0.668],"Ť":[0.823,-0.005,0.027,0.668],"U":[0.653,-0.014,0.024,0.728],"Ú":[0.838,-0.014,0.024,0.728],"V":[0.653,-0.012,0.0,0.678],"W":[0.653,-0.016,0.0,0.93],"X":[0.656,-0.005,-0.005,0.699],"Y":[0.653,-0.005,0.0,0.621],"Ý":[0.838,-0.005,0.0,0.621],"Z":[0.676,-0.005,0.028,0.588],"Ž":[0.823,-0.005,0.028,0.588],"Ö":[0.795,-0.014,0.045,0.718],"Ü":[0.795,-0.014,0.024,0.728],"0":[0.63,-0.014,0.045,0.455],"1":[0.637,-0.003,0.092,0.418],"2":[0.63,-0.003,0.032,0.471],"3":[0.63,-0.038,0.05,0.439],"4":[0.642,-0.003,0.019,0.482],"5":[0.627,-0.038,0.072,0.42],"6":[0.642,-0.016,0.047,0.457],"7":[0.626,-0.032,0.036,0.485],"8":[0.63,-0.014,0.065,0.439],"9":[0.629,-0.031,0.053,0.463],".":[0.096,-0.014,0.06,0.17],",":[0.117,-0.147,0.02,0.182],";":[0.373,-0.147,0.02,0.182],":":[0.372,-0.014,0.07,0.18],"!":[0.649,-0.014,0.065,0.185],"?":[0.661,-0.014,0.07,0.311],"-":[0.255,0.17,0.029,0.245],"–":[0.239,0.185,0.05,0.5],"—":[0.239,0.185,0.05,0.9],"„":[0.117,-0.147,0.041,0.379],"“":[0.69,0.426,0.041,0.379],"”":[0.69,0.426,0.041,0.379],"‚":[0.117,-0.147,0.041,0.203],"‘":[0.691,0.427,0.039,0.201],"’":[0.69,0.426,0.041,0.203],"'":[0.676,0.444,0.062,0.138],"\"":[0.676,0.444,0.062,0.268],"«":[0.4,0.019,0.06,0.535],"»":[0.4,0.019,0.06,0.535],"(":[0.705,-0.214,0.04,0.265],")":[0.705,-0.214,0.05,0.275],"[":[0.702,-0.2,0.11,0.311],"]":[0.702,-0.2,0.02,0.221],"{":[0.715,-0.152,0.05,0.356],"}":[0.715,-0.152,0.02,0.326],"/":[0.665,-0.062,0.02,0.371],"…":[0.096,-0.014,0.06,0.626],"*":[0.67,0.372,0.034,0.307],"+":[0.482,-0.008,0.05,0.55],"=":[0.364,0.143,0.05,0.516],"%":[0.665,-0.062,0.015,0.635],"&":[0.599,-0.015,0.038,0.736],"@":[0.507,-0.131,0.05,0.699],"#":[0.57,-0.079,0.017,0.424],"§":[0.64,-0.148,0.024,0.346]},"i":{"a":[0.426,-0.014,-0.006,0.435],"á":[0.664,-0.014,-0.006,0.482],"ä":[0.613,-0.014,-0.006,0.505],"b":[0.707,-0.008,0.051,0.442],"c":[0.414,-0.015,0.015,0.331],"č":[0.657,-0.015,0.015,0.396],"d":[0.705,-0.014,0.005,0.52],"ď":[0.705,-0.014,0.005,0.669],"e":[0.414,-0.015,0.014,0.349],"é":[0.664,-0.015,0.014,0.414],"f":[0.706,-0.29,-0.194,0.503],"g":[0.414,-0.29,-0.096,0.441],"h":[0.707,-0.018,0.039,0.474],"i":[0.613,-0.014,0.027,0.323],"í":[0.664,-0.014,0.027,0.367],"j":[0.613,-0.29,-0.2,0.303],"k":[0.706,-0.021,0.016,0.44],"l":[0.709,-0.014,0.011,0.304],"ĺ":[0.867,-0.014,0.011,0.432],"ľ":[0.709,-0.014,0.011,0.448],"m":[0.414,-0.017,0.057,0.748],"n":[0.414,-0.016,0.036,0.483],"ň":[0.657,-0.016,0.036,0.483],"o":[0.414,-0.014,0.017,0.362],"ó":[0.664,-0.014,0.017,0.425],"ô":[0.641,-0.014,0.017,0.394],"p":[0.506,-0.286,-0.123,0.429],"q":[0.428,-0.286,0.001,0.459],"r":[0.419,-0.017,0.035,0.418],"ŕ":[0.664,-0.017,0.035,0.418],"s":[0.414,-0.014,-0.028,0.281],"š":[0.657,-0.014,-0.028,0.388],"t":[0.51,-0.014,0.023,0.329],"ť":[0.653,-0.014,0.023,0.391],"u":[0.418,-0.014,0.023,0.456],"ú":[0.664,-0.014,0.023,0.476],"v":[0.418,-0.014,0.047,0.397],"w":[0.42,-0.014,0.05,0.614],"x":[0.414,-0.014,-0.017,0.463],"y":[0.423,-0.29,-0.099,0.396],"ý":[0.664,-0.29,-0.099,0.396],"z":[0.418,-0.034,0.001,0.407],"ž":[0.657,-0.034,0.001,0.422],"ö":[0.613,-0.014,0.017,0.448],"ü":[0.613,-0.014,0.023,0.499],"ß":[0.706,-0.288,-0.173,0.626],"A":[0.676,-0.005,-0.06,0.608],"Á":[0.85,-0.005,-0.06,0.728],"Ä":[0.8,-0.005,-0.06,0.761],"B":[0.655,-0.005,-0.02,0.577],"C":[0.665,-0.014,0.078,0.707],"Č":[0.823,-0.014,0.078,0.707],"D":[0.655,-0.007,-0.004,0.745],"Ď":[0.823,-0.007,-0.004,0.745],"E":[0.66,-0.005,-0.032,0.623],"É":[0.85,-0.005,-0.032,0.623],"F":[0.662,-0.005,-0.01,0.625],"G":[0.663,-0.014,0.081,0.716],"H":[0.653,-0.005,-0.02,0.844],"I":[0.653,-0.005,-0.02,0.449],"Í":[0.85,-0.005,-0.02,0.461],"J":[0.653,-0.2,-0.184,0.409],"K":[0.655,-0.005,-0.017,0.793],"L":[0.653,-0.005,-0.02,0.554],"Ĺ":[0.85,-0.005,-0.02,0.554],"Ľ":[0.664,-0.005,-0.02,0.626],"M":[0.658,-0.014,-0.05,1.049],"N":[0.658,-0.005,-0.008,0.892],"Ň":[0.823,-0.005,-0.008,0.892],"O":[0.664,-0.014,0.078,0.693],"Ó":[0.85,-0.014,0.078,0.693],"Ô":[0.822,-0.014,0.078,0.693],"P":[0.656,-0.005,0.001,0.62],"Q":[0.664,-0.27,0.047,0.706],"R":[0.655,-0.005,0.003,0.634],"Ŕ":[0.85,-0.005,0.003,0.634],"S":[0.664,-0.015,-0.014,0.525],"Š":[0.823,-0.015,-0.014,0.551],"T":[0.666,-0.005,0.118,0.744],"Ť":[0.823,-0.005,0.118,0.744],"U":[0.653,-0.014,0.107,0.827],"Ú":[0.85,-0.014,0.107,0.827],"V":[0.656,-0.014,0.165,0.81],"W":[0.656,-0.014,0.168,1.194],"X":[0.656,-0.005,-0.061,0.734],"Y":[0.653,-0.005,0.099,0.731],"Ý":[0.85,-0.005,0.099,0.731],"Z":[0.653,-0.005,-0.019,0.672],"Ž":[0.823,-0.005,-0.019,0.672],"Ö":[0.8,-0.014,0.078,0.693],"Ü":[0.8,-0.014,0.107,0.827],"0":[0.63,-0.014,0.071,0.506],"1":[0.637,-0.003,0.032,0.431],"2":[0.63,-0.003,0.005,0.5],"3":[0.63,-0.038,0.013,0.481],"4":[0.642,-0.003,0.019,0.491],"5":[0.627,-0.038,0.025,0.513],"6":[0.639,-0.014,0.046,0.571],"7":[0.621,-0.032,0.032,0.588],"8":[0.63,-0.014,0.046,0.502],"9":[0.629,-0.031,-0.005,0.517],".":[0.101,-0.014,0.004,0.114],",":[0.12,-0.129,-0.05,0.125],";":[0.377,-0.129,-0.05,0.2],":":[0.377,-0.014,0.005,0.2],"!":[0.649,-0.014,0.036,0.312],"?":[0.661,-0.014,0.092,0.368],"-":[0.255,0.17,0.027,0.25],"–":[0.239,0.185,0.049,0.477],"—":[0.239,0.185,0.049,0.85],"„":[0.12,-0.129,-0.05,0.299],"“":[0.693,0.444,0.141,0.49],"”":[0.693,0.444,0.128,0.477],"‚":[0.12,-0.129,-0.05,0.125],"‘":[0.692,0.443,0.14,0.315],"’":[0.692,0.443,0.127,0.302],"'":[0.676,0.444,0.147,0.278],"\"":[0.676,0.444,0.147,0.408],"«":[0.381,0.019,0.059,0.607],"»":[0.381,0.019,0.054,0.601],"(":[0.705,-0.216,0.03,0.408],")":[0.708,-0.213,-0.071,0.307],"[":[0.702,-0.2,-0.002,0.47],"]":[0.702,-0.2,-0.078,0.395],"{":[0.715,-0.154,0.038,0.47],"}":[0.716,-0.153,-0.068,0.364],"/":[0.665,-0.062,-0.057,0.396],"…":[0.101,-0.014,0.004,0.57],"*":[0.664,0.378,0.109,0.404],"+":[0.482,-0.008,0.05,0.551],"=":[0.364,0.143,0.067,0.558],"%":[0.671,-0.029,0.034,0.694],"&":[0.718,-0.015,0.09,0.91],"@":[0.507,-0.137,0.032,0.728],"#":[0.561,-0.088,-0.028,0.476],"§":[0.64,-0.148,-0.016,0.438]},"R":{"a":[0.42,-0.014,0.034,0.414],"á":[0.652,-0.014,0.034,0.414],"ä":[0.618,-0.014,0.034,0.414],"b":[0.705,-0.014,0.016,0.494],"c":[0.42,-0.015,0.031,0.379],"č":[0.656,-0.015,0.031,0.379],"d":[0.704,-0.019,0.031,0.518],"ď":[0.709,-0.019,0.031,0.575],"e":[0.42,-0.015,0.027,0.374],"é":[0.652,-0.015,0.027,0.374],"f":[0.706,-0.003,0.021,0.437],"g":[0.422,-0.29,0.01,0.464],"h":[0.705,-0.003,0.018,0.51],"i":[0.629,-0.003,0.023,0.246],"í":[0.652,-0.003,0.023,0.262],"j":[0.629,-0.287,-0.026,0.184],"k":[0.705,-0.003,0.018,0.506],"l":[0.705,-0.003,0.018,0.238],"ĺ":[0.868,-0.003,0.018,0.258],"ľ":[0.709,-0.003,0.018,0.308],"m":[0.436,-0.003,0.023,0.767],"n":[0.436,-0.003,0.023,0.521],"ň":[0.656,-0.003,0.023,0.521],"o":[0.421,-0.014,0.031,0.467],"ó":[0.652,-0.014,0.031,0.467],"ô":[0.656,-0.014,0.031,0.467],"p":[0.43,-0.277,0.018,0.5],"q":[0.424,-0.286,0.031,0.527],"r":[0.435,-0.003,0.026,0.358],"ŕ":[0.652,-0.003,0.026,0.358],"s":[0.421,-0.014,0.029,0.306],"š":[0.656,-0.014,0.029,0.306],"t":[0.491,-0.014,0.032,0.327],"ť":[0.676,-0.014,0.032,0.327],"u":[0.421,-0.02,0.025,0.526],"ú":[0.652,-0.02,0.025,0.526],"v":[0.412,-0.021,0.005,0.459],"w":[0.412,-0.026,0.005,0.711],"x":[0.412,-0.004,0.009,0.451],"y":[0.411,-0.284,0.006,0.458],"ý":[0.652,-0.284,0.006,0.458],"z":[0.423,-0.005,0.024,0.39],"ž":[0.656,-0.005,0.024,0.39],"ö":[0.618,-0.014,0.031,0.467],"ü":[0.618,-0.02,0.025,0.526],"ß":[0.706,-0.015,0.023,0.504],"A":[0.684,-0.005,-0.003,0.708],"Á":[0.842,-0.005,-0.003,0.708],"Ä":[0.808,-0.005,-0.003,0.708],"B":[0.657,-0.005,0.018,0.564],"C":[0.663,-0.015,0.04,0.656],"Č":[0.832,-0.015,0.04,0.656],"D":[0.659,-0.007,0.025,0.726],"Ď":[0.832,-0.007,0.025,0.726],"E":[0.655,-0.005,0.031,0.546],"É":[0.842,-0.005,0.031,0.546],"F":[0.66,-0.004,0.026,0.5],"G":[0.663,-0.014,0.039,0.693],"H":[0.654,-0.004,0.031,0.774],"I":[0.654,-0.004,0.018,0.331],"Í":[0.842,-0.004,0.018,0.331],"J":[0.654,-0.2,-0.074,0.322],"K":[0.655,-0.005,0.026,0.718],"L":[0.654,-0.005,0.025,0.577],"Ĺ":[0.842,-0.005,0.025,0.577],"Ľ":[0.671,-0.005,0.025,0.577],"M":[0.657,-0.011,0.019,0.875],"N":[0.658,-0.018,0.011,0.788],"Ň":[0.832,-0.018,0.011,0.788],"O":[0.664,-0.014,0.039,0.723],"Ó":[0.842,-0.014,0.039,0.723],"Ô":[0.83,-0.014,0.039,0.723],"P":[0.659,-0.004,0.021,0.546],"Q":[0.664,-0.248,0.039,0.881],"R":[0.657,-0.021,0.021,0.735],"Ŕ":[0.842,-0.021,0.021,0.735],"S":[0.664,-0.015,0.034,0.434],"Š":[0.832,-0.015,0.034,0.434],"T":[0.696,-0.004,0.024,0.679],"Ť":[0.832,-0.004,0.024,0.679],"U":[0.654,-0.014,0.019,0.731],"Ú":[0.842,-0.014,0.019,0.731],"V":[0.654,-0.014,0.0,0.69],"W":[0.654,-0.016,0.0,0.964],"X":[0.656,-0.006,-0.005,0.715],"Y":[0.654,-0.005,0.0,0.643],"Ý":[0.842,-0.005,0.0,0.643],"Z":[0.679,-0.005,0.026,0.586],"Ž":[0.832,-0.005,0.026,0.586],"Ö":[0.808,-0.014,0.039,0.723],"Ü":[0.808,-0.014,0.019,0.731],"0":[0.63,-0.014,0.038,0.473],"1":[0.637,-0.003,0.095,0.435],"2":[0.63,-0.003,0.042,0.487],"3":[0.63,-0.038,0.058,0.45],"4":[0.642,-0.003,0.019,0.501],"5":[0.628,-0.038,0.076,0.431],"6":[0.641,-0.015,0.053,0.475],"7":[0.626,-0.031,0.036,0.5],"8":[0.63,-0.014,0.063,0.459],"9":[0.629,-0.038,0.054,0.482],".":[0.109,-0.02,0.054,0.182],",":[0.118,-0.153,0.021,0.194],";":[0.386,-0.153,0.021,0.194],":":[0.385,-0.02,0.064,0.192],"!":[0.649,-0.014,0.066,0.195],"?":[0.661,-0.014,0.064,0.323],"-":[0.258,0.168,0.028,0.261],"–":[0.24,0.184,0.046,0.533],"—":[0.24,0.184,0.041,0.912],"„":[0.118,-0.153,0.036,0.394],"“":[0.693,0.422,0.035,0.394],"”":[0.691,0.42,0.036,0.394],"‚":[0.118,-0.153,0.036,0.209],"‘":[0.694,0.423,0.032,0.205],"’":[0.691,0.42,0.036,0.209],"'":[0.679,0.431,0.062,0.151],"\"":[0.679,0.431,0.062,0.292],"«":[0.407,0.018,0.056,0.536],"»":[0.407,0.018,0.054,0.535],"(":[0.705,-0.214,0.039,0.273],")":[0.705,-0.214,0.038,0.273],"[":[0.702,-0.2,0.11,0.323],"]":[0.702,-0.2,0.017,0.23],"{":[0.715,-0.152,0.049,0.358],"}":[0.715,-0.152,0.017,0.326],"/":[0.666,-0.062,0.018,0.379],"…":[0.109,-0.02,0.054,0.653],"*":[0.676,0.365,0.03,0.317],"+":[0.491,-0.009,0.044,0.557],"=":[0.367,0.14,0.049,0.54],"%":[0.665,-0.048,0.019,0.648],"&":[0.599,-0.015,0.036,0.756],"@":[0.517,-0.139,0.044,0.716],"#":[0.567,-0.084,0.016,0.438],"§":[0.64,-0.148,0.026,0.368]},"I":{"a":[0.432,-0.014,-0.012,0.456],"á":[0.675,-0.014,-0.012,0.483],"ä":[0.621,-0.014,-0.012,0.517],"b":[0.707,-0.01,0.054,0.472],"c":[0.421,-0.015,0.014,0.344],"č":[0.668,-0.015,0.014,0.415],"d":[0.706,-0.014,0.002,0.55],"ď":[0.707,-0.014,0.002,0.711],"e":[0.421,-0.015,0.011,0.362],"é":[0.675,-0.015,0.011,0.424],"f":[0.706,-0.29,-0.196,0.518],"g":[0.421,-0.29,-0.098,0.464],"h":[0.707,-0.017,0.041,0.501],"i":[0.625,-0.014,0.026,0.333],"í":[0.674,-0.014,0.026,0.382],"j":[0.626,-0.29,-0.209,0.318],"k":[0.706,-0.019,0.019,0.465],"l":[0.708,-0.014,0.012,0.323],"ĺ":[0.865,-0.014,0.012,0.442],"ľ":[0.708,-0.014,0.012,0.475],"m":[0.421,-0.016,0.052,0.765],"n":[0.421,-0.015,0.042,0.511],"ň":[0.668,-0.015,0.042,0.511],"o":[0.421,-0.014,0.014,0.392],"ó":[0.675,-0.014,0.014,0.443],"ô":[0.658,-0.014,0.014,0.415],"p":[0.516,-0.286,-0.119,0.462],"q":[0.44,-0.287,0.003,0.48],"r":[0.424,-0.016,0.035,0.445],"ŕ":[0.675,-0.016,0.035,0.445],"s":[0.421,-0.014,-0.027,0.301],"š":[0.668,-0.014,-0.027,0.401],"t":[0.53,-0.014,0.026,0.352],"ť":[0.68,-0.014,0.026,0.455],"u":[0.424,-0.014,0.032,0.492],"ú":[0.675,-0.014,0.032,0.501],"v":[0.424,-0.014,0.044,0.423],"w":[0.425,-0.014,0.047,0.64],"x":[0.421,-0.014,-0.016,0.484],"y":[0.429,-0.29,-0.107,0.422],"ý":[0.675,-0.29,-0.107,0.422],"z":[0.424,-0.034,-0.0,0.431],"ž":[0.668,-0.034,-0.0,0.444],"ö":[0.621,-0.014,0.014,0.476],"ü":[0.621,-0.014,0.032,0.535],"ß":[0.706,-0.289,-0.186,0.644],"A":[0.675,-0.005,-0.062,0.638],"Á":[0.854,-0.005,-0.062,0.755],"Ä":[0.811,-0.005,-0.062,0.791],"B":[0.655,-0.005,-0.028,0.598],"C":[0.665,-0.014,0.072,0.717],"Č":[0.832,-0.014,0.072,0.717],"D":[0.655,-0.007,-0.021,0.744],"Ď":[0.832,-0.007,-0.021,0.744],"E":[0.661,-0.005,-0.04,0.623],"É":[0.854,-0.005,-0.04,0.623],"F":[0.663,-0.004,-0.021,0.633],"G":[0.663,-0.014,0.076,0.726],"H":[0.654,-0.004,-0.028,0.861],"I":[0.654,-0.004,-0.028,0.46],"Í":[0.854,-0.004,-0.028,0.47],"J":[0.654,-0.2,-0.19,0.438],"K":[0.655,-0.005,-0.026,0.816],"L":[0.654,-0.005,-0.026,0.555],"Ĺ":[0.854,-0.005,-0.026,0.555],"Ľ":[0.668,-0.005,-0.026,0.638],"M":[0.658,-0.014,-0.049,1.05],"N":[0.658,-0.006,-0.01,0.891],"Ň":[0.832,-0.006,-0.01,0.891],"O":[0.664,-0.014,0.071,0.698],"Ó":[0.854,-0.014,0.071,0.698],"Ô":[0.829,-0.014,0.071,0.698],"P":[0.656,-0.004,-0.012,0.637],"Q":[0.664,-0.276,0.041,0.725],"R":[0.656,-0.004,-0.009,0.658],"Ŕ":[0.854,-0.004,-0.009,0.658],"S":[0.664,-0.015,-0.015,0.553],"Š":[0.832,-0.015,-0.015,0.576],"T":[0.676,-0.004,0.116,0.77],"Ť":[0.832,-0.004,0.116,0.77],"U":[0.654,-0.014,0.101,0.831],"Ú":[0.854,-0.014,0.101,0.831],"V":[0.656,-0.015,0.157,0.825],"W":[0.656,-0.015,0.161,1.21],"X":[0.656,-0.006,-0.053,0.756],"Y":[0.654,-0.005,0.098,0.754],"Ý":[0.854,-0.005,0.098,0.754],"Z":[0.658,-0.005,-0.025,0.679],"Ž":[0.832,-0.005,-0.025,0.679],"Ö":[0.811,-0.014,0.071,0.698],"Ü":[0.811,-0.014,0.101,0.831],"0":[0.63,-0.014,0.074,0.542],"1":[0.637,-0.003,0.032,0.45],"2":[0.631,-0.003,-0.001,0.513],"3":[0.63,-0.038,0.01,0.491],"4":[0.642,-0.003,0.014,0.494],"5":[0.628,-0.038,0.017,0.522],"6":[0.646,-0.014,0.048,0.589],"7":[0.621,-0.031,0.04,0.608],"8":[0.63,-0.014,0.04,0.513],"9":[0.629,-0.026,0.003,0.536],".":[0.113,-0.02,0.003,0.133],",":[0.12,-0.14,-0.056,0.14],";":[0.389,-0.14,-0.056,0.219],":":[0.389,-0.02,0.004,0.219],"!":[0.649,-0.014,0.032,0.319],"?":[0.661,-0.014,0.086,0.386],"-":[0.258,0.168,0.024,0.27],"–":[0.24,0.184,0.043,0.518],"—":[0.24,0.184,0.039,0.877],"„":[0.12,-0.14,-0.056,0.324],"“":[0.693,0.433,0.139,0.519],"”":[0.693,0.433,0.122,0.502],"‚":[0.12,-0.14,-0.056,0.14],"‘":[0.692,0.432,0.138,0.334],"’":[0.692,0.432,0.121,0.317],"'":[0.679,0.431,0.143,0.289],"\"":[0.679,0.431,0.143,0.43],"«":[0.394,0.018,0.056,0.611],"»":[0.394,0.018,0.04,0.595],"(":[0.705,-0.216,0.029,0.416],")":[0.707,-0.214,-0.084,0.303],"[":[0.702,-0.2,-0.009,0.477],"]":[0.702,-0.2,-0.082,0.404],"{":[0.715,-0.153,0.035,0.483],"}":[0.715,-0.153,-0.07,0.378],"/":[0.664,-0.061,-0.059,0.397],"…":[0.113,-0.02,0.003,0.603],"*":[0.669,0.37,0.109,0.416],"+":[0.491,-0.009,0.047,0.56],"=":[0.367,0.14,0.061,0.576],"%":[0.67,-0.026,0.048,0.716],"&":[0.718,-0.015,0.089,0.916],"@":[0.517,-0.143,0.025,0.747],"#":[0.561,-0.09,-0.027,0.487],"§":[0.64,-0.148,-0.021,0.458]}};
  // profily písmen (1.8, tisíciny em): h = vrch obrysu v 8 pásoch šírky obrysu, d = spodok pri znakoch s dolným ťahom
  var PROFILY = {"h":{"r":{"a":[345,378,401,413,414,407,351,54],"á":[345,378,482,575,645,649,645,54],"ä":[596,608,606,413,599,608,604,54],"b":[679,703,705,405,414,414,402,363],"c":[321,367,395,410,414,414,410,396],"č":[321,367,648,633,582,604,647,648],"d":[345,390,410,414,671,692,704,48],"ď":[349,394,412,414,679,703,704,705],"e":[333,376,401,412,414,413,404,377],"é":[333,376,401,493,575,643,649,646],"f":[398,579,649,684,701,706,706,699],"g":[343,391,412,416,416,403,388,388],"h":[677,697,705,404,414,414,395,46],"i":[378,579,611,617,617,610,34,24],"í":[379,388,513,568,618,648,649,647],"j":[-255,-240,379,595,614,617,617,609],"k":[674,696,705,293,400,401,411,412],"l":[666,673,681,691,701,705,35,25],"ĺ":[776,794,812,828,844,857,860,857],"ľ":[667,677,689,702,705,30,700,705],"m":[401,430,413,414,394,413,414,369],"n":[384,419,430,406,414,414,395,41],"ň":[384,419,648,623,607,648,395,41],"o":[331,379,405,414,414,409,388,346],"ó":[331,379,405,533,629,649,647,346],"ô":[331,379,564,647,648,585,488,346],"p":[396,417,426,401,414,414,407,371],"q":[342,387,408,414,414,409,421,-245],"r":[381,399,421,430,392,410,414,413],"ŕ":[381,399,421,521,592,645,649,646],"s":[358,391,407,413,414,414,410,397],"š":[358,648,638,602,559,601,639,648],"t":[404,434,470,475,401,400,400,400],"ť":[404,434,470,475,401,630,646,646],"u":[401,414,414,42,398,405,415,48],"ú":[401,414,414,583,649,649,415,48],"v":[405,403,405,405,404,405,401,405],"w":[405,405,405,405,405,405,405,405],"x":[403,403,401,401,402,402,404,405],"y":[405,403,405,405,402,405,401,405],"ý":[405,403,405,509,611,649,648,405],"z":[416,416,402,402,403,404,405,405],"ž":[416,648,644,596,592,642,648,405],"ö":[331,601,608,598,584,608,606,346],"ü":[401,606,608,569,608,608,415,48],"ß":[397,602,665,694,706,706,700,663],"A":[60,240,461,648,686,503,244,50],"Á":[60,240,461,738,838,838,244,50],"Ä":[60,240,795,795,788,795,244,50],"B":[652,652,656,656,656,652,637,593],"C":[527,594,633,656,663,663,659,645],"Č":[527,594,822,822,789,813,823,645],"D":[652,652,657,658,657,648,621,563],"Ď":[652,652,822,800,810,823,621,563],"E":[651,651,651,651,651,651,651,651],"É":[651,651,651,746,834,838,827,651],"F":[651,651,651,651,651,651,657,660],"G":[532,603,642,661,663,661,649,630],"H":[651,651,651,345,345,651,651,653],"I":[651,651,651,651,651,651,651,651],"Í":[651,651,701,761,818,838,838,828],"J":[-104,-104,651,651,651,651,653,653],"K":[652,652,652,652,651,651,654,655],"L":[651,651,651,651,651,38,77,162],"Ĺ":[651,725,828,838,828,38,77,162],"Ľ":[651,651,651,651,651,664,669,162],"M":[654,653,648,379,360,593,651,656],"N":[657,656,646,527,410,651,651,651],"Ň":[657,656,822,813,806,823,651,651],"O":[554,622,655,664,664,655,623,557],"Ó":[554,622,655,746,838,838,623,557],"Ô":[554,622,757,822,823,772,623,557],"P":[652,652,654,658,658,654,639,606],"Q":[575,641,663,664,656,613,509,-181],"R":[652,654,656,656,647,605,100,32],"Ŕ":[652,654,764,838,835,605,100,32],"S":[583,630,652,662,664,664,658,642],"Š":[583,822,822,805,782,791,814,823],"T":[694,659,642,642,642,642,647,677],"Ť":[694,659,822,799,806,823,647,677],"U":[651,651,651,58,47,650,650,653],"Ú":[651,651,651,739,838,838,650,653],"V":[651,651,651,651,650,651,651,651],"W":[653,651,651,651,652,653,651,651],"X":[654,653,650,651,459,650,653,656],"Y":[651,651,651,651,647,651,651,651],"Ý":[651,651,651,747,838,838,651,651],"Z":[676,671,649,647,647,647,647,647],"Ž":[676,671,822,801,794,823,823,647],"Ö":[554,622,795,795,790,795,623,557],"Ü":[651,651,795,795,789,795,650,653],"0":[527,591,621,630,630,623,595,530],"1":[573,581,591,613,636,632,39,27],"2":[555,599,623,630,630,622,591,134],"3":[564,603,623,630,630,626,604,527],"4":[262,345,428,511,593,642,642,230],"5":[528,590,601,610,617,623,627,627],"6":[385,457,508,550,584,612,632,641],"7":[626,622,617,617,616,617,618,621],"8":[566,603,622,630,630,626,610,574],"9":[542,593,619,629,629,623,597,546],".":[78,89,94,96,96,94,88,77],",":[-122,105,115,117,117,114,105,84],";":[-122,352,368,373,373,371,359,84],":":[354,365,370,372,372,370,365,353],"!":[608,636,646,649,649,646,636,603],"?":[660,661,659,650,634,607,571,521],"-":[232,236,239,243,247,250,253,255],"–":[239,239,239,239,239,239,239,239],"—":[239,239,239,239,239,239,239,239],"„":[105,117,117,100,99,117,117,105],"“":[633,670,688,690,625,665,686,690],"”":[678,690,690,673,672,690,690,678],"‚":[-122,105,115,117,117,114,105,84],"‘":[603,633,653,668,679,688,691,691],"’":[451,678,688,690,690,687,678,657],"'":[646,655,663,669,674,676,676,675],"\"":[661,675,676,444,444,660,675,676],"«":[253,293,337,391,400,311,360,400],"»":[400,359,311,400,390,336,292,252],"(":[436,509,565,614,654,687,705,705],")":[705,704,686,653,611,563,506,433],"[":[701,701,701,701,701,701,701,701],"]":[701,701,701,701,701,701,701,701],"{":[307,330,651,682,699,709,713,714],"}":[714,713,709,699,682,650,328,306],"/":[55,158,261,361,464,567,659,665],"…":[96,94,-14,96,96,-14,94,96],"*":[591,586,572,670,662,594,614,614],"+":[272,272,272,479,482,272,272,272],"=":[364,364,364,364,364,364,364,364],"%":[597,615,615,570,492,614,665,325],"&":[294,583,599,598,548,401,401,412],"@":[398,458,491,505,507,504,478,420],"#":[350,369,425,558,559,426,569,570],"§":[478,550,605,632,640,640,635,614]},"i":{"a":[166,236,293,342,384,409,409,426],"á":[175,250,309,361,402,529,645,664],"ä":[179,256,317,580,613,610,604,613],"b":[275,423,685,700,707,705,414,410],"c":[249,314,358,387,405,413,414,413],"č":[265,334,377,656,657,579,626,657],"d":[243,331,388,418,420,687,699,705],"ď":[272,367,416,420,694,705,705,704],"e":[246,311,356,388,406,414,414,410],"é":[260,331,376,403,414,571,660,664],"f":[-198,-216,381,399,598,681,706,706],"g":[-116,-88,322,391,414,414,399,404],"h":[217,406,687,705,707,410,421,420],"i":[321,354,379,401,415,595,613,613],"í":[327,362,390,411,517,600,664,664],"j":[-207,-220,-161,309,361,398,605,613],"k":[190,355,677,696,706,705,415,415],"l":[143,246,351,682,695,701,707,709],"ĺ":[189,337,689,770,806,839,864,867],"ľ":[194,348,691,701,709,709,679,704],"m":[407,413,394,414,414,379,414,414],"n":[370,408,413,409,379,410,414,405],"ň":[370,408,413,409,657,604,630,657],"o":[259,326,370,399,412,414,413,395],"ó":[274,344,388,410,414,567,659,664],"ô":[267,335,379,474,537,596,640,641],"p":[-241,-62,369,396,495,506,415,406],"q":[214,295,355,394,416,420,416,428],"r":[370,406,414,414,354,398,419,419],"ŕ":[370,406,414,414,506,598,664,664],"s":[76,72,45,357,389,410,414,411],"š":[76,63,358,399,657,604,622,657],"t":[148,398,398,454,498,510,399,394],"ť":[382,398,423,493,510,519,636,653],"u":[335,382,411,418,240,311,389,414],"ú":[339,385,414,418,255,546,651,664],"v":[353,394,417,418,96,384,416,418],"w":[377,416,418,319,396,397,398,420],"x":[87,374,413,414,318,380,414,414],"y":[-198,-209,386,414,414,353,290,423],"ý":[-198,-209,386,414,414,544,658,664],"z":[306,372,402,414,414,400,390,418],"ž":[312,374,405,414,657,609,621,657],"ö":[279,351,393,612,613,411,609,613],"ü":[341,389,416,602,613,597,607,613],"ß":[-194,-107,317,543,651,697,706,705],"A":[47,111,206,308,416,525,622,676],"Á":[55,144,261,385,514,622,817,850],"Ä":[57,154,276,407,540,800,776,800],"B":[36,156,649,650,651,655,654,636],"C":[491,574,625,654,665,665,659,645],"Č":[491,574,625,823,823,783,814,822],"D":[38,653,653,651,655,654,638,590],"Ď":[38,653,653,822,823,792,822,820],"E":[35,182,651,651,651,651,652,661],"É":[35,182,651,651,651,820,850,840],"F":[38,228,651,651,651,651,653,662],"G":[496,575,622,650,662,663,660,645],"H":[86,652,653,651,651,651,651,653],"I":[30,66,243,651,651,651,651,651],"Í":[30,71,256,651,651,786,850,850],"J":[-102,-137,-53,187,651,651,651,653],"K":[58,649,652,652,652,651,652,655],"L":[34,104,336,652,652,652,652,162],"Ĺ":[34,104,336,652,748,848,850,830],"Ľ":[37,163,652,652,651,652,652,664],"M":[92,654,658,655,337,499,650,658],"N":[77,657,657,647,416,651,651,653],"Ň":[77,657,657,823,822,812,822,653],"O":[493,580,630,656,664,664,655,612],"Ó":[493,580,630,656,727,843,850,833],"Ô":[493,580,630,738,788,822,819,739],"P":[37,190,653,653,656,656,651,621],"Q":[449,563,623,654,664,664,655,607],"R":[38,200,653,653,653,653,646,613],"Ŕ":[38,200,653,653,740,848,850,613],"S":[191,189,597,645,662,664,660,645],"Š":[191,183,607,823,823,787,803,822],"T":[666,662,642,642,642,642,643,666],"Ť":[666,662,822,823,782,812,822,666],"U":[653,653,651,650,201,650,650,653],"Ú":[653,653,651,708,845,850,650,653],"V":[656,653,650,650,492,651,652,656],"W":[656,650,655,656,656,655,651,656],"X":[47,650,655,652,651,650,651,656],"Y":[651,651,651,651,502,651,651,651],"Ý":[651,651,651,735,847,850,651,651],"Z":[108,566,653,651,647,647,647,647],"Ž":[108,566,653,823,823,789,822,822],"Ö":[493,580,630,793,800,664,800,800],"Ü":[653,653,766,800,201,800,796,653],"0":[382,484,552,598,623,630,630,612],"1":[29,46,86,572,582,598,620,637],"2":[73,125,527,586,620,630,630,616],"3":[41,28,550,591,618,630,630,618],"4":[243,304,366,428,489,551,612,642],"5":[35,13,491,579,599,610,620,627],"6":[310,397,464,516,559,595,622,639],"7":[78,566,621,618,616,616,618,621],"8":[235,273,560,604,626,630,629,613],"9":[-2,26,515,576,613,629,629,613],".":[77,90,97,100,101,101,97,87],",":[-108,-95,105,116,120,120,117,104],";":[-103,101,118,120,355,375,377,375],":":[87,99,101,352,371,377,377,371],"!":[97,106,256,407,553,628,649,649],"?":[330,361,649,661,661,658,644,612],"-":[229,233,237,241,245,249,252,255],"–":[239,239,239,239,239,239,239,239],"—":[239,239,239,239,239,239,239,239],"„":[-95,116,120,117,61,117,120,117],"“":[629,666,688,692,690,667,688,692],"”":[478,689,693,690,634,690,693,690],"‚":[-108,-95,105,116,120,120,117,104],"‘":[596,628,649,666,678,687,691,691],"’":[464,477,677,689,692,692,689,676],"'":[505,560,625,648,659,669,675,676],"\"":[560,647,669,676,670,648,669,676],"«":[240,275,313,352,381,309,349,381],"»":[91,381,363,304,381,368,309,257],"(":[316,415,488,549,600,647,687,705],")":[-148,-91,-30,41,125,708,708,660],"[":[11,204,396,588,701,701,701,701],"]":[-172,-171,-35,153,702,702,702,702],"{":[301,339,460,632,678,701,712,715],"}":[-124,-105,-33,175,714,716,712,696],"/":[51,147,246,345,441,540,637,665],"…":[101,101,-14,100,101,-14,96,101],"*":[516,636,627,592,660,664,557,557],"+":[272,272,272,479,482,272,272,272],"=":[364,364,364,364,364,364,364,364],"%":[504,594,615,614,440,530,620,671],"&":[653,713,718,705,523,527,715,716],"@":[334,422,473,500,507,507,495,450],"#":[162,344,360,434,546,550,512,561],"§":[-62,365,458,526,593,630,640,640]},"R":{"a":[349,383,407,419,420,414,373,58],"á":[349,383,476,579,649,652,648,58],"ä":[605,618,617,419,610,618,615,58],"b":[674,697,705,410,420,420,409,370],"c":[328,375,402,416,420,420,415,400],"č":[328,375,656,638,586,617,656,656],"d":[351,396,416,420,669,690,704,52],"ď":[358,403,419,660,680,704,704,709],"e":[337,381,406,418,420,419,410,385],"é":[337,381,406,494,583,648,652,649],"f":[404,581,649,685,702,706,706,699],"g":[350,397,418,422,421,409,396,396],"h":[672,693,705,407,420,420,405,61],"i":[381,597,624,629,629,622,590,28],"í":[381,390,508,569,626,651,652,650],"j":[-252,-233,383,611,627,629,628,618],"k":[670,693,705,294,407,409,417,418],"l":[662,669,678,689,699,705,41,29],"ĺ":[770,791,811,830,848,864,868,865],"ľ":[664,675,688,702,705,672,704,709],"m":[402,436,417,420,405,419,420,382],"n":[389,418,436,409,420,420,405,51],"ň":[389,418,656,633,614,656,405,51],"o":[337,386,412,421,421,416,395,353],"ó":[337,386,412,536,638,652,650,353],"ô":[337,386,571,654,656,594,497,353],"p":[395,417,430,401,417,418,412,376],"q":[349,394,415,421,421,415,424,419],"r":[385,402,421,435,393,416,421,420],"ŕ":[385,402,421,502,586,648,652,650],"s":[362,397,413,420,421,421,416,404],"š":[362,656,649,612,569,611,650,656],"t":[410,439,473,491,487,407,407,407],"ť":[410,439,473,491,487,650,674,676],"u":[404,418,421,60,404,411,421,55],"ú":[404,418,421,574,652,652,421,55],"v":[412,411,412,412,410,412,409,412],"w":[412,412,412,412,412,412,411,411],"x":[411,411,409,410,409,410,411,412],"y":[411,410,411,411,408,411,408,411],"ý":[411,410,411,502,615,652,651,411],"z":[423,423,409,409,410,411,412,412],"ž":[423,656,656,613,596,648,656,412],"ö":[337,613,618,609,597,618,617,353],"ü":[404,614,618,599,616,618,593,55],"ß":[406,610,669,696,706,706,696,650],"A":[64,253,481,644,684,545,276,58],"Á":[64,253,481,744,842,842,276,58],"Ä":[64,253,808,808,803,808,276,58],"B":[654,654,654,657,657,653,640,599],"C":[527,594,634,656,663,663,659,644],"Č":[527,594,831,831,800,820,832,644],"D":[654,652,656,659,659,649,622,562],"Ď":[654,652,831,812,817,832,622,562],"E":[654,654,652,650,651,652,655,655],"É":[654,654,652,751,835,842,831,655],"F":[654,654,652,650,650,650,657,660],"G":[534,604,643,661,663,661,650,629],"H":[654,652,653,652,650,653,652,654],"I":[654,654,653,651,650,652,653,653],"Í":[654,654,707,764,816,842,842,832],"J":[-97,-97,654,654,652,651,653,653],"K":[654,652,653,653,651,651,654,655],"L":[654,653,651,653,653,43,87,172],"Ĺ":[654,730,824,842,833,43,87,172],"Ľ":[654,653,651,653,653,663,671,172],"M":[656,654,649,412,384,648,652,657],"N":[658,656,653,547,431,651,652,654],"Ň":[658,656,831,824,813,832,652,654],"O":[554,622,655,664,664,655,623,557],"Ó":[554,622,655,750,842,842,623,557],"Ô":[554,622,762,829,830,779,623,557],"P":[654,654,654,659,659,655,641,607],"Q":[574,641,663,664,656,615,515,-178],"R":[654,653,657,657,650,614,112,44],"Ŕ":[654,653,758,842,841,614,112,44],"S":[580,628,652,662,664,664,657,641],"Š":[580,831,831,814,792,804,825,832],"T":[696,671,644,644,645,645,650,683],"Ť":[696,671,831,810,814,832,650,683],"U":[654,651,653,80,58,652,652,654],"Ú":[654,651,653,736,842,842,652,654],"V":[653,651,653,653,650,652,652,654],"W":[653,653,653,653,653,654,652,654],"X":[655,654,651,653,453,652,653,656],"Y":[653,651,653,653,647,652,652,654],"Ý":[653,651,653,741,840,842,652,654],"Z":[679,675,650,647,647,648,650,651],"Ž":[679,820,831,812,801,830,832,651],"Ö":[554,622,808,808,803,808,623,557],"Ü":[654,651,807,808,800,808,652,654],"0":[525,590,621,630,630,623,595,532],"1":[575,582,592,612,637,637,45,31],"2":[553,598,622,630,630,622,590,152],"3":[567,604,623,630,630,626,605,539],"4":[259,349,439,529,619,642,420,230],"5":[534,591,602,610,617,623,628,628],"6":[388,461,514,555,588,615,634,641],"7":[626,624,617,616,615,616,617,620],"8":[564,602,622,630,630,626,610,573],"9":[537,589,618,629,629,624,599,550],".":[87,101,107,109,109,107,101,88],",":[-125,104,115,118,118,115,106,86],";":[-125,369,382,386,386,383,370,86],":":[363,377,383,385,385,383,377,364],"!":[612,635,645,649,649,647,640,621],"?":[658,661,660,653,637,613,578,528],"-":[234,238,242,247,250,254,256,258],"–":[240,240,240,240,240,240,240,240],"—":[240,240,240,240,240,240,240,240],"„":[105,118,118,103,100,118,118,106],"“":[637,674,691,693,630,671,690,693],"”":[678,691,691,676,673,691,691,679],"‚":[-125,104,115,118,118,115,106,86],"‘":[605,636,657,672,684,691,694,694],"’":[448,677,688,691,691,688,679,659],"'":[646,656,665,672,677,679,679,677],"\"":[661,677,679,664,633,663,678,679],"«":[257,296,341,395,407,317,366,407],"»":[407,367,317,407,396,341,296,257],"(":[440,515,573,621,662,694,705,705],")":[705,705,694,661,620,572,513,438],"[":[702,702,702,702,702,701,701,701],"]":[701,701,701,702,702,702,702,702],"{":[307,331,652,682,698,708,714,715],"}":[715,714,708,698,682,652,330,307],"/":[55,159,262,366,469,573,661,666],"…":[109,108,-20,109,109,-20,108,109],"*":[596,592,578,676,669,602,620,620],"+":[275,275,275,488,491,275,275,275],"=":[367,367,367,367,367,367,367,367],"%":[597,615,615,572,488,612,665,656],"&":[296,583,599,599,562,401,400,412],"@":[405,468,501,516,517,514,488,430],"#":[355,372,432,556,556,440,567,567],"§":[474,546,604,631,640,640,635,616]},"I":{"a":[171,243,305,358,403,416,431,432],"á":[176,251,315,370,411,550,667,675],"ä":[182,260,327,606,621,613,617,621],"b":[286,667,685,699,707,705,421,417],"c":[261,326,369,396,413,420,421,419],"č":[278,347,388,668,668,591,639,668],"d":[254,342,400,425,425,686,699,706],"ď":[284,380,424,425,693,706,706,707],"e":[256,322,367,398,415,421,421,415],"é":[270,340,385,411,421,592,674,675],"f":[-184,-215,393,408,607,684,706,706],"g":[-112,-83,346,404,421,421,401,407],"h":[234,665,686,703,707,416,426,425],"i":[322,355,382,406,421,613,625,625],"í":[328,364,394,417,529,620,674,674],"j":[-197,-206,-157,316,365,399,621,626],"k":[210,383,676,695,706,706,421,421],"l":[153,265,378,676,690,698,705,708],"ĺ":[196,352,679,762,803,838,865,865],"ľ":[208,375,683,698,707,708,686,707],"m":[410,421,411,420,421,384,421,421],"n":[384,415,421,418,385,417,421,413],"ň":[384,415,421,418,668,613,642,668],"o":[272,339,381,408,420,421,419,399],"ó":[283,352,394,416,421,584,673,675],"ô":[277,345,387,489,553,614,658,658],"p":[-237,-42,376,403,512,516,421,411],"q":[229,309,368,406,425,427,417,440],"r":[378,412,421,421,360,406,424,424],"ŕ":[378,412,421,421,516,620,675,673],"s":[90,88,321,372,402,420,421,413],"š":[90,79,369,407,668,605,636,668],"t":[389,407,408,473,519,530,407,402],"ť":[400,407,468,525,530,536,662,680],"u":[350,394,421,424,259,339,418,421],"ú":[351,396,422,424,267,563,670,675],"v":[353,394,420,424,405,395,422,424],"w":[376,420,424,320,401,402,407,425],"x":[92,386,420,421,345,385,421,421],"y":[-182,-188,386,423,423,375,414,429],"ý":[-182,-188,386,423,423,559,674,675],"z":[313,376,408,421,420,405,397,424],"ž":[317,378,411,421,668,619,634,668],"ö":[290,360,572,620,621,418,619,621],"ü":[355,401,424,614,621,602,618,621],"ß":[-181,-103,330,559,657,698,706,705],"A":[50,117,218,324,433,542,625,675],"Á":[58,150,270,397,524,625,828,854],"Ä":[60,161,287,419,552,811,796,811],"B":[41,201,651,651,651,655,654,638],"C":[492,575,625,654,665,665,659,646],"Č":[492,575,625,829,832,797,818,831],"D":[47,653,654,651,655,655,640,593],"Ď":[47,653,654,829,832,800,831,831],"E":[41,215,654,653,650,650,652,661],"É":[41,215,654,653,650,829,854,844],"F":[43,247,654,653,650,650,653,663],"G":[494,575,622,650,662,663,659,646],"H":[99,654,654,653,653,653,653,654],"I":[34,86,283,654,654,651,652,653],"Í":[34,93,296,654,654,795,854,854],"J":[-92,-126,-33,223,654,654,651,653],"K":[67,652,654,653,653,651,653,655],"L":[38,141,649,654,653,652,653,174],"Ĺ":[38,141,649,654,751,851,854,840],"Ľ":[43,209,654,654,651,653,652,668],"M":[99,657,658,654,352,520,650,658],"N":[85,658,658,653,458,651,651,653],"Ň":[85,658,658,832,832,818,831,653],"O":[491,578,628,655,664,664,654,610],"Ó":[491,578,628,655,725,843,854,842],"Ô":[491,578,628,738,791,829,828,750],"P":[42,223,654,653,655,656,652,623],"Q":[454,565,624,655,664,664,650,592],"R":[43,239,654,653,656,656,650,614],"Ŕ":[43,239,654,653,738,852,854,614],"S":[201,201,605,648,663,664,658,646],"Š":[201,200,613,831,832,799,813,831],"T":[676,676,645,644,645,645,647,676],"Ť":[676,676,829,832,797,819,831,676],"U":[654,654,653,653,197,652,652,654],"Ú":[654,654,653,653,833,854,839,654],"V":[655,653,652,652,488,653,652,656],"W":[655,652,654,655,656,656,653,656],"X":[54,653,655,651,653,652,652,656],"Y":[653,653,651,653,494,652,651,654],"Ý":[653,653,651,722,844,854,839,654],"Z":[113,559,658,656,648,647,649,651],"Ž":[113,559,658,829,832,794,826,831],"Ö":[491,578,628,799,811,785,811,811],"Ü":[654,654,653,811,807,811,811,654],"0":[394,493,559,602,625,630,629,609],"1":[33,51,129,574,583,599,620,637],"2":[72,125,535,593,624,631,631,615],"3":[47,34,550,593,620,630,630,618],"4":[239,302,365,428,492,555,618,642],"5":[39,16,491,580,600,611,621,628],"6":[329,416,481,533,575,609,634,646],"7":[82,590,621,618,616,615,617,620],"8":[237,274,566,607,627,630,629,612],"9":[9,37,527,584,617,629,629,611],".":[82,98,108,112,113,113,109,97],",":[-113,-101,98,115,120,120,117,104],";":[-109,92,117,120,369,387,389,386],":":[93,109,113,365,384,389,389,382],"!":[102,114,272,435,582,635,649,649],"?":[327,366,647,660,661,659,644,610],"-":[231,236,240,244,248,252,256,258],"–":[240,240,240,240,240,240,240,240],"—":[240,240,240,240,240,240,240,240],"„":[-102,114,120,118,79,116,120,116],"“":[624,665,688,693,691,669,689,693],"”":[471,687,693,691,652,689,693,689],"‚":[-113,-101,98,115,120,120,117,104],"‘":[592,624,647,665,679,688,692,692],"’":[459,471,670,687,692,692,689,676],"'":[500,565,630,650,662,672,678,679],"\"":[562,649,671,679,677,651,672,679],"«":[243,280,319,361,394,317,359,394],"»":[96,394,379,316,394,381,318,264],"(":[324,424,498,559,610,654,692,705],")":[-149,-95,-32,41,131,707,707,665],"[":[15,213,411,608,702,702,702,701],"]":[-165,-161,-32,159,702,702,702,702],"{":[305,342,482,640,681,702,713,715],"}":[-121,-103,-28,182,715,715,711,694],"/":[53,152,250,349,448,547,645,664],"…":[113,113,-20,112,113,-20,110,113],"*":[520,642,637,600,667,669,563,564],"+":[275,275,275,488,491,275,275,275],"=":[367,367,367,367,367,367,367,367],"%":[525,600,615,613,446,537,627,670],"&":[652,713,718,707,522,526,717,717],"@":[336,425,478,507,517,517,507,463],"#":[166,353,366,443,547,550,514,561],"§":[-55,379,466,535,598,633,640,639]}},"d":{"r":{"g":[-260,-281,-288,-289,-286,-268,-233,-172],"j":[-286,-286,-279,-263,-241,-211,-172,-98],"p":[-284,-282,-284,-284,-13,-6,20,71],"q":[36,1,-12,-13,-284,-284,-282,-284],"y":[-284,-284,-264,-147,-13,118,246,356],"ý":[-284,-284,-264,-147,-13,118,246,356],"J":[-194,-199,-199,-193,-162,-102,20,620],"Q":[75,9,-48,-128,-200,-241,-247,-245],",":[-146,-146,-142,-134,-122,-107,-87,-56],";":[-146,-146,-142,-134,-122,-107,-87,-56],"„":[-146,-142,-120,-79,-146,-144,-125,-88],"‚":[-146,-146,-142,-134,-122,-107,-87,-56],"(":[94,11,-54,-110,-157,-195,-213,-213],")":[-213,-213,-193,-155,-107,-52,14,97],"[":[-199,-199,-199,-199,-199,-199,-199,-199],"]":[-199,-199,-199,-199,-199,-199,-199,-199],"{":[259,231,-88,-118,-134,-144,-150,-151],"}":[-150,-150,-145,-136,-119,-89,231,259],"/":[-61,-56,37,140,241,344,447,550],"%":[-61,-60,40,163,31,-15,-16,2],"@":[-26,-88,-119,-130,-130,-119,-87,-35],"#":[-78,-78,57,-67,-67,57,125,155],"§":[-126,-146,-147,-146,-131,-100,-56,8]},"i":{"f":[-289,-289,-251,-152,155,363,363,586],"g":[-262,-283,-289,-289,-282,-259,-213,347],"j":[-288,-289,-276,-233,-161,17,208,514],"p":[-285,-283,-278,-277,-13,-4,36,108],"q":[-12,-285,-284,-277,-273,-271,63,235],"y":[-289,-287,-254,-198,-128,-46,48,163],"ý":[-289,-287,-254,-198,-128,-46,48,163],"ß":[-287,-287,-223,-7,-13,0,85,499],"J":[-198,-199,-187,-134,-27,190,433,611],"Q":[-160,-138,-168,-211,-253,-269,-269,-248],",":[-128,-128,-124,-115,-102,-85,-63,-31],";":[-128,-127,-117,-97,-70,-25,263,273],"„":[-128,-124,-102,-126,-128,-124,-102,-63],"‚":[-128,-128,-124,-115,-102,-85,-63,-31],"(":[-169,-215,-215,370,454,524,585,642],")":[-212,-193,-152,-106,-54,6,79,180],"[":[-199,-199,-199,-199,356,539,673,674],"]":[-199,-199,-199,-199,-80,113,306,498],"{":[-133,-149,-153,-151,391,598,668,687],"}":[-152,-149,-137,-114,-68,108,225,262],"/":[-61,-31,66,164,261,359,458,555],"@":[-86,-125,-136,-136,-129,-104,-59,99],"#":[-87,-39,-76,-74,32,116,138,314],"§":[-147,-147,-130,-91,-36,33,129,557]},"R":{"g":[-261,-282,-289,-290,-287,-268,-232,-169],"j":[-287,-287,-282,-267,-245,-216,-175,-103],"p":[-277,-275,-276,-277,-15,-10,16,68],"q":[36,-2,-14,-14,-286,-285,-284,-286],"y":[-283,-284,-270,-168,-32,104,238,356],"ý":[-283,-284,-270,-168,-32,104,238,356],"J":[-194,-200,-200,-195,-164,-106,-8,615],"Q":[74,9,-53,-135,-205,-242,-248,-246],",":[-153,-153,-150,-143,-132,-116,-95,-64],";":[-153,-153,-150,-143,-132,-116,-95,-64],"„":[-153,-150,-130,-90,-153,-151,-134,-97],"‚":[-153,-153,-150,-143,-132,-116,-95,-64],"(":[87,3,-64,-120,-167,-203,-214,-214],")":[-213,-214,-204,-167,-120,-63,5,90],"[":[-200,-200,-200,-200,-200,-200,-200,-200],"]":[-200,-200,-200,-200,-200,-200,-200,-200],"{":[257,231,-95,-123,-138,-146,-151,-152],"}":[-152,-151,-146,-138,-123,-95,231,257],"/":[-62,-58,28,132,235,339,442,546],"%":[-48,-48,22,147,30,-16,-17,0],"@":[-31,-95,-128,-139,-139,-128,-96,-44],"#":[-84,-84,39,-71,-71,48,117,139],"§":[-129,-147,-148,-146,-132,-104,-62,-2]},"I":{"f":[-290,-290,-261,-181,87,361,365,577],"g":[-264,-284,-290,-290,-282,-258,-208,346],"j":[-289,-290,-278,-239,-175,-28,173,365],"p":[-286,-284,-280,-280,-14,-7,31,103],"q":[-13,-287,-285,-279,-275,-273,48,227],"y":[-290,-289,-260,-206,-136,-54,42,157],"ý":[-290,-289,-260,-206,-136,-54,42,157],"ß":[-289,-289,-238,-29,-14,-7,63,494],"J":[-199,-200,-192,-146,-56,144,401,605],"Q":[-161,-140,-175,-220,-261,-276,-276,-250],",":[-140,-140,-136,-127,-114,-97,-74,-41],";":[-140,-139,-129,-111,-84,-40,256,269],"„":[-140,-136,-116,-138,-140,-135,-112,-72],"‚":[-140,-140,-136,-127,-114,-97,-74,-41],"(":[-176,-216,-216,362,452,525,587,641],")":[-214,-200,-162,-118,-67,-7,68,168],"[":[-200,-200,-200,-200,343,532,663,668],"]":[-199,-200,-200,-200,-106,91,289,487],"{":[-132,-149,-153,-153,381,590,665,683],"}":[-153,-151,-140,-119,-78,81,220,257],"/":[-61,-41,58,156,255,353,452,550],"@":[-92,-132,-143,-143,-135,-108,-61,101],"#":[-90,-48,-78,-77,20,109,125,310],"§":[-148,-148,-134,-99,-48,18,113,545]}}};
  function pasy(rez, ch, l, r, typ) {   // pásy obrysu (px), v = vrch alebo spodok v em písma
    var p = PROFILY[typ][rez] && PROFILY[typ][rez][ch];
    if (!p) return null;
    var n = p.length, w = (r - l) / n, out = [];
    for (var i = 0; i < n; i++) out.push({ l: l + i * w, r: l + (i + 1) * w, v: p[i] / 1000 });
    return out;
  }
  // priblíži sa text nad riadkom (vrchy, px) k prekážkam riadku nad ním na menej ako 0,05 em?
  function blizko(vrchy, prek, em) {
    var ok = V.okraj * em, medzera = Z.medzeraHore * em;
    return vrchy.some(function (q) {
      return prek.some(function (p) { return p.r > q.l - ok && p.l < q.r + ok && q.y < p.y + medzera; });
    });
  }

  function vyska(rez, ch) { var t = TAB[rez][ch]; return t ? t[0] : V.neznamaVyska; }
  function hlbka(rez, ch) { var t = TAB[rez][ch]; return t ? Math.max(0, -t[1]) : V.neznamaHlbka; }
  function rezPrvku(el) {
    var cs = getComputedStyle(el), s = cs.fontStyle, i = s === 'italic' || s === 'oblique', w = parseInt(cs.fontWeight, 10);
    return w >= 450 && w < 550 ? (i ? 'I' : 'R') : (i ? 'i' : 'r');   // 1.33: 500 = Medium (názov)
  }
  function biely(ch) { return /\s/.test(ch) || ch === '­'; }
  // obrys písmena vodorovne (px): poloha znaku z, veľkosť písma emc; neznámy znak = celá šírka znaku;
  // pri lomke (lom) aj jej rámik o presah širší ako znak
  function obrys(rez, ch, z, emc, lom) {   // z = poloha znaku { l, r } (začiatok a koniec)
    var t = TAB[rez][ch], o = t ? { l: z.l + t[2] * emc, r: z.l + t[3] * emc } : { l: z.l, r: z.r };
    if (lom) { o.l = Math.min(o.l, z.l - L.presah * emc); o.r = Math.max(o.r, z.r + L.presah * emc); }
    return o;
  }

  // ---------- presné polohy písmen (1.5) ----------
  // Obdĺžnik časti textového uzla (napríklad jedného znaku) vracia WebKit (Safari, iPhone) zaokrúhlený navonok
  // na celé px; obdĺžnik celého textového uzla na riadku je presný. Poloha písmena = začiatok úseku uzla na riadku
  // + šírka textu pred písmenom zmeraná písmom prvku (canvas, s vyrovnaním dvojíc ako na stránke); pri zarovnaní
  // do bloku sa rozdiel šírky rozdelí rovnomerne na medzery. Obdĺžnik znaku slúži len na zaradenie do riadku
  // a na kontrolu: ak sa začiatok písmena od neho líši o viac ako 1,5 px (iné písmo, ligatúra a pod.),
  // platí obdĺžnik (pri viac ako dvoch takých písmenách v úseku pre celý úsek).
  var meracie = null, sirky = {};
  function pismoPrvku(cs) { return (cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily).replace(/\s+/g, ' '); }
  function sirka(font, kern, s) {
    var c = font + '|' + kern + '|' + s;
    if (c in sirky) return sirky[c];
    if (!meracie) meracie = document.createElement('canvas').getContext('2d');
    meracie.font = font;
    if ('fontKerning' in meracie) meracie.fontKerning = kern;
    return (sirky[c] = meracie.measureText(s).width);
  }
  // polohy znakov textového uzla: out[j] = { l: začiatok, r: začiatok + šírka znaku, t, d: vrch a spodok riadku }
  function polohy(n) {
    var out = [], rng = document.createRange(), d = n.data, hrube = [];
    var cs = getComputedStyle(n.parentElement), font = pismoPrvku(cs), kern = cs.fontKerning === 'none' ? 'none' : 'normal';
    var em = parseFloat(cs.fontSize), ls = parseFloat(cs.letterSpacing) || 0;   // prestrkanie za každým znakom
    for (var j = 0; j < d.length; j++) {
      rng.setStart(n, j); rng.setEnd(n, j + 1);
      var rs = rng.getClientRects(); hrube.push(rs.length ? rs[0] : null);
    }
    rng.selectNodeContents(n);
    Array.prototype.forEach.call(rng.getClientRects(), function (f) {
      if (!(f.width > 0)) return;
      var idx = [], s = '';
      for (var j = 0; j < d.length; j++) {
        var r = hrube[j];
        if (!r) continue;
        var sy = (r.top + r.bottom) / 2;
        if (sy < f.top || sy > f.bottom) continue;          // iný riadok
        var ch = d.charAt(j);
        if (ch === '\u00AD') continue;                     // mäkký spojovník
        if (/\s/.test(ch)) { if (r.width < 0.1 * em) continue; ch = ' '; }   // zlúčená medzera nemá šírku
        idx.push(j); s += ch;
      }
      if (!idx.length) return;
      var ns = 0, q;
      for (q = 0; q < s.length; q++) if (s.charAt(q) === ' ') ns++;
      var navyse = ns ? (f.width - sirka(font, kern, s) - ls * s.length) / ns : 0;   // roztiahnutie medzery (zarovnanie do bloku)
      var vys = [], chyby = 0, m = 0;
      for (q = 0; q < s.length; q++) {
        var med = s.charAt(q) === ' ';
        if (med) m++;
        var x1 = f.left + sirka(font, kern, s.slice(0, q + 1)) + ls * (q + 1) + navyse * m;
        var x0 = x1 - sirka(font, kern, s.charAt(q)) - ls - (med ? navyse : 0);
        var r = hrube[idx[q]], zle = Math.abs(x0 - r.left) > 1.5;
        if (zle) chyby++;
        vys.push({ j: idx[q], l: zle ? r.left : x0, r: zle ? r.right : x1, t: r.top, d: r.bottom, ft: f.top });
      }
      vys.forEach(function (o) {
        if (chyby > 2) { o.l = hrube[o.j].left; o.r = hrube[o.j].right; }   // vrch úseku (ft) je presný vždy
        out[o.j] = o;
      });
    });
    return out;
  }

  // najbližší blokový predok (odsek, verš, nadpis)
  function blok(el) {
    for (var e = el.parentElement; e && e !== document.documentElement; e = e.parentElement) {
      if (e.classList && e.classList.contains('vers')) continue;   // 1.20: verš nie je blok pre vsuvku (riadky nad ňou sú v strofe)
      var d = getComputedStyle(e).display;
      if (d !== 'inline' && d !== 'contents' && d.indexOf('inline-') !== 0) return e;
    }
    return document.body;
  }

  // ---------- sadzba v priestore (1.20, ako modul príspevkov 1.27; 1.21 užšia obrazovka) ----------
  // pole: šírka textového poľa príspevku v em (710 / 38); medzera: šírka medzery EB Garamond v em
  // uzke (1.21, Michael Hock 29. 11. 2026): keď je text užší ako pole, pole je široké ako text; najprv sa skráti
  // odstup okraja (najmenej odstupMin), potom sa zmenší písmo (--sadzba-mierka na článku), pri texte s okrajom
  // najviac na mierkaMin (potom sa verš zalomí pred okrajom); medzera stĺpca sa neskracuje
  var SADZBA = { medzera: 0.2, schod: 2, stlpec: 0.5, okraj: { velkost: 0.7, odstup: 1 }, pole: 710 / 38,
    uzke: { odstupMin: 0.5, mierkaMin: 0.85, rezerva: 0.002 } };   // rezerva (1.23): časť šírky textu, ktorá ostane voľná
  var infoSadzby = typeof WeakMap === 'function' ? new WeakMap() : null;
  function emPrvku(el) { return parseFloat(getComputedStyle(el).fontSize); }
  function clanok(el, koren) { return (el.closest && el.closest('article')) || (koren && koren.nodeType === 1 ? koren : document.body); }
  // obdĺžniky textu verša (px okna) bez okraja, vsuviek a náhrad, bez bielych znakov na krajoch textových uzlov
  function textVersa(v) {
    var out = [], tw = document.createTreeWalker(v, NodeFilter.SHOW_TEXT, null), n;
    while ((n = tw.nextNode())) {
      var p = n.parentElement, mimo = p && p.closest('.okraj, ins.vsuvka');
      if (mimo && v.contains(mimo)) continue;
      var t = n.nodeValue, a = 0, b = t.length;
      while (a < b && /\s/.test(t.charAt(a))) a++;
      while (b > a && /\s/.test(t.charAt(b - 1))) b--;
      if (a >= b) continue;
      var r = document.createRange(); r.setStart(n, a); r.setEnd(n, b);
      Array.prototype.forEach.call(r.getClientRects(), function (q) { if (q.width > 0) out.push(q); });
    }
    return out;
  }
  function koniecVersa(v) {   // pravý okraj textu na poslednom riadku verša (px okna) alebo null
    var rs = textVersa(v);
    if (!rs.length) return null;
    var dol = Math.max.apply(null, rs.map(function (q) { return q.bottom; }));
    return Math.max.apply(null, rs.filter(function (q) { return q.bottom > dol - 1; }).map(function (q) { return q.right; }));
  }
  function versOkraja(o) { return o.closest('.vers') || o.parentElement; }
  function sadzba(koren) {
    if (!koren.querySelectorAll) return;
    function q(sel) { var x = Array.prototype.slice.call(koren.querySelectorAll(sel)); if (koren.matches && koren.matches(sel)) x.unshift(koren); return x; }
    // 1.21: mierka z predchádzajúceho behu sa zruší (aj keď text medzitým stĺpce ani okraj stratil)
    var stare = q('article');
    if (koren.closest) { var kc = koren.closest('article'); if (kc && stare.indexOf(kc) < 0) stare.push(kc); }
    if ((koren === document || koren === document.body) && document.body) stare.push(document.body);
    stare.forEach(function (c) { if (c.style && c.style.getPropertyValue('--sadzba-mierka')) c.style.removeProperty('--sadzba-mierka'); });
    var schody = q('.vers.schod'), stlpce = q('.stlpec'), okraje = q('.okraj');
    if (!schody.length && !stlpce.length && !okraje.length) return;
    // skupiny podľa článku: stĺpce a okraj sa zarovnávajú v celom článku
    var skupiny = [];
    function skupina(el) {
      var c = clanok(el, koren);
      for (var i = 0; i < skupiny.length; i++) if (skupiny[i].c === c) return skupiny[i];
      var g = { c: c, verse: [], okraje: [] }; skupiny.push(g); return g;
    }
    stlpce.forEach(function (m) {
      var v = m.closest('.vers') || m.parentElement, g = skupina(m), x = null;
      for (var i = 0; i < g.verse.length; i++) if (g.verse[i].v === v) x = g.verse[i];
      if (!x) { x = { v: v, ms: [] }; g.verse.push(x); }
      x.ms.push(m);
    });
    okraje.forEach(function (o) { skupina(o).okraje.push(o); });
    // východiskový stav (merať treba bez predchádzajúcich hodnôt)
    function vychodisko() {
      schody.forEach(function (v) { v.style.setProperty('--schod', '0em'); });
      stlpce.forEach(function (m) { m.style.setProperty('--stlpec', '0px'); });
      okraje.forEach(function (o) {
        o.style.setProperty('--okraj-l', '0px'); o.style.setProperty('--okraj-r', '-100em');   // pri meraní nezaberá miesto v riadku
        var v = o.closest('.vers'); if (v) v.style.removeProperty('--vers-max');
      });
    }
    function sirkaTextu(g) {   // šírka textu (px) a veľkosť písma veršov skupiny
      var vs = g.verse.map(function (x) { return x.v; }).concat(g.okraje.map(versOkraja));
      return { w: Math.min.apply(null, vs.map(function (v) { return v.getBoundingClientRect().width; })), em: emPrvku(vs[0]) };
    }
    // 1. stĺpce: n-tá značka v celom článku na jednom mieste
    function rozlozStlpce() {
      skupiny.forEach(function (g) {
        var X = 0;
        for (var k = 0; g.verse.some(function (x) { return x.ms.length > k; }); k++) {
          var cast = g.verse.filter(function (x) { return x.ms.length > k; }).map(function (x) {
            var em = emPrvku(x.v);
            return { m: x.ms[k], x: x.ms[k].getBoundingClientRect().left - x.v.getBoundingClientRect().left, em: em };
          });
          X = Math.max.apply(null, cast.map(function (c) { return c.x; })) + SADZBA.stlpec * cast[0].em;
          cast.forEach(function (c) { c.m.style.setProperty('--stlpec', ((X - c.x) / c.em).toFixed(4) + 'em'); });
        }
      });
    }
    // 2. schod (1.32): tabulátor – úroveň × SADZBA.schod em od ľavého okraja textu (data-schod, bez atribútu 1), aj v prvom verši
    function rozlozSchody() {
      schody.forEach(function (v) {
        var n = parseInt(v.getAttribute('data-schod'), 10);
        v.style.setProperty('--schod', ((n >= 1 ? Math.min(n, 9) : 1) * SADZBA.schod) + 'em');
      });
    }
    // 3. okraj: stĺpec pri pravom okraji poľa (g.pole em od začiatku verša), zarovnaný podľa najširšieho okraja v článku
    function rozlozOkraje() {
      skupiny.forEach(function (g) {
        if (!g.okraje.length) return;
        var wMax = Math.max.apply(null, g.okraje.map(function (o) { return o.getBoundingClientRect().width; }));
        var miery = g.okraje.map(function (o) {
          var v = versOkraja(o), em = emPrvku(v), X = g.pole * em - wMax;
          v.style.setProperty('--vers-max', ((X - g.odstup * em) / em).toFixed(4) + 'em');
          return { o: o, v: v, X: X };
        });
        miery.forEach(function (m) {
          var r = m.o.getBoundingClientRect(), emO = emPrvku(m.o), l = m.X - (r.left - m.v.getBoundingClientRect().left);
          m.o.style.setProperty('--okraj-l', (l / emO).toFixed(4) + 'em');
          m.o.style.setProperty('--okraj-r', (-(l + r.width) / emO).toFixed(4) + 'em');
        });
      });
    }
    // 0. (1.21) potrebná šírka: verše sa merajú nezalomené (stĺpce a schody rozložené), v em písma veršov
    function zmeraj(zoznam) {
      vychodisko();
      zoznam.forEach(function (g) { var s = sirkaTextu(g); g.w = s.w; g.em = s.em; });
      var verse = q('.vers'), ws = verse.map(function (v) { return v.style.whiteSpace; });
      verse.forEach(function (v) { v.style.whiteSpace = 'nowrap'; });
      rozlozStlpce(); rozlozSchody();
      zoznam.forEach(function (g) {
        var em = g.em, m = { c: 0, a: -1, b: 0, prazdny: false, ok: g.okraje.length > 0 };
        g.verse.forEach(function (x) {   // verš so stĺpcami: celý riadok
          var k = koniecVersa(x.v); if (k !== null) m.c = Math.max(m.c, (k - x.v.getBoundingClientRect().left) / em);
        });
        g.okraje.forEach(function (o) {   // verš s okrajom: text verša + odstup + najširší okraj
          var v = versOkraja(o), k = koniecVersa(v);
          m.b = Math.max(m.b, o.getBoundingClientRect().width / em);
          if (k === null) m.prazdny = true; else m.a = Math.max(m.a, (k - v.getBoundingClientRect().left) / em);
        });
        g.m = m;
      });
      verse.forEach(function (v, i) { v.style.whiteSpace = ws[i]; });
    }
    function potreba(m, o) {
      var p = m.c;
      if (m.ok) { if (m.a >= 0) p = Math.max(p, m.a + o + m.b); if (m.prazdny) p = Math.max(p, m.b); }
      return p;
    }
    zmeraj(skupiny);
    skupiny.forEach(function (g) {
      var m = g.m, U = SADZBA.uzke, W = g.w / g.em, Wr = W * (1 - U.rezerva), od = SADZBA.okraj.odstup, s = 1;
      if (W < SADZBA.pole && potreba(m, od) > Wr) {   // užší text: najprv odstup okraja, potom písmo (1.23: s rezervou)
        if (m.ok && m.a >= 0) od = Math.max(U.odstupMin, Math.min(od, Wr - m.a - m.b));
        var P = Math.min(potreba(m, od), SADZBA.pole);   // viac ako pole príspevku sa nezmenšuje (to sa zalomí aj v príspevku)
        if (P > Wr) s = Math.max(Wr / P, W / SADZBA.pole);   // nikdy menej ako zmenšenie celého poľa
        if (m.ok) s = Math.max(s, U.mierkaMin);       // text s okrajom: najviac na mierkaMin, potom sa verš zalomí pred okrajom
        s = Math.min(1, s);
      }
      g.odstup = od; g.mierka = s; g.potreba = potreba(m, od); g.sirka = W; g.doladenie = 0; g.em0 = g.em;
      if (s < 1) g.c.style.setProperty('--sadzba-mierka', s.toFixed(4));
    });
    // 1.–3. rozloženie pri konečnom písme (ak web mierku nepoužije, písmo ostane a verše s okrajom sa zalomia)
    function rozloz() {
      vychodisko();
      skupiny.forEach(function (g) { var s = sirkaTextu(g); g.pole = Math.min(SADZBA.pole, s.w / s.em); });
      rozlozStlpce(); rozlozSchody(); rozlozOkraje();
    }
    rozloz();
    // 4. (1.22) kontrola pri konečnom písme: prehliadač môže pri menšom písme merať inak (WebKit zaokrúhľuje šírky),
    // preto sa zmenšený text zmeria znova; ak ostane menej ako polovica rezervy, skráti sa odstup a doladí mierka (najviac dvakrát)
    for (var kolo = 0; kolo < 2; kolo++) {
      var zmensene = skupiny.filter(function (g) { return g.mierka < 1; });
      if (!zmensene.length) break;
      zmeraj(zmensene);
      var zmena = false;
      zmensene.forEach(function (g) {
        var m = g.m, U = SADZBA.uzke, Wf = Math.min(SADZBA.pole, g.w / g.em), od = g.odstup, s = g.mierka;
        if (Math.abs(g.em / g.em0 - g.mierka) > 0.02) return;   // CSS mierku nepoužíva: písmo sa nezmenšilo, nie je čo dolaďovať
        var Wr = Wf * (1 - U.rezerva);
        if (potreba(m, od) <= Wf * (1 - U.rezerva / 2)) return;   // ostala aspoň polovica rezervy
        if (m.ok && m.a >= 0) od = Math.max(U.odstupMin, Math.min(od, Wr - m.a - m.b));
        var P = potreba(m, od);
        if (P > Wr) {
          var s2 = Math.max(s * Wr / P, g.sirka / SADZBA.pole);   // nie menej ako zmenšenie celého poľa
          if (m.ok) s2 = Math.max(s2, U.mierkaMin);
          s = Math.min(s, s2);
        }
        if (od !== g.odstup || s !== g.mierka) {
          g.odstup = od; g.mierka = s; g.doladenie++; zmena = true;
          g.c.style.setProperty('--sadzba-mierka', s.toFixed(4));
        }
      });
      rozloz();   // aj bez zmeny: meranie zrušilo rozloženie
      if (!zmena) break;
    }
    if (infoSadzby) skupiny.forEach(function (g) {
      infoSadzby.set(g.c, { mierka: +g.mierka.toFixed(4), odstup: +g.odstup.toFixed(4), potreba: +g.potreba.toFixed(3),
        sirka: +g.sirka.toFixed(3), pole: +g.pole.toFixed(3), stlpce: g.verse.length > 0, okraj: g.okraje.length > 0,
        doladenie: g.doladenie });
    });
  }
  // 1.21: výsledok poslednej sadzby článku (alebo null): mierka písma, odstup okraja v em, potrebná šírka a šírka
  // textu v em pri pôvodnom písme, pole v em pri konečnom písme
  function sadzbaInfo(c) { return infoSadzby && c ? infoSadzby.get(c) || null : null; }

  // ---------- prečiarknuté znamienko (1.17) ----------
  // pásy obrysu znaku ako obdĺžniky { l, r, v } v px (atrament od základnej línie po vrch v nad ňou); z = { ch, rez, x0, w, em }
  function prekazkyZnaku(z) {
    if (biely(z.ch)) return [];
    var t = TAB[z.rez] && TAB[z.rez][z.ch];
    if (!t) return [{ l: z.x0, r: z.x0 + z.w, v: V.neznamaVyska * z.em }];
    var l = z.x0 + t[2] * z.em, r = z.x0 + t[3] * z.em, p = pasy(z.rez, z.ch, l, r, 'h');
    if (!p) return [{ l: l, r: r, v: t[0] * z.em }];
    return p.map(function (q) { return { l: q.l, r: q.r, v: q.v * z.em }; });
  }
  // čiara cez znamienko (px, y nad základnou líniou): { tvar: 'ciara', x0, x1, y } alebo { tvar: 'lomka', ax, ay, bx, by };
  // rovnaký výpočet ako v module 1.26
  function ciaraZnamienka(z, pred, za) {
    var em = z.em, k = em / 1000, susedia = [pred, za].filter(Boolean);
    var tl = ZNAMIENKA_LOMKA[z.rez] && ZNAMIENKA_LOMKA[z.rez][z.ch];
    if (tl) return lomkaZnamienka(z, pred, za, tl);
    var t = ZNAMIENKA[z.rez] && ZNAMIENKA[z.rez][z.ch];
    if (!t) return null;
    var mx0 = z.x0 + t[0] * k, mx1 = z.x0 + t[1] * k, stred = (mx0 + mx1) / 2;
    var x0 = z.x0 + t[2] * k, x1 = z.x0 + t[3] * k, y = t[4] * k;
    var dole = y - (ZN.hrubka / 2 + ZN.medzeraZvisle) * em;
    susedia.forEach(function (s) {
      prekazkyZnaku(s).forEach(function (q) {
        if (q.v < dole) return;
        if (q.r <= stred) x0 = Math.max(x0, q.r + ZN.odstup * em);
        else if (q.l >= stred) x1 = Math.min(x1, q.l - ZN.odstup * em);
      });
    });
    return { tvar: 'ciara', x0: Math.min(x0, mx0), x1: Math.max(x1, mx1), y: y };
  }
  // opačná lomka (1.25): od časti v rámiku znamienka sa konce predĺžia po krokoch 1/64 dĺžky, kým je každý bod od
  // atramentu susedných znakov aspoň hrúbka/2 + odstup (vlastné písmeno je už v tabuľke). Vyššia lomka (1.26): pri ľ
  // a ď, keď sa bežná lomka nedá predĺžiť nadol ani o polovicu (prekáža jej znak za písmenom) a znak za písmenom je
  // v rovnakom reze a veľkosti a nie je v zozname nie tabuľky ZNAMIENKA_VYSSIE, platí vyššia lomka z tabuľky
  // (od znaku pred písmenom aspoň hrúbka/2 + odstupVyssie, inak bežná lomka).
  function lomkaZnamienka(z, pred, za, t) {
    var Zn = ZN, em = z.em, k = em / 1000, susedia = [pred, za].filter(Boolean);
    var mx0 = z.x0 + t[0] * k, mx1 = z.x0 + t[1] * k, my0 = t[2] * k, my1 = t[3] * k;
    var ax = z.x0 + t[4] * k, ay = t[5] * k, bx = z.x0 + t[6] * k, by = t[7] * k, dx = bx - ax, dy = by - ay;
    var tm0 = Math.max(0, (mx0 - ax) / dx, (my1 - ay) / dy), tm1 = Math.min(1, (mx1 - ax) / dx, (my0 - ay) / dy);
    function volno(prek, lim, x, y) {
      for (var i = 0; i < prek.length; i++) {
        var q = prek[i], ex = Math.max(q.l - x, 0, x - q.r), ey = Math.max(y - q.v, 0);
        if (Math.sqrt(ex * ex + ey * ey) < lim) return false;
      }
      return true;
    }
    var prek = [], lim = (Zn.hrubka / 2 + Zn.odstup) * em;
    susedia.forEach(function (s) { prek = prek.concat(prekazkyZnaku(s)); });
    function v(u) { return volno(prek, lim, ax + u * dx, ay + u * dy); }
    var u0 = tm0, u1 = tm1, N = 64, u;
    for (u = tm0 - 1 / N; u >= 0 && v(u); u -= 1 / N) u0 = u;
    if (u < 0 && v(0)) u0 = 0;
    for (u = tm1 + 1 / N; u <= 1 && v(u); u += 1 / N) u1 = u;
    if (u > 1 && v(1)) u1 = 1;
    var tv = ZNAMIENKA_VYSSIE[z.rez] && ZNAMIENKA_VYSSIE[z.rez][z.ch];
    if (tv && za && u1 - tm1 < (1 - tm1) / 2 && za.rez === z.rez && Math.abs(za.em - em) < 0.01 * em &&
        !!(TAB[za.rez] && TAB[za.rez][za.ch]) && tv[4].indexOf(za.ch) < 0) {
      var cx = z.x0 + tv[0] * k, cy = tv[1] * k, ex = z.x0 + tv[2] * k, ey = tv[3] * k, ok = true;
      var pp = pred ? prekazkyZnaku(pred) : [], lim2 = (Zn.hrubka / 2 + Zn.odstupVyssie) * em;
      for (u = 0; u <= 1 && ok; u += 1 / N) ok = volno(pp, lim2, cx + u * (ex - cx), cy + u * (ey - cy));
      if (ok) return { tvar: 'lomka', ax: cx, ay: cy, bx: ex, by: ey, vyssia: true };
    }
    return { tvar: 'lomka', ax: ax + u0 * dx, ay: ay + u0 * dy, bx: ax + u1 * dx, by: ay + u1 * dy };
  }
  // susedný znak v bloku pred (smer -1) alebo za (+1) znakom j uzla n: text vsuviek sa preskakuje (okrem vsuvky,
  // v ktorej znak je), rovnako medzera za vsuvkou na začiatku riadku; vráti { ch, rez, x0, w, em, t } alebo null
  function susednyZnak(n, j, smer, b, ins, pol) {
    var tw = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, null), m = n, q = j + smer;
    tw.currentNode = n;
    for (;;) {
      if (q >= 0 && q < m.data.length) {
        var ch = m.data.charAt(q);
        if (ch === '\u00AD') { q += smer; continue; }
        if (biely(ch)) return null;
        var pz = pol(m)[q];
        if (!pz) return null;
        var pe = m.parentElement, em = parseFloat(getComputedStyle(pe).fontSize);
        return { ch: ch, rez: rezPrvku(pe), x0: pz.l, w: pz.r - pz.l, em: em, t: pz.t };
      }
      m = smer < 0 ? tw.previousNode() : tw.nextNode();
      if (!m) return null;
      var p = m.parentElement;
      if (!p || (p.closest('ins.vsuvka') || null) !== ins || p.closest('.vsuvka-medzera')) { q = -1; if (smer > 0) q = m.data.length; continue; }
      q = smer < 0 ? m.data.length - 1 : 0;
    }
  }
  function znamienka(koren) {
    var prvky = koren.querySelectorAll ? Array.prototype.slice.call(koren.querySelectorAll('.preciarknute-znamienko')) : [];
    if (koren.matches && koren.matches('.preciarknute-znamienko')) prvky.unshift(koren);
    var cache = [];
    function pol(m) {
      for (var i = 0; i < cache.length; i++) if (cache[i].n === m) return cache[i].p;
      var pp = polohy(m); cache.push({ n: m, p: pp }); return pp;
    }
    prvky.forEach(function (el) {
      el.__pz = null;
      var tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), najdene = null;
      for (var n = tw.nextNode(); n && !najdene; n = tw.nextNode())
        for (var j = 0; j < n.data.length; j++) if (ZNAMIENKA.r[n.data.charAt(j)] || ZNAMIENKA_LOMKA.r[n.data.charAt(j)]) { najdene = { n: n, j: j }; break; }
      var emEl = parseFloat(getComputedStyle(el).fontSize) || 16;
      if (!najdene) { el.style.setProperty('--pz-w', '0em'); return; }
      var n0 = najdene.n, pe = n0.parentElement, z = pol(n0)[najdene.j];
      if (!z) { el.style.setProperty('--pz-w', '0em'); return; }
      var em = parseFloat(getComputedStyle(pe).fontSize), ins = pe.closest('ins.vsuvka'), b = ins || blok(el);
      var zn = { ch: n0.data.charAt(najdene.j), rez: rezPrvku(pe), x0: z.l, w: z.r - z.l, em: em };
      var a = susednyZnak(n0, najdene.j, -1, b, ins, pol), c = susednyZnak(n0, najdene.j, 1, b, ins, pol), ok = 0.1 * em;
      if (a && (Math.abs(a.t - z.t) > 1 || Math.abs(a.x0 + a.w - zn.x0) > ok)) a = null;   // iný riadok alebo medzera
      if (c && (Math.abs(c.t - z.t) > 1 || Math.abs(zn.x0 + zn.w - c.x0) > ok)) c = null;
      var ci = ciaraZnamienka(zn, a, c);
      if (!ci) { el.style.setProperty('--pz-w', '0em'); return; }
      var re = el.getBoundingClientRect();
      // stredová čiara: konce (px od ľavého okraja prvku, výška nad základnou líniou)
      var k0 = ci.tvar === 'ciara' ? { x: ci.x0, y: ci.y } : { x: ci.ax, y: ci.ay }, k1 = ci.tvar === 'ciara' ? { x: ci.x1, y: ci.y } : { x: ci.bx, y: ci.by };
      var dl = Math.hypot(k1.x - k0.x, k1.y - k0.y), uhol = Math.atan2(k0.y - k1.y, k1.x - k0.x) * 180 / Math.PI;
      el.style.setProperty('--pz-x', (((k0.x + k1.x) / 2 - re.left) / emEl).toFixed(4) + 'em');
      el.style.setProperty('--pz-w', (dl / emEl).toFixed(4) + 'em');
      el.style.setProperty('--pz-y', ((k0.y + k1.y) / 2 / emEl).toFixed(4) + 'em');
      el.style.setProperty('--pz-u', uhol.toFixed(3) + 'deg');
      // poloha voči prvku (po posune stránky platí ďalej): konce čiary, riadok znaku, em textu (hrúbka 0,05 em textu)
      var emT = ins ? parseFloat(getComputedStyle(ins.parentElement).fontSize) : em, hr = ZN.hrubka * emT;
      var sx = ci.tvar === 'lomka' ? hr / 2 * Math.abs(k1.y - k0.y) / dl : 0;
      el.__pz = { tvar: ci.tvar, dx0: k0.x - re.left, y0: k0.y, dx1: k1.x - re.left, y1: k1.y, l: Math.min(k0.x, k1.x) - sx - re.left, r: Math.max(k0.x, k1.x) + sx - re.left,
                  h: Math.max(k0.y, k1.y) + hr / 2, dt: z.t - re.top, dd: z.d - re.top, ft: z.ft != null ? z.ft - re.top : null, em: em, emT: emT, rez: zn.rez, vsuvka: !!ins };
    });
  }
  // poloha čiary prečiarknutého znamienka v px okna: { tvar ('ciara' | 'lomka'), x0, y0, x1, y1 (konce stredovej čiary,
  // ľavý a pravý), hrubka, dlzka, em, vsuvka } alebo null
  function znamienkoInfo(el) {
    var q = el && el.__pz;
    if (!q) return null;
    var re = el.getBoundingClientRect(), hr = ZN.hrubka * q.emT;
    // základná línia: vrch riadku znaku + výška písma nad základnou líniou (ako pri lomke)
    var zakl = (q.ft != null ? re.top + q.ft : re.top + q.dt) + (q.vsuvka ? Math.round(VYSKA_PISMA * q.em) : nadLiniouPx(el, q.em));   // 1.26: zmeraná
    return { tvar: q.tvar, x0: re.left + q.dx0, y0: zakl - q.y0, x1: re.left + q.dx1, y1: zakl - q.y1, hrubka: hr,
             dlzka: Math.hypot(q.dx1 - q.dx0, q.y1 - q.y0), em: q.emT, vsuvka: q.vsuvka };
  }

  // polohy písmen bloku (bez textu vsuviek)
  function znaky(b) {
    var out = [];
    var tw = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, null);
    for (var n = tw.nextNode(); n; n = tw.nextNode()) {
      var p = n.parentElement;
      if (!p || p.closest('ins.vsuvka')) continue;
      var rez = rezPrvku(p), emc = parseFloat(getComputedStyle(p).fontSize), pol = polohy(n);
      for (var j = 0; j < n.data.length; j++) {
        var ch = n.data.charAt(j), z = pol[j];
        if (biely(ch) || !z) continue;
        var zh = vyska(rez, ch), zl = hlbka(rez, ch), lom = p.closest('.lomka');
        lom = lom && lom.__lomka && lom.__lomka.ch === ch ? lom : null;
        if (lom) {   // lomka siaha nad aj pod znak
          zh = Math.max(zh, lom.__lomka.cy + lom.__lomka.pol); zl = Math.max(zl, lom.__lomka.pol - lom.__lomka.cy);
        }
        var ob = obrys(rez, ch, z, emc, lom), ob0 = lom ? obrys(rez, ch, z, emc, null) : ob;
        out.push({ l: ob.l, r: ob.r, t: z.t, d: z.d, ch: ch, rez: rez, h: zh, hl: zl, lom: !!lom,
                   ol: ob0.l, or: ob0.r, lomEl: lom });   // 1.10: obrys písmena bez lomky a prvok lomky
      }
    }
    // 1.17: čiara prečiarknutého znamienka siaha do strán za znamienko: plochý obrys vo výške jej vrchu
    Array.prototype.forEach.call(b.querySelectorAll('.preciarknute-znamienko'), function (el) {
      var q = el.__pz;
      if (!q || q.vsuvka) return;
      var re = el.getBoundingClientRect();
      out.push({ l: re.left + q.l, r: re.left + q.r, t: re.top + q.dt, d: re.top + q.dd, ch: '', rez: q.rez,
                 h: q.h / q.em, hl: 0, lom: false, ol: re.left + q.l, or: re.left + q.r, lomEl: null });
    });
    // 1.26: znak „píše sa oddelene“: zvislá čiara 0,95 em nad a 0,25 em pod základnou líniou
    Array.prototype.forEach.call(b.querySelectorAll('.oddelene'), function (el) {
      if (el.closest('ins.vsuvka')) return;
      var re = el.getClientRects()[0], em = parseFloat(getComputedStyle(el).fontSize), hr = OD.hrubka * em;
      if (!re) return;
      var xc = re.left + (el.__od || 0) * em;
      out.push({ l: xc - hr / 2, r: xc + hr / 2, t: re.top, d: re.bottom, ch: '', rez: 'r',
                 h: OD.hore, hl: OD.dole, lom: false, ol: xc - hr / 2, or: xc + hr / 2, lomEl: null });
    });
    return out;
  }

  function v(el, ins) { return el && ins.contains(el) && el !== ins ? el : null; }
  function zhoda(a, b, ok) { return a.r > b.l - ok && a.l < b.r + ok; }

  // prekážky nad riadkom so základnou líniou zakl: dolné okraje písmen, stríšok, podčiarknutí a krúžkov (px)
  function prekazky(bloky, zakl, em) {
    var out = [];
    bloky.forEach(function (zaz) {
      zaz.z.forEach(function (z) {
        var zb = z.d - POD * em;   // základná línia písmena
        if (!(zb < zakl - 0.5 * em)) return;
        var pd = !z.lom && pasy(z.rez, z.ch, z.l, z.r, 'd');   // dolný ťah po pásoch obrysu (1.8)
        if (pd) pd.forEach(function (q) { out.push({ l: q.l, r: q.r, y: zb - q.v * em }); });
        else out.push({ l: z.l, r: z.r, y: zb + z.hl * em });
      });
      Array.prototype.forEach.call(zaz.b.querySelectorAll('ins.vsuvka'), function (o) {
        var cs = getComputedStyle(o), ko = parseFloat(cs.getPropertyValue('--k')) || V.velkost;
        var bo = parseFloat(cs.getPropertyValue('--b')) || V.max, bx = o.getBoundingClientRect();
        var zo = bx.top + bo * em + 0.8545 * ko * em, stred = (bx.left + bx.right) / 2;
        if (zo < zakl - 0.5 * em && !nahradaVsuvky(o)) out.push({ l: stred - 0.18 * em, r: stred + 0.18 * em, y: zo + 0.255 * em });
      });
      Array.prototype.forEach.call(zaz.b.querySelectorAll('.podciarknute, .zakruzkovane'), function (o) {
        if (o.closest('ins.vsuvka')) return;
        var kruh = o.classList.contains('zakruzkovane');
        Array.prototype.forEach.call(o.getClientRects(), function (r) {
          if (r.bottom - POD * em < zakl - 0.5 * em) out.push({ l: r.left, r: r.right, y: kruh ? r.bottom : r.bottom - (POD - 0.2) * em });
        });
      });
    });
    return out;
  }

  // lomka: prečiarknutie s jediným viditeľným znakom (okrem okrúhlych) dostane triedu „lomka“ a tvar.
  // Jedno prečiarknutie je jeden prvok .preciarknute, s alebo del – alebo od 1.12 všetky prvky s rovnakým atribútom
  // data-skrt v tom istom bloku (ako vlastnosť skrt v module príspevkov), keď ho editor stavia po úsekoch.
  // ---------- stráž lomky (1.34, od 1.35 s návratom na zmeranú hodnotu) ----------
  // Safari (iPad, iPhone, Mac) nechal ::after lomky na starom mieste, keď sa v jej bloku zmenil iný prvok (animácia vsuvky).
  // Pri každej zmene triedy alebo štýlu v bloku (okrem štýlu samotnej lomky) sa --lomka-x posunie o 0,0001 em, rozloženie
  // sa prepočíta a hodnota sa vráti na zmeranú – hneď v MutationObserveri, ešte pred vykreslením snímku. Každý blok sa sleduje raz.
  var strazeneBloky = typeof WeakSet === 'function' ? new WeakSet() : null;
  function umiestniLomky(ls) {
    var hotove = [], i;
    for (i = 0; i < ls.length; i++) {
      var x = ls[i].__lomkaX;
      if (!x) continue;
      ls[i].style.setProperty('--lomka-x', (parseFloat(x) + 0.0001).toFixed(4) + 'em');
      hotove.push(ls[i]);
    }
    if (!hotove.length) return;
    hotove[0].getBoundingClientRect();   // rozloženie s posunutou hodnotou (Safari lomku umiestni znova)
    for (i = 0; i < hotove.length; i++) hotove[i].style.setProperty('--lomka-x', hotove[i].__lomkaX);
  }
  function strazLomku(el) {
    if (!strazeneBloky || typeof MutationObserver !== 'function') return;
    var b = blok(el);
    if (!b || strazeneBloky.has(b)) return;
    strazeneBloky.add(b);
    new MutationObserver(function (zaznamy) {
      for (var i = 0; i < zaznamy.length; i++) {
        var t = zaznamy[i].target;
        if (!(zaznamy[i].attributeName === 'style' && t.classList && t.classList.contains('lomka'))) { umiestniLomky(b.querySelectorAll('.lomka')); return; }
      }
    }).observe(b, { attributes: true, subtree: true, attributeFilter: ['class', 'style'] });
  }
  function zrusLomku(el) {
    if (!el.classList.contains('lomka')) return;
    el.classList.remove('lomka'); el.__lomka = null; el.__lomkaZ = null; el.__lomkaX = null;
    ['--lomka-x', '--lomka-s', '--lomka-y', '--lomka-v'].forEach(function (q) { el.style.removeProperty(q); });
  }
  function lomky(koren) {
    var prvky = koren.querySelectorAll ? Array.prototype.slice.call(koren.querySelectorAll('.preciarknute, s, del')) : [];
    if (koren.matches && koren.matches('.preciarknute, s, del')) prvky.push(koren);
    var rng = document.createRange();
    // skupiny: prvok bez data-skrt sám; prvky s rovnakým data-skrt v tom istom bloku spolu (1.12)
    var skupiny = [], kluce = [], zmerane = [];
    prvky.forEach(function (el) {
      var k = el.getAttribute('data-skrt');
      if (k == null || k === '') { skupiny.push([el]); return; }
      var b = blok(el);
      for (var q = 0; q < kluce.length; q++) if (kluce[q].k === k && kluce[q].b === b) { kluce[q].sk.push(el); return; }
      var sk = [el]; kluce.push({ k: k, b: b, sk: sk }); skupiny.push(sk);
    });
    skupiny.forEach(function (sk) {
      var najdene = null, pocet = 0, uzly = [];
      sk.forEach(function (el) {
        var tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
        for (var n = tw.nextNode(); n; n = tw.nextNode()) {
          if (uzly.indexOf(n) >= 0) continue;   // vnorené prvky tej istej skupiny sa nepočítajú dvakrát
          uzly.push(n);
          for (var j = 0; j < n.data.length; j++) if (!biely(n.data.charAt(j))) { pocet++; najdene = { n: n, j: j, ch: n.data.charAt(j) }; }
        }
      });
      var el = null;
      if (pocet === 1 && L.vynimky.indexOf(najdene.ch) < 0) {
        // lomku dostane najvnútornejší prvok skupiny, v ktorom je znak
        sk.forEach(function (e) { if (e.contains(najdene.n) && (!el || el.contains(e))) el = e; });
      }
      sk.forEach(function (e) { if (e !== el) zrusLomku(e); });
      if (!el) return;
      el.classList.add('lomka');
      var tv = tvarLomky(TAB[rezPrvku(najdene.n.parentElement)][najdene.ch]);
      tv.ch = najdene.ch; el.__lomka = tv;
      var z = polohy(najdene.n)[najdene.j], re = el.getBoundingClientRect();
      if (!z) { rng.setStart(najdene.n, najdene.j); rng.setEnd(najdene.n, najdene.j + 1); var rz = rng.getBoundingClientRect(); z = { l: rz.left, r: rz.right }; }
      el.__lomkaZ = { l: z.l, r: z.r, base: z.ft != null ? z.ft + nadLiniouPx(najdene.n.parentElement, parseFloat(getComputedStyle(najdene.n.parentElement).fontSize)) : null };   // 1.26: zmeraná
      // od 1.13 v em prvku (pri tlači s inou veľkosťou písma ostane lomka na znaku); do 1.12 v px
      var emL = parseFloat(getComputedStyle(el).fontSize) || 16;
      el.__lomkaX = ((z.l - re.left) / emL).toFixed(4) + 'em';
      zmerane.push(el);   // 1.35: --lomka-x nastaví umiestniLomky po meraní všetkých skupín
      strazLomku(el);   // 1.34
      el.style.setProperty('--lomka-s', ((z.r - z.l) / emL).toFixed(4) + 'em');
      el.style.setProperty('--lomka-y', (tv.cy + tv.pol).toFixed(4) + 'em');
      el.style.setProperty('--lomka-v', (2 * tv.pol).toFixed(4) + 'em');
    });
    umiestniLomky(zmerane);   // 1.35: cez +0,0001 em na zmeranú hodnotu – Safari lomku pri každom uprav() umiestni znova
  }

  // ---------- delenie slova na slabiky (oblúčiky, zápis [slabiky: …]); rovnaký kód je v module aj v skripte webu ----------
  // Slovo = len písmená. Jadro slabiky: samohláska, dvojhláska (ia, ie, iu po spoluhláske, ô, ou na konci slova)
  // alebo slabikotvorné r, l (ŕ, ĺ vždy; r, l medzi spoluhláskami alebo za spoluhláskou na konci slova).
  // Hranica medzi jadrami: bez spoluhlásky medzi nimi; jedna spoluhláska ide do ďalšej slabiky; z viacerých ide
  // do ďalšej slabiky posledná, a ak skupina končí dvojicou „šumová spoluhláska + r, l, v“, ide do ďalšej celá
  // dvojica (ses-tra, slo-vo-sled, pís-me-no, po-zva-ní, zr-ka-dlo, srd-ce; slabikotvorné l: ja-bl-ko).
  // Výsledok: { useky: [[začiatok, koniec), …] v znakoch slova, jadra: počet jadier }.
  var SLAB_SAMOHLASKY = 'aáäeéiíoóôuúyýöüë';
  var SLAB_PREKAZKOVE = ['p', 'b', 't', 'd', 'k', 'g', 'f', 'v', 'c', 'č', 's', 'z', 'š', 'ž', 'h', 'ch', 'dz', 'dž'];
  var SLAB_DRUHE = ['r', 'l', 'v'];
  function slabikuj(slovo) {
    var w = slovo.toLowerCase(), n = w.length, j = [], i = 0;
    // hlásky: { a: začiatok, b: koniec, s: samohláska (jadro), h: text }
    while (i < n) {
      var c = w.charAt(i), d2 = w.substr(i, 2);
      if (d2 === 'ch' || d2 === 'dž') { j.push({ a: i, b: i + 2, s: false, h: d2 }); i += 2; continue; }
      if (c === 'i' && i + 1 < n && 'aeu'.indexOf(w.charAt(i + 1)) >= 0 && j.length && !j[j.length - 1].s) {
        j.push({ a: i, b: i + 2, s: true, h: d2 }); i += 2; continue;
      }
      if (d2 === 'ou' && i + 2 === n && j.length) { j.push({ a: i, b: i + 2, s: true, h: d2 }); i += 2; continue; }
      j.push({ a: i, b: i + 1, s: SLAB_SAMOHLASKY.indexOf(c) >= 0, h: c }); i += 1;
    }
    // slabikotvorné r, l, ŕ, ĺ
    j.forEach(function (x, q) {
      if (x.s) return;
      if (x.h === 'ŕ' || x.h === 'ĺ') { x.s = true; return; }
      if (x.h !== 'r' && x.h !== 'l') return;
      var pred = j[q - 1], za = j[q + 1];
      if (pred && !pred.s && (!za || !za.s)) x.s = true;
    });
    var jadra = [];
    j.forEach(function (x, q) { if (x.s) jadra.push(q); });
    if (jadra.length < 2) return { useky: [[0, n]], jadra: jadra.length };
    var hranice = [];
    for (var q = 0; q + 1 < jadra.length; q++) {
      var od = jadra[q] + 1, po = jadra[q + 1], m = po - od, h;   // spoluhlásky j[od .. po)
      if (m <= 0) h = po;
      else if (m === 1) h = od;
      else {
        var p1 = j[po - 2].h, p2 = j[po - 1].h;
        h = SLAB_PREKAZKOVE.indexOf(p1) >= 0 && SLAB_DRUHE.indexOf(p2) >= 0 && p1 !== p2 ? po - 2 : po - 1;
      }
      hranice.push(j[h].a);
    }
    var useky = [], zac = 0;
    hranice.forEach(function (x) { useky.push([zac, x]); zac = x; });
    useky.push([zac, n]);
    return { useky: useky, jadra: jadra.length };
  }

  // ---------- oblúčiky (1.6) ----------
  // HTML: <span class="slabiky">…</span> (pod každou slabikou), <span class="obluciky">slovos<span class="hranica-oblucika"></span>led</span>
  // (ručne: hranica ukončí oblúčik), farba triedou znacka-cervena / znacka-zelena / znacka-modra, inak farba písma.
  // Kreslí sa ako pozadie prvku (obrázok SVG v premennej --obluciky-obr), obsah stránky sa nemení.
  var O = { odLinie: 0.13, hlbka: 0.16, hrubka: 0.05, podPodciarknutim: 0.05, medzera: 0.05, predlozky: 'vzskVZSK' };
  var STRISKA = { sirka: 0.36, vrch: -0.015, hrubka: 0.05, body: [[0.03, 0.215], [0.18, 0.025], [0.33, 0.215]] };
  var VYSKA_PISMA = 1.007, FARBY = { cervena: '#A73923', zelena: '#1E7359', modra: '#3A5AA1' };
  var PISMENO = /[\p{L}\p{M}]/u, cisloSlabiky = 0, cisloSpanu = 0, behObl = 0;
  function oznacSlabiky(tokeny) {
    var slova = [], sl = null;
    tokeny.forEach(function (t) {
      if (t === null) return;
      if (t.ob && t.ob.auto && PISMENO.test(t.ch)) { if (!sl) { sl = []; slova.push(sl); } sl.push(t); }
      else sl = null;
    });
    var cakajuce = null;
    slova.forEach(function (sl, q) {
      var text = sl.map(function (t) { return t.ch; }).join(''), r = slabikuj(text), prvy = null;
      r.useky.forEach(function (u) {
        var id = ++cisloSlabiky;
        if (prvy === null) prvy = id;
        for (var i = u[0]; i < u[1]; i++) sl[i].id = id;
      });
      if (cakajuce) { cakajuce.forEach(function (t) { t.id = prvy; }); cakajuce = null; }
      if (r.jadra === 0 && text.length === 1 && O.predlozky.indexOf(text) >= 0 && q + 1 < slova.length) cakajuce = sl;
    });
  }
  function zoskupOblucky(zn) {
    var out = [], m = null;
    zn.forEach(function (z) {
      if (m && m.kl === z.kl && m.el === z.el && Math.abs(m.base - z.base) < 1) { m.r = z.x1; m.u = m.u || z.u; return; }
      m = { kl: z.kl, l: z.x0, r: z.x1, u: z.u, f: z.f, el: z.el, base: z.base, em: z.em, k: z.k }; out.push(m);
    });
    return out;
  }
  function polohaOblucika(u, k) {
    return { hore: u ? Z.podciarknutie.odLinie * k + Z.podciarknutie.hrubka + O.podPodciarknutim * k + O.hrubka / 2 : O.odLinie * k,
             hlbka: O.hlbka * k };
  }
  // údaje prvku s oblúčikmi: automaticky/ručne, farba, čísla úsekov textových uzlov (ručne)
  function infoSpanu(sp) {
    if (sp.__obBeh === behObl) return sp.__ob;
    var ob = { el: sp, auto: sp.classList.contains('slabiky'), id: ++cisloSpanu, f: null };
    for (var c in FARBY) if (sp.classList.contains('znacka-' + c)) ob.f = FARBY[c];
    if (!ob.f) ob.f = getComputedStyle(sp).color;
    if (!ob.auto) {
      var seg = 0, tw = document.createTreeWalker(sp, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null);
      for (var n = tw.nextNode(); n; n = tw.nextNode()) {
        if (n.nodeType === 1) { if (n.classList.contains('hranica-oblucika')) seg++; }
        else n.__obSeg = seg;
      }
    }
    sp.__ob = ob; sp.__obBeh = behObl;
    return ob;
  }
  // znaky s oblúčikom: v bloku bez vsuviek (ins = null) alebo v jednej vsuvke;
  // { x0, x1 (začiatok a koniec znaku), kl (kľúč oblúčika), base (základná línia), u (podčiarknuté), f, el, em }
  function znakyOblucikov(koren, ins) {
    var tok = [], tw = document.createTreeWalker(koren, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null);
    for (var n = tw.nextNode(); n; n = tw.nextNode()) {
      if (n.nodeType === 1) { if (n.tagName === 'BR') tok.push({ ch: ' ', ob: null }); continue; }
      var p = n.parentElement, vo = p.closest('ins.vsuvka');
      if (ins ? vo !== ins : (vo && koren.contains(vo))) { tok.push(null); continue; }   // vsuvka: slovo pokračuje
      var sp = p.closest('.slabiky, .obluciky');
      if (sp && ins && !ins.contains(sp)) sp = null;                                     // značky textu nejdú do vsuvky
      var ob = sp ? infoSpanu(sp) : null;
      for (var j = 0; j < n.data.length; j++) {
        var ch = n.data.charAt(j);
        if (ch === '­') { tok.push(null); continue; }
        tok.push({ ch: ch, ob: ob, n: n, j: j });
      }
    }
    oznacSlabiky(tok);
    var out = [], cache = [];
    tok.forEach(function (t) {
      if (!t || !t.ob || !t.n || biely(t.ch)) return;
      var kl = t.ob.auto ? (t.id ? 's' + t.id : null) : 'm' + t.ob.id + '.' + (t.n.__obSeg || 0);
      if (!kl) return;
      var pol = null;
      for (var q = 0; q < cache.length; q++) if (cache[q].n === t.n) pol = cache[q].p;
      if (!pol) { pol = polohy(t.n); cache.push({ n: t.n, p: pol }); }
      var z = pol[t.j];
      if (!z) return;
      var emc = parseFloat(getComputedStyle(t.n.parentElement).fontSize), pu = t.n.parentElement.closest('.podciarknute');
      if (pu && ins && !ins.contains(pu)) pu = null;
      if (pu && !ins && pu.closest('ins.vsuvka')) pu = null;
      if (pu && pu.classList.contains('bez-znacky')) pu = null;
      out.push({ x0: z.l, x1: z.r, kl: kl, base: z.ft + Math.round(VYSKA_PISMA * emc), u: !!pu, f: t.ob.f, el: t.ob.el, em: emc });
    });
    return out;
  }
  // prekážky v bloku (px stránky), pred ktorými oblúčiky ustúpia: stríšky, písmená vsuviek (obrys; vlastné oblúčiky
  // vsuvky idú cez jej písmená), krúžky a lomky; tvar: { typ: 'c' čiara | 'e' elipsa | 'o' obdĺžnik, …, vylucit }
  function prekazkyOblucikov(b) {
    var out = [];
    Array.prototype.forEach.call(b.querySelectorAll('ins.vsuvka'), function (ins) {
      var em = parseFloat(getComputedStyle(ins.parentElement).fontSize), cs = getComputedStyle(ins);
      var k = parseFloat(cs.getPropertyValue('--k')) || V.velkost, bb = parseFloat(cs.getPropertyValue('--b')) || V.max;
      var bx = ins.getBoundingClientRect(), zakl = bx.top + bb * em + 0.8545 * k * em, yv = zakl - bb * em, x = (bx.left + bx.right) / 2;
      var x0 = x - STRISKA.sirka / 2 * em, y0 = zakl - STRISKA.vrch * em;
      if (!nahradaVsuvky(ins)) out.push({ typ: 'c', body: STRISKA.body.map(function (q) { return [x0 + q[0] * em, y0 + q[1] * em]; }), hr: STRISKA.hrubka * em });
      var tw = document.createTreeWalker(ins, NodeFilter.SHOW_TEXT, null);
      for (var n = tw.nextNode(); n; n = tw.nextNode()) {
        var rez = rezPrvku(n.parentElement), emv = parseFloat(getComputedStyle(n.parentElement).fontSize), pol = polohy(n);
        for (var j = 0; j < n.data.length; j++) {
          var ch = n.data.charAt(j), z = pol[j], t = TAB[rez][ch];
          if (biely(ch) || !z) continue;
          var ob = obrys(rez, ch, z, emv, null), h = t ? t[0] : V.neznamaVyska, d = t ? t[1] : -V.neznamaHlbka;
          out.push({ typ: 'o', l: ob.l, r: ob.r, t: yv - h * emv, b: yv - d * emv, vylucit: ins });
        }
      }
      Array.prototype.forEach.call(ins.querySelectorAll('.zakruzkovane'), function (el) {
        if (el.classList.contains('bez-znacky') || !el.__kruh) return;
        var r = el.getBoundingClientRect(), m = el.__kruh;
        out.push({ typ: 'e', cx: (r.left + r.right) / 2, cy: yv - m.cy * k * em, rx: m.A * k * em, ry: m.B * k * em, hr: Z.kruzok.hrubka * em });
      });
    });
    Array.prototype.forEach.call(b.querySelectorAll('.zakruzkovane'), function (el) {
      if (el.closest('ins.vsuvka')) return;
      // 1.15: krúžok v texte kreslí CSS 1.24 okolo stredu písmen slova (--kr-stred); základná línia je 1,007 em pod vrchom prvku
      var emk = parseFloat(getComputedStyle(el).fontSize), bw = Z.kruzok.hrubka * emk, stred = parseFloat(el.style.getPropertyValue('--kr-stred'));
      if (!(stred === stred)) stred = 0.2075;
      Array.prototype.forEach.call(el.getClientRects(), function (r) {
        out.push({ typ: 'e', cx: (r.left + r.right) / 2, cy: r.top + (1.007 - stred) * emk, rx: r.width / 2 - bw / 2, ry: 0.6525 * emk + bw / 2, hr: bw });
      });
    });
    Array.prototype.forEach.call(b.querySelectorAll('.lomka'), function (el) {
      var tv = el.__lomka, z = el.__lomkaZ;
      if (!tv || !z || z.base == null) return;
      var vo = el.closest('ins.vsuvka'), emc = parseFloat(getComputedStyle(el).fontSize), base = z.base;
      if (vo) {   // lomka vo vsuvke: základná línia vsuvky
        var emt = parseFloat(getComputedStyle(vo.parentElement).fontSize), cs = getComputedStyle(vo);
        var k = parseFloat(cs.getPropertyValue('--k')) || V.velkost, bb = parseFloat(cs.getPropertyValue('--b')) || V.max;
        base = vo.getBoundingClientRect().top + 0.8545 * k * emt;
      }
      var hr = 0.05 * (vo ? parseFloat(getComputedStyle(vo.parentElement).fontSize) : emc);
      out.push({ typ: 'c', body: [[z.l - L.presah * emc, base - (tv.cy - tv.pol) * emc], [z.r + L.presah * emc, base - (tv.cy + tv.pol) * emc]], hr: hr });
    });
    return out;
  }
  function cislo(x) { return Math.round(x * 100) / 100; }
  // oblúčiky prvku sp ako obrázok SVG v jeho pozadí: súradnice ako pri prvku zalomenom do viacerých riadkov
  // (pozadie sa kladie, akoby úseky ležali za sebou v jednom riadku), prekážky ako maska
  function kresliSpan(sp, arcs, prek) {
    var fr = Array.prototype.slice.call(sp.getClientRects()).filter(function (r) { return r.width > 0 || r.height > 0; });
    if (!fr.length || !arcs.length) { sp.__obl = null; vycisti(sp); return; }
    var off = [], W = 0, H = 0;
    fr.forEach(function (r) { off.push(W); W += r.width; H = Math.max(H, r.height); });
    function usek(y) {   // úsek (riadok), do ktorého patrí bod s výškou y
      var naj = 0, d = 1e9;
      fr.forEach(function (r, i) { var dd = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0; if (dd < d) { d = dd; naj = i; } });
      return naj;
    }
    var maska = '', loc = [];
    arcs.forEach(function (m) {
      var i = usek(m.base), dx = off[i] - fr[i].left, dy = -fr[i].top, po = polohaOblucika(m.u, m.k), em = m.em;
      var y0 = m.base + po.hore * em + dy, h = po.hlbka * em, x0 = m.l + dx, x1 = m.r + dx;
      var L = 0, px = x0, py = y0;                     // dĺžka dráhy oblúčika
      for (var q = 1; q <= 24; q++) { var t = q / 24, u = 1 - t, bx = u * u * u * x0 + 3 * u * t * (u * x0 + t * x1) + t * t * t * x1,
        by = y0 + 3 * u * t * h * 4 / 3; L += Math.hypot(bx - px, by - py); px = bx; py = by; }
      loc.push({ x0: x0, x1: x1, y0: y0, h: h, i: i, f: m.f, em: em, L: L });
    });
    var em0 = arcs[0].em, g = O.medzera * em0;
    fr.forEach(function (r, i) {
      var dx = off[i] - r.left, dy = -r.top, top = r.top, bot = r.bottom + 0.6 * em0;
      prek.forEach(function (p) {
        if (p.vylucit && p.vylucit.contains(sp)) return;
        var y1, y2;
        if (p.typ === 'o') { y1 = p.t; y2 = p.b; }
        else if (p.typ === 'e') { y1 = p.cy - p.ry - p.hr; y2 = p.cy + p.ry + p.hr; }
        else { y1 = Math.min.apply(null, p.body.map(function (q) { return q[1]; })) - p.hr; y2 = Math.max.apply(null, p.body.map(function (q) { return q[1]; })) + p.hr; }
        if (y2 + g < top || y1 - g > bot) return;
        if (p.typ === 'o') maska += '<rect x="' + cislo(p.l - g + dx) + '" y="' + cislo(p.t - g + dy) + '" width="' + cislo(p.r - p.l + 2 * g) +
                                   '" height="' + cislo(p.b - p.t + 2 * g) + '"/>';
        else if (p.typ === 'e') maska += '<ellipse fill="none" stroke-width="' + cislo(p.hr + 2 * g) + '" cx="' + cislo(p.cx + dx) + '" cy="' + cislo(p.cy + dy) +
                                        '" rx="' + cislo(Math.max(0, p.rx)) + '" ry="' + cislo(Math.max(0, p.ry)) + '"/>';
        else maska += '<polyline fill="none" stroke-width="' + cislo(p.hr + 2 * g) + '" points="' +
                      p.body.map(function (q) { return cislo(q[0] + dx) + ',' + cislo(q[1] + dy); }).join(' ') + '"/>';
      });
    });
    // 1.15: všetko je prepočítané voči úsekom prvku; z uloženého sa obrázok skladá aj po posune stránky
    var lave = fr.map(function (r) { return r.left; });
    // 1.16: rovnaké rozloženie (tvar, maska, úseky) = rovnaké obrázky; pripravené obrázky sa nezahadzujú
    var podpis = JSON.stringify([loc.map(function (a) { return [cislo(a.x0), cislo(a.x1), cislo(a.y0), cislo(a.h), a.i, a.f, cislo(a.em)]; }), maska, cislo(W), cislo(H),
                                 off.map(cislo), fr.map(function (r) { return cislo(r.width); }), lave.map(function (x) { return cislo(x - lave[0]); }), cislo(em0)]);
    var pam = sp.__oblPamat || (sp.__oblPamat = []), c = null;
    for (var q = 0; q < pam.length; q++) if (pam[q].podpis === podpis) { c = pam[q].c; pam.splice(q, 1); break; }
    var rovnake = c && c === sp.__obl;
    if (!c) c = { loc: loc, maska: maska, W: W, H: H, off: off, sirky: fr.map(function (r) { return r.width; }), em0: em0, obr: {} };
    c.lave = lave;                                   // poloha v okne pri meraní (hrana a oblucikyInfo)
    pam.unshift({ podpis: podpis, c: c }); if (pam.length > 3) pam.length = 3;
    sp.__obl = c;
    var cele = obrOblucikov(sp, null, true);         // všetky oblúčiky bez stavu: pri tlači (CSS 1.25) a na konci animácie
    sp.style.setProperty('--obluciky-cele', 'url("' + cele.url + '")');
    if (rovnake) return;                             // obrázok na obrazovke ostáva (aj stav animácie, ktorý sa práve načítava)
    var z = obrOblucikov(sp, sp.__oblStav || null, true);
    pouziObr(sp, z);
  }
  function cestaOblucika(a) {
    return '<path stroke="' + a.f + '" d="M' + cislo(a.x0) + ' ' + cislo(a.y0) + 'C' + cislo(a.x0) + ' ' + cislo(a.y0 + a.h * 4 / 3) + ' ' +
           cislo(a.x1) + ' ' + cislo(a.y0 + a.h * 4 / 3) + ' ' + cislo(a.x1) + ' ' + cislo(a.y0) + '"/>';
  }
  // vodorovný posun prvku od merania (hrana a oblucikyInfo sú v súradniciach okna v čase volania)
  function posunOblucikov(sp, c) {
    var fr = Array.prototype.slice.call(sp.getClientRects()).filter(function (r) { return r.width > 0 || r.height > 0; });
    return fr.length === c.lave.length && fr.length ? fr[0].left - c.lave[0] : 0;
  }
  // obrázok SVG pre stav (hrana je tu už voči meraniu); bez stavu rovnaký ako v 1.13
  function svgOblucikov(c, st) {
    var F = 0.25 * c.em0, hr = O.hrubka * c.em0, cap = hr / 2, o = 0.1 * c.em0, defs = '', maskaO = '', telo = '', n = 0;
    function prechod(xa, xb, hrana) {   // obdĺžnik viditeľný vľavo od hrany, s mäkkou hranou F
      n++; defs += '<linearGradient id="h' + n + '" gradientUnits="userSpaceOnUse" x1="' + cislo(hrana - F / 2) + '" y1="0" x2="' + cislo(hrana + F / 2) + '" y2="0">' +
        '<stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>';
      maskaO += '<rect fill="url(#h' + n + ')" x="' + cislo(xa) + '" y="0" width="' + cislo(xb - xa) + '" height="' + cislo(c.H) + '"/>';
    }
    var vsetky = c.loc.map(cestaOblucika).join('');
    if (st && st.hrana != null) {
      c.off.forEach(function (of, i) { prechod(of, of + c.sirky[i], st.hrana + of - c.lave[i]); });
      telo = '<g mask="url(#o)">' + vsetky + '</g>';
    } else if (st && st.oblucik != null) {
      c.loc.forEach(function (a, j) {
        if (j < st.oblucik) telo += cestaOblucika(a);                       // hotové oblúčiky celé, bez masky
        else if (j === st.oblucik) {                                         // rozpracovaný: vlastná maska, aj so zaoblenými koncami
          prechod(a.x0 - o, a.x1 + o, a.x0 - cap - F / 2 + Math.max(0, Math.min(1, st.podiel)) * (a.x1 - a.x0 + 2 * cap + F));
          telo += '<g mask="url(#o)">' + cestaOblucika(a) + '</g>';
        }
      });
    } else telo = vsetky;
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + cislo(c.W) + '" height="' + cislo(c.H) + '" viewBox="0 0 ' + cislo(c.W) + ' ' + cislo(c.H) + '">' +
      '<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="' + cislo(c.W) + '" height="' + cislo(c.H) + '">' +
      '<rect width="100%" height="100%" fill="#fff"/><g fill="#000" stroke="#000" stroke-linecap="round" stroke-linejoin="round">' + c.maska + '</g></mask>' +
      (maskaO ? '<defs>' + defs + '</defs><mask id="o" maskUnits="userSpaceOnUse" x="0" y="0" width="' + cislo(c.W) + '" height="' + cislo(c.H) + '">' + maskaO + '</mask>' : '') +
      '<g mask="url(#m)" fill="none" stroke-width="' + cislo(hr) + '" stroke-linecap="round">' + telo + '</g></svg>';
  }
  // obrázok stavu z pamäte prvku; nový sa začne načítavať (WebKit obrázok SVG pri prvom použití nenakreslí hneď)
  function obrOblucikov(sp, st, nacitaj) {
    var c = sp.__obl, loc = null, kluc = '-';
    if (st && st.hrana != null) { loc = { hrana: st.hrana - posunOblucikov(sp, c) }; kluc = 'h' + Math.round((loc.hrana - c.lave[0]) * 100); }   // 1.16: voči prvku
    else if (st && st.oblucik != null) { loc = { oblucik: st.oblucik, podiel: Math.max(0, Math.min(1, +st.podiel || 0)) }; kluc = 'o' + loc.oblucik + ':' + Math.round(loc.podiel * 1e5); }
    var z = c.obr[kluc];
    if (!z) z = c.obr[kluc] = { url: 'data:image/svg+xml,' + encodeURIComponent(svgOblucikov(c, loc)), hotovy: false, caka: null };
    if (nacitaj && !z.caka) {
      var ok = function () { z.hotovy = true; };
      if (typeof Image === 'function') {
        var img = new Image(); z.img = img; img.src = z.url;
        z.caka = img.decode ? img.decode().then(ok, ok) : new Promise(function (r) { img.onload = img.onerror = function () { ok(); r(); }; });
      } else { ok(); z.caka = Promise.resolve(); }
    }
    return z;
  }
  function pouziObr(sp, z) {
    var c = sp.__obl;
    sp.style.setProperty('--obluciky-obr', 'url("' + z.url + '")');
    sp.style.setProperty('--obluciky-w', cislo(c.W) + 'px');
    sp.style.setProperty('--obluciky-h', cislo(c.H) + 'px');
  }
  function vycisti(sp) { ['--obluciky-obr', '--obluciky-w', '--obluciky-h', '--obluciky-cele'].forEach(function (q) { sp.style.removeProperty(q); }); }
  // oblúčiky všetkých prvkov v koreni (po umiestnení vsuviek)
  function obluciky(koren) {
    var spany = koren.querySelectorAll ? Array.prototype.slice.call(koren.querySelectorAll('.slabiky, .obluciky')) : [];
    if (koren.matches && koren.matches('.slabiky, .obluciky')) spany.push(koren);
    if (!spany.length) return;
    behObl++;
    var bloky = [];
    spany.forEach(function (sp) { var b = blok(sp); if (bloky.indexOf(b) < 0) bloky.push(b); });
    bloky.forEach(function (b) {
      var arcs = zoskupOblucky(znakyOblucikov(b, null).map(function (z) { z.k = 1; return z; }));
      Array.prototype.forEach.call(b.querySelectorAll('ins.vsuvka'), function (ins) {
        if (!ins.querySelector('.slabiky, .obluciky')) return;
        var k = parseFloat(getComputedStyle(ins).getPropertyValue('--k')) || V.velkost, emt = parseFloat(getComputedStyle(ins.parentElement).fontSize);
        if (ins.hasAttribute('data-bez-oblucikov')) return;   // nezmestia sa (D)
        zoskupOblucky(znakyOblucikov(ins, ins).map(function (z) { z.k = k; z.em = emt; return z; })).forEach(function (m) { arcs.push(m); });
      });
      var prek = prekazkyOblucikov(b), podla = [];
      arcs.forEach(function (m) {
        for (var q = 0; q < podla.length; q++) if (podla[q].sp === m.el) { podla[q].a.push(m); return; }
        podla.push({ sp: m.el, a: [m] });
      });
      spany.forEach(function (sp) {
        if (blok(sp) !== b) return;
        var x = null;
        for (var q = 0; q < podla.length; q++) if (podla[q].sp === sp) x = podla[q].a;
        if (x) kresliSpan(sp, x, prek); else vycisti(sp);
      });
    });
  }

  // náhrada: <span class="nahrada"><del>pôvodné</del><ins class="vsuvka">nové</ins></span> – nový text je vsuvka bez stríšky
  function nahradaVsuvky(ins) { var p = ins.parentElement; return p && p.classList.contains('nahrada') ? p : null; }
  // stred škrtu náhrady: pôvodný text (všetko v .nahrada pred novým textom) na riadku nového textu; lomka: stred znaku
  function stredSkrtu(nh, ins, y) {
    var lm = null;
    Array.prototype.forEach.call(nh.querySelectorAll('.lomka'), function (el) { if (!ins.contains(el) && el.__lomkaZ) lm = el; });
    if (lm) return { x: (lm.__lomkaZ.l + lm.__lomkaZ.r) / 2, l: lm.__lomkaZ.l, r: lm.__lomkaZ.r, lomka: lm };
    if (!nh.firstChild || nh.firstChild === ins) return null;
    var rng = document.createRange(); rng.setStartBefore(nh.firstChild); rng.setEndBefore(ins);
    var best = null;
    Array.prototype.forEach.call(rng.getClientRects(), function (r) {
      if (!(r.width > 0)) return;
      var d = Math.abs((r.top + r.bottom) / 2 - y);
      if (!best || d < best.d - 0.5 || (Math.abs(d - best.d) <= 0.5 && r.right > best.r.right)) best = { r: r, d: d };
    });
    if (!best) return null;
    var l = best.r.left, r2 = best.r.right;
    Array.prototype.forEach.call(rng.getClientRects(), function (r) {   // úseky toho istého riadku (prvky v pôvodnom texte)
      if (r.width > 0 && Math.abs((r.top + r.bottom) / 2 - (best.r.top + best.r.bottom) / 2) < 2) { l = Math.min(l, r.left); r2 = Math.max(r2, r.right); }
    });
    return { x: (l + r2) / 2, l: l, r: r2, lomka: null };
  }
  // ---------- zvýraznenie (1.24): susedné podklady ----------
  var ZVYRAZNENIE = '.zvyraznene, mark';
  function zvyraznenia(koren) {
    if (!koren.querySelectorAll) return;
    var prvky = Array.prototype.slice.call(koren.querySelectorAll(ZVYRAZNENIE));
    if (koren.matches && koren.matches(ZVYRAZNENIE)) prvky.unshift(koren);
    prvky.forEach(function (el) { el.classList.remove('zvyraznene-pred', 'zvyraznene-za'); });
    prvky.forEach(function (el) {
      var n = el.nextSibling;   // prázdny textový uzol nie je text; vsuvka nezaberá miesto (1.25)
      while (n && ((n.nodeType === 3 && n.nodeValue === '') || (n.nodeType === 1 && n.matches('ins.vsuvka')))) n = n.nextSibling;
      if (n && n.nodeType === 1 && n.matches(ZVYRAZNENIE)) { el.classList.add('zvyraznene-pred'); n.classList.add('zvyraznene-za'); }
    });
  }

  // vodorovný rozsah obsahu vsuvky; presah podkladu zvýraznenia (0,1 em, miesto nezaberá) sa do neho nepočíta (1.25),
  // aby vsuvka so zvýraznením stála tam, kde bez neho (ako v module príspevkov); bez zvýraznenia ako doteraz
  function rozsahObsahu(ins) {
    var rng = document.createRange(); rng.selectNodeContents(ins);
    if (!ins.querySelector(ZVYRAZNENIE)) return rng.getBoundingClientRect();
    var l = Infinity, r = -Infinity;
    function pridaj(q) { if (q.width > 0 || q.height > 0) { l = Math.min(l, q.left); r = Math.max(r, q.right); } }
    (function prejdi(u) {
      for (var n = u.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3) { if (n.nodeValue) { rng.selectNodeContents(n); pridaj(rng.getBoundingClientRect()); } }
        else if (n.nodeType === 1) { if (n.matches(ZVYRAZNENIE)) prejdi(n); else pridaj(n.getBoundingClientRect()); }
      }
    })(ins);
    if (l > r) { rng.selectNodeContents(ins); return rng.getBoundingClientRect(); }
    return { left: l, right: r, width: r - l };
  }

  // 1.26: výška písma nad základnou líniou tak, ako ju prehliadač naozaj kreslí (px), podľa písma prvku; meria sa
  // v skrytom prvku mimo textu: vzdialenosť od horného okraja riadkového rámika písma po spodok prázdneho inline-block
  // (ten stojí na základnej línii). Pamätá sa do ďalšieho uprav(). null, ak sa merať nedá.
  var nadLiniou = {}, merac = null;
  // 1.28: meracie písmeno žije v jednom skrytom prvku s vlastným tieňovým stromom (shadow DOM), ktorý sa do stránky vloží raz
  // a ostane; meranie potom stránku nemení (do 1.27 sa pri každom meraní pridal a odobral prvok v body, takže stránka,
  // ktorá pri zmene DOM volá uprav(), to robila každú snímku – hlásenie Veršovej dielne 5. 12. 2026)
  function meracPisma() {
    if (merac && merac.host.isConnected) return merac;
    var telo = document.body;
    if (!telo) return null;
    var host = document.createElement('span'), t = document.createElement('span'), p = document.createElement('span');
    host.setAttribute('aria-hidden', 'true');
    host.setAttribute('data-wasgensteig-merac', '');
    host.style.cssText = 'position:absolute;left:-10000px;top:0;visibility:hidden;pointer-events:none;white-space:nowrap;' +
      'line-height:normal;margin:0;padding:0;border:0;-webkit-text-size-adjust:100%;text-size-adjust:100%';
    var koren = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    t.textContent = 'x';
    p.style.cssText = 'display:inline-block;width:0;height:0;margin:0;padding:0;border:0;vertical-align:baseline';
    t.appendChild(p); koren.appendChild(t); telo.appendChild(host);
    merac = { host: host, t: t, p: p };
    return merac;
  }
  function vyskaNadLiniouPisma(cs) {
    var kl = pismoPrvku(cs);
    if (kl in nadLiniou) return nadLiniou[kl];
    var a = null, m = meracPisma();
    if (m) {
      var t = m.t;
      t.style.fontStyle = cs.fontStyle; t.style.fontWeight = cs.fontWeight; t.style.fontSize = cs.fontSize;
      t.style.fontFamily = cs.fontFamily; t.style.fontStretch = cs.fontStretch;
      var rt = t.getClientRects()[0], rp = m.p.getBoundingClientRect();
      if (rt && rp) a = rp.bottom - rt.top;
      if (!(a > 0)) a = null;
    }
    return (nadLiniou[kl] = a);
  }
  function vyskaNadLiniou(el) { return el && el.nodeType === 1 ? vyskaNadLiniouPisma(getComputedStyle(el)) : null; }
  // základná línia pod horným okrajom písma (px): zmeraná, inak 1,007 em zaokrúhlené (ako do 1.25)
  function nadLiniouPx(el, em) { var a = vyskaNadLiniou(el); return a != null ? a : Math.round(VYSKA_PISMA * em); }
  // --vyska-ciary na prečiarknutých prvkoch a na znaku oddelene: vrch čiary 0,24 em nad zmeranou základnou líniou
  function vyskyCiar(koren) {
    var sel = '.preciarknute, s, del, .preciarknute-znamienko, .oddelene, .spolu';
    var els = koren.querySelectorAll ? Array.prototype.slice.call(koren.querySelectorAll(sel)) : [];
    if (koren.matches && koren.matches(sel)) els.unshift(koren);
    els.forEach(function (el) {
      if (el.closest('ins.vsuvka')) return;   // vo vsuvke je čiara počítaná od rámika vsuvky (bez zmeny)
      var cs = getComputedStyle(el), em = parseFloat(cs.fontSize), a = vyskaNadLiniouPisma(cs);
      if (a == null || !(em > 0)) { el.style.removeProperty('--vyska-ciary'); el.style.removeProperty('--zakladna-linia'); return; }
      el.style.setProperty('--vyska-ciary', (a / em - (VYSKA_PISMA - 0.767)).toFixed(4) + 'em');
      el.style.setProperty('--zakladna-linia', (a / em).toFixed(4) + 'em');   // 1.30: základná línia od vrchu písma (logo tvorby)
    });
  }
  // 1.26: znak „píše sa oddelene“ – poloha čiary v px okna: { x (stred), y0 (vrch), y1 (spodok), hrubka, dlzka, em }
  var OD = { hore: 0.95, dole: 0.25, hrubka: 0.05 };
  function oddelenieInfo(el) {
    if (!el || el.closest('ins.vsuvka')) return null;
    var re = el.getClientRects()[0] || el.getBoundingClientRect(), em = parseFloat(getComputedStyle(el).fontSize);
    var zakl = re.top + nadLiniouPx(el, em);
    return { x: re.left + (el.__od || 0) * em, y0: zakl - OD.hore * em, y1: zakl + OD.dole * em, hrubka: OD.hrubka * em, dlzka: (OD.hore + OD.dole) * em, em: em };
  }
  // susedný znak pri prvku (smer −1 pred ním, +1 za ním) v tom istom bloku, mimo vsuvky: { n, j } alebo null (medzera, nič)
  function znakPri(el, smer) {
    var b = blok(el), tw = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, null), n, kand = null;
    while ((n = tw.nextNode())) {
      if (!n.data.length || (n.parentElement && n.parentElement.closest('ins.vsuvka'))) continue;
      var poz = el.compareDocumentPosition(n);
      if (smer < 0 && (poz & Node.DOCUMENT_POSITION_PRECEDING)) kand = n;
      if (smer > 0 && (poz & Node.DOCUMENT_POSITION_FOLLOWING)) { kand = n; break; }
    }
    if (!kand) return null;
    var j = smer < 0 ? kand.data.length - 1 : 0;
    while (j >= 0 && j < kand.data.length && kand.data.charAt(j) === '\u00AD') j += smer < 0 ? -1 : 1;
    if (j < 0 || j >= kand.data.length || biely(kand.data.charAt(j))) return null;
    return { n: kand, j: j };
  }
  // 1.27: najbližšie písmeno pred prvkom (smer −1) alebo za ním (+1) v tom istom bloku, mimo vsuvky; medzery sa preskočia
  function pismenoPri(el, smer) {
    var b = blok(el), tw = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, null), n, uzly = [];
    while ((n = tw.nextNode())) {
      if (!n.data.length || (n.parentElement && n.parentElement.closest('ins.vsuvka'))) continue;
      var poz = el.compareDocumentPosition(n);
      if ((smer < 0 && (poz & Node.DOCUMENT_POSITION_PRECEDING)) || (smer > 0 && (poz & Node.DOCUMENT_POSITION_FOLLOWING))) uzly.push(n);
    }
    if (smer < 0) uzly.reverse();
    for (var q = 0; q < uzly.length; q++) {
      var d = uzly[q].data;
      for (var j = smer < 0 ? d.length - 1 : 0; j >= 0 && j < d.length; j += smer < 0 ? -1 : 1) {
        var ch = d.charAt(j);
        if (ch === '\u00AD' || biely(ch)) continue;
        return { n: uzly[q], j: j };
      }
    }
    return null;
  }
  // 1.27: znak „píše sa spolu“ – oblúčik od stredu obrysu písmena pred prvkom po stred písmena za ním (tvar ako oblúčik O)
  function stredObrysu(z, p) {
    var ch = z.n.data.charAt(z.j), t = TAB[rezPrvku(z.n.parentElement)][ch], em = parseFloat(getComputedStyle(z.n.parentElement).fontSize);
    return t ? p.l + (t[2] + t[3]) / 2 * em : (p.l + p.r) / 2;
  }
  // maska SVG oblúčika so zaoblenými koncami, rámik (w + hr) × (h + hr) em. Od 1.29 v tisícinách em a so šírkou a výškou:
  // systémový WebKit (Safari, iOS) vykreslil masku s viewBoxom v em (napríklad 0 0 0,821 0,21) bez width a height ako
  // obrázok menší ako pixel a roztiahol ho, takže namiesto oblúčika bol obdĺžnik (hlásenie webu 5. 12. 2026).
  // Veľkosť masky určuje CSS (mask-size 100 % 100 %), width a height ju nemenia.
  function tvarSpolu(w, h, hr) {
    var M = 1000, a = hr / 2 * M, W = (w + hr) * M, H = (h + hr) * M, hh = h * M,
      f = function (x) { return (+x.toFixed(1)).toString(); };
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + f(W) + '" height="' + f(H) + '" viewBox="0 0 ' + f(W) + ' ' + f(H) +
      '" preserveAspectRatio="none">' +
      '<path d="M' + f(a) + ' ' + f(a) + 'C' + f(a) + ' ' + f(a + hh * 4 / 3) + ' ' + f(W - a) + ' ' + f(a + hh * 4 / 3) + ' ' + f(W - a) + ' ' + f(a) +
      '" fill="none" stroke="#000" stroke-width="' + f(hr * M) + '" stroke-linecap="round"/></svg>';
    return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  }
  function spoloveOblucky(koren) {
    var els = koren.querySelectorAll ? Array.prototype.slice.call(koren.querySelectorAll('.spolu')) : [];
    if (koren.matches && koren.matches('.spolu')) els.unshift(koren);
    els.forEach(function (el) {
      el.__sp = null;
      var re = el.getClientRects()[0], em = parseFloat(getComputedStyle(el).fontSize);
      var a = el.closest('ins.vsuvka') ? null : pismenoPri(el, -1), c = a ? pismenoPri(el, 1) : null;
      if (re && a && c && em > 0) {
        var pa = polohy(a.n)[a.j], pc = polohy(c.n)[c.j];
        if (pa && pc && Math.abs(pa.t - pc.t) < 1) {
          var xa = stredObrysu(a, pa), xc = stredObrysu(c, pc);
          var u = !!(a.n.parentElement.closest('.podciarknute') || c.n.parentElement.closest('.podciarknute'));
          var po = polohaOblucika(u, 1), w = Math.max(0, (xc - xa) / em);
          el.__sp = { dx: (xa - re.left) / em, w: w, y: po.hore, h: po.hlbka, hr: O.hrubka };
          el.style.setProperty('--sp-x', el.__sp.dx.toFixed(4) + 'em');
          el.style.setProperty('--sp-w', w.toFixed(4) + 'em');
          el.style.setProperty('--sp-y', po.hore.toFixed(4) + 'em');
          el.style.setProperty('--sp-tvar', tvarSpolu(w, po.hlbka, O.hrubka));
          return;
        }
      }
      el.style.setProperty('--sp-w', '0em'); el.style.removeProperty('--sp-tvar');
    });
  }
  // poloha oblúčika „píše sa spolu“ v px okna: { x0, x1 (konce), y0 (konce), h (hĺbka), hrubka, dlzka (dráha), em } alebo null
  function spoluInfo(el) {
    var q = el && el.__sp;
    if (!q) return null;
    var re = el.getClientRects()[0] || el.getBoundingClientRect(), em = parseFloat(getComputedStyle(el).fontSize);
    var zakl = re.top + nadLiniouPx(el, em), x0 = re.left + q.dx * em, x1 = x0 + q.w * em, h = q.h * em;
    var d = 0, px = x0, py = 0;
    for (var i = 1; i <= 64; i++) { var t = i / 64, x = x0 + (x1 - x0) * (3 * t * t - 2 * t * t * t), y = 4 * h * t * (1 - t); d += Math.hypot(x - px, y - py); px = x; py = y; }
    return { x0: x0, x1: x1, y0: zakl + q.y * em, h: h, hrubka: q.hr * em, dlzka: d, em: em };
  }
  // --oddelenie-x: stred čiary v strede medzery medzi obrysmi písmen pred prvkom a za ním (em prvku); inak 0 (hranica)
  function oddelenia(koren) {
    var els = koren.querySelectorAll ? Array.prototype.slice.call(koren.querySelectorAll('.oddelene')) : [];
    if (koren.matches && koren.matches('.oddelene')) els.unshift(koren);
    els.forEach(function (el) {
      el.__od = 0;
      if (el.closest('ins.vsuvka')) return;
      var re = el.getClientRects()[0], em = parseFloat(getComputedStyle(el).fontSize), a = znakPri(el, -1), c = znakPri(el, 1);
      if (re && a && c && em > 0) {
        var pa = polohy(a.n)[a.j], pc = polohy(c.n)[c.j];
        if (pa && pc && Math.abs(pa.t - pc.t) < 1 && Math.abs(pa.r - re.left) < 1.5 && Math.abs(pc.l - re.left) < 1.5) {
          var cha = a.n.data.charAt(a.j), chc = c.n.data.charAt(c.j);
          var ta = TAB[rezPrvku(a.n.parentElement)][cha], tc = TAB[rezPrvku(c.n.parentElement)][chc];
          var ema = parseFloat(getComputedStyle(a.n.parentElement).fontSize), emc = parseFloat(getComputedStyle(c.n.parentElement).fontSize);
          var ia = ta ? pa.l + ta[3] * ema : pa.r, ic = tc ? pc.l + tc[2] * emc : pc.l;
          el.__od = ((ia + ic) / 2 - re.left) / em;
        }
      }
      el.style.setProperty('--oddelenie-x', el.__od.toFixed(4) + 'em');
    });
  }

  function uprav(koren) {
    koren = koren || document;
    nadLiniou = {};       // 1.26: písmo sa mohlo medzitým načítať
    vyskyCiar(koren);     // 1.26: výška čiary prečiarknutia podľa merania
    zvyraznenia(koren);   // 1.24: pred meraním (mení šírku podkladov, nie polohu písmen)
    sirky = {};   // šírky sa merajú nanovo (písmo sa mohlo medzitým načítať)
    behObl++;
    sadzba(koren);      // 1.20: najprv rozloženie veršov (odsadenie, schod, stĺpce, okraj)
    oddelenia(koren);   // 1.26: poloha znaku „píše sa oddelene“ (pred výškou vsuviek, čiara je prekážka)
    spoloveOblucky(koren);   // 1.27: znak „píše sa spolu“
    lomky(koren);
    znamienka(koren);   // 1.17: pred výškou vsuviek (čiara je prekážka)
    kruzkyTextu(koren);
    var vsuvky = koren.querySelectorAll ? koren.querySelectorAll('ins.vsuvka') : [];
    if (koren.matches && koren.matches('ins.vsuvka')) vsuvky = [koren];
    var pamat = [];
    function zaznam(b) {
      for (var q = 0; q < pamat.length; q++) if (pamat[q].b === b) return pamat[q];
      var zz = { b: b, z: znaky(b) }; pamat.push(zz); return zz;
    }
    // 1. vodorovná poloha: vsuvka nevytŕča z textu (posun dovnútra bloku, stríška ostáva na mieste);
    //    náhrada stojí na strede škrtu
    var polozky = Array.prototype.map.call(vsuvky, function (ins) {
      var b = blok(ins), em = parseFloat(getComputedStyle(ins.parentElement).fontSize), cs = getComputedStyle(ins);
      var k = parseFloat(cs.getPropertyValue('--k')) || V.velkost, bTeraz = parseFloat(cs.getPropertyValue('--b')) || V.max;
      var nh = nahradaVsuvky(ins);
      ins.style.setProperty('--posun', '0px');
      var ro = rozsahObsahu(ins), rb = b.getBoundingClientRect(), csb = getComputedStyle(b);
      var box = ins.getBoundingClientRect(), zakl = box.top + bTeraz * em + 0.8545 * k * em;
      var lavy = rb.left + parseFloat(csb.paddingLeft) + parseFloat(csb.borderLeftWidth);
      var pravy = rb.right - parseFloat(csb.paddingRight) - parseFloat(csb.borderRightWidth), posun = 0, skrt = null;
      if (nh) { skrt = stredSkrtu(nh, ins, zakl - 0.3 * em); if (skrt && ro.width > 0) posun = skrt.x - (ro.left + ro.right) / 2; }
      if (ro.width > 0) {
        if (ro.left + posun < lavy) posun = lavy - ro.left;
        else if (ro.right + posun > pravy) posun = Math.max(lavy - ro.left, pravy - ro.right);
      }
      // miesto v riadku (poradie pri rozostupe): stred škrtu náhrady, stríška vsuvky (stred jej obsahu bez posunu)
      var miesto = nh && skrt ? skrt.x : (ro.left + ro.right) / 2;
      return { ins: ins, b: b, em: em, k: k, bTeraz: bTeraz, zakl: zakl, nh: nh && skrt ? nh : null, skrt: skrt, l: ro.left, r: ro.right, posun: posun, w: ro.width, miesto: miesto, lavy: lavy, pravy: pravy };
    });
    // 2. náhrada od susednej vsuvky alebo náhrady v riadku aspoň 0,15 em (rámik textu); posúva sa náhrada,
    //    poradie podľa miesta v riadku (náhrada za vsuvkou doprava, pred ňou doľava), z bloku nevytŕča
    var riadky = [];
    polozky.forEach(function (it) {
      var rd = null;
      for (var q = 0; q < riadky.length && !rd; q++) if (riadky[q].b === it.b && Math.abs(riadky[q].zakl - it.zakl) < 2) rd = riadky[q];
      if (!rd) { rd = { b: it.b, zakl: it.zakl, p: [] }; riadky.push(rd); }
      rd.p.push(it);
    });
    function posunNh(it, o) {   // posun náhrady o o px s orezaním na blok (ako v module); vráti, či sa posunula
      var p = it.posun + o;
      if (it.l + p < it.lavy) p = it.lavy - it.l;
      else if (it.r + p > it.pravy) p = Math.max(it.lavy - it.l, it.pravy - it.r);
      if (Math.abs(p - it.posun) < 0.001) return false;
      it.posun = p; return true;
    }
    riadky.forEach(function (rd) {
      if (!rd.p.some(function (it) { return it.nh; })) return;
      for (var kolo = 0; kolo < 10; kolo++) {
        var ext = rd.p.filter(function (it) { return it.w > 0; }).sort(function (x, y) { return (x.miesto - y.miesto) || ((x.l + x.posun) - (y.l + y.posun)); }), zmena = false;
        for (var i = 1; i < ext.length; i++) {
          var a = ext[i - 1], c = ext[i], chyba = N.odstup * a.em - ((c.l + c.posun) - (a.r + a.posun));
          if (chyba <= 0.01) continue;
          if (c.nh) { if (posunNh(c, chyba)) zmena = true; } else if (a.nh) { if (posunNh(a, -chyba)) zmena = true; }
        }
        if (!zmena) break;
      }
    });
    polozky.forEach(function (it) {
      if (it.posun) it.ins.style.setProperty('--posun', it.posun.toFixed(2) + 'px'); else it.ins.style.removeProperty('--posun');
    });
    // 3. výška nad písmenami (a značky vo vsuvke)
    polozky.forEach(function (it) {
      var ins = it.ins, b = it.b, zaz = zaznam(b), em = it.em, k = it.k, zakl = it.zakl;
      var stred = zakl - 0.2 * em, ok = V.okraj * em;
      // písmeno, ktoré sa s úsekom od – po prekrýva, sa počíta celou výškou; písmeno vedľa neho
      // nižšie o sklon × vodorovná vzdialenosť (šikmá hranica, bez skoku)
      function pod(od, po) {
        var h = 0;
        zaz.z.forEach(function (z) {
          if (!(z.t <= stred && z.d >= stred)) return;
          var g = Math.max(z.l - po, od - z.r);
          h = Math.max(h, g <= 0 ? z.h : z.h - V.sklon * g / em);
        });
        return h;
      }
      // písmená vsuvky
      var pis = [], zaklad = 0;
      var tw = document.createTreeWalker(ins, NodeFilter.SHOW_TEXT, null);
      for (var n = tw.nextNode(); n; n = tw.nextNode()) {
        var rez = rezPrvku(n.parentElement), emv = parseFloat(getComputedStyle(n.parentElement).fontSize), pol = polohy(n);
        for (var j = 0; j < n.data.length; j++) {
          var ch = n.data.charAt(j), z = pol[j];
          if (biely(ch) || !z) continue;
          var t = TAB[rez][ch], qh = t ? t[0] : V.neznamaVyska, qd = t ? t[1] : -V.neznamaHlbka;
          var lv = v(n.parentElement.closest('.lomka'), ins);
          lv = lv && lv.__lomka && lv.__lomka.ch === ch ? lv : null;
          if (lv) {   // lomka vo vsuvke (em vsuvky)
            qh = Math.max(qh, lv.__lomka.cy + lv.__lomka.pol); qd = Math.min(qd, lv.__lomka.cy - lv.__lomka.pol);
          }
          var ob = obrys(rez, ch, z, emv, lv);
          pis.push({ l: ob.l, r: ob.r, h: qh, d: qd, p: lv ? null : pasy(rez, ch, ob.l, ob.r, 'h'), pd: lv ? null : pasy(rez, ch, ob.l, ob.r, 'd'),
                     u: v(n.parentElement.closest('.podciarknute'), ins), kr: v(n.parentElement.closest('.zakruzkovane'), ins) });
          zaklad = Math.max(zaklad, pod(ob.l - ok, ob.r + ok) + V.medzera + Math.max(0, -qd) * k);
        }
      }
      var bB = Math.min(V.max, Math.max(V.min, zaklad));
      // značky vo vsuvke: podčiarknutia a krúžky (D)
      var podc = [], kruh = [];
      ins.querySelectorAll('.podciarknute, .zakruzkovane').forEach(function (el) {
        el.classList.remove('bez-znacky');
        (el.classList.contains('zakruzkovane') ? kruh : podc).push(el);
      });
      ins.removeAttribute('data-bez-oblucikov');
      var obV = ins.querySelector('.slabiky, .obluciky') ? zoskupOblucky(znakyOblucikov(ins, ins)) : [];
      function znacky(sKruzkom, sPodciarknutim, sOblucikmi) {
        var list = [];
        if (sPodciarknutim) podc.forEach(function (el) {
          var r = el.getBoundingClientRect();
          list.push({ el: el, typ: 'u', xl: r.left, xr: r.right, pod: Z.podciarknutie.odLinie * k + Z.podciarknutie.hrubka });
        });
        if (sKruzkom) kruh.forEach(function (el) {
          var r = el.getBoundingClientRect(), hore = -1e9, dol = 1e9;
          pis.forEach(function (q) { if (q.kr === el || (q.kr && el.contains(q.kr))) { hore = Math.max(hore, q.h); dol = Math.min(dol, Math.min(0, q.d)); } });
          if (hore < -1e8) { hore = 0.41; dol = 0; }
          hore += Z.kruzok.okraj; dol -= Z.kruzok.okraj;
          var W = r.width / (k * em), A = W / 2 + Z.kruzok.bok, H = hore - dol;
          var B = (H / 2) / Math.sqrt(1 - Math.pow(W / 2 / A, 2)), cy = (hore + dol) / 2;
          var cx = (r.left + r.right) / 2, polW = (A * k + Z.kruzok.hrubka / 2) * em;
          list.push({ el: el, typ: 'k', A: A, B: B, cy: cy, xl: cx - polW, xr: cx + polW,
                      pod: (B - cy) * k + Z.kruzok.hrubka / 2, hore: (cy + B) * k + Z.kruzok.hrubka / 2 });
        });
        // oblúčiky vo vsuvke: pod podčiarknutím nižšie; vsuvka vystúpi, aby boli 0,07 em nad písmenami pod ňou
        if (sOblucikmi) obV.forEach(function (m) {
          var po = polohaOblucika(sPodciarknutim && m.u, k), hr2 = O.hrubka / 2;
          list.push({ typ: 'o', xl: m.l - hr2 * em, xr: m.r + hr2 * em, pod: po.hore + po.hlbka + hr2 });
        });
        return list;
      }
      function vypocitaj(list) {
        var bb = bB;
        list.forEach(function (m) { bb = Math.max(bb, pod(m.xl - ok, m.xr + ok) + V.medzera + m.pod); });
        return Math.round(bb * 1000) / 1000;
      }
      var prek = null;
      // 1.9: výška a miesto so všetkými značkami pri vodorovnom posune o d px
      function vypocitajPri(list, d) {
        var zk = 0;
        pis.forEach(function (q) { zk = Math.max(zk, pod(q.l + d - ok, q.r + d + ok) + V.medzera + Math.max(0, -q.d) * k); });
        var bb = Math.min(V.max, Math.max(V.min, zk));
        list.forEach(function (m) { bb = Math.max(bb, pod(m.xl + d - ok, m.xr + d + ok) + V.medzera + m.pod); });
        return Math.round(bb * 1000) / 1000;
      }
      function zachranZnacky(list) {
        if (!prek) { var bl0 = [zaz], pr0 = b.previousElementSibling; if (pr0) bl0.push(zaznam(pr0)); prek = prekazky(bl0, zakl, em); }
        if (!prek.length || !(it.w > 0)) return null;
        var krok = P.krok * em, l0 = it.l + it.posun, r0 = it.r + it.posun, rd = null;
        riadky.forEach(function (x) { if (x.p.indexOf(it) >= 0) rd = x; });
        var ini = (rd ? rd.p : []).filter(function (o) { return o !== it && o.w > 0; }).map(function (o) {
          var q = { l: o.l + o.posun, r: o.r + o.posun }; return { q: q, min: Math.min(N.odstup * em, Math.max(q.l - r0, l0 - q.r)) };
        });
        var stop = { '1': false, '-1': false }, maxKrokov = Math.ceil(2 * em / krok), hotovo = null;
        for (var n = 1; n <= maxKrokov && !hotovo && !(stop['1'] && stop['-1']); n++) {
          [1, -1].forEach(function (smer) {
            if (hotovo || stop[smer]) return;
            var d = smer * n * krok, l = l0 + d, r = r0 + d;
            if (l < it.lavy - 0.01 || r > it.pravy + 0.01) { stop[smer] = true; return; }
            var stred = (l + r) / 2;
            if (it.nh ? (stred < it.skrt.l || stred > it.skrt.r) : Math.abs(stred - it.miesto) > (r - l) / 2) { stop[smer] = true; return; }
            if (ini.some(function (o) { return Math.max(o.q.l - r, l - o.q.r) < o.min - 0.01; })) return;
            var bb = vypocitajPri(list, d), vrch = zakl - bb * em, prvky = [], vr = [];
            pis.forEach(function (q) {
              prvky.push({ l: q.l + d, r: q.r + d, y: vrch - q.h * k * em });
              if (q.p) q.p.forEach(function (s) { vr.push({ l: s.l + d, r: s.r + d, y: vrch - s.v * k * em }); });
              else vr.push({ l: q.l + d, r: q.r + d, y: vrch - q.h * k * em });
            });
            list.forEach(function (m) { if (m.typ === 'k') { var kq = { l: m.xl + d, r: m.xr + d, y: vrch - m.hore * em }; prvky.push(kq); vr.push(kq); } });
            var volno = prvky.every(function (q) { return prek.every(function (p) { return !zhoda(p, q, ok) || q.y >= p.y + Z.medzeraHore * em; }); });
            if (volno && !blizko(vr, prek, em)) hotovo = { d: d, b: bb };
          });
        }
        return hotovo;
      }
      function zmesti(list, bb) {
        if (!prek) {
          var bl = [zaz], pred = b.previousElementSibling;
          if (pred) bl.push(zaznam(pred));
          prek = prekazky(bl, zakl, em);
        }
        var vrch = zakl - bb * em, prvky = pis.map(function (q) { return { l: q.l, r: q.r, y: vrch - q.h * k * em }; });
        list.forEach(function (m) { if (m.typ === 'k') prvky.push({ l: m.xl, r: m.xr, y: vrch - m.hore * em }); });
        return prvky.every(function (q) {
          return prek.every(function (p) { return !zhoda(p, q, ok) || q.y >= p.y + Z.medzeraHore * em; });
        });
      }
      var list = znacky(true, true, true), nove = Math.round(bB * 1000) / 1000, vynechane = [];
      kruh.forEach(function (el) { el.__kruh = null; });
      if (list.length) {
        nove = vypocitaj(list);
        // 1.9: kým sa značka skryje, skúsi sa posun nabok so všetkými značkami (ako modul 1.17)
        if (!zmesti(list, nove)) {
          var zach = zachranZnacky(list);
          if (zach) {
            var dz = zach.d;
            it.posun += dz; ins.style.setProperty('--posun', it.posun.toFixed(2) + 'px');
            pis.forEach(function (q) {
              q.l += dz; q.r += dz;
              if (q.p) q.p.forEach(function (s) { s.l += dz; s.r += dz; });
              if (q.pd) q.pd.forEach(function (s) { s.l += dz; s.r += dz; });
            });
            list.forEach(function (m) { m.xl += dz; m.xr += dz; });
            nove = zach.b;
          }
        }
        if (!zmesti(list, nove) && obV.length) {   // oblúčiky ustúpia prvé
          ins.setAttribute('data-bez-oblucikov', ''); vynechane.push('oblúčiky');
          list = znacky(true, true, false); nove = vypocitaj(list);
        }
        if (!zmesti(list, nove) && kruh.length) {
          kruh.forEach(function (el) { el.classList.add('bez-znacky'); }); vynechane.push('krúžok');
          list = znacky(false, true, false); nove = vypocitaj(list);
        }
        if (list.length && !zmesti(list, nove)) {
          podc.forEach(function (el) { el.classList.add('bez-znacky'); }); vynechane.push('podčiarknutie');
          list = []; nove = Math.round(bB * 1000) / 1000;
        }
        list.forEach(function (m) {
          if (m.typ !== 'k') return;
          m.el.style.setProperty('--kr-a', m.A.toFixed(4) + 'em');
          m.el.style.setProperty('--kr-b', m.B.toFixed(4) + 'em');
          m.el.style.setProperty('--kr-y', m.cy.toFixed(4) + 'em');
          m.el.__kruh = { A: m.A, B: m.B, cy: m.cy };
        });
        var mnoz = vynechane.length > 1 || vynechane[0] === 'oblúčiky';
        var sprava = vynechane.length ? 'Wasgensteig – vsuvka „' + ins.textContent + '“: ' + vynechane.join(' a ') +
          (mnoz ? ' sa nezmestia' : ' sa nezmestí') + ' pod riadok nad ňou, ' + (mnoz ? 'skrývajú sa.' : 'skrýva sa.') : '';
        if (sprava && ins.getAttribute('data-vynechane') !== sprava && global.console) console.warn(sprava);
        if (sprava) ins.setAttribute('data-vynechane', sprava); else ins.removeAttribute('data-vynechane');
      }
      // náhrada nad lomkou: spodok nového textu aspoň 0,05 em nad čiarou lomky (čiara orezaná rámikom stúpa doprava,
      // pod písmenom je najvyššie pri jeho pravom okraji); ak treba, náhrada vystúpi aj nad 0,79 em; d = vodorovný posun (px)
      var lm = it.nh && it.skrt && it.skrt.lomka;
      function nadLomkou(bb, d) {
        if (!(lm && lm.__lomka && lm.__lomkaZ)) return bb;
        // základná línia: tá istá, z ktorej stojí náhrada (lomka je na riadku náhrady), takže poloha voči sebe je presná
        var tv = lm.__lomka, lz = lm.__lomkaZ, eml = parseFloat(getComputedStyle(lm).fontSize), base = zakl;
        var ql = lz.l - L.presah * eml, qr = lz.r + L.presah * eml, qh = base - (tv.cy + tv.pol) * eml, qd = base - (tv.cy - tv.pol) * eml;
        var sl = (qh - qd) / (qr - ql), polHr = 0.05 * em / 2 * Math.sqrt(1 + sl * sl), treba = 0;
        pis.forEach(function (q) {
          var x = Math.min(q.r + d, qr);
          if (x < Math.max(q.l + d, ql)) return;
          var ciara = Math.max(qh, qd + (x - ql) * sl - polHr), spodok = zakl - bb * em - Math.min(0, q.d) * k * em;
          if (spodok > ciara - N.odSkrtu * em) treba = Math.max(treba, (spodok - ciara + N.odSkrtu * em) / em);
        });
        return treba > 0 ? Math.ceil((bb + treba) * 1000) / 1000 : bb;
      }
      nove = nadLomkou(nove, 0);
      // 1.8: výška pri vodorovnom posune o d px (písmená pod textom, značky s rozhodnutím z pôvodnej polohy, lomka)
      // a vrchy textu po pásoch obrysu pri výške bb a posune d
      it.vyskaPri = function (d) {
        var zk = 0;
        pis.forEach(function (q) { zk = Math.max(zk, pod(q.l + d - ok, q.r + d + ok) + V.medzera + Math.max(0, -q.d) * k); });
        var bb = Math.min(V.max, Math.max(V.min, zk));
        it.list.forEach(function (m) { bb = Math.max(bb, pod(m.xl + d - ok, m.xr + d + ok) + V.medzera + m.pod); });
        return nadLomkou(Math.round(bb * 1000) / 1000, d);
      };
      it.vrchy = function (bb, d) {
        var vrch = zakl - bb * em, out = [];
        pis.forEach(function (q) {
          if (q.p) q.p.forEach(function (s) { out.push({ l: s.l + d, r: s.r + d, y: vrch - s.v * k * em }); });
          else out.push({ l: q.l + d, r: q.r + d, y: vrch - q.h * k * em });
        });
        it.list.forEach(function (m) { if (m.typ === 'k') out.push({ l: m.xl + d, r: m.xr + d, y: vrch - m.hore * em }); });
        return out;
      };
      // 1.10: priblíži sa text pri výške bb a posune d k písmenám pod ním na menej ako 0,05 em? Spodky písmen textu nad
      // riadkom po pásoch obrysu (bez dolného ťahu a s lomkou rámikom), vrchy písmen riadku po pásoch (neznámy znak
      // rámikom), lomka v riadku ako pás stúpajúci doprava (horný okraj čiary na pravom konci pásu, orezaný rámikom),
      // okrem lomky vlastného škrtu náhrady (tú stráži nadLomkou). Vodorovne s presahom 0,05 em (od 1.11; v 1.10 0,02 em).
      // Ako blizkoDole v module príspevkov 1.19.
      var hore = null;
      it.dole = function (bb, d) {
        if (!hore) {
          hore = [];
          zaz.z.forEach(function (z) {
            if (!(z.t <= stred && z.d >= stred)) return;
            var s = pasy(z.rez, z.ch, z.lom ? z.ol : z.l, z.lom ? z.or : z.r, 'h');
            if (s) s.forEach(function (q) { hore.push({ l: q.l, r: q.r, v: q.v }); });
            else hore.push({ l: z.l, r: z.r, v: z.h });
            var le = z.lomEl;
            if (le && le !== lm && le.__lomka && le.__lomkaZ) {
              var tv = le.__lomka, lz = le.__lomkaZ, eml = parseFloat(getComputedStyle(le).fontSize);
              var ql = lz.l - L.presah * eml, qr = lz.r + L.presah * eml, qh = zakl - (tv.cy + tv.pol) * eml, qd = zakl - (tv.cy - tv.pol) * eml;
              var sl = (qh - qd) / (qr - ql), polHr = 0.05 * em / 2 * Math.sqrt(1 + sl * sl), w = (qr - ql) / 8;
              for (var i = 0; i < 8; i++) {
                var x = ql + (i + 1) * w, yy = Math.max(qh, qd + (x - ql) * sl - polHr);
                hore.push({ l: ql + i * w, r: x, v: (zakl - yy) / em });
              }
            }
          });
        }
        var dolu = [];
        pis.forEach(function (q) {
          if (q.pd) q.pd.forEach(function (s) { dolu.push({ l: s.l + d, r: s.r + d, v: s.v }); });
          else dolu.push({ l: q.l + d, r: q.r + d, v: Math.min(0, q.d) });
        });
        return dolu.some(function (q) {
          var okd = Z.medzeraHore * em;
          return hore.some(function (h) { return h.r > q.l - okd && h.l < q.r + okd && bb + q.v * k < h.v + Z.medzeraHore - 0.0005; });
        });
      };
      it.prek = function () {
        if (!prek) { var bl = [zaz], pred = b.previousElementSibling; if (pred) bl.push(zaznam(pred)); prek = prekazky(bl, zakl, em); }
        return prek;
      };
      it.nove = nove; it.list = list;
    });
    // 4. v riadku s náhradou stojí všetok text nad riadkom (vsuvky aj náhrady) na jednej línii, na najvyššej výške;
    //    vsuvka, ktorej písmená by sa tam priblížili k riadku nad ňou na menej ako 0,05 em, ostane zatiaľ vo svojej výške
    riadky.forEach(function (rd) {
      rd.spolocna = null;
      if (!rd.p.some(function (it) { return it.nh; })) return;
      var bb = 0;
      rd.p.forEach(function (it) { bb = Math.max(bb, it.nove); });
      rd.spolocna = bb;
      rd.p.forEach(function (it) { if (it.nove < bb && !blizko(it.vrchy(bb, 0), it.prek(), it.em)) it.nove = bb; });
    });
    // 5. posun od dolných ťahov (1.8, ako modul príspevkov 1.16): text nad riadkom, ktorý by sa k riadku nad ním priblížil
    //    na menej ako 0,05 em, sa posunie vodorovne o najmenší počet krokov (0,005 em), pri rovnosti doprava; náhrada ostane
    //    stredom nad škrtom, vsuvka nad stríškou, od susedov aspoň 0,15 em (alebo toľko, koľko bolo), z bloku nevytŕča.
    //    V riadku s náhradou je cieľom spoločná výška, inak vlastná výška v novej polohe. Od 1.10 (ako modul 1.18) aj
    //    vtedy, keď by sa text priblížil k písmenám pod ním (it.dole); nová poloha musí vyhovieť obom.
    riadky.forEach(function (rd) {
      rd.p.filter(function (it) { return it.w > 0; }).sort(function (a, c) { return a.miesto - c.miesto; }).forEach(function (it) {
        var prek = it.prek(), em = it.em;
        var spol = rd.spolocna, b0 = it.nove, ciele = spol != null && b0 < spol ? [spol, b0] : [b0];
        var l0 = it.l + it.posun, r0 = it.r + it.posun, krok = P.krok * em;
        var ini = rd.p.filter(function (o) { return o !== it && o.w > 0; }).map(function (o) {
          var q = { l: o.l + o.posun, r: o.r + o.posun }; return { q: q, min: Math.min(N.odstup * em, Math.max(q.l - r0, l0 - q.r)) };
        });
        var hore0 = blizko(it.vrchy(b0, 0), prek, em), dole0 = it.dole(b0, 0);
        if (!hore0 && !dole0 && ciele.length === 1) return;
        var hotovo = null;
        for (var c = 0; c < ciele.length && !hotovo; c++) {
          var cb = ciele[c], sp = spol != null && cb === spol;
          if (!blizko(it.vrchy(cb, 0), prek, em) && !it.dole(cb, 0)) { hotovo = { b: cb, d: 0 }; break; }
          var stop = { '1': false, '-1': false }, maxKrokov = Math.ceil(2 * em / krok);
          for (var n = 1; n <= maxKrokov && !hotovo && !(stop['1'] && stop['-1']); n++) {
            [1, -1].forEach(function (smer) {
              if (hotovo || stop[smer]) return;
              var d = smer * n * krok, l = l0 + d, r = r0 + d;
              if (l < it.lavy - 0.01 || r > it.pravy + 0.01) { stop[smer] = true; return; }   // okraj textu
              var stred = (l + r) / 2;
              if (it.nh ? (stred < it.skrt.l || stred > it.skrt.r) : Math.abs(stred - it.miesto) > (r - l) / 2) { stop[smer] = true; return; }
              if (ini.some(function (o) { return Math.max(o.q.l - r, l - o.q.r) < o.min - 0.01; })) return;   // sused
              var potreba = it.vyskaPri(d), bb = sp ? cb : potreba;
              if (sp && potreba > cb + 0.0005) return;
              if (!blizko(it.vrchy(bb, d), prek, em) && !it.dole(bb, d)) hotovo = { b: bb, d: d };
            });
          }
        }
        var co = 'Wasgensteig – ' + (it.nh ? 'náhrada' : 'vsuvka') + ' „' + it.ins.textContent + '“';
        if (hotovo) {
          if (hotovo.d) { it.posun += hotovo.d; it.ins.style.setProperty('--posun', it.posun.toFixed(2) + 'px'); }
          it.nove = hotovo.b;
          if (spol != null && hotovo.b < spol - 0.0005 && global.console) console.warn(co + ' by sa na spoločnej línii dotkla riadku nad ňou, ostáva nižšie.');
        } else if (global.console) {
          var kam = hore0 && dole0 ? 'k riadku nad ňou aj k písmenám pod ňou' : dole0 ? 'k písmenám pod ňou' : 'k riadku nad ňou';
          console.warn(co + ' sa priblíži ' + kam + ' a posun nabok nestačí (riadkovanie sa nemení).');
        }
      });
    });
    polozky.forEach(function (it) { it.ins.style.setProperty('--b', it.nove.toFixed(3)); });
    obluciky(koren);
  }

  var cakanie = null;
  function neskor() { clearTimeout(cakanie); cakanie = setTimeout(function () { uprav(document); }, 120); }
  function start() {
    uprav(document);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { uprav(document); });
    window.addEventListener('resize', neskor);
    window.addEventListener('load', function () { uprav(document); });
    // tlač (1.13): prepočítať hneď (bez čakania), lebo prehliadač tlačí ihneď po udalosti
    function hned() { clearTimeout(cakanie); uprav(document); }
    if (window.matchMedia) {
      var mq = window.matchMedia('print');
      if (mq.addEventListener) mq.addEventListener('change', hned); else if (mq.addListener) mq.addListener(hned);
    }
    window.addEventListener('beforeprint', hned);
    window.addEventListener('afterprint', hned);
  }
  // animácia opráv: odkrytie oblúčikov prvku .slabiky / .obluciky (stav pozri hlavičku 1.14) a ich rozmery
  // 1.15: nový obrázok sa nastaví až po načítaní (predošlý dovtedy ostáva); vracia Promise, ktorý sa splní po nastavení.
  // Stav pripravený cez oblucikyPriprav (alebo už raz použitý) sa nastaví hneď.
  function oblucikyOdkry(sp, stav) {
    sp.__oblStav = stav || null;
    var c = sp.__obl; if (!c) return Promise.resolve();
    var z = obrOblucikov(sp, sp.__oblStav, true), tok = sp.__oblTok = (sp.__oblTok || 0) + 1;   // 1.16: poradie volaní na prvku, nie na rozložení
    if (z.hotovy) { pouziObr(sp, z); return Promise.resolve(); }
    return z.caka.then(function () { if (sp.__obl === c && sp.__oblTok === tok) pouziObr(sp, z); });
  }
  // pripraví obrázky pre zoznam stavov; Promise sa splní, keď sú všetky načítané
  function oblucikyPriprav(sp, stavy) {
    if (!sp.__obl) return Promise.resolve();
    return Promise.all((stavy || []).map(function (st) { return obrOblucikov(sp, st || null, true).caka; })).then(function () {});
  }
  // oblúčiky prvku v súradniciach okna v čase volania (aj po posune stránky) a dĺžka dráhy každého
  function oblucikyInfo(sp) {
    var c = sp.__obl; if (!c) return [];
    var px = posunOblucikov(sp, c);
    return c.loc.map(function (a) { return { l: a.x0 - c.off[a.i] + c.lave[a.i] + px, r: a.x1 - c.off[a.i] + c.lave[a.i] + px, riadok: a.i, dlzka: a.L, em: a.em }; });
  }
  // 1.15: krúžok v texte – stred v strede písmen slova (od najvyššieho po najnižšie písmeno, aspoň po základnú líniu)
  function kruzkyTextu(koren) {
    var els = koren.querySelectorAll ? Array.prototype.slice.call(koren.querySelectorAll('.zakruzkovane')) : [];
    if (koren.matches && koren.matches('.zakruzkovane')) els.push(koren);
    els.forEach(function (el) {
      if (el.closest('ins.vsuvka')) return;
      var hore = -1e9, dol = 0, w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n;
      while ((n = w.nextNode())) {
        if (n.parentElement.closest('ins.vsuvka')) continue;      // vsuvka nad slovom k nemu nepatrí
        var rez = rezPrvku(n.parentElement);
        for (var j = 0; j < n.data.length; j++) {
          var ch = n.data.charAt(j); if (biely(ch)) continue;
          hore = Math.max(hore, vyska(rez, ch)); dol = Math.max(dol, hlbka(rez, ch));
        }
      }
      if (hore < -1e8) { hore = 0.41; dol = 0; }
      el.style.setProperty('--kr-stred', ((hore - dol) / 2).toFixed(4) + 'em');
    });
  }
  // krúžok prvku .zakruzkovane (v texte aj vo vsuvke): polosi stredovej čiary, hrúbka a dĺžka dráhy v px, em textu
  function kruzokInfo(el) {
    var cs = getComputedStyle(el, '::before'), w = parseFloat(cs.width), h = parseFloat(cs.height), ins = el.closest('ins.vsuvka');
    if (!(w > 0) || !(h > 0) || cs.display === 'none') return null;
    // hrúbka podľa pravidla (0,075 em textu), nie zaokrúhlená prehliadačom: dĺžka dráhy je potom rovnaká ako v module
    var em = parseFloat(getComputedStyle(ins ? ins.parentElement : el).fontSize), hr = Z.kruzok.hrubka * em, rx = (w - hr) / 2, ry = (h - hr) / 2;
    return { rx: rx, ry: ry, hrubka: hr, dlzka: Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry))), em: em };
  }
  global.WasgensteigVsuvka = { uprav: uprav, vyskaNadLiniou: vyskaNadLiniou, oddelenieInfo: oddelenieInfo, spoluInfo: spoluInfo, oblucikyOdkry: oblucikyOdkry, oblucikyPriprav: oblucikyPriprav, oblucikyInfo: oblucikyInfo, kruzokInfo: kruzokInfo, znamienkoInfo: znamienkoInfo, ZNAMIENKO: ZN, PRAVIDLO: V, ZNACKY: Z, LOMKA: L, NAHRADA: N, TABULKA: TAB, PROFILY: PROFILY, POSUN: P, verzia: '1.35', SADZBA: SADZBA, sadzbaInfo: sadzbaInfo };
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  }
})(typeof window !== 'undefined' ? window : this);
