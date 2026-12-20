// Skúška lomky pre balík Grafiky 1.46 (skript 1.34, stráž lomky), 20. 12. 2026. Vkladá sa len do dočasnej kópie webu
// (na koniec <body>, pred skripty s defer). Dva režimy, výsledok v window.__lomka a POST /__lomka skúšobnému serveru:
//  - ?tlac (referencia a tlač): animácia sa vôbec nespustí (IntersectionObserver nahradený ešte pred animacia.js) – hotový
//    text, ako má vyzerať; zapíše polohu lomiek,
//  - inak (skúška): hotový text → prvá animácia → „prehrať znova“, po každom kroku poloha lomiek (--lomka-x a ::after).
// S ?riadene sa stránka po výsledku pýta servera (GET /__dalej), kam ísť ďalej – v iOS ostane jedna karta Safari.
(function () {
  var referencia = /[?&]tlac/.test(location.search), riadene = /[?&]riadene/.test(location.search);
  // referencia: animácia sa nespustí – animacia.js štartuje cez IntersectionObserver, ten tu nič nesleduje (tlačidlo ostane)
  if (referencia) window.IntersectionObserver = function () { return { observe: function () {}, unobserve: function () {}, disconnect: function () {} }; };
  var chyby = [];
  window.addEventListener('error', function (e) { chyby.push('error: ' + (e.message || e)); });
  window.addEventListener('unhandledrejection', function (e) { chyby.push('promise: ' + ((e.reason && e.reason.message) || e.reason)); });
  var ce = console.error;
  console.error = function () { chyby.push('console.error: ' + [].map.call(arguments, String).join(' ')); return ce.apply(console, arguments); };
  function stav() {
    return [].map.call(document.querySelectorAll('.lomka'), function (el) {
      var a = getComputedStyle(el, '::after'), r = el.getBoundingClientRect();
      return { znak: el.textContent, x: el.style.getPropertyValue('--lomka-x'), s: el.style.getPropertyValue('--lomka-s'),
        l: parseFloat(a.left), t: parseFloat(a.top), w: parseFloat(a.width), h: parseFloat(a.height), tr: a.transform,
        rl: +(r.left + scrollX).toFixed(3), rt: +(r.top + scrollY).toFixed(3), em: parseFloat(getComputedStyle(el).fontSize) };
    });
  }
  function koniec(p) { var m = 0; if (p && p.kroky) p.kroky.forEach(function (k) { m = Math.max(m, k.t + (k.d || 0)); }); return m; }
  function cakaj(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function clanky() { return [].filter.call(document.querySelectorAll('[data-animacia]'), function (c) { return c.querySelector('.lomka'); }); }
  function prehrajVsetky(sHotovym) {
    var A = window.WasgensteigAnimacia, m = 0, n = 0;
    clanky().forEach(function (c) { var p = A.prehraj(c, sHotovym); if (p) { n++; m = Math.max(m, koniec(p)); } });
    return { ms: Math.round(m), n: n };
  }
  function dalej() {
    fetch('/__dalej?' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) {
      if (t.indexOf('http') === 0) location.href = t; else setTimeout(dalej, 300);
    }, function () { setTimeout(dalej, 500); });
  }
  function start() {
    var t0 = performance.now(), v = { rezim: referencia ? 'referencia' : 'skuska' };
    var beh = (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { return cakaj(800); });
    if (referencia) beh = beh.then(function () { v.hotovy = stav(); });
    else beh = beh.then(function () {
      var A = window.WasgensteigAnimacia;
      if (!A) throw new Error('chýba WasgensteigAnimacia');
      A.ukazVsetko();
      v.hotovy = stav();
      var d = prehrajVsetky(true); v.prva = d;            // ako pri prvom zobrazení
      return cakaj(d.ms + 1500);
    }).then(function () {
      v.poPrvej = stav();
      var d = prehrajVsetky(false); v.znova = d;          // ako tlačidlo „prehrať znova“
      return cakaj(d.ms + 1500);
    }).then(function () {
      v.poZnova = stav();
    });
    beh.catch(function (e) { chyby.push('skúška: ' + e); }).then(function () {
      v.chyby = chyby; v.url = location.pathname; v.ua = navigator.userAgent; v.trvanie = Math.round(performance.now() - t0);
      v.okno = [innerWidth, innerHeight];
      window.__lomka = v;
      var po = function () { if (riadene) dalej(); };
      try { fetch('/__lomka', { method: 'POST', body: JSON.stringify(v), cache: 'no-store' }).then(po, po); } catch (e) { po(); }
    });
  }
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();
