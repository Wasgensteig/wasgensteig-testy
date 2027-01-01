// Michael Hock – service worker: čítanie bez internetu.
// Predloha: src/_includes/aplikacia/sw.js. Pri zostavení webu (src/sw.11ty.js) sa doplní
// VERZIA, zoznam súborov SUBORY a odtlačky ODTLACKY a výsledok sa uloží ako /sw.js.
//
// Zásady:
// - Stránky: najprv internet, aby sa vždy ukázala najnovšia verzia (aj nový text). Kópia sa uloží;
//   bez internetu (alebo keď internet neodpovie do 4 sekúnd) sa ukáže uložená kópia.
//   Stránka, ktorá uložená nie je, ukáže namiesto seba stránku „Ste offline“.
// - Štýly, skripty, písma a ikony: z uloženej kópie. Nová verzia súboru sa stiahne len vtedy,
//   keď sa zmení (štýly a skripty majú v adrese ?v=…, ostatné odtlačok obsahu v ODTLACKY).
// - Nič sa neposiela na žiadny server; všetko ostáva v zariadení čitateľa.
'use strict';

var VERZIA = "4dd2374cd3";
// Súbory, ktoré si zariadenie uloží hneď pri prvej návšteve: [adresa, kľúč v pamäti].
var SUBORY = [
  ["/assets/css/styl.css?v=mycfk1i0","/assets/css/styl.css?v=mycfk1i0"],
  ["/assets/css/wasgensteig-vsuvka.css?v=mycfk1i0","/assets/css/wasgensteig-vsuvka.css?v=mycfk1i0"],
  ["/assets/js/wasgensteig-vsuvka.js?v=mycfk1i0","/assets/js/wasgensteig-vsuvka.js?v=mycfk1i0"],
  ["/assets/js/animacia.js?v=mycfk1i0","/assets/js/animacia.js?v=mycfk1i0"],
  ["/assets/js/aplikacia.js?v=mycfk1i0","/assets/js/aplikacia.js?v=mycfk1i0"],
  ["/assets/css/wasgensteig-diakritika-italic.woff2","/assets/css/wasgensteig-diakritika-italic.woff2?o=42988e0783"],
  ["/assets/css/wasgensteig-diakritika-medium-italic.woff2","/assets/css/wasgensteig-diakritika-medium-italic.woff2?o=f955e0ffe4"],
  ["/assets/css/wasgensteig-diakritika-medium.woff2","/assets/css/wasgensteig-diakritika-medium.woff2?o=9fae0cf577"],
  ["/assets/css/wasgensteig-diakritika-regular.woff2","/assets/css/wasgensteig-diakritika-regular.woff2?o=dfd39d6412"],
  ["/assets/css/wasgensteig-logo.woff2","/assets/css/wasgensteig-logo.woff2?o=01eb57ffec"],
  ["/assets/fonts/Orol21-Bold.woff2","/assets/fonts/Orol21-Bold.woff2?o=78e93ebf60"],
  ["/assets/fonts/Orol21-BoldItalic.woff2","/assets/fonts/Orol21-BoldItalic.woff2?o=9635c1a4b7"],
  ["/assets/fonts/Orol21-Italic.woff2","/assets/fonts/Orol21-Italic.woff2?o=4d16dc3015"],
  ["/assets/fonts/Orol21-Medium.woff2","/assets/fonts/Orol21-Medium.woff2?o=0d11f3eba3"],
  ["/assets/fonts/Orol21-MediumItalic.woff2","/assets/fonts/Orol21-MediumItalic.woff2?o=5544d18e58"],
  ["/assets/fonts/Orol21-Regular.woff2","/assets/fonts/Orol21-Regular.woff2?o=93ae786908"],
  ["/assets/fonts/Orol21-Semibold.woff2","/assets/fonts/Orol21-Semibold.woff2?o=bae1ecac1b"],
  ["/assets/fonts/Orol21-SemiboldItalic.woff2","/assets/fonts/Orol21-SemiboldItalic.woff2?o=41141a18ca"]
];
// Odtlačok obsahu každého súboru bez ?v= (písma, ikony): pri zmene súboru sa zmení aj kľúč.
var ODTLACKY = {
  "/assets/css/styl.css": "c9dc017192",
  "/assets/css/wasgensteig-diakritika-italic.woff2": "42988e0783",
  "/assets/css/wasgensteig-diakritika-medium-italic.woff2": "f955e0ffe4",
  "/assets/css/wasgensteig-diakritika-medium.woff2": "9fae0cf577",
  "/assets/css/wasgensteig-diakritika-regular.woff2": "dfd39d6412",
  "/assets/css/wasgensteig-logo.woff2": "01eb57ffec",
  "/assets/css/wasgensteig-vsuvka.css": "e43f8e7f10",
  "/assets/fonts/Orol21-Bold.woff2": "78e93ebf60",
  "/assets/fonts/Orol21-BoldItalic.woff2": "9635c1a4b7",
  "/assets/fonts/Orol21-Italic.woff2": "4d16dc3015",
  "/assets/fonts/Orol21-Medium.woff2": "0d11f3eba3",
  "/assets/fonts/Orol21-MediumItalic.woff2": "5544d18e58",
  "/assets/fonts/Orol21-Regular.woff2": "93ae786908",
  "/assets/fonts/Orol21-Semibold.woff2": "bae1ecac1b",
  "/assets/fonts/Orol21-SemiboldItalic.woff2": "41141a18ca",
  "/assets/img/wasgensteig-napis.svg": "2ec2443242",
  "/assets/js/animacia.js": "6e64b6da73",
  "/assets/js/aplikacia.js": "1581e2119f",
  "/assets/js/wasgensteig-vsuvka.js": "40f0b8d42f",
  "/favicon.ico": "8ea49066fb",
  "/michaelhock-favicon-180.png": "9e42c96b7f",
  "/michaelhock-favicon-512.png": "72cf667fec",
  "/michaelhock-favicon.svg": "f30fd3c49d",
  "/poeticke-texty-ikona-180.png": "2e96884786",
  "/poeticke-texty-ikona-192.png": "d756723419",
  "/poeticke-texty-ikona-512.png": "8275d3bd83",
  "/poeticke-texty-ikona-maskable-192.png": "66d7933b4f",
  "/poeticke-texty-ikona-maskable-512.png": "3da295ccce"
};
// Stránky, ktoré si zariadenie uloží hneď: dnešný text, obsah (archív) a stránka „Ste offline“.
// Dni okolo dneška si uloží aplikacia.js, keď sa aplikácia otvorí s internetom.
var ZAKLAD = ['/sk/dnes/', '/sk/texty/', '/sk/offline/'];
var OFFLINE = '/sk/offline/';

var C_SUBORY = 'hock-subory';
var C_STRANKY = 'hock-stranky';
var MAX_STRANOK = 300;
var CAKANIE = 4000;   // ms: dlhšie sa na pomalý internet nečaká, ak je stránka uložená

function kluc(url) {
  if (url.search) return url.origin + url.pathname + url.search;
  var o = ODTLACKY[url.pathname];
  return url.origin + url.pathname + (o ? '?o=' + o : '');
}

function jeSubor(cesta) {
  return cesta.indexOf('/assets/') === 0 || /\.(png|svg|ico|woff2)$/.test(cesta);
}

// Uloží súbor pod kľúčom a zmaže jeho staršie verzie (rovnaká cesta, iný kľúč).
function ulozSubor(c, k, odpoved) {
  var cesta = new URL(k).pathname;
  return c.put(k, odpoved).then(function () {
    return c.keys();
  }).then(function (kluce) {
    return Promise.all(kluce.filter(function (r) {
      return new URL(r.url).pathname === cesta && r.url !== k;
    }).map(function (r) { return c.delete(r); }));
  });
}

self.addEventListener('install', function (e) {
  e.waitUntil(Promise.all([
    caches.open(C_SUBORY).then(function (c) {
      return Promise.all(SUBORY.map(function (s) {
        var k = self.location.origin + s[1];
        return c.match(k).then(function (uz) {
          if (uz) return;
          return fetch(s[0], { cache: 'no-cache' }).then(function (r) {
            if (r.ok && r.type === 'basic') return ulozSubor(c, k, r);
          });
        }).catch(function () {});
      }));
    }),
    caches.open(C_STRANKY).then(function (c) {
      return Promise.all(ZAKLAD.map(function (cesta) {
        return fetch(cesta, { cache: 'no-cache' }).then(function (r) {
          if (jeStranka(r)) return c.put(self.location.origin + cesta, r);
        }).catch(function () {});
      }));
    })
  ]).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (mena) {
    // Iné úložiská tohto webu (napr. zo starších verzií) sa zmažú.
    return Promise.all(mena.filter(function (n) {
      return n !== C_SUBORY && n !== C_STRANKY;
    }).map(function (n) { return caches.delete(n); }));
  }).then(function () {
    // Súbory, ktoré už web nepoužíva, sa zmažú.
    return caches.open(C_SUBORY).then(function (c) {
      return c.keys().then(function (kluce) {
        var platne = {};
        SUBORY.forEach(function (s) { platne[new URL(s[1], self.location.origin).pathname] = true; });
        Object.keys(ODTLACKY).forEach(function (p) { platne[p] = true; });
        return Promise.all(kluce.filter(function (r) {
          return !platne[new URL(r.url).pathname];
        }).map(function (r) { return c.delete(r); }));
      });
    });
  }).then(function () { return self.clients.claim(); }));
});

function jeStranka(r) {
  return r && r.ok && r.type === 'basic' && !r.redirected &&
    (r.headers.get('content-type') || '').indexOf('text/html') === 0;
}

// Najstaršie uložené stránky sa zmažú, aby pamäť nerástla bez konca.
function prestrihaj(c) {
  return c.keys().then(function (k) {
    var navyse = k.length - MAX_STRANOK;
    if (navyse <= 0) return;
    var mazat = k.filter(function (r) {
      return ZAKLAD.indexOf(new URL(r.url).pathname) < 0;
    }).slice(0, navyse);
    return Promise.all(mazat.map(function (r) { return c.delete(r); }));
  });
}

function ulozenaStranka(url) {
  var cesta = url.pathname === '/' ? '/sk/' : url.pathname;
  return caches.open(C_STRANKY).then(function (c) { return c.match(url.origin + cesta); });
}

function stranka(e, url) {
  // Kópia stránky z internetu sa uloží (aj keď sa medzitým ukázala uložená kópia).
  var zInternetu = fetch(e.request, { cache: 'no-cache' }).then(function (r) {
    return { r: r, kopia: jeStranka(r) ? r.clone() : null };
  });
  e.waitUntil(zInternetu.then(function (x) {
    if (!x.kopia) return;
    return caches.open(C_STRANKY).then(function (c) {
      return c.put(url.origin + url.pathname, x.kopia).then(function () { return prestrihaj(c); });
    });
  }).catch(function () {}));
  return new Promise(function (hotovo) {
    var vybavene = false;
    function daj(r) { if (!vybavene && r) { vybavene = true; hotovo(r); } }
    // Pomalý internet: po 4 s uložená kópia, ak je. Inak sa čaká ďalej.
    var hodiny = setTimeout(function () { ulozenaStranka(url).then(daj); }, CAKANIE);
    zInternetu.then(function (x) { clearTimeout(hodiny); daj(x.r); }, function () {
      clearTimeout(hodiny);
      ulozenaStranka(url).then(function (r) {
        if (r) return daj(r);
        return caches.match(url.origin + OFFLINE).then(function (o) {
          daj(o || new Response('<!doctype html><meta charset="utf-8"><title>Ste offline</title><p>Ste offline.</p>',
            { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
        });
      });
    });
  });
}

function subor(e, url) {
  var k = kluc(url);
  return caches.open(C_SUBORY).then(function (c) {
    return c.match(k).then(function (uz) {
      if (uz) return uz;
      return fetch(e.request, { cache: url.search ? 'default' : 'no-cache' }).then(function (r) {
        if (r.ok && r.type === 'basic') e.waitUntil(ulozSubor(c, k, r.clone()));
        return r;
      }).catch(function () {
        // Bez internetu: staršia uložená verzia toho istého súboru.
        return c.match(url.origin + url.pathname, { ignoreSearch: true }).then(function (x) {
          return x || Response.error();
        });
      });
    });
  });
}

self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET') return;
  var url = new URL(r.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/sw.js' || url.pathname.indexOf('/api/') === 0 || /\.(webmanifest|txt|xml|php)$/.test(url.pathname)) return;
  if (r.mode === 'navigate') return e.respondWith(stranka(e, url));
  if (jeSubor(url.pathname)) return e.respondWith(subor(e, url));
});

// Upozornenie na text dňa (posiela ho api/posli.php v čase, ktorý si čitateľ zvolil).
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.title || 'Text dňa', {
    body: d.body || 'Dnešný text je pripravený.',
    icon: '/poeticke-texty-ikona-192.png?v=2',
    lang: 'sk',
    tag: 'text-dna',
    data: { url: d.url || '/sk/dnes/' }
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = new URL((e.notification.data && e.notification.data.url) || '/sk/dnes/', self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (okna) {
    for (var i = 0; i < okna.length; i++) {
      if ('navigate' in okna[i]) return okna[i].navigate(url).then(function (o) { return o && o.focus(); });
    }
    return self.clients.openWindow(url);
  }));
});
