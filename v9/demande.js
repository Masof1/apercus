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
    return !fort && (BE(n) || /^[67]\d{8}$/.test(n)); /* 0 oublié */
  }
  /* 1. Un numéro belge ou français entier, avec ses séparateurs, cherché avant tout : « 0470/12.10.45 » n'est pas une date.
     Ce qui suit doit être autre chose que la suite du numéro : du texte, un horaire, une date, un second numéro. */
  var ENTIERS = ['(?:(?:\\+|00)32\\s?(?:\\(0\\))?\\s?|0)4[5-9](?:[\\s./–-]{0,3}\\d){7}', '(?:(?:\\+|00)32\\s?(?:\\(0\\))?\\s?|0)(?!4[5-9])[1-9](?:[\\s./–-]{0,3}\\d){7}', '(?:(?:\\+|00)33\\s?(?:\\(0\\))?\\s?|0)[1-9](?:[\\s./–-]{0,3}\\d){8}'];
  var HEURE = '\\d{1,2}\\s?(?:[hu]\\d{0,2}(?![\\da-z])|heures?|uur|:\\d\\d)';
  var APRES = new RegExp('^(?:' + HEURE + '|\\d{1,2}(?:[.:hu]\\d{0,2})?\\s?(?:[-–]|à)\\s?\\d{1,2}[.:hu]|\\d{1,2}[/.-]\\d{1,2}[/.-]\\d{2,4}|(?:\\+|00|0[1-9])(?:[\\s./–-]*\\d){7})', 'i');
  function entier(t) {
    for (var k = 0; k < ENTIERS.length; k++) {
      var r = new RegExp('(^|[^\\d+])(' + ENTIERS[k] + ')(?!\\d)', 'g'), m;
      while ((m = r.exec(t))) {
        var suite = t.slice(m.index + m[0].length), q = suite.replace(/^[\s.\/–-]+/, '');
        var heure = /^\s?(?:[hu]\d{0,2}(?![\da-z])|heures?|uur|:\d\d)/i.test(suite); /* « …56 9h » : ce 9 est une heure */
        if (!heure && !/^\d\d[\/.-]\d\d[\/.-]20\d\d(?!\d)/.test(m[2]) && (!/^[\d+]/.test(q) || APRES.test(q)) && joignable(m[2], true)) return m[2];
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
    var mail = '', tel = '', reste = v.replace(/[^\s,;:<>()\/]*@[^\s,;:<>()\/]*/g, function (x) { x = x.replace(/^[.'-]+|[.'-]+$/g, ''); if (!mail && MAIL.test(x)) mail = x; return ' ; '; });
    reste = reste.replace(/(?:\bBE|\bTVA)[\s:]*[01]\d{3}[.\s]?\d{3}[.\s]?\d{3}(?!\d)/gi, ' ; '); /* numéro d'entreprise */
    /* « +32 (65) 23 45 67 », « +32 (065) … » : l'indicatif de zone sort des parenthèses. Un « 00 32 » au milieu d'un numéro n'est pas un indicatif. */
    reste = reste.replace(/((?:\+|\b00)\s?\d{2,3}\)?[\s.\/–-]*(?:\(0\)[\s.\/–-]*)?)\((?!0\))\s?0?(\d{1,3})\s?\)/g, function (tout, pays, z, i, s) { return pays[0] === '0' && /\d[\s.\/–-]*$/.test(s.slice(0, i)) ? tout : pays + z; });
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
  var issue = '', comptee = '', douteux = '';
  /* Un numéro tiré au sort par visite (cet onglet) : le service sait qu'une demande changée est la suite de la précédente. « Recommencer » en tire un autre. */
  var sac = { lire: function (k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }, ecrire: function (k, v) { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* stockage refusé : la page marche sans */ } } };
  function tirer() { var a = new Uint8Array(10); if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a); else for (var i = 0; i < 10; i++) a[i] = Math.random() * 256; return 'v' + [].map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  var visite = sac.lire('mf-visite') || tirer(); sac.ecrire('mf-visite', visite);
  MF.nouvelleVisite = function () { visite = tirer(); sac.ecrire('mf-visite', visite); douteux = ''; };
  /* « Reçu » survit à un rechargement, une demi-heure : sans lui, le visiteur renverrait */
  MF.recu = function (k, v) { if (v !== undefined) { sac.ecrire('mf-recu-' + k, v && { t: Date.now(), v: v }); return v; } var r = sac.lire('mf-recu-' + k); return r && Date.now() - r.t < 18e5 && r.t <= Date.now() + 1000 ? r.v : null; };
  function un(corps) {
    var ctl = 'AbortController' in window ? new AbortController() : null, minuterie = setTimeout(function () { if (ctl) ctl.abort(); }, 12000), coupe = navigator.onLine === false;
    return fetch(SERVICE, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: corps, signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json().then(function (j) {
        if (r.ok && j.ok === true) return 'oui';
        return !j.raison || j.raison === 'incertain' || j.raison === 'encours' ? 'doute' : r.status === 429 ? 'trop' : j.raison === 'contact' ? 'contact' : r.status < 500 ? 'refus' : 'non';
      }); }).catch(function () { return coupe ? 'coupe' : 'doute'; }) /* « coupe » : pas de connexion au départ, rien n'a pu partir */
      .then(function (e) { clearTimeout(minuterie); return e; });
  }
  /* rend vrai ou faux ; MF.rate sait s'il y a un doute */
  MF.envoyer = function (donnees) {
    donnees.page = location.pathname + location.search; donnees.visite = visite;
    var corps = JSON.stringify(donnees);
    return un(corps).then(function (e) {
      if (!/^(non|doute|coupe)$/.test(e)) return e;
      return new Promise(function (r) { setTimeout(r, 1500); }).then(function () { return un(corps); }).then(function (f) { return f !== 'oui' && e === 'doute' ? e : f === 'coupe' ? e : f; }); /* le premier essai est peut-être arrivé : le doute reste */
    }).then(function (e) {
      if (e !== 'oui' && douteux === corps) e = 'doute'; if (e === 'doute') douteux = corps;
      issue = e;
      if (e === 'oui' && comptee !== corps) { comptee = corps; d.dispatchEvent(new CustomEvent('mf-demande', { detail: donnees.type })); }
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
  MF.rate = function (zone, texte) {
    zone.innerHTML = '<p>' + (issue === 'doute' ? '<b>La confirmation n’arrive pas.</b> Votre demande est peut-être partie. Pour être sûr, envoyez-la aussi ici&nbsp;:' : issue === 'trop' ? '<b>Trop d’envois en peu de temps.</b> Celui-ci n’est pas parti. Votre message est déjà écrit&nbsp;:' : issue === 'contact' ? '<b>Ce numéro ou ce mail n’est pas passé.</b> Vérifiez-le, ou envoyez votre message ici&nbsp;:' : '<b>L’envoi n’a pas marché.</b> Votre message est déjà écrit&nbsp;:') + '</p><div class="lead-issues"><a class="js-rate-wa" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#lg-whatsapp"/></svg>L’envoyer sur WhatsApp</a><a href="tel:+32489993611">Appeler le 0489&nbsp;99&nbsp;36&nbsp;11</a></div>';
    d.querySelectorAll('.piege').forEach(function (x) { x.value = ''; }); /* rempli par un gestionnaire de mots de passe : le prochain essai passe */
    zone.querySelector('.js-rate-wa').href = MF.wa(texte); zone.hidden = false; MF.montrer(zone);
  };
  MF.erreur = function (champ, zone, texte) {
    champ.setAttribute('aria-invalid', 'true'); champ.closest('.champ').classList.add('faux');
    zone.textContent = texte; zone.hidden = false; champ.focus({ preventScroll: true }); MF.montrer(zone);
  };
  MF.propre = function (f) {
    f.querySelectorAll('.faux').forEach(function (x) { x.classList.remove('faux'); });
    f.querySelectorAll('[aria-invalid]').forEach(function (x) { x.removeAttribute('aria-invalid'); });
    f.querySelectorAll('.err,.rate').forEach(function (x) { x.hidden = true; });
  };
})();
