/* 23/12 · Une vraie demande part de la page (maquette, « Je veux ce site », rappel).
   À BRANCHER avant la mise en ligne : remplacer SERVICE par l'adresse du service d'envoi (petit PHP chez OVH, comme inscription.php).
   Tant que rien ne répond « ok », la page ne dit jamais « Reçu » : elle propose WhatsApp, message déjà rempli, ou l'appel. */
(function () {
  var SERVICE = '/demande', d = document;
  var MF = window.MF = {};

  MF.contact = function (v) {
    v = (v || '').trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return { type: 'mail', v: v };
    var n = v.replace(/[\s./()-]/g, '').replace(/^00/, '+');
    if (/^(\+\d{10,14}|0\d{8,9})$/.test(n)) return { type: 'tel', v: v.replace(/\s+/g, ' ') };
    return null;
  };
  /* « dans la journée » n'est plus vrai le soir */
  MF.quand = function () { return new Date().getHours() < 18 ? 'dans la journée' : 'demain'; };

  MF.envoyer = function (donnees) {
    var ctl = 'AbortController' in window ? new AbortController() : null, minuterie = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
    donnees.page = location.pathname + location.search;
    return fetch(SERVICE, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(donnees), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.ok ? r.json() : { ok: false }; }).then(function (r) { return !!(r && r.ok === true); }, function () { return false; })
      .then(function (ok) { clearTimeout(minuterie); if (ok) d.dispatchEvent(new CustomEvent('mf-demande', { detail: donnees.type })); return ok; });
  };

  MF.wa = function (t) { return 'https://wa.me/32489993611?text=' + encodeURIComponent(t); };

  /* Bouton pendant l'envoi : même largeur, « Envoi… », un seul départ */
  MF.occupe = function (b, oui) {
    var l = b.querySelector('.js-lab') || b;
    if (oui) { b.style.minWidth = b.offsetWidth + 'px'; b.dataset.lab = l.textContent; l.textContent = 'Envoi…'; } else { l.textContent = b.dataset.lab; b.style.minWidth = ''; }
    b.setAttribute('aria-busy', oui); b.classList.toggle('part', oui);
  };

  /* Envoi raté : rien n'est perdu, la demande part autrement */
  MF.rate = function (zone, texte) {
    zone.innerHTML = '<p><b>L’envoi n’a pas marché.</b> Votre message est déjà écrit&nbsp;:</p><div class="lead-issues"><a class="js-rate-wa" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#lg-whatsapp"/></svg>L’envoyer sur WhatsApp</a><a href="tel:+32489993611">Appeler le 0489&nbsp;99&nbsp;36&nbsp;11</a></div>';
    zone.querySelector('.js-rate-wa').href = MF.wa(texte); zone.hidden = false;
  };
  MF.erreur = function (champ, zone, texte) {
    champ.setAttribute('aria-invalid', 'true'); champ.closest('.champ').classList.add('faux');
    zone.textContent = texte; zone.hidden = false; champ.focus();
  };
  MF.propre = function (f) {
    f.querySelectorAll('.faux').forEach(function (x) { x.classList.remove('faux'); });
    f.querySelectorAll('[aria-invalid]').forEach(function (x) { x.removeAttribute('aria-invalid'); });
    f.querySelectorAll('.err,.rate').forEach(function (x) { x.hidden = true; });
  };
})();
