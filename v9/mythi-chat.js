/* Chat Mythi : la saisie du héros de la page IA devient une vraie conversation.
 * L'IA passe par un relais serveur (relais-mythi/mythi.php) : aucune clé ici.
 * Repli : si le relais ne répond pas, Mythi renvoie vers WhatsApp (Mathys). */
(function () {
  var d = document, f = d.getElementById('diagnostic');
  if (!f || !window.MF) return;
  var local = /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
  var RELAIS = window.MYTHI_RELAIS || (local ? 'http://127.0.0.1:8893/mythi.php' : 'https://pepsmacros.com/mythi/mythi.php');
  var TEL = '0489 99 36 11', WA = 'https://wa.me/32489993611?text=';
  var REPLI = 'Je suis débordée pour quelques minutes. Laissez votre numéro : Mathys vous rappelle, le diagnostic de 30 minutes est offert.';
  var reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PRESENTATION = "Je suis Mythi, l'assistante IA de MFgraphic.";
  var CLE = 'mythi-chat-v2';

  var ta = f.querySelector('textarea'), saisie = f.querySelector('.saisie');
  var bouton = f.querySelector('button[type=submit]'), bas = f.querySelector('.saisie-b');
  var gen = 0, reessai = null, dits = [], occupe = false, fini = false, fil, entete, suite, ecrit, ph = '';
  /* ia.js remet un exemple dans la saisie à chaque focus : en conversation, on garde le nôtre */
  function indice(t) { ph = t; ta.placeholder = t; }
  ta.addEventListener('focus', function () { if (fil && ph) ta.placeholder = ph; });

  /* ---------- Styles (dans le fichier pour rester un seul ajout à la page) ---------- */
  var css = d.createElement('style');
  css.textContent = [
    '.mc-on .puces{display:none}',
    '.mc-on .saisie-q[for=tache]{display:none}',
    '.mc-tete{display:flex;align-items:center;gap:10px;margin:0 0 10px}',
    '.mc-tete img{width:34px;height:34px;border-radius:50%;background:var(--fond-2);flex:none}',
    '.mc-tete b{display:block;font-size:15px;line-height:1.2;color:var(--encre)}',
    '.mc-tete>div{min-width:0}',
    '.mc-tete small{display:flex;align-items:center;gap:6px;font-size:12.5px;color:var(--gris);white-space:nowrap}',
    '.mc-tete small i{width:7px;height:7px;flex:none;border-radius:50%;background:#3BA55C;box-shadow:0 0 0 3px rgba(59,165,92,.18)}',
    '.mc-raz{margin-left:auto;flex:none;display:grid;place-items:center;width:44px;height:44px;margin-top:-4px;margin-bottom:-4px;border:0;background:none;color:var(--gris);cursor:pointer;border-radius:50%;transition:background .2s,color .2s}',
    '.mc-raz svg{width:18px;height:18px}',
    '.mc-raz:hover{background:var(--fond-2)}',
    '.mc-raz:active{transform:scale(.94)}',
    '.mc-raz:hover{color:var(--encre)}',
    '.mc-fil{display:flex;flex-direction:column;gap:8px;max-height:min(340px,46vh);overflow-y:auto;overscroll-behavior:contain;margin:0 -6px 10px;padding:2px 6px 4px;scroll-behavior:smooth}',
    '.mc-m{max-width:86%;padding:10px 14px;border-radius:18px;font-size:15.5px;line-height:1.45;overflow-wrap:anywhere}',
    '.mc-v{align-self:flex-end;background:var(--encre);color:var(--clair);border-bottom-right-radius:6px}',
    '.mc-y{align-self:flex-start;background:var(--fond-2);color:var(--encre);border-bottom-left-radius:6px}',
    '.mc-y a{color:var(--feu-t);font-weight:600;text-decoration:underline;text-underline-offset:2px}',
    '.mc-r{background:#FBEBDD}',
    '.mc-anim{animation:mcIn .32s var(--ease-out,cubic-bezier(.2,.8,.2,1)) both}',
    '@keyframes mcIn{from{opacity:0;transform:translateY(6px) scale(.98)}to{opacity:1;transform:none}}',
    '.mc-ecrit{align-self:flex-start;display:inline-flex;gap:4px;padding:13px 14px;border-radius:18px;border-bottom-left-radius:6px;background:var(--fond-2)}',
    '.mc-ecrit i{width:6px;height:6px;border-radius:50%;background:var(--gris-2);animation:mcPt 1s infinite}',
    '.mc-ecrit i:nth-child(2){animation-delay:.15s}.mc-ecrit i:nth-child(3){animation-delay:.3s}',
    '@keyframes mcPt{0%,60%,100%{opacity:.35;transform:none}30%{opacity:1;transform:translateY(-3px)}}',
    '.mc-on .saisie textarea{font-size:16px;max-height:120px;border-top:1px solid var(--ligne);padding-top:10px}',
    '.mc-suite{display:inline-flex;align-items:center;min-height:44px;gap:6px;font-size:14px;font-weight:600;color:var(--feu-t);text-decoration:none;white-space:nowrap}',
    '.mc-suite svg{width:16px;height:16px;flex:none}',
    '.mc-suite:hover{text-decoration:underline;text-underline-offset:3px}',
    '.mc-fini .saisie-b button[type=submit]{display:none}',
    '.mc-fini .saisie textarea{display:none}',
    '.mc-on .saisie-b .btn[disabled]{opacity:.55;cursor:default;filter:none}',
    '@media (prefers-reduced-motion:reduce){.mc-anim,.mc-ecrit i{animation:none}.mc-fil{scroll-behavior:auto}}'
  ].join('\n');
  d.head.appendChild(css);

  function echap(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mise(s) {
    return echap(s)
      .replace(/\*\*(.+?)\*\*/g, '$1')
      .replace(/0489[\s ]?99[\s ]?36[\s ]?11/g, '<a href="https://wa.me/32489993611" target="_blank" rel="noopener">' + TEL + '</a>')
      .replace(/mathys@mfgraphic\.be/g, '<a href="mailto:mathys@mfgraphic.be">mathys@mfgraphic.be</a>')
      .replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« ').replace(/(\d) (h|min|€|\$|%)/g, '$1 $2')
      .replace(/\n{2,}/g, '<br><br>').replace(/\n/g, '<br>');
  }
  function bas_du_fil() { fil.scrollTop = fil.scrollHeight; }
  function bulle(qui, texte, anime, repli) {
    var e = d.createElement('div');
    e.className = 'mc-m ' + (qui === 'user' ? 'mc-v' : 'mc-y') + (repli ? ' mc-r' : '') + (anime && !reduit ? ' mc-anim' : '');
    e.innerHTML = qui === 'user' ? echap(texte).replace(/\n/g, '<br>') : mise(texte);
    fil.appendChild(e);
    /* réponse plus haute que le fil (téléphone) : on montre son début, pas sa fin */
    if (qui !== 'user' && e.offsetHeight > fil.clientHeight - 60) fil.scrollTop = e.offsetTop - fil.offsetTop - 8; else bas_du_fil();
    return e;
  }
  /* dits : tout ce qui s'est dit, dans l'ordre. attend = réponse en route ; sans = restée sans réponse ; ici = échangé dans la page seulement, jamais envoyé à l'IA. */
  /* Des horaires (12:00-14:00 / 18:00-22:00, 9h30) ou des dates (24/12/2026, 24.12.2026, 2026-12-24) ne sont pas un numéro : Mythi en a besoin */
  var HORAIRE = /(?:(?:[01]?\d|2[0-4])[:.][0-5]\d|(?:[01]?\d|2[0-4]) ?h(?:[0-5]\d)?|(?:0?[1-9]|[12]\d|3[01])\/(?:0?[1-9]|1[0-2])(?:\/(?:20)?\d\d)?|(?:0?[1-9]|[12]\d|3[01])[.-](?:0?[1-9]|1[0-2])[.-]20\d\d|20\d\d-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01]))/.source;
  /* La barre sépare deux horaires seulement entourée d'espaces, ou entre deux plages : « 01/02/03/04/05 » reste un numéro. */
  var HORAIRES = new RegExp('^' + HORAIRE + '(?:(?:\\s+\\/\\s+|[\\s,–-]+)' + HORAIRE + ')*$', 'i');
  var MIDI_SOIR = /^(?:\d|1\d|2[0-4]) ?[–-] ?(?:\d|1\d|2[0-4])(?: ?[\/,] ?(?:\d|1\d|2[0-4]) ?[–-] ?(?:\d|1\d|2[0-4]))$/; /* « 12-14 / 18-22 » */
  /* Écritures sans doute possible, à retirer pour lire ce qui reste : 9h30, 12:00, 24/12/2026, 2026-12-24 */
  var SURS = /(^|[^\d:.\/-]|\ue000 ?[\/–-] ?)(?:(?:[01]?\d|2[0-4]):[0-5]\d(?![\d:]|\.\d)|(?:[01]?\d|2[0-4]) ?h(?:[0-5]\d)?(?!\d)|(?:0?[1-9]|[12]\d|3[01])([\/.-])(?:0?[1-9]|1[0-2])\2 ?20\d\d(?![\d:]|[.\/-]\d)|20\d\d-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])(?![\d:]|[.\/-]\d))/i;
  /* « 1500-2000 », « 12,50 / 15,50 », « 11-14 18-22 » : des prix et des heures, pas un numéro */
  var NB = '(?:[1-9]\\d{0,2}(?: \\d{3})+|[1-9]\\d{0,3})';
  var PRIX = new RegExp('^' + NB + ',\\d\\d(?:\\s*[\\/–-]?\\s*' + NB + ',\\d\\d)+$');
  var PLAGE = NB + ' ?[-–] ?' + NB, FOURCHETTES = new RegExp('^' + PLAGE + '(?:\\s*[\\/,]?\\s*' + PLAGE + ')*$');
  function chiffrage(x) {
    if (/^4[5-9]\d{7}$/.test(x.replace(/\D/g, ''))) return false;
    return PRIX.test(x) || FOURCHETTES.test(x) && x.match(new RegExp(PLAGE, 'g')).every(function (p) { var n = p.split(/[-–]/).map(function (s) { return +s.replace(/ /g, ''); }); return n[0] < n[1]; });
  }
  function masquer(x) {
    if (chiffrage(x)) { var k0 = MF.contact(x, true); return k0 && k0.type === 'tel' ? '[tél]' : x; }
    if (HORAIRES.test(x.replace(/([:.][0-5]\d)\s?\/\s?(?=\d{1,2}[:.][0-5]\d(?:$|[^\d.:]))/g, '$1 / ')) && !/^\d\d(?:[.\/]\d\d){4}$/.test(x) || MIDI_SOIR.test(x)) {
      var c = MF.contact(x, true);
      return c && c.type === 'tel' ? '[tél]' : x;
    }
    var gardes = [], r = x, avant;
    do { avant = r; r = r.replace(SURS, function (tout, tete) { gardes.push(tout.slice(tete.length)); return tete + '\ue000'; }); } while (r !== avant);
    /* Il ne reste que des numéros entiers : eux seuls se cachent. Un bout de numéro : tout se cache. */
    var bouts = r.split('\ue000').filter(function (b) { return /\d/.test(b); });
    if (!gardes.length || bouts.some(function (b) { return b.replace(/\D/g, '').length < 8; })) return '[tél]';
    var k = 0;
    return r.split('\ue000').map(function (b) { return /\d/.test(b) ? b.replace(/[+(]*\d(?:[\s\S]*\d)?/, '[tél]') : b; }).reduce(function (s, b) { return s + gardes[k++] + b; });
  }
  function pourIA() {
    /* Filtrer à chaque départ, historique restauré compris. Les originaux servent à l'écran et au rappel, les réponses signées restent intactes. */
    return dits.filter(function (m) { return !m.sans && !m.ici; }).slice(-15).map(function (m) {
      if (m.role === 'assistant') return { role: m.role, content: m.content, sig: m.sig };
      /* Plus large que MF.contact : même un numéro mal saisi ou un second mail doit rester privé. */
      var t = m.content.replace(/(?:[+＋(][\s.(]*)?[\d٠-٩۰-۹０-９](?:(?:[\s().\/,·•_|:\u00ad\u200b-\u2015\u202a-\u202e\u2060-\u2069-]*|(?: ?h[\s\/,–-]*))[\d٠-٩۰-۹０-９]){6,}(?: ?h(?![a-zà-ÿ]))?/gi, masquer)
        .replace(/[^\s,;:<>()\/@＠]*\s*[@＠]\s*[^\s,;:<>()\/@＠]*/g, '[mail]');
      return { role: m.role, content: t };
    });
  }
  /* Un message qui n'est que des coordonnées (ou un bonjour) : rien à demander à Mythi. quand : « demain après 18 h » compte aussi comme coordonnée. */
  var MOTS = 'voici mon ma notre numéro numero num n gsm tél tel téléphone telephone portable fixe perso pro nouveau autre magasin boutique bureau commerce mail e email adresse courriel c est le la au à sur et ou merci bonjour bonsoir salut hello coucou svp stp s il vous plaît plait moi me je suis joignable rappelez rappeler rappelle appelez appeler contactez contacter pouvez peux'.split(' ');
  var QUAND = 'demain aujourd hui matin midi après apres avant soir journée lundi mardi mercredi jeudi vendredi samedi dimanche h heure heures vers dès des entre à partir de du'.split(' ');
  function seul(v, quand) {
    return v.toLowerCase().replace(/[^\s,;:<>()\/]*@[^\s,;:<>()\/]*/g, ' ').split(/[^a-zà-ÿ]+/).every(function (m) { return !m || MOTS.indexOf(m) >= 0 || quand && QUAND.indexOf(m) >= 0; });
  }
  /* Le travail décrit : la première chose que le visiteur a écrite lui-même (jamais l'exemple du site, un bonjour ou un numéro seul). aussi : ce qu'il a dit ensuite, consigne de rappel comprise. */
  function besoins() { return dits.filter(function (m) { return m.role === 'user' && !m.ex && !seul(m.content); }).map(function (m) { return m.content; }); }
  function travail() { return besoins()[0] || ''; }
  function aussi() { return MF.couper(besoins().slice(1).slice(-2).join(' / '), 200); }
  /* 4 · un GSM commencé mais faux : on le dit */
  function incomplet(v) {
    var m = v.replace(/(?:\+|\b00) ?32[ .]?(?=4)/, '0').match(/(?:^|\D)(0 ?4[5-9](?:[ .\/-]?\d){3,})/);
    return m && m[1].replace(/\D/g, '').length !== 10 ? m[1] : '';
  }
  function contact(v) {
    var c = MF.contact(v, true);
    if (c && c.type === 'tel') return c;
    /* Sans le 0, seuls les GSM belges isolés sont assez sûrs dans une phrase. */
    var bouts = v.replace(/[^\s,;:<>()\/]*@[^\s,;:<>()\/]*/g, ';').match(/\+?\d(?:[\s./–-]*\d)*/g) || [];
    for (var i = 0; i < bouts.length; i++) {
      if (!/^(?:32)?4[5-9]\d{7}$/.test(bouts[i].replace(/[\s./–-]/g, ''))) continue;
      var gsm = MF.contact(bouts[i]);
      if (gsm) { gsm.mail = c ? c.v : ''; return gsm; }
    }
    return c;
  }
  function lienWA() {
    var t = MF.couper(travail(), 200), tel = '', mail = '';
    if (!MF.preparerRappel) dits.forEach(function (m) {
      var c = m.role === 'user' && !m.ex && contact(m.content);
      if (!c) return;
      if (c.type === 'tel') tel = c.v;
      mail = c.type === 'mail' ? c.v : c.mail || mail;
    });
    var br = dits.filter(function (m) { return m.brouillon; }).pop();
    return WA + encodeURIComponent('Bonjour Mathys, je viens de parler avec Mythi sur votre site. Je voudrais le diagnostic IA offert.' + (t ? '\nCe qui me prend le plus de temps : ' + t : '') + (aussi() ? '\nJ’ai dit aussi : ' + aussi() : '') +
      (tel && t.indexOf(tel) < 0 ? '\n' + tel : '') + (mail && t.indexOf(mail) < 0 ? '\n' + mail : '') + (br ? '\nJ’écrivais aussi : ' + MF.couper(br.brouillon, 300) : ''));
  }
  function garder() {
    dits.forEach(function (m) { if (!m.t) m.t = Date.now(); });
    MF.stocker(CLE, { t: dits.length && dits[0].t, d: dits, r: dits.indexOf(reessai), fini: fini, jour: MF.jour() });
    if (MF.majJoint) MF.majJoint();
  }

  /* ---------- Passage en mode conversation ---------- */
  function ouvrir() {
    if (fil) return;
    f.classList.add('mc-on');
    entete = d.createElement('div'); entete.className = 'mc-tete';
    entete.innerHTML = '<img src="/v9/mythi/tete.webp" alt="" width="34" height="34"><div><b>Mythi</b><small><i></i>Assistante IA · en direct</small></div><button class="mc-raz" type="button" aria-label="Recommencer la conversation" title="Recommencer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5"/></svg></button>';
    fil = d.createElement('div'); fil.className = 'mc-fil'; fil.setAttribute('role', 'log'); fil.setAttribute('aria-live', 'polite'); fil.setAttribute('aria-label', 'Conversation avec Mythi');
    saisie.insertBefore(entete, saisie.firstChild); saisie.insertBefore(fil, ta);
    suite = d.createElement('a'); suite.className = 'mc-suite'; suite.target = '_blank'; suite.rel = 'noopener';
    suite.innerHTML = '<svg aria-hidden="true"><use href="#lg-whatsapp"/></svg>Continuer sur WhatsApp';
    bas.appendChild(suite);
    bouton.firstChild.nodeValue = 'Envoyer ';
    ta.setAttribute('aria-label', 'Votre message à Mythi'); ta.rows = 1;
    entete.querySelector('.mc-raz').addEventListener('click', raz);
  }
  function raz() {
    gen++; reessai = null; if (ecrit) { ecrit.remove(); ecrit = null; }
    dits = []; fini = false; occupe = false; garder();
    f.classList.remove('mc-fini'); if (MF.viderRappel) MF.viderRappel(); suite.href = lienWA();
    try { sessionStorage.removeItem(CLE); } catch (e) {}
    fil.innerHTML = ''; ta.disabled = false; bouton.disabled = false;
    indice('Quel travail vous prend le plus de temps ?'); ta.value = ''; ta.style.height = ''; if (MF.majJoint) MF.majJoint(); ta.focus();
  }
  function fermer(msg, reprise) {
    var br = reprise ? '' : ta.value.trim(); /* 3 et 11 : un brouillon ne part jamais seul, et ne se perd pas */
    fini = true; ta.disabled = true; bouton.disabled = true;
    f.classList.add('mc-fini');
    if (br) {
      var cb = contact(br); if (cb && cb.type === 'tel' && MF.preparerRappel) MF.preparerRappel(cb.v);
      var note = 'Votre dernier message n’est pas parti : « ' + MF.couper(br, 200) + ' ». « Continuer sur WhatsApp » le reprend.';
      dits.push({ role: 'assistant', content: note, ici: true, brouillon: MF.couper(br, 600) }); bulle('assistant', note, true);
    }
    suite.href = lienWA(); if (window.MF && MF.ouvrirRappel) MF.ouvrirRappel(true); /* fin de démo : le numéro se demande ici, WhatsApp reste à côté */
    jourFin = MF.jour(); indice(msg || 'Continuez avec Mathys sur WhatsApp');
    if (!reprise) garder(); /* relire le fil ne prolonge pas sa conservation */
  }

  /* Pour le rappel : tout ce que le visiteur a envoyé, questions restées sans réponse comprises */
  MF.travail = travail; MF.aussi = aussi;
  MF.courriel = function () { /* le dernier mail écrit par le visiteur : il part avec le numéro, même si le début du fil est coupé */
    var mail = ''; dits.forEach(function (m) { var c = m.role === 'user' && !m.ex && contact(m.content); if (c) mail = c.type === 'mail' ? c.v : c.mail || mail; }); return mail;
  };
  MF.conversation = function () {
    return dits.filter(function (m) { return !(m.ici && m.role !== 'user'); })
      .map(function (m) { return { role: m.role, content: (m.ex ? '(exemple du site, pas écrit par le visiteur) ' : '') + m.content + (m.sans ? ' (resté sans réponse)' : '') }; });
  };

  /* Fin de démo : par jour. Onglet gardé ouvert jusqu'au lendemain : la conversation reprend. */
  var jourFin = '';
  d.addEventListener('visibilitychange', function () {
    if (!fini || d.hidden || jourFin === MF.jour()) return;
    fini = false; ta.disabled = false; bouton.disabled = false; f.classList.remove('mc-fini'); indice('Répondre à Mythi…'); garder();
  });

  /* ---------- Envoi ---------- */
  function question(v) {
    return /\?|^(?:combien|comment|est-ce|quels?|quelles?|pourquoi|quand|où|qui|peut-on|pouvez-vous|avez-vous|faites-vous)(?=\s|$|[.,!:;-])/i.test(v);
  }
  function finDemo() { return recuAffiche() ? "C’est la fin de cette démo. Mathys a déjà votre numéro : il vous rappelle." : 'C’est la fin de cette démo. Laissez votre numéro : Mathys vous rappelle, le diagnostic de 30 minutes est offert.'; }
  function recuAffiche() { return !f.querySelector('.recu-r').hidden; }
  function envoyer() {
    if (fini) return;
    var v = ta.value.trim(), ex = false;
    if (occupe && (v.length > 60 || question(v) || !contact(v))) return; /* pendant que Mythi répond, seules les coordonnées locales passent */
    var rejoue = !v && !!reessai; if (rejoue) { v = reessai.content; ex = !!reessai.ex; dits.splice(dits.indexOf(reessai), 1); } /* « Réessayer : … » : le bouton renvoie la question restée sans réponse */
    if (!v && !fil) { var p = (ta.dataset.exemple || '').trim(); if (p.length > 12) { v = p; ex = true; } }
    if (!v) { ta.focus(); return; }
    v = MF.couper(v, 600);
    var c = ex || rejoue ? null : contact(v), tel = c && c.type === 'tel';
    if (!fil && !c && !rejoue && ta.dataset.prefixe && /^(?:répondre|prendre|demander|trier|relancer|préparer|gérer|noter|mes|mon|ma|nos|notre|la|les?|l['’]|tou(?:t|te|s|tes)) ?/i.test(v) && !question(v)) v = MF.couper(('Occupe-toi de ' + v.charAt(0).toLowerCase() + v.slice(1)).replace(/ de les /, ' des ').replace(/ de le /, ' du '), 600); /* la phrase commencée par la page part entière ; une phrase déjà complète part telle quelle */
    var manque = !ex && !rejoue && !tel ? incomplet(v) : '';
    var prepare = tel && MF.preparerRappel && MF.preparerRappel(c.v);
    var court = (c || manque) && v.length <= 60 && !question(v) && seul(v, true); /* un besoin avec un numéro va aussi à Mythi */
    if (occupe && !court) return;
    var g = gen, moi = { role: 'user', content: v }; if (ex) moi.ex = true;
    if (court) moi.ici = true; else { reessai = null; moi.attend = true; }
    ouvrir();
    if (!dits.length && !fil.firstChild) { dits.push({ role: 'assistant', content: PRESENTATION, ici: true }); bulle('assistant', PRESENTATION, true); } /* dit d'emblée, gardé après un rechargement, jamais envoyé à l'IA */
    dits.push(moi); if (!rejoue) bulle('user', v, true); /* réessai : la bulle de la question est déjà là */
    ta.value = ''; ta.style.height = '';
    suite.href = lienWA();
    var mel = c && (c.type === 'mail' ? c.v : c.mail); if (mel && MF.nouveauMail) MF.nouveauMail(mel); /* 7 : le dernier mail écrit remplace celui du champ */
    if (manque) {
      var dit = MF.pourquoi(manque, true) + ' Écrivez-le en entier.';
      bulle('assistant', dit, true); dits.push({ role: 'assistant', content: dit, ici: true });
      if (court) { garder(); return; }
    } else if (c) { /* La consigne reste locale. Une vraie question poursuit son chemin vers Mythi. */
      var ok = 'Votre numéro est prêt, juste en dessous. Touchez « Rappelez-moi » et Mathys vous rappelle.';
      if (!MF.preparerRappel) {
        ok = (tel ? "Votre numéro" : "Votre mail") + " n’est pas encore parti. Touchez « Continuer sur WhatsApp » pour l’envoyer à Mathys.";
      } else if (tel && !prepare) {
        var numero = d.getElementById('numero').value;
        ok = recuAffiche() ? "Mathys a déjà votre numéro. Pour en changer, touchez « Corriger »." :
          d.getElementById('b-numero').classList.contains('part') ? "Votre rappel part avec le " + numero + ". Pour un autre numéro, attendez « Reçu », puis touchez « Corriger »." :
          "Le numéro prêt est le " + numero + ". Touchez « Rappelez-moi » pour l’envoyer, ou changez-le juste en dessous.";
      } else if (!tel) {
        ok = d.getElementById('b-numero').classList.contains('part') ? "Mathys n’a pas encore votre mail. Votre rappel part : attendez « Reçu », puis touchez « Corriger » pour l’ajouter." :
          recuAffiche() ? "Mathys a déjà votre numéro. Pour ajouter ce mail, touchez « Corriger »." : (MF.contact(d.getElementById('numero').value) || {}).type === 'tel' ? "Mathys n’a pas encore votre mail. Touchez « Rappelez-moi » : il part avec votre numéro." : "Mathys n’a pas encore votre mail. Laissez votre numéro juste en dessous : il vous rappelle, et votre mail part avec.";
        MF.ouvrirRappel(true);
      }
      bulle('assistant', ok, true); dits.push({ role: 'assistant', content: ok, ici: true });
      if (court) { garder(); if (!d.getElementById('rappel').hidden) MF.montrer(d.getElementById('rappel')); return; }
    }
    indice('Répondre à Mythi…');
    occupe = true; bouton.disabled = true; garder(); /* un rechargement pendant la réponse ne perd pas la question */
    ecrit = d.createElement('div'); ecrit.className = 'mc-ecrit'; ecrit.setAttribute('aria-label', 'Mythi écrit'); ecrit.innerHTML = '<i></i><i></i><i></i>';
    setTimeout(function () { if (occupe && ecrit) { fil.appendChild(ecrit); bas_du_fil(); } }, reduit ? 0 : 250);
    var ctl = 'AbortController' in window ? new AbortController() : null, minuterie = setTimeout(function () { if (ctl) ctl.abort(); }, 30000);
    var t0 = Date.now();
    fetch(RELAIS, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl ? ctl.signal : undefined,
      body: JSON.stringify({ messages: pourIA() })
    }).then(function (r) { return r.json(); }).then(function (r) {
      /* une réponse jamais avant 700 ms : on voit Mythi « écrire » */
      var attente = Math.max(0, (reduit ? 0 : 700) - (Date.now() - t0));
      setTimeout(function () { if (g === gen) repondre(r, moi); }, attente);
    }).catch(function () { if (g === gen) repondre({ ok: false, repli: true, raison: 'reseau', texte: REPLI }, moi); })
      .then(function () { clearTimeout(minuterie); });
  }
  function repondre(r, moi) {
    occupe = false; bouton.disabled = false; delete moi.attend;
    if (ecrit) { ecrit.remove(); ecrit = null; }
    if (r && r.ok && r.texte) {
      [].forEach.call(fil.querySelectorAll('.mc-r'), function (x) { x.remove(); });
      dits.push({ role: 'assistant', content: r.texte, sig: r.sig });
      bulle('assistant', r.texte, true);
      if (r.restant === 0) {
        var g = gen;
        setTimeout(function () { if (g === gen) bulle('assistant', finDemo(), true, true); }, reduit ? 0 : 900);
        fermer('On continue avec Mathys sur WhatsApp');
      }
    } else {
      /* repli : la question du visiteur sort de l'historique pour pouvoir réessayer */
      moi.sans = true; /* elle part quand même avec le numéro, à sa place dans la conversation */
      var rp = fil.querySelector('.mc-r:last-child'); if (rp) rp.remove(); /* réessai raté : la bulle de repli est remplacée, pas empilée */
      var coupe = navigator.onLine === false;
      var texte = recuAffiche() ? "Je ne peux pas vous répondre pour l’instant. Mathys a déjà votre numéro : il vous rappelle." : r && r.raison === 'reseau' ? "La réponse n’arrive pas. Votre question est gardée : touchez la flèche pour réessayer." : (r && r.texte) || REPLI;
      bulle('assistant', coupe ? "La connexion a coupé. Votre question est gardée : touchez la flèche pour réessayer." : texte, true, true);
      if (window.MF && MF.ouvrirRappel) MF.ouvrirRappel(true);
      if (!coupe && r && (r.raison === 'visiteur' || r.raison === 'plafond' || r.raison === 'jour' || r.raison === 'cle')) fermer();
      else { reessai = moi; indice('Réessayer : ' + MF.couper(moi.content, 40) + '…'); }
    }
    garder();
    var ou = d.activeElement;
    if (!fini && matchMedia('(hover: hover)').matches && (!ou || ou === d.body || f.contains(ou) && !ou.closest('#rappel'))) ta.focus({ preventScroll: true });
  }

  /* Le formulaire part dans le chat, plus dans le mail (capture : passe avant ia.js) */
  d.addEventListener('submit', function (e) {
    if (e.target !== f) return;
    e.preventDefault(); e.stopImmediatePropagation();
    envoyer();
  }, true);
  ta.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); envoyer(); }
  });
  ta.addEventListener('input', function () {
    if (!fil) return;
    ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 120) + 'px';
  });

  bouton.disabled = false; ta.disabled = false; /* Firefox remet l'état d'avant le rechargement */
  /* Conversation reprise après un rechargement de la page (même onglet) */
  try {
    var s = JSON.parse(sessionStorage.getItem(CLE) || 'null');
    if (s && s.d && s.d.length) {
      ouvrir(); dits = s.d; reessai = dits[s.r] || null;
      dits.forEach(function (m) { if (m.attend) { delete m.attend; m.sans = true; reessai = m; } bulle(m.role, m.content, false); }); /* rechargée avant la réponse : à renvoyer d'un geste */
      suite.href = lienWA(); indice(reessai ? 'Réessayer : ' + MF.couper(reessai.content, 40) + '…' : 'Répondre à Mythi…');
      if (MF.majJoint) MF.majJoint(); /* le rappel a pu rouvrir avant le retour du fil */
      /* un mail attend son numéro : « juste en dessous » reste vrai après un rechargement */
      if (MF.ouvrirRappel && dits.some(function (m) { var c = m.role === 'user' && !m.ex && contact(m.content); return c && c.type === 'mail'; })) MF.ouvrirRappel(true);
      if (s.fini && (!s.jour || s.jour === MF.jour())) { fermer('', true); bulle('assistant', finDemo(), false, true); } /* la limite est par jour : le lendemain, on peut reprendre */
    }
  } catch (e) { /* conversation illisible : on repart à neuf */ }
})();
