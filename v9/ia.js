/* 23 h 12 : les quatre métiers. Même téléphone, mêmes trois moments ; seuls les mots et la couleur du site changent. */
window.MF_METIERS = [
  { site: "Chez Lison", ia: "de Chez Lison", fond: "#4B1F24", nav: "Carte", dit: "Cuisine au feu de bois, produits frais du marché.",
    c: "Bonsoir, une table pour 4 samedi ? J'ai une allergie aux noix.", y: "Bonsoir ! Je suis l'assistante IA de Chez Lison. Samedi soir, on sert dès 18 h 30. Choisissez l'heure ici et signalez l'allergie. Le restaurant vous répond demain matin.",
    bouton: "Demander la table", parti: "Demande envoyée · samedi 19 h 30", form: "Votre table", champs: [["Jour", "Samedi"], ["Heure", "19 h 30"], ["Personnes", "4"], ["Nom", "Julien L."], ["Message", "Une allergie aux noix"]],
    liste: "Demandes de table", quand: "Samedi, 19 h 30", qui: ["4 personnes", "Julien L."], mot: "« Une allergie aux noix »", quand2: "Samedi, 20 h", qui2: ["14 personnes", "Groupe Marchand"],
    ini: "CL", oui: "C'est confirmé, à samedi !", ouiP: "Bonjour Julien, votre table est confirmée.", rappel: ["Samedi, 19 h 30", "4 personnes", "Allergie aux noix"], sinon: "on donnera la table à quelqu'un d'autre.", non: "Plus de table à 19 h 30", nonP: "Bonjour Julien, samedi, cette heure-là est complète." },
  { site: "Salon Sarah", ia: "du Salon Sarah", fond: "#4A2C44", nav: "Soins", dit: "Coupe, couleur et soins, sur rendez-vous.",
    c: "Bonsoir, une coupe et une couleur jeudi ? J'ai les cheveux longs.", y: "Bonsoir ! Je suis l'assistante IA du Salon Sarah. Jeudi, on est ouvert de 9 h à 18 h. Choisissez l'heure ici et notez la longueur. Sarah vous répond demain matin.",
    bouton: "Demander l'heure", parti: "Demande envoyée · jeudi 14 h 30", form: "Votre rendez-vous", champs: [["Jour", "Jeudi"], ["Heure", "14 h 30"], ["Soin", "Coupe et couleur"], ["Nom", "Sophie D."], ["Message", "Cheveux longs"]],
    liste: "Rendez-vous", quand: "Jeudi, 14 h 30", qui: ["Coupe et couleur", "Sophie D."], mot: "« Cheveux longs »", quand2: "Vendredi, 10 h", qui2: ["Brushing", "Nadia B."],
    ini: "SS", oui: "C'est confirmé, à jeudi !", ouiP: "Bonjour Sophie, votre rendez-vous est confirmé.", rappel: ["Jeudi, 14 h 30", "Coupe et couleur", "Cheveux longs"], sinon: "on donnera l'heure à quelqu'un d'autre.", non: "Plus de place à 14 h 30", nonP: "Bonjour Sophie, jeudi, cette heure-là est prise." },
  { site: "Atelier Renard", ia: "d'Atelier Renard", fond: "#23392F", nav: "Photos", dit: "Châssis, portes et escaliers, posés par nous.",
    c: "Bonsoir, un devis pour deux châssis ? L'un des deux est cassé.", y: "Bonsoir ! Je suis l'assistante IA d'Atelier Renard. On vient d'abord prendre les mesures. Choisissez le jour ici et dites ce qui est cassé. On vous répond demain matin.",
    bouton: "Demander une visite", parti: "Demande envoyée · mardi 8 h 30", form: "Votre visite", champs: [["Jour", "Mardi"], ["Heure", "8 h 30"], ["Travail", "2 châssis"], ["Nom", "Marc R."], ["Message", "Un châssis cassé"]],
    liste: "Visites demandées", quand: "Mardi, 8 h 30", qui: ["2 châssis", "Marc R."], mot: "« Un châssis cassé »", quand2: "Mercredi, 17 h", qui2: ["Porte d'entrée", "Anne V."],
    ini: "AR", oui: "C'est confirmé, à mardi !", ouiP: "Bonjour Marc, on passe prendre les mesures.", rappel: ["Mardi, 8 h 30", "2 châssis", "Un châssis cassé"], sinon: "on passera un autre jour.", non: "Pas de passage à 8 h 30", nonP: "Bonjour Marc, mardi, on est déjà sur un chantier." },
  { site: "Immo Tilleul", ia: "d'Immo Tilleul", fond: "#1F3247", nav: "Biens", dit: "Maisons et appartements, à vendre et à louer.",
    c: "Bonsoir, on peut visiter la maison 3 chambres samedi ? On sera deux.", y: "Bonsoir ! Je suis l'assistante IA d'Immo Tilleul. Samedi, les visites sont de 10 h à 16 h. Choisissez l'heure ici. L'agence vous répond demain matin.",
    bouton: "Demander la visite", parti: "Demande envoyée · samedi 11 h", form: "Votre visite", champs: [["Jour", "Samedi"], ["Heure", "11 h"], ["Bien", "Maison 3 chambres"], ["Nom", "Claire M."], ["Message", "On sera deux"]],
    liste: "Visites demandées", quand: "Samedi, 11 h", qui: ["Maison 3 chambres", "Claire M."], mot: "« On sera deux »", quand2: "Samedi, 14 h", qui2: ["Studio meublé", "Karim T."],
    ini: "IT", oui: "C'est confirmé, à samedi !", ouiP: "Bonjour Claire, votre visite est confirmée.", rappel: ["Samedi, 11 h", "Maison 3 chambres", "Pour deux personnes"], sinon: "on donnera l'heure à quelqu'un d'autre.", non: "Plus de visite à 11 h", nonP: "Bonjour Claire, samedi, cette heure-là est prise." }
];
window.MF_METIER = function (n) {
  var d = document, z = d.getElementById('demo'), x = window.MF_METIERS[n], q = function (s) { return z.querySelector(s); }, dit = function (s, t) { q(s).textContent = t; };
  function noeud(s, t) { [].some.call(q(s).childNodes, function (c) { if (c.nodeType === 3 && c.nodeValue.trim()) { c.nodeValue = t; return true; } }); }
  function liste(s, L) { var e = q(s); e.textContent = ''; L.forEach(function (t) { var li = d.createElement('li'); li.textContent = t; e.appendChild(li); }); }
  q('.resto').style.background = x.fond; dit('.resto b', x.site); dit('.resto span', x.nav); dit('.resto-t', x.dit); dit('.chat-h b', "Mythi, l'IA " + x.ia);
  dit('.tel-fil .m.c', x.c); dit('.tel-fil .m.y', x.y); noeud('#demo-table', x.bouton); noeud('#demo-parti', x.parti); dit('.form-t b', x.form);
  [].forEach.call(z.querySelectorAll('.form-t dl div'), function (e, i) { e.firstChild.textContent = x.champs[i][0]; e.lastChild.textContent = x.champs[i][1]; });
  dit('.esp-h b', x.liste); dit('.esp-h small', x.site + ' · 2 demandes cette nuit'); dit('.dem .dem-q b', x.quand); liste('.dem ul', x.qui); dit('.dem .dem-r', x.mot); dit('.dem-2 .dem-q b', x.quand2); liste('.dem-2 ul', x.qui2);
  dit('.mel-q .bulle-a', x.ini); q('.mel-q .bulle-a').style.background = x.fond; dit('.mel-q b', x.site); dit('#mel-oui .mel-t', x.oui); dit('#mel-oui .mel-p', x.ouiP); liste('.mel-l', x.rappel);
  q('#mel-oui .mel-p:last-child').lastChild.nodeValue = ', ' + x.sinon; dit('#mel-non .mel-t', x.non); q('#mel-non .mel-p').firstChild.nodeValue = x.nonP + ' ';
  [].forEach.call(z.querySelectorAll('.demo-m button'), function (b, i) { b.setAttribute('aria-pressed', i === n); });
};
/* v9 · page IA : rappel par Mathys, puces, saisie qui s'écrit seule, pile, postes, démo 23 h 12 (repris de la v8) */
(function () {
  if (!window.MF) return; /* demande.js absent : laisser le relais WhatsApp de la page */
  var d = document;
  var reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* « Être rappelé par Mathys » : le numéro part de la page, avec le travail tapé et la conversation (mythi-chat.js) */
  var form = d.getElementById('diagnostic'), rappel = d.getElementById('rappel'), bR = d.getElementById('b-rappel'), num = d.getElementById('numero'), bN = d.getElementById('b-numero');
  var err = rappel.querySelector('.err'), rate = rappel.querySelector('.rate'), recu = form.querySelector('.recu-r');
  var tacheR = d.getElementById('tache'), joint = d.getElementById('joint');
  /* Ce qui part avec le numéro : la conversation si elle a commencé (jamais un brouillon), sinon le travail écrit dans le champ */
  function colis() { var conv = MF.conversation ? MF.conversation() : []; return { conv: conv, travail: conv.length ? (MF.travail ? MF.travail() : '') : tacheR.value.trim() }; }
  MF.majJoint = function () {
    var limite = d.getElementById('limite'); if (limite) limite.hidden = tacheR.value.length < 600; /* ancienne page encore en cache : sans elle */
    var p = colis(), t = JSON.stringify(p.conv).length > 24000 ? 'Mathys recevra aussi la fin de votre conversation avec Mythi.' : p.conv.length ? 'Mathys recevra aussi votre conversation avec Mythi.' : p.travail ? 'Mathys recevra aussi ce que vous avez écrit au-dessus.' : '';
    if (!rate.hidden && rate.querySelector('.js-rate-wa')) rate.querySelector('.js-rate-wa').href = MF.wa(message(num.value, p.travail));
    if (arrivee) t = "Votre demande est déjà arrivée. Renvoyez-la pour la corriger.";
    else if (premier) t = "Votre premier rappel est bien noté. Un nouvel envoi s’y ajoute.";
    if (joint) { joint.textContent = t; joint.hidden = !t; }
  };
  var correction = false, premier = false, arrivee = false;
  function corriger() {
    correction = true;
    MF.recu('rappel', { prepare: true, arrivee: arrivee, brut: num.value, travail: colis().conv.length ? '' : tacheR.value });
  }
  /* Le travail a changé, tapé ou choisi dans une puce : il se garde avec le numéro, même après un envoi sans réponse */
  function travailChange() { MF.majJoint(); if (correction && !colis().conv.length) corriger(); garderSaisie(); }
  tacheR.addEventListener('input', travailChange);
  function ouvrirRappel(sansFocus) {
    if (!recu.hidden) return; MF.promettre(); MF.majJoint(); rappel.hidden = false; bR.setAttribute('aria-expanded', 'true');
    if (!sansFocus) { num.focus({ preventScroll: true }); MF.montrer(rappel); }
  }
  function fermerRappel() { rappel.hidden = true; bR.setAttribute('aria-expanded', 'false'); }
  window.MF.ouvrirRappel = ouvrirRappel; window.MF.fermerRappel = fermerRappel;
  /* « Recommencer » : rien de l'ancienne conversation ne reste. Une demande en cours d'envoi garde sa place, avec sa réponse. */
  MF.viderRappel = function () {
    dernier = null; autre = ''; MF.majJoint(); if (bN.classList.contains('part')) { efface = true; return; }
    if (MF.doute()) { MF.oublierColis(); MF.saisieDoute(num.value, message(num.value, ''), undefined, ''); ouvrirRappel(true); return; }
    if (!recu.hidden || arrivee) premier = true;
    arrivee = false;
    correction = false; MF.nouvelleVisite(); MF.recu('rappel', null); recu.hidden = true; bR.hidden = false; fermerRappel(); num.value = ''; MF.propre(form);
  };
  /* Un numéro écrit dans la conversation : le voilà prêt dans le bon champ */
  function chiffres(v) {
    if (/[^\d+\s().\/–-]/.test(v)) return v;
    var n = v.replace(/[^\d+]/g, '');
    return n.replace(/^(?:\+|00)?320?([1-9]\d{7,8})$/, '0$1');
  }
  var affiche, autre = ''; /* affiche : la demande derrière « Reçu » ; autre : le numéro écrit depuis dans le chat, que « Corriger » proposera */
  MF.preparerRappel = function (v) {
    if (!recu.hidden) { affiche.nouveau = chiffres(affiche.v) === chiffres(v) ? '' : v; MF.recu('rappel', affiche); }
    else if (bN.classList.contains('part')) autre = chiffres((MF.contact(num.value) || { v: '' }).v) === chiffres(v) ? '' : v;
    if (!recu.hidden || bN.classList.contains('part') || ((MF.contact(num.value) || {}).type === 'tel' && chiffres(num.value) !== chiffres(v))) { ouvrirRappel(true); return false; }
    autre = ''; correction = true; MF.recu('rappel', { brut: v, prepare: true, arrivee: arrivee }); /* le vrai reçu remplacera le numéro préparé */
    num.value = v; saisir(); ouvrirRappel(true); return true;
  };
  form.addEventListener('submit', function (e) { e.preventDefault(); ouvrirRappel(); }); /* chat pas chargé : le rappel prend le relais, rien ne part dans l'adresse */
  bR.addEventListener('click', function () {
    if (rappel.hidden) return ouvrirRappel();
    if (!bN.classList.contains('part')) fermerRappel(); /* envoi en cours : on garde sa réponse à l'écran */
  });
  function montrerRecu(c) {
    affiche = c; arrivee = false; premier = false; correction = false; MF.propre(form); MF.majJoint();
    recu.innerHTML = '<svg class="recu-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><div><p class="recu-t">Reçu.</p><p>Mathys vous rappelle ' + (c.a && MF.mot ? '<span data-jour="' + c.a.q + '">' + MF.mot(c.a.q) + '</span>' : MF.quand()) + ' au <b class="nw"></b>.</p><button type="button" class="recu-c">Corriger</button></div>';
    recu.querySelector('b').textContent = c.v.replace(/ /g, '\u00a0'); rappel.hidden = true; bR.hidden = true; recu.hidden = false;
    recu.querySelector('.recu-c').addEventListener('click', function () { arrivee = true; if (c.nouveau) num.value = c.nouveau; corriger(); recu.hidden = true; bR.hidden = false; ouvrirRappel(); });
  }
  function courriel(c) { return c && c.mail || (MF.courriel ? MF.courriel() : ''); } /* donné avec le numéro, sinon plus tôt dans le chat */
  function message(v, travail) { var m = courriel(); m = m && v.indexOf(m) < 0 ? ' Mon mail : ' + m + '.' : ''; return 'Bonjour Mathys, rappelez-moi au ' + v + ' pour le diagnostic IA offert.' + (travail ? ' Ce qui me prend le plus de temps : ' + MF.couper(travail, 200) + (MF.aussi && MF.aussi() ? ' J’ai dit aussi : ' + MF.aussi() : '') : '') + m; }
  function nettoyer() { MF.propre(form, MF.doute() && message(num.value, colis().travail)); }
  function garderSaisie() { var p = colis(); MF.saisieDoute(num.value, message(num.value, p.travail), undefined, p.conv.length ? undefined : tacheR.value); }
  function saisir() { garderSaisie(); nettoyer(); }
  var dernier, efface = false;
  /* 7 · un mail corrigé dans le chat remplace celui resté dans le champ */
  MF.nouveauMail = function (m) {
    var c = !bN.classList.contains('part') && MF.contact(num.value), vieux = c && (c.type === 'mail' ? c.v : c.mail);
    if (vieux && vieux !== m) { num.value = num.value.replace(vieux, m); saisir(); if (correction) corriger(); }
  };
  function demander() {
    if (bN.classList.contains('part')) return; nettoyer();
    var c = MF.contact(num.value), p = colis(), conv = p.conv, travail = p.travail;
    var faux = /^\s*(?:\d{1,2} ?[–-] ?\d{1,2}(?: ?[\/,] ?| )\d{1,2} ?[–-] ?\d{1,2}|(?:0[1-9]|[12]\d|3[01])(?:0[1-9]|1[0-2])20\d\d)\s*$/.test(num.value); /* « 12-14 / 18-22 », « 25122026 » */
    if (faux) c = null;
    if (!c || c.type !== 'tel') return MF.erreur(num, err, c ? 'C’est un mail. Pour vous rappeler, il faut votre numéro.' : num.value.trim() ? MF.pourquoi(num.value, true) : 'Il me faut votre numéro pour vous rappeler.');
    var nombre = conv.filter(function (m) { return m.role === 'user'; }).length;
    if (!conv.length) c.travail = tacheR.value;
    while (JSON.stringify(conv).length > 24000) conv.shift(); /* le service refuse les envois trop lourds : le numéro d'abord */
    MF.occupe(bN, true); c.a = MF.dite; /* le jour annoncé au clic reste le même après un rechargement */
    var wa = message(c.brut, travail); rate.hidden = true;
    var donnees = { type: 'rappel', contact: c.v, courriel: courriel(c), saisie: c.brut, travail: MF.couper(travail, 600), conversation: conv };
    /* Une réponse tardive de Mythi ne transforme pas un nouvel essai en correction. */
    if (MF.doute() && dernier && dernier.colis.saisie === c.brut && (dernier.nombre === nombre && dernier.colis.travail === donnees.travail || !MF.conversation && !donnees.travail)) { donnees = dernier.colis; nombre = dernier.nombre; }
    dernier = { nombre: nombre, colis: donnees }; efface = false; MF.recu('refus', null);
    MF.envoyer(donnees, wa, rate, nombre).then(function (ok) {
      MF.occupe(bN, false);
      if (!ok && efface) { /* « Recommencer » pendant l'envoi : plus rien de l'ancienne conversation */
        num.value = c.v; MF.viderRappel(); if (MF.doute()) MF.rate(rate, message(c.v, '')); else rate.hidden = true; return;
      }
      if (!ok && MF.doute() && /^(trop|contact|refus|non|coupe)$/.test(MF.issue())) MF.recu('refus', 1); /* 6 */
      if (!ok) { if (!MF.doute()) corriger(); /* refusée : la saisie survit à un rechargement */ MF.rate(rate, wa); return; }
      if (autre) c.nouveau = autre; autre = '';
      dernier = null; MF.recu('rappel', c); montrerRecu(c); recu.focus({ preventScroll: true }); MF.montrer(recu);
    });
  }
  (function () {
    var u = MF.doute(), c = MF.recu('rappel');
    arrivee = !!(c && c.arrivee);
    if (u && u.colis) dernier = { nombre: u.nombre, colis: u.colis };
    if (u) { if (u.brouillon && u.brouillon.travail !== undefined) tacheR.value = u.brouillon.travail; else if (u.travail) tacheR.value = u.travail; u = u.brouillon || u; num.value = u.saisie; ouvrirRappel(true); MF.rate(rate, u.wa || message(u.saisie), true); if (MF.recu('refus')) rate.querySelector('p').innerHTML = '<b>Ce nouvel envoi n’est pas passé.</b> Votre demande précédente est peut-être partie. Pour être sûr, envoyez-la ici&nbsp;:'; }
    else if (c) {
      num.value = c.brut; if (c.travail) tacheR.value = c.travail;
      if (c.prepare) { correction = true; ouvrirRappel(true); } else montrerRecu(c);
    }
  })();
  bN.addEventListener('click', demander);
  num.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); bN.click(); } });
  num.addEventListener('input', function () { autre = ''; saisir(); if (correction) corriger(); });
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
    p.addEventListener('click', function () {
      if (tache.readOnly || form.querySelector('[type=submit]').disabled) return; /* rappel en route ou Mythi en train de répondre */
      var s = p.dataset.texte || p.textContent, v = tache.value, autre = [].some.call(d.querySelectorAll('.heros .puce'), function (x) { return (x.dataset.texte || x.textContent) === v; });
      tache.value = !v.trim() || autre ? s : v.indexOf(s) >= 0 ? v : MF.couper(v.replace(/\s+$/, '') + ' ' + s, 600); travailChange(); if (matchMedia('(hover: hover)').matches) tache.focus(); /* au doigt : le champ se remplit, la flèche appelle, le clavier ne saute pas */
    });
  });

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
  var fiche = d.getElementById('fiche'), fin = fiche.querySelector('.fiche-in'), tabs = d.querySelectorAll('[data-role]'), changement;
  function choisir(b) {
    if (b.getAttribute('aria-selected') === 'true') return;
    tabs.forEach(function (x) { x.setAttribute('aria-selected', x === b); x.tabIndex = x === b ? 0 : -1; });
    fiche.setAttribute('aria-labelledby', b.id);
    if (reduit) { fin.innerHTML = window.FICHES[b.dataset.role]; return; }
    fiche.classList.add('change');
    clearTimeout(changement); /* le fondu précédent ne doit plus remplacer la fiche */
    changement = setTimeout(function () { fin.innerHTML = window.FICHES[b.dataset.role]; fiche.classList.remove('change'); }, 180);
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

  /* La demande de table, du soir au matin : trois écrans déjà dans la page. Elle avance seule jusqu'au premier geste du visiteur,
     puis c'est lui qui la joue : « Demander la table », « Envoyer », « Confirmer », ou les trois moments. */
  (function () {
    var zone = d.getElementById('demo'), ecs = d.querySelectorAll('.ec'), mos = d.querySelectorAll('.temps button'); if (!ecs.length) return;
    var heure = d.getElementById('demo-hr'), bT = d.getElementById('demo-table'), parti = d.getElementById('demo-parti'), ok = d.getElementById('demo-ok'), non = d.getElementById('demo-refuser'), formu = d.getElementById('demo-form'), bE = d.getElementById('demo-envoyer'), etat = d.getElementById('demo-etat');
    var H = ['23:12', '7:45', '7:46'], mets = zone.querySelectorAll('.demo-m button'), met = 0, garde = false /* il a choisi son métier : la boucle y reste */, cur = 0, auto = !reduit, visible = false, minuteurs = [];
    function plusTard(f, ms) { minuteurs.push(setTimeout(f, ms)); }
    function net() { minuteurs.forEach(clearTimeout); minuteurs = []; }
    function aller(k) {
      net(); cur = k; heure.textContent = H[k];
      ecs.forEach(function (e, i) { e.classList.toggle('on', i === k); e.inert = i !== k; });
      mos.forEach(function (b, i) { b.setAttribute('aria-selected', i === k); b.tabIndex = i === k ? 0 : -1; });
      if (k === 0) { parti.classList.remove('in'); bT.classList.remove('fait'); bT.disabled = false; ouvrir(false); refus(false); }
      if (k === 1) { ok.classList.remove('fait'); ok.disabled = non.disabled = false; non.classList.remove('fait'); ok.textContent = 'Confirmer'; non.textContent = 'Refuser'; statut('À confirmer', ''); } /* le mail garde la dernière décision jusqu'à une nouvelle, ou un nouveau départ à 23:12 */
      suivre();
    }
    function ouvrir(o) { formu.classList.toggle('in', o); formu.inert = !o; }
    function statut(t, c) { etat.textContent = t; etat.className = 'pill ' + (c || 'pill-o'); }
    function demander() { ouvrir(true); net(); if (auto) plusTard(envoyer, 3200); }
    function envoyer() { ouvrir(false); bT.classList.add('fait'); bT.disabled = true; parti.classList.add('in'); net(); plusTard(function () { aller(1); }, 1500); }
    function refus(o) { d.getElementById('mel-non').hidden = !o; d.getElementById('mel-oui').hidden = o; }
    function refuser() { non.textContent = 'Refusée'; non.classList.add('fait'); statut('Refusée', 'pill-n'); ok.disabled = non.disabled = true; refus(true); net(); plusTard(function () { aller(2); }, 1100); }
    function confirmer() { refus(false); ok.classList.add('fait'); ok.textContent = 'Confirmée'; statut('Confirmée', 'pill-v'); ok.disabled = non.disabled = true; net(); plusTard(function () { aller(2); }, 1100); }
    /* Lecture seule : 5 s pour lire l'écran, puis le geste, puis l'écran suivant. Rien ne bouge hors de l'écran. */
    function suivre() {
      if (!auto || !visible) return;
      plusTard(cur === 0 ? demander : cur === 1 ? confirmer : function () { if (!garde && mets.length) { met = (met + 1) % mets.length; MF_METIER(met); } aller(0); }, cur === 0 ? 5200 : cur === 1 ? 4600 : 5600);
    }
    function main() { auto = false; net(); }
    bT.addEventListener('click', function () { main(); demander(); bE.focus({ preventScroll: true }); });
    bE.addEventListener('click', function () { main(); envoyer(); });
    ok.addEventListener('click', function () { main(); confirmer(); });
    non.addEventListener('click', function () { main(); refuser(); });
    [].forEach.call(mets, function (b, k) { b.addEventListener('click', function () { met = k; garde = true; auto = !reduit; net(); MF_METIER(k); aller(0); }); });
    mos.forEach(function (b, k) {
      b.addEventListener('click', function () { main(); aller(k); });
      b.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!n) return; e.preventDefault(); main(); k = [].indexOf.call(mos, b); var c = mos[(k + n + 3) % 3]; aller((k + n + 3) % 3); c.focus();
      });
    });
    zone.addEventListener('focusin', function (e) { if (e.target.closest('.ec')) main(); }); /* au clavier, l'écran ne part pas sous les doigts */
    aller(0);
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (!visible) { if (auto) net(); return; }
      if (auto && !minuteurs.length) suivre();
    }, { threshold: .5 }).observe(d.querySelector('.iph'));
  })();
})();
