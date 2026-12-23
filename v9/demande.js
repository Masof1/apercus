/* 23/12 · Une vraie demande part de la page (maquette, « Je veux ce site », rappel).
   SERVICE : cash/marque/site/relais-demande, un mail à mathys@mfgraphic.be. En local, le serveur d'essai répond à sa place.
   Tant qu'il ne répond pas « ok », la page ne dit jamais « Reçu » : elle propose WhatsApp, message déjà rempli, ou l'appel. */
(function () {
  var SERVICE = /^(127\.0\.0\.1|localhost)$/.test(location.hostname) ? '/demande' : 'https://crm.mfgraphic.be/demande', d = document;
  var MF = window.MF = {};

  MF.contact = function (v) {
    v = (v || '').trim();
    if (v.indexOf('@') >= 0) return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/.test(v) ? { type: 'mail', v: v } : null;
    /* belge, français, luxembourgeois, avec ou sans indicatif, avec un prénom à côté : 8 à 14 chiffres suffisent, Mathys saura */
    var n = v.replace(/\D/g, '').length;
    return n >= 8 && n <= 14 ? { type: 'tel', v: v.replace(/\s+/g, ' ') } : null;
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
    if (oui) { b.style.minWidth = b.offsetWidth + 'px'; b.dataset.lab = l.textContent; l.textContent = 'Envoi…'; } else { l.textContent = b.dataset.lab; b.style.minWidth = ''; }
    b.setAttribute('aria-busy', oui); b.classList.toggle('part', oui);
  };

  /* Envoi raté : rien n'est perdu, la demande part autrement */
  MF.rate = function (zone, texte) {
    zone.innerHTML = '<p><b>L’envoi n’a pas marché.</b> Votre message est déjà écrit&nbsp;:</p><div class="lead-issues"><a class="js-rate-wa" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#lg-whatsapp"/></svg>L’envoyer sur WhatsApp</a><a href="tel:+32489993611">Appeler le 0489&nbsp;99&nbsp;36&nbsp;11</a></div>';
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
