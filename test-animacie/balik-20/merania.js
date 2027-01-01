// Skúška balíka Grafiky 2.0 (písmo Orol 21), 1. 1. 2027 – meranie v stránke. Vkladá sa len do dočasných kópií webu
// (starý web 1.47 a nový 2.0, na koniec <body>). Výsledok v window.__m20 a POST /__m20 skúšobnému serveru.
//  - bez ?anim: animácia sa nespustí (IntersectionObserver nahradený ešte pred animacia.js) – hotový text, ako má vyzerať,
//  - s ?anim: po meraní sa prehrajú všetky animácie opráv (ako pri prvom zobrazení) a zmeria sa znova (chyby v konzole),
//  - ?skry=v / ?skry=l: viditeľný je len názov článku, v ňom len vsuvky bez stríšok (v) alebo len lomky (l) – snímky na prekryv,
//  - ?riadene: po výsledku sa stránka pýta servera (GET /__dalej), kam ísť ďalej (iOS: jedna karta Safari).
(function () {
  var q = location.search, anim = /[?&]anim/.test(q), riadene = /[?&]riadene/.test(q), skry = (q.match(/[?&]skry=(\w)/) || [])[1];
  if (!anim) window.IntersectionObserver = function () { return { observe: function () {}, unobserve: function () {}, disconnect: function () {} }; };
  var chyby = [];
  window.addEventListener('error', function (e) { chyby.push('error: ' + (e.message || e)); });
  window.addEventListener('unhandledrejection', function (e) { chyby.push('promise: ' + ((e.reason && e.reason.message) || e.reason)); });
  var ce = console.error;
  console.error = function () { chyby.push('console.error: ' + [].map.call(arguments, String).join(' ')); return ce.apply(console, arguments); };
  if (skry) {
    var st = document.createElement('style');
    // viditeľný ostane len názov článku (nič iné červené na snímke), z neho len vsuvky (v) alebo len lomky (l)
    // (ak prehliadač kreslí lomku inak ako cez ::after, skryje sa s celým prvkom – preto sa ukazujú len celé prvky)
    st.textContent = 'body, article.text h1 * { visibility: hidden !important; } ' +
      (skry === 'v' ? 'article.text h1 ins.vsuvka, article.text h1 ins.vsuvka * { visibility: visible !important; } ins.vsuvka::after { visibility: hidden !important; }'
                    : 'article.text h1 .lomka, article.text h1 .lomka * { visibility: visible !important; }');
    (document.head || document.documentElement).appendChild(st);
  }
  function cakaj(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function r2(x) { return Math.round(x * 100) / 100; }
  // obdĺžniky písmen prvku (bez textu vsuviek a skrytých častí), zoskupené do riadkov podľa stredu
  function riadky(el) {
    var rs = [], tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n;
    while ((n = tw.nextNode())) {
      if (n.parentElement && n.parentElement.closest('ins.vsuvka, .skryte, .poznamka, sup')) continue;
      var t = n.nodeValue, a = 0, b = t.length;
      while (a < b && /\s/.test(t.charAt(a))) a++;
      while (b > a && /\s/.test(t.charAt(b - 1))) b--;
      if (a >= b) continue;
      var g = document.createRange(); g.setStart(n, a); g.setEnd(n, b);
      [].forEach.call(g.getClientRects(), function (x) { if (x.width > 0.5 && x.height > 0) rs.push(x); });
    }
    var lh = parseFloat(getComputedStyle(el).fontSize) || 16, lines = [];
    rs.sort(function (x, y) { return (x.top + x.bottom) - (y.top + y.bottom); }).forEach(function (x) {
      var c = (x.top + x.bottom) / 2, l = lines[lines.length - 1];
      if (l && Math.abs(c - l.c) < 0.45 * lh) { l.l = Math.min(l.l, x.left); l.r = Math.max(l.r, x.right); }
      else lines.push({ c: c, l: x.left, r: x.right });
    });
    return lines.map(function (l) { return { y: r2(l.c + scrollY), l: r2(l.l), r: r2(l.r), w: r2(l.r - l.l) }; });
  }
  function meraj() {
    var o = { url: location.pathname, ua: navigator.userAgent, okno: [innerWidth, innerHeight], dpr: devicePixelRatio,
              rem: parseFloat(getComputedStyle(document.documentElement).fontSize), pismo: parseFloat(getComputedStyle(document.body).fontSize),
              rodina: getComputedStyle(document.body).fontFamily };
    o.pisma = [];
    if (document.fonts && document.fonts.forEach) document.fonts.forEach(function (f) {
      if (/Orol|Diakritika|Garamond|Kapitalky|Wasgensteig Logo/.test(f.family)) o.pisma.push(f.family.replace(/"/g, '') + ' ' + f.weight + ' ' + f.style + ' ' + f.status);
    });
    o.pisma.sort();
    var druh = document.querySelector('p.druh');
    if (druh) {
      var cd = getComputedStyle(druh);
      o.druh = { rodina: cd.fontFamily, caps: cd.fontVariantCaps, spacing: cd.letterSpacing,
                 pomer: r2(parseFloat(cd.fontSize) / parseFloat(getComputedStyle(druh.parentElement).fontSize) * 10) / 10 };
    }
    var main = document.querySelector('main'), cm = getComputedStyle(main), mb = main.getBoundingClientRect();
    o.stlpec = [r2(mb.left + parseFloat(cm.paddingLeft)), r2(mb.right - parseFloat(cm.paddingRight))];
    o.clanky = [].map.call(document.querySelectorAll('article.text'), function (art) {
      var ab = art.getBoundingClientRect(), h1 = art.querySelector('.text-hlavicka h1, h1, h2');
      var c = { l: r2(ab.left), r: r2(ab.right), zlom: art.classList.contains('blok-zlom'), blokZlom: art.style.getPropertyValue('--blok-zlom'),
                sadzba: art.classList.contains('blok-sadzby') || !!art.querySelector('.stlpec, .okraj') };
      if (h1 && !h1.classList.contains('bez-nazvu')) c.nazov = riadky(h1);
      c.versy = [].map.call(art.querySelectorAll('.vers'), function (v) { return riadky(v); });
      c.odseky = [].filter.call(art.querySelectorAll('.text-telo p'), function (p) { return !p.querySelector('.vers'); }).length;
      // opravy (Grafika 1.45, ako podoba-textu/vzor.py): --b vsuviek a náhrad v názve a v texte
      var OPR = 'ins.vsuvka, .farba-cervena, .farba-zelena, .farba-modra';
      var opr = function (k) { return k ? [].filter.call(k.querySelectorAll(OPR), function (e) { return e.matches('ins.vsuvka') || !e.parentElement.closest(OPR); }).map(function (e) {
        var s = getComputedStyle(e);
        return { t: e.textContent.replace(/\u00a0/g, ' ').replace(/\u200b/g, ''), druh: e.matches('ins.vsuvka') ? (e.closest('.nahrada') ? 'N' : 'V') : 'D',
                 b: e.matches('ins.vsuvka') ? +parseFloat(s.getPropertyValue('--b')).toFixed(3) : null, rez: s.fontStyle, vaha: s.fontWeight };
      }) : []; };
      c.opravyNazov = h1 && !h1.classList.contains('bez-nazvu') ? opr(h1) : [];
      c.opravyText = opr(art.querySelector('.text-telo'));
      if (h1) { var ch = getComputedStyle(h1); c.h1 = { rodina: ch.fontFamily.split(',')[0].replace(/"/g, ''), vaha: ch.fontWeight, rez: ch.fontStyle, spacing: ch.letterSpacing }; }
      return c;
    });
    o.medzi = [].map.call(document.querySelectorAll('ins.vsuvka.medzi'), function (e) {
      var s = getComputedStyle(e), fs = parseFloat(getComputedStyle(e.parentElement).fontSize);
      return { t: e.textContent, ml: r2(parseFloat(s.marginLeft) / fs * 1000) / 1000, mr: r2(parseFloat(s.marginRight) / fs * 1000) / 1000 };
    });
    // stred samotného textu medzi čiarou záhlavia a číslom (Michael 12. 12. 2026; rovnako ako podoba-textu/vzor.py):
    // od vrchu po spodok písmen textu (bez názvu) oproti stredu medzi spodkom hlavičky a vrchom písmen čísla
    var text = document.querySelector('main > .text'), c2 = document.querySelector('.listovanie-cislo'), hl = document.querySelector('.hlavicka');
    var pis = function (el) { if (!el) return []; var g = document.createRange(); g.selectNodeContents(el);
      return [].filter.call(g.getClientRects(), function (x) { return x.width > 0 && x.height > 0; }); };
    if (text && c2 && hl) {
      var tl = pis(text.querySelector('.text-telo')), cc = pis(c2);
      if (tl.length && cc.length) {
        var vt = Math.min.apply(null, tl.map(function (x) { return x.top; })), vb = Math.max.apply(null, tl.map(function (x) { return x.bottom; }));
        var druh2 = document.querySelector('main > p.druh'), tb = text.getBoundingClientRect(), li = document.querySelector('.listovanie');
        var vrch = druh2 ? druh2.getBoundingClientRect().bottom + parseFloat(getComputedStyle(druh2).marginBottom) : mb.top + parseFloat(cm.paddingTop);
        o.stred = { text: r2((vt + vb) / 2 + scrollY), ciel: r2((hl.getBoundingClientRect().bottom + Math.min.apply(null, cc.map(function (x) { return x.top; }))) / 2 + scrollY),
                    vyskaTextu: r2(vb - vt), okno: innerHeight, hore: r2(tb.top - vrch), dole: li ? r2(li.getBoundingClientRect().top - tb.bottom) : null };
      }
    }
    // logo tvorby (Grafika 2.0: Wasgensteig Logo 2.0 z Orla 21 Medium; veľkosť, riadkovanie a poloha ako doteraz, o 9 % užšie)
    var logo = document.querySelector('.logo-tvorby');
    if (logo) {
      var lr = logo.getBoundingClientRect(), pl = (function () { var g = document.createRange(); g.selectNodeContents(logo);
        return [].filter.call(g.getClientRects(), function (x) { return x.width > 0 && x.height > 0; }); })();
      o.logo = { l: r2(lr.left), t: r2(lr.top + scrollY), w: r2(lr.width), h: r2(lr.height), rodina: getComputedStyle(logo).fontFamily,
                 vrch: pl.length ? r2(Math.min.apply(null, pl.map(function (x) { return x.top; })) + scrollY) : null,
                 skrty: [].map.call(logo.querySelectorAll('s, del, .preciarknute'), function (e) { var sr = e.getBoundingClientRect(), cs = getComputedStyle(e);
                   return { t: e.textContent, l: r2(sr.left), w: r2(sr.width), hrubka: cs.getPropertyValue('--hrubka-ciary').trim(), od: cs.getPropertyValue('--skrt-od').trim(), do: cs.getPropertyValue('--skrt-do').trim() }; }) };
    }
    o.vyskaStranky = document.documentElement.scrollHeight;
    return o;
  }
  function koniec(p) { var m = 0; if (p && p.kroky) p.kroky.forEach(function (k) { m = Math.max(m, k.t + (k.d || 0)); }); return m; }
  function dalej() {
    fetch('/__dalej?' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) {
      if (t.indexOf('http') === 0) location.href = t; else setTimeout(dalej, 300);
    }, function () { setTimeout(dalej, 500); });
  }
  function start() {
    var t0 = performance.now(), v = { rezim: anim ? 'anim' : (skry ? 'skry-' + skry : 'hotovy') };
    var beh = (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { return cakaj(900); })
      .then(function () { v.m = meraj(); });
    if (anim) beh = beh.then(function () {
      var A = window.WasgensteigAnimacia, ms = 0, n = 0;
      if (!A) return;
      A.ukazVsetko();
      [].forEach.call(document.querySelectorAll('[data-animacia]'), function (c) { var p = A.prehraj(c, true); if (p) { n++; ms = Math.max(ms, koniec(p)); } });
      v.animacii = n; v.ms = Math.round(ms);
      return cakaj(ms + 1200).then(function () { v.poAnimacii = meraj(); });
    });
    beh.catch(function (e) { chyby.push('skúška: ' + e); }).then(function () {
      v.chyby = chyby; v.url = location.pathname; v.trvanie = Math.round(performance.now() - t0);
      window.__m20 = v;
      var po = function () { if (riadene) dalej(); };
      try { fetch('/__m20', { method: 'POST', body: JSON.stringify(v), cache: 'no-store' }).then(po, po); } catch (e) { po(); }
    });
  }
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();
