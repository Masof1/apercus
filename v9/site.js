/* v9 · page Sites : venu d'un mail (?m=), le nom tapé s'écrit dans l'iPhone, galerie */
(function () {
  var d = document, $ = function (s) { return d.querySelector(s); }, $$ = function (s) { return [].slice.call(d.querySelectorAll(s)); };
  var IMG = '/v9/img/', MAIL = 'mathys@mfgraphic.be';
  var mailto = function (s, c) { return 'mailto:' + MAIL + '?subject=' + encodeURIComponent(s) + '&body=' + encodeURIComponent(c); };
  var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* 0. Venu d'un mail : ?m=<slug> (même liste que la v7) */
  var M = [
    { s: 'zorba-de15', k: 'zorba', n: 'Le Zorba', de: 'du Zorba' },
    { s: 'madame-papote-0d3d', k: 'papote', n: 'Madame Papote', de: 'de Madame Papote' },
    { s: 'ferme-du-chateau-de-soumoy-c096', k: 'soumoy', n: 'Ferme du Château de Soumoy', de: 'de la Ferme du Château de Soumoy' },
    { s: 'lugina-barbershop-b158', k: 'lugina', n: 'Lugina Barbershop', de: 'de Lugina Barbershop' },
    { s: 'garage-la1-0558', k: 'garage-la1', n: 'Garage L.A.1', de: 'du Garage L.A.1' },
    { s: 'chocolat-doutrelepont-20eb', k: 'doutrelepont', n: 'Georges Doutrelepont', de: 'de Georges Doutrelepont' },
    { s: 'manolo-madrid-0630', k: 'manolo', n: 'Manolo Madrid', de: 'de Manolo Madrid' },
    { s: 'gite-chambre-dhotes-taille-a-genettes-d078', k: 'genettes', n: 'Taille à Genettes', de: 'de Taille à Genettes' },
    { s: 'l-aura-d-epices-da93', k: 'aura', n: "L'aura d'épices", de: "de L'aura d'épices" }
  ];
  (function () {
    var slug = new URLSearchParams(location.search).get('m');
    if (!slug || !/^[a-z0-9-]+$/.test(slug)) return;
    var venu = $('#venu'), f = M.filter(function (x) { return x.s === slug; })[0];
    if (!f) {
      if (!/^(www\.)?mfgraphic\.be$/.test(location.hostname)) return;
      fetch('/' + slug + '/').then(function (r) { return r.ok ? r.text() : Promise.reject(); }).then(function (t) {
        var m = t.match(/<title>([^<]+)/); if (!m) return;
        var x = d.createElement('textarea'); x.innerHTML = m[1];
        var nom = x.value.split(/[·|]/).map(function (s) { return s.trim(); }).filter(function (s) { return s && !/^maquette$/i.test(s); })[0]; if (!nom) return;
        venu.innerHTML = 'Vous venez de la maquette <b></b>. <a href="/' + slug + '/">Revoir la maquette</a>';
        venu.querySelector('b').textContent = nom; venu.hidden = false;
      }).catch(function () {});
      return;
    }
    $('#t-a').textContent = 'Le site ' + f.de + '.';
    d.title = 'MFgraphic · Le site ' + f.de + ', déjà construit';
    $('#lede').innerHTML = 'Votre maquette est prête. Elle vous plaît&nbsp;? En ligne 48&nbsp;h après votre oui.';
    var im = $('#hero-img'); im.src = IMG + f.k + '-tel.webp'; im.alt = 'Maquette du site ' + f.de + ' sur iPhone';
    venu.innerHTML = '<a href="/' + f.s + '/">Revoir ma maquette en entier</a>'; venu.hidden = false;
    var lien = mailto('Le site ' + f.de, 'Bonjour Mathys,\n\nJ\'ai vu la maquette ' + f.de + '. Je suis intéressé.\n\n');
    $$('.js-mail').forEach(function (a) { a.href = lien; });
    $$('.js-cta').forEach(function (s) { s.textContent = 'Je veux ce site'; });
    var ld = $('#lead'); ld.dataset.lien = lien; ld.classList.add('sans-champ');
    $('#hero-cap').innerHTML = '<span class="feutre" style="--rot:-4deg">la vôtre&nbsp;!</span><span class="cap-n">' + esc(f.n) + '</span>';
    var av = $('#avant-c'); if (av) av.hidden = true; d.documentElement.dataset.venu = '1'; var ho = $('#h-obj'); if (ho) ho.dataset.e = 's';
    $('#fin-p').innerHTML = 'Un mail s\'ouvre, déjà rempli avec le nom ' + esc(f.de) + '. <b>Je vous réponds dans la journée.</b>';
  })();

  /* 1. Le nom tapé s'écrit dans l'iPhone ; le mail part déjà rempli */
  (function () {
    var lead = $('#lead'), nom = $('#nom'), gn = $('#gen-n'), heros = $('.heros'); if (!lead) return;
    var gn0 = gn ? gn.textContent : '', gs0 = gn ? gn.style.getPropertyValue('--gs') : '', parti = 0;
    var slug = function (v) { return v.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28); };
    nom.addEventListener('input', function () {
      var v = nom.value.replace(/\s+/g, ' ').trimStart().slice(0, 40), t = v.trim();
      heros.classList.toggle('tape', !!t);
      $$('.js-gnom').forEach(function (x) { x.textContent = t || 'Votre commerce'; });
      $$('.js-gnom-q').forEach(function (x) { x.textContent = t ? t.toLowerCase() : 'restaurant près de moi'; });
      $$('.js-dom,.js-dom2').forEach(function (x) { x.textContent = (t && slug(t) ? slug(t) : 'votre-commerce') + '.be'; });
      if (t) { gn.textContent = v; gn.style.setProperty('--gs', Math.min(17, Math.max(10, 230 / Math.max(v.length, 1))).toFixed(2) + 'cqw'); }
      else if (gn) { gn.textContent = gn0; if (gs0) gn.style.setProperty('--gs', gs0); else gn.style.removeProperty('--gs'); } /* champ vidé : l'iPhone revient à l'exemple */
    });
    lead.addEventListener('submit', function (e) {
      e.preventDefault();
      if (Date.now() - parti < 1500) return; parti = Date.now(); /* double clic ou Entrée répétée : un seul mail */
      if (lead.dataset.lien) { location.href = lead.dataset.lien; return; }
      var n = nom.value.trim();
      location.href = mailto(n ? 'Ma maquette · ' + n : 'Ma maquette', 'Bonjour Mathys,\n\nMon commerce : ' + n + '\n\n');
    });
  })();

  /* 2. Galerie : flèches */
  var gal = $('.gal');
  if (gal) $$('.gal-n button').forEach(function (b) {
    b.addEventListener('click', function () { gal.scrollBy({ left: +b.dataset.dir * gal.clientWidth * .7, behavior: window.V9 && V9.reduit ? 'auto' : 'smooth' }); });
  });

  /* 3. v10 · héros : la fiche Google → « Site web » → erreur Safari (avant), puis le site (après), en boucle */
  (function () {
    var o = $('#h-obj'), heros = $('.heros'); if (!o) return;
    if (d.documentElement.dataset.venu || (window.V9 && V9.reduit) || matchMedia('(prefers-reduced-motion: reduce)').matches) { o.dataset.e = 's'; return; }
    var etapes = [['g', 1300], ['appui', 360], ['c', 800], ['e', 2100], ['g2', 700], ['appui', 360], ['c2', 500], ['s', 6800]];
    var i = 0, t = null, vu = true;
    function pas() {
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