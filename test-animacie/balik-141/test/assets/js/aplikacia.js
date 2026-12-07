// Web ako aplikácia (PWA): čítanie bez internetu (/sw.js) a pridanie na plochu.
// Načítava sa len na michaelhock.net (site.aplikacia). Web funguje aj bez tohto skriptu.
// data-offline na značke <script>: "vsade" = kópie stránok v prehliadači aj v aplikácii,
// "aplikacia" = len v aplikácii pridanej na plochu (src/_data/site.js).
(function () {
  'use strict';
  var skript = document.currentScript;
  var rezim = (skript && skript.getAttribute('data-offline')) || 'vsade';
  var kalOd = (skript && skript.getAttribute('data-kalendar-od')) || '';
  var kalDo = (skript && skript.getAttribute('data-kalendar-do')) || '';
  var dozadu = parseInt((skript && skript.getAttribute('data-dozadu')) || '3', 10);
  var aplikacia = navigator.standalone === true ||
    ['standalone', 'fullscreen', 'minimal-ui'].some(function (m) { return matchMedia('(display-mode: ' + m + ')').matches; });
  // Staršie iPhony nepoznajú display-mode: trieda pre styl.css (.len-web).
  if (aplikacia) document.documentElement.classList.add('aplikacia');

  // Dátumy kalendára ako RRRR-MM-DD podľa času v zariadení.
  function denText(t) { return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); }
  function pridajDni(s, n) { var p = s.split('-'); return denText(new Date(+p[0], p[1] - 1, +p[2] + n)); }
  var dnes = denText(new Date());

  // V aplikácii je domovom dnešný text (kalendár ako na sobrane.sk): úvod webu presmeruje,
  // logo vedie na dnešok.
  if (aplikacia) {
    if (location.pathname === '/sk/' || location.pathname === '/') { location.replace('/sk/dnes/'); return; }
    document.querySelectorAll('a.logo[href="/sk/"]').forEach(function (a) { a.setAttribute('href', '/sk/dnes/'); });
  }

  // Stránka dňa: listovať sa dá len DOZADU dní späť a nie do budúcnosti (podľa dátumu v zariadení).
  var den = document.querySelector('.den[data-den]');
  if (den) {
    var hranica = pridajDni(dnes, -dozadu);
    den.querySelectorAll('a[data-den-odkaz]').forEach(function (a) {
      var x = a.getAttribute('data-den-odkaz');
      if (x <= dnes && x >= hranica) return;
      var li = a.closest('li');
      if (li) { li.hidden = true; return; }
      a.removeAttribute('href');
      a.setAttribute('aria-disabled', 'true');
      a.setAttribute('title', x > dnes ? 'Ďalší text príde zajtra' : 'Staršie texty sú v archíve');
    });
    var pred = den.querySelector('.den-predosle');
    if (pred && !pred.querySelector('li:not([hidden])')) pred.hidden = true;
    var navrat = den.querySelector('.den-navrat');
    if (navrat && den.getAttribute('data-den') !== dnes) navrat.hidden = false;
  }

  // Krátka ukážka na stránke dňa (Michael 6. 12. 2026): pri dlhšom texte (data-vysek, src/_data/kalendar.js:
  // nad 8 veršov alebo 80 slov) je najprv vidieť len začiatok – najviac 4 verše (keď sa strofa skončí a sú už
  // aspoň 3, tak po ňu), pri próze 4 riadky – a tlačidlo „Čítať ďalej“. Text je celý vysadený, len spodok
  // je skrytý (.vysek-zatvorene v styl.css), aby sa nemenilo rozloženie opráv. Z upozornenia (?z=upozornenie)
  // sa otvorí hneď celý text. Animácia opráv čaká na odkrytie (data-animacia-cakaj, animacia.js).
  var clanok = document.querySelector('.den article[data-vysek]');
  if (clanok) {
    var obal = clanok.querySelector('.den-vysek');
    var telo = obal && obal.querySelector('.text-telo');
    var dalej = clanok.querySelector('.vysek-dalej');
    var sleduj = null;
    var odkry = function () {
      clanok.classList.remove('vysek-zatvorene');
      clanok.removeAttribute('data-animacia-cakaj');
      if (dalej) dalej.hidden = true;
      if (sleduj) sleduj.disconnect();
      clanok.dispatchEvent(new CustomEvent('wasg-odkryte'));
    };
    // Výška viditeľného začiatku (px od vrchu tela textu); null = nič by sa neskrylo.
    var koniec = function () {
      var hore = telo.getBoundingClientRect().top;
      var verse = telo.querySelectorAll('.vers');
      if (verse.length) {
        var n = 0, posl = null;
        for (var i = 0; i < verse.length; i++) {
          posl = verse[i]; n++;
          var dalsi = verse[i + 1];
          if (n >= 4 || (n >= 3 && (!dalsi || dalsi.parentNode !== posl.parentNode))) break;
        }
        return posl === verse[verse.length - 1] ? null : posl.getBoundingClientRect().bottom - hore;
      }
      var odseky = telo.querySelectorAll(':scope > p'), zostava = 4;
      for (var j = 0; j < odseky.length; j++) {
        var p = odseky[j], cs = getComputedStyle(p), r = p.getBoundingClientRect();
        var lh = parseFloat(cs.lineHeight) || 1.55 * parseFloat(cs.fontSize);
        var riadky = Math.round(r.height / lh);
        if (riadky > zostava || (riadky === zostava && j < odseky.length - 1)) return r.top - hore + zostava * lh;
        zostava -= riadky;
        if (zostava <= 0) return null;
      }
      return null;
    };
    var nastav = function () {
      if (!clanok.classList.contains('vysek-zatvorene')) return;
      var y = koniec();
      if (y === null) odkry();
      else obal.style.setProperty('--vysek', Math.ceil(y) + 'px');
    };
    if (!telo || !dalej || /[?&]z=upozornenie/.test(location.search)) odkry();
    else {
      clanok.classList.add('vysek-zatvorene');
      dalej.hidden = false;
      nastav();
      if (window.ResizeObserver) { sleduj = new ResizeObserver(nastav); sleduj.observe(telo); }
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(nastav);
      dalej.querySelector('button').addEventListener('click', odkry);
    }
  }

  // V aplikácii s internetom si zariadenie uloží dni okolo dneška, aby šli otvoriť aj bez pripojenia.
  if (aplikacia && navigator.onLine && window.caches && kalOd && kalDo) {
    var dni = ['/sk/dnes/'];
    for (var i = -dozadu; i <= 7; i++) {
      var x = pridajDni(dnes, i);
      if (x >= kalOd && x <= kalDo) dni.push('/sk/den/' + x + '/');
    }
    caches.open('hock-stranky').then(function (c) {
      return Promise.all(dni.map(function (u) {
        return c.match(location.origin + u).then(function (uz) {
          if (uz && u !== '/sk/dnes/') return;
          return fetch(u, { cache: 'no-cache' }).then(function (r) {
            if (r.ok && !r.redirected) return c.put(location.origin + u, r);
          });
        }).catch(function () {});
      }));
    }).catch(function () {});
  }

  // Čítanie bez internetu.
  if ('serviceWorker' in navigator) {
    if (rezim === 'vsade' || aplikacia) {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    } else {
      // Režim „len v aplikácii“: v prehliadači sa skoršie kópie zmažú.
      navigator.serviceWorker.getRegistrations().then(function (r) {
        r.forEach(function (x) { x.unregister(); });
      }).catch(function () {});
      if (window.caches) caches.keys().then(function (k) {
        k.filter(function (n) { return n.indexOf('hock-') === 0; }).forEach(function (n) { caches.delete(n); });
      }).catch(function () {});
    }
  }

  // Pridanie na plochu: Chrome a Edge ponúknu vlastné okno; ukáže sa len tlačidlo na stránke
  // „Pridať na plochu“, nie lišta na každej stránke.
  var vyzva = null;
  function ukaz(trieda, ano) {
    document.querySelectorAll('.' + trieda).forEach(function (el) { el.hidden = !ano; });
  }
  if (aplikacia) ukaz('instalacia-hotovo', true);
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    vyzva = e;
    ukaz('instalacia', true);
  });
  window.addEventListener('appinstalled', function () {
    vyzva = null;
    ukaz('instalacia', false);
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-akcia=instalovat]');
    if (!b || !vyzva) return;
    vyzva.prompt();
    vyzva.userChoice.then(function () { vyzva = null; ukaz('instalacia', false); });
  });

  // Stránka „Ste offline“: zoznam textov uložených v zariadení (podľa čísla).
  var ulozene = document.querySelector('.ulozene');
  if (ulozene && window.caches) {
    caches.open('hock-stranky').then(function (c) {
      return c.keys().then(function (kluce) {
        var texty = kluce.filter(function (r) {
          return /^\/sk\/texty\/[^/]+\/$/.test(new URL(r.url).pathname);
        });
        return Promise.all(texty.map(function (r) {
          return c.match(r).then(function (o) { return o.text(); }).then(function (html) {
            var nazov = (html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '';
            var cislo = (html.match(/class="listovanie-cislo"[^>]*>(\d+)</) || [])[1];
            var pomocny = document.createElement('textarea');
            pomocny.innerHTML = nazov.replace(/\s+–\s+[^–]*$/, '').trim();
            return { url: new URL(r.url).pathname, nazov: pomocny.value, cislo: cislo ? parseInt(cislo, 10) : 1e9 };
          });
        }));
      });
    }).then(function (texty) {
      if (!texty.length) return;
      texty.sort(function (a, b) { return a.cislo - b.cislo || a.nazov.localeCompare(b.nazov, 'sk'); });
      var zoznam = ulozene.querySelector('.ulozene-zoznam');
      // Rovnaký zápis ako obsah (casti/zoznam-textov.njk): názov, bodky, číslo.
      texty.forEach(function (t) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = t.url;
        [['obsah-nazov', t.nazov], ['obsah-bodky', ''], ['obsah-cislo', t.cislo < 1e9 ? String(t.cislo) : '']].forEach(function (x) {
          var s = document.createElement('span');
          s.className = x[0];
          s.textContent = x[1];
          if (x[0] === 'obsah-bodky') s.setAttribute('aria-hidden', 'true');
          a.appendChild(s);
        });
        li.appendChild(a);
        zoznam.appendChild(li);
      });
      ulozene.hidden = false;
    }).catch(function () {});
  }
  // Upozornenia na text dňa (stránka /sk/upozornenia/, server api/odber.php; ako na sobrane.sk).
  // Zvolený čas si aplikácia pamätá aj v zariadení (localStorage), aby ho ukázala pri ďalšom otvorení.
  var upoz = document.querySelector('.upoz');
  function citaj(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function uloz(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function upozStav(t) { var el = upoz.querySelector('.stav'); if (el) el.textContent = t; }
  function b64uNaBajty(s) {
    var b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
    var a = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    return a;
  }
  function posliOdber(sub, cas) {
    return fetch('/api/odber.php', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ akcia: 'prihlasit', odber: sub.toJSON(), cas: cas, zona: Intl.DateTimeFormat().resolvedOptions().timeZone })
    }).then(function (r) { if (!r.ok) throw new Error('server'); });
  }
  function upozZobraz(zapnute) {
    upoz.querySelector('[data-akcia=upoz-zapnut]').hidden = zapnute;
    upoz.querySelector('[data-akcia=upoz-ulozit]').hidden = !zapnute;
    upoz.querySelector('[data-akcia=upoz-vypnut]').hidden = !zapnute;
  }
  if (upoz) {
    var podpora = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
    var casPole = upoz.querySelector('input[type=time]');
    casPole.value = citaj('hock-upoz-cas') || '07:00';
    if (!podpora || !aplikacia) {
      upoz.querySelector('.tlacidla').hidden = true;
      upozStav(!aplikacia
        ? 'Upozornenia fungujú v aplikácii pridanej na plochu. Pridajte si web na plochu a otvorte túto stránku tam.'
        : 'Tento prehliadač upozornenia nepodporuje.');
    } else {
      navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) {
        upozZobraz(!!sub && Notification.permission === 'granted');
        if (sub) upozStav('Upozornenia sú zapnuté. Text príde každý deň o ' + casPole.value + '.');
      });
      upoz.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-akcia]');
        if (!b) return;
        var a = b.getAttribute('data-akcia');
        var cas = casPole.value || '07:00';
        if (a === 'upoz-zapnut' || a === 'upoz-ulozit') {
          upozStav('Chvíľku…');
          Notification.requestPermission().then(function (p) {
            if (p !== 'granted') throw new Error('povolenie');
            return navigator.serviceWorker.ready;
          }).then(function (reg) {
            return reg.pushManager.getSubscription().then(function (sub) {
              if (sub) return sub;
              return fetch('/api/odber.php?kluc').then(function (r) { return r.json(); }).then(function (d) {
                return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uNaBajty(d.kluc) });
              });
            });
          }).then(function (sub) { return posliOdber(sub, cas); }).then(function () {
            uloz('hock-upoz-cas', cas);
            upozZobraz(true);
            upozStav('Upozornenia sú zapnuté. Text príde každý deň o ' + cas + '.');
          }).catch(function (err) {
            upozStav(err && err.message === 'povolenie'
              ? 'Upozornenia nie sú povolené. Povoliť ich môžete v nastaveniach telefónu pri aplikácii Poetické texty.'
              : 'Nepodarilo sa to. Skúste to prosím neskôr.');
          });
        } else if (a === 'upoz-vypnut') {
          navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) {
            if (!sub) return;
            var endpoint = sub.endpoint;
            return sub.unsubscribe().then(function () {
              return fetch('/api/odber.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ akcia: 'odhlasit', endpoint: endpoint }) });
            });
          }).then(function () { upozZobraz(false); upozStav('Upozornenia sú vypnuté.'); })
            .catch(function () { upozStav('Nepodarilo sa to. Skúste to prosím neskôr.'); });
        }
      });
    }
  }
})();
