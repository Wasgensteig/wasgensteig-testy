/*
 * Wasgensteig – animácia opráv na webe (texty s „animacia: true“ v hlavičke)
 *
 * Podľa identity, oddiel „Animácia opráv“ (Grafika, 20. 11. 2026; podčiarknutie, oblúčiky, krúžok, stríška
 * 0,4 s a značky vo vsuvke podľa stavu z 22. 11. 2026; wasgensteig-vsuvka.css od 1.24 a .js od 1.15; tlač oblúčikov od 1.25 a 1.16):
 *   – stránka sa otvorí v hotovej podobe, nič sa vopred neskrýva; ak skript nebeží, ostane hotový text;
 *   – animácia sa prehrá raz, keď je text aspoň z polovice na obrazovke;
 *   – (1) hotový text 1,2 s; (2) spätné zmazanie 1,0 s: všetky opravy zmiznú za jedným zvislým
 *     okrajom, ktorý prejde sprava doľava od pravého konca najpravejšej opravy po ľavý koniec
 *     najľavejšej, čierny text ostáva; (3) pôvodný text 2,0 s, pri viac ako piatich opravách 1,2 s;
 *     (4) opravy po farbách (od 29. 11. 2026, Grafika 1.27.2), ako keby korektor prešiel text postupne
 *     tromi atramentmi: rumelka, medenka, lazurit, medzi farbami pauza 0,8 s; vo farbe v poradí čítania
 *     (nadpis, riadky zhora nadol, v riadku zľava doprava), najprv text a značky, potom zvýraznenie;
 *     farba opravy je farba jej čiary alebo písma (náhrada farba prepisu, vsuvka farba stríšky, dopísaný
 *     text svoja farba, čierna čiara patrí k rumelke); značka nepríde skôr ako text, na ktorom leží
 *     (značka vo vsuvke rovnakej alebo skoršej farby patrí k jej oprave, neskoršej farby je samostatná
 *     oprava vo svojej farbe; značka a zvýraznenie na dopísanom texte neskoršej farby až v jeho farbe);
 *     na webe potom ostane hotový text;
 *   – výmaz: čiara alebo lomka sa nakreslí zľava doprava; náhrada: čiara, po 0,15 s nový text;
 *     vsuvka: stríška, po 0,15 s text; druhý prepis neskoršej farby (napr. medenka) je oprava
 *     vo svojej farbe (čiara, po 0,15 s jeho text), druhý prepis rovnakej farby po 0,45 s;
 *   – zvýraznenie (od 29. 11. 2026; poradie a podoba od 30. 11. 2026, Grafika 1.30): podklad sa natrie
 *     zľava doprava ako zvýrazňovačom, riadok po riadku s pauzou 0,15 s, 12 em/s, najmenej 0,25 s,
 *     dĺžka = šírka podkladu aj s presahom; súvislý úsek jednej farby (aj cez vsuvku) je jedna oprava.
 *     Predvolene prídu zvýraznenia až po všetkých opravách textu (po pauze 0,8 s), znova po farbách
 *     podkladu, v poradí čítania. Voľba „zvýraznenie spolu s textom“ (data-zvyraznenie-spolu, v hlavičke
 *     „zvyraznenieSpolu: true“): zvýraznenie je v kroku svojej farby medzi opravami textu; na texte, ktorý
 *     je opravou toho istého kroku (dopísaný text, text vsuvky alebo náhrady), sa natiera súčasne s ním
 *     (rovnaký začiatok, trvá ako text, najmenej svoj čas), na texte neskoršej farby až s ním v jeho
 *     farbe; na čiernom texte alebo na texte skoršej farby je samostatná oprava. Sivé zvýraznenie na
 *     čiernom texte patrí k textu (neanimuje sa); na texte opravy príde v kroku farby toho textu.
 *     „Nadpis ako posledný“ platí aj pre zvýraznenia nadpisu;
 *   – farba diakritiky (od 30. 11. 2026, Grafika 1.31/1.32): farebné znamienko je oprava „doplnené
 *     znamienko“ – v pôvodnom texte písmeno bez znamienka (trieda diakritika-bez-znamienok z CSS 1.33),
 *     znamienka jedného úseku [diakritika: …] v riadku pribudnú vo svojej farbe zľava doprava tempom
 *     textu (6 em/s, najmenej 0,35 s; od ľavého okraja prvého po pravý okraj posledného písmena so
 *     znamienkom), riadky po 0,15 s. Na písmenách neskoršej farby až s nimi, hneď po nich; vo vsuvke
 *     a v texte náhrady len znamienko inej farby ako jej text; v prečiarknutom texte nič;
 *     podčiarknutie: čiara zľava doprava; oblúčiky: každý oblúčik zvlášť zľava doprava, za sebou
 *     s pauzou 0,05 s, spolu jedna oprava; krúžok: dokola od ľavého okraja cez vrch v smere hodinových
 *     ručičiek; podčiarknutie, oblúčiky a krúžok len vo farbe sady Rubrika (čierne patria k textu);
 *     vo vsuvke a v novom texte náhrady sa kreslia samostatným ťahom po jej texte, po pauze 0,15 s,
 *     a patria k tej istej oprave (identita, 22. 11. 2026); medzi opravami 0,45 s;
 *     prečiarknuté znamienko (od 26. 11. 2026): každé znamienko samostatná oprava, čiara zľava doprava,
 *     pri lomke zhora nadol, max(0,25 s; dĺžka/em/12), vo vsuvke ako ostatné značky vo vsuvke;
 *     znak „píše sa oddelene“ (od 5. 12. 2026, Grafika 1.36: CSS 1.36, skript 1.26): zvislá čiara
 *     zhora nadol (--dlzka-oddelenia 0–100 %, 12 em/s, najmenej 0,25 s), každý znak samostatná oprava
 *     v kroku svojej farby (predvolene rumelka), v poradí čítania; na dopísanom texte neskoršej farby
 *     až v jeho farbe; vo vsuvke a v okraji sa nepoužíva;
 *     znak „píše sa spolu“ (od 5. 12. 2026, Grafika 1.37.1: CSS 1.37, skript 1.28): oblúčik zľava doprava
 *     (maska --sp-maska na ::before, mäkká hrana, 6 em/s po dráhe, najmenej 0,25 s), ako znak oddelene každý
 *     samostatná oprava v kroku svojej farby, v poradí čítania;
 *   – dopísaný text (farebný text v riadku, [červená: …] mimo vsuviek a náhrad): v pôvodnom texte
 *     sú jeho riadky prázdne, potom sa píše zľava doprava ako text náhrady, riadok po riadku
 *     s pauzou 0,15 s; susedné riadky dopísaného textu sú jedna oprava;
 *   – tempo: čiara, lomka a podčiarknutie 12 em/s, krúžok 8 em/s a oblúčiky 6 em/s po dráhe (každý
 *     oblúčik zvlášť), vždy najmenej 0,25 s; text 6 em/s (najmenej 0,35 s); stríška 0,4 s;
 *     em = veľkosť písma textu (riadku, v ktorom oprava stojí); dĺžka textu je jeho šírka v sadzbe
 *     (posun pera cez Range) bez medzier na krajoch (spresnenie 10, Grafika 1.30); web zvuk nemá;
 *   – odkrývanie aj zmazanie má mäkkú hranu 0,25 em a plynulý rozbeh a dobeh (ease-in-out);
 *   – pri „obmedziť pohyb“ (prefers-reduced-motion) sa neprehrá; texty bez opráv sa neanimujú.
 *
 * Ako to funguje (štýly Grafiky sa nemenia, všetko sa nastavuje dočasne cez style a na konci zmaže).
 * Nijaký prvok vo farbe podkladu nič nezakrýva: každá oprava sa odkrýva a maže maskou na sebe samej
 * (mask-image: linear-gradient doprava, aj -webkit-), s mäkkou hranou; čierny text sa nemaskuje.
 *   – čiara a lomka (od wasgensteig-vsuvka.css 1.13 nad písmenami, cez ne): skrytá čiara v texte
 *     má --dlzka-ciary: 0 %, písmená ostávajú presne ako v hotovom texte. Počas kreslenia a mazania
 *     sa v texte vymení len obrázok pásu čiary vo vrstvách Grafiky za pás s mäkkou hranou (poloha,
 *     hrúbka, orezanie aj písmená ostávajú z CSS Grafiky), aj vo vnorenom farebnom a zvýraznenom
 *     texte; pri zalomení ide ťah riadok po riadku, zmazanie jednou zvislou hranou cez všetky riadky.
 *     Lomku (od CSS 1.14 aj v texte) a čiaru vo vsuvke kreslí ::after Grafiky: maska priamo naň
 *     (trieda animacia-ciara v styl.css), skrytá má triedu bez-ciary;
 *   – dopísaný text: maska na prvku v riadku; dočasná výplň (zvisle aj vodorovne, vodorovne so
 *     záporným okrajom) riadok nemení a maska neoreže diakritiku ani presah písmen;
 *   – vsuvka a nový text náhrady (ins.vsuvka): maska s dvoma vrstvami, text nad riadkom a stríška
 *     pod ním. Prvok má šírku 0 a maska siaha len po jeho rámik, preto sa rámik dočasne rozšíri
 *     výplňou (padding) s rovnako veľkým záporným okrajom (margin): text ani riadok sa nepohnú,
 *     stríška sa vyrovná okrajom (trieda animacia-ramik v styl.css). Prehliadač bez masky dostane
 *     ostrú hranu cez clip-path;
 *   – každá oprava má tri stavy: skrytá (úplne vypnutá: čiara bez obrázka, vsuvka a dopísaný text
 *     visibility: hidden), kreslí sa alebo maže (maska, pri vsuvke a dopísanom texte aj dočasný
 *     rámik) a celá (bez akéhokoľvek zásahu, presne ako v hotovom texte). Maskovaný prvok prehliadač
 *     kreslí do samostatnej vrstvy, takže tenká čiara alebo písmeno na zlomku pixela môže mať počas
 *     vlastného kreslenia inak vyhladený okraj; preto maska trvá len kým sa oprava kreslí alebo maže;
 *   – podčiarknutie (pás v pozadí), krúžok (::before Grafiky, maska --kr-maska), oblúčiky (obrázok
 *     skriptu Grafiky) a znak „píše sa oddelene“ (::before Grafiky, --dlzka-oddelenia):
 *     pozri ich oddiely nižšie;
 *   – pri spätnom zmazaní majú všetky masky jednu zvislú hranu na stránke (každá ráta s polohou
 *     svojho prvku);
 *   – časová os sa vypočíta vopred (WasgensteigAnimacia.plan) a beží v requestAnimationFrame.
 * Tlačidlo ↻ vedľa druhu textu prehrá animáciu znova (od spätného zmazania).
 * Logo „poetické texty“ v hlavičke (hlavicka.njk, od 5. 12. 2026; predtým heslo pod čiarou
 * na úvodnej stránke) má rovnakú animáciu bez tlačidla. Od 9. 12. 2026 (Michael: pri každom listovaní
 * priveľa) sa prehrá len pri príchode na web zvonku (data-animacia-pri-prichode): keď stránka nemá odkazujúcu
 * stránku z toho istého webu (Google, iný web, napísaná adresa, otvorenie aplikácie). Pri listovaní, klikaní
 * po webe a pri návrate tlačidlom Späť ostane hotové (do 9. 12. pri každom načítaní). Ťuknutie (data-animacia-tuknutim)
 * logo nemá – na podstránkach je odkazom na úvod; voľba ostáva pre iné prvky.
 * Od loga C2 (wasgensteig-vsuvka.css 1.39, Grafika 1.38) ide škrt loga od obrysu po obrys
 * prečiarknutých písmen: CSS ho posunie o --skrt-od a skráti o --skrt-od a --skrt-do (em). Pás s mäkkou
 * hranou sa preto ráta len v tejto viditeľnej časti prvku s (poloha aj dĺžka a z nej čas pri 12 em/s).
 * Voľba „nadpis ako posledný“ (data-nadpis-posledny na prvku textu, v hlavičke textu
 * „nadpisPosledny: true“): opravy nadpisu sa prehrajú až po všetkých opravách textu, pred prvou
 * z nich je pauza 0,8 s namiesto 0,45 s; ostatné kroky sa nemenia.
 * Názvy s opravami na stránke Obsah (zoznam-textov.njk): každý názov raz pri každom otvorení
 * stránky (aj pri návrate), keď je aspoň z polovice na obrazovke; každý má vlastný beh,
 * susedné názvy sa prehrajú naraz.
 */
(function () {
  "use strict";

  var T = {
    hotovy: 1200,          // (1) hotový text
    zmazanie: 1000,        // (2) spätné zmazanie
    povodny: 2000,         // (3) pôvodný text …
    povodnyVela: 1200,     //     … pri viac ako piatich opravách
    vela: 5,
    ciara: 12, ciaraMin: 250,   // em/s, ms (aj podčiarknutie)
    text: 6, textMin: 350,      // em/s, ms
    kruzok: 8, kruzokMin: 250,  // em/s po dráhe, ms
    oblucik: 6, oblucikMin: 250, medziOblucikmi: 50,   // em/s po dráhe, ms (každý oblúčik zvlášť)
    striska: 400,               // do 22. 11. 2026 250 ms
    krok: 150,             // čiara → text, stríška → text, text vsuvky → jej značka
    cakanie: 1500,         // najdlhšie čakanie na pripravené obrázky oblúčikov pred štartom
    medziOpravami: 450,
    medziFarbami: 800,     // od 29. 11. 2026: rumelka → medenka → lazurit; aj pred opravami nadpisu pri „nadpis ako posledný“
    hrana: 0.25            // mäkká hrana v em textu
  };
  var CIARA = "del, s, .preciarknute";
  var DOPISANE = ".farba-cervena, .farba-zelena, .farba-modra";   // farebný text v riadku
  // podčiarknutie, krúžok a oblúčiky: animujú sa len vo farbe sady Rubrika, čierne patria k textu;
  // prečiarknuté znamienko (od 26. 11. 2026) je vždy vo farbe sady Rubrika (predvolene rumelka, bez triedy)
  var ZNACKY = ".podciarknute, .zakruzkovane, .slabiky, .obluciky, .preciarknute-znamienko, .oddelene, .spolu";
  var RUBRIKA = ".znacka-cervena, .znacka-zelena, .znacka-modra";
  var ZVYR = ".zvyraznene";   // zvýraznenie: farebné (znacka-…); sivé len na texte opravy, inak patrí k textu
  var DIAKR = ".diakritika";  // farba diakritiky: farebné znamienka sú oprava „doplnené znamienko“ (Grafika 1.31)
  var PALETY = ["--wasgensteig-rumelka", "--wasgensteig-medenka", "--wasgensteig-lazurit"];   // z wasgensteig-vsuvka.css
  var FARBY = ["cervena", "zelena", "modra"];   // poradie atramentov; čierna a bez triedy = rumelka
  // farba prvku podľa triedy (predpona "znacka-", "farba-" alebo "" pri vsuvke): 0 rumelka, 1 medenka, 2 lazurit
  function farbaTriedy(el, predpona) {
    for (var i = FARBY.length - 1; i > 0; i--) if (el.classList.contains(predpona + FARBY[i])) return i;
    return 0;
  }
  var pohyb = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: no-preference)").matches &&
    window.requestAnimationFrame);
  var maska = !!(window.CSS && CSS.supports &&
    (CSS.supports("mask-image", "linear-gradient(#000, #000)") || CSS.supports("-webkit-mask-image", "linear-gradient(#000, #000)")));
  // Každý prvok s data-animacia má vlastný beh (na stránke Obsah môže naraz bežať viac názvov):
  // { clanok, zastaveny, upravene – časti s dočasnými štýlmi }. Nový beh toho istého prvku
  // alebo zrušenie ukončí starý.
  var behy = [];
  var aktualny = null;      // beh, ktorého krok práve beží (doň sa zapisujú dočasné štýly)
  var VELA = 1e5;           // „celé viditeľné“

  // plynulý rozbeh a dobeh: cubic-bezier(.42, 0, .58, 1) = CSS ease-in-out
  function priebeh(p) {
    if (p <= 0) return 0;
    if (p >= 1) return 1;
    var lo = 0, hi = 1, t = p;
    for (var i = 0; i < 24; i++) {
      var x = 3 * (1 - t) * (1 - t) * t * 0.42 + 3 * (1 - t) * t * t * 0.58 + t * t * t;
      if (x < p) lo = t; else hi = t;
      t = (lo + hi) / 2;
    }
    return 3 * (1 - t) * t * t + t * t * t;
  }

  function cislo(x, n) { return x.toFixed(n === undefined ? 2 : n) + "px"; }
  // dĺžka z vlastnosti CSS v px: „0.1234em“ (skript Grafiky od 1.13) × veľkosť písma prvku, „12.3px“ ako je
  function dlzkaPx(v, fs) {
    v = (v || "").trim();
    var n = parseFloat(v);
    if (/rem$/i.test(v)) return n * parseFloat(getComputedStyle(document.documentElement).fontSize);
    return /em$/i.test(v) ? n * fs : n;
  }

  // veľkosť písma textu, v ktorom oprava stojí (pri prvkoch vo vsuvke: text pod vsuvkou)
  function pismoTextu(el) {
    var v = el.closest("ins.vsuvka");
    return parseFloat(getComputedStyle(v ? v.parentElement : el).fontSize);
  }

  function prvaPolozka(zoznam) { return String(zoznam).split(/,(?![^(]*\))/)[0].trim(); }

  // podčiarknutie, krúžok a oblúčiky, ktoré sa animujú: len vo farbe sady Rubrika (čierne patria k textu),
  // nie vynechané skriptom Grafiky (bez-znacky: značka vo vsuvke sa nezmestí); oblúčiky len so skriptom
  function animujeSa(el) {
    if (el.matches(".preciarknute-znamienko")) return maska && !!(window.WasgensteigVsuvka && WasgensteigVsuvka.znamienkoInfo);
    // znak „píše sa oddelene“ (Grafika 1.36): vždy vo farbe sady Rubrika (predvolene rumelka), nie vo vsuvke ani v okraji
    if (el.matches(".oddelene")) return !el.closest("ins.vsuvka, .okraj") && !!(window.WasgensteigVsuvka && WasgensteigVsuvka.oddelenieInfo);
    // znak „píše sa spolu“ (Grafika 1.37): ako znak oddelene; odkrýva sa maskou (bez masky sa neanimuje)
    if (el.matches(".spolu")) return maska && !el.closest("ins.vsuvka, .okraj") && !!(window.WasgensteigVsuvka && WasgensteigVsuvka.spoluInfo);
    if (!el.matches(RUBRIKA) || el.classList.contains("bez-znacky")) return false;
    if (el.matches(".slabiky, .obluciky")) return !!(window.WasgensteigVsuvka && WasgensteigVsuvka.oblucikyInfo);
    return true;
  }
  // farba diakritiky sa animuje len s maskou a paletou písma (bez nich znamienka nejdú skryť, ukážu sa hneď);
  // v prečiarknutom texte farba diakritiky neplatí (CSS tam dáva Orol 21)
  var palety = !!(window.CSS && CSS.supports && CSS.supports("font-palette", "normal"));
  function diakrAnimuje(el) { return maska && palety && !el.closest(CIARA); }
  function typZnacky(el) {
    if (el.matches(DIAKR)) return "diakritika";
    if (el.matches(".oddelene")) return "oddelenie";
    if (el.matches(".spolu")) return "spolu";
    return el.matches(".preciarknute-znamienko") ? "znamienko" : el.matches(".podciarknute") ? "podciarknutie" :
           el.matches(".zakruzkovane") ? "kruzok" : el.matches(ZVYR) ? "zvyraznenie" : "obluciky";
  }

  // zvýraznenie, ktoré sa animuje: farebné vždy, sivé len na texte, ktorý je opravou (vsuvka, text
  // náhrady, dopísaný text); sivé na čiernom texte patrí k textu (Grafika 1.30)
  function zvyrAnimuje(el) {
    if (el.matches(RUBRIKA)) return true;
    return !!(el.closest("ins.vsuvka") || el.closest(DOPISANE) || el.querySelector(DOPISANE));
  }
  // dve zvýraznenia tej istej farby tesne za sebou (medzi nimi nič alebo len vsuvka, ktorá nezaberá
  // miesto; rovnaké pravidlo ako zvyraznene-pred/-za v skripte Grafiky 1.25) sú jeden súvislý úsek
  function zvyrPokracuje(pred, el) {
    var n = pred.nextSibling;
    while (n && ((n.nodeType === 3 && n.nodeValue === "") || (n.nodeType === 1 && n.matches("ins.vsuvka")))) n = n.nextSibling;
    if (n !== el) return false;
    var fa = pred.matches(RUBRIKA) ? farbaTriedy(pred, "znacka-") : -1, fb = el.matches(RUBRIKA) ? farbaTriedy(el, "znacka-") : -1;
    return fa === fb;
  }

  // opravy v poradí čítania (poradie v dokumente: nadpis, potom riadky zhora nadol, zľava doprava)
  function opravy(koren) {
    var out = [], vzate = [];
    Array.prototype.forEach.call(koren.querySelectorAll(".nahrada, ins.vsuvka, " + CIARA + ", " + DOPISANE + ", " + ZNACKY + ", " + ZVYR + ", " + DIAKR), function (el) {
      if (el.matches(DIAKR)) {
        // farba diakritiky: samostatná oprava (aj vo vsuvke a v dopísanom texte); či má písmená so znamienkom
        // inej farby ako písmeno, zistí meranie (bez nich nie je oprava)
        if (!diakrAnimuje(el)) return;
        for (var d = out.length - 1; d >= 0; d--) if (out[d].typ === "diakritika") {
          if (diakrPokracuje(out[d].els[out[d].els.length - 1], el)) { out[d].els.push(el); return; }
          break;
        }
        out.push({ typ: "diakritika", el: el, els: [el], ciary: [], ins: null });
        return;
      }
      if (el.matches(ZVYR)) {
        // zvýraznenie: samostatná oprava (aj vo vsuvke, v texte náhrady, v prečiarknutom alebo dopísanom texte);
        // kedy príde, určí plan (predvolene po všetkých opravách textu, s voľbou „spolu“ s textom svojej farby)
        if (!zvyrAnimuje(el)) return;
        // (medzi nimi môže byť vsuvka s vlastným zvýraznením, preto sa hľadá v celom doterajšom zozname)
        for (var j = out.length - 1; j >= 0; j--) {
          var pz = out[j];
          if (pz.typ === "zvyraznenie" && zvyrPokracuje(pz.els[pz.els.length - 1], el)) { pz.els.push(el); return; }
        }
        out.push({ typ: "zvyraznenie", el: el, els: [el], ciary: [], ins: null });
        return;
      }
      if (el.matches(ZNACKY)) {
        // podčiarknutie, oblúčiky, krúžok: samostatná oprava aj v prečiarknutom alebo dopísanom texte;
        // vo vsuvke a v novom texte náhrady patria k jej oprave (samostatný ťah po jej texte, pozri plan)
        if (!animujeSa(el) || el.closest("ins.vsuvka")) return;
        out.push({ typ: typZnacky(el), el: el, ciary: [], ins: null });
        return;
      }
      for (var i = 0; i < vzate.length; i++) if (vzate[i].contains(el)) return;
      vzate.push(el);
      if (el.matches(DOPISANE)) {
        // dopísaný text: susedné riadky (medzi nimi len medzera alebo zlom riadku) sú jedna oprava;
        // zvýraznenie medzi nimi sa nepočíta (je to iná oprava a text v ňom kontroluje Range nižšie)
        var pred = null;
        for (var k = out.length - 1; k >= 0; k--) if (out[k].typ !== "zvyraznenie") { pred = out[k]; break; }
        if (pred && pred.typ === "dopisany" && farbaTriedy(pred.el, "farba-") === farbaTriedy(el, "farba-")) {
          var r = document.createRange();
          r.setStartAfter(pred.riadky[pred.riadky.length - 1]);
          r.setEndBefore(el);
          if (!/\S/.test(r.toString())) { pred.riadky.push(el); return; }
        }
        out.push({ typ: "dopisany", el: el, ciary: [], ins: null, riadky: [el] });
        return;
      }
      if (el.classList.contains("nahrada")) {
        var ins = el.querySelector("ins.vsuvka");
        var ciary = Array.prototype.filter.call(el.querySelectorAll(CIARA), function (c) {
          return !(ins && ins.contains(c));
        });
        out.push({ typ: "nahrada", el: el, ciary: ciary, ins: ins });
      } else if (el.matches("ins.vsuvka")) {
        out.push({ typ: "vsuvka", el: el, ciary: [], ins: el });
      } else {
        out.push({ typ: "ciara", el: el, ciary: [el], ins: null });
      }
    });
    return out;
  }

  /* ---------- čiara a lomka (od CSS 1.13 nad písmenami) ---------- */

  // úseky prvku (riadky) v súradniciach článku; s = poloha úseku v páse pozadia (pri zalomení
  // kreslí prehliadač pozadie úsekov za sebou, box-decoration-break: slice)
  function usekyPrvku(el, zaklad, zakladY) {
    var od = 0;
    return Array.prototype.filter.call(el.getClientRects(), function (r) { return r.width > 0; }).map(function (r) {
      var u = { l: r.left - zaklad, w: r.width, s: od, t: r.top - zakladY, b: r.bottom - zakladY };
      od += r.width;
      return u;
    });
  }

  // farba čiary s priehľadnosťou (mäkká hrana)
  function farbaRgb(f) {
    var m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(f), h;
    if (m) {
      h = m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1];
      return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); });
    }
    m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(f);
    return m ? [+m[1], +m[2], +m[3]] : null;
  }
  function farbaA(a, alfa) {
    if (alfa >= 1) return a.farba;
    if (a.rgb) return "rgba(" + a.rgb.join(",") + "," + alfa.toFixed(3) + ")";
    return "color-mix(in srgb, " + a.farba + " " + (alfa * 100).toFixed(1) + "%, transparent)";
  }

  function zmerajCiaru(el, zaklad, zakladY) {
    var cs = getComputedStyle(el);
    var vnutri = !!el.closest("ins.vsuvka");
    var lomka = el.classList.contains("lomka");
    var poAfter = vnutri || lomka;                      // vo vsuvke a lomku kreslí ::after Grafiky
    var obraz = !poAfter;                               // čiara v texte: vrstvy pozadia Grafiky
    var box = el.getBoundingClientRect();
    var fs = parseFloat(cs.fontSize), ft = pismoTextu(el);
    var x0 = 0, w = box.width, useky = [], deti = [];
    if (lomka) {                                        // rámik lomky podľa skriptu Grafiky (od 1.13 v em, predtým px)
      var lx = dlzkaPx(cs.getPropertyValue("--lomka-x"), fs), ls = dlzkaPx(cs.getPropertyValue("--lomka-s"), fs);
      if (isFinite(lx) && isFinite(ls)) { x0 = lx - 0.07 * fs; w = ls + 0.14 * fs; }
    } else if (obraz) {
      useky = usekyPrvku(el, zaklad, zakladY);
      if (!useky.length) return null;
      // škrt loga C2 (CSS 1.39): pás začína --skrt-od od ľavého okraja prvku a končí --skrt-do pred pravým;
      // obrázok pásu sa kladie do tejto časti, preto sa úsek zúži na ňu (logo je vždy v jednom riadku)
      var od = dlzkaPx(cs.getPropertyValue("--skrt-od"), fs) || 0, po = dlzkaPx(cs.getPropertyValue("--skrt-do"), fs) || 0;
      if ((od || po) && useky.length === 1) {
        useky[0].l += od; useky[0].w = Math.max(0, useky[0].w - od - po);
        box = { left: box.left + od, width: useky[0].w };
      }
      w = useky.reduce(function (s, u) { return s + u.w; }, 0);
      // vnorený farebný text (vrstvy 1 a 2) a zvýraznený text (od CSS 1.14 vrstvy 1 až 3) majú vlastný pás
      // čiary vo svojom pozadí; ps = poloha úseku v páse prečiarknutého prvku (poradie čítania).
      // Zvýraznený text má box-decoration-break: clone – každý úsek má vlastné pozadie s tým istým
      // obrázkom, preto pri ňom platí najmenšia hrana zo všetkých úsekov.
      deti = Array.prototype.map.call(el.querySelectorAll(DOPISANE + ", .zvyraznene, mark"), function (c) {
        var cu = usekyPrvku(c, zaklad, zakladY), ccs = getComputedStyle(c);
        cu.forEach(function (x) {
          var stred = (x.t + x.b) / 2, u = useky[0];
          useky.forEach(function (v) { if (stred >= v.t && stred <= v.b) u = v; });
          x.ps = u.s + (x.l - u.l);
        });
        // počet vrstiev podľa CSS Grafiky (vo Firefoxe má zvýraznený text od CSS 1.23 len pás čiary)
        var nv = (ccs.backgroundImage.match(/gradient\(/g) || []).length;
        return {
          el: c, useky: cu, vrstvy: nv >= 1 && nv <= 3 ? nv : c.matches(".zvyraznene, mark") ? 3 : 2,
          klon: (ccs.boxDecorationBreak || ccs.webkitBoxDecorationBreak) === "clone",
          sirka: cu.reduce(function (m, u) { return Math.max(m, u.w); }, 0)
        };
      }).filter(function (c) { return c.useky.length; });
    }
    var farba = cs.getPropertyValue("--farba-skrtu").trim() || cs.color;
    return {
      druh: "ciara", el: el, vlavo: box.left - zaklad, x0: x0, w: w, hrana: T.hrana * ft, em: ft,
      rozsah: box.width, useky: useky, deti: deti, farba: farba, rgb: farbaRgb(farba),
      vnutri: vnutri, lomka: lomka, poAfter: poAfter, obraz: obraz,
      nasadene: false, stav: 2
    };
  }

  function nasadCiaru(a) {
    if (a.nasadene) return;
    a.stav = 2;                   // na začiatku celá, bez zásahu
    a.nasadene = true;
    aktualny.upravene.push(a);
  }

  // Čiaru prečiarknutia kreslí wasgensteig-vsuvka.css 1.13 nad písmenami (pozadím s tromi vrstvami,
  // písmená cez pozadie), vo vsuvke ::after. Stavy:
  //   0 skrytá: v texte --dlzka-ciary: 0 % – písmená presne ako v hotovom texte, čiara nijaká;
  //     lomka a čiara vo vsuvke: trieda bez-ciary (Grafika)
  //   1 kreslí sa alebo maže: v texte sa vymení len obrázok vrstiev 1 a 3 (pás čiary) za pás s mäkkou
  //     hranou, poloha, hrúbka aj orezanie ostávajú z CSS Grafiky a vrstva písmen (2) sa nemení;
  //     lomka a čiara vo vsuvke: maska na ::after Grafiky (trieda animacia-ciara)
  //   2 celá: bez zásahu
  var CIARA_VLASTNOSTI = ["--dlzka-ciary", "--anim-a", "--anim-b", "background-image"];

  function ciaraStav(a, stav) {
    if (stav === a.stav) return;
    var s = a.el.style;
    CIARA_VLASTNOSTI.forEach(function (p) { s.removeProperty(p); });
    a.el.classList.remove("animacia-ciara", "bez-ciary");
    if (a.poAfter) {
      if (stav === 0) a.el.classList.add("bez-ciary");
      if (stav === 1) a.el.classList.add("animacia-ciara");
    } else {
      if (stav === 0) s.setProperty("--dlzka-ciary", "0%");
      a.deti.forEach(function (c) {
        c.el.style.removeProperty("background-image");
        if (!c.el.style.length) c.el.removeAttribute("style");
      });
    }
    if (!s.length) a.el.removeAttribute("style");
    a.stav = stav;
  }

  // obrázok pásu čiary cez úseky za sebou: v úseku i je čiara vľavo od hrany e[i] (px v úseku),
  // s mäkkou hranou šírky T.hrana, vpravo od nej nie. Prehliadač kladie úseky do pásu a oreže ich na
  // celé pixely obrazovky s odchýlkou do 1 px, preto pri styku úsekov (koniec riadku – začiatok ďalšieho)
  // platí 1 px a 1 pixel obrazovky na každú stranu menšia z oboch hodnôt: z ďalšieho riadka nepresvitne
  // nič na koniec predchádzajúceho a naopak.
  function obrazPasu(a, useky, e) {
    var z = [], eps = 1 + 1 / (window.devicePixelRatio || 1), n = useky.length;
    function alfa(i, x) { return Math.max(0, Math.min(1, (e[i] - x) / a.hrana)); }
    useky.forEach(function (u, i) {
      var E = e[i], A = E - a.hrana;
      var lo = i ? eps : 0, hi = i < n - 1 ? u.w - eps : u.w;
      if (hi < lo) lo = hi = u.w / 2;
      if (i) {
        var m = Math.min(alfa(i - 1, useky[i - 1].w), alfa(i, 0));
        z.push([u.s - eps, m], [u.s + eps, m]);
      }
      z.push([u.s + lo, alfa(i, lo)]);
      if (A > lo && A < hi) z.push([u.s + A, 1]);
      if (E > lo && E < hi) z.push([u.s + E, 0]);
      z.push([u.s + hi, alfa(i, hi)]);
    });
    return "linear-gradient(to right," + z.map(function (b) { return farbaA(a, b[1]) + " " + cislo(b[0], 3); }).join(",") + ")";
  }
  // stav 1 čiary v texte: hrany v úsekoch prvku (e) a vnoreného farebného textu (eDeti)
  function obrazNastav(a, e, eDeti) {
    ciaraStav(a, 1);
    var g = obrazPasu(a, a.useky, e);
    a.el.style.backgroundImage = g + ", linear-gradient(currentColor, currentColor), " + g;
    a.deti.forEach(function (c, i) {
      var gc = c.klon ? obrazPasu(a, [{ s: 0, w: c.sirka }], [Math.min.apply(null, eDeti[i])])
                      : obrazPasu(a, c.useky, eDeti[i]);
      c.el.style.backgroundImage = c.vrstvy === 1 ? gc : gc + ", linear-gradient(currentColor, currentColor)" + (c.vrstvy === 3 ? ", " + gc : "");
    });
  }

  // X: okraj v súradniciach prvku; vľavo od neho je čiara vidno, vpravo nie (jedna zvislá hrana,
  // pri zalomenej čiare cez všetky riadky naraz – spätné zmazanie)
  function ciaraPo(a, X) {
    if (a.obraz) {
      var Xc = X + a.vlavo;
      if (X <= 0) { ciaraStav(a, 0); return; }
      if (X - a.hrana >= a.rozsah) { ciaraStav(a, 2); return; }
      obrazNastav(a, a.useky.map(function (u) { return Xc - u.l; }),
        a.deti.map(function (c) { return c.useky.map(function (u) { return Xc - u.l; }); }));
      return;
    }
    ciaraStav(a, X <= a.x0 ? 0 : (X - a.hrana >= a.x0 + a.w ? 2 : 1));
    if (a.stav !== 1) return;
    var s = a.el.style;
    var o = a.x0;                 // maska na ::after Grafiky; ::after lomky začína na x0
    s.setProperty("--anim-a", cislo(X - o - a.hrana));
    s.setProperty("--anim-b", cislo(X - o));
  }

  // čiara v texte pri kreslení: ťah ide v poradí čítania, pri zalomení riadok po riadku
  function obrazKresli(a, p) {
    if (p >= 1) { ciaraStav(a, 2); return; }
    var L = p * (a.w + a.hrana);
    obrazNastav(a, a.useky.map(function (u) { return L - u.s; }),
      a.deti.map(function (c) { return c.useky.map(function (u) { return L - u.ps; }); }));
  }
  // koniec ťahu (na meranie): v jednom riadku x, pri zalomení x, riadok úseku a kus ťahu v ňom
  function obrazOkraj(a, p) {
    var L = p * (a.w + a.hrana), u = a.useky[a.useky.length - 1];
    if (a.useky.length === 1) return u.l + L;
    for (var i = 0; i < a.useky.length; i++) {
      if (L - a.useky[i].s <= a.useky[i].w || i === a.useky.length - 1) { u = a.useky[i]; break; }
    }
    return { x: u.l + (L - u.s), hore: u.t, dole: u.b, vUseku: L - u.s };
  }

  function zmazCiaru(a) {
    ciaraStav(a, 2);
    a.nasadene = false;
  }

  /* ---------- šírka textu pre tempo (spresnenie 10, Grafika 1.30) ---------- */

  // Text v uzloch (aj vnorených) bez bielych znakov na začiatku a na konci, merané cez Range po textových
  // uzloch: posun pera od začiatku prvého po koniec posledného znaku, bočné okraje písmen sa počítajú,
  // rámiky prvkov nie (napr. presah podkladu zvýraznenia). Vráti { l, p, w (súčet riadkov), h, d } v px okna
  // alebo null.
  function textRiadky(uzly) {
    var texty = [];
    uzly.forEach(function (n) {
      if (n.nodeType === 3) { texty.push(n); return; }
      if (n.nodeType !== 1) return;
      var w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
      for (var x = w.nextNode(); x; x = w.nextNode()) texty.push(x);
    });
    var prvy = -1, posl = -1;
    texty.forEach(function (t, i) { if (/\S/.test(t.nodeValue)) { if (prvy < 0) prvy = i; posl = i; } });
    if (prvy < 0) return null;
    var r = document.createRange(), q = [];
    for (var i = prvy; i <= posl; i++) {
      var v = texty[i].nodeValue, a = 0, b = v.length;
      if (i === prvy) a = v.search(/\S/);
      if (i === posl) b = v.search(/\s*$/);
      if (b <= a) continue;
      r.setStart(texty[i], a); r.setEnd(texty[i], b);
      Array.prototype.forEach.call(r.getClientRects(), function (x) { if (x.width > 0) q.push(x); });
    }
    if (!q.length) return null;
    var riadky = [];
    q.forEach(function (x) {
      var s = (x.top + x.bottom) / 2, z = null;
      riadky.forEach(function (y) { if (Math.abs(y.s - s) < 0.4 * Math.max(y.v, x.height)) z = y; });
      if (!z) { z = { s: s, v: x.height, l: x.left, p: x.right }; riadky.push(z); }
      z.l = Math.min(z.l, x.left); z.p = Math.max(z.p, x.right);
    });
    return {
      l: Math.min.apply(null, q.map(function (x) { return x.left; })), p: Math.max.apply(null, q.map(function (x) { return x.right; })),
      h: Math.min.apply(null, q.map(function (x) { return x.top; })), d: Math.max.apply(null, q.map(function (x) { return x.bottom; })),
      w: riadky.reduce(function (s, z) { return s + z.p - z.l; }, 0)
    };
  }

  /* ---------- dopísaný text: maska na prvku v riadku ---------- */

  function zmerajDopisany(el, zaklad) {
    var q = Array.prototype.filter.call(el.getClientRects(), function (r) { return r.width > 0; });
    if (!q.length) return null;
    var ft = pismoTextu(el), tr = textRiadky([el]);
    return {
      druh: "dopisany", el: el, vlavo: q[0].left - zaklad,
      w: q.reduce(function (s, r) { return s + r.width; }, 0),    // pri zalomení riadky za sebou
      wt: tr ? tr.w : null,                                        // šírka textu pre tempo (bez medzier na krajoch)
      zvyr: [],                                                    // zvýraznenia natierané súčasne s ním (voľba „spolu“)
      prave: Math.max.apply(null, q.map(function (r) { return r.right; })) - zaklad,
      lave: Math.min.apply(null, q.map(function (r) { return r.left; })) - zaklad,
      em: ft, hrana: T.hrana * ft, vypln: 0, nasadene: false
    };
  }

  var DOPISANY = ["mask-image", "mask-size", "mask-repeat", "mask-origin", "mask-clip"];
  var DOPISANY_RAMIK = ["padding-top", "padding-bottom", "padding-left", "padding-right", "margin-left", "margin-right"];

  function nasadDopisany(a) {
    if (a.nasadene) return;
    a.stav = 2;                   // na začiatku celý, bez zásahu
    a.nasadene = true;
    aktualny.upravene.push(a);
  }

  // stav 0 = skrytý (visibility: hidden), 1 = píše sa alebo maže (maska), 2 = celý (bez zásahu)
  function dopisanyStav(a, stav) {
    if (stav === a.stav) return;
    var s = a.el.style;
    DOPISANY.forEach(function (p) { s.removeProperty("-webkit-" + p); s.removeProperty(p); });
    DOPISANY_RAMIK.concat(["--anim-ta", "--anim-tb", "opacity", "visibility"]).forEach(function (p) { s.removeProperty(p); });
    a.vypln = 0;
    if (stav === 0) s.setProperty("visibility", "hidden");
    if (stav === 1 && maska) {
      // výplň riadok nemení (zvislá pri prvku v riadku nič neposúva, vodorovnú vyrovná záporný okraj);
      // maska tak siaha aj na diakritiku, dolné ťahy a písmená, ktoré trochu presahujú prvok
      a.vypln = 0.15 * a.em;
      s.setProperty("padding-top", "0.4em");
      s.setProperty("padding-bottom", "0.4em");
      ["left", "right"].forEach(function (k) {
        s.setProperty("padding-" + k, cislo(a.vypln));
        s.setProperty("margin-" + k, cislo(-a.vypln));
      });
      var hodnoty = {
        "mask-image": "linear-gradient(to right, #000 var(--anim-ta), transparent var(--anim-tb))",
        "mask-size": "100% 100%", "mask-repeat": "no-repeat", "mask-origin": "border-box", "mask-clip": "border-box"
      };
      DOPISANY.forEach(function (p) { s.setProperty("-webkit-" + p, hodnoty[p]); s.setProperty(p, hodnoty[p]); });
    }
    if (!s.length) a.el.removeAttribute("style");
    a.stav = stav;
  }

  function dopisanyPo(a, X) {
    dopisanyStav(a, X <= 0 ? 0 : (X - a.hrana >= a.w + 0.15 * a.em ? 2 : 1));
    if (a.stav !== 1) return;
    var s = a.el.style;
    if (maska) {
      s.setProperty("--anim-ta", cislo(X + a.vypln - a.hrana));
      s.setProperty("--anim-tb", cislo(X + a.vypln));
    } else {
      s.opacity = String(Math.max(0, Math.min(1, X / (a.w + a.hrana))));
    }
  }

  function zmazDopisany(a) {
    dopisanyStav(a, 2);
    a.nasadene = false;
  }

  /* ---------- vsuvka a nový text náhrady: maska (text + stríška) ---------- */

  // stríška vsuvky (::after zo štýlu Grafiky) v súradniciach prvku; null, ak stríška nie je (náhrada)
  function striska(ins) {
    var cs = getComputedStyle(ins, "::after");
    if (!cs || cs.content === "none" || cs.display === "none") return null;
    var fs = parseFloat(getComputedStyle(ins).fontSize);
    var w = parseFloat(cs.width), h = parseFloat(cs.height), top = parseFloat(cs.top), left = parseFloat(cs.left);
    if (!(w > 0 && h > 0 && isFinite(top))) {
      // náhradný výpočet podľa wasgensteig-vsuvka.css (rozmery v em vsuvky)
      var st = getComputedStyle(ins);
      var k = parseFloat(st.getPropertyValue("--k")) || 0.85, b = parseFloat(st.getPropertyValue("--b")) || 0.79;
      w = 0.36 / k * fs; h = 0.24 / k * fs; top = ((b + 0.015) / k + 0.835) * fs; left = 0;
    }
    if (!isFinite(left)) left = 0;
    return { l: left - w / 2, p: left + w / 2, hore: top, dole: top + h };
  }

  function obdlznik(uzly, box) {
    var l = Infinity, p = -Infinity, h = Infinity, d = -Infinity, r = document.createRange();
    uzly.forEach(function (n) {
      if (n.nodeType === 3 && !/\S/.test(n.nodeValue)) return;
      if (n.nodeType === 3) r.selectNodeContents(n); else r.selectNode(n);
      Array.prototype.forEach.call(r.getClientRects(), function (q) {
        if (!q.width && !q.height) return;
        l = Math.min(l, q.left); p = Math.max(p, q.right); h = Math.min(h, q.top); d = Math.max(d, q.bottom);
      });
    });
    if (l === Infinity) return null;
    return { l: l - box.left, p: p - box.left, h: h - box.top, d: d - box.top };
  }

  // časti vsúvaného textu: druhý prepis (prečiarknutá časť a text za ňou) je samostatný krok
  function casti(ins, box) {
    var out = [], cur = [];
    Array.prototype.forEach.call(ins.childNodes, function (n) {
      cur.push(n);
      if (n.nodeType === 1 && (n.matches(CIARA) || n.querySelector(CIARA))) { out.push(cur); cur = []; }
    });
    if (cur.length) {
      if (out.length && !cur.some(function (n) { return n.nodeType === 1 || /\S/.test(n.nodeValue); }))
        out[out.length - 1] = out[out.length - 1].concat(cur);
      else out.push(cur);
    }
    return out.map(function (uzly) {
      var ciary = [];
      uzly.forEach(function (n) {
        if (n.nodeType !== 1) return;
        if (n.matches(CIARA)) ciary.push(n);
        Array.prototype.forEach.call(n.querySelectorAll(CIARA), function (c) { ciary.push(c); });
      });
      // písanie a tempo podľa textu bez medzier na krajoch (spresnenie 10); bez textu (napr. symbol) rámik
      var t = textRiadky(uzly), r = t ? { l: t.l - box.left, p: t.p - box.left, h: t.h - box.top, d: t.d - box.top } : obdlznik(uzly, box);
      return { r: r, ciary: ciary, uzly: uzly, zvyr: [] };
    }).filter(function (c) { return c.r; });
  }

  function zmerajVsuvku(ins, zaklad, zakladY) {
    var box = ins.getBoundingClientRect();
    var ft = pismoTextu(ins);
    var o = obdlznik(Array.prototype.slice.call(ins.childNodes), box);
    if (!o) return null;
    var s = striska(ins);
    var okraj = 0.3 * ft;
    var a = {
      druh: "vsuvka", el: ins, vlavo: box.left - zaklad, em: ft, hrana: T.hrana * ft, striska: s,
      lavy: Math.min(o.l, s ? s.l : Infinity) - okraj,
      pravy: Math.max(o.p, s ? s.p : -Infinity) + okraj,
      hore: o.h - 0.5 * ft,
      textL: o.l, textP: o.p,
      casti: casti(ins, box), nasadene: false,
      // podčiarknutie, krúžok a oblúčiky vo vsuvke: samostatný ťah po jej texte (identita, 22. 11. 2026)
      znacky: Array.prototype.filter.call(ins.querySelectorAll(ZNACKY), animujeSa)
        .map(function (el) { return zmerajZnacku(el, zaklad, zakladY); }).filter(Boolean)
    };
    // hranica medzi textom (spodok písmen) a stríškou pod ním; bez stríšky celá výška s rezervou
    a.stred = s ? (o.d + Math.max(o.d, s.hore)) / 2 : o.d + 0.6 * ft;
    a.sl = s ? s.l - 0.1 * ft : 0;
    a.sp = s ? s.p + 0.1 * ft : 0;
    a.dole = s ? s.dole + 0.15 * ft : a.stred;
    return a;
  }

  var MASKA = ["mask-image", "mask-position", "mask-size", "mask-repeat", "mask-origin", "mask-clip"];
  var RAMIK = ["margin-top", "margin-right", "margin-bottom", "margin-left",
               "padding-top", "padding-right", "padding-bottom", "padding-left"];

  function nasadVsuvku(a) {
    if (a.nasadene) return;
    a.stav = 2;                   // na začiatku celá, bez zásahu
    a.nasadene = true;
    aktualny.upravene.push(a);
  }

  // stav 0 = skrytá (visibility: hidden), 1 = kreslí sa alebo maže (maska, rozšírený rámik),
  // 2 = celá (bez zásahu, presne ako v hotovom texte)
  function vsuvkaStav(a, stav) {
    if (stav === a.stav) return;
    var s = a.el.style;
    MASKA.forEach(function (p) { s.removeProperty("-webkit-" + p); s.removeProperty(p); });
    ["--anim-ta", "--anim-tb", "--anim-sa", "--anim-sb", "--anim-pl", "--anim-pt", "clip-path", "-webkit-clip-path", "visibility"]
      .forEach(function (p) { s.removeProperty(p); });
    if (a.povodne) {
      RAMIK.forEach(function (p) {
        var v = a.povodne[p];
        if (v[0]) s.setProperty(p, v[0], v[1]); else s.removeProperty(p);
      });
      a.povodne = null;
    }
    a.el.classList.remove("animacia-ramik");
    if (stav === 0) s.setProperty("visibility", "hidden");
    if (stav === 1 && maska) {
      // rámik prvku cez celý text vsuvky a stríšku; výplň + záporný okraj = žiadny posun
      var cs = getComputedStyle(a.el), box = a.el.getBoundingClientRect();
      var L = Math.ceil(Math.max(0, -a.lavy, -a.sl)) + 2, R = Math.ceil(Math.max(0, a.pravy, a.sp)) + 2;
      var H = Math.ceil(Math.max(0, -a.hore)) + 2, D = Math.ceil(Math.max(0, a.dole - box.height)) + 2;
      a.povodne = {};
      RAMIK.forEach(function (p) { a.povodne[p] = [s.getPropertyValue(p), s.getPropertyPriority(p)]; });
      var m = { top: H, right: R, bottom: D, left: L };
      Object.keys(m).forEach(function (k) {
        var K = k[0].toUpperCase() + k.slice(1);
        s.setProperty("padding-" + k, "calc(" + cs["padding" + K] + " + " + m[k] + "px)");
        s.setProperty("margin-" + k, "calc(" + cs["margin" + K] + " - " + m[k] + "px)");
      });
      s.setProperty("--anim-pl", L + "px");
      s.setProperty("--anim-pt", H + "px");
      a.el.classList.add("animacia-ramik");
      var hodnoty = {
        "mask-image": "linear-gradient(to right, #000 var(--anim-ta), transparent var(--anim-tb)), " +
                      "linear-gradient(to right, #000 var(--anim-sa), transparent var(--anim-sb))",
        "mask-position": cislo(a.lavy + L) + " " + cislo(a.hore + H) + ", " + cislo(a.sl + L) + " " + cislo(a.stred + H),
        "mask-size": cislo(a.pravy - a.lavy) + " " + cislo(a.stred - a.hore) + ", " +
                     (a.striska ? cislo(a.sp - a.sl) + " " + cislo(a.dole - a.stred) : "0px 0px"),
        "mask-repeat": "no-repeat, no-repeat",
        "mask-origin": "border-box, border-box",
        "mask-clip": "border-box, border-box"
      };
      MASKA.forEach(function (p) { s.setProperty("-webkit-" + p, hodnoty[p]); s.setProperty(p, hodnoty[p]); });
    }
    if (!s.length) a.el.removeAttribute("style");
    a.stav = stav;
  }

  // Xt: okraj textu, Xs: okraj stríšky (súradnice prvku); ht: šírka mäkkej hrany textu
  function vsuvkaPo(a, Xt, Xs, ht) {
    var h = ht === undefined ? a.hrana : ht, s = a.el.style;
    var skryta = Xt <= a.lavy && Xs <= a.sl;
    var cela = Xt - h >= a.pravy && (!a.striska || Xs - a.hrana >= a.sp);
    vsuvkaStav(a, skryta ? 0 : (cela ? 2 : 1));
    if (a.stav !== 1) return;
    if (maska) {
      s.setProperty("--anim-ta", cislo(Xt - h - a.lavy));
      s.setProperty("--anim-tb", cislo(Xt - a.lavy));
      s.setProperty("--anim-sa", cislo(Xs - a.hrana - a.sl));
      s.setProperty("--anim-sb", cislo(Xs - a.sl));
    } else {   // ostrá hrana: text vľavo od Xt nad hranicou + stríška vľavo od Xs pod ňou
      var xt = Math.max(a.lavy, Math.min(a.pravy, Xt - h / 2)), xs = Math.max(a.sl, Math.min(a.sp, Xs - a.hrana / 2));
      var orez = "polygon(" + [[a.lavy, a.hore], [xt, a.hore], [xt, a.stred], [xs, a.stred], [xs, a.dole],
        [a.sl, a.dole], [a.sl, a.stred], [a.lavy, a.stred]].map(function (b) { return cislo(b[0]) + " " + cislo(b[1]); }).join(", ") + ")";
      s.clipPath = orez;
      s.webkitClipPath = orez;
    }
  }

  function zmazVsuvku(a) {
    vsuvkaStav(a, 2);
    a.nasadene = false;
  }

  /* ---------- podčiarknutie: čiara v pozadí prvku (styl.css) ---------- */

  // Podčiarknutie v texte kreslí styl.css ako pás v pozadí prvku (poloha a hrúbka z CSS). Počas kreslenia
  // a mazania sa vymení len obrázok pásu za pás s mäkkou hranou (pri zalomení úseky za sebou, ako čiara
  // prečiarknutia), skryté má obrázok none; písmená sa nemenia.
  function zmerajPodciarknutie(el, zaklad, zakladY) {
    var useky = usekyPrvku(el, zaklad, zakladY);
    if (!useky.length) return null;
    var cs = getComputedStyle(el), ft = pismoTextu(el), box = el.getBoundingClientRect();
    var m = /rgba?\([^)]*\)/.exec(cs.backgroundImage), farba = m ? m[0] : cs.color;
    return {
      druh: "podciarknutie", el: el, vlavo: box.left - zaklad, useky: useky,
      w: useky.reduce(function (s, u) { return s + u.w; }, 0),
      lave: Math.min.apply(null, useky.map(function (u) { return u.l; })),
      prave: Math.max.apply(null, useky.map(function (u) { return u.l + u.w; })),
      em: ft, hrana: T.hrana * ft, farba: farba, rgb: farbaRgb(farba), nasadene: false, stav: 2
    };
  }
  // 0 skryté (obrázok none), 1 kreslí sa alebo maže (pás s mäkkou hranou), 2 celé (bez zásahu)
  function podcStav(a, stav, obraz) {
    var s = a.el.style;
    if (stav === 2) s.removeProperty("background-image");
    else s.setProperty("background-image", stav === 0 ? "none" : obraz);
    if (!s.length) a.el.removeAttribute("style");
    a.stav = stav;
  }
  function podcKresli(a, p) {
    if (p >= 1) { podcStav(a, 2); return; }
    var L = p * (a.w + a.hrana);
    podcStav(a, 1, obrazPasu(a, a.useky, a.useky.map(function (u) { return L - u.s; })));
  }
  // X: zvislý okraj v súradniciach prvku (spätné zmazanie)
  function podcPo(a, X) {
    var Xc = X + a.vlavo;
    if (Xc <= a.lave) { if (a.stav !== 0) podcStav(a, 0); return; }
    if (Xc - a.hrana >= a.prave) { if (a.stav !== 2) podcStav(a, 2); return; }
    podcStav(a, 1, obrazPasu(a, a.useky, a.useky.map(function (u) { return Xc - u.l; })));
  }

  /* ---------- prečiarknuté znamienko: ::after Grafiky s maskou --pz-maska ---------- */

  // Čiaru cez znamienko (pri ľ, Ľ, ď opačnú lomku, otočenú okolo stredu) kreslí wasgensteig-vsuvka.css (od 1.28)
  // ako .preciarknute-znamienko::after, polohu nastaví skript 1.19. Animácia nastaví na prvku --pz-maska
  // (maska len na čiare, písmeno ostáva): „to right“ ide pozdĺž čiary od ľavého konca, pri lomke zhora nadol;
  // dĺžka ::after je dĺžka stredovej čiary. Konce, dĺžka a em textu sú z WasgensteigVsuvka.znamienkoInfo
  // (rovnaké ako v module). Pri spätnom zmazaní je hrana zvislá aj pri lomke: prechod masky ide pod uhlom
  // 90° − uhol lomky (v súradniciach otočeného ::after je to vodorovný smer stránky).
  function zmerajZnamienko(el, zaklad) {
    var info = WasgensteigVsuvka.znamienkoInfo(el);
    if (!info || !(info.dlzka > 0)) return null;
    var box = el.getBoundingClientRect(), pol = info.hrubka / 2;
    var u = Math.atan2(info.y1 - info.y0, info.x1 - info.x0);     // uhol čiary (v smere hodinových ručičiek)
    var x0 = Math.min(info.x0, info.x1) - zaklad, x1 = Math.max(info.x0, info.x1) - zaklad;
    return {
      druh: "znamienko", el: el, vlavo: box.left - zaklad, x0: x0, x1: x1, dlzka: info.dlzka,
      uhol: u * 180 / Math.PI, stred: (x0 + x1) / 2,
      // dĺžka prechodu masky pod uhlom 90° − u v obdĺžniku dĺžka × hrúbka
      L: info.dlzka * Math.abs(Math.cos(u)) + info.hrubka * Math.abs(Math.sin(u)),
      lave: x0 - pol * Math.abs(Math.sin(u)) - 0.5, prave: x1 + pol * Math.abs(Math.sin(u)) + 0.5, vnutri: !!info.vsuvka,
      em: info.em, hrana: T.hrana * info.em, nasadene: false, stav: 2
    };
  }
  // 0 skrytá (priehľadná maska), 1 kreslí sa alebo maže (maska), 2 celá (bez zásahu)
  function znamMaska(a, stav, m) {
    var s = a.el.style;
    if (stav === 2) s.removeProperty("--pz-maska");
    else s.setProperty("--pz-maska", stav === 0 ? "linear-gradient(transparent, transparent)" : m);
    a.stav = stav;
  }
  function znamStav(a, stav) {
    if (stav !== a.stav) znamMaska(a, stav);
  }
  function pasZnamienka(od, po, smer) {
    return "linear-gradient(" + (smer || "to right") + ", #000 " + cislo(od) + ", transparent " + cislo(Math.max(po, od + 0.01)) + ")";
  }
  function znamKresli(a, p) {
    if (p >= 1) { znamStav(a, 2); return; }
    var S = p * (a.dlzka + a.hrana);
    znamMaska(a, 1, pasZnamienka(S - a.hrana, S));
  }
  // X: zvislý okraj v súradniciach prvku (spätné zmazanie)
  function znamPo(a, X) {
    var Xc = X + a.vlavo;
    if (Xc <= a.lave) { znamStav(a, 0); return; }
    if (Xc - a.hrana >= a.prave) { znamStav(a, 2); return; }
    var z = Xc - a.stred + a.L / 2;     // poloha hrany na prechode masky (od jeho začiatku)
    znamMaska(a, 1, pasZnamienka(z - a.hrana, z, (90 - a.uhol).toFixed(3) + "deg"));
  }

  /* ---------- znak „píše sa oddelene“: ::before Grafiky, --dlzka-oddelenia ---------- */

  // Zvislú čiaru kreslí wasgensteig-vsuvka.css (od 1.36) ako .oddelene::before, polohu nastaví skript 1.26;
  // WasgensteigVsuvka.oddelenieInfo dá stred, vrch, spodok, hrúbku a dĺžku (px okna). Animácia mení len
  // --dlzka-oddelenia na prvku (0 % skrytá, bez vlastnosti celá): kreslí sa zhora nadol. Ostrú hranu kladie
  // tam, kde je v module stred mäkkej hrany 0,25 em (pri čiare 1,2 em rovnaký čas aj priebeh). Pri spätnom
  // zmazaní zmizne celá, keď stred mäkkej hrany prejde cez stred čiary (čiara je široká 0,05 em, rozdiel
  // oproti mäkkej hrane je pod jednu snímku). Text sa nemení.
  // popis pre plán a skúšky: slovo pred znakom | slovo za ním (aj pri znaku spolu, kde je pri ňom medzera)
  function popisOddelenia(el) {
    var b = el.closest("p, h1, h2, li, .vers") || el.parentNode, r = document.createRange();
    r.selectNodeContents(b); r.setEndBefore(el);
    var pred = r.toString().replace(/\s+$/, "").split(/\s/).pop();
    r.selectNodeContents(b); r.setStartAfter(el);
    return pred + "|" + r.toString().replace(/^\s+/, "").split(/\s/)[0];
  }
  function zmerajOddelenie(el, zaklad) {
    var info = WasgensteigVsuvka.oddelenieInfo(el);
    if (!info || !(info.dlzka > 0)) return null;
    var x = info.x - zaklad, em = pismoTextu(el);
    return {
      druh: "oddelenie", el: el, vlavo: x, x: x, dlzka: info.dlzka, popis: popisOddelenia(el),
      lave: x - info.hrubka / 2, prave: x + info.hrubka / 2, em: em, hrana: T.hrana * em, nasadene: false, stav: 2
    };
  }
  // 0 skrytá (0 %), 1 kreslí sa (podiel v), 2 celá (bez zásahu)
  function oddNastav(a, stav, v) {
    var s = a.el.style;
    if (stav === 2) s.removeProperty("--dlzka-oddelenia");
    else s.setProperty("--dlzka-oddelenia", stav === 0 ? "0%" : (v * 100).toFixed(3) + "%");
    if (!s.length) a.el.removeAttribute("style");
    a.stav = stav;
  }
  function oddStav(a, stav) {
    if (stav !== a.stav) oddNastav(a, stav);
  }
  function oddKresli(a, p) {
    if (p >= 1) { oddStav(a, 2); return; }
    oddNastav(a, 1, Math.max(0, Math.min(1, (p * (a.dlzka + a.hrana) - a.hrana / 2) / a.dlzka)));
  }
  // X: zvislý okraj v súradniciach prvku (spätné zmazanie)
  function oddPo(a, X) {
    oddStav(a, X + a.vlavo >= a.x + a.hrana / 2 ? 2 : 0);
  }

  /* ---------- znak „píše sa spolu“: ::before Grafiky s maskou --sp-maska ---------- */

  // Oblúčik kreslí wasgensteig-vsuvka.css (od 1.37) ako .spolu::before s maskou tvaru (--sp-tvar, skript 1.27);
  // WasgensteigVsuvka.spoluInfo dá konce, hĺbku, hrúbku a dráhu (px okna). Animácia nastaví na prvku --sp-maska,
  // druhú vrstvu masky v rámiku ::before (od x0 − hrúbka/2 po x1 + hrúbka/2): pri kreslení prechod zľava doprava
  // s mäkkou hranou 0,25 em (ako oblúčik vo vzore modulu), pri mazaní zvislá hrana, skrytý úplne priehľadnú masku.
  function zmerajSpolu(el, zaklad) {
    var info = WasgensteigVsuvka.spoluInfo(el);
    if (!info || !(info.x1 > info.x0) || !maska) return null;
    var em = pismoTextu(el), l = info.x0 - info.hrubka / 2 - zaklad, w = info.x1 - info.x0 + info.hrubka;
    return {
      druh: "spolu", el: el, vlavo: l, w: w, dlzka: info.dlzka, popis: popisOddelenia(el),
      lave: l, prave: l + w, em: em, hrana: T.hrana * em, nasadene: false, stav: 2
    };
  }
  // 0 skrytý (priehľadná maska), 1 kreslí sa alebo maže (maska), 2 celý (bez zásahu)
  function spoluMaska(a, stav, m) {
    var s = a.el.style;
    if (stav === 2) s.removeProperty("--sp-maska");
    else s.setProperty("--sp-maska", stav === 0 ? "linear-gradient(transparent, transparent)" : m);
    a.stav = stav;
  }
  function spoluStav(a, stav) {
    if (stav !== a.stav) spoluMaska(a, stav);
  }
  function pasSpolu(od, po) {
    return "linear-gradient(to right, #000 " + cislo(od) + ", transparent " + cislo(Math.max(po, od + 0.01)) + ")";
  }
  function spoluKresli(a, p) {
    if (p >= 1) { spoluStav(a, 2); return; }
    var E = p * (a.w + a.hrana);
    spoluMaska(a, 1, pasSpolu(E - a.hrana, E));
  }
  // X: zvislý okraj v súradniciach prvku (vlavo = ľavý okraj ::before v súradniciach článku)
  function spoluPo(a, X) {
    var Xc = X + a.vlavo;
    if (Xc <= a.lave) { spoluStav(a, 0); return; }
    if (Xc - a.hrana >= a.prave) { spoluStav(a, 2); return; }
    spoluMaska(a, 1, pasSpolu(X - a.hrana, X));
  }

  /* ---------- krúžok: ::before Grafiky s maskou --kr-maska ---------- */

  // Krúžok kreslí wasgensteig-vsuvka.css (od 1.24) ako elipsu v .zakruzkovane::before, v texte aj vo vsuvke.
  // Animácia nastaví na prvku --kr-maska (maska len na čiare krúžku, text ostáva): pri kreslení kužeľový
  // prechod od ľavého okraja cez vrch v smere hodinových ručičiek, dĺžka po dráhe (stredová čiara) s mäkkou
  // hranou, pri mazaní zvislá hrana, skrytý krúžok úplne priehľadnú masku. Polosi, dĺžka dráhy a em
  // sú z WasgensteigVsuvka.kruzokInfo (od 1.15, dĺžka rovnaká ako v module). Bez masky sa krúžok neanimuje.
  function zmerajKruzok(el, zaklad) {
    var info = window.WasgensteigVsuvka && WasgensteigVsuvka.kruzokInfo ? WasgensteigVsuvka.kruzokInfo(el) : null;
    if (!info || !maska) return null;
    var cs = getComputedStyle(el, "::before"), box = el.getBoundingClientRect();
    var bl = parseFloat(cs.left) || 0, bw = parseFloat(cs.width) || 0;
    var A = info.rx, B = info.ry;
    // dráha od ľavého okraja cez vrch (y nadol): x = −A·cos u, y = −B·sin u
    var N = 240, tab = [0], L = 0, px = -A, py = 0;
    for (var i = 1; i <= N; i++) {
      var u = 2 * Math.PI * i / N, x = -A * Math.cos(u), y = -B * Math.sin(u);
      L += Math.hypot(x - px, y - py); tab.push(L); px = x; py = y;
    }
    return {
      druh: "kruzok", el: el, vlavo: box.left - zaklad, bl: bl, A: A, B: B, tab: tab, N: N, obvod: info.dlzka,
      lave: box.left - zaklad + bl, prave: box.left - zaklad + bl + bw,
      vnutri: !!el.closest("ins.vsuvka"), em: info.em, hrana: T.hrana * info.em, nasadene: false, stav: 2
    };
  }
  // uhol (stupne v smere hodinových ručičiek od ľavého okraja) bodu krúžku po dĺžke dráhy s (0 až obvod)
  function kruzokUhol(a, s) {
    if (s <= 0) return 0;
    if (s >= a.obvod) return 360;
    s *= a.tab[a.N] / a.obvod;                          // dĺžka podľa kruzokInfo → tabuľka
    var i = 1;
    while (i < a.N && a.tab[i] < s) i++;
    var u = 2 * Math.PI * (i - 1 + (s - a.tab[i - 1]) / ((a.tab[i] - a.tab[i - 1]) || 1)) / a.N;
    var x = -a.A * Math.cos(u), y = -a.B * Math.sin(u);
    var th = Math.atan2(x, -y) * 180 / Math.PI;         // 0° hore, v smere hodinových ručičiek
    return Math.max(0, Math.min(360, ((th - 270) % 360 + 360) % 360));
  }
  // 0 skrytý (priehľadná maska), 1 kreslí sa alebo maže (maska), 2 celý (bez zásahu)
  function kruzokMaska(a, stav, m) {
    var s = a.el.style;
    if (stav === 2) s.removeProperty("--kr-maska");
    else s.setProperty("--kr-maska", stav === 0 ? "linear-gradient(transparent, transparent)" : m);
    if (!s.length) a.el.removeAttribute("style");
    a.stav = stav;
  }
  function kruzokStav(a, stav) {
    if (stav !== a.stav) kruzokMaska(a, stav);
  }
  function kruzokKresli(a, p) {
    if (p >= 1) { kruzokStav(a, 2); return; }
    var S = p * (a.obvod + a.hrana), ub = kruzokUhol(a, S), ua = kruzokUhol(a, S - a.hrana);
    kruzokMaska(a, 1, "conic-gradient(from 270deg at 50% 50%, #000 0deg, #000 " + ua.toFixed(2) +
      "deg, transparent " + Math.max(ua + 0.01, ub).toFixed(2) + "deg)");
  }
  // X: zvislý okraj v súradniciach prvku; maska je v súradniciach ::before (od jeho ľavého okraja bl)
  function kruzokPo(a, X) {
    var Xc = X + a.vlavo;
    if (Xc <= a.lave) { kruzokStav(a, 0); return; }
    if (Xc - a.hrana >= a.prave) { kruzokStav(a, 2); return; }
    kruzokMaska(a, 1, "linear-gradient(to right, #000 " + cislo(X - a.bl - a.hrana) + ", transparent " + cislo(X - a.bl) + ")");
  }

  /* ---------- oblúčiky: odkrýva ich skript Grafiky (wasgensteig-vsuvka.js od 1.15) ---------- */

  // Oblúčiky sú obrázok SVG v pozadí prvku .slabiky / .obluciky (--obluciky-obr), ktorý kreslí skript
  // Grafiky; WasgensteigVsuvka.oblucikyOdkry dá obrázok s odkrytou časťou (každý oblúčik zvlášť zľava
  // doprava, pri mazaní zvislá hrana; mäkká hrana 0,25 em, pri zvislej hrane okolo X, preto X − hrana/2).
  // Skript od 1.15 nastaví nový obrázok až po načítaní (predošlý dovtedy ostáva, vo WebKite nič neblikne),
  // stav pripravený cez oblucikyPriprav alebo už raz použitý hneď; polohy si pamätá voči prvku (posun
  // stránky nevadí). Vopred sa pripravia len celé (null) a skryté ({ oblucik: 0, podiel: 0 }), aby sa
  // na konci, pri zastavení a pri tlači nastavili hneď; štart na ne čaká (najviac T.cakanie). Ostatné
  // stavy (hrana po 1 px, oblúčik aspoň po 1/12) načíta skript pri použití: príprava všetkých by pred
  // štartom zablokovala stránku (v Chromiu asi 0,4 s pri skúšobnom texte).
  function zmerajObluciky(el, zaklad) {
    var info = WasgensteigVsuvka.oblucikyInfo(el);
    if (!info.length) return null;
    var ft = pismoTextu(el), box = el.getBoundingClientRect(), k = 0.05 * ft;   // k: polovica čiary so zaobleným koncom
    var a = {
      druh: "obluciky", el: el, zaklad: zaklad, vlavo: box.left - zaklad, oblucky: info,
      lave: Math.min.apply(null, info.map(function (o) { return o.l; })) - zaklad - k,
      prave: Math.max.apply(null, info.map(function (o) { return o.r; })) - zaklad + k,
      vnutri: !!el.closest("ins.vsuvka"), em: ft, hrana: T.hrana * ft, nasadene: false, stav: 2, posledny: null
    };
    // stavy pre kreslenie (každý oblúčik po K krokoch) a zmazanie (hrana po 1 px, vo vsuvke netreba)
    a.kresli = info.map(function (o) {
      var K = Math.max(12, Math.ceil(o.r - o.l + a.hrana)), f = [];
      for (var q = 0; q <= K; q++) f.push({ oblucik: info.indexOf(o), podiel: q / K });
      return f;
    });
    a.zmaz = [];
    if (!a.vnutri) {
      var n = Math.max(1, Math.ceil(a.prave + a.hrana - a.lave));
      for (var j = 0; j <= n; j++) a.zmaz.push({ hrana: a.lave + j + zaklad - a.hrana / 2 });
    }
    return a;
  }
  var OBL_SKRYTE = { oblucik: 0, podiel: 0 };
  var cakajuce = [], zbierat = false;   // sľuby oblúčikov (príprava, výmena obrázka) pri pretoc: WasgensteigAnimacia.nacitane()
  // pripraví obrázky celých a skrytých oblúčikov plánu p (pred spustením animácie); sľub sa splní po načítaní
  function pripravObluciky(p) {
    var V = window.WasgensteigVsuvka;
    if (!p.obluciky.length || !V || !V.oblucikyPriprav) return Promise.resolve();
    var s = Promise.all(p.obluciky.map(function (a) { return V.oblucikyPriprav(a.el, [null, OBL_SKRYTE]); }));
    if (zbierat) cakajuce.push(s);
    return s;
  }
  function oblObr(a, stav, s) {
    a.stav = s;
    if (a.posledny === stav) return;
    a.posledny = stav;
    var sl = WasgensteigVsuvka.oblucikyOdkry(a.el, stav);
    if (zbierat && sl && sl.then) cakajuce.push(sl);
  }
  // stav 0 skryté, 2 celé (obrázok skriptu bez odkrývania)
  function oblStav(a, stav) {
    if (stav !== a.stav) oblObr(a, stav === 0 ? OBL_SKRYTE : null, stav);
  }
  // koniec: celé (null je pripravený, nastaví sa hneď)
  function oblKoniec(a) {
    a.posledny = undefined;
    oblObr(a, null, 2);
  }
  function oblPo(a, X) {
    var Xc = X + a.vlavo;
    if (Xc <= a.lave) { oblStav(a, 0); return; }
    if (Xc - a.hrana >= a.prave || !a.zmaz.length) { oblStav(a, 2); return; }
    oblObr(a, a.zmaz[Math.max(0, Math.min(a.zmaz.length - 1, Math.round(Xc - a.lave)))], 1);
  }
  function oblKresli(a, i, p) {
    var f = a.kresli[i];
    if (f) oblObr(a, f[Math.round(Math.max(0, Math.min(1, p)) * (f.length - 1))], 1);
  }

  /* ---------- zvýraznenie: podklad natretý ako zvýrazňovačom (od 29. 11. 2026) ---------- */

  // Podklad zvýraznenia (.zvyraznene, farba zo styl.css; tvar od wasgensteig-vsuvka.css 1.32: výška
  // 1,365 em, presah 0,1 em, mix-blend-mode: multiply) nemá obrázok, ktorý by sa dal natierať po riadkoch.
  // Počas kreslenia a mazania má preto prvok podklad priehľadný (a mix-blend-mode: normal, aby farebné
  // písmená neboli tmavšie) a podklad kreslia dočasné obdĺžniky na miestach riadkov prvku (getClientRects,
  // rámik aj s presahom, rovnaký ako podklad) s prechodom s mäkkou hranou. Sú v prvku .animacia-podklady
  // pod textom (z-index: -1, koreň animácie dostane dočasne isolation: isolate) a navzájom sa násobia,
  // takže písmená aj ostatné značky ostávajú nad nimi a nič nezakrývajú. Skryté: podklad priehľadný;
  // celé: prvky bez zásahu, obdĺžniky preč (presne ako v hotovom texte).
  // Jedna oprava môže mať viac prvkov (súvislý úsek jednej farby cez vsuvku, napr. sm|ú|tku); natiera sa
  // po riadkoch: v riadku j je hrana spoločná pre všetky jeho úseky, dĺžka riadku je od ľavého po pravý
  // okraj podkladu (aj s presahom).
  function zmerajZvyraznenie(els, zaklad, zakladY) {
    els = [].concat(els);
    var farba = getComputedStyle(els[0]).backgroundColor;
    if (!farba || farba === "transparent" || /rgba\([^)]*,\s*0\)$/.test(farba)) return null;
    var useky = [], riadky = [];
    els.forEach(function (el) {
      Array.prototype.forEach.call(el.getClientRects(), function (r) {
        if (r.width > 0) useky.push({ l: r.left - zaklad, t: r.top - zakladY, w: r.width, h: r.height });
      });
    });
    if (!useky.length) return null;
    useky.forEach(function (u) {   // riadky: úseky so spoločným zvislým stredom, v poradí čítania
      var s = u.t + u.h / 2, z = null;
      riadky.forEach(function (y) { if (Math.abs(y.s - s) < 0.4 * Math.max(y.v, u.h)) z = y; });
      if (!z) { z = { s: s, v: u.h, l: u.l, p: u.l + u.w }; riadky.push(z); }
      z.l = Math.min(z.l, u.l); z.p = Math.max(z.p, u.l + u.w);
      u.j = riadky.indexOf(z);
    });
    riadky.forEach(function (z) { z.w = z.p - z.l; });
    var ft = pismoTextu(els[0]), lave = Math.min.apply(null, useky.map(function (u) { return u.l; }));
    return {
      druh: "zvyraznenie", el: els[0], els: els, vlavo: lave, useky: useky, riadky: riadky, farba: farba,
      lave: lave, prave: Math.max.apply(null, useky.map(function (u) { return u.l + u.w; })),
      em: ft, hrana: T.hrana * ft, nasadene: false, stav: 2, vrstva: null
    };
  }
  // čas riadku j: 12 em/s, najmenej 0,25 s (em = písmo textu, aj vo vsuvke)
  function zvyrCas(a, j) { return Math.max(T.ciaraMin, a.riadky[j].w / a.em / T.ciara * 1000); }
  function zvyrNasad(a) {
    var b = aktualny, k = b.clanok;
    if (!b.izolovane) {
      b.izolovane = true;
      b.izolacia = k.style.getPropertyValue("isolation");
      k.style.setProperty("isolation", "isolate");
    }
    var v = document.createElement("span");
    v.className = "animacia-podklady";
    v.setAttribute("aria-hidden", "true");
    v.style.cssText = "position:absolute;left:0;top:0;width:0;height:0;z-index:-1;pointer-events:none;display:none";
    k.appendChild(v);
    // súradnice voči koreňu (merané pri pláne) → voči obsahujúcemu bloku vrstvy
    var kb = k.getBoundingClientRect(), vb = v.getBoundingClientRect();
    v.style.display = "block";
    vb = v.getBoundingClientRect();
    v.style.display = "none";
    a.obdlzniky = a.useky.map(function (u) {
      var d = document.createElement("span");
      d.style.cssText = "position:absolute;display:block;mix-blend-mode:multiply;left:" + cislo(u.l + kb.left - vb.left, 3) + ";top:" +
        cislo(u.t + kb.top - vb.top, 3) + ";width:" + cislo(u.w, 3) + ";height:" + cislo(u.h, 3);
      v.appendChild(d);
      return d;
    });
    a.vrstva = v;
  }
  // 0 skryté, 1 kreslí sa alebo maže (obdĺžniky s prechodom), 2 celé (bez zásahu)
  function zvyrStav(a, stav) {
    if (stav === a.stav) return;
    a.els.forEach(function (el) {
      var s = el.style;
      if (stav === 2) { s.removeProperty("background-color"); s.removeProperty("mix-blend-mode"); }
      else { s.setProperty("background-color", "transparent", "important"); s.setProperty("mix-blend-mode", "normal", "important"); }
      if (!s.length) el.removeAttribute("style");
    });
    if (a.vrstva) a.vrstva.style.display = stav === 1 ? "block" : "none";
    a.stav = stav;
  }
  // E[i]: hrana v úseku i (od jeho ľavého okraja); vľavo od E − hrana plná farba, od E priehľadné
  function zvyrNastav(a, E) {
    zvyrStav(a, 1);
    a.obdlzniky.forEach(function (d, i) {
      var e = E[i], w = a.useky[i].w;
      d.style.background = e <= 0 ? "none" : (e - a.hrana >= w ? a.farba :
        "linear-gradient(to right, " + a.farba + " " + cislo(e - a.hrana, 3) + ", transparent " + cislo(e, 3) + ")");
    });
  }
  // kreslenie riadku j (podiel p): riadky pred ním celé, za ním prázdne; hrana spoločná pre úseky riadku
  function zvyrKresli(a, j, p) {
    var z = a.riadky[j], X = z.l + p * (z.w + a.hrana);
    zvyrNastav(a, a.useky.map(function (u) { return u.j < j ? VELA : u.j > j ? 0 : X - u.l; }));
  }
  // X: zvislý okraj v súradniciach prvku (spätné zmazanie)
  function zvyrPo(a, X) {
    var Xc = X + a.vlavo;
    if (Xc <= a.lave) { zvyrStav(a, 0); return; }
    if (Xc - a.hrana >= a.prave) { zvyrStav(a, 2); return; }
    zvyrNastav(a, a.useky.map(function (u) { return Xc - u.l; }));
  }
  function zvyrKoniec(a) {
    zvyrStav(a, 2);
    if (a.vrstva && a.vrstva.parentNode) a.vrstva.parentNode.removeChild(a.vrstva);
    a.vrstva = null;
  }

  /* ---------- farba diakritiky (Grafika 1.31, CSS 1.33: doplnené znamienko) ---------- */

  // Oblasti znamienok písma Wasgensteig Diakritika 1.0 (zostavil nastroje/oblasti-znamienok.py z písma;
  // r a i Regular a Italic, R a I Medium a Medium Italic pre názov nad textom – Grafika 1.45, --medium):
  // pre každé zo 147 písmen s farebným znamienkom polrovina „uhol,c“ (n · (x, y) ≥ c, n pod uhlom v stupňoch,
  // v jednotkách písma, 1000 na em, y nahor od základnej línie) alebo kvadrant „qxs,ys“ (x ≥ xs a y ≥ ys),
  // v ktorej je celé znamienko a nič z písmena: hranica ide prázdnym miestom medzi nimi (ako OBRYSY v module).
  var OBLASTI = {
    r: "À90,730;Á90,729;Â90.5,727;Ä90,740;È90,714;É90,707;Ê90,714;Ë90,732;Ì90,714;Í90,707;Î90.4,713;Ï90,732;Ñ90,703;Ò90,720;Ó90,720;Ô90,720;Ö90,739;Ù90,714;Ú90,707;Û90,714;Ü90,732;Ý90,707;à90,518;á90,518;â90.3,517;ä90,547;è90,519;é90,519;ê90.3,518;ë90,549;ì90,518;í106,460;î90.5,517;ï90,548;ñ99.2,479;ò90,518;ó90,518;ô90,518;ö90,548;ù90,518;ú90,518;û90,518;ü90,547;ý90,511;ÿ90,541;Ć90,720;ć90.6,517;Č90,720;č94.2,499;Ď89.1,711;ď132.5,270;Ě90,707;ě90.6,516;Ĺ90,707;ĺ106,664;Ľ90,712;ľ97.3,711;Ń90,714;ń90,518;Ň90,707;ň90,518;Ő90,720;ő90,518;Ŕ89.2,711;ŕ87.8,525;Ř86.5,725;ř87.8,524;Ś90,720;ś90,518;Š90,720;š90,518;Ť90,707;ť96.7,621;Ů90,713;ů90,511;Ű90,714;ű90,518;Ÿ90,732;Ź90,714;ź90,511;Ż90,732;ż90,541;Ž90,707;ž90,511",
    i: "À41.7,756;Á90,719;Â90.5,717;Ä90,738;È90,712;É90,705;Ê90,712;Ë90,731;Ì74.3,762;Í90,705;Î90.5,710;Ï90,731;Ñ90,706;Ò77.3,800;Ó91.1,711;Ô90,719;Ö90,738;Ù90,712;Ú90,705;Û90,712;Ü90,724;Ý90,705;à86.2,539;á90,517;â90,517;ä90,545;è80.1,567;é96.7,480;ê90.3,516;ë90,545;ì67.7,558;í98.8,479;î90.6,510;ï90,539;ñ93.2,486;ò71.2,597;ó91.7,508;ô90,517;ö90,545;ù90,511;ú90,511;û90,511;ü90,539;ý90,511;ÿ90,539;Ć90,719;ć93.9,496;Č90,719;č90,517;Ď85.1,733;ď132.8,234;Ě90,705;ě90,517;Ĺ90,705;ĺ90,725;Ľ90,705;ľ90,734;Ń90,712;ń93.1,496;Ň90,705;ň93.1,497;Ő90,719;ő90,517;Ŕ90,705;ŕ94,495;Ř88,716;ř94,494;Ś90,719;ś91.2,512;Š90,719;š90,517;Ť90,705;ť90,627;Ů90,708;ů90,517;Ű90,712;ű90,511;Ÿ90,731;Ź90,712;ź90,511;Ż90,731;ż90,539;Ž90,705;ž90,511",
    R: "À90,730;Á90,729;Â90.5,727;Ä90,737;È90,714;É90,707;Ê90,714;Ë90,728;Ì90,714;Í90,707;Î90,714;Ï90,728;Ñ90,706;Ò90,720;Ó90,720;Ô90,720;Ö90,735;Ù90,714;Ú90,707;Û90,714;Ü90,728;Ý90,707;à90,518;á90,518;â90.3,517;ä90,544;è90,519;é90,519;ê90.3,518;ë90,545;ì90,518;í100.9,481;î90.5,517;ï90,544;ñ99.1,478;ò90,518;ó90,518;ô90,518;ö90,544;ù90,518;ú90,518;û90,518;ü90,544;ý90,511;ÿ90,537;Ć90,720;ć90,520;Č90,720;č93.8,501;Ď89.7,708;ď131.9,276;Ě90,707;ě90.7,515;Ĺ90,707;ĺ99.8,695;Ľ90,712;ľ99.9,698;Ń90,714;ń90,518;Ň90,707;ň90,518;Ő90,720;ő90,518;Ŕ89.1,712;ŕ87.8,525;Ř87,722;ř90,518;Ś90,720;ś90,518;Š90,720;š90,518;Ť90,707;ť92.4,637;Ů90,710;ů90,508;Ű90,714;ű90,518;Ÿ90,728;Ź90,714;ź90,511;Ż90,728;ż90,537;Ž90,707;ž90,511",
    I: "À46.4,779;Á90,719;Â90.5,717;Ä90,735;È90,712;É90,705;Ê90,712;Ë90,728;Ì87.8,722;Í90,705;Î90.5,710;Ï90,728;Ñ90,706;Ò78.5,794;Ó90.6,714;Ô90,719;Ö90,735;Ù90,712;Ú90,705;Û90,712;Ü90,721;Ý90,705;à86.7,537;á90,517;â90,517;ä90,542;è82.5,557;é95.8,485;ê90.3,516;ë90,542;ì77.2,549;í102.3,463;î90.6,510;ï90,536;ñ93.1,485;ò73.3,592;ó90.8,513;ô90,517;ö90,542;ù90,511;ú90,511;û90,511;ü90,536;ý90,511;ÿ90,536;Ć90,719;ć93.2,500;Č90,719;č90,517;Ď85.4,732;ď131.1,247;Ě90,705;ě90,517;Ĺ90,705;ĺ90,725;Ľ90,705;ľ90,734;Ń90,712;ń92.9,497;Ň90,705;ň93.1,496;Ő90,719;ő90,517;Ŕ90,705;ŕ93.7,496;Ř88.6,713;ř93.7,495;Ś90,719;ś90.9,513;Š90,719;š90,517;Ť90,705;ť90,627;Ů90,706;ů90,514;Ű90,712;ű90,511;Ÿ90,728;Ź90,712;ź90,511;Ż90,728;ż90,536;Ž90,705;ž90,511"
  }, oblasti = null;
  function oblastZnaku(znak, kurziva, medium) {
    if (!oblasti) {
      oblasti = {};
      Object.keys(OBLASTI).forEach(function (rez) {
        var t = oblasti[rez] = {};
        OBLASTI[rez].split(";").forEach(function (z) {
          var q = z.charAt(1) === "q", c = (q ? z.slice(2) : z.slice(1)).split(",").map(Number);
          t[z.charAt(0)] = q ? { xs: c[0], ys: c[1] } : { u: c[0] * Math.PI / 180, c: c[1] };
        });
      });
    }
    var rez = kurziva ? "i" : "r";
    return oblasti[medium ? rez.toUpperCase() : rez][znak] || null;
  }
  // farba písmena textového uzla: najbližší dopísaný text alebo vsuvka (aj text náhrady), inak čierna (−1)
  function farbaPismena(uzol) {
    var p = uzol.parentNode.closest(DOPISANE + ", ins.vsuvka");
    return !p ? -1 : p.matches("ins.vsuvka") ? farbaTriedy(p, "") : farbaTriedy(p, "farba-");
  }
  // dva úseky [diakritika: …] rovnakej farby v tom istom verši (alebo v tej istej vsuvke), medzi ktorými sú
  // len medzery (vsuvka medzi nimi nevadí), sú jeden úsek (pravidlo modulu Grafiky 1.31, usekyDiakritiky)
  function diakrPokracuje(pred, el) {
    var RIADOK = ".vers, p, h1, h2, h3, li";
    if (farbaTriedy(pred, "znacka-") !== farbaTriedy(el, "znacka-") || pred.closest("ins.vsuvka") !== el.closest("ins.vsuvka") ||
        pred.closest(RIADOK) !== el.closest(RIADOK) || pred.contains(el)) return false;
    var r = document.createRange();
    r.setStartAfter(pred);
    r.setEndBefore(el);
    var f = r.cloneContents();
    if (!el.closest("ins.vsuvka")) Array.prototype.forEach.call(f.querySelectorAll("ins.vsuvka"), function (v) { v.parentNode.removeChild(v); });
    return !/\S/.test(f.textContent.replace(/\u200b/g, ""));
  }
  // vlastnosti písma, ktoré kópia písmena (a meranie posunu pera) preberá z textu
  var KOPIA = ["font-family", "font-size", "font-style", "font-weight", "font-stretch", "font-feature-settings",
    "font-variation-settings", "font-variant-ligatures", "font-variant-caps", "font-variant-numeric",
    "font-variant-alternates", "font-variant-position", "font-variant-east-asian", "font-kerning",
    "font-optical-sizing", "font-synthesis", "font-size-adjust", "text-rendering", "-webkit-font-smoothing", "color"];
  // písmená so znamienkom inej farby, ako má písmeno (písmená vo farbe znamienka patria k textu svojej opravy
  // a prídu s ním); bez prečiarknutého textu a bez vsuvky v úseku (tam farba diakritiky neplatí)
  function zmerajDiakritiku(els, zaklad, zakladY) {
    els = [].concat(els);
    var dc = farbaTriedy(els[0], "znacka-"), ins = els[0].closest("ins.vsuvka"), pismena = [], riadky = [];
    // Polohy písmen: ľavý okraj úseku textového uzla v riadku (Range celého uzla) + posun pera v úseku (šírka
    // textu od začiatku úseku po písmeno vrátane vyrovnania dvojíc, mínus písmeno samé, v dočasnom prvku
    // s rovnakým písmom – ako modul) + roztiahnutie medzier pri zarovnaní do bloku (z rámikov začiatkov slov).
    // Rámik jedného znaku z Range sa použije, len keď sa s výpočtom zhoduje: WebKit ho zaokrúhľuje na celé body displeja.
    var miera = document.createElement("span");
    miera.setAttribute("aria-hidden", "true");
    miera.style.cssText = "position:absolute;left:0;top:0;visibility:hidden;white-space:pre;letter-spacing:normal;word-spacing:normal";
    miera.appendChild(document.createTextNode(""));
    document.body.appendChild(miera);
    function sirka(text) {
      miera.firstChild.nodeValue = text;
      return miera.getBoundingClientRect().width;
    }
    var r = document.createRange();
    function ramik(n, k) {
      r.setStart(n, k);
      r.setEnd(n, k + 1);
      return Array.prototype.filter.call(r.getClientRects(), function (x) { return x.width > 0; })[0] || null;
    }
    els.forEach(function (el) {
      var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        var rod = n.parentNode;
        if (rod.closest(CIARA) || rod.closest("ins.vsuvka") !== ins) continue;
        var lc = farbaPismena(n);
        if (lc === dc) continue;
        // rez ako skript Grafiky 1.33 (rezPrvku): kurzíva podľa font-style, hrúbka 450 – 549 je Medium (názov nad textom)
        var cs = getComputedStyle(rod), kurziva = cs.fontStyle !== "normal", vaha = parseInt(cs.fontWeight, 10);
        var medium = vaha >= 450 && vaha < 550;
        var t = n.nodeValue, potrebne = [];
        for (var k = 0; k < t.length; k++) if (oblastZnaku(t.charAt(k), kurziva, medium)) potrebne.push(k);
        if (!potrebne.length) continue;
        KOPIA.forEach(function (p) { var h = cs.getPropertyValue(p); if (h) miera.style.setProperty(p, h); });
        var zlucit = !/^pre/.test(cs.whiteSpace), blok = /^justify/.test(cs.textAlign);
        var pre = function (x) { return zlucit ? x.replace(/[ \t\n\r\f]+/g, " ") : x; };
        r.selectNodeContents(n);
        var useky = Array.prototype.filter.call(r.getClientRects(), function (x) { return x.width > 0; });
        // úsek každého znaku (podľa zvislého stredu jeho rámika) a začiatok úseku
        var usekZnaku = [], zaciatok = [];
        for (k = 0; k < t.length; k++) {
          var q = ramik(n, k), f = -1;
          if (q) useky.forEach(function (x, i) {
            var st = (q.top + q.bottom) / 2;
            if (f < 0 && st >= x.top && st <= x.bottom && q.right > x.left - 1 && q.left < x.right + 1) f = i;
          });
          usekZnaku.push({ q: q, f: f });
          if (f >= 0 && zaciatok[f] === undefined) zaciatok[f] = k;
        }
        var poPero = function (k, f) { return sirka(pre(t.slice(zaciatok[f], k + 1))) - sirka(t.charAt(k)); };
        // medzery, ktoré sa pri zarovnaní do bloku rozťahujú: aj nezlomiteľná (web ju dáva za jednopísmenové predložky)
        var medzier = function (k, f) { return (pre(t.slice(zaciatok[f], k)).match(/[ \u00a0]/g) || []).length; };
        // roztiahnutie jednej medzery v úseku (zarovnanie do bloku): z presnej šírky úseku (Range celého uzla)
        // a prirodzenej šírky jeho textu – s koncovou medzerou alebo bez nej, podľa toho, čo je bližšie odhadu
        // najmenšími štvorcami cez začiatky slov (rámiky znakov, vo WebKite zaokrúhlené)
        var roztiahnutie = useky.map(function (x, f) {
          if (!blok || zaciatok[f] === undefined) return 0;
          var koniec = t.length;
          for (var g = f + 1; g < useky.length; g++) if (zaciatok[g] !== undefined) { koniec = zaciatok[g]; break; }
          var text = pre(t.slice(zaciatok[f], koniec)), bez = text.replace(/ +$/, ""), m = (bez.match(/[ \u00a0]/g) || []).length;
          if (!m) return 0;
          var su = 0, ss = 0;
          for (var k = zaciatok[f] + 1; k < koniec; k++) {
            var u = usekZnaku[k];
            if (u.f !== f || !u.q || !/\s/.test(t.charAt(k - 1)) || /\s/.test(t.charAt(k))) continue;
            var n2 = medzier(k, f);
            if (!n2) continue;
            su += n2 * (u.q.left - x.left - poPero(k, f)); ss += n2 * n2;
          }
          var odhad = ss ? su / ss : 0, W = x.right - x.left, e1 = (W - sirka(text)) / m, e2 = (W - sirka(bez)) / m;
          var e = Math.abs(e1 - odhad) < Math.abs(e2 - odhad) ? e1 : e2;
          return Math.abs(e - odhad) < 0.5 ? e : odhad;
        });
        potrebne.forEach(function (k) {
          var u = usekZnaku[k], znak = t.charAt(k);
          if (!u.q) return;
          var x = u.f >= 0 ? useky[u.f] : null;
          var l = x ? x.left + poPero(k, u.f) + roztiahnutie[u.f] * medzier(k, u.f) : u.q.left;
          // Range znaku je presnejší (bez dvojitého zaokrúhlenia šírok na 1/64 px), ak nie je zaokrúhlený na body displeja
          if (Math.abs(u.q.left - l) < 0.04) l = u.q.left;
          pismena.push({ uzol: n, k: k, znak: znak, ob: oblastZnaku(znak, kurziva, medium), lc: lc, rod: rod, fs: parseFloat(cs.fontSize),
                         l: l - zaklad, p: l - zaklad + sirka(znak), t: (x ? x.top : u.q.top) - zakladY });
        });
      }
    });
    document.body.removeChild(miera);
    if (!pismena.length) return null;
    pismena.forEach(function (z) {   // riadky: písmená so spoločným zvislým stredom, v poradí čítania
      var s = z.t + z.fs * 0.65, y = null;
      riadky.forEach(function (x) { if (Math.abs(x.s - s) < 0.4 * Math.max(x.v, z.fs)) y = x; });
      if (!y) { y = { s: s, v: z.fs, l: z.l, p: z.p }; riadky.push(y); }
      y.l = Math.min(y.l, z.l); y.p = Math.max(y.p, z.p);
      z.j = riadky.indexOf(y);
    });
    riadky.forEach(function (y) { y.w = y.p - y.l; });
    var ft = pismoTextu(els[0]), lave = Math.min.apply(null, pismena.map(function (z) { return z.l; }));
    return {
      druh: "diakritika", el: els[0], els: els, vlavo: lave, pismena: pismena, riadky: riadky, dc: dc,
      lave: lave, prave: Math.max.apply(null, pismena.map(function (z) { return z.p; })),
      em: ft, hrana: T.hrana * ft, nasadene: false, stav: 2, vrstva: null
    };
  }
  // Znamienka pribúdajú vo vrstve nad textom: každé písmeno ako kópia (rovnaké písmo, rez, veľkosť a paleta,
  // na zmeranom mieste písmena), orezaná na oblasť znamienka (clip-path), takže z kópie je vidieť len
  // znamienko a písmeno sa nekreslí dvakrát. Pôvodný úsek má medzitým triedu diakritika-bez-znamienok
  // (CSS 1.33: znamienka priehľadné, písmená na mieste). Odkrýva maska s mäkkou hranou ako pri texte.
  // (Kópia s priehľadným písmenom nejde: Chromium násobí priehľadnosťou farby písma aj farebné vrstvy.)
  function diakrNasad(a) {
    var k = aktualny.clanok;
    var v = document.createElement("span");
    v.className = "animacia-znamienka";
    v.setAttribute("aria-hidden", "true");
    v.style.cssText = "position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;display:block";
    k.appendChild(v);
    var kb = k.getBoundingClientRect(), vb = v.getBoundingClientRect();
    a.pismena.forEach(function (z) {
      var c = document.createElement("span"), cs = getComputedStyle(z.rod), pad = z.fs * 0.6;
      c.style.cssText = "position:absolute;display:block;margin:0;border:0;white-space:pre;line-height:normal;letter-spacing:normal;padding:" +
        cislo(pad, 6) + ";left:" + cislo(z.l + kb.left - vb.left - pad, 6) + ";top:" + cislo(z.t + kb.top - vb.top - pad, 6);
      KOPIA.forEach(function (p) { var h = cs.getPropertyValue(p); if (h) c.style.setProperty(p, h); });
      c.style.setProperty("font-palette", PALETY[a.dc]);
      c.appendChild(document.createTextNode(z.znak));
      var sonda = document.createElement("span");   // základná línia kópie (prázdny inline-block stojí na nej)
      sonda.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
      c.appendChild(sonda);
      v.appendChild(c);
      z.kopia = c;
      z.sonda = sonda;
    });
    // doladenie polohy: písmeno kópie (rámik celého textu kópie z Range, rovnaké písmo) presne na zmeranú polohu
    // písmena; na 6 miest, lebo prehliadač zaokrúhľuje polohy na 1/64 px a iný zlomok by písmeno vykreslil inak
    var r = document.createRange();
    for (var kolo = 0; kolo < 2; kolo++) {   // druhé kolo: zvyšok po zaokrúhlení na 1/64 px
      var posun = a.pismena.map(function (z) {
        r.selectNodeContents(z.kopia.firstChild);
        var q = r.getBoundingClientRect();
        return [z.l + kb.left - q.left, z.t + kb.top - q.top];
      });
      a.pismena.forEach(function (z, i) {
        if (posun[i][0]) z.kopia.style.left = cislo(parseFloat(z.kopia.style.left) + posun[i][0], 6);
        if (posun[i][1]) z.kopia.style.top = cislo(parseFloat(z.kopia.style.top) + posun[i][1], 6);
      });
    }
    a.pismena.forEach(function (z) {
      var b = z.kopia.getBoundingClientRect();
      r.selectNodeContents(z.kopia.firstChild);
      z.ox = r.getBoundingClientRect().left - b.left;
      z.by = z.sonda.getBoundingClientRect().top - b.top;
      z.bl = b.left - kb.left;   // ľavý okraj kópie v súradniciach koreňa
      z.bw = b.width;
    });
    a.pismena.forEach(function (z) {
      z.kopia.removeChild(z.sonda);
      z.sonda = null;
      // oblasť znamienka: veľký štvorec okolo písmena (jednotky písma) orezaný polrovinou alebo kvadrantom
      var ob = z.ob, m = z.fs / 1000, body;
      if (ob.xs !== undefined) body = [[ob.xs, ob.ys], [3000, ob.ys], [3000, 3000], [ob.xs, 3000]];
      else {
        var nx = Math.cos(ob.u), ny = Math.sin(ob.u), stv = [[-2000, -2000], [3000, -2000], [3000, 3000], [-2000, 3000]];
        body = [];
        stv.forEach(function (p, i) {
          var q = stv[(i + 1) % 4], dp = nx * p[0] + ny * p[1] - ob.c, dq = nx * q[0] + ny * q[1] - ob.c;
          if (dp >= 0) body.push(p);
          if ((dp >= 0) !== (dq >= 0)) { var s = dp / (dp - dq); body.push([p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s]); }
        });
      }
      var cp = "polygon(" + body.map(function (p) { return cislo(z.ox + p[0] * m, 3) + " " + cislo(z.by - p[1] * m, 3); }).join(", ") + ")";
      z.kopia.style.setProperty("-webkit-clip-path", cp);
      z.kopia.style.setProperty("clip-path", cp);
    });
    v.style.display = "none";
    a.vrstva = v;
  }
  // 0 bez znamienok, 1 znamienka pribúdajú alebo ubúdajú (kópie s maskou), 2 celé (bez zásahu)
  function diakrStav(a, stav) {
    if (stav === a.stav) return;
    a.els.forEach(function (el) { el.classList.toggle("diakritika-bez-znamienok", stav !== 2); });
    if (a.vrstva) a.vrstva.style.display = stav === 1 ? "block" : "none";
    a.stav = stav;
  }
  // E[i]: hrana v kópii písmena i (od jej ľavého okraja); vľavo od E − hrana celé, od E nič
  function diakrNastav(a, E) {
    diakrStav(a, 1);
    a.pismena.forEach(function (z, i) {
      var e = E[i], s = z.kopia.style, m;
      s.visibility = e <= 0 ? "hidden" : "";
      m = e <= 0 || e - a.hrana >= z.bw ? "none" :
        "linear-gradient(to right, #000 " + cislo(e - a.hrana, 3) + ", transparent " + cislo(e, 3) + ")";
      s.setProperty("-webkit-mask-image", m);
      s.setProperty("mask-image", m);
    });
  }
  // riadok j (podiel p): riadky pred ním celé, za ním prázdne
  function diakrKresli(a, j, p) {
    var R = a.riadky[j], X = R.l + p * (R.w + a.hrana);
    diakrNastav(a, a.pismena.map(function (z) { return z.j < j ? VELA : z.j > j ? 0 : X - z.bl; }));
  }
  // X: zvislý okraj v súradniciach prvku (spätné zmazanie)
  function diakrPo(a, X) {
    var Xc = X + a.vlavo;
    if (Xc <= a.lave) { diakrStav(a, 0); return; }
    if (Xc - a.hrana >= a.prave) { diakrStav(a, 2); return; }
    diakrNastav(a, a.pismena.map(function (z) { return Xc - z.bl; }));
  }
  function diakrKoniec(a) {
    diakrStav(a, 2);
    if (a.vrstva && a.vrstva.parentNode) a.vrstva.parentNode.removeChild(a.vrstva);
    a.vrstva = null;
    a.pismena.forEach(function (z) { z.kopia = null; });
  }

  function nasadZnacku(a) {
    if (a.nasadene) return;
    a.stav = 2;
    if (a.druh === "obluciky") a.posledny = null;
    if (a.druh === "zvyraznenie") zvyrNasad(a);
    if (a.druh === "diakritika") diakrNasad(a);
    a.nasadene = true;
    aktualny.upravene.push(a);
  }
  function zmazZnacku(a) {
    if (a.druh === "znamienko") znamStav(a, 2);
    else if (a.druh === "oddelenie") oddStav(a, 2);
    else if (a.druh === "spolu") spoluStav(a, 2);
    else if (a.druh === "podciarknutie") podcStav(a, 2);
    else if (a.druh === "kruzok") kruzokStav(a, 2);
    else if (a.druh === "obluciky") oblKoniec(a);
    else if (a.druh === "zvyraznenie") zvyrKoniec(a);
    else if (a.druh === "diakritika") diakrKoniec(a);
    a.nasadene = false;
  }
  var ZNACKA = { podciarknutie: podcPo, kruzok: kruzokPo, obluciky: oblPo, znamienko: znamPo, zvyraznenie: zvyrPo, diakritika: diakrPo, oddelenie: oddPo, spolu: spoluPo };
  function zmerajZnacku(el, zaklad, zakladY) {
    var typ = typZnacky(el);
    return typ === "znamienko" ? zmerajZnamienko(el, zaklad) :
           typ === "oddelenie" ? zmerajOddelenie(el, zaklad) :
           typ === "spolu" ? zmerajSpolu(el, zaklad) :
           typ === "podciarknutie" ? zmerajPodciarknutie(el, zaklad, zakladY) :
           typ === "kruzok" ? zmerajKruzok(el, zaklad) :
           typ === "zvyraznenie" ? zmerajZvyraznenie(el, zaklad, zakladY) :
           typ === "diakritika" ? zmerajDiakritiku(el, zaklad, zakladY) : zmerajObluciky(el, zaklad);
  }
  function skryZnacku(a) {
    if (a.druh === "znamienko") znamStav(a, 0);
    else if (a.druh === "oddelenie") oddStav(a, 0);
    else if (a.druh === "spolu") spoluStav(a, 0);
    else if (a.druh === "podciarknutie") podcStav(a, 0);
    else if (a.druh === "kruzok") kruzokStav(a, 0);
    else if (a.druh === "zvyraznenie") zvyrStav(a, 0);
    else if (a.druh === "diakritika") diakrStav(a, 0);
    else oblStav(a, 0);
  }

  function nasad(a) {
    if (ZNACKA[a.druh]) nasadZnacku(a);
    else if (a.druh === "ciara") nasadCiaru(a); else if (a.druh === "dopisany") nasadDopisany(a); else nasadVsuvku(a);
  }
  function okrajPo(a, X) {
    if (ZNACKA[a.druh]) ZNACKA[a.druh](a, X);
    else if (a.druh === "ciara") ciaraPo(a, X); else if (a.druh === "dopisany") dopisanyPo(a, X); else vsuvkaPo(a, X, X);
  }
  function lavyKraj(a) {
    if (a.druh === "dopisany" || ZNACKA[a.druh]) return a.lave;
    return a.vlavo + (a.druh === "ciara" ? a.x0 : a.lavy);
  }
  // pravý kraj, za ktorým je oprava celá (rovnaké hodnoty ako podmienka stavu 2 v ...Po), aby boli
  // na začiatku zmazania všetky opravy bez zásahu
  function pravyKraj(a) {
    if (ZNACKA[a.druh]) return a.prave;
    if (a.druh === "dopisany") return a.prave + 0.15 * a.em;
    return a.vlavo + (a.druh === "ciara" ? a.x0 + a.w : Math.max(a.pravy, a.striska ? a.sp : -Infinity));
  }

  /* ---------- časová os ---------- */

  // kroky: { t, d, f(p), popis }; d = 0: jednorazový krok
  function plan(clanok, sHotovym) {
    var zoznam = opravy(clanok);
    if (!zoznam.length) return null;
    // „nadpis ako posledný“ (data-nadpis-posledny na prvku textu): opravy v nadpise (tiež po farbách) sa
    // prehrajú až po všetkých opravách textu, s pauzou T.medziFarbami. Začiatok, spätné zmazanie, tempo,
    // dĺžka pôvodného textu aj záver sú rovnaké.
    var nadpisPosledny = clanok.hasAttribute("data-nadpis-posledny");
    // „zvýraznenie spolu s textom“ (data-zvyraznenie-spolu, Grafika 1.30); bez neho zvýraznenia po všetkých opravách textu
    var spolu = clanok.hasAttribute("data-zvyraznenie-spolu");
    var zaklad = clanok.getBoundingClientRect().left, zakladY = clanok.getBoundingClientRect().top;
    var vrchne = [], vnutorne = [];   // čiary mimo vsuviek (zmazanie) a čiary vo vsuvkách (druhý prepis)
    var znackyVsuviek = [];           // podčiarknutie, krúžok a oblúčiky vo vsuvkách (zmažú sa s vsuvkou)
    zoznam.forEach(function (o) {
      o.ciaryA = o.ciary.map(function (c) { return zmerajCiaru(c, zaklad, zakladY); }).filter(Boolean);
      o.insA = o.ins ? zmerajVsuvku(o.ins, zaklad, zakladY) : null;
      o.riadkyA = (o.riadky || []).map(function (e) { return zmerajDopisany(e, zaklad); }).filter(Boolean);
      o.znackaA = o.typ === "zvyraznenie" ? zmerajZvyraznenie(o.els, zaklad, zakladY) :
                  o.typ === "diakritika" ? zmerajDiakritiku(o.els, zaklad, zakladY) :
                  ZNACKA[o.typ] ? zmerajZnacku(o.el, zaklad, zakladY) : null;
      if (o.znackaA) vrchne.push(o.znackaA);
      vrchne = vrchne.concat(o.ciaryA, o.riadkyA);
      if (o.insA) {
        vrchne.push(o.insA);
        o.insA.casti.forEach(function (c) {
          c.ciaryA = c.ciary.map(function (e) { return zmerajCiaru(e, zaklad, zakladY); }).filter(Boolean);
          vnutorne = vnutorne.concat(c.ciaryA);
        });
        znackyVsuviek = znackyVsuviek.concat(o.insA.znacky);
      }
    });
    if (!vrchne.length) return null;
    zoznam = zoznam.filter(function (o) { return !ZNACKA[o.typ] || o.znackaA; });   // značka bez kresby nie je oprava
    var jednotky = jednotkyOprav(zoznam, nadpisPosledny, spolu);

    var kroky = [], t = sHotovym ? T.hotovy : 0;
    function krok(d, f, popis, okraj, prvok) {
      kroky.push({ t: t, d: d, f: f, popis: popis, okraj: okraj, prvok: prvok }); t += d;
    }

    // (2) spätné zmazanie jedným okrajom sprava doľava
    var hrana = Math.max.apply(null, vrchne.map(function (a) { return a.hrana; }));
    var zac = Math.max.apply(null, vrchne.map(pravyKraj)) + hrana;
    var kon = Math.min.apply(null, vrchne.map(lavyKraj));
    krok(0, function () { vrchne.forEach(nasad); }, "začiatok zmazania");
    krok(T.zmazanie, function (p) {
      var X = zac + (kon - zac) * p;
      vrchne.forEach(function (a) { okrajPo(a, X - a.vlavo); });
    }, "spätné zmazanie", function (p) { return zac + (kon - zac) * p; }, clanok);
    krok(0, function () {
      vrchne.forEach(function (a) { okrajPo(a, -VELA); });
      vnutorne.forEach(function (a) { nasadCiaru(a); ciaraPo(a, -VELA); });
      znackyVsuviek.forEach(function (a) { nasadZnacku(a); skryZnacku(a); });
    }, "pôvodný text");
    t += jednotky.length > T.vela ? T.povodnyVela : T.povodny;

    function kresliCiaru(a, popis) {
      var d = Math.max(T.ciaraMin, a.w / a.em / T.ciara * 1000);
      if (a.obraz) {
        krok(d, function (p) { obrazKresli(a, p); }, popis, function (p) { return obrazOkraj(a, p); }, a.el);
        return;
      }
      krok(d, function (p) { ciaraPo(a, a.x0 + (a.w + a.hrana) * p); }, popis,
        function (p) { return a.vlavo + a.x0 + (a.w + a.hrana) * p; }, a.el);
    }

    // zvýraznenie od riadku j0 (riadky pred ním už nakreslené, napr. spolu s textom): riadky po 0,15 s
    function kresliZvyraznenie(a, nazov, j0) {
      for (var j = j0; j < a.riadky.length; j++) (function (j) {
        if (j) t += T.krok;
        var z = a.riadky[j];
        krok(zvyrCas(a, j), function (p) { zvyrKresli(a, j, p); }, "zvýraznenie: " + nazov + (a.riadky.length > 1 ? " (" + (j + 1) + ")" : ""),
          function (p) { return z.l + (z.w + a.hrana) * p; }, a.el);
      })(j);
      krok(0, function () { zvyrStav(a, 2); }, "zvýraznenie celé");
    }
    // písanie textu (dopísaný text, text vsuvky alebo náhrady) a s ním zvýraznenia, ktoré naň patria
    // (voľba „spolu“): prvý riadok podkladu začne s textom a trvá ako text, najmenej svoj čas; ďalšie
    // riadky podkladu po 0,15 s; ďalší ťah až potom
    function kresliText(d, f, popis, okraj, prvok, zvyr) {
      if (!zvyr || !zvyr.length) { krok(d, f, popis, okraj, prvok); return; }
      var D = d;
      zvyr.forEach(function (z) { D = Math.max(D, zvyrCas(z.a, 0)); });
      krok(D, function (p) { f(p); zvyr.forEach(function (z) { zvyrKresli(z.a, 0, p); }); },
        popis + " + zvýraznenie spolu s textom: " + zvyr.map(function (z) { return z.nazov; }).join(", "), okraj, prvok);
      zvyr.forEach(function (z) { kresliZvyraznenie(z.a, z.nazov, 1); });
    }

    // podčiarknutie zľava doprava (12 em/s), krúžok dokola od ľavého okraja cez vrch (8 em/s po dráhe),
    // oblúčiky každý zvlášť zľava doprava (6 em/s po dráhe) s pauzou 0,05 s, spolu jedna oprava;
    // prečiarknuté znamienko ako čiara (12 em/s, najmenej 0,25 s), pri lomke zhora nadol;
    // znak „píše sa oddelene“ zhora nadol (12 em/s, najmenej 0,25 s); znak „píše sa spolu“ ako oblúčik (6 em/s po dráhe)
    function kresliZnacku(a, nazov) {
      var d;
      if (a.druh === "znamienko") {
        d = Math.max(T.ciaraMin, a.dlzka / a.em / T.ciara * 1000);
        krok(d, function (p) { znamKresli(a, p); }, "prečiarknuté znamienko: " + nazov, null, a.el);
      } else if (a.druh === "oddelenie") {
        // znak „píše sa oddelene“: zhora nadol, 12 em/s, najmenej 0,25 s (Grafika 1.36)
        d = Math.max(T.ciaraMin, a.dlzka / a.em / T.ciara * 1000);
        krok(d, function (p) { oddKresli(a, p); }, "oddelené: " + a.popis, null, a.el);
      } else if (a.druh === "spolu") {
        // znak „píše sa spolu“: oblúčik zľava doprava, 6 em/s po dráhe, najmenej 0,25 s (Grafika 1.37)
        d = Math.max(T.oblucikMin, a.dlzka / a.em / T.oblucik * 1000);
        krok(d, function (p) { spoluKresli(a, p); }, "spolu: " + a.popis, function (p) { return a.vlavo + (a.w + a.hrana) * p; }, a.el);
      } else if (a.druh === "podciarknutie") {
        d = Math.max(T.ciaraMin, a.w / a.em / T.ciara * 1000);
        krok(d, function (p) { podcKresli(a, p); }, "podčiarknutie: " + nazov, function (p) { return obrazOkraj(a, p); }, a.el);
      } else if (a.druh === "kruzok") {
        d = Math.max(T.kruzokMin, a.obvod / a.em / T.kruzok * 1000);
        krok(d, function (p) { kruzokKresli(a, p); }, "krúžok: " + nazov, null, a.el);
      } else if (a.druh === "zvyraznenie") {
        // zvýraznenie: podklad zľava doprava ako zvýrazňovačom (12 em/s, najmenej 0,25 s), riadok po riadku po 0,15 s
        kresliZvyraznenie(a, nazov, 0);
      } else if (a.druh === "diakritika") {
        // farba diakritiky: znamienka riadku zľava doprava tempom textu (6 em/s, najmenej 0,35 s) od ľavého
        // okraja prvého po pravý okraj posledného písmena so znamienkom; riadky po 0,15 s
        a.riadky.forEach(function (R, j) {
          if (j) t += T.krok;
          krok(Math.max(T.textMin, R.w / a.em / T.text * 1000), function (p) { diakrKresli(a, j, p); },
            "znamienka: " + nazov + (a.riadky.length > 1 ? " (" + (j + 1) + ")" : ""),
            function (p) { return R.l + (R.w + a.hrana) * p; }, a.el);
        });
        krok(0, function () { diakrStav(a, 2); }, "znamienka celé");
      } else {
        a.oblucky.forEach(function (o, j) {
          if (j) t += T.medziOblucikmi;
          d = Math.max(T.oblucikMin, o.dlzka / (o.em || a.em) / T.oblucik * 1000);
          krok(d, function (p) { oblKresli(a, j, p); }, "oblúčik " + (j + 1) + "/" + a.oblucky.length + ": " + nazov, null, a.el);
        });
        krok(0, function () { oblStav(a, 2); }, "oblúčiky celé");
      }
    }

    // (4) opravy po farbách: rumelka, medenka, lazurit; predvolene potom zvýraznenia po farbách podkladu
    // (pri „nadpis ako posledný“ najprv text, potom nadpis), medzi krokmi T.medziFarbami, inak
    // T.medziOpravami; v kroku v poradí čítania
    jednotky.forEach(function (u, k) {
      if (k) t += kluc(u) !== kluc(jednotky[k - 1]) ? T.medziFarbami : T.medziOpravami;
      u.kresli();
    });

    // jednotky opráv: { nadpis, faza (1 = zvýraznenia po texte), blok (farba 0–2), poradie, kresli }
    // zoradené po krokoch (Grafika 1.30: nadpis pri „nadpis ako posledný“, fáza, farba)
    function kluc(u) { return (u.nadpis ? 100 : 0) + u.faza * 10 + u.blok; }
    function jednotkyOprav(zoznam, nadpisPosledny, spolu) {
      var out = [], vsuvky = [];
      function pridaj(o, blok, poradie, kresli, faza) {
        out.push({ nadpis: nadpisPosledny && !!o.el.closest("h1"), faza: faza ? 1 : 0, blok: blok, poradie: poradie, kresli: kresli });
      }
      // text pod zvýraznením, ktorý je opravou: časť textu vsuvky alebo náhrady, alebo riadok dopísaného
      // textu; { f: jeho farba (najneskoršia), ciel: miesto, kde sa píše (zvyr: zoznam podkladov spolu s ním) }
      function textPodZvyraznenim(o) {
        var el = o.els[0], ins = el.closest("ins.vsuvka");
        if (ins) {
          var v = vsuvky.filter(function (x) { return x.ins === ins; })[0], c = v ? castPre(v.casti, el) : null;
          return c ? { f: c.blok, ciel: c } : null;
        }
        var naj = null;
        zoznam.forEach(function (o2) {
          if (o2.typ !== "dopisany") return;
          o2.riadkyA.forEach(function (r) {
            var styk = o.els.some(function (e) { return e.contains(r.el) || r.el.contains(e); });
            if (!styk) return;
            var f = farbaTriedy(r.el, "farba-");
            if (!naj || f > naj.f) naj = { f: f, ciel: r };
          });
        });
        return naj;
      }
      // časť textu vsuvky, v ktorej leží prvok
      function castPre(casti, el) {
        for (var i = 0; i < casti.length; i++)
          if (casti[i].uzly.some(function (n) { return n === el || n.contains(el); })) return casti[i];
        return null;
      }
      // farba časti textu vsuvky: dopísaný text v nej (všetko jej písmo v .farba-… jednej farby), inak farba vsuvky
      function farbaCasti(c, ins, C0) {
        var f = null, ok = true;
        c.uzly.forEach(function (n) {
          var w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), x = n.nodeType === 3 ? n : w.nextNode();
          for (; x; x = n.nodeType === 3 ? null : w.nextNode()) {
            if (!/\S/.test(x.nodeValue)) continue;
            var d = x.parentNode && x.parentNode.closest ? x.parentNode.closest(DOPISANE) : null;
            var g = d && ins.contains(d) ? farbaTriedy(d, "farba-") : C0;
            if (f === null) f = g; else if (f !== g) ok = false;
          }
        });
        return ok && f !== null ? f : C0;
      }
      zoznam.forEach(function (o, i) {
        var nazov = (o.els || [o.el]).map(function (e) { return e.textContent; }).join("").replace(/\s+/g, " ").trim();
        if (o.typ === "zvyraznenie") {
          // zvýraznenie (Grafika 1.30): krok = farba podkladu (sivé: farba textu opravy pod ním); predvolene
          // až po všetkých opravách textu (fáza 1). S voľbou „spolu“ krok = neskoršia z farby podkladu
          // a textu; na texte opravy toho kroku sa natiera súčasne s ním, inak samostatná oprava.
          var a = o.znackaA, bg = o.el.matches(RUBRIKA) ? farbaTriedy(o.el, "znacka-") : -1;
          var pod = textPodZvyraznenim(o), f = pod ? pod.f : -1;
          var kr = spolu || bg < 0 ? Math.max(bg, f) : bg;
          if (kr < 0) return;   // sivé na čiernom texte patrí k textu (opravy() ho sem nedá)
          if (spolu && pod && f === kr) { pod.ciel.zvyr.push({ a: a, nazov: nazov }); return; }
          pridaj(o, kr, i, function () { kresliZvyraznenie(a, nazov, 0); }, !spolu);
          return;
        }
        if (o.typ === "diakritika") {
          // farba diakritiky: farba znamienka, no na písmenách neskoršej farby až s nimi, hneď po ich oprave
          // (dopísaný text alebo vsuvka v úseku sú v dokumente až za ním)
          var bd = o.znackaA.dc, po = i;
          o.znackaA.pismena.forEach(function (z) { bd = Math.max(bd, z.lc); });
          zoznam.forEach(function (o2, i2) {
            if (i2 > i && (o2.riadky || [o2.el]).some(function (e) { return o.els.some(function (x) { return x.contains(e); }); }))
              po = Math.max(po, i2 + 0.5);
          });
          pridaj(o, bd, po, function () { kresliZnacku(o.znackaA, nazov); });
          return;
        }
        if (o.znackaA) {
          // značka: svoja farba, no nie skôr ako text, na ktorom leží
          var blok = farbaTriedy(o.el, "znacka-"), ins = o.el.closest("ins.vsuvka"), dop = o.el.closest(DOPISANE);
          if (ins) {
            var v = vsuvky.filter(function (x) { return x.ins === ins; })[0], c = v ? castPre(v.casti, o.el) : null;
            blok = Math.max(blok, c ? c.blok : farbaTriedy(ins, ""));
          } else if (dop) blok = Math.max(blok, farbaTriedy(dop, "farba-"));
          // dopísaný text v značke (napr. zvýraznené slovo celé v [zelená: …])
          Array.prototype.forEach.call(o.el.querySelectorAll(DOPISANE), function (e) { blok = Math.max(blok, farbaTriedy(e, "farba-")); });
          pridaj(o, blok, i, function () { kresliZnacku(o.znackaA, nazov); });
          return;
        }
        if (o.typ === "dopisany") {
          pridaj(o, farbaTriedy(o.el, "farba-"), i, function () {
            o.riadkyA.forEach(function (r, j) {
              if (j) t += T.krok;
              var d = Math.max(T.textMin, (r.wt === null ? r.w : r.wt) / r.em / T.text * 1000);
              kresliText(d, function (p) { dopisanyPo(r, p < 1 ? (r.w + r.hrana) * p : VELA); }, "dopísaný text: " + r.el.textContent.trim(),
                function (p) { return r.vlavo + (r.w + r.hrana) * p; }, r.el, r.zvyr);
            });
          });
          return;
        }
        function ciaryOpravy() {
          o.ciaryA.forEach(function (a, j) {
            if (j) t += T.krok;
            kresliCiaru(a, (o.typ === "nahrada" ? "čiara náhrady: " : "výmaz: ") + a.el.textContent.trim());
          });
        }
        if (!o.insA) {   // výmaz (aj náhrada bez zmeraného textu)
          pridaj(o, o.ins ? farbaTriedy(o.ins, "") : farbaTriedy(o.el, "znacka-"), i, ciaryOpravy);
          return;
        }
        // vsuvka a náhrada: farba prepisu (stríšky); časti textu inej farby (druhý prepis) idú vo svojej farbe
        var a = o.insA, C0 = farbaTriedy(o.ins, ""), pred = C0;
        a.casti.forEach(function (c) {
          c.blok = Math.max(pred, farbaCasti(c, o.ins, C0));   // maska ide zľava doprava: farba neklesá
          pred = c.blok;
          c.ciaryA.forEach(function (e) { e.blok = Math.max(c.blok, farbaTriedy(e.el, "znacka-")); });
        });
        vsuvky.push({ ins: o.ins, casti: a.casti });
        var znacky = a.znacky.map(function (z) {
          var c = castPre(a.casti, z.el);
          return { a: z, blok: Math.max(c ? c.blok : C0, farbaTriedy(z.el, "znacka-")) };
        });
        var bloky = [C0];
        a.casti.forEach(function (c) {
          if (bloky.indexOf(c.blok) < 0) bloky.push(c.blok);
          c.ciaryA.forEach(function (e) { if (bloky.indexOf(e.blok) < 0) bloky.push(e.blok); });
        });
        bloky.sort();
        var stav = { napisane: 0, Xs: -VELA };   // pri zostavovaní časovej osi (jednotky idú po farbách)
        function pisBlok(B, nieco) {
          // čiary farby B v už napísaných častiach (druhý prepis neskoršej farby), potom časti farby B
          a.casti.forEach(function (c, k) {
            if (k >= stav.napisane) return;
            c.ciaryA.forEach(function (e) {
              if (e.blok !== B) return;
              if (nieco) t += T.krok;
              kresliCiaru(e, "druhý prepis, čiara: " + e.el.textContent.trim());
              nieco = true;
            });
          });
          while (stav.napisane < a.casti.length && a.casti[stav.napisane].blok === B) {
            var k = stav.napisane, c = a.casti[k], dalsia = a.casti[k + 1];
            if (nieco) t += T.krok;
            var ht = dalsia ? Math.max(0, Math.min(a.hrana, dalsia.r.l - c.r.p)) : a.hrana;
            var x0 = c.r.l, x1 = c.r.p + ht, Xs = stav.Xs;
            var d = Math.max(T.textMin, (c.r.p - c.r.l) / a.em / T.text * 1000);
            kresliText(d, function (p) { vsuvkaPo(a, x0 + (x1 - x0) * p, Xs, ht); }, "text: " + nazov + (a.casti.length > 1 ? " (" + (k + 1) + ")" : ""),
              function (p) { return a.vlavo + x0 + (x1 - x0) * p; }, a.el, c.zvyr);
            nieco = true;
            stav.napisane++;
            // druhý prepis rovnakej farby (čiara cez práve napísanú časť): ďalšia oprava, po 0,45 s
            var tie = c.ciaryA.filter(function (e) { return e.blok === B; });
            if (tie.length) {
              t += T.medziOpravami;
              tie.forEach(function (e, j) { if (j) t += T.krok; kresliCiaru(e, "druhý prepis, čiara: " + e.el.textContent.trim()); });
            }
          }
          if (stav.napisane === a.casti.length && !stav.cela) {
            stav.cela = true;
            krok(0, function () { vsuvkaPo(a, VELA, VELA); }, "vsuvka celá");   // hotová vsuvka bez zásahu
          }
        }
        bloky.forEach(function (B, n) {
          pridaj(o, B, i + n * 0.01, function () {
            var nieco = false;
            if (B === C0) {
              ciaryOpravy();
              nieco = o.ciaryA.length > 0;
              if (a.striska) {
                if (nieco) t += T.krok;
                krok(T.striska, function (p) { vsuvkaPo(a, -VELA, a.sl + (a.sp - a.sl + a.hrana) * p); }, "stríška: " + nazov,
                  function (p) { return a.vlavo + a.sl + (a.sp - a.sl + a.hrana) * p; }, a.el);
                stav.Xs = VELA;
                nieco = true;
              }
            }
            pisBlok(B, nieco);
            // značky vo vsuvke rovnakej alebo skoršej farby: samostatným ťahom po 0,15 s, tá istá oprava
            if (B === C0) znacky.forEach(function (z) {
              if (z.blok !== C0) return;
              t += T.krok;
              kresliZnacku(z.a, "vo vsuvke „" + z.a.el.textContent.replace(/\s+/g, " ").trim() + "“");
            });
          });
        });
        // značky vo vsuvke neskoršej farby: samostatné opravy vo svojej farbe (po texte, na ktorom ležia)
        znacky.forEach(function (z, j) {
          if (z.blok === C0) return;
          pridaj(o, z.blok, i + 0.5 + j * 0.001, function () {
            kresliZnacku(z.a, "vo vsuvke „" + z.a.el.textContent.replace(/\s+/g, " ").trim() + "“");
          });
        });
      });
      out.sort(function (x, y) {
        return kluc(x) - kluc(y) || (x.poradie - y.poradie);
      });
      return out;
    }

    krok(0, function () { obnov(aktualny); }, "hotový text");
    return { kroky: kroky, dlzka: t, opravy: zoznam.length,
             obluciky: vrchne.concat(znackyVsuviek).filter(function (a) { return a.druh === "obluciky"; }) };
  }

  /* ---------- prehrávanie ---------- */

  function obnov(b) {
    b.upravene.forEach(function (a) {
      if (ZNACKA[a.druh]) zmazZnacku(a);
      else if (a.druh === "ciara") zmazCiaru(a); else if (a.druh === "dopisany") zmazDopisany(a); else zmazVsuvku(a);
    });
    b.upravene = [];
    if (b.izolovane) {   // zvýraznenie: dočasná izolácia koreňa
      var s = b.clanok.style;
      if (b.izolacia) s.setProperty("isolation", b.izolacia); else s.removeProperty("isolation");
      if (!s.length) b.clanok.removeAttribute("style");
      b.izolovane = false;
    }
  }

  // zastaví beh a ukáže jeho hotový text
  function zastav(b) {
    b.zastaveny = true;
    obnov(b);
    var i = behy.indexOf(b);
    if (i >= 0) behy.splice(i, 1);
  }

  // zastaví všetky behy na stránke a ukáže hotový text. Oblúčiky sa pri tlači tlačia vždy celé
  // (wasgensteig-vsuvka.css 1.25 a .js 1.16: --obluciky-cele), bez stavu animácie.
  function ukazVsetko() {
    behy.slice().forEach(zastav);
  }

  function prehraj(clanok, sHotovym) {
    behy.filter(function (b) { return b.clanok === clanok; }).forEach(zastav);
    var p = plan(clanok, sHotovym);
    if (!p) return null;
    var beh = { clanok: clanok, zastaveny: false, upravene: [] };
    behy.push(beh);
    // štart, keď sú obrázky oblúčikov pripravené (najviac T.cakanie); dovtedy ostáva hotový text
    var start = false;
    function spusti() { if (!start && !beh.zastaveny) { start = true; requestAnimationFrame(snimka); } }
    var t0 = null, i = 0;
    function snimka(teraz) {
      if (beh.zastaveny) return;
      if (t0 === null) t0 = teraz;
      var t = teraz - t0;
      aktualny = beh;
      for (;;) {
        var k = p.kroky[i];
        if (!k || t < k.t) break;
        var q = k.d ? Math.min(1, (t - k.t) / k.d) : 1;
        k.f(k.d ? priebeh(q) : 1);
        if (q < 1) break;
        i++;
      }
      aktualny = null;
      if (i < p.kroky.length) requestAnimationFrame(snimka);
      else zastav(beh);       // hotový text (posledný krok už všetko vrátil)
    }
    if (!p.obluciky.length) spusti();
    else {
      pripravObluciky(p).then(spusti, spusti);
      setTimeout(spusti, T.cakanie);
    }
    return p;
  }

  // raz, keď je text aspoň z polovice na obrazovke (dlhý text: keď zaberá aspoň pol obrazovky)
  function sleduj(clanok) {
    if (!("IntersectionObserver" in window)) return;
    if (clanok.wasgSleduje) clanok.wasgSleduje.disconnect();   // pri návrate: nesledovať dvakrát
    var io = clanok.wasgSleduje = new IntersectionObserver(function (zaznamy) {
      zaznamy.forEach(function (z) {
        var vyska = z.rootBounds ? z.rootBounds.height : window.innerHeight;
        if (z.isIntersecting && (z.intersectionRatio >= 0.5 || z.intersectionRect.height >= 0.5 * vyska)) {
          io.disconnect();
          clanok.wasgSleduje = null;
          prehraj(clanok, true);
        }
      });
    }, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] });
    io.observe(clanok);
  }

  // stránka otvorená z inej stránky toho istého webu (listovanie, menu, obsah)? Odkazujúcu stránku prehliadač
  // posiela v rámci webu celú (web nemá Referrer-Policy, predvolená strict-origin-when-cross-origin); nič sa neukladá.
  function zWebu() {
    try { return !!document.referrer && new URL(document.referrer).origin === location.origin; }
    catch (e) { return false; }
  }

  // Tlačidlo „prehrať znova“ stojí na pravom okraji stĺpca na strede 1. riadku názvu (styl.css: 0,625 em od vrchu
  // názvu, Grafika 9. 12. 2026). Vsuvka nad názvom (Poučenie, Jestvoje …) riadok zvýši a písmená názvu klesnú
  // o 3–4 px; tlačidlo sa preto zarovná na stred prvého písmena názvu mimo vsuvky. Pri skrytom názve ostane CSS.
  function zarovnajTlacidlo(clanok, b) {
    var h1 = clanok.querySelector(".text-hlavicka h1");
    if (!h1 || !document.createRange) return;
    function uprav() {
      b.style.marginTop = "";
      var w = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT), n, r = null;
      while ((n = w.nextNode())) {
        var i = n.data.search(/\S/);
        if (i < 0 || (n.parentNode.closest && n.parentNode.closest("ins, .skryte"))) continue;
        var rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + 1);
        r = rg.getBoundingClientRect(); break;
      }
      if (!r || !r.height) return;
      var fs = parseFloat(getComputedStyle(h1).fontSize);
      var posun = (r.top + r.height / 2) - (h1.getBoundingClientRect().top + 0.625 * fs);
      if (Math.abs(posun) > 1) b.style.marginTop = "calc(0.625em - 22px + " + posun.toFixed(1) + "px)";
    }
    uprav();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(uprav);
    window.addEventListener("resize", uprav);
  }

  function pripravStranku() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-animacia]"), function (clanok) {
      if (!opravy(clanok).length) return;
      // data-animacia-pri-prichode (logo v hlavičke): len pri príchode na web zvonku, inak ostane hotové
      if (clanok.hasAttribute("data-animacia-pri-prichode") && zWebu()) return;
      var b = clanok.querySelector(".animacia-znova");
      if (b) {
        b.hidden = false;
        b.addEventListener("click", function () { prehraj(clanok, false); });
        zarovnajTlacidlo(clanok, b);
      }
      // data-animacia-tuknutim (do 5. 12. 2026 heslo na úvodnej stránke): ťuknutie alebo klik na prvok prehrá
      // animáciu znova, bez tlačidla (od spätného zmazania, ako tlačidlo pri textoch)
      if (clanok.hasAttribute("data-animacia-tuknutim")) {
        clanok.addEventListener("click", function () { prehraj(clanok, false); });
      }
      // data-animacia-cakaj (krátka ukážka na stránke dňa v aplikácii, aplikacia.js): animácia až po odkrytí
      // celého textu. Ak ho aplikacia.js odkryla skôr, atribút už nie je a sleduje sa hneď.
      if (clanok.hasAttribute("data-animacia-cakaj")) {
        clanok.addEventListener("wasg-odkryte", function () { sleduj(clanok); }, { once: true });
      } else sleduj(clanok);
    });
  }

  // data-animacia-pri-navrate (názvy v obsahu; logo do 9. 12. 2026): prehrá sa aj pri návrate na stránku tlačidlom
  // Späť, keď prehliadač stránku nenačíta znova, ale ukáže ju z pamäte (bfcache)
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted || !pohyb) return;
    ukazVsetko();
    Array.prototype.forEach.call(document.querySelectorAll("[data-animacia][data-animacia-pri-navrate]"), function (clanok) {
      if (opravy(clanok).length) sleduj(clanok);
    });
  });
  // pri odchode zo stránky ostane hotový text (aj v pamäti prehliadača)
  window.addEventListener("pagehide", ukazVsetko);

  window.WasgensteigAnimacia = {
    prehraj: prehraj, ukazVsetko: ukazVsetko, TEMPO: T, priebeh: priebeh,
    plan: function (clanok, sHotovym) { return plan(clanok, sHotovym !== false); },  // plán len meria, nič nemení
    // na meranie a skúšky: nastaví stav animácie v čase tau (ms) bez prehrávania; vráti okraj
    // práve kresleného kroku. Hotový text vráti ukazVsetko(). Obrázky oblúčikov sa nastavia až po
    // načítaní: pred snímkou počkať na WasgensteigAnimacia.nacitane().
    pretoc: function (clanok, tau) {
      behy.filter(function (b) { return b.clanok === clanok; }).forEach(zastav);
      var p = plan(clanok, true);
      if (!p) return null;
      zbierat = true;
      pripravObluciky(p);
      var beh = { clanok: clanok, zastaveny: false, upravene: [] }, info = null;
      behy.push(beh);
      aktualny = beh;
      for (var i = 0; i < p.kroky.length; i++) {
        var k = p.kroky[i];
        if (tau < k.t) break;
        var q = k.d ? Math.min(1, (tau - k.t) / k.d) : 1, e = k.d ? priebeh(q) : 1;
        k.f(e);
        if (k.d && q < 1 && k.okraj) info = { okraj: k.okraj(e), popis: k.popis };
      }
      aktualny = null;
      return info;
    },
    // sľub: všetky doterajšie prípravy a výmeny obrázkov oblúčikov sú hotové
    nacitane: function () {
      var s = cakajuce; cakajuce = [];
      return Promise.all(s).then(function () {});
    }
  };

  // Text so stĺpcami na stred (Grafika 1.41, rovnako ako príspevok): blok je široký ako najdlhší riadok (názov
  // alebo verš so stĺpcami, schodom aj odsadením). Samo CSS to nevie – skript Grafiky meria dostupnú šírku podľa
  // šírky veršov a pri užšom článku by zmenšil písmo. Článok preto najprv zaberie celý stĺpec, skript rozloží
  // stĺpce a až potom sa šírka zmeria a zapíše v em (--blok-sirka, trieda blok-sadzby v styl.css). Pridá sa
  // rezerva skriptu (0,2 %) a 0,02 em, aby pri ďalšom behu písmo nezmenšil. Keď skript písmo zmenšil (úzka
  // obrazovka), text ostane cez celú šírku. Text s okrajom má pevné pole v CSS, ostatné texty fit-content.
  // Beží aj pri „obmedziť pohyb“ (vtedy sa animácia neprehrá, rozloženie áno), preto stojí pred „if (!pohyb)“
  // a nečaká na snímku (requestAnimationFrame) – skúška 1.41 v Safari na Macu, 7. 12. 2026.
  function blokSadzby() {
    var V = window.WasgensteigVsuvka;
    Array.prototype.forEach.call(document.querySelectorAll("article.text"), function (c) {
      if (c.classList.contains("blok-sadzby") || !c.querySelector(".stlpec") || c.querySelector(".okraj")) return;
      var info = V && V.sadzbaInfo ? V.sadzbaInfo(c) : null;
      if (!info || info.mierka < 1) return;
      var r0 = c.getBoundingClientRect(), prava = r0.left;
      Array.prototype.forEach.call(c.querySelectorAll("h1, .druh, .text-telo"), function (o) {
        var tw = document.createTreeWalker(o, NodeFilter.SHOW_TEXT, null), n;
        while ((n = tw.nextNode())) {
          if (n.parentElement && n.parentElement.closest(".skryte")) continue;
          var t = n.nodeValue, a = 0, b = t.length;
          while (a < b && /\s/.test(t.charAt(a))) a++;
          while (b > a && /\s/.test(t.charAt(b - 1))) b--;
          if (a >= b) continue;
          var r = document.createRange(); r.setStart(n, a); r.setEnd(n, b);
          Array.prototype.forEach.call(r.getClientRects(), function (q) { if (q.width > 0) prava = Math.max(prava, q.right); });
        }
      });
      var em = parseFloat(getComputedStyle(c).fontSize), w = prava - r0.left;
      if (!(w > 0) || w / (1 - 0.002) + 0.02 * em >= r0.width) return;
      c.style.setProperty("--blok-sirka", (w / em / (1 - 0.002) + 0.02).toFixed(4) + "em");
      c.classList.add("blok-sadzby");
    });
  }
  var blokCakaj = null;
  window.addEventListener("resize", function () {
    clearTimeout(blokCakaj);
    blokCakaj = setTimeout(blokSadzby, 600);
  });
  function blokStart() {
    var pisma = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    pisma.then(blokSadzby);
  }
  if (document.readyState === "complete") blokStart();
  else window.addEventListener("load", blokStart);

  // Zalomený verš na stred (Michael 1. 1. 2027, Grafika 2.0): pri vyváženom zlome (text-wrap: balance v styl.css)
  // sú zalomené riadky kratšie ako stĺpec, článok by však ostal široký ako stĺpec (fit-content ráta so šírkou
  // nezalomeného verša). Keď sa niektorý verš zalomí, šírka článku sa zmeria podľa vysádzaných riadkov (názov
  // a verše, bez textu vsuviek) a zapíše ako --blok-zlom s triedou blok-zlom; pri zmene šírky okna znova.
  // Texty so stĺpcami a s okrajom (blokSadzby, pevné pole) a próza bez veršov sa nemenia.
  function blokZlom() {
    Array.prototype.forEach.call(document.querySelectorAll("article.text"), function (c) {
      if (c.classList.contains("blok-sadzby") || c.querySelector(".stlpec, .okraj")) return;
      c.classList.remove("blok-zlom"); c.style.removeProperty("--blok-zlom");
      var versy = c.querySelectorAll(".vers");
      var zalom = Array.prototype.some.call(versy, function (v) {
        return v.getBoundingClientRect().height > parseFloat(getComputedStyle(v).lineHeight) * 1.5;
      });
      if (!zalom) return;
      var r0 = c.getBoundingClientRect(), prava = r0.left;
      // Článok užší ako stĺpec, a predsa zalomený verš (skúška 2.0, 1. 1. 2027): Firefox ráta šírku fit-content bez presahu
      // zvýraznenia na konci verša (0,1 em, v riadku ho však potrebuje) – č. 58 Zabehnutý systém, verš 9 „… do školy!“ pri
      // 22 px. Vtedy sa článok rozšíri na šírku najdlhšieho nezalomeného verša alebo názvu (scrollWidth s nowrap, aj
      // s presahom) a užší sa nerobí – inak by sa zalomili aj ďalšie verše.
      var rodic = c.parentElement, rs = getComputedStyle(rodic);
      var stlpec = rodic.clientWidth - parseFloat(rs.paddingLeft) - parseFloat(rs.paddingRight);
      var em0 = parseFloat(getComputedStyle(c).fontSize);
      if (r0.width < stlpec - 0.1 * em0) {
        var sw = r0.width;
        Array.prototype.forEach.call(c.querySelectorAll("h1, .vers"), function (o) {
          var ws = o.style.whiteSpace; o.style.whiteSpace = "nowrap"; sw = Math.max(sw, o.scrollWidth); o.style.whiteSpace = ws;
        });
        c.style.setProperty("--blok-zlom", (Math.min(sw, stlpec) / em0 + 0.03).toFixed(4) + "em");
        c.classList.add("blok-zlom");
        return;
      }
      Array.prototype.forEach.call(c.querySelectorAll("h1, .vers"), function (o) {
        var tw = document.createTreeWalker(o, NodeFilter.SHOW_TEXT, null), n;
        while ((n = tw.nextNode())) {
          if (n.parentElement && n.parentElement.closest(".skryte, ins.vsuvka")) continue;
          var t = n.nodeValue, a = 0, b = t.length;
          while (a < b && /\s/.test(t.charAt(a))) a++;
          while (b > a && /\s/.test(t.charAt(b - 1))) b--;
          if (a >= b) continue;
          var r = document.createRange(); r.setStart(n, a); r.setEnd(n, b);
          Array.prototype.forEach.call(r.getClientRects(), function (q) { if (q.width > 0) prava = Math.max(prava, q.right); });
        }
      });
      var em = parseFloat(getComputedStyle(c).fontSize), w = prava - r0.left;
      if (!(w > 0) || w + 0.02 * em >= r0.width) return;
      c.style.setProperty("--blok-zlom", (w / em + 0.02).toFixed(4) + "em");
      c.classList.add("blok-zlom");
    });
  }
  var zlomCakaj = null;
  window.addEventListener("resize", function () {
    clearTimeout(zlomCakaj);
    zlomCakaj = setTimeout(blokZlom, 600);
  });
  function zlomStart() {
    var pisma = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    pisma.then(function () { setTimeout(blokZlom, 0); });
  }
  if (document.readyState === "complete") zlomStart();
  else window.addEventListener("load", zlomStart);

  // Stred krátkeho textu (Michael 12. 12. 2026): na stred medzi čiarou záhlavia a číslom sa ráta len samotný text,
  // názov stojí nad ním. Vložka main::after v styl.css potrebuje výšku hlavičky článku (od vrchu názvu po začiatok
  // textu, aj so zalomeným názvom); bez skriptu ráta s jednoriadkovým názvom (2,75 em). Pri tlači sa nepoužije.
  // Výška sa zmení pri načítaní písma a pri zmene šírky (zalomenie), preto ResizeObserver na názve.
  (function () {
    var main = document.querySelector("main");
    var h1 = main && main.querySelector(".listovanie") && main.querySelector("article.text h1");
    var telo = h1 && main.querySelector("article.text .text-telo");
    if (!telo) return;
    function zapis() {
      var v = telo.getBoundingClientRect().top - h1.getBoundingClientRect().top;
      if (v > 0) main.style.setProperty("--vyska-hlavicky", v.toFixed(2) + "px");
    }
    zapis();
    if (window.ResizeObserver) new ResizeObserver(zapis).observe(h1);
    else window.addEventListener("resize", zapis);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(zapis);
  })();

  if (!pohyb) return;

  // tlač: animácia sa zastaví a vytlačí sa hotový text. Safari na iPade (a iPhone) pri tlači neposiela
  // beforeprint, len zmenu média print (zistené 21. 11. 2026), preto oboje.
  window.addEventListener("beforeprint", ukazVsetko);
  if (window.matchMedia) {
    var tlac = window.matchMedia("print");
    var priTlaci = function (e) { if (e.matches) ukazVsetko(); };
    if (tlac.addEventListener) tlac.addEventListener("change", priTlaci);
    else if (tlac.addListener) tlac.addListener(priTlaci);
  }

  // zmena šírky okna: vsuvky sa prepočítajú, animácia sa zastaví a ostane hotový text
  var sirka = window.innerWidth;
  window.addEventListener("resize", function () {
    if (window.innerWidth !== sirka) { sirka = window.innerWidth; ukazVsetko(); }
  });

  // štart až po rozložení vsuviek (skript Grafiky ich prepočíta pri load a po načítaní písma)
  function start() {
    var pisma = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    pisma.then(function () { requestAnimationFrame(pripravStranku); });
  }
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start);
})();
