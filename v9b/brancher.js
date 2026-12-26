/* Le haut de page et tous les boutons « Ma maquette » ouvrent le parcours. Venu de SA maquette : le parcours commence au numéro. */
(function () {
  var d = document, f = d.getElementById('lead'), nom = d.getElementById('nom'), venu = null, sait = !window.MFvenu; if (!f || !window.Parcours || !window.MF || !MF.envoyer) return;
  var m = (location.search.match(/[?&]m=([a-z0-9-]+)(&|$)/) || [])[1];
  function connu() { return venu || (m && MF.recu('venu-' + m)) || null; }
  if (window.MFvenu) MFvenu.then(function (x) { if (x && m) MF.recu('venu-' + m, x); venu = x; venu = Parcours.venu = connu(); sait = true; }, function () { venu = Parcours.venu = connu(); sait = true; });
  function ouvrir(s) {
    var burger = d.querySelector('.burger');
    if (burger && d.documentElement.classList.contains('menu')) { burger.click(); s = burger; } /* le menu se ferme derrière la fenêtre */
    function va() { sait = true; Parcours.ouvrir({ nom: nom.value, venu: connu(), source: s }); }
    if (sait) return va();
    s.setAttribute('aria-busy', 'true'); /* le nom de sa maquette arrive : deux secondes au plus */
    Promise.race([MFvenu, new Promise(function (r) { setTimeout(r, 2000); })]).then(va, va).then(function () { s.removeAttribute('aria-busy'); });
  }
  d.addEventListener('submit', function (e) { if (e.target === f || e.target.matches('.js-parc')) { e.preventDefault(); e.stopImmediatePropagation(); ouvrir(e.target.querySelector('button')); } }, true);
  d.addEventListener('click', function (e) { var a = e.target.closest('.js-mail'); if (!a) return; e.preventDefault(); e.stopImmediatePropagation(); ouvrir(a); }, true);
  d.addEventListener('mf-nom', function (e) { if (!venu && nom.value !== e.detail) { nom.value = e.detail; nom.dispatchEvent(new Event('input', { bubbles: true })); } });
  /* La liste des communes part dès qu'il touche un champ : prête quand la question arrive. */
  d.addEventListener('focusin', function (e) { if (MF.chargerCommunes && e.target.closest && e.target.closest('#lead,.js-parc')) MF.chargerCommunes(); });
  Parcours.branche = true; /* tout est posé : attente.js laisse passer les appuis */
})();
