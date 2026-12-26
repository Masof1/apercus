/* Appel final. Un nom connu (haut de page, parcours, maquette) : son enseigne s'allume. Sinon : la photo de Mathys et un champ. */
(function () {
  var d = document, s = d.querySelector('.fin[data-ens]'), nom = d.getElementById('nom'); if (!s || !nom) return;
  var ens = s.querySelector('form.ens,.ez-form'), ch = [].slice.call(s.querySelectorAll('input[name=commerce]')), ecran = s.querySelector('.ip-ecran');
  var slug = function (v) { return v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28).replace(/-$/, ''); };
  function dire(k, t) { [].forEach.call(s.querySelectorAll(k), function (x) { x.textContent = t; }); }
  function ecrire(v, montrer) {
    var t = v.replace(/\s+/g, ' ').trim().slice(0, 40);
    ch.forEach(function (x) { if (x !== d.activeElement) x.value = v; x.style.setProperty('--n', Math.max(6, t.length || 14)); });
    dire('.js-fin-nom,.js-ez-nom', t || 'Votre commerce'); dire('.js-fin-dom', (slug(t) || 'votre-commerce') + '.be'); dire('.js-fin-init', (t || 'V').charAt(0).toUpperCase());
    if (montrer) s.dataset.ens = t ? 'oui' : 'non';
    viser(); d.dispatchEvent(new Event('mf-ens'));
  }
  /* le site s'ouvre depuis le bouton touché, quelle que soit la longueur du nom */
  function viser() {
    var w = s.querySelector('.eg-w'), p = s.querySelector('.eg-d'); if (!w || !ecran || !ecran.clientHeight) return;
    var y = w.offsetHeight / 2, e = w; while (e && e !== ecran) { y += e.offsetTop; e = e.offsetParent; }
    ecran.style.setProperty('--y', y + 'px'); p.style.top = y + 'px';
  }
  nom.addEventListener('input', function () { ecrire(nom.value, !s.contains(d.activeElement)); });
  ch.forEach(function (x) { x.addEventListener('input', function () { nom.value = x.value; nom.dispatchEvent(new Event('input', { bubbles: true })); ecrire(x.value); }); });
  d.addEventListener('mf-nom', function (e) { ecrire(e.detail || '', true); });
  s.addEventListener('submit', function () { ecrire(nom.value, true); }, true);
  if (window.MFvenu) MFvenu.then(function (f) { if (f) ecrire(f.n, true); });
  var garde = window.MF && MF.recu && ((MF.recu('parcours') || {}).draft || {}).name || '';
  if (nom.value || garde) { if (!nom.value) { nom.value = garde; nom.dispatchEvent(new Event('input', { bubbles: true })); } ecrire(nom.value, true); }
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(viser); addEventListener('resize', viser);
  new IntersectionObserver(function (l) { var v = l[0].isIntersecting; ens.classList.toggle('joue', v); if (v) { viser(); ens.classList.add('allume'); } }, { threshold: .25 }).observe(ens);
})();
