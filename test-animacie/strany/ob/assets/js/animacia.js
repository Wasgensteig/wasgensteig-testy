/*
 * Wasgensteig – animácia opráv na webe (texty s „animacia: true“ v hlavičke)
 *
 * Podľa identity, oddiel „Animácia opráv“ (Grafika, 20. 11. 2026):
 *   – stránka sa otvorí v hotovej podobe, nič sa vopred neskrýva; ak skript nebeží, ostane hotový text;
 *   – animácia sa prehrá raz, keď je text aspoň z polovice na obrazovke;
 *   – (1) hotový text 1,2 s; (2) spätné zmazanie 1,0 s: všetky opravy zmiznú za jedným zvislým
 *     okrajom, ktorý prejde sprava doľava od pravého konca najpravejšej opravy po ľavý koniec
 *     najľavejšej, čierny text ostáva; (3) pôvodný text 2,0 s, pri viac ako piatich opravách 1,2 s;
 *     (4) opravy v poradí čítania (nadpis, riadky zhora nadol, v riadku zľava doprava);
 *     na webe potom ostane hotový text;
 *   – výmaz: čiara alebo lomka sa nakreslí zľava doprava; náhrada: čiara, po 0,15 s nový text;
 *     vsuvka: stríška, po 0,15 s text; druhý prepis (medenka) po prvom, s pauzou 0,8 s;
 *     medzi opravami 0,45 s;
 *   – dopísaný text (farebný text v riadku, [červená: …] mimo vsuviek a náhrad): v pôvodnom texte
 *     sú jeho riadky prázdne, potom sa píše zľava doprava ako text náhrady, riadok po riadku
 *     s pauzou 0,15 s; susedné riadky dopísaného textu sú jedna oprava;
 *   – tempo: čiara 12 em/s (najmenej 0,25 s), text 6 em/s (najmenej 0,35 s), stríška 0,25 s;
 *     em = veľkosť písma textu (riadku, v ktorom oprava stojí);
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
 *   – pri spätnom zmazaní majú všetky masky jednu zvislú hranu na stránke (každá ráta s polohou
 *     svojho prvku);
 *   – časová os sa vypočíta vopred (WasgensteigAnimacia.plan) a beží v requestAnimationFrame.
 * Tlačidlo ↻ vedľa druhu textu prehrá animáciu znova (od spätného zmazania).
 * Heslo na úvodnej stránke (domov.njk) má rovnakú animáciu bez tlačidla, raz za návštevu
 * (data-animacia-raz).
 */
(function () {
  "use strict";

  var T = {
    hotovy: 1200,          // (1) hotový text
    zmazanie: 1000,        // (2) spätné zmazanie
    povodny: 2000,         // (3) pôvodný text …
    povodnyVela: 1200,     //     … pri viac ako piatich opravách
    vela: 5,
    ciara: 12, ciaraMin: 250,   // em/s, ms
    text: 6, textMin: 350,      // em/s, ms
    striska: 250,
    krok: 150,             // čiara → text, stríška → text
    medziOpravami: 450,
    druhyPrepis: 800,
    hrana: 0.25            // mäkká hrana v em textu
  };
  var CIARA = "del, s, .preciarknute";
  var DOPISANE = ".farba-cervena, .farba-zelena, .farba-modra";   // farebný text v riadku
  var pohyb = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: no-preference)").matches &&
    window.requestAnimationFrame);
  var maska = !!(window.CSS && CSS.supports &&
    (CSS.supports("mask-image", "linear-gradient(#000, #000)") || CSS.supports("-webkit-mask-image", "linear-gradient(#000, #000)")));
  var beh = 0;              // číslo behu; nový beh alebo zrušenie ukončí starý
  var upravene = [];        // prvky s dočasnými štýlmi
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

  // opravy v poradí čítania (poradie v dokumente: nadpis, potom riadky zhora nadol, zľava doprava)
  function opravy(koren) {
    var out = [], vzate = [];
    Array.prototype.forEach.call(koren.querySelectorAll(".nahrada, ins.vsuvka, " + CIARA + ", " + DOPISANE), function (el) {
      for (var i = 0; i < vzate.length; i++) if (vzate[i].contains(el)) return;
      vzate.push(el);
      if (el.matches(DOPISANE)) {
        // dopísaný text: susedné riadky (medzi nimi len medzera alebo zlom riadku) sú jedna oprava
        var pred = out[out.length - 1];
        if (pred && pred.typ === "dopisany") {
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
    upravene.push(a);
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

  /* ---------- dopísaný text: maska na prvku v riadku ---------- */

  function zmerajDopisany(el, zaklad) {
    var q = Array.prototype.filter.call(el.getClientRects(), function (r) { return r.width > 0; });
    if (!q.length) return null;
    var ft = pismoTextu(el);
    return {
      druh: "dopisany", el: el, vlavo: q[0].left - zaklad,
      w: q.reduce(function (s, r) { return s + r.width; }, 0),    // pri zalomení riadky za sebou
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
    upravene.push(a);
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
      w = 0.36 / k * fs; h = 0.24 / k * fs; top = ((b + 0.015) / k + 0.8545) * fs; left = 0;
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
      return { r: obdlznik(uzly, box), ciary: ciary };
    }).filter(function (c) { return c.r; });
  }

  function zmerajVsuvku(ins, zaklad) {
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
      casti: casti(ins, box), nasadene: false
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
    upravene.push(a);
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

  function nasad(a) {
    if (a.druh === "ciara") nasadCiaru(a); else if (a.druh === "dopisany") nasadDopisany(a); else nasadVsuvku(a);
  }
  function okrajPo(a, X) {
    if (a.druh === "ciara") ciaraPo(a, X); else if (a.druh === "dopisany") dopisanyPo(a, X); else vsuvkaPo(a, X, X);
  }
  function lavyKraj(a) {
    if (a.druh === "dopisany") return a.lave;
    return a.vlavo + (a.druh === "ciara" ? a.x0 : a.lavy);
  }
  // pravý kraj, za ktorým je oprava celá (rovnaké hodnoty ako podmienka stavu 2 v ...Po), aby boli
  // na začiatku zmazania všetky opravy bez zásahu
  function pravyKraj(a) {
    if (a.druh === "dopisany") return a.prave + 0.15 * a.em;
    return a.vlavo + (a.druh === "ciara" ? a.x0 + a.w : Math.max(a.pravy, a.striska ? a.sp : -Infinity));
  }

  /* ---------- časová os ---------- */

  // kroky: { t, d, f(p), popis }; d = 0: jednorazový krok
  function plan(clanok, sHotovym) {
    var zoznam = opravy(clanok);
    if (!zoznam.length) return null;
    var zaklad = clanok.getBoundingClientRect().left, zakladY = clanok.getBoundingClientRect().top;
    var vrchne = [], vnutorne = [];   // čiary mimo vsuviek (zmazanie) a čiary vo vsuvkách (druhý prepis)
    zoznam.forEach(function (o) {
      o.ciaryA = o.ciary.map(function (c) { return zmerajCiaru(c, zaklad, zakladY); }).filter(Boolean);
      o.insA = o.ins ? zmerajVsuvku(o.ins, zaklad) : null;
      o.riadkyA = (o.riadky || []).map(function (e) { return zmerajDopisany(e, zaklad); }).filter(Boolean);
      vrchne = vrchne.concat(o.ciaryA, o.riadkyA);
      if (o.insA) {
        vrchne.push(o.insA);
        o.insA.casti.forEach(function (c) {
          c.ciaryA = c.ciary.map(function (e) { return zmerajCiaru(e, zaklad, zakladY); }).filter(Boolean);
          vnutorne = vnutorne.concat(c.ciaryA);
        });
      }
    });
    if (!vrchne.length) return null;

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
    }, "pôvodný text");
    t += zoznam.length > T.vela ? T.povodnyVela : T.povodny;

    function kresliCiaru(a, popis) {
      var d = Math.max(T.ciaraMin, a.w / a.em / T.ciara * 1000);
      if (a.obraz) {
        krok(d, function (p) { obrazKresli(a, p); }, popis, function (p) { return obrazOkraj(a, p); }, a.el);
        return;
      }
      krok(d, function (p) { ciaraPo(a, a.x0 + (a.w + a.hrana) * p); }, popis,
        function (p) { return a.vlavo + a.x0 + (a.w + a.hrana) * p; }, a.el);
    }

    // (4) opravy v poradí čítania
    zoznam.forEach(function (o, i) {
      if (i) t += T.medziOpravami;
      var nazov = o.el.textContent.replace(/\s+/g, " ").trim();
      o.ciaryA.forEach(function (a, j) {
        if (j) t += T.krok;
        kresliCiaru(a, (o.typ === "nahrada" ? "čiara náhrady: " : "výmaz: ") + a.el.textContent.trim());
      });
      o.riadkyA.forEach(function (r, j) {
        if (j) t += T.krok;
        var d = Math.max(T.textMin, r.w / r.em / T.text * 1000);
        krok(d, function (p) { dopisanyPo(r, p < 1 ? (r.w + r.hrana) * p : VELA); }, "dopísaný text: " + r.el.textContent.trim(),
          function (p) { return r.vlavo + (r.w + r.hrana) * p; }, r.el);
      });
      var a = o.insA;
      if (!a) return;
      if (o.ciaryA.length) t += T.krok;
      var Xs = -VELA;
      if (a.striska) {
        krok(T.striska, function (p) { vsuvkaPo(a, -VELA, a.sl + (a.sp - a.sl + a.hrana) * p); }, "stríška: " + nazov,
          function (p) { return a.vlavo + a.sl + (a.sp - a.sl + a.hrana) * p; }, a.el);
        t += T.krok;
        Xs = VELA;
      }
      a.casti.forEach(function (c, k) {
        var dalsia = a.casti[k + 1];
        var ht = dalsia ? Math.max(0, Math.min(a.hrana, dalsia.r.l - c.r.p)) : a.hrana;
        var x0 = c.r.l, x1 = c.r.p + ht;
        var d = Math.max(T.textMin, (c.r.p - c.r.l) / a.em / T.text * 1000);
        krok(d, function (p) { vsuvkaPo(a, x0 + (x1 - x0) * p, Xs, ht); }, "text: " + nazov + (a.casti.length > 1 ? " (" + (k + 1) + ")" : ""),
          function (p) { return a.vlavo + x0 + (x1 - x0) * p; }, a.el);
        if (c.ciaryA.length) {
          t += T.druhyPrepis;
          c.ciaryA.forEach(function (e, j) { if (j) t += T.krok; kresliCiaru(e, "druhý prepis, čiara: " + e.el.textContent.trim()); });
        }
        if (dalsia) t += T.krok;
      });
      krok(0, function () { vsuvkaPo(a, VELA, VELA); }, "vsuvka celá");   // hotová vsuvka bez zásahu
    });
    krok(0, function () { obnov(); }, "hotový text");
    return { kroky: kroky, dlzka: t, opravy: zoznam.length };
  }

  /* ---------- prehrávanie ---------- */

  function obnov() {
    upravene.forEach(function (a) {
      if (a.druh === "ciara") zmazCiaru(a); else if (a.druh === "dopisany") zmazDopisany(a); else zmazVsuvku(a);
    });
    upravene = [];
  }

  // zastaví beh a ukáže hotový text
  function ukazVsetko() {
    beh++;
    obnov();
  }

  function prehraj(clanok, sHotovym) {
    ukazVsetko();
    var moj = beh;
    var p = plan(clanok, sHotovym);
    if (!p) return null;
    var t0 = null, i = 0;
    function snimka(teraz) {
      if (moj !== beh) return;
      if (t0 === null) t0 = teraz;
      var t = teraz - t0;
      for (;;) {
        var k = p.kroky[i];
        if (!k || t < k.t) break;
        var q = k.d ? Math.min(1, (t - k.t) / k.d) : 1;
        k.f(k.d ? priebeh(q) : 1);
        if (q < 1) break;
        i++;
      }
      if (i < p.kroky.length) requestAnimationFrame(snimka);
    }
    requestAnimationFrame(snimka);
    return p;
  }

  // data-animacia-raz="kľúč" (heslo na úvodnej stránke): prehrá sa raz za návštevu – v jednej
  // karte prehliadača, kým sa nezatvorí (sessionStorage). Bez prístupu k úložisku pri každom otvorení.
  function uzPrehrane(kluc) {
    try { return sessionStorage.getItem("wasgensteig-animacia-" + kluc) === "1"; } catch (e) { return false; }
  }
  function oznacPrehrane(kluc) {
    try { sessionStorage.setItem("wasgensteig-animacia-" + kluc, "1"); } catch (e) { /* bez úložiska */ }
  }

  function pripravStranku() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-animacia]"), function (clanok) {
      if (!opravy(clanok).length) return;
      var raz = clanok.getAttribute("data-animacia-raz");
      if (raz && uzPrehrane(raz)) return;
      var b = clanok.querySelector(".animacia-znova");
      if (b) {
        b.hidden = false;
        b.addEventListener("click", function () { prehraj(clanok, false); });
      }
      // raz, keď je text aspoň z polovice na obrazovke (dlhý text: keď zaberá aspoň pol obrazovky)
      if (!("IntersectionObserver" in window)) return;
      var io = new IntersectionObserver(function (zaznamy) {
        zaznamy.forEach(function (z) {
          var vyska = z.rootBounds ? z.rootBounds.height : window.innerHeight;
          if (z.isIntersecting && (z.intersectionRatio >= 0.5 || z.intersectionRect.height >= 0.5 * vyska)) {
            io.disconnect();
            if (raz) oznacPrehrane(raz);
            prehraj(clanok, true);
          }
        });
      }, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] });
      io.observe(clanok);
    });
  }

  window.WasgensteigAnimacia = {
    prehraj: prehraj, ukazVsetko: ukazVsetko, TEMPO: T, priebeh: priebeh,
    plan: function (clanok, sHotovym) { var p = plan(clanok, sHotovym !== false); obnov(); return p; }
  };

  if (!pohyb) return;

  // tlač: animácia sa zastaví a vytlačí sa hotový text
  window.addEventListener("beforeprint", ukazVsetko);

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
