/* Les vraies recherches du parcours, à 0 € et sans clé : suggestions de Google, commerces autour de lui (OpenStreetMap, livré avec le site), noms de domaine (DNS).
   MF.recherche(nom, commune, metier) rend des promesses ; une recherche vide ou en panne rend null : l'étape est sautée, jamais une fausse ligne. */
(function () {
  var MF = window.MF = window.MF || {}, d = document;
  var sans = function (t) { return (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe'); };
  var cle = function (t) { return sans(t).replace(/&/g, ' et ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
  var I = function (f, n) { return { src: '/v9/img/' + f + '-tel' + '.webp', nom: n }; };
  /* re : reconnu dans le nom ; osm : les mêmes sur la carte ; mot : ce qu'on tape ; un, pl : ce qu'on écrit ; type : schema.org */
  var M = MF.METIERS = {
    barbier: { re: /\bbarb(er|ier)(s|shop)?\b/, osm: ['shop=hairdresser'], mot: 'barbier', un: 'un bon barbier', pl: 'coiffeurs et barbiers', type: 'BarberShop', im: [I('lugina', 'Lugina Barbershop'), I('studiok', 'Studio K')], fiche: ['Prendre rendez-vous', 'Coupe et barbe'] },
    coiffeur: { re: /\bcoif|\bhair|[abd-z]hair\b|\btifs?\b|\bdiminutif|\bbrushing/, osm: ['shop=hairdresser'], mot: 'coiffeur', un: 'un bon coiffeur', pl: 'coiffeurs', type: 'HairSalon', im: [I('studiok', 'Studio K'), I('lugina', 'Lugina Barbershop')], fiche: ['Prendre rendez-vous', 'Coupes et couleurs'] },
    boulangerie: { re: /\bboulang|\bpatiss|\bpains?\b|\bchocola|\bglac(es?|iers?)\b/, osm: ['shop=bakery', 'shop=pastry'], mot: 'boulangerie', un: 'une bonne boulangerie', pl: 'boulangeries', type: 'Bakery', im: [I('godefroid', 'Godefroid'), I('doutrelepont', 'Georges Doutrelepont')], fiche: ['Commander', 'Pains et gâteaux'] },
    boucherie: { re: /\bboucher|\bcharcut|\bsalaison/, osm: ['shop=butcher'], mot: 'boucherie', un: 'une bonne boucherie', pl: 'boucheries', type: 'ButcherShop', im: [I('godefroid', 'Godefroid'), I('manolo', 'Manolo Madrid')], fiche: ['Commander', 'Colis et plats'] },
    friterie: { re: /\bfrit(es?|eries?|uur|kot|ure)?\b|\bsnack|\bkebab|\bburger|burgers?\b|\bdurum/, osm: ['amenity=fast_food'], mot: 'friterie', un: 'une bonne friterie', pl: 'friteries et snacks', type: 'FastFoodRestaurant', im: [I('shanghai', 'Restaurant Shanghai'), I('manolo', 'Manolo Madrid')], fiche: ['Commander', 'La carte'] },
    cafe: { re: /\bcafe|\bbar\b(?! a (ongles|cils|sourcils|fleurs|beaute|pains?))|\bpub\b|\btaverne|\btea ?room|\bsalon de the\b|\bcoffee|\bestaminet/, osm: ['amenity=cafe', 'amenity=bar', 'amenity=pub'], mot: 'café', un: 'un chouette café', pl: 'cafés et bars', type: 'CafeOrCoffeeShop', im: [I('manolo', 'Manolo Madrid'), I('doutrelepont', 'Georges Doutrelepont')], fiche: ['Venir', 'La carte'] },
    gite: { re: /\bgites?\b|\bchambres? d|\bhotel|\bb ?& ?b\b|\bauberge|\blodge/, osm: ['tourism=guest_house', 'tourism=hotel', 'tourism=chalet', 'tourism=apartment'], mot: 'gîte', un: 'un joli gîte', pl: 'gîtes, chambres et hôtels', type: 'LodgingBusiness', im: [I('chrysalide', 'La Chrysalide'), I('genettes', 'Taille à Genettes')], fiche: ['Réserver', 'Les chambres'] },
    garage: { re: /\bgarage|\bcarross|\bauto(s|mobiles?)?\b|\bpneu|\bmecani/, osm: ['shop=car_repair', 'shop=tyres'], mot: 'garage', un: 'un garage sérieux', pl: 'garages', type: 'AutoRepair', im: [I('studiok', 'Studio K'), I('lugina', 'Lugina Barbershop')], fiche: ['Prendre rendez-vous', 'Entretien et réparation'] },
    institut: { re: /\bbeaut|\binstitut\b(?! (saint|sainte|st|ste|technique|provincial|notre)\b)|\bongl|\bspa\b|\besthet|\bmassage/, osm: ['shop=beauty', 'shop=massage'], mot: 'institut de beauté', un: 'un bon institut', pl: 'instituts', type: 'BeautySalon', im: [I('chrysalide', 'La Chrysalide'), I('studiok', 'Studio K')], fiche: ['Prendre rendez-vous', 'Les soins'] },
    fleuriste: { re: /\bfleuri|\bfleurs\b|\bfleur\b(?! de)|\bflor(al|ist|icult)/, osm: ['shop=florist'], mot: 'fleuriste', un: 'un bon fleuriste', pl: 'fleuristes', type: 'Florist', im: [I('doutrelepont', 'Georges Doutrelepont'), I('chrysalide', 'La Chrysalide')], fiche: ['Commander', 'Bouquets'] },
    restaurant: { re: /\brestos?\b|\brestaurant|\bpizz|\btrattor|\bbrasserie|\bosteria|\bbistro|\bcuisine\b|\bgrill|\bsushi|\bwok|\btable d|\bcreperie|\btraiteur/, osm: ['amenity=restaurant'], mot: 'restaurant', un: 'un bon restaurant', pl: 'restaurants', type: 'Restaurant', im: [I('shanghai', 'Restaurant Shanghai'), I('orient', 'Les Portes d’Orient')], fiche: ['Réserver une table', 'La carte'] },
    commerce: { osm: ['shop'], mot: 'magasin', un: 'un bon magasin', pl: 'commerces', type: 'LocalBusiness', im: [I('studiok', 'Studio K'), I('doutrelepont', 'Georges Doutrelepont')], fiche: ['Venir', 'Nos produits'] }
  };
  /* Les mots nets d'abord : « Barberini Pizzeria » et « Restaurant L'Auberge » sont des restaurants. Puis des mots entiers : ni « Sportif » ni « Florence » ne sont des métiers. */
  var NETS = [['restaurant', /\brestos?\b|\brestaurants?\b|\bpizzeria|\btrattoria|\bbrasserie|\bbistrot?\b|\bcreperie/], ['friterie', /\bfrit(erie|uur|kot)/], ['boulangerie', /\bboulang|\bpatisserie/], ['boucherie', /\bboucherie/], ['barbier', /\bbarber(shop)?\b|\bbarbier/], ['coiffeur', /\bcoiff/], ['garage', /\bgarage/], ['fleuriste', /\bfleuriste/], ['gite', /\bgites?\b|\bhotel\b/]];
  MF.metier = function (nom) { var n = sans(nom).replace(/[^a-z0-9&]+/g, ' ').trim(); for (var i = 0; i < NETS.length; i++) if (NETS[i][1].test(n)) return NETS[i][0]; for (var k in M) if (M[k].re && M[k].re.test(n)) return k; return ''; };
  MF.CLE = cle;

  function json(url, opt, ms) {
    var c = 'AbortController' in window ? new AbortController() : null, t = setTimeout(function () { if (c) c.abort(); }, ms || 8000);
    return fetch(url, Object.assign({ signal: c ? c.signal : undefined, credentials: 'omit' }, opt || {})).then(function (r) { if (!r.ok) throw r.status; return r.json(); }).then(function (x) { clearTimeout(t); return x; }, function (e) { clearTimeout(t); throw e; });
  }
  /* Google ne laisse pas lire ses suggestions par fetch, seulement par un programme. Il tourne dans un cadre isolé : ni la page, ni le numéro tapé, ni nos données ne lui sont accessibles. */
  function suggestions(q) {
    return new Promise(function (ok) {
      var f = d.createElement('iframe'), fini = false, t = setTimeout(function () { fin(null); }, 3500);
      function fin(l) { if (fini) return; fini = true; clearTimeout(t); removeEventListener('message', lire); f.remove(); ok(l); }
      function lire(e) {
        if (e.source !== f.contentWindow) return;
        var l = Array.isArray(e.data) ? e.data.filter(function (x) { return typeof x === 'string'; }).slice(0, 20).map(function (x) { return x.slice(0, 120); }) : null; fin(l);
      }
      addEventListener('message', lire);
      f.setAttribute('sandbox', 'allow-scripts'); f.setAttribute('aria-hidden', 'true'); f.credentialless = true; f.referrerPolicy = 'no-referrer'; f.tabIndex = -1; f.title = 'Recherche Google'; f.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden';
      var u = 'https://suggestqueries.google.com/complete/search?client=youtube&hl=fr&gl=be&callback=lu&q=' + encodeURIComponent(q);
      f.srcdoc = '<!doctype html><meta name="referrer" content="no-referrer"><script>function lu(x){var l=null;try{l=x[1].map(function(y){return y[0]})}catch(e){}parent.postMessage(l,"*")}<\/script><script src="' + u.replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '" onerror="parent.postMessage(null,\'*\')"><\/script>';
      d.body.appendChild(f);
    });
  }
  /* La carte : 45 000 commerces et 3 500 lieux de Belgique, livrés avec le site (© OpenStreetMap, ODbL) ; rien ne sort de la page */
  var LIEUX = [], ZONES = {}, attentes = [];
  var pris = {};
  function script(u) { return pris[u] = pris[u] || new Promise(function (ok, non) { var s = d.createElement('script'); s.src = '/v9/cartes/' + u + '.js'; s.onload = function () { s.remove(); ok(); }; s.onerror = function () { s.remove(); pris[u] = null; non(); }; d.head.appendChild(s); }); }
  var EXISTE = null; MF.lieux = function (t, z) { EXISTE = z ? z.split(',') : null; LIEUX = t.split(';').map(function (x) { x = x.split('|'); return { nom: x[0], c: cle(x[0]), lat: +x[1], lon: +x[2] }; }); };
  MF.zone = function (k, z) { ZONES[k] = z; };
  var charge; MF.chargerCommunes = function (f) { charge = charge || script('communes').catch(function () { charge = null; }); charge.then(f || function () {}); return charge; };
  function trouver(c) { var k = cle(c); return LIEUX.filter(function (x) { return x.c === k; })[0]; }
  MF.commune = function (c) { var x = trouver(c); return x ? x.nom : c.charAt(0).toUpperCase() + c.slice(1); };
  MF.communes = function (v) { var k = cle(v); if (k.length < 2) return []; var l = LIEUX.filter(function (x) { return x.c.indexOf(k) === 0; }); return l.length === 1 && l[0].c === k ? [] : l.slice(0, 3).map(function (x) { return x.nom; }); };
  /* Le même commerce : un nom contient l'autre, et leurs longueurs se valent */
  function proches(a, b) { return !!a && !!b && (a.indexOf(b) >= 0 || b.indexOf(a) >= 0) && Math.min(a.length, b.length) >= .6 * Math.max(a.length, b.length); }
  function lieu(nom, commune) { /* le centre de la commune ; puis, si OpenStreetMap connaît le commerce, sa rue et sa place exacte */
    return MF.chargerCommunes().then(function () { var x = trouver(commune); return x && { lat: x.lat, lon: x.lon, ville: x.nom }; }).then(function (c) {
      zones(c).forEach(function (z) { script('z-' + z).catch(function () {}); }); /* la carte se charge pendant qu'on cherche sa rue */
      return json('https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=be&addressdetails=1&accept-language=fr&limit=5&q=' + encodeURIComponent(nom + ', ' + commune), null, 3000).then(function (l) {
        var x = l.filter(function (y) { return /^(shop|amenity|tourism|craft|office|leisure)$/.test(y.category) && y.name && proches(cle(y.name), cle(nom)) && (c ? Math.abs(y.lat - c.lat) < .09 && Math.abs(y.lon - c.lon) < .14 : cle(y.display_name).indexOf(cle(commune)) >= 0); })[0];
        return x ? { lat: +x.lat, lon: +x.lon, ville: commune, exact: true, rue: [x.address.road, x.address.house_number].filter(Boolean).join(' ') } : c;
      }).catch(function () { return c; });
    });
  }
  function zones(c) {
    if (!c) return []; var i0 = Math.floor((c.lat - .075) / .2), i1 = Math.floor((c.lat + .075) / .2), j0 = Math.floor((c.lon - .12) / .3), j1 = Math.floor((c.lon + .12) / .3), l = [];
    for (var i = i0; i <= i1; i++) for (var j = j0; j <= j1; j++) if (!EXISTE || EXISTE.indexOf(i + '-' + j) >= 0) l.push(i + '-' + j);
    return l;
  }
  function carte(c, k, nom) {
    var t = k === 'barbier' ? 'coiffeur' : k; if (!c || k === 'commerce') return Promise.resolve(null);
    var l = zones(c);
    return Promise.all(l.map(function (z) { return ZONES[z] ? 0 : script('z-' + z).catch(function () {}); })).then(function () {
      var p = [], kx = Math.cos(c.lat * Math.PI / 180) * 11.132;
      l.forEach(function (z) { ((ZONES[z] || {})[t] || '').split(';').forEach(function (x) { if (!x) return; x = x.split('|'); var e = { x: (+x[1] + 20000 - c.lon * 1e4) * kx, y: (c.lat * 1e4 - x[0] - 490000) * 11.132, site: x[2] === '1', nom: x[3] }; e.d = Math.hypot(e.x, e.y); if (!(cle(e.nom) === cle(nom) && e.d < 3000)) p.push(e); }); });
      var r = [1000, 3000, 8000].filter(function (r) { return p.filter(function (e) { return e.d <= r; }).length >= 8; })[0] || 8000;
      p = p.filter(function (e) { return e.d <= r; }).sort(function (a, b) { return a.d - b.d; });
      return p.length >= 3 ? { rayon: r, points: p.slice(0, 260), n: p.length, site: p.filter(function (e) { return e.site; }).length, proche: c.exact ? (p.filter(function (e) { return e.nom && e.d > 5; })[0] || {}).nom : '' } : null;
    }).catch(function () { return null; });
  }
  /* Statut 3 : ce nom n'existe pas, donc semble libre ; 0 : pris ; tout autre statut est une panne, le nom n'est pas montré */
  function domaines(nom, commune) {
    var n = cle(nom).slice(0, 40).replace(/-$/, ''), v = cle(commune).slice(0, 20); if (n.length < 3) return Promise.resolve(null);
    var l = [n + '.be', n.replace(/-/g, '') + '.be', n + '.com', (n.indexOf(v) < 0 ? n + '-' + v : n.replace(/-/g, '')) + '.be'].filter(function (x, i, a) { return a.indexOf(x) === i; });
    return Promise.all(l.map(function (h) { return json('https://dns.google/resolve?type=NS&name=' + h, null, 3500).then(function (r) { return r.Status === 3 || r.Status === 0 ? { nom: h, libre: r.Status === 3 } : null; }, function () { return null; }); })).then(function (a) {
      a = a.filter(Boolean); if (!a.length) return null; var x = a.filter(function (y) { return y.libre; }), b = x.filter(function (y) { return /\.be$/.test(y.nom); })[0] || x[0];
      return { liste: a, mieux: b ? b.nom : '' };
    });
  }

  var faites = {};
  MF.recherche = function (nom, commune, metier) {
    var id = [cle(nom), cle(commune), metier].join('|'); if (faites[id]) return faites[id];
    var k = M[metier] ? metier : 'commerce', q = M[k].mot + ' ' + commune, L = lieu(nom, commune);
    return faites[id] = {
      metier: k, q: q,
      lieu: L,
      google: suggestions(q.toLowerCase()).then(function (l) { var qq = sans(q); var ici = new RegExp('(^|[^a-z0-9])' + sans(commune).replace(/[^a-z0-9]+/g, '[^a-z0-9]+') + '([^a-z0-9]|$)'); l = (l || []).filter(function (x) { return sans(x) !== qq && !/belgi/.test(x) && ici.test(sans(x)); }); return l.length >= 3 ? { q: q.toLowerCase(), n: l.length, liste: l } : null; }).then(function (g) { /* petite commune : ce que tapent les gens d'ici, sans la commune */
        if (g) return g; var q2 = M[k].mot + ' près de moi'; return suggestions(q2).then(function (l) { l = (l || []).filter(function (x) { return sans(x) !== sans(q2) && /pres de (moi|chez moi)\b/.test(sans(x)); }); return l.length >= 3 ? { q: q2, n: l.length, liste: l } : null; });
      }),
      carte: L.then(function (c) { return carte(c, k, nom); }),
      adresse: domaines(nom, commune)
    };
  };
  /* Un nom lisible, sans signe invisible ; vide s'il n'y a ni lettre ni chiffre */
  MF.nom = MF.nom || function (v) { v = (v || '').replace(/[\u00ad\u200b-\u200f\u2028-\u202e\u2060\ufeff]/g, '').replace(/\s+/g, ' ').trim(); return /[\p{L}\p{N}]/u.test(v) ? v : ''; };
  MF.cle = MF.cle || function () { return 'k' + Math.random().toString(16).slice(2, 14) + Date.now().toString(16); };
})();
