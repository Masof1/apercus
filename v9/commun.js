/* v9 · comportements communs aux deux pages */
(function () {
  var d = document, H = d.documentElement;
  var reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.V9 = { reduit: reduit };

  /* En-tête : plein dès qu'on défile, sombre au-dessus des sections nuit */
  var tete = d.getElementById('tete'), nuits = [].slice.call(d.querySelectorAll('.nuit, .dx-hote'));
  var heros = d.querySelector('.heros');
  var barre = d.querySelector('.barre-tel, .bar');
  var form = d.querySelector('.heros #lead.hx'); /* accueil : la barre arrive dès que le formulaire est sorti de l'écran */
  /* un bouton « maquette » de la page est à l'écran : la barre ne le double pas */
  var boutons = [].slice.call(d.querySelectorAll('main .js-mail'));
  function aLecran(b) {
    var r = b.getBoundingClientRect(); if (!r.height || r.top > innerHeight - 40 || r.bottom < 80) return false;
    for (var e = b; e && e !== d.body; e = e.parentElement) { var s = getComputedStyle(e); if (s.visibility === 'hidden' || +s.opacity < .3) return false; }
    return true;
  }
  function maj() {
    var y = scrollY;
    tete.classList.toggle('plein', y > 8);
    var s = false;
    for (var i = 0; i < nuits.length; i++) { var r = nuits[i].getBoundingClientRect(); if (r.top < 40 && r.bottom > 40) { s = true; break; } }
    tete.classList.toggle('sombre', s);
    var hb = heros ? heros.getBoundingClientRect().bottom : 600;
    H.classList.toggle('barre', form ? form.getBoundingClientRect().bottom < 60 : hb < 80);
    var f = d.querySelector('.fin-c'); if (f) { var fr = f.getBoundingClientRect(); H.classList.toggle('sans-barre', fr.top < innerHeight * .8 && fr.bottom > 0 || !!form && boutons.some(aLecran)); }
    if (form) { var bas = innerHeight - 44, n = false; nuits.forEach(function (x) { var r = x.getBoundingClientRect(); if (r.top < bas && r.bottom > bas) n = true; }); H.classList.toggle('barre-nuit', n); } /* la barre s'accorde au fond, clair ou sombre */
    if (barre) barre.toggleAttribute('inert', !!heros && !H.classList.contains('barre') || H.classList.contains('sans-barre')); /* sans haut de page (prix, refonte), la barre est toujours affichée */
  }
  addEventListener('scroll', maj, { passive: true }); addEventListener('resize', maj); maj();
  if (form) { var repos; addEventListener('scroll', function () { clearTimeout(repos); repos = setTimeout(function () { maj(); repos = setTimeout(maj, 700); }, 450); }, { passive: true }); } /* un bouton apparu en fondu après l'arrêt */

  /* Menu téléphone */
  var burger = d.querySelector('.burger'), liens = d.querySelectorAll('.menu-tel a');
  function menu(o) {
    H.classList.toggle('menu', o); burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? 'Fermer le menu' : 'Ouvrir le menu');
    (o ? liens[0] : burger).focus({ preventScroll: true });
  }
  if (burger) {
    burger.addEventListener('click', function () { menu(!H.classList.contains('menu')); });
    liens.forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
    addEventListener('keydown', function (e) {
      if (!H.classList.contains('menu')) return;
      if (e.key === 'Escape') return menu(false);
      if (e.key !== 'Tab') return;
      /* Le bouton précède les liens dans la page. Boucler aux deux extrémités. */
      var dernier = liens[liens.length - 1];
      if (d.activeElement === (e.shiftKey ? burger : dernier)) { e.preventDefault(); (e.shiftKey ? dernier : burger).focus(); }
    });
    d.addEventListener('focusin', function (e) { if (H.classList.contains('menu') && !e.target.closest('.menu-tel,.burger')) burger.focus({ preventScroll: true }); });
    d.addEventListener('click', function (e) { if (H.classList.contains('menu') && !e.target.closest('.menu-tel,.burger')) menu(false); }); /* toucher le fond ferme le menu */
  }

  /* Traits au feutre : longueur réelle de chaque tracé pour le dessin */
  d.querySelectorAll('.dessine path').forEach(function (p) { try { p.style.setProperty('--l', Math.ceil(p.getTotalLength() + 2)); } catch (e) {} });

  /* Apparitions (une seule fois) */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -6% 0px' });
  d.querySelectorAll('.r, .tuile, .t4, .note, .dessine').forEach(function (el) { io.observe(el); });
  if (heros) requestAnimationFrame(function () { setTimeout(function () { heros.classList.add('pret'); }, 120); });

  /* Questions : une ouverte à la fois */
  var qs = d.querySelectorAll('.q-i');
  qs.forEach(function (q) {
    var b = q.querySelector('button');
    b.addEventListener('click', function () {
      var o = !q.classList.contains('on');
      qs.forEach(function (x) { x.classList.remove('on'); x.querySelector('button').setAttribute('aria-expanded', 'false'); });
      q.classList.toggle('on', o); b.setAttribute('aria-expanded', o);
    });
  });
})();
