/* Page Mythi · le champ qui se montre : l'exemple s'écrit derrière un vrai curseur, tant que personne n'y touche */
(function () {
  var d = document, f = d.getElementById('diagnostic'), ta = d.getElementById('tache'), faux = f.querySelector('.exemple'), texte = faux && faux.querySelector('span'), reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EX = [ta.placeholder].concat((ta.dataset.exemples || '').split('|')); /* d'abord l'invitation (« Écrivez-moi… »), puis des phrases qu'il pourrait dire */
  var i = 0, j = EX[0].length, sens = -1, vu = true, minuteur, avant = f.classList.contains('mc-on'); /* déjà ouverte : une conversation reprise, la page ne bouge pas */
  var h = new Date().getHours(), salut = f.querySelector('.js-salut'); if (salut && (h >= 18 || h < 5)) salut.textContent = 'Bonsoir';
  function etat() {
    var ouvert = f.classList.contains('mc-on'), plein = !!ta.value;
    if (ouvert && !avant && innerWidth <= 900) scrollTo({ top: f.getBoundingClientRect().top + scrollY - 76, behavior: reduit ? 'auto' : 'smooth' }); /* au téléphone, la conversation vient se placer sous l'en-tête, entière à l'écran */
    avant = ouvert;
    f.classList.toggle('vide', !plein && !ouvert && d.activeElement !== ta); f.classList.toggle('plein', plein && !ouvert);
    f.querySelectorAll('.puce').forEach(function (p) { p.setAttribute('aria-pressed', plein && ta.value === p.dataset.texte); });
    if (!ouvert) { ta.style.height = 'auto'; if (ta.value) ta.style.height = Math.min(ta.scrollHeight, 150) + 'px'; }
  }
  function pose(n) { texte.textContent = EX[i].slice(0, n); ta.dataset.exemple = i ? EX[i] : ''; }
  function tape() {
    clearTimeout(minuteur); if (reduit || f.classList.contains('mc-on')) return;
    if (!vu || d.hidden || !f.classList.contains('vide')) { minuteur = setTimeout(tape, 500); return; }
    j += sens; pose(j); faux.classList.toggle('tape', j > 0 && j < EX[i].length);
    var t = sens > 0 ? 46 + (j * 37 % 40) : 17; /* une frappe humaine n'est pas régulière */
    if (j >= EX[i].length) { sens = -1; t = 2600; } else if (j <= 0) { sens = 1; i = (i + 1) % EX.length; t = 420; }
    minuteur = setTimeout(tape, t);
  }
  etat(); if (faux) { pose(j); minuteur = setTimeout(tape, 2400); }
  ta.addEventListener('focus', function () { if (!faux || f.classList.contains('mc-on')) return; ta.placeholder = EX[0]; ta.dataset.exemple = ''; etat(); }); /* il touche : l'invitation revient, la flèche n'envoie que ce qu'il écrit */
  ['input', 'blur'].forEach(function (e) { ta.addEventListener(e, etat); });
  f.addEventListener('click', function (e) { setTimeout(etat, 0); if (e.target.closest('.puce') && ta.value) { f.classList.remove('ecrit'); void f.offsetWidth; f.classList.add('ecrit'); } });
  new MutationObserver(etat).observe(f, { attributes: true, attributeFilter: ['class'], attributeOldValue: false });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vu = e[0].isIntersecting; }).observe(f);
})();

/* Page Mythi · les notifications défilent en boucle et Mythi tape sur son clavier, au même rythme. Rien ne les arrête, sauf la scène hors de l'écran, l'onglet caché ou le réglage « réduire les animations ». */
(() => {
  const scene = document.querySelector('.sc2'); if (!scene) return;
  const fil = scene.querySelector('.sc-fil'), cartes = [...fil.children], reduit = matchMedia('(prefers-reduced-motion: reduce)'), tete = document.getElementById('tete');
  const PAS = 2400; /* une frappe de Mythi (scene-2.css, « frappe ») = une carte */
  let debut = 0, visible = false, minuterie = 0;
  function avancer() {
    /* neuf cartes, quatre places : la dernière est suivie de la première comme de n'importe quelle autre */
    const carte = n => cartes[(debut + n) % cartes.length];
    fil.classList.add('sc-anime');
    ['sortie', 'haut', 'milieu', 'bas'].forEach((place, n) => { carte(n).dataset.place = place; });
    delete carte(cartes.length - 1).dataset.place;
    debut = (debut + 1) % cartes.length;
  }
  function tour() { avancer(); minuterie = setTimeout(tour, PAS); }
  function regler() {
    const marche = visible && !document.hidden && !reduit.matches;
    if (marche === !!minuterie) return; /* déjà dans le bon état : la boucle ne repart jamais de zéro */
    clearTimeout(minuterie); minuterie = 0;
    scene.classList.toggle('vit', marche);
    if (marche) minuterie = setTimeout(tour, 1100); else fil.classList.remove('sc-anime');
  }
  document.addEventListener('visibilitychange', regler); addEventListener('pageshow', regler); if (reduit.addEventListener) reduit.addEventListener('change', regler); else if (reduit.addListener) reduit.addListener(regler);
  new IntersectionObserver(e => { visible = e[e.length - 1].isIntersecting; regler(); }, { rootMargin: '-' + tete.offsetHeight + 'px 0px 0px' }).observe(scene);
})();

/* Page Mythi · les sept postes, une carte chacun au téléphone, tirés des mêmes fiches que sur ordinateur */
(function () {
  var d = document;
  /* 23 h 12 : au téléphone, toucher un moment amène l'écran qui change sous les yeux */
  d.querySelectorAll('#demo .temps button').forEach(function (b) { b.addEventListener('click', function () { if (innerWidth <= 980) { var t = d.querySelector('#demo .iph'); scrollTo({ top: t.getBoundingClientRect().top + scrollY - 84, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } }); });
  var hote = d.querySelector('#postes .postes'), F = window.FICHES; if (!hote || !F) return;
  var POSES = ['endormi', 'travail', 'excite-2', 'reflechit', 'travail', 'excite-2', 'reflechit'], bloc = d.createElement('div'), l = d.createElement('ul');
  bloc.className = 'postes-d'; l.className = 'pd-l'; l.tabIndex = 0; l.setAttribute('aria-label', 'Les sept postes, à faire glisser');
  F.forEach(function (h, k) {
    var t = d.createElement('div'), li = d.createElement('li'); t.innerHTML = h; li.className = 'pd' + (k ? '' : ' vu');
    li.innerHTML = '<div class="pd-h"><span class="pd-k"></span><img src="' + (window.MF_V9 || '/v9/') + 'mythi/' + POSES[k] + '.webp" alt="" loading="lazy" draggable="false"></div><h3></h3><p class="pd-d"></p><p class="pd-soir"></p><div class="pd-ou"></div>';
    li.querySelector('.pd-k').textContent = t.querySelector('.fiche-k').textContent;
    li.querySelector('h3').textContent = t.querySelector('h3').textContent; li.querySelector('.pd-d').textContent = t.querySelector('.fiche-d').textContent;
    li.querySelector('.pd-soir').textContent = t.querySelector('.prem').textContent; li.querySelector('.pd-ou').innerHTML = t.querySelector('.ou').innerHTML; l.appendChild(li);
  });
  bloc.appendChild(l); var barre = d.createElement('div'); barre.className = 'pd-b'; barre.setAttribute('aria-hidden', 'true'); barre.innerHTML = '<i></i>'; bloc.appendChild(barre); hote.parentNode.appendChild(bloc);
  var f = barre.firstChild; l.addEventListener('scroll', function () { var m = l.scrollWidth - l.clientWidth; f.style.transform = 'translate3d(' + (m > 0 ? l.scrollLeft / m * 100.3 : 0).toFixed(1) + 'px,0,0)'; }, { passive: true });
  if ('IntersectionObserver' in window) { var o = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('vu', e.intersectionRatio > .7); }); }, { root: l, threshold: [.7] }); [].forEach.call(l.children, function (x) { o.observe(x); }); }
})();

(function(){var n=document.querySelector('.bar'),b=n&&n.querySelector('.b-moi');if(!b)return;var h=n.querySelector('.b-ile,.b-bulle'),p=n.querySelector('.b-plus');
function mettre(o){h.classList.toggle('on',o);b.setAttribute('aria-expanded',o);p.inert=!o}
b.addEventListener('click',function(){mettre(!h.classList.contains('on'));b.focus({preventScroll:true})});
document.addEventListener('pointerdown',function(e){if(!h.contains(e.target))mettre(false)});
addEventListener('scroll',function(){if(h.classList.contains('on')&&!n.y)n.y=scrollY;if(n.y&&Math.abs(scrollY-n.y)>60){n.y=0;mettre(false)}},{passive:true});
n.addEventListener('keydown',function(e){if(e.key==='Escape'){mettre(false);b.focus()}})})();
/* quand la montrer : dès que la conversation est sortie de l'écran, jamais en double d'un bouton « Mon diagnostic », accordée au fond clair ou sombre */
(function () {
  var d = document, H = d.documentElement, bar = d.querySelector('.bar'), f = d.getElementById('diagnostic'), fin = d.querySelector('.fin-c');
  if (!bar || !f) return;
  var nuits = [].slice.call(d.querySelectorAll('.nuit')), bts = [].slice.call(d.querySelectorAll('main [data-mail]')), sous = [].slice.call(d.querySelectorAll('#demo button, main a[href*="wa.me"]')), repos;
  function aLecran(b) {
    var r = b.getBoundingClientRect(); if (!r.height || r.top > innerHeight - 40 || r.bottom < 80) return false;
    for (var e = b; e && e !== d.body; e = e.parentElement) { var s = getComputedStyle(e); if (s.visibility === 'hidden' || +s.opacity < .3) return false; }
    return true;
  }
  function maj() {
    if (innerWidth > 760) return;
    var y = f.getBoundingClientRect().bottom < 60, z = fin && fin.getBoundingClientRect(), bas = innerHeight - 44;
    var non = !!z && z.top < innerHeight * .8 && z.bottom > 0 || bts.some(aLecran) || sous.some(function (b) { var r = b.getBoundingClientRect(); return r.bottom > innerHeight - 90 && aLecran(b); });
    H.classList.toggle('barre', y); H.classList.toggle('sans-barre', non);
    H.classList.toggle('barre-nuit', nuits.some(function (x) { var r = x.getBoundingClientRect(); return r.top < bas && r.bottom > bas; }));
    bar.toggleAttribute('inert', !y || non);
  }
  /* l'en-tête s'accorde aussi à la carte sombre de la fin */
  var tete = d.getElementById('tete'), carte = fin;
  function entete() { if (!carte || !tete) return; var r = carte.getBoundingClientRect(); if (r.top < 40 && r.bottom > 40) tete.classList.add('sombre'); }
  addEventListener('scroll', entete, { passive: true }); addEventListener('resize', entete);
  addEventListener('scroll', function () { maj(); clearTimeout(repos); repos = setTimeout(function () { maj(); repos = setTimeout(maj, 700); }, 450); }, { passive: true });
  addEventListener('resize', maj); maj();
})();
