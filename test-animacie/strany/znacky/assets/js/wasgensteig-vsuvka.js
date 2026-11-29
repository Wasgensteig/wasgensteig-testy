/*!
 * Wasgensteig – vsuvka: výška nad písmenami (variant B) a značky vo vsuvke (D), lomka, oblúčiky, náhrada, verzia 1.12, 22. 11. 2026
 * Pravidlá sú v dokumente „Wasgensteig – identita“, bod Vsuvka. Pri rozpore platí dokument.
 * Rovnaké pravidlo a rovnakú tabuľku používa modul príspevkov wasgensteig-ig.js (od verzie 1.12).
 * 1.12: odkrývanie oblúčikov pre animáciu opráv: WasgensteigVsuvka.oblucikyOdkry(prvok, stav) a oblucikyInfo(prvok).
 *      stav {oblucik: i, podiel: p} = oblúčiky pred i celé, oblúčik i odkrytý zľava do podielu p (mäkká hrana 0,25 em),
 *      ďalšie skryté; {hrana: X} = viditeľné len vľavo od zvislej hrany X (px stránky, spätné zmazanie); null = celé.
 *      Bez volania sa kreslí rovnako ako vo verzii 1.11. CSS ostáva 1.12.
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
  // lomka pri jednom prečiarknutom znaku – rovnaké ako SABLONA.lomka v module príspevkov
  var L = { presah: 0.07, minVyska: 0.45, vynimky: 'oóôöOÓÔÖ0', nezname: [0.41, 0] };
  function tvarLomky(t) {
    t = t || L.nezname;
    var cy = (t[0] + t[1]) / 2;
    return { cy: cy, pol: Math.max(L.minVyska / 2, (t[0] - t[1]) / 2 + L.presah) };
  }
  // písmeno v em: [horný okraj, dolný okraj, ľavý a pravý okraj obrysu od začiatku písmena]; r = Regular, i = Italic
  var TAB = {"r":{"a":[0.414,-0.014,0.037,0.398],"á":[0.649,-0.014,0.037,0.398],"ä":[0.608,-0.014,0.037,0.398],"b":[0.705,-0.014,0.016,0.48],"c":[0.414,-0.015,0.035,0.372],"č":[0.648,-0.015,0.035,0.372],"d":[0.704,-0.019,0.035,0.504],"ď":[0.705,-0.019,0.035,0.542],"e":[0.414,-0.015,0.03,0.365],"é":[0.649,-0.015,0.03,0.365],"f":[0.706,-0.003,0.024,0.42],"g":[0.416,-0.29,0.011,0.441],"h":[0.705,-0.003,0.019,0.492],"i":[0.617,-0.003,0.024,0.226],"í":[0.649,-0.003,0.024,0.249],"j":[0.617,-0.287,-0.02,0.167],"k":[0.705,-0.003,0.019,0.479],"l":[0.705,-0.003,0.019,0.221],"ĺ":[0.86,-0.003,0.019,0.24],"ľ":[0.705,-0.003,0.019,0.277],"m":[0.43,-0.003,0.024,0.755],"n":[0.43,-0.003,0.024,0.505],"ň":[0.648,-0.003,0.024,0.505],"o":[0.414,-0.014,0.035,0.46],"ó":[0.649,-0.014,0.035,0.46],"ô":[0.648,-0.014,0.035,0.46],"p":[0.426,-0.285,0.019,0.484],"q":[0.421,-0.285,0.035,0.522],"r":[0.43,-0.003,0.029,0.329],"ŕ":[0.649,-0.003,0.029,0.329],"s":[0.414,-0.014,0.029,0.291],"š":[0.648,-0.014,0.029,0.291],"t":[0.475,-0.014,0.035,0.306],"ť":[0.646,-0.014,0.035,0.306],"u":[0.415,-0.019,0.029,0.517],"ú":[0.649,-0.019,0.029,0.517],"v":[0.405,-0.021,0.005,0.443],"w":[0.405,-0.023,0.005,0.69],"x":[0.405,-0.004,0.01,0.425],"y":[0.405,-0.285,0.005,0.443],"ý":[0.649,-0.285,0.005,0.443],"z":[0.416,-0.005,0.025,0.374],"ž":[0.648,-0.005,0.025,0.374],"ö":[0.608,-0.014,0.035,0.46],"ü":[0.608,-0.019,0.029,0.517],"ß":[0.706,-0.015,0.024,0.474],"A":[0.686,-0.005,-0.002,0.697],"Á":[0.838,-0.005,-0.002,0.697],"Ä":[0.795,-0.005,-0.002,0.697],"B":[0.657,-0.005,0.019,0.547],"C":[0.663,-0.015,0.046,0.655],"Č":[0.823,-0.015,0.046,0.655],"D":[0.659,-0.007,0.029,0.719],"Ď":[0.823,-0.007,0.029,0.719],"E":[0.653,-0.005,0.037,0.539],"É":[0.838,-0.005,0.037,0.539],"F":[0.66,-0.005,0.03,0.485],"G":[0.663,-0.014,0.045,0.693],"H":[0.653,-0.005,0.037,0.77],"I":[0.653,-0.005,0.019,0.322],"Í":[0.838,-0.005,0.019,0.322],"J":[0.653,-0.2,-0.069,0.3],"K":[0.655,-0.005,0.031,0.688],"L":[0.653,-0.005,0.027,0.575],"Ĺ":[0.838,-0.005,0.027,0.575],"Ľ":[0.669,-0.005,0.027,0.575],"M":[0.656,-0.011,0.019,0.865],"N":[0.658,-0.017,0.012,0.782],"Ň":[0.823,-0.017,0.012,0.782],"O":[0.664,-0.014,0.045,0.718],"Ó":[0.838,-0.014,0.045,0.718],"Ô":[0.823,-0.014,0.045,0.718],"P":[0.658,-0.005,0.024,0.527],"Q":[0.664,-0.248,0.045,0.879],"R":[0.657,-0.021,0.024,0.718],"Ŕ":[0.838,-0.021,0.024,0.718],"S":[0.664,-0.016,0.04,0.422],"Š":[0.823,-0.016,0.04,0.422],"T":[0.694,-0.005,0.027,0.668],"Ť":[0.823,-0.005,0.027,0.668],"U":[0.653,-0.014,0.024,0.728],"Ú":[0.838,-0.014,0.024,0.728],"V":[0.653,-0.012,0.0,0.678],"W":[0.653,-0.016,0.0,0.93],"X":[0.656,-0.005,-0.005,0.699],"Y":[0.653,-0.005,0.0,0.621],"Ý":[0.838,-0.005,0.0,0.621],"Z":[0.676,-0.005,0.028,0.588],"Ž":[0.823,-0.005,0.028,0.588],"Ö":[0.795,-0.014,0.045,0.718],"Ü":[0.795,-0.014,0.024,0.728],"0":[0.63,-0.014,0.045,0.455],"1":[0.637,-0.003,0.092,0.418],"2":[0.63,-0.003,0.032,0.471],"3":[0.63,-0.038,0.05,0.439],"4":[0.642,-0.003,0.019,0.482],"5":[0.627,-0.038,0.072,0.42],"6":[0.642,-0.016,0.047,0.457],"7":[0.626,-0.032,0.036,0.485],"8":[0.63,-0.014,0.065,0.439],"9":[0.629,-0.031,0.053,0.463],".":[0.096,-0.014,0.06,0.17],",":[0.117,-0.147,0.02,0.182],";":[0.373,-0.147,0.02,0.182],":":[0.372,-0.014,0.07,0.18],"!":[0.649,-0.014,0.065,0.185],"?":[0.661,-0.014,0.07,0.311],"-":[0.255,0.17,0.029,0.245],"–":[0.239,0.185,0.05,0.5],"—":[0.239,0.185,0.05,0.9],"„":[0.117,-0.147,0.041,0.379],"“":[0.69,0.426,0.041,0.379],"”":[0.69,0.426,0.041,0.379],"‚":[0.117,-0.147,0.041,0.203],"‘":[0.691,0.427,0.039,0.201],"’":[0.69,0.426,0.041,0.203],"'":[0.676,0.444,0.062,0.138],"\"":[0.676,0.444,0.062,0.268],"«":[0.4,0.019,0.06,0.535],"»":[0.4,0.019,0.06,0.535],"(":[0.705,-0.214,0.04,0.265],")":[0.705,-0.214,0.05,0.275],"[":[0.702,-0.2,0.11,0.311],"]":[0.702,-0.2,0.02,0.221],"{":[0.715,-0.152,0.05,0.356],"}":[0.715,-0.152,0.02,0.326],"/":[0.665,-0.062,0.02,0.371],"…":[0.096,-0.014,0.06,0.626],"*":[0.67,0.372,0.034,0.307],"+":[0.482,-0.008,0.05,0.55],"=":[0.364,0.143,0.05,0.516],"%":[0.665,-0.062,0.015,0.635],"&":[0.599,-0.015,0.038,0.736],"@":[0.507,-0.131,0.05,0.699],"#":[0.57,-0.079,0.017,0.424],"§":[0.64,-0.148,0.024,0.346]},"i":{"a":[0.426,-0.014,-0.006,0.435],"á":[0.664,-0.014,-0.006,0.482],"ä":[0.613,-0.014,-0.006,0.505],"b":[0.707,-0.008,0.051,0.442],"c":[0.414,-0.015,0.015,0.331],"č":[0.657,-0.015,0.015,0.396],"d":[0.705,-0.014,0.005,0.52],"ď":[0.705,-0.014,0.005,0.669],"e":[0.414,-0.015,0.014,0.349],"é":[0.664,-0.015,0.014,0.414],"f":[0.706,-0.29,-0.194,0.503],"g":[0.414,-0.29,-0.096,0.441],"h":[0.707,-0.018,0.039,0.474],"i":[0.613,-0.014,0.027,0.323],"í":[0.664,-0.014,0.027,0.367],"j":[0.613,-0.29,-0.2,0.303],"k":[0.706,-0.021,0.016,0.44],"l":[0.709,-0.014,0.011,0.304],"ĺ":[0.867,-0.014,0.011,0.432],"ľ":[0.709,-0.014,0.011,0.448],"m":[0.414,-0.017,0.057,0.748],"n":[0.414,-0.016,0.036,0.483],"ň":[0.657,-0.016,0.036,0.483],"o":[0.414,-0.014,0.017,0.362],"ó":[0.664,-0.014,0.017,0.425],"ô":[0.641,-0.014,0.017,0.394],"p":[0.506,-0.286,-0.123,0.429],"q":[0.428,-0.286,0.001,0.459],"r":[0.419,-0.017,0.035,0.418],"ŕ":[0.664,-0.017,0.035,0.418],"s":[0.414,-0.014,-0.028,0.281],"š":[0.657,-0.014,-0.028,0.388],"t":[0.51,-0.014,0.023,0.329],"ť":[0.653,-0.014,0.023,0.391],"u":[0.418,-0.014,0.023,0.456],"ú":[0.664,-0.014,0.023,0.476],"v":[0.418,-0.014,0.047,0.397],"w":[0.42,-0.014,0.05,0.614],"x":[0.414,-0.014,-0.017,0.463],"y":[0.423,-0.29,-0.099,0.396],"ý":[0.664,-0.29,-0.099,0.396],"z":[0.418,-0.034,0.001,0.407],"ž":[0.657,-0.034,0.001,0.422],"ö":[0.613,-0.014,0.017,0.448],"ü":[0.613,-0.014,0.023,0.499],"ß":[0.706,-0.288,-0.173,0.626],"A":[0.676,-0.005,-0.06,0.608],"Á":[0.85,-0.005,-0.06,0.728],"Ä":[0.8,-0.005,-0.06,0.761],"B":[0.655,-0.005,-0.02,0.577],"C":[0.665,-0.014,0.078,0.707],"Č":[0.823,-0.014,0.078,0.707],"D":[0.655,-0.007,-0.004,0.745],"Ď":[0.823,-0.007,-0.004,0.745],"E":[0.66,-0.005,-0.032,0.623],"É":[0.85,-0.005,-0.032,0.623],"F":[0.662,-0.005,-0.01,0.625],"G":[0.663,-0.014,0.081,0.716],"H":[0.653,-0.005,-0.02,0.844],"I":[0.653,-0.005,-0.02,0.449],"Í":[0.85,-0.005,-0.02,0.461],"J":[0.653,-0.2,-0.184,0.409],"K":[0.655,-0.005,-0.017,0.793],"L":[0.653,-0.005,-0.02,0.554],"Ĺ":[0.85,-0.005,-0.02,0.554],"Ľ":[0.664,-0.005,-0.02,0.626],"M":[0.658,-0.014,-0.05,1.049],"N":[0.658,-0.005,-0.008,0.892],"Ň":[0.823,-0.005,-0.008,0.892],"O":[0.664,-0.014,0.078,0.693],"Ó":[0.85,-0.014,0.078,0.693],"Ô":[0.822,-0.014,0.078,0.693],"P":[0.656,-0.005,0.001,0.62],"Q":[0.664,-0.27,0.047,0.706],"R":[0.655,-0.005,0.003,0.634],"Ŕ":[0.85,-0.005,0.003,0.634],"S":[0.664,-0.015,-0.014,0.525],"Š":[0.823,-0.015,-0.014,0.551],"T":[0.666,-0.005,0.118,0.744],"Ť":[0.823,-0.005,0.118,0.744],"U":[0.653,-0.014,0.107,0.827],"Ú":[0.85,-0.014,0.107,0.827],"V":[0.656,-0.014,0.165,0.81],"W":[0.656,-0.014,0.168,1.194],"X":[0.656,-0.005,-0.061,0.734],"Y":[0.653,-0.005,0.099,0.731],"Ý":[0.85,-0.005,0.099,0.731],"Z":[0.653,-0.005,-0.019,0.672],"Ž":[0.823,-0.005,-0.019,0.672],"Ö":[0.8,-0.014,0.078,0.693],"Ü":[0.8,-0.014,0.107,0.827],"0":[0.63,-0.014,0.071,0.506],"1":[0.637,-0.003,0.032,0.431],"2":[0.63,-0.003,0.005,0.5],"3":[0.63,-0.038,0.013,0.481],"4":[0.642,-0.003,0.019,0.491],"5":[0.627,-0.038,0.025,0.513],"6":[0.639,-0.014,0.046,0.571],"7":[0.621,-0.032,0.032,0.588],"8":[0.63,-0.014,0.046,0.502],"9":[0.629,-0.031,-0.005,0.517],".":[0.101,-0.014,0.004,0.114],",":[0.12,-0.129,-0.05,0.125],";":[0.377,-0.129,-0.05,0.2],":":[0.377,-0.014,0.005,0.2],"!":[0.649,-0.014,0.036,0.312],"?":[0.661,-0.014,0.092,0.368],"-":[0.255,0.17,0.027,0.25],"–":[0.239,0.185,0.049,0.477],"—":[0.239,0.185,0.049,0.85],"„":[0.12,-0.129,-0.05,0.299],"“":[0.693,0.444,0.141,0.49],"”":[0.693,0.444,0.128,0.477],"‚":[0.12,-0.129,-0.05,0.125],"‘":[0.692,0.443,0.14,0.315],"’":[0.692,0.443,0.127,0.302],"'":[0.676,0.444,0.147,0.278],"\"":[0.676,0.444,0.147,0.408],"«":[0.381,0.019,0.059,0.607],"»":[0.381,0.019,0.054,0.601],"(":[0.705,-0.216,0.03,0.408],")":[0.708,-0.213,-0.071,0.307],"[":[0.702,-0.2,-0.002,0.47],"]":[0.702,-0.2,-0.078,0.395],"{":[0.715,-0.154,0.038,0.47],"}":[0.716,-0.153,-0.068,0.364],"/":[0.665,-0.062,-0.057,0.396],"…":[0.101,-0.014,0.004,0.57],"*":[0.664,0.378,0.109,0.404],"+":[0.482,-0.008,0.05,0.551],"=":[0.364,0.143,0.067,0.558],"%":[0.671,-0.029,0.034,0.694],"&":[0.718,-0.015,0.09,0.91],"@":[0.507,-0.137,0.032,0.728],"#":[0.561,-0.088,-0.028,0.476],"§":[0.64,-0.148,-0.016,0.438]}};
  // profily písmen (1.8, tisíciny em): h = vrch obrysu v 8 pásoch šírky obrysu, d = spodok pri znakoch s dolným ťahom
  var PROFILY = {"h":{"r":{"a":[345,378,401,413,414,407,351,54],"á":[345,378,482,575,645,649,645,54],"ä":[596,608,606,413,599,608,604,54],"b":[679,703,705,405,414,414,402,363],"c":[321,367,395,410,414,414,410,396],"č":[321,367,648,633,582,604,647,648],"d":[345,390,410,414,671,692,704,48],"ď":[349,394,412,414,679,703,704,705],"e":[333,376,401,412,414,413,404,377],"é":[333,376,401,493,575,643,649,646],"f":[398,579,649,684,701,706,706,699],"g":[343,391,412,416,416,403,388,388],"h":[677,697,705,404,414,414,395,46],"i":[378,579,611,617,617,610,34,24],"í":[379,388,513,568,618,648,649,647],"j":[-255,-240,379,595,614,617,617,609],"k":[674,696,705,293,400,401,411,412],"l":[666,673,681,691,701,705,35,25],"ĺ":[776,794,812,828,844,857,860,857],"ľ":[667,677,689,702,705,30,700,705],"m":[401,430,413,414,394,413,414,369],"n":[384,419,430,406,414,414,395,41],"ň":[384,419,648,623,607,648,395,41],"o":[331,379,405,414,414,409,388,346],"ó":[331,379,405,533,629,649,647,346],"ô":[331,379,564,647,648,585,488,346],"p":[396,417,426,401,414,414,407,371],"q":[342,387,408,414,414,409,421,-245],"r":[381,399,421,430,392,410,414,413],"ŕ":[381,399,421,521,592,645,649,646],"s":[358,391,407,413,414,414,410,397],"š":[358,648,638,602,559,601,639,648],"t":[404,434,470,475,401,400,400,400],"ť":[404,434,470,475,401,630,646,646],"u":[401,414,414,42,398,405,415,48],"ú":[401,414,414,583,649,649,415,48],"v":[405,403,405,405,404,405,401,405],"w":[405,405,405,405,405,405,405,405],"x":[403,403,401,401,402,402,404,405],"y":[405,403,405,405,402,405,401,405],"ý":[405,403,405,509,611,649,648,405],"z":[416,416,402,402,403,404,405,405],"ž":[416,648,644,596,592,642,648,405],"ö":[331,601,608,598,584,608,606,346],"ü":[401,606,608,569,608,608,415,48],"ß":[397,602,665,694,706,706,700,663],"A":[60,240,461,648,686,503,244,50],"Á":[60,240,461,738,838,838,244,50],"Ä":[60,240,795,795,788,795,244,50],"B":[652,652,656,656,656,652,637,593],"C":[527,594,633,656,663,663,659,645],"Č":[527,594,822,822,789,813,823,645],"D":[652,652,657,658,657,648,621,563],"Ď":[652,652,822,800,810,823,621,563],"E":[651,651,651,651,651,651,651,651],"É":[651,651,651,746,834,838,827,651],"F":[651,651,651,651,651,651,657,660],"G":[532,603,642,661,663,661,649,630],"H":[651,651,651,345,345,651,651,653],"I":[651,651,651,651,651,651,651,651],"Í":[651,651,701,761,818,838,838,828],"J":[-104,-104,651,651,651,651,653,653],"K":[652,652,652,652,651,651,654,655],"L":[651,651,651,651,651,38,77,162],"Ĺ":[651,725,828,838,828,38,77,162],"Ľ":[651,651,651,651,651,664,669,162],"M":[654,653,648,379,360,593,651,656],"N":[657,656,646,527,410,651,651,651],"Ň":[657,656,822,813,806,823,651,651],"O":[554,622,655,664,664,655,623,557],"Ó":[554,622,655,746,838,838,623,557],"Ô":[554,622,757,822,823,772,623,557],"P":[652,652,654,658,658,654,639,606],"Q":[575,641,663,664,656,613,509,-181],"R":[652,654,656,656,647,605,100,32],"Ŕ":[652,654,764,838,835,605,100,32],"S":[583,630,652,662,664,664,658,642],"Š":[583,822,822,805,782,791,814,823],"T":[694,659,642,642,642,642,647,677],"Ť":[694,659,822,799,806,823,647,677],"U":[651,651,651,58,47,650,650,653],"Ú":[651,651,651,739,838,838,650,653],"V":[651,651,651,651,650,651,651,651],"W":[653,651,651,651,652,653,651,651],"X":[654,653,650,651,459,650,653,656],"Y":[651,651,651,651,647,651,651,651],"Ý":[651,651,651,747,838,838,651,651],"Z":[676,671,649,647,647,647,647,647],"Ž":[676,671,822,801,794,823,823,647],"Ö":[554,622,795,795,790,795,623,557],"Ü":[651,651,795,795,789,795,650,653],"0":[527,591,621,630,630,623,595,530],"1":[573,581,591,613,636,632,39,27],"2":[555,599,623,630,630,622,591,134],"3":[564,603,623,630,630,626,604,527],"4":[262,345,428,511,593,642,642,230],"5":[528,590,601,610,617,623,627,627],"6":[385,457,508,550,584,612,632,641],"7":[626,622,617,617,616,617,618,621],"8":[566,603,622,630,630,626,610,574],"9":[542,593,619,629,629,623,597,546],".":[78,89,94,96,96,94,88,77],",":[-122,105,115,117,117,114,105,84],";":[-122,352,368,373,373,371,359,84],":":[354,365,370,372,372,370,365,353],"!":[608,636,646,649,649,646,636,603],"?":[660,661,659,650,634,607,571,521],"-":[232,236,239,243,247,250,253,255],"–":[239,239,239,239,239,239,239,239],"—":[239,239,239,239,239,239,239,239],"„":[105,117,117,100,99,117,117,105],"“":[633,670,688,690,625,665,686,690],"”":[678,690,690,673,672,690,690,678],"‚":[-122,105,115,117,117,114,105,84],"‘":[603,633,653,668,679,688,691,691],"’":[451,678,688,690,690,687,678,657],"'":[646,655,663,669,674,676,676,675],"\"":[661,675,676,444,444,660,675,676],"«":[253,293,337,391,400,311,360,400],"»":[400,359,311,400,390,336,292,252],"(":[436,509,565,614,654,687,705,705],")":[705,704,686,653,611,563,506,433],"[":[701,701,701,701,701,701,701,701],"]":[701,701,701,701,701,701,701,701],"{":[307,330,651,682,699,709,713,714],"}":[714,713,709,699,682,650,328,306],"/":[55,158,261,361,464,567,659,665],"…":[96,94,-14,96,96,-14,94,96],"*":[591,586,572,670,662,594,614,614],"+":[272,272,272,479,482,272,272,272],"=":[364,364,364,364,364,364,364,364],"%":[597,615,615,570,492,614,665,325],"&":[294,583,599,598,548,401,401,412],"@":[398,458,491,505,507,504,478,420],"#":[350,369,425,558,559,426,569,570],"§":[478,550,605,632,640,640,635,614]},"i":{"a":[166,236,293,342,384,409,409,426],"á":[175,250,309,361,402,529,645,664],"ä":[179,256,317,580,613,610,604,613],"b":[275,423,685,700,707,705,414,410],"c":[249,314,358,387,405,413,414,413],"č":[265,334,377,656,657,579,626,657],"d":[243,331,388,418,420,687,699,705],"ď":[272,367,416,420,694,705,705,704],"e":[246,311,356,388,406,414,414,410],"é":[260,331,376,403,414,571,660,664],"f":[-198,-216,381,399,598,681,706,706],"g":[-116,-88,322,391,414,414,399,404],"h":[217,406,687,705,707,410,421,420],"i":[321,354,379,401,415,595,613,613],"í":[327,362,390,411,517,600,664,664],"j":[-207,-220,-161,309,361,398,605,613],"k":[190,355,677,696,706,705,415,415],"l":[143,246,351,682,695,701,707,709],"ĺ":[189,337,689,770,806,839,864,867],"ľ":[194,348,691,701,709,709,679,704],"m":[407,413,394,414,414,379,414,414],"n":[370,408,413,409,379,410,414,405],"ň":[370,408,413,409,657,604,630,657],"o":[259,326,370,399,412,414,413,395],"ó":[274,344,388,410,414,567,659,664],"ô":[267,335,379,474,537,596,640,641],"p":[-241,-62,369,396,495,506,415,406],"q":[214,295,355,394,416,420,416,428],"r":[370,406,414,414,354,398,419,419],"ŕ":[370,406,414,414,506,598,664,664],"s":[76,72,45,357,389,410,414,411],"š":[76,63,358,399,657,604,622,657],"t":[148,398,398,454,498,510,399,394],"ť":[382,398,423,493,510,519,636,653],"u":[335,382,411,418,240,311,389,414],"ú":[339,385,414,418,255,546,651,664],"v":[353,394,417,418,96,384,416,418],"w":[377,416,418,319,396,397,398,420],"x":[87,374,413,414,318,380,414,414],"y":[-198,-209,386,414,414,353,290,423],"ý":[-198,-209,386,414,414,544,658,664],"z":[306,372,402,414,414,400,390,418],"ž":[312,374,405,414,657,609,621,657],"ö":[279,351,393,612,613,411,609,613],"ü":[341,389,416,602,613,597,607,613],"ß":[-194,-107,317,543,651,697,706,705],"A":[47,111,206,308,416,525,622,676],"Á":[55,144,261,385,514,622,817,850],"Ä":[57,154,276,407,540,800,776,800],"B":[36,156,649,650,651,655,654,636],"C":[491,574,625,654,665,665,659,645],"Č":[491,574,625,823,823,783,814,822],"D":[38,653,653,651,655,654,638,590],"Ď":[38,653,653,822,823,792,822,820],"E":[35,182,651,651,651,651,652,661],"É":[35,182,651,651,651,820,850,840],"F":[38,228,651,651,651,651,653,662],"G":[496,575,622,650,662,663,660,645],"H":[86,652,653,651,651,651,651,653],"I":[30,66,243,651,651,651,651,651],"Í":[30,71,256,651,651,786,850,850],"J":[-102,-137,-53,187,651,651,651,653],"K":[58,649,652,652,652,651,652,655],"L":[34,104,336,652,652,652,652,162],"Ĺ":[34,104,336,652,748,848,850,830],"Ľ":[37,163,652,652,651,652,652,664],"M":[92,654,658,655,337,499,650,658],"N":[77,657,657,647,416,651,651,653],"Ň":[77,657,657,823,822,812,822,653],"O":[493,580,630,656,664,664,655,612],"Ó":[493,580,630,656,727,843,850,833],"Ô":[493,580,630,738,788,822,819,739],"P":[37,190,653,653,656,656,651,621],"Q":[449,563,623,654,664,664,655,607],"R":[38,200,653,653,653,653,646,613],"Ŕ":[38,200,653,653,740,848,850,613],"S":[191,189,597,645,662,664,660,645],"Š":[191,183,607,823,823,787,803,822],"T":[666,662,642,642,642,642,643,666],"Ť":[666,662,822,823,782,812,822,666],"U":[653,653,651,650,201,650,650,653],"Ú":[653,653,651,708,845,850,650,653],"V":[656,653,650,650,492,651,652,656],"W":[656,650,655,656,656,655,651,656],"X":[47,650,655,652,651,650,651,656],"Y":[651,651,651,651,502,651,651,651],"Ý":[651,651,651,735,847,850,651,651],"Z":[108,566,653,651,647,647,647,647],"Ž":[108,566,653,823,823,789,822,822],"Ö":[493,580,630,793,800,664,800,800],"Ü":[653,653,766,800,201,800,796,653],"0":[382,484,552,598,623,630,630,612],"1":[29,46,86,572,582,598,620,637],"2":[73,125,527,586,620,630,630,616],"3":[41,28,550,591,618,630,630,618],"4":[243,304,366,428,489,551,612,642],"5":[35,13,491,579,599,610,620,627],"6":[310,397,464,516,559,595,622,639],"7":[78,566,621,618,616,616,618,621],"8":[235,273,560,604,626,630,629,613],"9":[-2,26,515,576,613,629,629,613],".":[77,90,97,100,101,101,97,87],",":[-108,-95,105,116,120,120,117,104],";":[-103,101,118,120,355,375,377,375],":":[87,99,101,352,371,377,377,371],"!":[97,106,256,407,553,628,649,649],"?":[330,361,649,661,661,658,644,612],"-":[229,233,237,241,245,249,252,255],"–":[239,239,239,239,239,239,239,239],"—":[239,239,239,239,239,239,239,239],"„":[-95,116,120,117,61,117,120,117],"“":[629,666,688,692,690,667,688,692],"”":[478,689,693,690,634,690,693,690],"‚":[-108,-95,105,116,120,120,117,104],"‘":[596,628,649,666,678,687,691,691],"’":[464,477,677,689,692,692,689,676],"'":[505,560,625,648,659,669,675,676],"\"":[560,647,669,676,670,648,669,676],"«":[240,275,313,352,381,309,349,381],"»":[91,381,363,304,381,368,309,257],"(":[316,415,488,549,600,647,687,705],")":[-148,-91,-30,41,125,708,708,660],"[":[11,204,396,588,701,701,701,701],"]":[-172,-171,-35,153,702,702,702,702],"{":[301,339,460,632,678,701,712,715],"}":[-124,-105,-33,175,714,716,712,696],"/":[51,147,246,345,441,540,637,665],"…":[101,101,-14,100,101,-14,96,101],"*":[516,636,627,592,660,664,557,557],"+":[272,272,272,479,482,272,272,272],"=":[364,364,364,364,364,364,364,364],"%":[504,594,615,614,440,530,620,671],"&":[653,713,718,705,523,527,715,716],"@":[334,422,473,500,507,507,495,450],"#":[162,344,360,434,546,550,512,561],"§":[-62,365,458,526,593,630,640,640]}},"d":{"r":{"g":[-260,-281,-288,-289,-286,-268,-233,-172],"j":[-286,-286,-279,-263,-241,-211,-172,-98],"p":[-284,-282,-284,-284,-13,-6,20,71],"q":[36,1,-12,-13,-284,-284,-282,-284],"y":[-284,-284,-264,-147,-13,118,246,356],"ý":[-284,-284,-264,-147,-13,118,246,356],"J":[-194,-199,-199,-193,-162,-102,20,620],"Q":[75,9,-48,-128,-200,-241,-247,-245],",":[-146,-146,-142,-134,-122,-107,-87,-56],";":[-146,-146,-142,-134,-122,-107,-87,-56],"„":[-146,-142,-120,-79,-146,-144,-125,-88],"‚":[-146,-146,-142,-134,-122,-107,-87,-56],"(":[94,11,-54,-110,-157,-195,-213,-213],")":[-213,-213,-193,-155,-107,-52,14,97],"[":[-199,-199,-199,-199,-199,-199,-199,-199],"]":[-199,-199,-199,-199,-199,-199,-199,-199],"{":[259,231,-88,-118,-134,-144,-150,-151],"}":[-150,-150,-145,-136,-119,-89,231,259],"/":[-61,-56,37,140,241,344,447,550],"%":[-61,-60,40,163,31,-15,-16,2],"@":[-26,-88,-119,-130,-130,-119,-87,-35],"#":[-78,-78,57,-67,-67,57,125,155],"§":[-126,-146,-147,-146,-131,-100,-56,8]},"i":{"f":[-289,-289,-251,-152,155,363,363,586],"g":[-262,-283,-289,-289,-282,-259,-213,347],"j":[-288,-289,-276,-233,-161,17,208,514],"p":[-285,-283,-278,-277,-13,-4,36,108],"q":[-12,-285,-284,-277,-273,-271,63,235],"y":[-289,-287,-254,-198,-128,-46,48,163],"ý":[-289,-287,-254,-198,-128,-46,48,163],"ß":[-287,-287,-223,-7,-13,0,85,499],"J":[-198,-199,-187,-134,-27,190,433,611],"Q":[-160,-138,-168,-211,-253,-269,-269,-248],",":[-128,-128,-124,-115,-102,-85,-63,-31],";":[-128,-127,-117,-97,-70,-25,263,273],"„":[-128,-124,-102,-126,-128,-124,-102,-63],"‚":[-128,-128,-124,-115,-102,-85,-63,-31],"(":[-169,-215,-215,370,454,524,585,642],")":[-212,-193,-152,-106,-54,6,79,180],"[":[-199,-199,-199,-199,356,539,673,674],"]":[-199,-199,-199,-199,-80,113,306,498],"{":[-133,-149,-153,-151,391,598,668,687],"}":[-152,-149,-137,-114,-68,108,225,262],"/":[-61,-31,66,164,261,359,458,555],"@":[-86,-125,-136,-136,-129,-104,-59,99],"#":[-87,-39,-76,-74,32,116,138,314],"§":[-147,-147,-130,-91,-36,33,129,557]}}};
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
  function rezPrvku(el) { var s = getComputedStyle(el).fontStyle; return s === 'italic' || s === 'oblique' ? 'i' : 'r'; }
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
      var d = getComputedStyle(e).display;
      if (d !== 'inline' && d !== 'contents' && d.indexOf('inline-') !== 0) return e;
    }
    return document.body;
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

  // lomka: prvok prečiarknutia s jediným viditeľným znakom (okrem okrúhlych) dostane triedu „lomka“ a tvar
  function lomky(koren) {
    var prvky = koren.querySelectorAll ? Array.prototype.slice.call(koren.querySelectorAll('.preciarknute, s, del')) : [];
    if (koren.matches && koren.matches('.preciarknute, s, del')) prvky.push(koren);
    var rng = document.createRange();
    prvky.forEach(function (el) {
      var najdene = null, pocet = 0;
      var tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      for (var n = tw.nextNode(); n; n = tw.nextNode()) {
        for (var j = 0; j < n.data.length; j++) if (!biely(n.data.charAt(j))) { pocet++; najdene = { n: n, j: j, ch: n.data.charAt(j) }; }
      }
      if (pocet !== 1 || L.vynimky.indexOf(najdene.ch) >= 0) {
        if (el.classList.contains('lomka')) {
          el.classList.remove('lomka'); el.__lomka = null;
          ['--lomka-x', '--lomka-s', '--lomka-y', '--lomka-v'].forEach(function (q) { el.style.removeProperty(q); });
        }
        return;
      }
      el.classList.add('lomka');
      var tv = tvarLomky(TAB[rezPrvku(najdene.n.parentElement)][najdene.ch]);
      tv.ch = najdene.ch; el.__lomka = tv;
      var z = polohy(najdene.n)[najdene.j], re = el.getBoundingClientRect();
      if (!z) { rng.setStart(najdene.n, najdene.j); rng.setEnd(najdene.n, najdene.j + 1); var rz = rng.getBoundingClientRect(); z = { l: rz.left, r: rz.right }; }
      el.__lomkaZ = { l: z.l, r: z.r, base: z.ft != null ? z.ft + Math.round(VYSKA_PISMA * parseFloat(getComputedStyle(najdene.n.parentElement).fontSize)) : null };
      el.style.setProperty('--lomka-x', (z.l - re.left).toFixed(2) + 'px');
      el.style.setProperty('--lomka-s', (z.r - z.l).toFixed(2) + 'px');
      el.style.setProperty('--lomka-y', (tv.cy + tv.pol).toFixed(4) + 'em');
      el.style.setProperty('--lomka-v', (2 * tv.pol).toFixed(4) + 'em');
    });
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
      var bw = parseFloat(getComputedStyle(el).borderTopWidth) || 0;
      Array.prototype.forEach.call(el.getClientRects(), function (r) {
        out.push({ typ: 'e', cx: (r.left + r.right) / 2, cy: (r.top + r.bottom) / 2, rx: r.width / 2 - bw / 2, ry: r.height / 2 - bw / 2, hr: bw });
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
    sp.__obl = { arcs: arcs, prek: prek };
    var fr = Array.prototype.slice.call(sp.getClientRects()).filter(function (r) { return r.width > 0 || r.height > 0; });
    if (!fr.length || !arcs.length) { vycisti(sp); return; }
    var off = [], W = 0, H = 0;
    fr.forEach(function (r) { off.push(W); W += r.width; H = Math.max(H, r.height); });
    function usek(y) {   // úsek (riadok), do ktorého patrí bod s výškou y
      var naj = 0, d = 1e9;
      fr.forEach(function (r, i) { var dd = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0; if (dd < d) { d = dd; naj = i; } });
      return naj;
    }
    var cesty = '', maska = '', loc = [];
    arcs.forEach(function (m) {
      var i = usek(m.base), dx = off[i] - fr[i].left, dy = -fr[i].top, po = polohaOblucika(m.u, m.k), em = m.em;
      var y0 = m.base + po.hore * em + dy, h = po.hlbka * em, x0 = m.l + dx, x1 = m.r + dx;
      loc.push({ x0: x0, x1: x1, y0: y0, h: h, i: i });
      cesty += '<path stroke="' + m.f + '" d="M' + cislo(x0) + ' ' + cislo(y0) + 'C' + cislo(x0) + ' ' + cislo(y0 + h * 4 / 3) + ' ' +
               cislo(x1) + ' ' + cislo(y0 + h * 4 / 3) + ' ' + cislo(x1) + ' ' + cislo(y0) + '"/>';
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
    var odkr = '', st = sp.__oblStav, F = 0.25 * em0, n = 0;
    function prechod(xa, xb, ya, yb, hrana) {   // obdĺžnik viditeľný vľavo od hrany, s mäkkou hranou F
      n++; odkr += '<linearGradient id="h' + n + '" gradientUnits="userSpaceOnUse" x1="' + cislo(hrana - F / 2) + '" y1="0" x2="' + cislo(hrana + F / 2) + '" y2="0">' +
        '<stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>' +
        '<rect fill="url(#h' + n + ')" x="' + cislo(xa) + '" y="' + cislo(ya) + '" width="' + cislo(xb - xa) + '" height="' + cislo(yb - ya) + '"/>';
    }
    if (st && st.hrana != null) {
      fr.forEach(function (r, i) { var dx = off[i] - r.left; prechod(off[i], off[i] + r.width, 0, H, st.hrana + dx); });
    } else if (st && st.oblucik != null) {
      var o = 0.1 * em0;
      loc.forEach(function (a, j) {
        if (j < st.oblucik) odkr += '<rect fill="#fff" x="' + cislo(a.x0 - o) + '" y="0" width="' + cislo(a.x1 - a.x0 + 2 * o) + '" height="' + cislo(H) + '"/>';
        else if (j === st.oblucik) prechod(a.x0 - o, a.x1 + o, 0, H, a.x0 - F / 2 + Math.max(0, Math.min(1, st.podiel)) * (a.x1 - a.x0 + F));
      });
    }
    var vnut = st ? '<g mask="url(#o)">' + cesty + '</g>' : cesty;
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + cislo(W) + '" height="' + cislo(H) + '" viewBox="0 0 ' + cislo(W) + ' ' + cislo(H) + '">' +
      '<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="' + cislo(W) + '" height="' + cislo(H) + '">' +
      '<rect width="100%" height="100%" fill="#fff"/><g fill="#000" stroke="#000" stroke-linecap="round" stroke-linejoin="round">' + maska + '</g></mask>' +
      (st ? '<defs>' + odkr.replace(/<rect[^>]*\/>/g, '') + '</defs><mask id="o" maskUnits="userSpaceOnUse" x="0" y="0" width="' + cislo(W) + '" height="' + cislo(H) + '">' +
            (odkr.match(/<rect[^>]*\/>/g) || []).join('') + '</mask>' : '') +
      '<g mask="url(#m)" fill="none" stroke-width="' + cislo(O.hrubka * em0) + '" stroke-linecap="round">' + vnut + '</g></svg>';
    sp.__oblInfo = arcs.map(function (m, j) {      // pre animáciu: oblúčik v px stránky a dĺžka jeho dráhy
      var a = loc[j], L = 0, px = a.x0, py = a.y0;
      for (var q = 1; q <= 24; q++) { var t = q / 24, u = 1 - t, x = u * u * u * a.x0 + 3 * u * t * (u * a.x0 + t * a.x1) + t * t * t * a.x1,
        y = a.y0 + 3 * u * t * a.h * 4 / 3; L += Math.hypot(x - px, y - py); px = x; py = y; }
      return { l: m.l, r: m.r, riadok: a.i, dlzka: L, em: m.em };
    });
    sp.style.setProperty('--obluciky-obr', 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")');
    sp.style.setProperty('--obluciky-w', cislo(W) + 'px');
    sp.style.setProperty('--obluciky-h', cislo(H) + 'px');
  }
  function vycisti(sp) { ['--obluciky-obr', '--obluciky-w', '--obluciky-h'].forEach(function (q) { sp.style.removeProperty(q); }); }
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
  function uprav(koren) {
    koren = koren || document;
    sirky = {};   // šírky sa merajú nanovo (písmo sa mohlo medzitým načítať)
    behObl++;
    lomky(koren);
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
      var obsah = document.createRange(); obsah.selectNodeContents(ins);
      var ro = obsah.getBoundingClientRect(), rb = b.getBoundingClientRect(), csb = getComputedStyle(b);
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
  }
  // animácia opráv: odkrytie oblúčikov prvku .slabiky / .obluciky (stav pozri hlavičku 1.12) a ich rozmery
  function oblucikyOdkry(sp, stav) {
    sp.__oblStav = stav || null;
    if (sp.__obl) kresliSpan(sp, sp.__obl.arcs, sp.__obl.prek);
  }
  function oblucikyInfo(sp) { return sp.__oblInfo ? sp.__oblInfo.slice() : []; }
  global.WasgensteigVsuvka = { uprav: uprav, oblucikyOdkry: oblucikyOdkry, oblucikyInfo: oblucikyInfo, PRAVIDLO: V, ZNACKY: Z, LOMKA: L, NAHRADA: N, TABULKA: TAB, PROFILY: PROFILY, POSUN: P, verzia: '1.12' };
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  }
})(typeof window !== 'undefined' ? window : this);
