/* v9 · page Sites : venu d'une maquette (?m=), vraie demande envoyée, le nom tapé s'écrit dans l'iPhone, galerie */
(function () {
  var d = document, $ = function (s) { return d.querySelector(s); }, $$ = function (s) { return [].slice.call(d.querySelectorAll(s)); };
  var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  var venuDe = null; /* { s, n, de } quand le visiteur arrive de SA maquette */
  var leads = $$('.lead');
  function texteWA() {
    var n = ($('#nom').value || '').trim();
    if (venuDe) return 'Bonjour Mathys, j\'ai vu la maquette ' + venuDe.de + '. Je veux ce site.';
    return n ? 'Bonjour Mathys, je voudrais la maquette gratuite pour ' + n + '.' : 'Bonjour Mathys, je voudrais ma maquette gratuite.';
  }
  function majWA() { var u = MF.wa(texteWA()); $$('.js-wa,.barre-tel a[href*="wa.me"],.contact a[href*="wa.me"]').forEach(function (a) { a.href = u; }); }

  /* 0. Venu de SA maquette (nom lu dans l'en-tête de la page) : le reste de la page suit. Une maquette hors ligne laisse l'accueil habituel. */
  (function () {
    if (window.MFvenu) MFvenu.then(function (f) { if (f) accueillir(f); });
    function accueillir(f) {
      venuDe = f; d.title = 'MFgraphic · Le site ' + f.de + ', déjà construit';
      $$('.js-cta').forEach(function (s) { s.textContent = 'Je veux ce site'; });
      $$('.js-mail').forEach(function (a) { if (!a.querySelector('.js-cta')) a.firstChild.nodeValue = 'Je veux ce site'; });
      $$('.lead').forEach(function (l) { l.classList.add('sans-nom'); l.querySelector('[name=commerce]').value = f.n; });
      $('#hero-cap').innerHTML = '<span class="feutre" style="--rot:-4deg">la vôtre&nbsp;!</span><span class="cap-n">' + esc(f.n) + '</span>';
      $('#h-obj').dataset.e = 's';
      var im = $('#hero-img'); im.alt = 'Maquette du site ' + f.de + ' sur iPhone'; vraie(f, im);
      $('#t-fin').firstChild.nodeValue = 'On met '; $('#t-fin .souligne').firstChild.nodeValue = 'votre site'; $('#t-fin').lastChild.nodeValue = '\u00a0en ligne\u00a0?';
      $('#fin-p').innerHTML = '<b class="nw">En ligne 48&nbsp;h après votre oui</b>';
      majWA();
    }
    /* La vraie maquette dans l'iPhone (déjà dans le cache du visiteur : il en vient). ?r=moi : elle ne compte pas une visite de plus. */
    function vraie(f, im) {
      var vue = im.parentNode, q = d.createElement('iframe');
      q.className = 'vraie'; q.title = im.alt; q.tabIndex = -1; q.setAttribute('scrolling', 'no'); q.setAttribute('sandbox', 'allow-scripts allow-same-origin'); 
      var partir = function () { q.src = '/' + f.s + '/?r=moi'; }; if (d.readyState === 'complete') partir(); else addEventListener('load', partir); /* après la page, jamais avant */
      im.style.visibility = 'hidden'; vue.appendChild(q);
      function taille() { var k = vue.clientWidth / 390; if (!k) return; q.style.transform = 'scale(' + k + ')'; q.style.height = Math.ceil(vue.clientHeight / k) + 'px'; }
      taille(); if ('ResizeObserver' in window) new ResizeObserver(taille).observe(vue);
      q.addEventListener('load', function () {
        if (!q.src) return;
        q.classList.add('la');
        try { /* la barre d'état prend la couleur du haut de la maquette */
          var dd = q.contentDocument, st = dd.createElement('style'); st.textContent = '.maquette{display:none!important}'; dd.head.appendChild(st); /* le bandeau « Maquette proposée par… » n'a rien à dire ici */
          var e = dd.elementFromPoint(195, 6), c = '';
          for (; e && !c; e = e.parentElement) { var b = q.contentWindow.getComputedStyle(e).backgroundColor; if (b && !/rgba\(.*, 0(\.\d+)?\)|transparent/.test(b)) c = b; }
          var v = (c || 'rgb(255,255,255)').match(/[\d.]+/g).map(Number), sb = $('.heros-tel .ip-sb');
          sb.style.setProperty('--sb', c || '#fff'); sb.style.setProperty('--sbt', (v[0] * .3 + v[1] * .59 + v[2] * .11) > 150 ? '#000' : '#fff');
        } catch (x) { /* couleur par défaut gardée */ }
      });
    }
  })();
  majWA();
  $$('.moi-t span').forEach(function (x) { if (/dans la journée/.test(x.textContent)) x.textContent = 'Je réponds ' + MF.quand(); }); /* le soir : « demain », comme la page IA */

  /* 1. Le nom tapé s'écrit dans l'iPhone */
  (function () {
    var nom = $('#nom'), gn = $('#gen-n'), heros = $('.heros'); if (!nom) return;
    var gn0 = gn ? gn.textContent : '', gs0 = gn ? gn.style.getPropertyValue('--gs') : '';
    var slug = function (v) { return v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28); };
    function ecrire() {
      var v = nom.value.replace(/\s+/g, ' ').trimStart().slice(0, 40), t = v.trim();
      heros.classList.toggle('tape', !!t);
      $$('.js-gnom').forEach(function (x) { x.textContent = t || 'Votre commerce'; });
      $$('.js-gnom-q').forEach(function (x) { x.textContent = t ? t.toLowerCase() : 'restaurant près de moi'; });
      $$('.js-dom,.js-dom2').forEach(function (x) { x.textContent = (t && slug(t) ? slug(t) : 'votre-commerce') + '.be'; });
      if (t) { gn.textContent = v; gn.style.setProperty('--gs', Math.min(17, Math.max(10, 230 / Math.max(v.length, 1))).toFixed(2) + 'cqw'); }
      else if (gn) { gn.textContent = gn0; if (gs0) gn.style.setProperty('--gs', gs0); else gn.style.removeProperty('--gs'); } /* champ vidé : l'iPhone revient à l'exemple */
      majWA();
    }
    /* les deux formulaires (haut et bas de page) disent la même chose */
    ['commerce', 'contact'].forEach(function (c) {
      var ch = $$('.lead [name=' + c + ']');
      ch.forEach(function (x) { x.addEventListener('input', function () { ch.forEach(function (y) { if (y !== x) y.value = x.value; }); if (c === 'commerce') ecrire(); MF.propre(x.form); }); });
    });
  })();

  /* 1 bis. La demande part vraiment ; « Reçu » seulement si le service l'a reçue */
  var enCours = false; /* un seul départ pour les deux formulaires */
  leads.forEach(function (f) {
    var b = f.querySelector('button[type=submit]'), err = f.querySelector('.err'), rate = f.querySelector('.rate'), nom = f.querySelector('[name=commerce]'), jo = f.querySelector('[name=contact]');
    /* la touche « Suivant » du clavier passe au numéro */
    nom.addEventListener('keydown', function (e) { if (e.key === 'Enter' && nom.value.trim() && !jo.value.trim()) { e.preventDefault(); jo.focus(); } });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (enCours) return; MF.propre(f);
      var n = nom.value.trim(), c = MF.contact(jo.value);
      if (!venuDe && !n) return MF.erreur(nom, err, 'Écrivez le nom de votre commerce.');
      if (!c) return MF.erreur(jo, err, jo.value.trim() ? 'Je ne reconnais pas ce numéro ou ce mail. Exemple : 0470 12 34 56.' : 'Il me faut votre numéro ou votre mail pour vous répondre.');
      enCours = true; MF.occupe(b, true);
      MF.envoyer({ type: venuDe ? 'site' : 'maquette', commerce: n, contact: c.v, maquette: venuDe ? venuDe.s : '', site: f.querySelector('.piege').value }).then(function (ok) {
        enCours = false; MF.occupe(b, false);
        if (!ok) { MF.rate(rate, texteWA() + ' Pour me joindre : ' + c.v); return; }
        var ou = (c.type === 'tel' ? 'au ' : 'à ') + '<b>' + esc(c.v).replace(/ /g, '\u00a0') + '</b>';
        var txt = venuDe ? (c.type === 'tel' ? 'Je vous appelle ' : 'Je vous écris ') + MF.quand() + ' ' + ou + '.' : 'Votre maquette arrive sous 24&nbsp;h. Je vous l’envoie ' + ou + '.';
        leads.forEach(function (l) {
          var r = l.querySelector('.recu');
          r.innerHTML = '<svg class="recu-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><div><p class="recu-t">Reçu' + (venuDe ? '' : ', <span></span>') + '.</p><p>' + txt + '</p><button type="button" class="recu-c">Corriger</button></div>';
          if (!venuDe) r.querySelector('.recu-t span').textContent = n;
          l.querySelector('.saisie').hidden = true; r.hidden = false;
          r.querySelector('.recu-c').addEventListener('click', function () { d.documentElement.classList.remove('envoye'); leads.forEach(function (x) { x.querySelector('.recu').hidden = true; x.querySelector('.saisie').hidden = false; }); l.querySelector('[name=contact]').focus(); });
        });
        d.documentElement.classList.add('envoye');
        f.querySelector('.recu').focus({ preventScroll: true }); MF.montrer(f.querySelector('.recu'));
      });
    });
  });

  /* 1 ter. « Ma maquette », partout sur la page : va au formulaire le plus proche, curseur dans le premier champ vide */
  function versFormulaire(e) {
    if (e) e.preventDefault();
    var f = leads.slice().sort(function (a, b) { return Math.abs(a.getBoundingClientRect().top) - Math.abs(b.getBoundingClientRect().top); })[0], fait = !f.querySelector('.recu').hidden;
    var ch = [].filter.call(f.querySelectorAll('.champ input'), function (x) { return x.offsetParent && !x.value; })[0] || f.querySelector('button[type=submit]');
    f.scrollIntoView({ behavior: window.V9 && V9.reduit ? 'auto' : 'smooth', block: 'center' });
    if (!fait) ch.focus({ preventScroll: true });
  }
  $$('.js-mail').forEach(function (a) { a.addEventListener('click', versFormulaire); });
  if (location.hash === '#lead') setTimeout(function () { ($('#nom').offsetParent ? $('#nom') : $('#joindre')).focus({ preventScroll: true }); }, 300); /* venu d'une page ville ou métier */

  /* 2. Galerie : flèches */
  var gal = $('.gal');
  if (gal) $$('.gal-n button').forEach(function (b) {
    b.addEventListener('click', function () { gal.scrollBy({ left: +b.dataset.dir * gal.clientWidth * .7, behavior: window.V9 && V9.reduit ? 'auto' : 'smooth' }); });
  });

  /* 3. v10 · héros : la fiche Google → « Site web » → erreur Safari (avant), puis le site (après), en boucle */
  (function () {
    var o = $('#h-obj'), heros = $('.heros'), arret = false; if (!o) return;
    if (window.MFvenu) MFvenu.then(function (f) { if (f) { arret = true; o.dataset.e = 's'; } });
    if (d.documentElement.dataset.venu || (window.V9 && V9.reduit) || matchMedia('(prefers-reduced-motion: reduce)').matches) { o.dataset.e = 's'; return; }
    var etapes = [['g', 1300], ['appui', 360], ['c', 800], ['e', 2100], ['g2', 700], ['appui', 360], ['c2', 500], ['s', 6800]];
    var i = 0, t = null, vu = true;
    function pas() {
      if (arret) return;
      if (heros.classList.contains('tape')) { o.dataset.e = 's'; o.classList.remove('appui'); t = setTimeout(pas, 600); return; }
      if (!vu || d.hidden) { t = setTimeout(pas, 500); return; }
      var e = etapes[i];
      if (e[0] === 'appui') o.classList.add('appui'); else { o.classList.remove('appui'); o.dataset.e = e[0]; }
      i = (i + 1) % etapes.length; t = setTimeout(pas, e[1]);
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vu = es[0].isIntersecting; }).observe(o);
    pas();
  })();
})();
