/* Chat Mythi : la saisie du héros de la page IA devient une vraie conversation.
 * L'IA passe par un relais serveur (relais-mythi/mythi.php) : aucune clé ici.
 * Repli : si le relais ne répond pas, Mythi renvoie vers WhatsApp (Mathys). */
(function () {
  var d = document, f = d.getElementById('diagnostic');
  if (!f) return;
  var local = /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
  var RELAIS = window.MYTHI_RELAIS || (local ? 'http://127.0.0.1:8893/mythi.php' : 'https://pepsmacros.com/mythi/mythi.php');
  var TEL = '0489 99 36 11', WA = 'https://wa.me/32489993611?text=';
  var REPLI = 'Je suis débordée pour quelques minutes. Laissez votre numéro : Mathys vous rappelle, le diagnostic de 30 minutes est offert.';
  var reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CLE = 'mythi-chat-v1';

  var ta = f.querySelector('textarea'), saisie = f.querySelector('.saisie');
  var bouton = f.querySelector('button[type=submit]'), bas = f.querySelector('.saisie-b');
  var gen = 0, reessai = '', hist = [], occupe = false, fini = false, fil, entete, suite, ecrit, ph = '';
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
    '.mc-raz{margin-left:auto;flex:none;display:grid;place-items:center;width:36px;height:36px;border:0;background:none;color:var(--gris);cursor:pointer;border-radius:50%;transition:background .2s,color .2s}',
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
  function lienWA() {
    var t = hist.length ? hist[0].content : '';
    return WA + encodeURIComponent('Bonjour Mathys, je viens de parler avec Mythi sur votre site. Je voudrais le diagnostic IA offert.' + (t ? '\nCe qui me prend le plus de temps : ' + t.slice(0, 200) : ''));
  }
  function garder() { try { sessionStorage.setItem(CLE, JSON.stringify({ h: hist, fini: fini })); } catch (e) {} }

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
    gen++; reessai = ''; if (ecrit) { ecrit.remove(); ecrit = null; }
    hist = []; fini = false; occupe = false; garder();
    f.classList.remove('mc-fini'); if (window.MF && MF.fermerRappel) MF.fermerRappel();
    try { sessionStorage.removeItem(CLE); } catch (e) {}
    fil.innerHTML = ''; ta.disabled = false; bouton.disabled = false;
    indice('Quel travail vous prend le plus de temps ?'); ta.value = ''; ta.focus();
  }
  function fermer(msg) {
    fini = true; ta.disabled = true; bouton.disabled = true; ta.value = '';
    f.classList.add('mc-fini'); suite.href = lienWA(); if (window.MF && MF.ouvrirRappel) MF.ouvrirRappel(true); /* fin de démo : le numéro se demande ici, WhatsApp reste à côté */
    indice(msg || 'Continuez avec Mathys sur WhatsApp');
    garder();
  }

  window.MF = window.MF || {}; MF.question = function () { return reessai; }; /* Mythi en panne : le travail décrit part quand même avec le numéro */
  MF.conversation = function () { return hist.map(function (m) { return { role: m.role, content: m.content }; }); };

  /* ---------- Envoi ---------- */
  function envoyer() {
    if (occupe || fini) return;
    var v = ta.value.trim();
    var rejoue = !v && !!reessai; if (rejoue) v = reessai; /* « Réessayer : … » : le bouton renvoie la question restée sans réponse */
    if (!v && !fil) { var p = (ta.dataset.exemple || ta.placeholder.replace(/\|$/, '')).trim(); if (p.length > 12) v = p; }
    reessai = '';
    if (!v) { ta.focus(); return; }
    v = Array.from(v).slice(0, 600).join(''); /* jamais un émoji coupé en deux */
    var g = gen;
    ouvrir();
    hist.push({ role: 'user', content: v }); if (!rejoue) bulle('user', v, true); /* réessai : la bulle de la question est déjà là */
    ta.value = ''; ta.style.height = ''; indice('Répondre à Mythi…');
    suite.href = lienWA();
    occupe = true; bouton.disabled = true;
    ecrit = d.createElement('div'); ecrit.className = 'mc-ecrit'; ecrit.setAttribute('aria-label', 'Mythi écrit'); ecrit.innerHTML = '<i></i><i></i><i></i>';
    setTimeout(function () { if (occupe && ecrit) { fil.appendChild(ecrit); bas_du_fil(); } }, reduit ? 0 : 250);
    var ctl = 'AbortController' in window ? new AbortController() : null, minuterie = setTimeout(function () { if (ctl) ctl.abort(); }, 30000);
    var t0 = Date.now();
    fetch(RELAIS, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl ? ctl.signal : undefined,
      body: JSON.stringify({ messages: hist.map(function (m) { return m.sig ? { role: m.role, content: m.content, sig: m.sig } : { role: m.role, content: m.content }; }) })
    }).then(function (r) { return r.json(); }).then(function (r) {
      /* une réponse jamais avant 700 ms : on voit Mythi « écrire » */
      var attente = Math.max(0, (reduit ? 0 : 700) - (Date.now() - t0));
      setTimeout(function () { if (g === gen) repondre(r); }, attente);
    }).catch(function () { if (g === gen) repondre({ ok: false, repli: true, raison: 'reseau', texte: REPLI }); })
      .then(function () { clearTimeout(minuterie); });
  }
  function repondre(r) {
    occupe = false; bouton.disabled = false;
    if (ecrit) { ecrit.remove(); ecrit = null; }
    if (r && r.ok && r.texte) {
      hist.push({ role: 'assistant', content: r.texte, sig: r.sig });
      bulle('assistant', r.texte, true);
      if (r.restant === 0) {
        var g = gen;
        setTimeout(function () { if (g === gen) bulle('assistant', 'C’est la fin de cette démo. Laissez votre numéro : Mathys vous rappelle, le diagnostic de 30 minutes est offert.', true, true); }, reduit ? 0 : 900);
        fermer('On continue avec Mathys sur WhatsApp');
      }
    } else {
      /* repli : la question du visiteur sort de l'historique pour pouvoir réessayer */
      var u = hist.pop();
      var rp = fil.querySelector('.mc-r:last-child'); if (rp) rp.remove(); /* réessai raté : la bulle de repli est remplacée, pas empilée */
      bulle('assistant', (r && r.texte) || REPLI, true, true);
      if (window.MF && MF.ouvrirRappel) MF.ouvrirRappel(true);
      if (r && (r.raison === 'visiteur' || r.raison === 'plafond' || r.raison === 'jour' || r.raison === 'cle')) fermer();
      else if (u) { reessai = u.content; indice('Réessayer : ' + u.content.slice(0, 40) + '…'); }
    }
    garder();
    if (!fini && matchMedia('(hover: hover)').matches && !(d.activeElement && d.activeElement.closest('#rappel'))) ta.focus({ preventScroll: true });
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

  /* Conversation reprise après un rechargement de la page (même onglet) */
  try {
    var s = JSON.parse(sessionStorage.getItem(CLE) || 'null');
    if (s && s.h && s.h.length) {
      ouvrir(); hist = s.h;
      if (hist[hist.length - 1].role === 'user') hist.pop();
      hist.forEach(function (m) { bulle(m.role, m.content, false); });
      suite.href = lienWA(); indice('Répondre à Mythi…');
      if (s.fini) fermer();
    }
  } catch (e) {}
})();
