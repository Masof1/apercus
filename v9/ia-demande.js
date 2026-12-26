/* 23/12 · Une vraie demande part de la page (maquette, « Je veux ce site », rappel).
   SERVICE : cash/marque/site/relais-demande, un mail à mathys@mfgraphic.be. En local, le serveur d'essai répond à sa place.
   Tant qu'il ne répond pas « ok », la page ne dit jamais « Reçu » : elle propose WhatsApp, message déjà rempli, ou l'appel.
   Elle ne dit « pas marché » que si rien n'est parti. Le service corrigé (version 2) doit être en place avant cette page. */
(function () {
  var SERVICE = /^(127\.0\.0\.1|localhost)$/.test(location.hostname) ? '/demande' : 'https://crm.mfgraphic.be/demande', d = document;
  var MF = window.MF = {};

  /* Ce qu'on peut vraiment joindre. Même règle de mail que le service : ce qui passe ici passe là-bas. */
  var MAIL = /^[A-Za-z0-9._%+'-]{1,64}@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,24}$/;
  var BE = function (n) { return /^4[5-9]\d{7}$/.test(n) || /^(?!4[5-9])[1-9]\d{7}$/.test(n); }; /* sans le 0 : GSM à 9 chiffres, fixe à 8 */
  var FR = function (n) { return /^[1-9]\d{8}$/.test(n); };
  /* fort : écrit avec son 0 ou son indicatif ; sinon seulement si le champ ne contient que lui */
  function joignable(t, fort) {
    var n = t.replace(/\(0\)/g, '').replace(/[^\d+]/g, ''), plus = /^(\+|00(?!0))/.test(n), m; n = n.replace(/^\+|^00(?!0)/, '');
    if (!/^\d+$/.test(n) || /^0*(\d)\1*$/.test(n) || /0{7}$/.test(n) || /^0?12345678(90?)?$/.test(n)) return false; /* 0000…, 0470 00 00 00, 0123456789 */
    if (plus || !fort) {
      if ((m = /^32(0?)(.*)$/.exec(n)) && BE(m[2])) return true;
      if ((m = /^33(0?)(.*)$/.exec(n)) && FR(m[2])) return true;
      if (/^352(6\d{8}|[2-9]\d{4,7})$/.test(n)) return true;
    }
    if (plus) return !/^(0|32|33|352)/.test(n) && /^\d{8,14}$/.test(n); /* autre pays ; 14 au plus, comme le service */
    if (n[0] === '0') return BE(n.slice(1)) || FR(n.slice(1));
    /* Une date AAAAMMJJ ressemble à un fixe sans son 0. */
    m = /^(20\d\d)(0[1-9]|1[012])(\d\d)$/.exec(n);
    if (m && +m[3] && +m[3] <= new Date(Date.UTC(+m[1], +m[2], 0)).getUTCDate()) return false;
    return !fort && (BE(n) || /^[67]\d{8}$/.test(n)); /* 0 oublié */
  }
  /* Écarter seulement les suites sans chiffres à la suite, sauf début d'un autre numéro. */
  var DATE_COURTE = '(?:0?[1-9]|[12]\\d|3[01])/(?:0?[1-9]|1[0-2])';
  var HORAIRE = '(?:[01]?\\d|2[0-4])[.:h][0-5]\\d';
  function suite(motif) {
    return new RegExp('(^|[^\\d+])' + motif + '(?:(?: ?[/–-] ?| )' + motif + ')+(?:(?![ ./–-]*\\d)|(?= [0+](?:[ ()./–-]*\\d){7}))', 'gi');
  }
  var DATES = suite(DATE_COURTE), PLAGES = suite(HORAIRE + ' ?[-–] ?' + HORAIRE);
  /* 1. Un numéro belge ou français entier, avec ses séparateurs : « 0470/12.10.45 » n'est pas une date.
     Ce qui suit doit être autre chose que la suite du numéro : du texte, un horaire, une date, un second numéro. */
  var ENTIERS = ['(?:(?:\\+|00)32\\s?(?:\\(0\\))?\\s?|0)4[5-9](?:[\\s./–-]{0,3}\\d){7}', '(?:(?:\\+|00)32\\s?(?:\\(0\\))?\\s?|0)(?!4[5-9])[1-9](?:[\\s./–-]{0,3}\\d){7}', '(?:(?:\\+|00)33\\s?(?:\\(0\\))?\\s?|0)[1-9](?:[\\s./–-]{0,3}\\d){8}'];
  var HEURE = '\\d{1,2}\\s?(?:[hu]\\d{0,2}(?![\\da-z])|heures?|uur|:\\d\\d)';
  var APRES = new RegExp('^(?:' + HEURE + '|\\d{1,2}(?:[.:hu]\\d{0,2})?\\s?(?:[-–]|à)\\s?\\d{1,2}\\s?[.:hu]|\\d{1,2}[/.-]\\d{1,2}[/.-]\\d{2,4}|(?:\\+|00|0[1-9])(?:[\\s./–-]*\\d){7})', 'i');
  var HEURE_COURTE = '(?:0?[1-9]|1\\d|2[0-4])';
  var DATE_HEURE = new RegExp('(^|[^\\d])' + DATE_COURTE.replace('/', '[/.-]') + '[/.-]20\\d\\d (?:' + HORAIRE + '|' + HEURE + '|' + HEURE_COURTE + ' ?[-–] ?' + HEURE_COURTE + ')(?!\\d)', 'gi');
  var DATE_AN_COURT = new RegExp('(^|[^\\d])' + DATE_COURTE + '/\\d\\d ' + HORAIRE + '(?!\\d|[ ./–-]*\\d)', 'gi'); /* « 01/01/27 10.00 », barres seulement */
  var DISPO = new RegExp('^ (?:' + DATE_COURTE.replace('/', '[/.]') + '|' + HEURE_COURTE + ' ?[-–] ?' + HEURE_COURTE + ')(?![ ./–-]*\\d)');
  function entier(t) {
    for (var k = 0; k < ENTIERS.length; k++) {
      var r = new RegExp('(^|[^\\d+])(' + ENTIERS[k] + ')(?!\\d)', 'g'), m;
      while ((m = r.exec(t))) {
        var suite = t.slice(m.index + m[0].length), q = suite.replace(/^[\s.\/–-]+/, '');
        var heure = /^\s?(?:[hu]\d{0,2}(?![\da-z])|heures?|uur|:\d\d)/i.test(suite); /* « …56 9h » : ce 9 est une heure */
        if (!heure && !/^\d\d[\/.-]\d\d[\/.-]20\d\d(?!\d)/.test(m[2]) && (!/^[\d+]/.test(q) || APRES.test(q) || DISPO.test(suite)) && joignable(m[2], true)) return m[2];
        r.lastIndex = m.index + 1;
      }
    }
    return '';
  }
  /* 2. Sinon : dates et horaires retirés, on regarde ce qui reste (autres pays, écritures rares) */
  function sansDates(t) {
    return t.replace(/(^|[^\d])(?:20\d\d-\d\d-\d\d|(?:0?[1-9]|[12]\d|3[01])[\/.-](?:0?[1-9]|1[0-2])[\/.-](?:20\d\d|\d\d(?![\/.\s-]*\d)))(?!\d)/g, '$1 ; ')
      .replace(/(^|[^\d])\d{1,2}[.:hu]\d{2}\s?(?:[-–]|à|a)\s?\d{1,2}[.:hu]\d{2}(?!\d)/gi, '$1 ; ')
      .replace(/(^|[^\d\s.\/–-]\s?)\d{1,2}\s?(?:[-–]|à)\s?\d{1,2}\s?(?:[hu]\d{0,2}|heures?|uur|:\d\d)(?![\da-z])/gi, '$1 ; ')
      .replace(/(^|[^\d])\d{1,2}\s?(?:[hu]\d{0,2}|heures?|uur|:\d\d)(?![\da-z])/gi, '$1 ; ');
  }
  /* Un numéro, un mail, ou les deux, avec un prénom ou « après 18 h » à côté. fort : dans une phrase du chat, seulement un numéro sûr. */
  MF.contact = function (v, fort) {
    v = (v || '').replace(/[\u00ad\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g, '').replace(/\s+/g, ' ').trim();
    var mail = '', tel = '', reste = v.replace(/[^\s,;:<>()\/]*@[^\s,;:<>()\/]*/g, function (x, i) {
      x = x.replace(/^[.'-]+|[.'-]+$/g, '');
      /* Le tiret sépare deux coordonnées seulement si chacune se suffit. */
      var m = /^(\+?\d(?:[.-]?\d)*)-([a-z].+)$/i.exec(x);
      var avant = m && (v.slice(0, i).match(/[+\d ().\/–-]+$/) || [''])[0];
      var deux = m && MAIL.test(m[2]) && (joignable(m[1], true) || joignable(avant + m[1], true));
      if (deux) x = m[2];
      if (!mail && MAIL.test(x)) mail = x;
      return deux ? m[1] + ' ; ' : ' ; ';
    });
    reste = reste.replace(/(?:\bBE|\bTVA|\bBCE|\bKBO|\bBTW)[\s:]*(?:n[°o]\.?\s*)?[01]\d{3}[.\s]?\d{3}[.\s]?\d{3}(?!\d)/gi, ' ; '); /* numéro d'entreprise */
    /* « +32 (65) 23 45 67 », « +32 (065) … » : l'indicatif de zone sort des parenthèses. Un « 00 32 » au milieu d'un numéro n'est pas un indicatif. */
    reste = reste.replace(/((?:\+|\b00)\s?\d{2,3}\)?[\s.\/–-]*(?:\(0\)[\s.\/–-]*)?)\((?!0\))\s?0?(\d{1,3})\s?\)/g, function (tout, pays, z, i, s) { return pays[0] === '0' && /\d[\s.\/–-]*$/.test(s.slice(0, i)) ? tout : pays + z; });
    reste = reste.replace(DATE_HEURE, '$1 ; ').replace(DATE_AN_COURT, '$1 ; ').replace(PLAGES, '$1 ; ').replace(DATES, '$1 ; ');
    tel = entier(reste); reste = sansDates(reste);
    reste.split(/[^\d+().\/\s–-]+|\((?!0\))/).forEach(function (bout) {
      [[bout], bout.split('/'), bout.split(/\s[–-]\s/), bout.split(' ')].forEach(function (l) { l.forEach(function (x) { if (!tel && joignable(x, true)) tel = x; }); });
    });
    if (!tel && !fort && /^[\d\s.()\/–-]+$/.test(reste.replace(/;/g, ' ')) && joignable(reste, false)) tel = reste.replace(/;/g, ' ');
    tel = tel.replace(/^[^\d+]+|\D+$/g, '').replace(/\((?!0\))|(^|[^0])\)/g, '$1').replace(/^(\d+)\)/, '$1');
    return tel ? { type: 'tel', v: tel, mail: mail, brut: v } : mail ? { type: 'mail', v: mail, mail: '', brut: v } : null;
  };
  /* Numéro refusé : dire ce qui cloche, pas seulement « je ne reconnais pas » */
  MF.pourquoi = function (v, seul) {
    var n = (/[a-z:]/i.test(v || '') ? sansDates(v) : v || '').replace(/\D/g, ''), ex = ' Exemple : 0470 12 34 56.';
    if (/^04[5-9]/.test(n) && n.length > 5 && n.length < 14 && n.length !== 10 && !/@/.test(v)) return 'Ce numéro a ' + n.length + ' chiffres, un GSM en a 10.' + ex;
    return (seul ? 'Je ne reconnais pas ce numéro.' : 'Je ne reconnais pas ce numéro ou ce mail.') + ex;
  };
  /* Jamais un émoji coupé en deux : l'adresse WhatsApp et le service les refusent */
  MF.couper = function (t, n) { return Array.from(t || '').slice(0, n).join(''); };

  /* Quand Mathys répond : heure de Belgique, « demain » le soir, et jamais un jour férié belge */
  function ferie(a, m, j) {
    var x = a % 19, b = a / 100 | 0, c = a % 100, h = (19 * x + b - (b / 4 | 0) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c / 4 | 0) - h - c % 4) % 7, k = (x + 11 * h + 22 * l) / 451 | 0;
    var p = Date.UTC(a, ((h + l - 7 * k + 114) / 31 | 0) - 1, (h + l - 7 * k + 114) % 31 + 1), ecart = Math.round((Date.UTC(a, m - 1, j) - p) / 864e5);
    return ['1/1', '1/5', '21/7', '15/8', '1/11', '11/11', '25/12'].indexOf(j + '/' + m) >= 0 || ecart === 1 || ecart === 39 || ecart === 50; /* lundi de Pâques, Ascension, lundi de Pentecôte */
  }
  function ici() {
    var t = new Date(), r = { year: t.getFullYear(), month: t.getMonth() + 1, day: t.getDate(), hour: t.getHours() };
    try { new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Brussels', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23' }).formatToParts(t).forEach(function (p) { if (p.type in r) r[p.type] = +p.value; }); } catch (e) { /* vieux navigateur : l'heure de l'appareil */ }
    return r;
  }
  MF.jour = function () { var t = ici(); return t.year + '-' + t.month + '-' + t.day; };
  function jour(t, k) { return Date.UTC(t.year, t.month - 1, t.day + (k || 0)); }
  function prochain(t) { /* le premier jour travaillé après aujourd'hui */
    var k = 0, x;
    do { k++; x = new Date(jour(t, k)); } while (ferie(x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate()));
    return +x;
  }
  /* La date de la réponse : aujourd'hui avant 18 h, sinon le premier jour travaillé */
  MF.annonce = function () { var t = ici(); return { q: t.hour < 18 && !ferie(t.year, t.month, t.day) ? jour(t) : prochain(t) }; };
  /* Une date se dit selon le jour où on la lit : le « demain » d'hier est « dans la journée » */
  MF.mot = function (x) { var k = Math.round((x - jour(ici())) / 864e5); return k <= 0 ? 'dans la journée' : k === 1 ? 'demain' : ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'][new Date(x).getUTCDay()]; };
  MF.quand = function () { return MF.mot(MF.annonce().q); };
  /* La maquette arrive en 24 h tous les jours, fériés compris (Mathys, 24/12). Un jour férié, ou la veille au soir, la page le dit à la place de « Je réponds samedi ». */
  function fete() {
    var t = ici(), f = ferie(t.year, t.month, t.day), x = new Date(jour(t, f ? 0 : 1)), j = x.getUTCDate() + '/' + (x.getUTCMonth() + 1);
    if (!f && (t.hour < 18 || !ferie(x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate()))) return '';
    return 'Maquette en 24\u00a0h, même ' + (j === '25/12' ? 'à Noël' : j === '1/1' ? 'au Nouvel An' : 'un jour férié');
  }
  /* La même promesse partout sur la page, tenue à jour si l'onglet reste ouvert. Page IA et visiteur venu de sa maquette : il s'agit d'un appel, le jour de la réponse reste. */
  var promesses = [].filter.call(d.querySelectorAll('.moi-t span,.contact-s,#quand'), function (e) { return /dans la journée/.test(e.textContent); })
    .map(function (e) { var n = e.lastChild; return { n: n, t: n.nodeValue }; });
  MF.promettre = function () {
    MF.dite = MF.annonce(); var q = MF.mot(MF.dite.q), s = d.querySelector('.p-site') && !d.documentElement.dataset.venu ? fete() : '';
    d.querySelectorAll('[data-jour]').forEach(function (e) { e.textContent = MF.mot(+e.dataset.jour); });
    promesses.forEach(function (p) { p.n.nodeValue = s || p.t.replace('dans la journée', q); });
  };
  MF.promettre(); d.addEventListener('visibilitychange', MF.promettre); setInterval(MF.promettre, 6e4);

  /* Envoi. Trois issues : « oui » (le service a confirmé), « non » (il a refusé, rien n'est parti), « doute » (la réponse s'est perdue).
     Sans réponse claire, la page renvoie une fois la même demande : le service la reconnaît et n'envoie pas deux mails. */
  var reference = (location.search.match(/[?&]m=([a-z0-9-]+)(&|$)/) || [])[1];
  var page = location.pathname + (reference ? '?m=' + reference : '');
  var issue = '', enRoute, cleDoute = 'mf-doute-' + page;
  var sac = { lire: function (k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }, ecrire: function (k, v) { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* stockage refusé : la page marche sans */ } } };
  /* Effacer aussi les coordonnées des autres pages, à échéance et au réveil de l'onglet. */
  var delais = {};
  function valide(r) { return r && Date.now() - r.t < 18e5 && r.t <= Date.now() + 1000; }
  function surveiller(k) {
    var r = sac.lire(k);
    clearTimeout(delais[k]);
    if (k === 'mythi-chat-v2' && r && Array.isArray(r.d) && !valide(r)) {
      /* Un message récent ne prolonge pas les coordonnées du précédent. */
      var reprise = r.d[r.r];
      if (r.t === undefined) r.d.forEach(function (m) { m.t = Date.now(); }); /* ancien fil sans date */
      r.d = r.d.filter(valide); r.r = r.d.indexOf(reprise);
      if (r.d.length) { r.t = r.d[0].t; sac.ecrire(k, r); }
    }
    if (!valide(r)) { sac.ecrire(k, null); return null; }
    delais[k] = setTimeout(function () { surveiller(k); }, r.t + 18e5 - Date.now());
    return r;
  }
  function purger() {
    try { Object.keys(sessionStorage).forEach(function (k) { if (/^mf-(recu-|doute-)|^mythi-chat-v2$/.test(k)) surveiller(k); }); } catch (e) {}
  }
  MF.stocker = function (k, r) { if (r && !r.t) r.t = Date.now(); sac.ecrire(k, r); surveiller(k); };
  purger(); d.addEventListener('visibilitychange', purger); window.addEventListener('pageshow', purger);
  function tirer() { var a = new Uint8Array(10); if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a); else for (var i = 0; i < 10; i++) a[i] = Math.random() * 256; return 'v' + [].map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  /* Un nouvel onglet peut copier sessionStorage. Le carnet n'y passe qu'entre deux pages. */
  var visites;
  function reprendre() {
    visites = sac.lire('mf-visite') || {};
    sac.ecrire('mf-visite', null);
    Object.keys(visites).forEach(function (k) { if (!valide(visites[k])) delete visites[k]; });
    var r = sac.lire(cleDoute);
    if (!visites[page] && valide(r) && r.v && valide(r.v.visite)) visites[page] = r.v.visite;
  }
  reprendre();
  window.addEventListener('pageshow', function (e) { if (e.persisted) reprendre(); });
  /* Au départ, même une requête encore en vol a pu arriver. Le rappel garde son contenu exact pour un réessai. */
  var douteux = sac.lire(cleDoute);
  function douter(v) { douteux = v && { v: v }; MF.stocker(cleDoute, douteux); }
  window.addEventListener('pagehide', function () { sac.ecrire('mf-visite', visites); });
  MF.nouvelleVisite = function () { delete visites[page]; douter(null); };
  /* « Reçu » survit à un rechargement, une demi-heure : sans lui, le visiteur renverrait */
  MF.doute = function () { return valide(douteux) ? douteux.v : null; };
  MF.saisieDoute = function (saisie, wa, n, travail) {
    var u = MF.doute();
    if (!u || enRoute) return;
    u.brouillon = { saisie: saisie, wa: wa, n: n, travail: travail };
    MF.stocker(cleDoute, douteux);
  };
  /* « Recommencer » : la demande peut-être partie garde son identifiant, plus jamais son contenu. */
  MF.oublierColis = function () { if (MF.doute()) { delete douteux.v.colis; MF.stocker(cleDoute, douteux); } };
  MF.recu = function (k, v) {
    k = 'mf-recu-' + k;
    if (v !== undefined) { MF.stocker(k, v && { v: v }); return v; }
    var r = surveiller(k); return r && r.v;
  };
  /* Une demande et ses corrections comptent une fois, rechargement compris */
  function compter(donnees, corps) {
    for (var i = 0, h = 7; i < corps.length; i++) h = (h * 31 + corps.charCodeAt(i)) | 0; /* sans clé : une empreinte, jamais le contenu */
    var c = donnees.cle || 'c' + h, l = MF.recu('compte') || [];
    if (l.indexOf(c) >= 0) return;
    MF.recu('compte', l.concat(c).slice(-9));
    d.dispatchEvent(new CustomEvent('mf-demande', { detail: donnees.type }));
  }
  MF.issue = function () { return issue; }; /* « contact » : le service refuse ce numéro ou ce mail */
  function un(corps, arret) {
    if (arret && arret.fini) return Promise.resolve('doute');
    var ctl = arret ? arret.ctl : 'AbortController' in window ? new AbortController() : null, minuterie = setTimeout(function () { if (ctl) ctl.abort(); }, 12000), coupe = navigator.onLine === false; /* connexion perdue : sans coupure, rien ne repartirait et le bouton resterait bloqué */
    return fetch(SERVICE, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: corps, keepalive: corps.length < 15000 /* le navigateur refuse au-delà de 64 Ko */, signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json().then(function (j) {
        if (r.ok && j.ok === true) return 'oui';
        return !j.raison || j.raison === 'incertain' || j.raison === 'encours' || r.status > 499 && !/^(envoi|occupe)$/.test(j.raison) ? 'doute' : r.status === 429 ? 'trop' : j.raison === 'contact' ? 'contact' : r.status < 500 ? 'refus' : 'non';
      }, function () { return 'doute'; }); /* réponse illisible : le service a pu tout recevoir, même si le réseau se dit coupé */ }).catch(function () { return coupe ? 'coupe' : 'doute'; }) /* « coupe » : pas de connexion au départ, rien n'a pu partir */
      .then(function (e) { clearTimeout(minuterie); return e; });
  }
  /* rend vrai ou faux ; MF.rate sait s'il y a un doute.
     arret : envoi de fond, suivi par la page qui l'appelle. Il ne touche ni au doute ni à la visite en cours ; arret.couper() l'arrête sans second essai. */
  MF.envoyer = function (donnees, wa, zone, nombre, arret) {
    donnees.page = location.pathname + location.search;
    /* Changer de contact corrige la demande. Changer de commerce en ouvre une autre, même après « Corriger ». */
    var commerce = (donnees.commerce || '').trim().replace(/\s+/g, ' ').toLowerCase();
    if (arret) {
      arret.ctl = 'AbortController' in window ? new AbortController() : null;
      arret.couper = function () { arret.fini = true; if (arret.ctl) arret.ctl.abort(); if (arret.reveil) arret.reveil(); };
      donnees.visite = donnees.visite || tirer();
      var suite = JSON.stringify(donnees);
      return un(suite, arret).then(function (e) {
        if (arret.fini || !/^(non|doute|coupe)$/.test(e)) return e;
        return new Promise(function (r) { arret.reveil = r; setTimeout(r, 1500); }).then(function () { if (arret.ctl && !arret.fini) arret.ctl = new AbortController(); return un(suite, arret); });
      }).then(function (e) { arret.issue = e; if (e === 'oui') compter(donnees, suite); return e === 'oui'; });
    }
    var visite = visites[page];
    if (!visite || visite.type !== donnees.type || visite.commerce !== commerce) {
      visites[page] = visite = { t: Date.now(), type: donnees.type, commerce: commerce, id: tirer() };
    }
    visite.t = Date.now(); donnees.visite = visite.id;
    enRoute = { n: donnees.commerce, saisie: donnees.saisie || donnees.contact, wa: wa, type: donnees.type,
      travail: donnees.conversation && donnees.conversation.length ? '' : donnees.travail };
    if (donnees.type === 'rappel') { enRoute.colis = donnees; enRoute.nombre = nombre; }
    /* Le téléphone peut fermer l’onglet sans pagehide. Garder le doute précédent à l’écran. */
    enRoute.visite = { t: visite.t, type: visite.type, commerce: commerce, id: visite.id };
    MF.stocker(cleDoute, { v: enRoute });
    /* Un secours pour les deux essais, avant 8 s. L'envoi continue : un « oui » tardif le remplace. */
    var corps = JSON.stringify(donnees), secours = zone && setTimeout(function () { MF.rate(zone, wa); }, 7600);
    return un(corps).then(function (e) {
      if (!/^(non|doute|coupe)$/.test(e)) return e;
      return new Promise(function (r) { setTimeout(r, 1500); }).then(function () { return un(corps); }).then(function (f) { return f !== 'oui' && e === 'doute' ? e : f === 'coupe' ? e : f; }); /* le premier essai est peut-être arrivé : le doute reste */
    }).then(function (e) {
      clearTimeout(secours);
      if (zone && e === 'oui') zone.hidden = true;
      /* Le refus d'une correction ne dit rien du premier envoi. */
      if (e === 'oui') douter(null);
      else if (e === 'doute') douter(enRoute);
      else if (MF.doute()) {
        /* La correction refusée reste celle de l'écran : un rechargement ne ramène pas l'ancien numéro. */
        douteux.v.brouillon = { saisie: enRoute.saisie, wa: wa, n: enRoute.n, travail: enRoute.travail };
        if (douteux.v.visite) visites[page] = douteux.v.visite;
        MF.stocker(cleDoute, douteux);
      }
      else douter(null);
      enRoute = null;
      issue = e;
      if (e === 'oui') compter(donnees, corps);
      return e === 'oui';
    });
  };

  /* Petit écran, clavier ouvert : ce qui vient d'apparaître doit se voir */
  MF.montrer = function (el) {
    requestAnimationFrame(function () {
      var r = el.getBoundingClientRect(), haut = window.visualViewport ? visualViewport.height : innerHeight;
      if (r.bottom > haut - 12 || r.top < 80) scrollBy({ top: r.bottom > haut - 12 ? Math.min(r.bottom - haut + 24, r.top - 90) : r.top - 90, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
  };

  MF.wa = function (t) { return 'https://wa.me/32489993611?text=' + encodeURIComponent(t); };

  /* Bouton pendant l'envoi : même largeur, « Envoi… », un seul départ */
  MF.occupe = function (b, oui) {
    var l = b.querySelector('.js-lab') || b;
    if (oui) { b.style.minWidth = b.offsetWidth + 'px'; b.dataset.lab = l.textContent; l.textContent = 'Envoi…'; b.minuterie = setTimeout(function () { l.textContent = 'Un instant…'; }, 4000); } else { clearTimeout(b.minuterie); l.textContent = b.dataset.lab; b.style.minWidth = ''; }
    b.setAttribute('aria-busy', oui); b.classList.toggle('part', oui);
    d.querySelectorAll(oui ? '.lead .champ input,#numero,#diagnostic:not(.mc-on) #tache' : '.lead .champ input,#numero,#tache').forEach(function (x) { x.readOnly = oui; }); /* ce qui est à l'écran est ce qui part */
  };

  /* Envoi raté ou sans confirmation : rien n'est perdu, la demande part autrement */
  MF.rate = function (zone, texte, discret) {
    var refus = !enRoute && MF.doute() && /^(trop|contact|refus|non|coupe)$/.test(issue);
    var nouveau = issue === 'contact' ? "<b>Ce numéro ou ce mail n’est pas passé.</b> Votre demande précédente est peut-être partie. Vérifiez-le, ou envoyez votre message ici&nbsp;:" : "<b>Ce nouvel envoi n’est pas passé.</b> Votre demande précédente est peut-être partie. Pour être sûr, envoyez votre message ici&nbsp;:";
    zone.innerHTML = '<p>' + (refus ? nouveau : enRoute || !issue || issue === 'doute' ? '<b>La confirmation n’arrive pas.</b> Votre demande est peut-être partie. Pour être sûr, envoyez-la aussi ici&nbsp;:' : issue === 'trop' ? '<b>Trop d’envois en peu de temps.</b> Celui-ci n’est pas parti. Votre message est déjà écrit&nbsp;:' : issue === 'contact' ? '<b>Ce numéro ou ce mail n’est pas passé.</b> Vérifiez-le, ou envoyez votre message ici&nbsp;:' : '<b>L’envoi n’a pas marché.</b> Votre message est déjà écrit&nbsp;:') + '</p><div class="lead-issues"><a class="js-rate-wa" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#lg-whatsapp"/></svg>L’envoyer sur WhatsApp</a><a href="tel:+32489993611">Appeler le 0489&nbsp;99&nbsp;36&nbsp;11</a></div>';
    if (!discret) d.querySelectorAll('.piege').forEach(function (x) { x.value = ''; }); /* rempli par un gestionnaire de mots de passe : le prochain essai passe */
    zone.querySelector('.js-rate-wa').href = MF.wa(texte); zone.hidden = false; if (!discret) MF.montrer(zone);
  };
  MF.erreur = function (champ, zone, texte) {
    zone.id = 'err-' + champ.id; champ.setAttribute('aria-describedby', zone.id);
    champ.setAttribute('aria-invalid', 'true'); champ.closest('.champ').classList.add('faux');
    zone.textContent = texte; zone.hidden = false; champ.focus({ preventScroll: true }); MF.montrer(zone);
  };
  MF.propre = function (f, wa) {
    f.querySelectorAll('.faux').forEach(function (x) { x.classList.remove('faux'); });
    f.querySelectorAll('[aria-invalid]').forEach(function (x) { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby'); });
    f.querySelectorAll('.err,.rate').forEach(function (x) {
      if (wa && MF.doute() && !x.hidden && x.classList.contains('rate')) x.querySelector('.js-rate-wa').href = MF.wa(wa);
      else { x.hidden = true; x.textContent = ''; }
    });
  };
})();
