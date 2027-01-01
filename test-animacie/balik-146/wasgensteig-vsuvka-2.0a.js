/*!
 * Wasgensteig – vsuvka: výška nad písmenami (variant B) a značky vo vsuvke (D), lomka, oblúčiky, náhrada, krúžok v texte, prečiarknuté znamienko, sadzba v priestore, zvýraznenie, výška čiary, znak oddelene, znak spolu, logo tvorby, verzia 2.0, 31. 12. 2026
 * Pravidlá sú v dokumente „Wasgensteig – identita“, bod Vsuvka. Pri rozpore platí dokument.
 * Rovnaké pravidlo a rovnakú tabuľku používa modul príspevkov wasgensteig-ig.js (od verzie 1.12).
 * 2.0: písmo Orol 21 1.001 namiesto EB Garamond (Michael Hock 31. 12. 2026). Tabuľky TAB (výšky), PROFILY, ZNAMIENKA
 *      pre rezy r, i, R, I z obrysov Orla 21 rovnakými pravidlami ako doteraz; ZNAMIENKA_LOMKA a ZNAMIENKA_VYSSIE sú prázdne,
 *      lebo Orol 21 má mäkčeň nad písmenom aj pri ď, ľ, Ľ (prečiarknuté znamienko je tam vodorovné). Rámik písma 0,96 / 0,29 em
 *      (NAD, POD, VYSKA_PISMA), vrch čiary prečiarknutia 0,285 em nad základnou líniou (stred 0,26 em pri výške malých písmen
 *      0,483 em), neznámy znak 0,496 em, vsuvka 0,566 – 0,80 em nad líniou, neznámy znak vo vsuvke 0,76 / 0,25 em,
 *      krúžok vo vsuvke s rámikom výšky písma 1,25 em, medzera sadzby 0,266 em (medzera Orla 21), stred malých písmen pri
 *      výške vsuvky 0,24 em, základná línia vsuvky 0,835 em pod vrchom jej riadku (do 1.47 0,8545), stred krúžku bez merania
 *      0,251 em. Vsuvka smie pri posune nabok uhnúť od stríšky o polovicu svojej šírky a polovicu šírky stríšky (0,18 em),
 *      stríška tak ostane čiastočne pod ňou (do 1.47 len o polovicu svojej šírky): lomka cez Ú siaha vyššie (znamienko
 *      0,906 em) a vsuvka „V“ v ÚVstupe by ju inak pretínala. Logo tvorby bez zmeny (písmo Wasgensteig Logo).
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
 * Výšky a hĺbky písmen sú z písma Orol 21 1.001 (Regular, Italic, Medium, Medium Italic); neznámy znak sa berie ako vysoký.
 */
(function (global) {
  'use strict';
  // sklon: písmeno vedľa vsuvky sa počíta nižšie o sklon × vzdialenosť za okrajom (0,03 em za každú 0,01 em)
  var V = { velkost: 0.85, min: 0.566, max: 0.80, medzera: 0.07, okraj: 0.02, sklon: 3, neznamaVyska: 0.76, neznamaHlbka: 0.25 };
  // posun od dolných ťahov (1.8) a od písmen pod textom (1.10) – rovnaké ako SABLONA.posun v module príspevkov: krok v em textu
  var P = { krok: 0.005 };
  // značky vo vsuvke (em vsuvky, čiary v em textu) – rovnaké ako SABLONA.vsuvka.znacky v module príspevkov
  var Z = { podciarknutie: { odLinie: 0.15, hrubka: 0.05 }, kruzok: { hrubka: 0.075, bok: 0.25, okraj: 0.06 }, medzeraHore: 0.05 };
  // písmo Orol 21 1.001: výška nad a pod základnou líniou (em) – rámik písma v riadku
  var NAD = 0.96, POD = 0.29;
  // náhrada – rovnaké ako SABLONA.nahrada v module príspevkov: od susednej vsuvky alebo náhrady aspoň 0,15 em,
  // od lomky pod ňou aspoň 0,05 em (em textu)
  var N = { odstup: 0.15, odSkrtu: 0.05 };
  // prečiarknuté znamienko (1.17) – rovnaké ako SABLONA.znamienko v module príspevkov 1.24 (em písma):
  // čiara 0,05 em cez stred rámika znamienka, o 0,07 em dlhšia na každú stranu, od písmena a susedných znakov
  // aspoň 0,04 em, nikdy kratšia ako znamienko; tabuľka ZNAMIENKA = [mx0, mx1, x0, x1, y] v tisícinách em
  var ZN = { hrubka: 0.05, presah: 0.07, odstup: 0.04, medzeraZvisle: 0.02, odstupVyssie: 0.02 };
  var ZNAMIENKA = {"r":{"č":[126,409,56,479,618],"ň":[161,444,91,514,618],"š":[92,375,22,445,618],"ť":[25,308,-45,378,742],"ž":[111,394,41,464,618],"á":[231,395,161,465,623],"é":[241,405,171,475,623],"í":[83,246,13,316,623],"ó":[249,412,179,482,623],"ú":[258,421,188,491,623],"ý":[276,439,206,509,623],"ŕ":[208,372,138,442,623],"ô":[109,392,39,462,618],"ä":[100,412,30,482,648],"Č":[212,474,142,544,809],"Ď":[200,461,130,531,796],"Ň":[306,567,236,637,796],"Š":[203,464,133,534,809],"Ť":[236,498,166,568,796],"Ž":[214,475,144,545,796],"Á":[363,519,293,589,829],"É":[321,477,251,547,801],"Í":[164,319,94,389,801],"Ó":[340,495,270,565,814],"Ú":[364,520,294,590,801],"Ý":[367,523,297,593,801],"Ŕ":[293,449,223,519,801],"Ô":[214,475,144,545,809],"Ä":[220,548,150,618,822],"ĺ":[88,244,18,314,825],"Ĺ":[157,313,87,383,801],"ľ":[12,295,-58,365,834],"Ľ":[81,342,11,412,805],"ď":[237,520,167,590,834]},"i":{"č":[187,451,117,521,613],"ň":[229,494,159,564,613],"š":[154,418,84,488,613],"ť":[115,379,45,449,713],"ž":[164,428,94,498,613],"á":[233,394,163,464,623],"é":[235,396,165,466,623],"í":[123,283,53,353,623],"ó":[241,402,171,472,623],"ú":[256,417,186,487,623],"ý":[257,417,187,487,623],"ŕ":[202,362,132,432,623],"ô":[165,429,95,499,613],"ä":[179,448,109,518,645],"Č":[302,554,232,624,803],"Ď":[294,547,224,617,790],"Ň":[339,592,269,662,790],"Š":[234,486,164,556,803],"Ť":[262,515,192,585,790],"Ž":[248,500,178,570,790],"Á":[309,461,239,531,809],"É":[338,490,268,560,798],"Í":[197,350,127,420,798],"Ó":[360,512,290,582,810],"Ú":[372,524,302,594,798],"Ý":[306,459,236,529,798],"Ŕ":[308,461,238,531,798],"Ô":[285,537,215,607,803],"Ä":[250,519,180,589,820],"ĺ":[195,356,125,426,819],"Ĺ":[197,350,127,420,798],"ľ":[137,401,67,471,826],"Ľ":[146,398,76,468,790],"ď":[308,572,238,642,826]},"R":{"č":[123,417,53,487,621],"ň":[167,461,97,531,621],"š":[91,385,21,455,621],"ť":[26,320,-44,390,746],"ž":[111,405,41,475,621],"á":[240,410,170,480,623],"é":[239,409,169,479,623],"í":[88,258,18,328,623],"ó":[247,417,177,487,623],"ú":[269,439,199,509,623],"ý":[284,453,214,523,623],"ŕ":[215,385,145,455,623],"ô":[103,396,33,466,621],"ä":[99,430,29,500,648],"Č":[203,474,133,544,812],"Ď":[194,465,124,535,800],"Ň":[295,567,225,637,800],"Š":[196,467,126,537,812],"Ť":[227,499,157,569,800],"Ž":[204,475,134,545,800],"Á":[365,527,295,597,829],"É":[319,481,249,551,801],"Í":[171,333,101,403,801],"Ó":[331,493,261,563,814],"Ú":[367,528,297,598,801],"Ý":[368,530,298,600,801],"Ŕ":[299,460,229,530,801],"Ô":[201,472,131,542,812],"Ä":[215,559,145,629,822],"ĺ":[93,254,23,324,825],"Ĺ":[156,317,86,387,801],"ľ":[13,307,-57,377,837],"Ľ":[81,352,11,422,808],"ď":[236,530,166,600,837]},"I":{"č":[187,462,117,532,616],"ň":[230,504,160,574,616],"š":[158,433,88,503,616],"ť":[119,394,49,464,716],"ž":[169,444,99,514,616],"á":[235,402,165,472,623],"é":[237,404,167,474,623],"í":[117,283,47,353,623],"ó":[245,411,175,481,623],"ú":[258,424,188,494,623],"ý":[258,425,188,495,623],"ŕ":[200,367,130,437,623],"ô":[165,439,95,509,616],"ä":[170,467,100,537,645],"Č":[300,562,230,632,806],"Ď":[297,560,227,630,793],"Ň":[340,602,270,672,793],"Š":[234,497,164,567,806],"Ť":[267,529,197,599,793],"Ž":[249,511,179,581,793],"Á":[310,468,240,538,809],"É":[342,501,272,571,798],"Í":[198,356,128,426,798],"Ó":[359,518,289,588,810],"Ú":[376,534,306,604,798],"Ý":[312,470,242,540,798],"Ŕ":[312,470,242,540,798],"Ô":[281,543,211,613,806],"Ä":[241,538,171,608,820],"ĺ":[198,365,128,435,819],"Ĺ":[197,356,127,426,798],"ľ":[139,414,69,484,830],"Ľ":[145,407,75,477,793],"ď":[322,597,252,667,830]}};
  // opačná lomka pri ľ, Ľ, ď (1.18 aj ĺ, Ĺ) – [mx0, mx1, my0, my1, ax, ay, bx, by] v tisícinách em (ako ZNAMIENKA_LOMKA v module 1.26)
  var ZNAMIENKA_LOMKA = {"r":{},"i":{},"R":{},"I":{}};
  // vyššia lomka (1.26, variant B, 26. 11. 2026) pri ľ a ď, keď lomke nadol prekáža vysoké písmeno za nimi
  // (k, h, l …): [ax, ay, bx, by, nie] – konce stredovej čiary v tisícinách em (o niečo strmšia, ide cez horný koniec
  // znamienka a presahuje nad písmená; dĺžka ako bežná lomka, dolný koniec 0,02 em za atramentom znamienka); od
  // vlastného písmena a od znaku za ním aspoň hrúbka/2 + 0,02 em (presný obrys); nie = znaky, s ktorými neobstojí
  var ZNAMIENKA_VYSSIE = {"r":{},"i":{},"R":{},"I":{}};
  // lomka pri jednom prečiarknutom znaku – rovnaké ako SABLONA.lomka v module príspevkov
  var L = { presah: 0.07, minVyska: 0.45, vynimky: 'oóôöOÓÔÖ0', nezname: [0.496, 0] };
  function tvarLomky(t) {
    t = t || L.nezname;
    var cy = (t[0] + t[1]) / 2;
    return { cy: cy, pol: Math.max(L.minVyska / 2, (t[0] - t[1]) / 2 + L.presah) };
  }
  // písmeno v em: [horný okraj, dolný okraj, ľavý a pravý okraj obrysu od začiatku písmena]; r = Regular, i = Italic
  var TAB = {"r":{"a":[0.496,-0.015,0.046,0.475],"á":[0.706,-0.015,0.046,0.475],"ä":[0.696,-0.015,0.046,0.475],"b":[0.714,-0.015,0.057,0.517],"c":[0.499,-0.017,0.061,0.415],"č":[0.695,-0.017,0.061,0.415],"d":[0.714,-0.015,0.062,0.535],"ď":[0.911,-0.015,0.062,0.535],"e":[0.498,-0.015,0.062,0.459],"é":[0.706,-0.015,0.062,0.459],"f":[0.705,0.0,0.038,0.347],"g":[0.496,-0.24,0.064,0.493],"h":[0.714,0.0,0.066,0.519],"i":[0.67,0.0,0.056,0.224],"í":[0.706,0.0,0.056,0.246],"j":[0.67,-0.228,-0.033,0.2],"k":[0.714,0.0,0.064,0.527],"l":[0.714,0.0,0.059,0.225],"ĺ":[0.902,0.0,0.059,0.244],"ľ":[0.911,0.0,0.012,0.295],"m":[0.496,0.0,0.063,0.797],"n":[0.496,0.0,0.063,0.517],"ň":[0.695,0.0,0.063,0.517],"o":[0.496,-0.015,0.053,0.489],"ó":[0.706,-0.015,0.053,0.489],"ô":[0.695,-0.015,0.053,0.489],"p":[0.496,-0.232,0.064,0.523],"q":[0.496,-0.232,0.055,0.509],"r":[0.496,0.0,0.057,0.386],"ŕ":[0.706,0.0,0.057,0.386],"s":[0.496,-0.015,0.056,0.371],"š":[0.695,-0.015,0.056,0.375],"t":[0.623,-0.008,0.026,0.331],"ť":[0.82,-0.008,0.025,0.331],"u":[0.496,-0.013,0.072,0.527],"ú":[0.706,-0.013,0.072,0.527],"v":[0.483,-0.015,0.024,0.475],"w":[0.483,-0.015,0.025,0.717],"x":[0.483,0.0,0.016,0.49],"y":[0.483,-0.226,0.023,0.506],"ý":[0.706,-0.226,0.023,0.506],"z":[0.483,0.0,0.051,0.413],"ž":[0.695,0.0,0.051,0.413],"ö":[0.696,-0.015,0.053,0.489],"ü":[0.696,-0.013,0.072,0.527],"ß":[0.726,-0.013,0.054,0.534],"A":[0.706,0.0,0.043,0.703],"Á":[0.906,0.0,0.043,0.703],"Ä":[0.871,0.0,0.043,0.703],"B":[0.69,0.0,0.069,0.571],"C":[0.704,-0.016,0.068,0.579],"Č":[0.881,-0.016,0.068,0.579],"D":[0.69,0.0,0.069,0.674],"Ď":[0.868,0.0,0.069,0.674],"E":[0.69,0.0,0.069,0.621],"É":[0.878,0.0,0.069,0.621],"F":[0.69,0.0,0.069,0.595],"G":[0.704,-0.016,0.068,0.615],"H":[0.69,0.0,0.084,0.737],"I":[0.69,0.0,0.059,0.312],"Í":[0.878,0.0,0.059,0.319],"J":[0.69,-0.016,0.021,0.391],"K":[0.69,0.0,0.087,0.714],"L":[0.69,0.0,0.069,0.609],"Ĺ":[0.878,0.0,0.069,0.609],"Ľ":[0.877,0.0,0.069,0.609],"M":[0.69,0.0,0.084,0.833],"N":[0.69,0.0,0.084,0.745],"Ň":[0.868,0.0,0.084,0.745],"O":[0.704,-0.016,0.068,0.66],"Ó":[0.892,-0.016,0.068,0.66],"Ô":[0.881,-0.016,0.068,0.66],"P":[0.69,0.0,0.069,0.557],"Q":[0.704,-0.143,0.068,0.661],"R":[0.69,0.0,0.069,0.672],"Ŕ":[0.878,0.0,0.069,0.672],"S":[0.704,-0.016,0.083,0.554],"Š":[0.881,-0.016,0.083,0.554],"T":[0.69,0.0,0.067,0.647],"Ť":[0.868,0.0,0.067,0.647],"U":[0.69,-0.016,0.08,0.689],"Ú":[0.878,-0.016,0.08,0.689],"V":[0.69,-0.019,0.058,0.71],"W":[0.69,-0.017,0.061,1.026],"X":[0.69,0.0,0.055,0.709],"Y":[0.69,0.0,0.044,0.706],"Ý":[0.878,0.0,0.044,0.706],"Z":[0.69,0.0,0.066,0.56],"Ž":[0.868,0.0,0.066,0.56],"Ö":[0.871,-0.016,0.068,0.66],"Ü":[0.871,-0.016,0.08,0.689],"0":[0.683,-0.013,0.063,0.525],"1":[0.672,0.0,0.041,0.308],"2":[0.683,0.0,0.041,0.491],"3":[0.672,-0.013,0.041,0.464],"4":[0.672,0.0,0.041,0.515],"5":[0.672,-0.013,0.041,0.455],"6":[0.683,-0.013,0.064,0.509],"7":[0.672,0.0,0.041,0.471],"8":[0.683,-0.013,0.06,0.504],"9":[0.683,-0.013,0.051,0.495],".":[0.114,-0.008,0.043,0.165],",":[0.111,-0.133,0.025,0.189],";":[0.487,-0.133,0.031,0.198],":":[0.487,-0.008,0.049,0.171],"!":[0.702,-0.008,0.081,0.203],"?":[0.714,-0.008,0.049,0.361],"-":[0.268,0.208,0.049,0.283],"–":[0.264,0.212,0.045,0.517],"—":[0.264,0.212,0.03,0.922],"„":[0.111,-0.104,0.051,0.362],"“":[0.714,0.5,0.051,0.362],"”":[0.714,0.5,0.051,0.362],"‚":[0.111,-0.104,0.055,0.209],"‘":[0.714,0.5,0.051,0.206],"’":[0.714,0.5,0.051,0.206],"'":[0.714,0.47,0.058,0.16],"\"":[0.714,0.47,0.058,0.313],"«":[0.414,0.11,0.044,0.367],"»":[0.414,0.11,0.044,0.367],"(":[0.732,-0.167,0.055,0.243],")":[0.741,-0.159,0.035,0.223],"[":[0.742,-0.168,0.076,0.28],"]":[0.742,-0.168,0.034,0.238],"{":[0.759,-0.169,0.044,0.245],"}":[0.744,-0.185,0.034,0.235],"/":[0.742,-0.15,0.02,0.396],"…":[0.114,-0.008,0.049,0.634],"*":[0.702,0.429,0.048,0.335],"+":[0.535,0.065,0.052,0.518],"=":[0.415,0.186,0.052,0.518],"%":[0.683,-0.013,0.046,0.64],"&":[0.69,-0.017,0.044,0.64],"@":[0.625,-0.147,0.048,0.693],"#":[0.672,0.0,0.04,0.62],"§":[0.719,-0.187,0.062,0.44]},"i":{"a":[0.494,-0.013,0.036,0.495],"á":[0.706,-0.013,0.036,0.495],"ä":[0.694,-0.013,0.036,0.495],"b":[0.714,-0.013,0.037,0.457],"c":[0.494,-0.013,0.041,0.419],"č":[0.686,-0.013,0.041,0.451],"d":[0.714,-0.013,0.037,0.507],"ď":[0.899,-0.013,0.037,0.572],"e":[0.494,-0.013,0.039,0.415],"é":[0.706,-0.013,0.039,0.415],"f":[0.716,0.0,0.037,0.393],"g":[0.494,-0.232,0.038,0.458],"h":[0.714,-0.013,0.032,0.524],"i":[0.671,-0.013,0.045,0.258],"í":[0.706,-0.013,0.045,0.283],"j":[0.671,-0.232,-0.147,0.262],"k":[0.714,-0.013,0.034,0.462],"l":[0.714,-0.013,0.05,0.267],"ĺ":[0.902,-0.013,0.05,0.356],"ľ":[0.899,-0.013,0.05,0.401],"m":[0.494,-0.013,0.032,0.759],"n":[0.494,-0.013,0.031,0.523],"ň":[0.686,-0.013,0.031,0.523],"o":[0.494,-0.013,0.043,0.432],"ó":[0.706,-0.013,0.043,0.432],"ô":[0.686,-0.013,0.043,0.432],"p":[0.494,-0.232,-0.019,0.451],"q":[0.494,-0.232,0.037,0.458],"r":[0.494,0.0,0.031,0.409],"ŕ":[0.706,0.0,0.031,0.409],"s":[0.494,-0.013,0.007,0.363],"š":[0.686,-0.013,0.007,0.418],"t":[0.614,-0.013,0.046,0.335],"ť":[0.786,-0.013,0.046,0.379],"u":[0.483,-0.013,0.049,0.516],"ú":[0.706,-0.013,0.049,0.516],"v":[0.483,-0.009,0.065,0.461],"w":[0.483,-0.009,0.067,0.67],"x":[0.483,-0.013,-0.053,0.419],"y":[0.483,-0.232,0.049,0.478],"ý":[0.706,-0.232,0.049,0.478],"z":[0.483,0.0,-0.025,0.42],"ž":[0.686,0.0,-0.025,0.428],"ö":[0.694,-0.013,0.043,0.456],"ü":[0.694,-0.013,0.049,0.516],"ß":[0.726,-0.013,0.032,0.51],"A":[0.706,0.0,-0.051,0.432],"Á":[0.886,0.0,-0.051,0.461],"Ä":[0.87,0.0,-0.051,0.519],"B":[0.69,0.0,0.042,0.543],"C":[0.704,-0.016,0.053,0.568],"Č":[0.873,-0.016,0.053,0.568],"D":[0.69,0.0,0.043,0.624],"Ď":[0.86,0.0,0.043,0.624],"E":[0.69,0.0,0.043,0.615],"É":[0.875,0.0,0.043,0.615],"F":[0.69,0.0,0.043,0.616],"G":[0.704,-0.016,0.053,0.574],"H":[0.69,0.0,0.043,0.66],"I":[0.69,0.0,0.043,0.278],"Í":[0.875,0.0,0.043,0.35],"J":[0.69,-0.016,-0.067,0.342],"K":[0.69,0.0,0.043,0.666],"L":[0.69,0.0,0.043,0.521],"Ĺ":[0.875,0.0,0.043,0.521],"Ľ":[0.86,0.0,0.043,0.521],"M":[0.69,0.0,0.047,0.799],"N":[0.69,0.0,0.047,0.667],"Ň":[0.86,0.0,0.047,0.667],"O":[0.704,-0.016,0.049,0.619],"Ó":[0.888,-0.016,0.049,0.619],"Ô":[0.873,-0.016,0.049,0.619],"P":[0.69,0.0,0.043,0.54],"Q":[0.704,-0.143,0.049,0.619],"R":[0.69,0.0,0.043,0.542],"Ŕ":[0.875,0.0,0.043,0.542],"S":[0.704,-0.016,-0.01,0.498],"Š":[0.873,-0.016,-0.01,0.498],"T":[0.69,0.0,0.08,0.62],"Ť":[0.86,0.0,0.08,0.62],"U":[0.69,-0.016,0.074,0.641],"Ú":[0.875,-0.016,0.074,0.641],"V":[0.69,-0.019,0.102,0.605],"W":[0.69,-0.017,0.106,0.904],"X":[0.69,0.0,-0.048,0.607],"Y":[0.69,0.0,0.093,0.617],"Ý":[0.875,0.0,0.093,0.617],"Z":[0.69,0.0,-0.039,0.573],"Ž":[0.86,0.0,-0.039,0.573],"Ö":[0.871,-0.016,0.049,0.619],"Ü":[0.857,-0.016,0.074,0.641],"0":[0.683,-0.013,0.058,0.516],"1":[0.672,0.0,0.039,0.288],"2":[0.683,0.0,-0.036,0.473],"3":[0.672,-0.013,-0.031,0.489],"4":[0.672,0.0,-0.014,0.442],"5":[0.672,-0.013,-0.01,0.486],"6":[0.683,-0.013,0.054,0.498],"7":[0.672,0.0,0.062,0.475],"8":[0.683,-0.013,0.034,0.498],"9":[0.683,-0.013,0.036,0.48],".":[0.114,-0.008,-0.005,0.119],",":[0.111,-0.133,-0.062,0.143],";":[0.487,-0.133,-0.055,0.224],":":[0.487,-0.008,0.0,0.204],"!":[0.702,-0.008,0.032,0.277],"?":[0.714,-0.008,0.082,0.408],"-":[0.268,0.208,0.035,0.256],"–":[0.264,0.212,0.032,0.474],"—":[0.264,0.212,0.021,0.853],"„":[0.111,-0.104,-0.029,0.305],"“":[0.714,0.5,0.099,0.433],"”":[0.714,0.5,0.099,0.433],"‚":[0.111,-0.104,-0.025,0.164],"‘":[0.714,0.5,0.099,0.288],"’":[0.714,0.5,0.099,0.288],"'":[0.714,0.47,0.129,0.249],"\"":[0.714,0.47,0.129,0.391],"«":[0.414,0.11,0.049,0.381],"»":[0.414,0.11,0.017,0.349],"(":[0.736,-0.167,0.035,0.321],")":[0.741,-0.162,-0.056,0.23],"[":[0.742,-0.168,-0.014,0.365],"]":[0.742,-0.168,-0.056,0.323],"{":[0.754,-0.168,0.028,0.33],"}":[0.742,-0.18,-0.055,0.248],"/":[0.742,-0.15,-0.066,0.472],"…":[0.114,-0.008,0.0,0.555],"*":[0.702,0.429,0.12,0.387],"+":[0.535,0.065,0.06,0.504],"=":[0.412,0.188,0.042,0.522],"%":[0.683,-0.013,0.094,0.59],"&":[0.688,-0.013,0.024,0.557],"@":[0.621,-0.144,0.034,0.659],"#":[0.672,0.0,0.031,0.621],"§":[0.716,-0.184,0.045,0.443]},"R":{"a":[0.495,-0.015,0.043,0.489],"á":[0.706,-0.015,0.043,0.489],"ä":[0.703,-0.015,0.043,0.489],"b":[0.714,-0.015,0.052,0.531],"c":[0.499,-0.017,0.057,0.419],"č":[0.702,-0.017,0.057,0.419],"d":[0.714,-0.015,0.057,0.549],"ď":[0.918,-0.015,0.057,0.549],"e":[0.498,-0.015,0.058,0.463],"é":[0.706,-0.015,0.058,0.463],"f":[0.705,0.0,0.037,0.354],"g":[0.496,-0.24,0.056,0.499],"h":[0.714,0.0,0.061,0.544],"i":[0.678,0.0,0.05,0.242],"í":[0.706,0.0,0.05,0.258],"j":[0.678,-0.229,-0.032,0.213],"k":[0.714,0.0,0.059,0.554],"l":[0.714,0.0,0.051,0.241],"ĺ":[0.902,0.0,0.051,0.254],"ľ":[0.918,0.0,0.013,0.307],"m":[0.496,0.0,0.058,0.827],"n":[0.496,0.0,0.058,0.542],"ň":[0.702,0.0,0.058,0.542],"o":[0.496,-0.015,0.049,0.494],"ó":[0.706,-0.015,0.049,0.494],"ô":[0.702,-0.015,0.049,0.494],"p":[0.496,-0.232,0.054,0.535],"q":[0.496,-0.232,0.05,0.522],"r":[0.496,0.0,0.048,0.404],"ŕ":[0.706,0.0,0.048,0.404],"s":[0.496,-0.015,0.056,0.376],"š":[0.702,-0.015,0.056,0.385],"t":[0.623,-0.008,0.022,0.345],"ť":[0.827,-0.008,0.022,0.345],"u":[0.496,-0.013,0.068,0.549],"ú":[0.706,-0.013,0.068,0.549],"v":[0.483,-0.015,0.019,0.492],"w":[0.483,-0.015,0.02,0.739],"x":[0.483,0.0,0.016,0.514],"y":[0.483,-0.226,0.016,0.522],"ý":[0.706,-0.226,0.016,0.522],"z":[0.483,0.0,0.052,0.42],"ž":[0.702,0.0,0.052,0.42],"ö":[0.703,-0.015,0.049,0.494],"ü":[0.703,-0.013,0.068,0.549],"ß":[0.726,-0.013,0.049,0.554],"A":[0.706,0.0,0.041,0.713],"Á":[0.906,0.0,0.041,0.713],"Ä":[0.878,0.0,0.041,0.713],"B":[0.69,0.0,0.063,0.574],"C":[0.704,-0.016,0.062,0.573],"Č":[0.888,-0.016,0.062,0.573],"D":[0.69,0.0,0.063,0.678],"Ď":[0.875,0.0,0.063,0.678],"E":[0.69,0.0,0.063,0.625],"É":[0.878,0.0,0.063,0.625],"F":[0.69,0.0,0.063,0.599],"G":[0.704,-0.016,0.062,0.621],"H":[0.69,0.0,0.078,0.754],"I":[0.69,0.0,0.055,0.327],"Í":[0.878,0.0,0.055,0.333],"J":[0.69,-0.016,0.016,0.395],"K":[0.69,0.0,0.083,0.729],"L":[0.69,0.0,0.063,0.613],"Ĺ":[0.878,0.0,0.063,0.613],"Ľ":[0.884,0.0,0.063,0.613],"M":[0.69,0.0,0.077,0.843],"N":[0.69,0.0,0.077,0.739],"Ň":[0.875,0.0,0.077,0.739],"O":[0.704,-0.016,0.062,0.654],"Ó":[0.892,-0.016,0.062,0.654],"Ô":[0.888,-0.016,0.062,0.654],"P":[0.69,0.0,0.063,0.561],"Q":[0.704,-0.143,0.062,0.654],"R":[0.69,0.0,0.063,0.687],"Ŕ":[0.878,0.0,0.063,0.687],"S":[0.704,-0.016,0.079,0.55],"Š":[0.888,-0.016,0.079,0.55],"T":[0.69,0.0,0.062,0.642],"Ť":[0.875,0.0,0.062,0.642],"U":[0.69,-0.016,0.074,0.699],"Ú":[0.878,-0.016,0.074,0.699],"V":[0.69,-0.019,0.049,0.714],"W":[0.69,-0.017,0.052,1.03],"X":[0.69,0.0,0.053,0.721],"Y":[0.69,0.0,0.037,0.716],"Ý":[0.878,0.0,0.037,0.716],"Z":[0.69,0.0,0.06,0.553],"Ž":[0.875,0.0,0.06,0.553],"Ö":[0.878,-0.016,0.062,0.654],"Ü":[0.878,-0.016,0.074,0.699],"0":[0.683,-0.013,0.057,0.519],"1":[0.672,0.0,0.04,0.319],"2":[0.683,0.0,0.04,0.489],"3":[0.672,-0.013,0.04,0.482],"4":[0.672,0.0,0.04,0.515],"5":[0.672,-0.013,0.04,0.453],"6":[0.683,-0.013,0.059,0.502],"7":[0.672,0.0,0.04,0.47],"8":[0.683,-0.013,0.056,0.5],"9":[0.683,-0.013,0.049,0.494],".":[0.129,-0.008,0.042,0.18],",":[0.113,-0.131,0.025,0.195],";":[0.487,-0.13,0.031,0.21],":":[0.487,-0.008,0.049,0.186],"!":[0.702,-0.008,0.081,0.218],"?":[0.714,-0.008,0.048,0.378],"-":[0.272,0.204,0.049,0.288],"–":[0.267,0.209,0.044,0.521],"—":[0.267,0.209,0.03,0.926],"„":[0.113,-0.101,0.051,0.389],"“":[0.714,0.5,0.051,0.388],"”":[0.714,0.5,0.051,0.389],"‚":[0.113,-0.101,0.055,0.215],"‘":[0.714,0.5,0.051,0.211],"’":[0.714,0.5,0.051,0.211],"'":[0.714,0.47,0.058,0.171],"\"":[0.714,0.47,0.058,0.343],"«":[0.414,0.11,0.044,0.367],"»":[0.414,0.11,0.044,0.367],"(":[0.733,-0.167,0.055,0.251],")":[0.741,-0.159,0.035,0.231],"[":[0.742,-0.168,0.076,0.283],"]":[0.742,-0.168,0.034,0.241],"{":[0.761,-0.171,0.044,0.246],"}":[0.745,-0.187,0.034,0.236],"/":[0.742,-0.15,0.02,0.403],"…":[0.129,-0.008,0.049,0.681],"*":[0.702,0.429,0.048,0.335],"+":[0.535,0.065,0.052,0.518],"=":[0.417,0.184,0.052,0.518],"%":[0.684,-0.013,0.046,0.64],"&":[0.693,-0.019,0.044,0.651],"@":[0.626,-0.149,0.048,0.711],"#":[0.672,0.0,0.04,0.623],"§":[0.721,-0.189,0.062,0.454]},"I":{"a":[0.494,-0.013,0.033,0.528],"á":[0.706,-0.013,0.033,0.528],"ä":[0.701,-0.013,0.033,0.528],"b":[0.714,-0.013,0.032,0.482],"c":[0.494,-0.013,0.037,0.431],"č":[0.692,-0.013,0.037,0.462],"d":[0.714,-0.013,0.033,0.533],"ď":[0.906,-0.013,0.033,0.597],"e":[0.494,-0.013,0.036,0.427],"é":[0.706,-0.013,0.036,0.427],"f":[0.716,0.0,0.036,0.401],"g":[0.494,-0.232,0.034,0.484],"h":[0.714,-0.013,0.028,0.557],"i":[0.678,-0.013,0.041,0.269],"í":[0.706,-0.013,0.041,0.283],"j":[0.678,-0.232,-0.145,0.273],"k":[0.714,-0.013,0.029,0.503],"l":[0.714,-0.013,0.047,0.279],"ĺ":[0.902,-0.013,0.047,0.365],"ľ":[0.906,-0.013,0.047,0.414],"m":[0.494,-0.013,0.027,0.802],"n":[0.494,-0.013,0.026,0.556],"ň":[0.692,-0.013,0.026,0.556],"o":[0.494,-0.013,0.04,0.447],"ó":[0.706,-0.013,0.04,0.447],"ô":[0.692,-0.013,0.04,0.447],"p":[0.494,-0.232,-0.022,0.477],"q":[0.494,-0.232,0.033,0.483],"r":[0.494,0.0,0.026,0.432],"ŕ":[0.706,0.0,0.026,0.432],"s":[0.494,-0.013,0.008,0.377],"š":[0.692,-0.013,0.008,0.433],"t":[0.614,-0.013,0.039,0.344],"ť":[0.792,-0.013,0.039,0.394],"u":[0.483,-0.013,0.044,0.548],"ú":[0.706,-0.013,0.044,0.548],"v":[0.483,-0.009,0.062,0.475],"w":[0.483,-0.009,0.064,0.678],"x":[0.483,-0.013,-0.057,0.438],"y":[0.483,-0.232,0.045,0.504],"ý":[0.706,-0.232,0.045,0.504],"z":[0.483,0.0,-0.024,0.439],"ž":[0.692,0.0,-0.024,0.444],"ö":[0.701,-0.013,0.04,0.476],"ü":[0.701,-0.013,0.044,0.548],"ß":[0.726,-0.013,0.027,0.519],"A":[0.706,0.0,-0.054,0.44],"Á":[0.886,0.0,-0.054,0.468],"Ä":[0.876,0.0,-0.054,0.538],"B":[0.69,0.0,0.037,0.555],"C":[0.704,-0.016,0.049,0.575],"Č":[0.88,-0.016,0.049,0.575],"D":[0.69,0.0,0.037,0.639],"Ď":[0.866,0.0,0.037,0.639],"E":[0.69,0.0,0.037,0.629],"É":[0.875,0.0,0.037,0.629],"F":[0.69,0.0,0.037,0.63],"G":[0.704,-0.016,0.049,0.582],"H":[0.69,0.0,0.037,0.682],"I":[0.69,0.0,0.037,0.291],"Í":[0.875,0.0,0.037,0.356],"J":[0.69,-0.016,-0.068,0.356],"K":[0.69,0.0,0.037,0.684],"L":[0.69,0.0,0.037,0.536],"Ĺ":[0.875,0.0,0.037,0.536],"Ľ":[0.866,0.0,0.037,0.536],"M":[0.69,0.0,0.042,0.821],"N":[0.69,0.0,0.042,0.68],"Ň":[0.866,0.0,0.042,0.68],"O":[0.704,-0.016,0.044,0.629],"Ó":[0.888,-0.016,0.044,0.629],"Ô":[0.88,-0.016,0.044,0.629],"P":[0.69,0.0,0.037,0.552],"Q":[0.704,-0.143,0.044,0.629],"R":[0.69,0.0,0.037,0.555],"Ŕ":[0.875,0.0,0.037,0.555],"S":[0.704,-0.016,-0.012,0.506],"Š":[0.88,-0.016,-0.012,0.506],"T":[0.69,0.0,0.08,0.637],"Ť":[0.866,0.0,0.08,0.637],"U":[0.69,-0.016,0.067,0.657],"Ú":[0.875,-0.016,0.067,0.657],"V":[0.69,-0.019,0.098,0.623],"W":[0.69,-0.017,0.102,0.93],"X":[0.69,0.0,-0.05,0.625],"Y":[0.69,0.0,0.089,0.635],"Ý":[0.875,0.0,0.089,0.635],"Z":[0.69,0.0,-0.04,0.585],"Ž":[0.866,0.0,-0.04,0.585],"Ö":[0.877,-0.016,0.044,0.629],"Ü":[0.864,-0.016,0.067,0.657],"0":[0.683,-0.013,0.053,0.522],"1":[0.672,0.0,0.037,0.3],"2":[0.683,0.0,-0.038,0.481],"3":[0.672,-0.013,-0.034,0.513],"4":[0.672,0.0,-0.015,0.451],"5":[0.672,-0.013,-0.011,0.495],"6":[0.683,-0.013,0.049,0.503],"7":[0.672,0.0,0.051,0.487],"8":[0.683,-0.013,0.03,0.503],"9":[0.683,-0.013,0.035,0.489],".":[0.129,-0.008,-0.005,0.136],",":[0.113,-0.131,-0.061,0.153],";":[0.487,-0.131,-0.055,0.236],":":[0.487,-0.008,0.001,0.218],"!":[0.702,-0.008,0.033,0.293],"?":[0.714,-0.008,0.082,0.43],"-":[0.272,0.204,0.034,0.265],"–":[0.267,0.209,0.031,0.488],"—":[0.267,0.209,0.02,0.878],"„":[0.113,-0.101,-0.029,0.338],"“":[0.714,0.5,0.099,0.466],"”":[0.714,0.5,0.099,0.466],"‚":[0.113,-0.101,-0.025,0.173],"‘":[0.714,0.5,0.099,0.297],"’":[0.714,0.5,0.099,0.297],"'":[0.714,0.47,0.129,0.262],"\"":[0.714,0.47,0.129,0.426],"«":[0.414,0.11,0.049,0.389],"»":[0.414,0.11,0.017,0.357],"(":[0.736,-0.167,0.035,0.326],")":[0.741,-0.163,-0.058,0.233],"[":[0.742,-0.168,-0.014,0.372],"]":[0.742,-0.168,-0.056,0.33],"{":[0.756,-0.17,0.024,0.336],"}":[0.744,-0.182,-0.055,0.257],"/":[0.742,-0.15,-0.066,0.488],"…":[0.129,-0.008,0.001,0.614],"*":[0.702,0.429,0.12,0.394],"+":[0.535,0.065,0.06,0.516],"=":[0.415,0.186,0.041,0.535],"%":[0.683,-0.013,0.095,0.605],"&":[0.69,-0.016,0.024,0.579],"@":[0.623,-0.146,0.035,0.695],"#":[0.672,0.0,0.031,0.638],"§":[0.718,-0.186,0.053,0.458]}};
  // profily písmen (1.8, tisíciny em): h = vrch obrysu v 8 pásoch šírky obrysu, d = spodok pri znakoch s dolným ťahom
  var PROFILY = {"h":{"r":{"a":[441,480,494,496,495,486,459,50],"á":[441,480,494,607,706,706,706,50],"ä":[441,696,696,496,495,696,696,50],"b":[670,714,714,495,496,490,466,415],"c":[393,451,482,496,499,499,492,472],"č":[393,667,695,670,631,671,695,695],"d":[418,469,492,496,495,681,714,714],"ď":[418,469,852,911,893,869,911,911],"e":[411,463,489,498,498,494,476,438],"é":[411,463,489,584,697,706,706,438],"f":[483,484,659,690,701,705,705,705],"g":[429,473,492,496,496,496,496,496],"h":[672,714,714,491,496,495,479,425],"i":[34,652,667,670,670,664,644,39],"í":[38,587,642,697,706,706,706,706],"j":[-181,-174,-176,-160,656,670,670,665],"k":[674,714,714,365,483,483,483,483],"l":[33,650,680,709,714,714,714,39],"ĺ":[37,789,844,898,902,902,902,902],"ľ":[899,911,884,849,866,896,911,911],"m":[496,496,496,496,465,496,496,466],"n":[454,496,496,491,496,495,479,424],"ň":[454,655,695,666,657,695,695,424],"o":[412,464,489,496,496,488,461,406],"ó":[413,464,489,590,706,706,706,407],"ô":[413,593,648,695,695,668,614,407],"p":[456,496,496,496,496,490,467,416],"q":[415,466,490,496,496,479,496,496],"r":[432,491,496,496,489,491,490,479],"ŕ":[432,491,496,571,664,706,706,706],"s":[456,483,494,496,496,492,480,456],"š":[639,695,694,654,638,673,695,695],"t":[483,483,599,623,623,483,483,483],"ť":[813,820,787,754,788,820,820,820],"u":[490,496,91,47,98,468,496,496],"ú":[490,496,91,634,706,706,706,496],"v":[483,483,483,483,273,483,483,483],"w":[483,483,483,417,423,274,483,483],"x":[483,483,483,483,450,483,483,483],"y":[483,483,483,483,270,483,483,483],"ý":[483,483,483,483,651,706,706,483],"z":[483,483,483,483,483,483,483,483],"ž":[483,677,695,662,641,680,695,695],"ö":[413,696,696,496,496,696,696,407],"ü":[490,696,695,47,683,696,689,496],"ß":[620,691,718,726,726,719,691,364],"A":[70,283,496,706,706,537,319,100],"Á":[70,283,496,776,906,906,319,100],"Ä":[70,283,871,865,841,871,852,100],"B":[690,690,690,690,690,685,667,629],"C":[581,655,692,704,704,698,685,659],"Č":[581,655,881,876,851,881,881,659],"D":[690,690,690,690,683,667,636,576],"Ď":[690,835,868,834,868,868,636,576],"E":[690,690,690,690,690,690,690,690],"É":[690,690,690,781,878,878,690,690],"F":[690,690,690,690,690,690,690,690],"G":[588,662,696,704,704,695,677,638],"H":[690,690,690,390,390,690,690,690],"I":[683,690,690,690,690,690,690,690],"Í":[684,690,690,783,860,878,878,878],"J":[43,42,690,690,690,690,690,690],"K":[690,690,690,690,677,690,690,690],"L":[690,690,690,690,57,57,82,209],"Ĺ":[690,835,878,878,57,57,82,209],"Ľ":[877,865,862,877,877,57,82,209],"M":[690,690,671,457,449,673,690,690],"N":[690,690,685,571,457,690,690,690],"Ň":[690,690,843,868,854,868,690,690],"O":[580,655,693,704,704,692,655,579],"Ó":[580,655,693,795,892,892,655,579],"Ô":[580,739,813,881,881,836,655,579],"P":[690,690,690,690,689,682,664,627],"Q":[579,655,693,704,704,693,655,579],"R":[690,690,690,690,683,661,603,62],"Ŕ":[690,690,729,878,878,878,603,62],"S":[652,686,700,704,703,697,679,642],"Š":[652,686,881,868,850,881,881,642],"T":[690,690,690,690,690,690,690,690],"Ť":[690,690,868,862,856,868,690,690],"U":[690,690,690,690,47,690,690,690],"Ú":[690,690,690,773,878,878,690,690],"V":[690,690,690,690,329,690,690,690],"W":[690,690,690,605,574,347,690,690],"X":[690,690,690,690,520,690,690,690],"Y":[690,690,690,690,440,690,690,690],"Ý":[690,690,690,743,878,878,690,690],"Z":[690,690,690,690,690,690,690,690],"Ž":[690,690,860,868,824,868,868,690],"Ö":[580,852,871,855,855,871,852,579],"Ü":[690,847,871,856,850,871,854,690],"0":[573,641,674,683,683,673,641,574],"1":[496,544,592,640,672,672,672,52],"2":[616,659,678,683,683,677,657,609],"3":[672,672,672,672,672,672,672,672],"4":[251,336,421,505,590,672,672,217],"5":[565,672,672,672,672,672,672,672],"6":[551,623,661,679,683,683,669,622],"7":[672,672,672,672,672,672,672,672],"8":[601,654,676,683,683,676,654,601],"9":[616,658,678,683,683,676,649,592],".":[92,106,112,114,114,112,106,92],",":[-41,48,111,111,111,111,111,111],";":[-38,55,469,483,487,487,484,473],":":[466,479,485,487,487,485,479,466],"!":[631,653,675,697,702,702,702,700],"?":[658,692,709,714,714,711,700,673],"-":[253,268,268,268,268,268,268,268],"–":[264,264,264,264,264,264,264,264],"—":[264,264,264,264,264,264,264,264],"„":[85,111,111,111,77,111,111,111],"“":[581,658,714,714,578,656,714,714],"”":[688,714,714,714,681,714,714,714],"‚":[-11,79,111,111,111,111,111,111],"‘":[542,580,619,658,697,714,714,714],"’":[595,687,714,714,714,714,714,714],"'":[714,714,714,714,714,714,714,714],"\"":[714,714,714,714,714,714,714,714],"«":[312,361,411,414,414,392,414,414],"»":[414,414,392,414,414,411,361,311],"(":[480,552,605,643,676,703,724,732],")":[735,741,724,696,664,624,571,497],"[":[742,742,742,742,742,742,742,742],"]":[734,742,742,742,742,742,742,742],"{":[327,612,695,722,738,748,755,759],"}":[-146,726,744,738,721,694,611,326],"/":[-16,115,246,377,508,640,742,742],"…":[114,113,-8,114,114,-8,113,114],"*":[631,624,607,702,702,607,624,631],"+":[326,326,326,535,535,326,326,326],"=":[415,415,415,415,415,415,415,415],"%":[676,683,668,381,541,672,672,335],"&":[327,657,687,690,688,661,396,99],"@":[507,579,614,625,625,618,589,522],"#":[489,489,598,672,489,649,672,489],"§":[625,692,713,719,719,714,692,398]},"i":{"a":[323,413,469,493,494,486,483,483],"á":[323,413,469,611,706,706,706,483],"ä":[323,413,684,694,687,687,694,682],"b":[251,500,661,714,714,492,494,489],"c":[323,399,448,478,493,494,492,473],"č":[331,409,635,686,670,640,686,686],"d":[326,417,472,494,494,546,684,714],"ď":[341,436,485,494,899,879,888,899],"e":[317,396,444,475,491,494,493,482],"é":[317,396,444,475,625,706,706,706],"f":[483,483,610,674,702,714,716,716],"g":[314,401,458,489,494,492,471,483],"h":[291,581,698,714,486,494,493,428],"i":[209,333,412,621,659,670,671,669],"í":[223,361,565,631,697,706,706,706],"j":[-178,-181,-113,121,361,631,670,671],"k":[254,505,663,714,714,434,471,483],"l":[208,336,464,592,652,690,714,714],"ĺ":[260,441,622,753,837,902,902,902],"ľ":[287,839,899,897,854,867,899,899],"m":[403,483,483,494,491,485,494,482],"n":[290,449,483,451,486,494,493,434],"ň":[290,449,483,686,682,648,686,686],"o":[350,418,460,485,494,494,487,456],"ó":[350,418,460,485,639,706,706,706],"ô":[350,418,564,613,662,686,686,648],"p":[47,324,455,483,456,488,494,491],"q":[313,402,458,489,494,492,470,483],"r":[223,408,476,483,454,489,494,491],"ŕ":[223,408,476,580,684,706,706,706],"s":[145,415,464,486,493,494,493,477],"š":[148,434,634,686,670,640,686,686],"t":[483,483,535,587,614,614,483,483],"ť":[483,745,786,773,732,758,786,786],"u":[378,470,483,126,221,424,483,483],"ú":[378,470,483,598,706,706,706,483],"v":[483,483,363,221,308,394,463,483],"w":[483,483,318,425,425,303,435,483],"x":[70,137,459,483,477,408,457,483],"y":[352,457,483,483,179,362,460,483],"ý":[352,457,483,554,673,706,706,483],"z":[100,460,483,483,483,483,483,483],"ž":[101,463,483,678,686,634,684,686],"ö":[355,425,667,694,694,494,693,694],"ü":[378,470,679,694,690,684,694,685],"ß":[283,556,657,702,722,726,726,711],"A":[113,223,333,443,553,664,706,573],"Á":[120,236,353,470,586,787,886,886],"Ä":[133,263,393,523,870,870,860,870],"B":[294,590,680,690,690,690,684,661],"C":[485,587,651,688,704,704,699,682],"Č":[485,587,651,824,873,843,873,873],"D":[344,620,690,690,690,683,664,624],"Ď":[344,620,690,855,860,847,860,624],"E":[338,617,690,690,690,690,690,690],"É":[338,617,690,690,865,875,875,690],"F":[339,617,690,690,690,690,690,690],"G":[487,589,653,689,704,704,699,682],"H":[365,633,690,690,385,386,638,690],"I":[140,278,417,555,622,664,690,690],"Í":[183,363,544,631,806,875,875,875],"J":[37,35,57,161,387,602,675,690],"K":[368,635,690,690,533,601,655,690],"L":[283,564,669,690,48,66,107,156],"Ĺ":[283,564,778,875,875,875,107,156],"Ľ":[283,822,860,826,859,860,107,156],"M":[445,690,690,560,413,564,690,690],"N":[367,664,690,690,547,363,565,690],"Ň":[367,664,690,824,860,835,860,860],"O":[501,595,656,691,704,704,693,645],"Ó":[501,595,656,691,838,888,888,645],"Ô":[501,595,656,782,854,873,856,645],"P":[294,586,678,690,690,689,680,653],"Q":[501,595,656,691,704,704,693,645],"R":[295,589,679,690,690,689,680,654],"Ŕ":[295,589,679,690,828,875,875,654],"S":[134,594,659,689,703,704,702,686],"Š":[134,594,659,826,873,842,873,873],"T":[690,690,690,690,690,690,690,690],"Ť":[690,690,827,860,817,860,860,690],"U":[515,670,690,44,91,255,591,690],"Ú":[515,670,690,44,850,875,875,690],"V":[690,690,435,322,437,553,662,690],"W":[690,543,503,605,459,423,604,690],"X":[97,192,690,690,523,570,651,690],"Y":[690,690,584,429,503,591,662,690],"Ý":[690,690,584,832,875,875,662,690],"Z":[129,222,690,690,690,690,690,690],"Ž":[129,222,690,825,860,834,860,860],"Ö":[501,595,656,864,871,838,871,868],"Ü":[515,670,690,854,857,838,857,847],"0":[469,568,629,666,682,683,677,641],"1":[478,514,550,587,623,659,672,672],"2":[118,513,623,663,681,683,681,661],"3":[134,75,672,672,672,672,672,672],"4":[232,298,364,431,497,563,629,672],"5":[134,464,672,672,672,672,672,672],"6":[444,543,608,650,674,683,683,674],"7":[668,672,672,672,672,672,672,672],"8":[290,552,630,666,681,683,681,660],"9":[517,604,649,674,683,683,678,650],".":[83,99,108,113,114,114,110,101],",":[-72,-12,49,110,111,111,111,111],";":[-48,35,111,111,460,483,487,485],":":[93,109,114,463,481,487,487,481],"!":[98,112,325,522,629,673,702,702],"?":[592,655,689,707,714,714,710,693],"-":[250,268,268,268,268,268,268,268],"–":[264,264,264,264,264,264,264,264],"—":[264,264,264,264,264,264,264,264],"„":[1,103,111,111,111,111,111,111],"“":[563,625,687,714,714,658,714,714],"”":[603,706,714,714,714,714,714,714],"‚":[-43,14,72,111,111,111,111,111],"‘":[536,571,606,641,676,711,714,714],"’":[558,616,675,714,714,714,714,714],"'":[615,714,714,714,714,714,714,714],"\"":[714,714,714,714,680,714,714,714],"«":[306,348,391,414,414,389,414,414],"»":[156,414,414,412,414,414,414,339],"(":[342,449,526,586,635,676,710,736],")":[-109,-50,25,120,243,741,738,679],"[":[58,281,505,728,742,742,742,742],"]":[-121,-121,-90,707,742,742,742,742],"{":[315,342,442,642,699,728,746,754],"}":[-127,-95,91,228,455,726,742,727],"/":[-24,100,223,347,470,593,717,742],"…":[114,114,-8,112,114,-8,111,114],"*":[631,629,610,702,702,702,619,631],"+":[324,324,324,406,535,535,324,324],"=":[400,412,412,412,412,412,412,412],"%":[632,680,683,662,462,558,654,672],"&":[288,346,596,666,686,688,686,648],"@":[412,517,577,609,621,621,613,575],"#":[242,484,484,635,672,496,672,672],"§":[331,406,637,689,710,716,716,708]},"R":{"a":[442,480,494,495,495,485,458,56],"á":[442,480,494,603,706,706,706,56],"ä":[442,703,703,495,667,703,703,56],"b":[656,714,714,495,496,491,468,416],"c":[396,452,482,496,499,499,492,471],"č":[396,668,702,680,636,677,702,702],"d":[418,469,492,496,495,689,714,714],"ď":[418,469,856,918,900,877,918,918],"e":[411,463,489,498,498,494,477,439],"é":[411,463,489,592,706,706,706,439],"f":[483,587,665,693,704,705,705,705],"g":[424,472,492,496,496,496,496,496],"h":[658,714,714,489,496,496,481,427],"i":[39,657,674,678,678,671,650,42],"í":[42,574,638,701,706,706,706,706],"j":[-181,-170,-171,400,668,678,678,670],"k":[660,714,714,368,483,483,483,483],"l":[37,638,673,707,714,714,714,42],"ĺ":[40,771,837,902,902,902,902,902],"ľ":[900,918,894,857,871,907,918,918],"m":[490,496,496,496,462,496,496,468],"n":[439,496,496,489,496,496,481,427],"ň":[439,649,702,678,665,702,702,427],"o":[412,464,488,496,496,488,461,406],"ó":[412,464,488,601,706,706,706,406],"ô":[542,597,653,702,702,679,623,406],"p":[439,496,496,495,496,491,468,417],"q":[416,467,491,496,495,473,496,496],"r":[417,481,496,496,487,491,491,480],"ŕ":[417,481,496,567,675,706,706,706],"s":[455,483,494,496,496,492,480,456],"š":[641,700,702,663,643,682,702,702],"t":[483,485,601,623,623,483,483,483],"ť":[809,827,799,759,794,827,827,827],"u":[481,496,129,52,117,475,496,496],"ú":[481,496,129,638,706,706,706,496],"v":[483,483,483,483,283,483,483,483],"w":[483,483,483,408,423,290,483,483],"x":[483,483,483,483,456,483,483,483],"y":[483,483,483,483,273,483,483,483],"ý":[483,483,483,483,660,706,706,483],"z":[483,483,483,483,483,483,483,483],"ž":[483,679,702,672,643,687,702,702],"ö":[412,703,703,666,659,703,703,406],"ü":[659,703,703,52,691,703,696,496],"ß":[616,692,719,726,726,717,686,355],"A":[73,287,504,706,706,531,316,101],"Á":[73,287,504,783,906,906,316,101],"Ä":[73,287,878,874,859,878,859,101],"B":[690,690,690,690,690,685,668,631],"C":[582,656,692,704,704,698,685,659],"Č":[582,656,888,885,855,888,888,659],"D":[690,690,690,690,684,668,637,577],"Ď":[690,838,875,839,875,875,637,577],"E":[690,690,690,690,690,690,690,690],"É":[690,690,690,789,878,878,690,690],"F":[690,690,690,690,690,690,690,690],"G":[590,664,697,704,703,694,674,345],"H":[690,690,690,690,639,690,690,690],"I":[683,690,690,690,690,690,690,690],"Í":[684,690,690,784,875,878,878,878],"J":[47,649,690,690,690,690,690,690],"K":[690,690,690,690,679,690,690,690],"L":[690,690,690,690,690,60,79,209],"Ĺ":[690,840,878,878,690,60,79,209],"Ľ":[884,881,861,884,884,60,79,209],"M":[690,690,690,495,470,690,690,690],"N":[690,690,690,606,490,690,690,690],"Ň":[690,690,848,875,859,875,690,690],"O":[581,656,693,704,704,692,655,579],"Ó":[581,656,693,808,892,892,655,579],"Ô":[581,746,820,888,888,847,655,579],"P":[690,690,690,690,689,683,665,627],"Q":[580,656,693,704,704,693,655,579],"R":[690,690,690,690,683,660,595,64],"Ŕ":[690,690,690,878,878,878,595,64],"S":[652,686,700,704,704,697,678,642],"Š":[652,819,888,877,853,888,888,642],"T":[690,690,690,690,690,690,690,690],"Ť":[690,690,875,872,861,875,875,690],"U":[690,690,690,690,51,690,690,690],"Ú":[690,690,690,775,878,878,690,690],"V":[690,690,690,690,330,690,690,690],"W":[690,690,690,605,586,352,690,690],"X":[690,690,690,690,525,690,690,690],"Y":[690,690,690,690,446,690,690,690],"Ý":[690,690,690,746,878,878,690,690],"Z":[690,690,690,690,690,690,690,690],"Ž":[690,690,865,875,826,875,875,690],"Ö":[581,861,878,866,867,878,860,579],"Ü":[690,854,878,867,862,878,862,690],"0":[573,641,674,683,683,673,641,574],"1":[500,549,599,649,672,672,672,56],"2":[616,659,678,683,683,677,657,609],"3":[672,672,672,672,672,672,672,672],"4":[253,338,423,507,592,672,672,221],"5":[576,672,672,672,672,672,672,672],"6":[553,624,662,679,683,683,669,623],"7":[672,672,672,672,672,672,672,672],"8":[601,654,676,683,683,676,654,600],"9":[615,658,678,683,683,676,649,592],".":[106,120,127,129,129,127,121,107],",":[-18,93,113,113,113,113,113,113],";":[-12,441,472,484,487,487,483,468],":":[464,478,485,487,487,485,478,464],"!":[623,647,672,696,702,702,702,702],"?":[661,694,710,714,714,709,695,667],"-":[251,272,272,272,272,272,272,272],"–":[267,267,267,267,267,267,267,267],"—":[267,267,267,267,267,267,267,267],"„":[113,113,113,113,101,113,113,113],"“":[588,673,714,714,570,654,714,714],"”":[714,714,714,714,702,714,714,714],"‚":[18,113,113,113,113,113,113,113],"‘":[543,584,624,665,705,714,714,714],"’":[619,714,714,714,714,714,714,714],"'":[714,714,714,714,714,714,714,714],"\"":[714,714,714,714,714,714,714,714],"«":[312,361,411,414,414,392,414,414],"»":[414,414,392,414,414,411,361,311],"(":[480,551,601,641,674,702,725,733],")":[738,741,722,695,662,621,567,492],"[":[742,742,742,742,742,742,742,742],"]":[729,742,742,742,742,742,742,742],"{":[333,655,701,725,741,751,757,761],"}":[-148,723,745,741,726,702,657,333],"/":[-13,120,254,387,521,654,742,742],"…":[129,128,-8,129,129,-8,128,129],"*":[631,624,607,702,702,607,624,631],"+":[329,329,329,535,535,329,329,329],"=":[417,417,417,417,417,417,417,417],"%":[677,684,668,381,541,672,672,335],"&":[331,658,689,693,692,668,396,108],"@":[506,581,615,626,626,619,589,521],"#":[493,493,597,672,493,658,672,493],"§":[631,696,716,721,721,715,689,404]},"I":{"a":[331,423,475,494,494,481,483,483],"á":[331,423,475,648,706,706,483,483],"ä":[331,423,697,701,675,698,701,666],"b":[267,531,662,714,714,491,494,489],"c":[325,401,450,480,493,494,491,473],"č":[332,410,636,692,678,644,692,692],"d":[332,424,475,494,494,590,690,714],"ď":[346,440,487,494,906,892,897,906],"e":[322,397,446,476,492,494,493,482],"é":[322,397,446,476,641,706,706,706],"f":[483,483,618,676,702,714,716,716],"g":[320,409,463,491,494,491,468,483],"h":[313,611,706,714,489,494,491,119],"i":[219,354,408,636,666,678,678,674],"í":[227,371,575,647,706,706,706,706],"j":[-173,-176,-76,170,387,650,678,678],"k":[281,559,675,714,714,437,478,483],"l":[220,356,492,612,654,696,714,714],"ĺ":[271,457,617,755,848,902,902,902],"ľ":[299,514,901,906,864,874,906,906],"m":[398,483,483,494,489,489,494,477],"n":[313,450,483,483,489,494,491,119],"ň":[313,450,483,692,680,672,692,692],"o":[354,421,461,485,494,494,486,455],"ó":[354,421,461,485,657,706,706,706],"ô":[354,421,568,618,669,692,692,652],"p":[66,362,458,483,482,488,494,491],"q":[320,408,463,491,494,491,466,483],"r":[239,405,477,483,451,487,494,491],"ŕ":[239,405,477,608,706,706,706,491],"s":[146,421,462,483,493,494,493,477],"š":[151,437,636,692,678,644,692,692],"t":[483,483,523,578,614,614,483,483],"ť":[483,735,792,788,744,764,792,792],"u":[380,470,483,134,266,431,483,483],"ú":[380,470,483,630,706,706,706,483],"v":[483,483,417,226,314,401,464,483],"w":[483,483,315,425,425,315,445,483],"x":[70,138,460,483,483,412,457,483],"y":[370,455,483,483,189,384,466,483],"ý":[370,455,483,579,706,706,706,483],"z":[105,464,483,483,483,483,483,483],"ž":[106,466,483,681,692,642,692,692],"ö":[360,428,683,701,700,658,700,701],"ü":[380,470,693,701,687,697,701,676],"ß":[289,562,662,705,723,726,725,706],"A":[112,223,334,445,556,666,706,561],"Á":[118,236,353,470,587,800,886,886],"Ä":[134,267,400,819,876,876,870,876],"B":[306,584,677,690,690,690,685,661],"C":[489,589,652,689,704,704,699,682],"Č":[489,589,652,827,880,851,880,880],"D":[356,614,690,690,690,683,664,623],"Ď":[356,614,690,855,866,855,866,623],"E":[350,611,690,690,690,690,690,690],"É":[350,611,690,690,875,875,875,690],"F":[349,609,690,690,690,690,690,690],"G":[491,592,654,691,704,704,698,682],"H":[380,628,690,690,387,435,645,690],"I":[148,298,449,579,624,670,690,690],"Í":[186,375,564,626,816,875,875,875],"J":[42,41,59,195,445,609,685,690],"K":[381,629,690,690,535,599,656,690],"L":[295,577,666,690,690,69,107,157],"Ĺ":[295,577,787,875,875,875,107,157],"Ľ":[295,820,866,835,866,866,107,157],"M":[459,690,690,616,426,581,690,690],"N":[376,664,690,690,587,407,580,690],"Ň":[376,664,690,826,866,843,866,866],"O":[502,597,657,692,704,704,692,644],"Ó":[502,597,657,692,860,888,888,644],"Ô":[502,597,657,788,862,880,864,644],"P":[303,582,673,690,690,689,680,653],"Q":[503,597,657,692,704,704,692,644],"R":[304,583,675,690,690,689,680,654],"Ŕ":[304,583,675,690,842,875,875,654],"S":[136,598,659,690,703,704,702,686],"Š":[136,598,659,829,880,851,880,880],"T":[690,690,690,690,690,690,690,690],"Ť":[690,690,827,866,824,866,866,690],"U":[532,664,690,46,92,265,609,690],"Ú":[532,664,690,46,869,875,875,690],"V":[690,690,517,324,442,560,662,690],"W":[690,683,499,605,487,429,612,690],"X":[98,194,690,690,543,576,652,690],"Y":[690,690,613,458,505,595,662,690],"Ý":[690,690,613,845,875,875,662,690],"Z":[134,229,690,690,690,690,690,690],"Ž":[134,229,690,830,866,843,866,866],"Ö":[502,597,657,873,877,844,877,875],"Ü":[532,664,690,862,864,842,864,857],"0":[472,570,631,667,682,683,677,640],"1":[480,518,555,592,629,667,672,672],"2":[121,523,626,665,681,683,681,661],"3":[144,81,672,672,672,672,672,672],"4":[232,298,365,431,497,563,630,672],"5":[144,470,672,672,672,672,672,672],"6":[444,546,610,650,674,683,683,674],"7":[652,672,672,672,672,672,672,672],"8":[292,556,631,666,681,683,681,660],"9":[523,607,650,674,683,683,678,648],".":[95,112,123,128,129,129,126,116],",":[-61,7,74,113,113,113,113,113],";":[-36,55,113,113,465,485,487,484],":":[105,123,431,467,482,487,487,480],"!":[110,126,361,587,633,680,702,702],"?":[600,660,693,710,714,714,707,687],"-":[249,272,272,272,272,272,272,272],"–":[267,267,267,267,267,267,267,267],"—":[267,267,267,267,267,267,267,267],"„":[23,113,113,113,113,113,113,113],"“":[569,636,702,714,714,657,714,714],"”":[624,714,714,714,714,714,714,714],"‚":[-33,33,98,113,113,113,113,113],"‘":[539,575,611,646,682,714,714,714],"’":[568,634,699,714,714,714,714,714],"'":[631,714,714,714,714,714,714,714],"\"":[714,714,714,714,669,714,714,714],"«":[306,349,391,414,414,389,414,414],"»":[156,414,414,409,414,414,413,338],"(":[345,452,529,589,637,678,711,736],")":[-109,-47,33,139,285,741,736,675],"[":[62,289,517,742,742,742,742,742],"]":[-114,-114,-57,707,742,742,742,742],"{":[316,346,473,653,704,731,747,756],"}":[-125,-85,137,240,487,733,744,726],"/":[-22,102,227,352,477,601,726,742],"…":[129,129,-8,128,129,-8,126,129],"*":[631,629,610,702,702,702,619,631],"+":[326,326,326,419,535,535,326,326],"=":[400,415,415,415,415,415,415,415],"%":[634,681,683,658,463,560,658,672],"&":[292,352,604,669,688,690,688,656],"@":[418,520,580,612,623,623,614,573],"#":[442,489,489,640,672,503,672,672],"§":[341,413,651,695,714,718,718,709]}},"d":{"r":{"g":[-216,-232,-239,-240,-240,-233,-211,-149],"j":[-228,-228,-228,-228,-224,-213,-192,-149],"p":[-232,-232,-232,-15,-15,-10,13,64],"q":[65,14,-9,-15,-15,-232,-232,-232],"y":[-226,-226,-203,-135,-14,128,269,411],"ý":[-226,-226,-203,-135,-14,128,269,411],"J":[-15,-16,-16,-7,17,66,214,634],"Q":[107,32,-5,-20,-91,-131,-143,-143],",":[-133,-133,-133,-99,-58,-17,25,66],";":[-133,-133,-133,-97,-55,-13,29,71],"„":[-104,-104,-47,31,-104,-104,-48,30],"‚":[-104,-104,-104,-86,-48,-9,30,68],"(":[80,4,-48,-89,-123,-150,-167,-162],")":[-159,-151,-129,-102,-71,-32,18,88],"[":[-168,-168,-168,-168,-168,-168,-168,-161],"]":[-168,-168,-168,-168,-168,-168,-168,-168],"{":[248,-37,-120,-147,-165,-169,-151,721],"}":[-185,-181,-175,-164,-147,-119,-38,248],"/":[-150,-150,-45,86,216,347,478,608],"%":[335,0,0,117,277,2,-13,-6],"@":[-34,-105,-137,-147,-147,-144,-129,-89],"#":[196,0,0,196,0,0,196,196],"§":[134,-160,-182,-187,-187,-181,-160,-94]},"i":{"f":[0,10,74,241,445,445,447,662],"g":[-231,-232,-232,-229,-211,-168,-13,234],"j":[-232,-232,-229,-212,-170,-25,216,457],"p":[-232,-202,-67,-13,-13,10,64,155],"q":[-8,-13,-10,-232,-232,-177,-10,235],"y":[-231,-232,-232,-230,-214,-172,-24,229],"ý":[-231,-232,-232,-230,-214,-172,-24,229],"ß":[0,33,-4,-13,-13,-3,30,100],"J":[-16,-16,-14,1,36,95,208,446],"Q":[42,-5,-28,-112,-140,-143,-137,188],",":[-133,-133,-118,-81,-43,-5,33,71],";":[-133,-133,-90,-38,13,65,365,378],"„":[-104,-104,-47,-104,-104,-77,-16,46],"‚":[-104,-104,-100,-65,-31,4,39,74],"(":[-104,-164,-167,331,455,549,624,682],")":[-162,-135,-102,-61,-12,48,125,230],"[":[-168,-168,-168,-168,-132,663,695,695],"]":[-168,-168,-168,-168,-154,69,293,516],"{":[-154,-168,-150,122,347,486,670,701],"}":[-180,-172,-155,-125,-67,131,233,260],"/":[-150,-122,1,124,247,370,493,616],"@":[-93,-133,-144,-144,-140,-124,-80,95],"#":[196,0,91,0,0,165,196,438],"§":[-176,-184,-184,-178,-157,-107,125,202]},"R":{"g":[-214,-232,-239,-240,-240,-233,-212,-159],"j":[-228,-229,-229,-228,-225,-214,-193,-150],"p":[-232,-232,-232,-214,-15,-11,12,64],"q":[65,13,-10,-15,-232,-232,-232,-232],"y":[-226,-226,-207,-146,-28,117,262,408],"ý":[-226,-226,-207,-146,-28,117,262,408],"J":[-16,-16,-16,-11,11,58,197,631],"Q":[106,32,-5,-20,-90,-131,-143,-143],",":[-131,-131,-131,-103,-61,-18,25,67],";":[-130,-130,-130,-97,-52,-7,38,83],"„":[-101,-101,-40,44,-101,-101,-58,27],"‚":[-101,-101,-101,-91,-51,-11,30,70],"(":[82,8,-46,-88,-120,-147,-167,-164],")":[-159,-151,-128,-100,-68,-28,23,94],"[":[-168,-168,-168,-168,-168,-168,-168,-154],"]":[-168,-168,-168,-168,-168,-168,-168,-168],"{":[241,-80,-128,-153,-167,-171,-149,722],"}":[-187,-183,-178,-167,-152,-128,-82,240],"/":[-150,-150,-62,71,205,338,472,605],"%":[335,0,0,108,268,2,-13,-6],"@":[-34,-106,-139,-149,-149,-146,-130,-78],"#":[196,0,0,196,0,0,196,196],"§":[127,-157,-183,-189,-189,-185,-164,-99]},"I":{"f":[0,1,66,180,394,442,444,657],"g":[-231,-232,-232,-231,-217,-180,-49,216],"j":[-232,-232,-229,-214,-175,-45,198,442],"p":[-232,-206,-105,-13,-13,6,58,151],"q":[-8,-13,-10,-232,-232,-180,-49,216],"y":[-230,-232,-232,-231,-218,-183,-59,211],"ý":[-230,-232,-232,-231,-218,-183,-59,211],"ß":[0,23,-6,-13,-13,-1,31,94],"J":[-15,-16,-15,-3,28,86,197,437],"Q":[43,-4,-25,-111,-139,-143,-141,186],",":[-131,-131,-121,-82,-44,-5,34,73],";":[-131,-131,-93,-40,12,65,351,366],"„":[-101,-101,-43,-101,-101,-88,-22,44],"‚":[-101,-101,-101,-68,-33,3,39,74],"(":[-101,-162,-167,289,435,541,622,683],")":[-163,-136,-103,-63,-16,45,122,229],"[":[-168,-168,-168,-168,-132,636,688,688],"]":[-168,-168,-168,-168,-166,60,287,514],"{":[-153,-170,-159,87,334,443,662,700],"}":[-182,-174,-157,-129,-78,100,228,258],"/":[-150,-133,-9,116,241,365,490,614],"@":[-91,-134,-146,-146,-142,-125,-76,89],"#":[196,0,76,0,0,155,196,243],"§":[-178,-186,-186,-181,-163,-118,120,192]}}};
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
  // pole: šírka textového poľa príspevku v em (710 / 38); medzera: šírka medzery Orla 21 v em
  // uzke (1.21, Michael Hock 29. 11. 2026): keď je text užší ako pole, pole je široké ako text; najprv sa skráti
  // odstup okraja (najmenej odstupMin), potom sa zmenší písmo (--sadzba-mierka na článku), pri texte s okrajom
  // najviac na mierkaMin (potom sa verš zalomí pred okrajom); medzera stĺpca sa neskracuje
  var SADZBA = { medzera: 0.266, schod: 2, stlpec: 0.5, okraj: { velkost: 0.7, odstup: 1 }, pole: 710 / 38,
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
        var zo = bx.top + bo * em + 0.835 * ko * em, stred = (bx.left + bx.right) / 2;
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
  var VYSKA_PISMA = 0.96, FARBY = { cervena: '#A73923', zelena: '#1E7359', modra: '#3A5AA1' };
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
      var bx = ins.getBoundingClientRect(), zakl = bx.top + bb * em + 0.835 * k * em, yv = zakl - bb * em, x = (bx.left + bx.right) / 2;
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
      if (!(stred === stred)) stred = 0.251;
      Array.prototype.forEach.call(el.getClientRects(), function (r) {
        out.push({ typ: 'e', cx: (r.left + r.right) / 2, cy: r.top + (VYSKA_PISMA - stred) * emk, rx: r.width / 2 - bw / 2, ry: 0.625 * emk + bw / 2, hr: bw });
      });
    });
    Array.prototype.forEach.call(b.querySelectorAll('.lomka'), function (el) {
      var tv = el.__lomka, z = el.__lomkaZ;
      if (!tv || !z || z.base == null) return;
      var vo = el.closest('ins.vsuvka'), emc = parseFloat(getComputedStyle(el).fontSize), base = z.base;
      if (vo) {   // lomka vo vsuvke: základná línia vsuvky
        var emt = parseFloat(getComputedStyle(vo.parentElement).fontSize), cs = getComputedStyle(vo);
        var k = parseFloat(cs.getPropertyValue('--k')) || V.velkost, bb = parseFloat(cs.getPropertyValue('--b')) || V.max;
        base = vo.getBoundingClientRect().top + 0.835 * k * emt;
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
      el.style.setProperty('--vyska-ciary', (a / em - (VYSKA_PISMA - 0.675)).toFixed(4) + 'em');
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
      var box = ins.getBoundingClientRect(), zakl = box.top + bTeraz * em + 0.835 * k * em;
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
      var stred = zakl - 0.24 * em, ok = V.okraj * em;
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
          if (hore < -1e8) { hore = 0.496; dol = 0; }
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
            if (it.nh ? (stred < it.skrt.l || stred > it.skrt.r) : Math.abs(stred - it.miesto) > (r - l) / 2 + STRISKA.sirka / 2 * em) { stop[smer] = true; return; }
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
              if (it.nh ? (stred < it.skrt.l || stred > it.skrt.r) : Math.abs(stred - it.miesto) > (r - l) / 2 + STRISKA.sirka / 2 * em) { stop[smer] = true; return; }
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
      if (hore < -1e8) { hore = 0.496; dol = 0; }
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
  global.WasgensteigVsuvka = { uprav: uprav, vyskaNadLiniou: vyskaNadLiniou, oddelenieInfo: oddelenieInfo, spoluInfo: spoluInfo, oblucikyOdkry: oblucikyOdkry, oblucikyPriprav: oblucikyPriprav, oblucikyInfo: oblucikyInfo, kruzokInfo: kruzokInfo, znamienkoInfo: znamienkoInfo, ZNAMIENKO: ZN, PRAVIDLO: V, ZNACKY: Z, LOMKA: L, NAHRADA: N, TABULKA: TAB, PROFILY: PROFILY, POSUN: P, verzia: '2.0', SADZBA: SADZBA, sadzbaInfo: sadzbaInfo };
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  }
})(typeof window !== 'undefined' ? window : this);
