/* v9 · page IA : rappel par Mathys, puces, saisie qui s'écrit seule, pile, postes, démo 23 h 12 (repris de la v8) */
(function () {
  var d = document;
  var reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* « Être rappelé par Mathys » : le numéro part de la page, avec le travail tapé et la conversation (mythi-chat.js) */
  var form = d.getElementById('diagnostic'), rappel = d.getElementById('rappel'), bR = d.getElementById('b-rappel'), num = d.getElementById('numero'), bN = d.getElementById('b-numero');
  var err = rappel.querySelector('.err'), rate = rappel.querySelector('.rate'), recu = form.querySelector('.recu-r');
  var tacheR = d.getElementById('tache'), joint = d.getElementById('joint');
  /* Ce qui part avec le numéro : la conversation si elle a commencé (jamais un brouillon), sinon le travail écrit dans le champ */
  function colis() { var conv = MF.conversation ? MF.conversation() : []; return { conv: conv, travail: d.querySelector('.mc-fil') ? (MF.travail ? MF.travail() : '') : tacheR.value.trim() }; }
  MF.majJoint = function () {
    var p = colis(), t = p.conv.length ? 'Mathys recevra aussi votre conversation avec Mythi.' : p.travail ? 'Mathys recevra aussi ce que vous avez écrit au-dessus.' : '';
    if (joint) { joint.textContent = t; joint.hidden = !t; }
  };
  tacheR.addEventListener('input', MF.majJoint);
  function ouvrirRappel(sansFocus) {
    if (!recu.hidden) return; MF.promettre(); MF.majJoint(); rappel.hidden = false; bR.setAttribute('aria-expanded', 'true');
    if (!sansFocus) { num.focus({ preventScroll: true }); MF.montrer(rappel); }
  }
  function fermerRappel() { rappel.hidden = true; bR.setAttribute('aria-expanded', 'false'); }
  window.MF.ouvrirRappel = ouvrirRappel; window.MF.fermerRappel = fermerRappel;
  /* « Recommencer » : rien de l'ancienne conversation ne reste. Une demande en cours d'envoi garde sa place, avec sa réponse. */
  MF.viderRappel = function () {
    MF.majJoint(); if (bN.classList.contains('part')) return;
    MF.nouvelleVisite(); MF.recu('rappel', null); recu.hidden = true; bR.hidden = false; fermerRappel(); num.value = ''; MF.propre(form);
  };
  /* Un numéro écrit dans la conversation : le voilà prêt dans le bon champ */
  MF.preparerRappel = function (v) { if (bN.classList.contains('part')) return false; recu.hidden = true; bR.hidden = false; MF.propre(form); num.value = v; ouvrirRappel(true); return true; };
  form.addEventListener('submit', function (e) { e.preventDefault(); ouvrirRappel(); }); /* chat pas chargé : le rappel prend le relais, rien ne part dans l'adresse */
  bR.addEventListener('click', function () {
    if (rappel.hidden) return ouvrirRappel();
    if (!bN.classList.contains('part')) fermerRappel(); /* envoi en cours : on garde sa réponse à l'écran */
  });
  function montrerRecu(c) {
    recu.innerHTML = '<svg class="recu-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><div><p class="recu-t">Reçu.</p><p>Mathys vous rappelle ' + (c.a && MF.mot ? '<span data-jour="' + c.a.q + '">' + MF.mot(c.a.q) + '</span>' : MF.quand()) + ' au <b class="nw"></b>.</p><button type="button" class="recu-c">Corriger</button></div>';
    recu.querySelector('b').textContent = c.v.replace(/ /g, '\u00a0'); rappel.hidden = true; bR.hidden = true; recu.hidden = false;
    recu.querySelector('.recu-c').addEventListener('click', function () { MF.recu('rappel', null); recu.hidden = true; bR.hidden = false; ouvrirRappel(); });
  }
  function demander() {
    if (bN.classList.contains('part')) return; MF.propre(form);
    var c = MF.contact(num.value), p = colis(), conv = p.conv, travail = p.travail;
    if (!c || c.type !== 'tel') return MF.erreur(num, err, c ? 'C’est un mail. Pour vous rappeler, il faut votre numéro.' : num.value.trim() ? MF.pourquoi(num.value, true) : 'Il me faut votre numéro pour vous rappeler.');
    while (JSON.stringify(conv).length > 24000) conv.shift(); /* le service refuse les envois trop lourds : le numéro d'abord */
    MF.occupe(bN, true); c.a = MF.dite; /* le jour annoncé au clic reste le même après un rechargement */
    MF.envoyer({ type: 'rappel', contact: c.v, courriel: c.mail, saisie: c.brut, travail: MF.couper(travail, 600), conversation: conv }).then(function (ok) {
      MF.occupe(bN, false);
      if (!ok) { MF.rate(rate, 'Bonjour Mathys, rappelez-moi au ' + c.brut + ' pour le diagnostic IA offert.' + (travail ? ' Ce qui me prend le plus de temps : ' + MF.couper(travail, 200) : '')); return; }
      MF.recu('rappel', c); montrerRecu(c); recu.focus({ preventScroll: true }); MF.montrer(recu);
    });
  }
  (function () { var c = MF.recu('rappel'); if (c) { num.value = c.brut; montrerRecu(c); } })(); /* rechargée après « Reçu » */
  bN.addEventListener('click', demander);
  num.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); demander(); } });
  num.addEventListener('input', function () { MF.propre(form); });
  /* « Mon diagnostic », partout sur la page : le diagnostic, c'est Mathys qui rappelle */
  d.querySelectorAll('[data-mail]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault(); ouvrirRappel(true);
      form.scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'center' }); if (recu.hidden) num.focus({ preventScroll: true });
    });
  });

  /* Puces : remplissent la saisie */
  var tache = d.getElementById('tache');
  var plus = d.querySelector('.puce-plus');
  if (plus) plus.addEventListener('click', function () { plus.parentNode.classList.add('tout'); });
  d.querySelectorAll('.heros .puce:not(.puce-plus)').forEach(function (p) {
    p.addEventListener('click', function () { arret = true; tache.value = p.textContent; MF.majJoint(); tache.focus(); });
  });

  /* Saisie qui s'écrit seule tant qu'on n'y touche pas */
  var exemples = ['Répondre aux messages WhatsApp après la fermeture', 'Prendre les réservations du week-end', 'Relancer les factures en retard chaque lundi', 'Demander un avis Google aux clients contents', 'Préparer mes devis à partir des photos'];
  var arret = reduit, i = 0, j = 0, sens = 1;
  tache.dataset.exemple = exemples[0];
  tache.addEventListener('focus', function () { arret = true; tache.placeholder = exemples[0]; tache.dataset.exemple = exemples[0]; });
  function tape() {
    if (arret || tache.value || d.querySelector('.mc-fil')) return; /* chat ouvert : plus d'exemple qui s'écrit dans « Répondre à Mythi… » */
    var s = exemples[i]; tache.dataset.exemple = s;
    j += sens; tache.placeholder = s.slice(0, j) + (j < s.length ? '|' : '');
    if (j >= s.length) { sens = -1; return setTimeout(tape, 3200); }
    if (j <= 0) { sens = 1; i = (i + 1) % exemples.length; return setTimeout(tape, 300); }
    setTimeout(tape, sens > 0 ? 38 : 16);
  }
  if (!reduit) setTimeout(function () { j = exemples[0].length; sens = -1; setTimeout(tape, 5200); }, 400);

  /* Pile : la colonne collante suit la tuile visible */
  var items = d.querySelectorAll('.pile-l li');
  var io2 = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var k = e.target.dataset.tuile;
      items.forEach(function (li) { li.classList.toggle('on', li.dataset.pour === k); });
    });
  }, { rootMargin: '-45% 0px -45% 0px' });
  d.querySelectorAll('.tuile').forEach(function (t) { io2.observe(t); });
  items.forEach(function (li) {
    li.querySelector('a').addEventListener('click', function (e) {
      e.preventDefault();
      d.getElementById('tu-' + li.dataset.pour).scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'center' });
    });
  });

  /* Postes : onglets */
  var fiche = d.getElementById('fiche'), fin = fiche.querySelector('.fiche-in'), tabs = d.querySelectorAll('[data-role]');
  function choisir(b) {
    if (b.getAttribute('aria-selected') === 'true') return;
    tabs.forEach(function (x) { x.setAttribute('aria-selected', x === b); x.tabIndex = x === b ? 0 : -1; });
    fiche.setAttribute('aria-labelledby', b.id);
    if (reduit) { fin.innerHTML = window.FICHES[b.dataset.role]; return; }
    fiche.classList.add('change');
    setTimeout(function () { fin.innerHTML = window.FICHES[b.dataset.role]; fiche.classList.remove('change'); }, 180);
    if (b.scrollIntoView && innerWidth < 900) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }
  tabs.forEach(function (b, k) {
    b.tabIndex = k ? -1 : 0;
    b.addEventListener('click', function () { choisir(b); });
    b.addEventListener('keydown', function (e) {
      var n = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
      if (!n) return; e.preventDefault();
      var c = tabs[(k + n + tabs.length) % tabs.length]; c.focus(); choisir(c);
    });
  });
  fiche.setAttribute('aria-labelledby', 'r-0');

  /* Démo en direct, 23 h 12 */
  (function () {
    var fil = d.getElementById('demo-fil'); if (!fil) return;
    var CAL = '<svg aria-hidden="true"><use href="#lg-googlecalendar"/></svg>', GM = '<svg aria-hidden="true"><use href="#lg-gmail"/></svg>';
    var S = [
      { ini: 'JL', nom: 'Julien L.', f: [['c', 'Bonsoir, vous avez une table pour 4 samedi soir ?'], ['y', 'Bonsoir ! Samedi, il reste 19 h 30 ou 21 h. Je réserve à quel nom ?'], ['c', '21 h, au nom de Lambert. Merci !'], ['y', 'C’est noté : 4 personnes samedi à 21 h. Je vous envoie un rappel vendredi.']], tg: CAL + 'Agenda · Lambert · 4 pers. · samedi 21:00' },
      { ini: 'SD', nom: 'Sophie D.', f: [['c', 'Bonsoir, une coupe et une couleur jeudi, c’est possible ?'], ['y', 'Bonsoir ! Jeudi, Sarah est libre à 10 h ou à 14 h 30. Comptez 2 h. Je bloque lequel ?'], ['c', '14 h 30 c’est parfait'], ['y', 'Réservé : jeudi 14 h 30 avec Sarah. Je vous envoie un rappel la veille.']], tg: CAL + 'Agenda · coupe + couleur · jeudi 14:30' },
      { ini: 'MR', nom: 'Marc R.', f: [['c', 'Bonjour, je voudrais un devis pour 2 châssis. Je vous mets les photos.'], ['y', 'Bonjour ! Merci pour les photos. Je prépare le devis avec les tarifs de l’atelier, vous l’avez demain avant 10 h.'], ['c', 'Top, merci'], ['y', 'Avec plaisir. Si une prise de mesures est utile, je vous propose un créneau dans le devis.']], tg: GM + 'Devis en brouillon · le patron relit, puis envoie' },
      { ini: 'CN', nom: 'Claire N.', f: [['c', 'Bonsoir, l’appartement 2 chambres est toujours disponible ? On peut visiter ?'], ['y', 'Bonsoir ! Oui, il est disponible. Visites mardi à 18 h ou samedi à 10 h. Lequel vous arrange ?'], ['c', 'Samedi 10 h'], ['y', 'C’est noté. Je vous envoie l’adresse exacte et un rappel vendredi.']], tg: CAL + 'Agenda · visite · samedi 10:00' }
    ];
    var tabs = d.querySelectorAll('.demo-m button'), cur = 0, jeton = 0, auto = true, vu = false, ini = d.getElementById('demo-ini'), nom = d.getElementById('demo-nom');
    function el(c, h) { var e = d.createElement('div'); e.className = c; e.innerHTML = h.replace(/ ([?!:;])/g, '\u00a0$1'); fil.appendChild(e); return e; }
    function montre(e) { requestAnimationFrame(function () { requestAnimationFrame(function () { e.classList.add('in'); }); }); }
    function joue(k, deja) {
      var t = ++jeton, s = S[k]; cur = k;
      tabs.forEach(function (b, i) { b.setAttribute('aria-selected', i === k); });
      ini.textContent = s.ini; nom.textContent = s.nom; if (!deja) fil.innerHTML = '';
      if (reduit) { s.f.forEach(function (m) { el('m ' + m[0] + ' in', m[1] + (m[0] === 'y' ? '<small><img class="av-m" src="/v9/mythi/tete.webp" alt="">Mythi · 23:12</small>' : '')); }); el('tg in', s.tg); return; }
      var n = deja ? 1 : 0;
      /* toujours au moins 2 bulles à l'écran : les 2 premiers messages sont posés d'emblée */
      if (!deja) { for (; n < 2; n++) el('m ' + s.f[n][0] + ' in', s.f[n][1] + (s.f[n][0] === 'y' ? '<small><img class="av-m" src="/v9/mythi/tete.webp" alt="">Mythi · 23:12</small>' : '')); }
      function suite() {
        if (t !== jeton) return;
        if (n >= s.f.length) { var g = el('tg', s.tg); montre(g); if (auto) setTimeout(function () { if (t === jeton && auto) joue((k + 1) % S.length); }, 4200); return; }
        var m = s.f[n++];
        if (m[0] === 'y') {
          var w = el('ecrit', '<i></i><i></i><i></i>');
          setTimeout(function () { if (t !== jeton) return; w.remove(); var e = el('m y', m[1] + '<small><img class="av-m" src="/v9/mythi/tete.webp" alt="">Mythi · 23:12</small>'); montre(e); setTimeout(suite, 1100); }, 1200);
        } else { var e = el('m c', m[1]); montre(e); setTimeout(suite, 900); }
      }
      setTimeout(suite, 350);
    }
    /* à l'arrivée, la première conversation est déjà complète : jamais de téléphone vide */
    S[0].f.forEach(function (m) { el('m ' + m[0] + ' in', m[1] + (m[0] === 'y' ? '<small><img class="av-m" src="/v9/mythi/tete.webp" alt="">Mythi · 23:12</small>' : '')); }); el('tg in', S[0].tg);
    tabs.forEach(function (b, i) { b.addEventListener('click', function () { auto = false; joue(i); }); });
    var io3 = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && !vu) { vu = true; if (!reduit) setTimeout(function () { if (auto) joue(1); }, 3200); } }); }, { threshold: .6 });
    io3.observe(d.querySelector('.demo-tel') || d.getElementById('demo'));
  })();
})();
