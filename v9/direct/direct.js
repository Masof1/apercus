// Section « Le site se fait en direct » · v4 « Le code, puis le site, puis les visiteurs »
// Le défilement pilote le temps. Le code se tape (cache qui avance), le site se monte (transform / opacity),
// la courbe de visites se révèle (cache en scaleX). Rien d'autre ne bouge.
(() => {
  'use strict';

  /* ---------- Coloration syntaxique (couleurs de code : seules couleurs en dur de l'éditeur) ---------- */
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const sp = (c, s) => `<span class="t-${c}">${esc(s)}</span>`;
  const KW = /^(import|export|from|const|let|var|function|return|if|else|for|of|new|async|await|while|true|false|null|continue|break|in)\b/;
  function hlJS(ligne) {
    let o = '', s = ligne, prev = '';
    while (s.length) {
      let m;
      if ((m = /^\/\/.*/.exec(s))) o += sp('c', m[0]);
      else if ((m = /^(['"`])(?:\\.|(?!\1).)*\1/.exec(s))) o += sp('s', m[0]);
      else if ((m = /^\d+(\.\d+)?/.exec(s))) o += sp('n', m[0]);
      else if ((m = /^[A-Za-z_$][\w$]*/.exec(s))) {
        const id = m[0], suite = s.slice(id.length);
        if (prev === '.') o += /^\(/.test(suite) ? sp('f', id) : sp('p', id);
        else if (KW.test(id)) o += sp('k', id);
        else if (/^\(/.test(suite)) o += sp('f', id);
        else if (/^[A-Z][A-Z_]+$/.test(id)) o += sp('n', id);
        else o += esc(id);
      } else if ((m = /^=>|^[{}()\[\];,.:?=<>+\-*\/!&|]+/.exec(s))) o += sp('x', m[0]);
      else { m = [s[0]]; o += esc(s[0]); }
      prev = m[0].slice(-1); s = s.slice(m[0].length);
    }
    return o;
  }
  function hlCSS(ligne, etat) {
    let o = '', s = ligne;
    while (s.length) {
      let m;
      if ((m = /^\/\*.*?\*\//.exec(s))) o += sp('c', m[0]);
      else if ((m = /^"[^"]*"/.exec(s))) o += sp('s', m[0]);
      else if ((m = /^\{/.exec(s))) { etat.d++; o += sp('x', m[0]); etat.val = false; }
      else if ((m = /^\}/.exec(s))) { etat.d--; o += sp('x', m[0]); etat.val = false; }
      else if ((m = /^;/.exec(s))) { o += sp('x', m[0]); etat.val = false; }
      else if (etat.d > 0 && !etat.val && (m = /^(--[\w-]+|[a-z-]+)(?=\s*:)/.exec(s))) o += sp(m[0].startsWith('--') ? 'v' : 'p', m[0]);
      else if (etat.d > 0 && (m = /^:/.exec(s)) && !etat.val) { etat.val = true; o += sp('x', m[0]); }
      else if (etat.val && (m = /^#[0-9a-fA-F]{3,8}\b/.exec(s))) o += sp('n', m[0]);
      else if (etat.val && (m = /^-?\.?\d+(\.\d+)?(px|rem|em|vw|svh|ms|s|%|deg)?/.exec(s))) o += sp('n', m[0]);
      else if (etat.val && (m = /^[a-z-]+(?=\()/.exec(s))) o += sp('f', m[0]);
      else if (etat.val && (m = /^[A-Za-z-]+/.exec(s))) o += esc(m[0]);
      else if (etat.d === 0 && (m = /^@[\w-]+/.exec(s))) o += sp('k', m[0]);
      else if (etat.d === 0 && (m = /^[.#][\w-]+|^\[[^\]]+\]|^:[\w-]+/.exec(s))) o += sp('sel', m[0]);
      else if (etat.d === 0 && (m = /^[a-z][\w-]*/.exec(s))) o += sp('tag', m[0]);
      else if ((m = /^[,>+~()]+/.exec(s))) o += sp('x', m[0]);
      else { m = [s[0]]; o += esc(s[0]); }
      s = s.slice(m[0].length);
    }
    return o;
  }
  const colorer = (src, lang) => { const etat = { d: 0, val: false };
    return src.split('\n').map(l => lang === 'css' ? hlCSS(l, etat) : hlJS(l)); };

  /* ---------- Le code écrit pour chaque commerce (valide, à ses couleurs) ---------- */
  const SRC = {};
  SRC.garage = [
    { nom: 'itineraire.js', dossier: 'js', lang: 'js', src: `// itineraire.js · la carte du garage, sans tuile externe
import { rues, garage, noeuds, versCarte } from './carte-data.js';
import { statut } from './horaires.js';

const SVG = 'http://www.w3.org/2000/svg';
const VUE = { largeur: 760, hauteur: 560 };

function creer(nom, attrs = {}) {
  const el = document.createElementNS(SVG, nom);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
}

export function dessinerRues(groupe) {
  rues.forEach((rue, i) => {
    groupe.append(creer('path', {
      d: rue.d,
      class: \`rue rue--\${rue.rang}\`,
      style: \`--delai: \${i * 40}ms\`,
    }));
  });
}

export function poserEpingle({ x, y }) {
  const epingle = creer('g', { class: 'epingle', transform: \`translate(\${x} \${y})\` });
  epingle.append(creer('path', { d: 'M0 0C-14-18-20-30-20-40a20 20 0 0 1 40 0C20-30 14-18 0 0z' }));
  epingle.setAttribute('aria-label', 'Garage L.A.1');
  return epingle;
}

const km = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) / 62;
const minutes = (distance) => Math.round(distance * 1.3 / 0.58);

export function tracerTrajet(depart, arrivee) {
  const chemin = plusCourt(depart, arrivee);
  const longueur = chemin.reduce((s, p, i) => (i ? s + km(chemin[i - 1], p) : 0), 0);
  return { chemin, km: longueur.toFixed(1), min: minutes(longueur) };
}

function plusCourt(a, b) {
  const file = [{ p: a, cout: 0, via: [a] }];
  const vus = new Set([a.id]);
  while (file.length) {
    file.sort((u, v) => u.cout - v.cout);
    const { p, cout, via } = file.shift();
    if (p.id === b.id) return via;
    for (const n of p.voisins.map((id) => noeuds[id])) {
      if (vus.has(n.id)) continue;
      vus.add(n.id);
      file.push({ p: n, cout: cout + km(p, n), via: [...via, n] });
    }
  }
  return [];
}

export function afficherOuverture(heures, maintenant = new Date()) {
  const { ouvert, ferme } = statut(heures, maintenant);
  const puce = document.querySelector('[data-statut]');
  puce.classList.toggle('est-ouvert', ouvert);
  puce.textContent = ouvert ? \`Ouvert · ferme à \${ferme} h\` : 'Fermé · ouvre demain à 9 h';
}

navigator.geolocation?.getCurrentPosition(({ coords }) => {
  const trajet = tracerTrajet(versCarte(coords, VUE), garage);
  document.querySelector('[data-duree]').textContent = \`\${trajet.min} min · \${trajet.km} km\`;
  document.querySelector('[data-itineraire]').href =
    \`https://maps.google.com/?daddr=\${garage.lat},\${garage.lng}\`;
});` },
    { nom: 'theme.css', dossier: 'css', lang: 'css', src: `/* theme.css · Garage L.A.1 · atelier */
@font-face {
  font-family: "Saira";
  src: url(fonts/saira-800.woff2) format("woff2");
  font-weight: 800;
  font-display: swap;
}
:root {
  --fond: #111215;
  --atelier: #1b1d21;
  --encre: #f3f1ec;
  --rouge: #c8161d;
  --or: #f2c200;
  --rayon: 4px;
}
body {
  background: var(--fond);
  color: var(--encre);
  font: 400 18px/1.5 "Barlow", sans-serif;
}
.titre {
  font: 800 clamp(48px, 6.4vw, 92px)/.9 "Saira";
  text-transform: uppercase;
}
.titre em {
  color: var(--rouge);
  font-style: normal;
}
.service {
  display: grid;
  gap: 10px;
  padding: 28px;
  border-top: 2px solid var(--rouge);
  background: var(--atelier);
  transition: transform .2s cubic-bezier(.23, 1, .32, 1);
}
.service:hover { transform: translateY(-4px); }
.rue--grande { stroke: #3a3e47; stroke-width: 16; }
.rue--petite { stroke: #2a2d34; stroke-width: 8; }
.rue { fill: none; animation: tracer .8s var(--delai) both; }
@keyframes tracer {
  from { opacity: 0; }
  to { opacity: 1; }
}
.epingle { fill: var(--rouge); animation: chute .6s cubic-bezier(.34, 1.56, .64, 1); }
.trajet {
  stroke: var(--rouge);
  stroke-width: 8;
  stroke-linecap: round;
}
.puce.est-ouvert::before { background: #35c46a; }
@media (max-width: 760px) {
  .titre { font-size: 44px; }
  .service { padding: 20px; }
}` }
  ];
  SRC.zorba = [
    { nom: 'theme.css', dossier: 'css', lang: 'css', src: `/* theme.css · Le Zorba · identité méditerranéenne */
@font-face {
  font-family: "GFS Didot";
  src: url(fonts/gfs-didot.woff2) format("woff2");
  font-display: swap;
}
:root {
  --mer: #1F4E8C;
  --nuit: #10224f;
  --chaux: #F8F4EC;
  --lait: #fffdf8;
  --terre: #b9492a;
  --sable: #efe5d3;
  --encre: #14213d;
  --vague: 1.1s cubic-bezier(.23, 1, .32, 1);
}
html { background: var(--chaux); }
body {
  color: var(--encre);
  font: 400 17px/1.65 "Commissioner", sans-serif;
}
h1, h2, h3 {
  font-family: "GFS Didot", Georgia, serif;
  font-weight: 400;
  letter-spacing: -.01em;
}
.entete {
  background: var(--nuit);
  border-bottom: 1px solid rgb(255 255 255 / .08);
}
.heros {
  min-height: 100svh;
  display: grid;
  place-items: end start;
}
.heros h1 { font-size: clamp(72px, 11vw, 164px); }
.carte-colonnes {
  columns: 3 320px;
  column-gap: 72px;
}
.plat {
  display: flex;
  gap: 12px;
  break-inside: avoid;
  padding: 10px 0;
  border-bottom: 1px dotted var(--mer);
}
.plat b { font-family: "GFS Didot", serif; }
.frise {
  height: 24px;
  background: var(--meandre) repeat-x;
}
.bouton {
  background: var(--mer);
  color: var(--lait);
  border-radius: 999px;
  padding: 0 28px;
}
@keyframes vague {
  from { transform: translateY(-100%) skewY(-3deg); }
  to { transform: translateY(0) skewY(0); }
}
.identite-neuve { animation: vague var(--vague) both; }
@media (max-width: 760px) {
  .heros h1 { font-size: 72px; }
  .carte-colonnes { columns: 1; }
}` },
    { nom: 'galerie.js', dossier: 'js', lang: 'js', src: `// galerie.js · les photos de la maison, une à la fois, plein cadre
const piste = document.querySelector('[data-galerie]');
const photos = [...piste.children];
const points = document.querySelector('[data-points]');
let index = 0;

photos.forEach((photo, i) => {
  const point = document.createElement('button');
  point.setAttribute('aria-label', \`Photo \${i + 1} sur \${photos.length}\`);
  point.addEventListener('click', () => aller(i));
  points.append(point);
});

function aller(i) {
  index = (i + photos.length) % photos.length;
  piste.style.transform = \`translateX(\${-index * 100}%)\`;
  for (const p of points.children) p.removeAttribute('aria-current');
  points.children[index].setAttribute('aria-current', 'true');
}

let debut = null;
piste.addEventListener('pointerdown', (e) => { debut = e.clientX; });
piste.addEventListener('pointerup', (e) => {
  if (debut === null) return;
  const delta = e.clientX - debut;
  if (Math.abs(delta) > 48) aller(index + (delta < 0 ? 1 : -1));
  debut = null;
});

const minuteur = matchMedia('(prefers-reduced-motion: reduce)').matches
  ? 0
  : setInterval(() => aller(index + 1), 5200);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearInterval(minuteur);
});
aller(0);` }
  ];
  SRC.lugina = [
    { nom: 'reservation.js', dossier: 'js', lang: 'js', src: `// reservation.js · module de réservation du salon
import { JOURNAL, cle, envoyer } from './agenda.js';

const PRESTATIONS = [
  { id: 'coupe', nom: 'Coupe homme', minutes: 30 },
  { id: 'barbe', nom: 'Barbe', minutes: 20 },
  { id: 'coupe-barbe', nom: 'Coupe + barbe', minutes: 45 },
];
const OUVERT = { 0: [660, 1140], 2: [540, 1110], 3: [540, 1110], 4: [540, 1110], 5: [540, 1110], 6: [540, 1110] };
const PAS = 15;

const etat = { prestation: null, jour: null, creneau: null };
const bloc = document.querySelector('[data-reservation]');

function creneaux(date, minutes, pris = []) {
  const [debut, fin] = OUVERT[date.getDay()] ?? [];
  if (debut === undefined) return [];
  const libres = [];
  for (let m = debut; m + minutes <= fin; m += PAS) {
    if (!pris.some(([a, b]) => m < b && m + minutes > a)) libres.push(m);
  }
  return libres;
}

const heure = (m) => \`\${Math.floor(m / 60)} h \${String(m % 60).padStart(2, '0')}\`;

function choisirPrestation(id) {
  etat.prestation = PRESTATIONS.find((p) => p.id === id);
  for (const bouton of bloc.querySelectorAll('[data-prestation]')) {
    bouton.setAttribute('aria-pressed', String(bouton.dataset.prestation === id));
  }
  afficherCreneaux();
}

function afficherCreneaux() {
  const liste = bloc.querySelector('[data-creneaux]');
  if (!etat.jour || !etat.prestation) return liste.replaceChildren();
  const horaires = creneaux(etat.jour, etat.prestation.minutes, JOURNAL[cle(etat.jour)]);
  liste.replaceChildren(...horaires.map((m) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = heure(m);
    b.setAttribute('aria-pressed', String(etat.creneau === m));
    b.addEventListener('click', () => { etat.creneau = m; afficherCreneaux(); });
    return b;
  }));
}

function valider() {
  const { prestation, jour, creneau } = etat;
  if (!prestation || !jour || creneau === null) {
    return (bloc.querySelector('[data-erreur]').hidden = false);
  }
  return envoyer({ prestation: prestation.id, jour: cle(jour), creneau })
    .then(() => bloc.classList.add('est-reserve'));
}

bloc.querySelector('form').addEventListener('submit', (e) => {
  e.preventDefault();
  valider();
});` },
    { nom: 'reservation.css', dossier: 'css', lang: 'css', src: `/* reservation.css · fauteuil, laiton et brique */
:root {
  --nuit: #141211;
  --papier: #f4eee4;
  --laiton: #cf9245;
  --brique: #9a3d2b;
}
.reservation {
  background: var(--papier);
  border-radius: 14px;
  padding: 32px;
}
[data-prestation] {
  border: 1px solid rgb(26 22 20 / .15);
  border-radius: 999px;
  padding: 12px 20px;
}
[data-prestation][aria-pressed="true"] {
  background: var(--brique);
  color: #fff;
}
.jour[disabled] {
  opacity: .35;
  text-decoration: line-through;
}
.jour[aria-pressed="true"] { background: var(--nuit); color: var(--laiton); }
[data-creneaux] {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}
.est-reserve .confirmation {
  opacity: 1;
  transform: none;
}` }
  ];

  /* ---------- Outils ---------- */
  const R = (t, a, b) => ` data-r="${t} ${a} ${b}"`;
  const TEL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>';
  const H = (a, b) => a * 60 + (b || 0);
  const jours = spec => { const o = {}; for (let d = 0; d < 7; d++) o[d] = spec(d) || []; return o; };
  const NOMS_J = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  const hm = m => { const h = Math.floor(m / 60), mm = m % 60; return mm ? `${h} h ${String(mm).padStart(2, '0')}` : `${h} h`; };
  function statut(heures, now = new Date()) {
    const d = now.getDay(), m = now.getHours() * 60 + now.getMinutes();
    for (const [a, b] of heures[d]) if (m >= a && m < b) return { ouvert: true, txt: `Ouvert · ferme à ${hm(b)}` };
    for (const [a] of heures[d]) if (a > m) return { ouvert: false, txt: `Fermé · ouvre à ${hm(a)}` };
    for (let k = 1; k <= 7; k++) { const j = (d + k) % 7; if (heures[j].length) return { ouvert: false, txt: `Fermé · ouvre ${k === 1 ? 'demain' : NOMS_J[j]} à ${hm(heures[j][0][0])}` }; }
    return { ouvert: false, txt: 'Fermé' };
  }
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const JOURS_C = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
  const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  /* ---------- Données des trois commerces ---------- */
  const SEUILS = [.06, .30, .42, .54, .66, .76, .97]; // débuts des 6 étapes d'origine (temps p) ; la retouche s'insère entre l'étape 5 et les statistiques
  const P_GEL = .758, D_MOD = .16; // retouche : le temps p s'arrête à P_GEL pendant D_MOD (temps virtuel v = q × (1 + D_MOD))
  const DATA = {
    garage: {
      mod: { qui: 'Garage L.A.1', ini: 'G', coul: '#c8161d', msg: 'Bonjour ! J’aimerais changer ça : vous pouvez ajouter qu’on a un parking pour les clients ?', piece: 'Parking clients' },
      nom: 'Garage L.A.1', court: 'Garage L.A.1', metier: 'Garage · Morlanwelz', url: 'garage-la1.myautolive.be', vieuxLib: 'Non sécurisé',
      photo: '/v9/direct/img/garage-photo.webp', avant: { bureau: '/v9/direct/img/garage-la1-avant-bureau.webp', tel: '/v9/direct/img/garage-la1-avant-tel.webp' },
      zoom: { tel: { s: 1.8, ox: 8, oy: 0 } },
      etapes: ['Le code', 'Accueil et atelier', 'Les services', 'Les horaires', 'Carte et itinéraire', 'Appels et visites'],
      intro: 'Voici le site actuel du Garage L.A.1. Descendez : je le refais.',
      leg: ['', 'L’atelier plein cadre, le nom, le téléphone, un bouton : ce qu’un client cherche en trois secondes.', 'Six services, dits comme un garagiste les dit.', 'Les horaires de la semaine, le jour d’aujourd’hui en couleur.', 'Une carte dessinée pour lui, le trajet depuis chez vous, « ouvert » calculé à l’heure.', 'Un site clair rapporte des appels et des itinéraires.'],
      heures: jours(d => d >= 1 && d <= 5 ? [[H(9), H(17, 30)]] : d === 6 ? [[H(10), H(13)]] : null),
      arbo: [['index.html', 214], ['css/theme.css', 0], ['css/atelier.css', 188], ['js/itineraire.js', 0], ['js/horaires.js', 96], ['js/carte-data.js', 143], ['js/formulaire.js', 71], ['img/', 0], ['carte-data.json', 54]],
      build: { nom: 'garage-la1', mod: 41, html: '7,18', css: '21,80', js: '14,12', gz: ['2,44', '5,02', '5,77'], ms: 812, tests: [['itineraire.test.js', 6, 41], ['horaires.test.js', 9, 18]], img: 9, kb: '512,4', fichiers: 22 },
      stats: [
        { nom: 'Appels', avant: 14, apres: 41, graine: 3 }, { nom: 'Demandes d’itinéraire', avant: 11, apres: 38, graine: 7 }, { nom: 'Visites du site', avant: 96, apres: 310, graine: 11 }]
    },
    zorba: {
      mod: { qui: 'Le Zorba', ini: 'Z', coul: '#1F4E8C', msg: 'Bonjour ! J’aimerais changer ça : on fait aussi les plats à emporter, vous pouvez l’ajouter ?', piece: 'À emporter' },
      nom: 'Le Zorba', court: 'Le Zorba', metier: 'Taverne grecque · Jambes', url: 'zorbajambes.be', vieuxLib: 'Non sécurisé',
      photo: '/v9/direct/img/zorba-photo.webp', avant: { bureau: '/v9/direct/img/zorba-avant-bureau.webp', tel: '/v9/direct/img/zorba-avant-tel.webp' },
      etapes: ['Le code', 'La structure', 'Nouvelle identité', 'La carte', 'La galerie', 'Visites et appels'],
      intro: 'Voici le site actuel du Zorba. Descendez : je le refais.',
      leg: ['', 'La grande photo, le nom, la réservation. La page se monte d’abord en couleurs ternes.', 'Une ligne de CSS s’écrit, et toute la page change de couleurs et de lettres.', 'La carte en colonnes : les plats, sans fouillis.', 'Les photos de la maison, une par une, plein cadre.', 'Plus de visites, plus de coups de fil.'],
      heures: jours(d => d === 2 ? null : [[H(11, 30), H(14)], [H(18), H(22)]]),
      arbo: [['index.html', 238], ['css/theme.css', 0], ['css/carte.css', 164], ['css/galerie.css', 87], ['js/galerie.js', 0], ['js/reservation.js', 118], ['fonts/', 0], ['img/', 0]],
      build: { nom: 'zorba', mod: 33, html: '9,06', css: '24,31', js: '8,94', gz: ['2,97', '5,60', '3,41'], ms: 694, tests: [['galerie.test.js', 5, 27], ['carte.test.js', 8, 22]], img: 14, kb: '803,2', fichiers: 31 },
      stats: [
        { nom: 'Visites du site', avant: 160, apres: 520, graine: 5 }, { nom: 'Appels', avant: 22, apres: 60, graine: 9 }, { nom: 'Demandes d’itinéraire', avant: 9, apres: 27, graine: 13 }]
    },
    lugina: {
      mod: { qui: 'Lugina Barbershop', ini: 'L', coul: '#9a3d2b', msg: 'Salut ! J’aimerais changer ça : on peut aussi réserver la coupe enfant en ligne ?', piece: 'Coupe enfant' },
      nom: 'Lugina Barbershop', court: 'Lugina Barbershop', metier: 'Barbier · Namur', url: 'recherche web', vieuxLib: 'Aucun site',
      photo: '/v9/direct/img/lugina-photo.webp', avant: { bureau: null, tel: null },
      etapes: ['Le code', 'La page d’accueil', 'Les prestations', 'La galerie', 'Réservation en ligne', 'Réservations et appels'],
      intro: 'Lugina n’a pas de site : seulement un compte Instagram. Descendez.',
      leg: ['', 'Un site créé de zéro : l’enseigne, le nom, un bouton pour réserver.', 'Les prestations en liste, avec leur durée.', 'Le salon en photos, comme on le voit dans la galerie.', 'Le client choisit sa coupe, son jour, son créneau. Le salon n’a plus à décrocher.', 'Des rendez-vous pris sans téléphone.'],
      heures: jours(d => d === 1 ? null : d === 0 ? [[H(11), H(19)]] : [[H(9), H(18, 30)]]),
      arbo: [['index.html', 196], ['css/reservation.css', 0], ['css/salon.css', 201], ['js/reservation.js', 0], ['js/agenda.js', 84], ['js/prestations.js', 52], ['img/', 0], ['fonts/', 0]],
      build: { nom: 'lugina', mod: 29, html: '8,41', css: '19,66', js: '11,03', gz: ['2,70', '4,48', '4,52'], ms: 655, tests: [['reservation.test.js', 11, 37], ['agenda.test.js', 7, 15]], img: 7, kb: '441,9', fichiers: 19 },
      stats: [
        { nom: 'Réservations en ligne', avant: 6, apres: 19, graine: 4 }, { nom: 'Appels', avant: 15, apres: 33, graine: 8 }, { nom: 'Visites du site', avant: 42, apres: 142, graine: 12 }]
    }
  };
  for (const k of Object.keys(DATA)) {
    const d = DATA[k]; d.code = SRC[k].map(f => ({ ...f, lignes: colorer(f.src, f.lang), nb: f.src.split('\n').length }));
    d.arbo.forEach(a => { const f = d.code.find(c => a[0].endsWith(c.nom)); if (f) a[1] = f.nb; });
    d.total = d.arbo.reduce((s, a) => s + a[1], 0);
    d.leg[0] = `${fmt(d.total)} lignes écrites pour lui. Pas un modèle.`;
    d.etapes.splice(5, 0, 'Une retouche'); d.leg.splice(5, 0, 'Un message\u00a0: «\u00a0J’aimerais changer ça.\u00a0» Je m’en occupe, c’est en place dans la journée.');
  }

  /* Le terminal : sortie de build crédible */
  function termLignes(k) {
    const d = DATA[k], b = d.build, P = 'mathys@atelier';
    return [
      ['cmd', `${P} ${b.nom} % npm run lint && npm run types`], ['dim', `> eslint . --max-warnings 0`], ['dim', `> tsc --noEmit -p jsconfig.json`], ['ok', `✓ ${b.fichiers} fichiers vérifiés · 0 problème`],
      ['cmd', `${P} ${b.nom} % npm run images`],
      ...Array.from({ length: Math.min(6, b.img) }, (_, i) => { const a = 1840 - i * 173 - (b.mod * 7) % 90, z = Math.round(a * (.17 + (i % 3) * .03));
        return ['dim', `  img/${b.nom}-${String(i + 1).padStart(2, '0')}.jpg  ${fmt(a).padStart(5)} kB → webp ${String(z).padStart(4)} kB  avif ${String(Math.round(z * .72)).padStart(4)} kB`]; }),
      ['ok', `✓ ${b.img} images · 1080 / 720 / 390 px · srcset écrit`],
      ['cmd', `${P} ${b.nom} % npm run build`], ['dim', `> ${b.nom}@1.4.0 build`], ['dim', '> vite build'], ['txt', 'vite v5.4.11 building for production...'],
      ['ok', `✓ ${b.mod} modules transformed.`],
      ['kb', `dist/index.html                  ${b.html.padStart(5)} kB │ gzip: ${b.gz[0]} kB`],
      ['kb', `dist/assets/index-Cx7qZk1a.css  ${b.css.padStart(5)} kB │ gzip: ${b.gz[1]} kB`],
      ['kb', `dist/assets/index-B9T3mL0p.js   ${b.js.padStart(5)} kB │ gzip: ${b.gz[2]} kB`],
      ['kb', `dist/img/*.webp (${b.img})            ${b.kb.padStart(5)} kB`],
      ['ok', `✓ built in ${b.ms}ms`],
      ['cmd', `${P} ${b.nom} % npm test`],
      ...b.tests.map(t => ['ok', ` ✓ ${t[0]} (${t[1]})  ${t[2]}ms`]),
      ['ok', ' ✓ axe-core · 0 violation · contraste AA'],
      ['ok', ' ✓ Lighthouse · perf. 99 · access. 100 · SEO 100'],
      ['cmd', `${P} ${b.nom} % npm run deploy`], ['txt', `→ ${b.fichiers} fichiers envoyés`], ['ok', '✓ en ligne']
    ];
  }

  /* Phrases de la colonne de gauche, étapes : générées pour le HTML statique comme pour le script */
  const etapesHTML = (k, fini = true) => DATA[k].etapes.map((l, i) =>
    `<li class="dx-etape" data-etat="${fini ? 'fait' : 'a-faire'}"><span class="dx-etape__n">${i + 1}</span><span class="dx-etape__l">${l}</span><i class="dx-etape__barre"><b style="transform:scaleX(${fini ? 1 : 0})"></b></i></li>`).join('');

  /* ---------- Courbes de statistiques (déterministes) ---------- */
  const alea = g => () => (g = (g * 16807) % 2147483647) / 2147483647;
  const lisse = x => x * x * (3 - 2 * x);
  function courbe(m) {
    const rnd = alea(m.graine * 977 + 13), n = 90, miseEnLigne = 45, bas = m.avant / m.apres, pts = [], tend = [];
    for (let i = 0; i < n; i++) {
      const t = bas + (1 - bas) * lisse(Math.min(1, Math.max(0, (i - miseEnLigne) / 26)));
      tend.push(t); pts.push(Math.max(.03, t * (1 + (rnd() - .5) * (i < miseEnLigne ? .34 : .2))));
    }
    return { pts, tend, n, miseEnLigne };
  }
  const GW = 440, GH = 70;
  function cheminCourbe(c) {
    const max = 1.12, X = i => (i / (c.n - 1)) * GW, Y = v => GH - 4 - (v / max) * (GH - 10);
    let d = '', da = '', db = ''; c.pts.forEach((v, i) => { const q = X(i).toFixed(1) + ' ' + Y(v).toFixed(1); d += (i ? 'L' : 'M') + q; if (i <= c.miseEnLigne) da += (i ? 'L' : 'M') + q; if (i >= c.miseEnLigne) db += (i > c.miseEnLigne ? 'L' : 'M') + q; });
    return { ligne: d, avant: da, apres: db, aire: db + `L${GW} ${GH}L${X(c.miseEnLigne).toFixed(1)} ${GH}Z`, X, Y, xm: X(c.miseEnLigne) };
  }
  function statsHTML(k) {
    const d = DATA[k];
    return `<aside class="dx-stats" aria-label="Exemple de statistiques de fiche, ${d.nom}">
<header class="dx-stats__tete"><div><b>Statistiques de la fiche</b><span>90 derniers jours</span></div><em class="dx-exemple">Exemple type</em></header>
${d.stats.map((m, i) => { const c = courbe(m), p = cheminCourbe(c), x = (m.apres / m.avant).toFixed(1).replace('.', ',');
  return `<section class="dx-m" data-m="${i}"><div class="dx-m__ligne"><span class="dx-m__nom">${m.nom}</span><span class="dx-m__val"><b data-n>${m.apres}</b><small>par semaine</small></span><em class="dx-m__x" data-x>×${x}</em></div>
<div class="dx-m__graph"><svg viewBox="0 0 ${GW} ${GH}" aria-hidden="true"><path class="dx-m__aire" d="${p.aire}"/><path class="dx-m__ligne-a" d="${p.avant}"/><path class="dx-m__ligne-c" d="${p.apres}"/></svg><i class="dx-m__cache" style="transform:scaleX(0)"></i><i class="dx-m__ml"></i><span class="dx-m__mlt">Mise en ligne</span><i class="dx-m__tete" style="opacity:0"></i></div></section>`; }).join('')}</aside>`;
  }

  /* ---------- Les trois sites ---------- */
  const ETOILE = x => `<path transform="translate(${x} 0)" d="M9 1.2l2.4 4.9 5.3.7-3.9 3.7 1 5.3L9 13.2l-4.8 2.6 1-5.3-3.9-3.7 5.3-.7z"/>`;
  const etoiles = (v, cls = '') => { const w = (v / 5) * 98, s = [0, 20, 40, 60, 80].map(ETOILE).join('');
    return `<svg class="dx-s-etoiles ${cls}" viewBox="0 0 98 18" aria-hidden="true"><g fill="currentColor" opacity=".22">${s}</g><svg width="${w}" height="18" viewBox="0 0 ${w} 18" overflow="hidden"><g fill="#f2b01e">${s}</g></svg></svg>`; };
  const DAMIER = '<svg viewBox="0 0 44 30" width="100%" height="100%" aria-hidden="true"><g transform="skewX(-14) translate(7 0)">' +
    [0, 1, 2].map(r => [0, 1, 2, 3].map(c => `<rect x="${c * 9}" y="${r * 10}" width="9" height="10" fill="${(r + c) % 2 ? '#f3f1ec' : '#f2c200'}"/>`).join('')).join('') + '</g></svg>';

  /* — Garage : carte dessinée à la main (SVG), trajet en segments pour qu'il se trace en opacité — */
  const ROUTE = [[60, 500], [60, 400], [210, 400], [210, 300], [380, 300], [380, 230], [520, 230]];
  const NSEG = 56;
  function segmentsRoute() {
    const L = ROUTE.slice(1).map((p, i) => Math.hypot(p[0] - ROUTE[i][0], p[1] - ROUTE[i][1])), T = L.reduce((a, b) => a + b, 0), pts = [];
    for (let i = 0; i <= NSEG; i++) { let d = (i / NSEG) * T, j = 0; while (j < L.length - 1 && d > L[j]) { d -= L[j]; j++; }
      const a = ROUTE[j], b = ROUTE[j + 1], t = L[j] ? d / L[j] : 0; pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    return pts;
  }
  function carteGarage() {
    const P = segmentsRoute(), seg = P.slice(1).map((q, i) => { const p = P[i], a = .70 + (i / NSEG) * .035;
      return `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" data-r="pas ${a.toFixed(4)} ${(a + .001).toFixed(4)}"/>`; });
    const rue = (d, cls, a) => `<path d="${d}" class="${cls}"${R('fade', a, (a + .03).toFixed(3))}/>`;
    return `<svg class="g-svg" viewBox="0 0 760 560" role="img" aria-label="Carte du quartier du garage : rues, épingle et trajet depuis le visiteur">
<rect width="760" height="560" class="m-fond"/>
<g class="m-blocs"${R('fade', .625, .65)}><rect x="76" y="116" width="120" height="96"/><rect x="226" y="316" width="140" height="70"/><rect x="396" y="316" width="110" height="70"/><rect x="396" y="108" width="110" height="106"/><rect x="536" y="248" width="150" height="56"/><rect x="76" y="326" width="120" height="58"/><rect x="226" y="116" width="140" height="96"/><rect x="536" y="320" width="170" height="130"/></g>
<rect x="76" y="418" width="120" height="86" rx="10" class="m-parc"${R('fade', .64, .67)}/>
<path d="M0 36C120 56 220 8 360 30S600 70 760 24" class="m-eau"${R('fade', .635, .665)}/>
${rue('M130 0V560M290 0V560M470 0V560M620 0V560M700 0V560', 'm-petite', .63)}
${rue('M0 100H760M0 160H760M0 350H760M0 460H760M0 520H760', 'm-petite', .64)}
${rue('M0 400H760M0 300H760M60 0V560M210 0V560M380 0V560', 'm-grande', .655)}
${rue('M0 230H760', 'm-nat', .67)}
<path d="M0 230H760" class="m-axe"${R('fade', .67, .70)}/>
<g class="m-noms"${R('fade', .68, .70)}><text x="402" y="220">Rue de Cronfestu</text><text x="226" y="294">Rue Albert 1er</text><text x="70" y="392">Chaussée de Mariemont</text></g>
<g class="m-trajet-ombre"><path d="${ROUTE.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join('')}" opacity=".0"/></g>
<g class="m-trajet">${seg.join('')}</g>
<g class="m-vous"${R('pop', .675, .70)}><circle cx="60" cy="500" r="20" class="m-halo"/><circle cx="60" cy="500" r="9" class="m-pt"/><g transform="translate(76 478)"><rect width="56" height="26" rx="6" class="m-chip"/><text x="28" y="18" text-anchor="middle">Vous</text></g></g>
<g class="m-pin"${R('drop', .685, .72)}><ellipse cx="520" cy="232" rx="14" ry="5" class="m-ombre"/><g transform="translate(520 230)"><path d="M0 0C-14-18-24-30-24-44a24 24 0 0 1 48 0C24-30 14-18 0 0z" class="m-goutte"/><circle cy="-44" r="14" class="m-trou"/><circle cy="-44" r="6" class="m-or"/></g></g>
<g class="m-eta"${R('pop', .735, .755)}><g transform="translate(396 168)"><rect width="150" height="34" rx="6" class="m-chip"/><text x="75" y="23" text-anchor="middle">7 min · 4,2 km</text></g></g>
</svg>`;
  }
  const JOURS_ORDRE = [1, 2, 3, 4, 5, 6, 0];
  function pageGarage() {
    const c = DATA.garage, st = statut(c.heures), auj = new Date().getDay();
    const services = [['01', 'Réparations toutes marques', 'Entretien et réparations mécaniques, quelle que soit la marque.'], ['02', 'Diagnostic informatisé', 'Le défaut est lu à l’ordinateur avant d’intervenir.'], ['03', 'Contrôle technique', 'Le garage s’occupe du passage de votre véhicule.'], ['04', 'Air conditionné', 'Recharge du circuit de climatisation.'], ['05', 'Réglage des phares', 'Pour voir et être vu, sans éblouir.'], ['06', 'Occasions', 'Chaque véhicule d’occasion est vendu avec son Car-Pass.']];
    const tuile = (s, i) => `<article class="g-tuile"${R('rise', (.43 + (i % 4) * .011 + (i >> 2) * .006).toFixed(3), (.462 + (i % 4) * .011 + (i >> 2) * .006).toFixed(3))}><b>${s[0]}</b><h4>${s[1]}</h4><p>${s[2]}</p></article>`;
    const ph = (src, alt, i) => `<figure class="g-ph"${R('pop', (.43 + (i % 4) * .011 + (i >> 2) * .006).toFixed(3), (.462 + (i % 4) * .011 + (i >> 2) * .006).toFixed(3))}><img loading="lazy" src="${src}" alt="${alt}" decoding="async"></figure>`;
    const horaire = d => { const h = c.heures[d]; return h.length ? h.map(([a, b]) => `${hm(a)} – ${hm(b)}`).join(' · ') : 'Fermé'; };
    return `<div class="dx-page">
<header class="g-head"${R('left', .30, .345)}><div class="g-logo"><span class="g-damier">${DAMIER}</span><span><b>Garage L.A.1</b><small>Morlanwelz · toutes marques</small></span></div><nav><span>Atelier</span><span>Carrosserie</span><span>Occasions</span><span>Avis</span></nav><span class="g-tel">064 46 05 75</span><span class="g-cta">Prendre rendez-vous</span><span class="g-rond">${TEL}</span></header>
<section class="g-hero"><figure class="g-photo"${R('right', .305, .365)}><img loading="lazy" src="/v9/direct/img/garage-hero.webp" alt="Une voiture sur le pont de l’atelier" decoding="async"></figure>
<div class="g-txt"><p class="g-pre"${R('rise', .325, .355)}>Garage familial · Morlanwelz</p><h3 class="g-h1"${R('rise', .335, .375)}>Mécanique, carrosserie, <em>par le patron.</em></h3><p class="g-p"${R('rise', .355, .385)}>Réparateur toutes marques, spécialisé dans les véhicules de prestige.</p><div class="g-btns"${R('rise', .365, .395)}><span class="g-b g-b--r">Prendre rendez-vous</span><span class="g-b">064 46 05 75</span></div></div>
<ul class="g-bande"${R('rise', .375, .405)}><li>Toutes marques</li><li>Prestige et ancêtres</li><li>Diagnostic informatisé</li><li>Car-Pass</li></ul></section>
<section class="g-serv" id="g-serv"><h3 class="g-h2"${R('rise', .425, .46)}><b>01</b> L’atelier</h3><div class="g-grille">${ph('/v9/direct/img/garage-banc.webp', 'Le banc de géométrie', 0)}${services.slice(0, 3).map((s, i) => tuile(s, i + 1)).join('')}${ph('/v9/direct/img/garage-pneus.webp', 'Le montage des pneus', 4)}${services.slice(3).map((s, i) => tuile(s, i + 5)).join('')}</div></section>
<section class="g-hor"${R('rise', .545, .575)}><div class="g-hor__t"><h3>Horaires</h3><span class="g-statut${st.ouvert ? ' is-ouvert' : ''}" data-dx-statut>${st.txt}</span></div><ul class="g-jours">${JOURS_ORDRE.map((d, i) => `<li class="${d === auj ? 'is-today' : ''}"${R('pop', (.55 + i * .006).toFixed(3), (.575 + i * .006).toFixed(3))}><b>${JOURS_C[d]}</b><span>${horaire(d)}</span></li>`).join('')}</ul></section>
<section class="g-carte" id="g-carte"><div class="g-info"${R('rise', .62, .65)}><p class="g-pre">Venir au garage</p><h3 class="g-h2">Rue de Cronfestu 42A<br>Morlanwelz</h3><span class="g-statut${st.ouvert ? ' is-ouvert' : ''}" data-dx-statut${R('rise', .70, .725)}>${st.txt}</span><div class="dx-mod g-park" data-ax="v"><p class="dx-mod__in g-park__in"><i aria-hidden="true">P</i><b>Parking clients</b> devant l’atelier</p></div><div class="g-btns"><span class="g-b g-b--r g-iti is-on" data-on="0.74">Itinéraire</span><span class="g-b">Appeler</span></div></div><div class="g-map"${R('fade', .62, .65)}>${carteGarage()}</div></section>
</div>`;
  }

  /* — Zorba : deux copies de la même page (identité ternes / identité Égée), la vague passe de la première à la seconde — */
  const PLATS = [
    ['Entrées chaudes et froides', [['Mezze chaud', 'calamars et scampis frits, tarama, tzaziki'], ['Mezze froid', 'feta, feuille de vigne, tarama, olive'], ['Tzaziki', 'fromage frais, ail, concombre'], ['Tiropitakia', 'pâte filo farcie à la feta'], ['Dolmas', 'feuilles de vigne farcies, tomate et ail']]],
    ['Au feu de bois', [['Brochettes à la grecque', 'avec salade mixte et pâtes grecques'], ['Gigot d’agneau', 'braisé, pomme de terre au four'], ['Moussaka', 'gratinée en cocotte'], ['Scampis décortiqués', 'sautés, salade et frites maison'], ['Rougets poêlés', 'filets, salade, citron']]],
    ['Douceurs', [['Baklava', 'pâte filo, noix, miel'], ['Kadaifi', 'cheveux d’ange, sirop'], ['Coupe glacée', 'chantilly, gaufrette'], ['Ouzo', 'et eau fraîche'], ['Mavrodaphne', 'vin doux de Grèce']]]
  ];
  function pageZorba(id) {
    const items = PLATS.map((col, ci) => `<div class="z-col"><h4${R('rise', (.545 + ci * .02).toFixed(3), (.58 + ci * .02).toFixed(3))}>${col[0]}</h4><ul>${col[1].map((p, i) => `<li${R('rise', (.56 + ci * .018 + i * .01).toFixed(3), (.595 + ci * .018 + i * .01).toFixed(3))}><b>${p[0]}</b><span>${p[1]}</span></li>`).join('')}</ul></div>`).join('');
    const gal = [['/v9/direct/img/zorba-facade.webp', 'La façade, avenue Jean Materne'], ['/v9/direct/img/zorba-salle.webp', 'La salle'], ['/v9/direct/img/zorba-comptoir.webp', 'Le comptoir'], ['/v9/direct/img/zorba-patisseries.webp', 'Pâtisseries au miel']];
    return `<div class="dx-page z-id-${id}">
<header class="z-head"${R('fade', .30, .34)}><span class="z-logo"><i>Ζ</i><b>Le Zorba</b></span><nav><span>La maison</span><span>La carte</span><span>Avis</span></nav><span class="z-tel">081 30 31 98</span><span class="z-cta">Réserver une table</span><span class="z-rond">${TEL}</span></header>
<section class="z-hero"><img loading="lazy" class="z-hphoto"${R('fade', .30, .37)} src="/v9/direct/img/zorba-grill-large.webp" alt="Grillades au feu de bois et salade grecque" decoding="async"><div class="z-voile"></div>
<div class="z-htxt"><p class="z-pre"${R('rise', .34, .375)}>Restaurant grec · Jambes · depuis 1972</p><h3 class="z-h1"${R('rise', .345, .395)}>Le Zorba</h3><p class="z-sous"${R('rise', .365, .40)}>Mezze, grillades au feu de bois, moussaka et pâtisseries au miel.</p><div class="z-btns"${R('rise', .375, .41)}><span class="z-b">Réserver une table</span><span class="z-b z-b--2">Voir la carte</span></div></div></section>
<section class="z-carte" id="z-carte"><div class="z-ent"><p class="z-pre"${R('rise', .53, .56)}>La carte</p><h3 class="z-h2"${R('rise', .535, .57)}>Ce qui arrive dans l’assiette</h3></div><div class="z-cols">${items}</div></section>
<section class="z-avis" id="z-avis"${R('rise', .60, .64)}><blockquote>« Belle découverte. Service agréable et pro. Plats délicieux. »<cite>Marc D., avis Google</cite></blockquote><div class="z-note">${etoiles(5, 'z-et')}<b>791 avis</b><span>sur Google</span></div></section>
<section class="z-gal" id="z-gal"><div class="z-gal__t"><h3>La maison</h3><div class="dx-mod z-emp" data-ax="h"><b class="dx-mod__in z-emp__in"><i aria-hidden="true"></i>À emporter aussi</b></div><span>Midi et soir · fermé le mardi</span></div><div class="z-fenetre"><div class="z-track"${R('track', .685, .755)}>${gal.map(g => `<figure><img loading="lazy" src="${g[0]}" alt="${g[1]}" decoding="async"></figure>`).join('')}</div></div></section>
</div>`;
  }
  function siteZorba() {
    return `<div class="dx-couche z-vieux">${pageZorba('vieux')}</div><div class="dx-onde"><div class="dx-onde__in"><div class="dx-couche z-neuf">${pageZorba('neuf')}</div></div><i class="dx-onde__bord"></i></div>
<div class="z-chip"${R('rise', .425, .445)} data-o=".52 .55" aria-hidden="true"><div class="z-chip__t"><i></i><i></i><i></i><span>theme.css</span></div><pre><span${R('fade', .435, .44)}>${hlCSS(':root {', { d: 0, val: false })}</span>\n<span${R('fade', .45, .455)}>${hlCSS('  --mer: #1F4E8C;', { d: 1, val: false })}</span>\n<span${R('fade', .465, .47)}>${hlCSS('  --chaux: #F8F4EC;', { d: 1, val: false })}</span>\n<span${R('fade', .48, .485)}>${hlCSS('  font-family: "GFS Didot";', { d: 1, val: false })}</span>\n<span${R('fade', .49, .495)}>${hlCSS('}', { d: 1, val: false })}</span></pre></div>`;
  }

  /* — Lugina — */
  function dateResa() { const d = new Date(); d.setDate(d.getDate() + 2); if (d.getDay() === 1) d.setDate(d.getDate() + 1); return d; }
  const moisVus = lun => { const f = new Date(lun); f.setDate(lun.getDate() + 13); const a = MOIS[lun.getMonth()], z = `${MOIS[f.getMonth()]} ${f.getFullYear()}`; return lun.getMonth() === f.getMonth() ? z : `${a} – ${z}`; };
  function calendrier() {
    const t = new Date(), lun = new Date(t); lun.setDate(t.getDate() - ((t.getDay() + 6) % 7)); const cible = dateResa(), cases = [];
    for (let i = 0; i < 14; i++) { const d = new Date(lun); d.setDate(lun.getDate() + i); const ferme = d.getDay() === 1, passe = d < new Date(t.getFullYear(), t.getMonth(), t.getDate()), cb = d.toDateString() === cible.toDateString();
      cases.push(`<span class="l-j${ferme ? ' is-ferme' : ''}${passe ? ' is-passe' : ''}${cb ? ' is-on is-cible' : ''}"${cb ? ' data-on="0.70"' : ''}${R('pop', (.668 + i * .0012).toFixed(4), (.688 + i * .0012).toFixed(4))}>${d.getDate()}</span>`); }
    return { html: cases.join(''), mois: moisVus(lun), lib: `${JOURS_C[cible.getDay()]} ${cible.getDate()} ${MOIS[cible.getMonth()]}` };
  }
  function pageLugina() {
    const cal = calendrier(), cr = ['9 h 00', '9 h 45', '10 h 30', '11 h 15', '14 h 00', '14 h 45', '15 h 30', '16 h 15'];
    const prest = [['Coupe homme', 'Expliquez ce que vous voulez, ou montrez une photo.', '30 min'], ['Coupe enfant', 'Les enfants sont les bienvenus : c’est écrit sur la vitrine.', '25 min'], ['Rasage et barbe', 'Pour une barbe nette ou un rasage de près.', '20 min'], ['Coloration', 'Couleur pour homme, à voir avec le coiffeur.', '45 min'], ['Épilation', 'Sur rendez-vous, comme le reste.', '15 min']];
    return `<div class="dx-page">
<header class="l-head"${R('fade', .30, .34)}><span class="l-logo"><b>Lugina</b><i>Barbershop</i></span><nav><span>Prestations</span><span>Le salon</span><span>Avis</span><span>Horaires</span></nav><span class="l-tel">0465 19 34 73</span><span class="l-cta">Prendre rendez-vous</span><span class="l-rond">${TEL}</span></header>
<section class="l-hero"><div class="l-htxt"><p class="l-pre"${R('rise', .325, .355)}>Coiffeur · barbier · Namur</p><h3 class="l-h1"${R('rise', .335, .385)}>Lugina<i>Barbershop</i></h3><p class="l-p"${R('rise', .36, .39)}>Coiffeur et barbier pour hommes et enfants, dans la galerie Saint-Joseph. Six jours sur sept, dimanche compris.</p><div class="l-btns"${R('rise', .37, .40)}><span class="l-b">Réserver ma place</span><span class="l-b l-b--2">0465 19 34 73</span></div><p class="l-note"${R('fade', .385, .41)}>${etoiles(4.5, 'l-et')}<b>4,5</b> · 36 avis Google</p></div>
<figure class="l-ph1"${R('right', .31, .37)}><img loading="lazy" src="/v9/direct/img/lugina-hero.webp" alt="Un coiffeur au travail, derrière la vitrine du salon" decoding="async"></figure><figure class="l-ph2"${R('pop', .35, .39)}><img loading="lazy" src="/v9/direct/img/lugina-enseigne.webp" alt="L’enseigne Lugina Barbershop" decoding="async"></figure></section>
<section class="l-pres" id="l-pres"><div class="l-pres__t"><p class="l-pre"${R('rise', .425, .45)}>Prestations</p><h3 class="l-h2"${R('rise', .43, .465)}>Au fauteuil, pour toute la famille.</h3></div><ul class="l-liste">${prest.map((p, i) => `<li${R('left', (.445 + i * .012).toFixed(3), (.485 + i * .012).toFixed(3))}><span class="l-n">0${i + 1}</span><span class="l-pn"><b>${p[0]}</b><small>${p[1]}</small></span><span class="l-min">${p[2]}</span></li>`).join('')}</ul></section>
<section class="l-gal" id="l-gal"><figure class="l-g1"${R('rise', .55, .585)}><img loading="lazy" src="/v9/direct/img/lugina-salon.webp" alt="Le salon, vu de la galerie" decoding="async"><figcaption>Le salon, sous la verrière</figcaption></figure><figure class="l-g2"${R('rise', .565, .60)}><img loading="lazy" src="/v9/direct/img/lugina-illus-fauteuil.webp" alt="Un fauteuil de barbier" decoding="async"><figcaption>Le fauteuil</figcaption></figure><figure class="l-g3"${R('rise', .58, .615)}><img loading="lazy" src="/v9/direct/img/lugina-galerie.webp" alt="La galerie Saint-Joseph" decoding="async"><figcaption>Galerie Saint-Joseph</figcaption></figure></section>
<section class="l-resa" id="l-resa"><div class="l-resa__t"><p class="l-pre"${R('rise', .64, .665)}>Rendez-vous</p><h3 class="l-h2"${R('rise', .645, .67)}>Réservez votre fauteuil.</h3><p${R('rise', .65, .675)}>Choisissez la prestation, le jour et l’heure. Le salon confirme ensuite.</p></div>
<div class="l-module" data-reservation${R('rise', .645, .675)}><div class="l-chips">${[['Coupe homme', '30 min', 0], ['Barbe', '20 min', 0], ['Coupe + barbe', '45 min', 1]].map((c, i) => `<span class="l-chip${c[2] ? ' is-on' : ''}"${c[2] ? ' data-on="0.68"' : ''} aria-pressed="${c[2] ? 'true' : 'false'}"><b>${c[0]}</b><small>${c[1]}</small></span>`).join('')}<span class="dx-mod l-chipmod" data-ax="v"><span class="dx-mod__in l-chip" aria-pressed="false"><b>Coupe enfant</b><small>25 min</small></span></span></div>
<div class="l-cal"><div class="l-cal__t"><b>${cal.mois}</b><span>lun. mar. mer. jeu. ven. sam. dim.</span></div><div class="l-jours">${cal.html}</div></div>
<div class="l-crens">${cr.map((c, i) => { const pris = i === 2 || i === 6, sel = i === 5; return `<span class="l-cr${pris ? ' is-pris' : ''}${sel ? ' is-on' : ''}"${sel ? ' data-on="0.735"' : ''}${R('pop', (.70 + i * .004).toFixed(3), (.72 + i * .004).toFixed(3))}>${c}</span>`; }).join('')}</div>
<div class="l-conf is-on" data-on="0.745"><span class="l-coche">✓</span><span><b>Réservé</b><small>${cal.lib} · 14 h 45 · Coupe + barbe · 45 min</small></span></div></div></section>
</div>`;
  }
  const AUCUN = `<div class="dx-aucun"><div class="au-nav"><span class="au-champ"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>lugina barbershop namur</span></div>
<div class="au-corps"><p class="au-t">Aucun site web pour ce commerce.</p><div class="au-res"><b>@lugina.coiffure</b><span>Photos et publications · compte de réseau social</span></div><div class="au-res"><b>Fiche d’établissement · Namur</b><span>4,5 · 36 avis · Galerie Saint-Joseph · 0465 19 34 73</span></div><p class="au-s">Pas de prestations, pas d’horaires à jour, pas de réservation.</p></div></div>`;

  const SITE = { garage: pageGarage, zorba: siteZorba, lugina: pageLugina };
  const siteHTML = k => (k === 'garage' ? pageGarage() : k === 'zorba' ? siteZorba() : pageLugina());

  /* ---------- Éditeur de code ---------- */
  const LH = 18; // hauteur de ligne dans la toile
  function editeurHTML(k) {
    const d = DATA[k], fichiers = d.code.map((f, fi) => {
      const lignes = f.lignes.map((h, i) => `<div class="ed-l"><i class="ed-n">${i + 1}</i><span class="ed-c">${h || ' '}</span></div>`).join('');
      const mini = f.lignes.map((h, i) => { const l = f.src.split('\n')[i], w = Math.min(100, l.trim().length * 1.5 + 2), ind = Math.min(30, (l.length - l.trimStart().length) * 2.2);
        return `<i style="left:${ind}px;width:${w}px;top:${i * 3}px"></i>`; }).join('');
      return `<div class="ed-f" data-f="${fi}"><div class="ed-def"><div class="ed-lignes">${lignes}</div><div class="ed-bande"></div><i class="ed-cache ed-cache--bas"></i><i class="ed-cache ed-cache--dr"></i><i class="ed-caret"></i></div><div class="ed-mini"><div class="ed-mini__in">${mini}</div></div></div>`; }).join('');
    const tabs = d.code.map((f, i) => `<span class="ed-onglet${i === 0 ? ' is-on' : ''}" data-tab="${i}"><i class="ed-ico ed-ico--${f.lang}"></i>${f.nom}</span>`).join('');
    const arbo = d.arbo.map(a => { const dossier = a[0].endsWith('/'), actif = d.code.some(f => a[0].endsWith(f.nom)), nom = dossier ? a[0] : a[0];
      const cle = d.code.findIndex(f => a[0].endsWith(f.nom));
      return `<li class="ed-a${dossier ? ' ed-a--d' : ''}${actif ? ' is-act' : ''}"${cle >= 0 ? ` data-a="${cle}"` : ''}><span>${nom}</span><small>${dossier ? '' : a[1]}</small></li>`; }).join('');
    const term = termLignes(k).map((l, i) => `<div class="ed-t ed-t--${l[0]}" data-i="${i}">${l[0] === 'cmd' ? '<i class="ed-prompt"></i>' : ''}${esc(l[1].replace(/^mathys@atelier /, ''))}</div>`).join('');
    return `<div class="dx-code" aria-hidden="true">
<div class="ed-titre"><span class="ed-pts"><i></i><i></i><i></i></span><b>${d.court.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')} — éditeur</b></div>
<div class="ed-corps"><aside class="ed-arbo"><p>Explorateur</p><ul>${arbo}</ul><div class="ed-total"><b>${fmt(d.total)}</b> lignes · ${d.arbo.filter(a => !a[0].endsWith('/')).length} fichiers</div></aside>
<div class="ed-main"><div class="ed-onglets">${tabs}</div><div class="ed-zone">${fichiers}</div></div></div>
<div class="ed-term"><div class="ed-term__t"><span class="is-on">Terminal</span><span>Problèmes <em>0</em></span><span>Sortie</span></div><div class="ed-term__zone"><div class="ed-term__in">${term}</div></div></div>
<div class="ed-statut"><span>main</span><span>0 erreur · 0 alerte</span><span class="ed-pos">Ln 1, Col 1</span><span>UTF-8</span><span class="ed-lang">${d.code[0].lang === 'js' ? 'JavaScript' : 'CSS'}</span></div></div>`;
  }
  const extraitHTML = k => { const f = DATA[k].code[0];
    return `<figure class="dx-extrait"><figcaption>Extrait du code écrit pour ${DATA[k].nom} · <b>${f.nom}</b></figcaption><pre>${f.lignes.slice(0, 18).map((h, i) => `<span class="ed-l"><i class="ed-n">${i + 1}</i><span class="ed-c">${h || ' '}</span></span>`).join('')}</pre></figure>`; };

  /* ---------- Gabarit complet de l'état final (utilisé par le HTML statique et le mouvement réduit) ---------- */
  globalThis.dxStatique = k => ({ site: siteHTML(k), stats: statsHTML(k), etapes: etapesHTML(k), extrait: extraitHTML(k), legende: 'Fini. En ligne en 48 h. Le vôtre, je le prépare gratuitement.' });

  const racine = typeof document !== 'undefined' && document.querySelector('[data-dx]');
  if (!racine) return;

  /* ---------- Temps ---------- */
  const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  const seg = (t, a, b) => cl((t - a) / (b - a));
  const bez = (x1, y1, x2, y2) => {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const X = t => ((ax * t + bx) * t + cx) * t, dX = t => (3 * ax * t + 2 * bx) * t + cx, Y = t => ((ay * t + by) * t + cy) * t;
    return x => { if (x <= 0) return 0; if (x >= 1) return 1; let t = x; for (let i = 0; i < 6; i++) { const d = dX(t); if (Math.abs(d) < 1e-6) break; t -= (X(t) - x) / d; } return Y(cl(t)); };
  };
  const sortie = bez(.23, 1, .32, 1), va = bez(.65, 0, .35, 1);
  const mix = (a, b, t) => a + (b - a) * t;
  const rebond = x => { if (x >= 1) return 1; const t = 1 - x; return x < .72 ? (x / .72) ** 2 : 1 - .12 * Math.sin(((x - .72) / .28) * Math.PI) * (1 - (x - .72) / .28); };

  const $ = s => racine.querySelector(s), $$ = s => [...racine.querySelectorAll(s)];
  const cadre = $('.dx-cadre'), toile = $('.dx-toile'), curseur = $('.dx-curseur'), curFleche = curseur.querySelector('svg'),
    piste = $('.dx-piste'), scene = $('.dx-scene'), legende = $('.dx-legende'), etapesUl = $('.dx-etapes'),
    puces = $$('.dx-puce'), rejouer = $('.dx-rejouer'), avantImg = $('.dx-avant img');
  const RM = matchMedia('(prefers-reduced-motion: reduce)'), MQ = matchMedia('(max-width: 760px)');
  let calme = RM.matches, format = MQ.matches ? 'tel' : 'bureau', cle = 'garage';
  let W = 1440, Hh = 900, k = .66, TB = 0; // TB : hauteur de la barre du téléphone (dans la toile)

  /* ---------- Parcours : défilement de la page et trajet du curseur (par commerce) ---------- */
  const PARCOURS = {
    garage: {
      scroll: [[.40, 0], [.44, '#g-serv', -30], [.545, '#g-serv', -30], [.58, '.g-hor', 'bas'], [.62, '.g-hor', 'bas'], [.67, '#g-carte', 0]],
      curs: [
        { p: 0, fx: 1.06, fy: .7 }, { p: .05, fx: .5, fy: .42 }, { p: .068, fx: .8, fy: .24 }, { p: .28, fx: .84, fy: .72 },
        { p: .31, fx: .55, fy: .3 }, { p: .372, s: '.g-hero .g-b--r' }, { p: .382, s: '.g-hero .g-b--r', pr: 1 }, { p: .392, s: '.g-hero .g-b--r' },
        { p: .45, s: '.g-grille > :nth-child(3)' }, { p: .50, s: '.g-grille > :nth-child(7)' }, { p: .57, s: '.g-jours .is-today' },
        { p: .64, fx: .5, fy: .5 }, { p: .69, s: '.g-map', ox: .66, oy: .42 }, { p: .728, s: '.g-iti' }, { p: .738, s: '.g-iti', pr: 1 }, { p: .75, s: '.g-iti' }]
    },
    zorba: {
      scroll: [[.49, 0], [.535, '#z-carte', 0], [.655, '#z-carte', 0], [.69, '#z-gal', 0]],
      curs: [
        { p: 0, fx: 1.06, fy: .7 }, { p: .05, fx: .5, fy: .42 }, { p: .068, fx: .8, fy: .24 }, { p: .28, fx: .84, fy: .72 },
        { p: .31, fx: .55, fy: .3 }, { p: .384, s: '.z-hero .z-b' }, { p: .394, s: '.z-hero .z-b', pr: 1 }, { p: .404, s: '.z-hero .z-b' },
        { p: .43, fx: .5, fy: .05 }, { p: .51, fx: .5, fy: .93 }, { p: .56, s: '.z-col:nth-child(1) li:nth-child(2)' }, { p: .595, s: '.z-col:nth-child(2) li:nth-child(3)' },
        { p: .63, s: '.z-avis' }, { p: .68, fx: .8, fy: .56 }, { p: .69, fx: .8, fy: .56, pr: 1 }, { p: .735, fx: .3, fy: .56, pr: 1 }, { p: .75, fx: .3, fy: .56 }]
    },
    lugina: {
      scroll: [[.40, 0], [.43, '#l-pres', -30], [.535, '#l-pres', -30], [.56, '#l-gal', 'bas'], [.62, '#l-gal', 'bas'], [.655, '#l-resa', 0]],
      curs: [
        { p: 0, fx: 1.06, fy: .7 }, { p: .05, fx: .5, fy: .36 }, { p: .068, fx: .8, fy: .24 }, { p: .28, fx: .84, fy: .72 },
        { p: .31, fx: .5, fy: .3 }, { p: .385, s: '.l-hero .l-b' }, { p: .395, s: '.l-hero .l-b', pr: 1 }, { p: .405, s: '.l-hero .l-b' },
        { p: .47, s: '.l-liste li:nth-child(2)' }, { p: .52, s: '.l-liste li:nth-child(4)' }, { p: .575, s: '.l-g1' }, { p: .615, s: '.l-g3' },
        { p: .672, s: '.l-chip:nth-child(3)' }, { p: .677, s: '.l-chip:nth-child(3)', pr: 1 }, { p: .687, s: '.l-chip:nth-child(3)' },
        { p: .696, s: '.l-jours .is-cible' }, { p: .701, s: '.l-jours .is-cible', pr: 1 }, { p: .709, s: '.l-jours .is-cible' },
        { p: .727, s: '.l-cr:nth-child(6)' }, { p: .732, s: '.l-cr:nth-child(6)', pr: 1 }, { p: .741, s: '.l-cr:nth-child(6)' }, { p: .75, fx: .7, fy: .88 }]
    }
  };
  const EXT = [{ p: .762, ext: 1 }, { p: .782, ext: 1 }, { p: .786, ext: 1, pr: 1 }, { p: .796, ext: 1 }, { p: .86, fx: .62, fy: .74 }, { p: .955, fx: .72, fy: .86 }, { p: 1, fx: .6, fxT: .72, fy: .93, fyT: .5 }];

  /* ---------- Variables d'état du moteur ---------- */
  let reveals = [], bascules = [], pages = [], scrollKf = [], cursKf = [], pageH = 2000, scrollMax = 0;
  let ancien, siteEl, edit, ed = null, stats, statsM = [], ongletsEd = [], exts = [], urlsV = [], urlsN = [], onde = null, ondeIn = null;
  let derniereLeg = null, dernierIdx = null, estFini = null, lastY = null, lastPos = '';
  let M = null; // retouche : notification, place qui s'ouvre, pièce glissée
  let ct = 0, stH = 400, stT = 12, stP = 160; // secondes passées dans la phase code (le temps pousse le code même quand on ne défile plus)
  const SC = SEUILS;

  /* ---------- Construction d'un commerce ---------- */
  const COUL_ARBO = '';
  function construire() {
    const c = DATA[cle];
    W = format === 'tel' ? 390 : 1440; Hh = format === 'tel' ? 844 : 900; TB = format === 'tel' ? 98 : 0; // 52 de barre d'état (heure, île, batterie) + 46 de barre Safari
    cadre.classList.toggle('dx-cadre--tel', format === 'tel'); cadre.classList.toggle('dx-cadre--bureau', format !== 'tel');
    toile.classList.toggle('dx-toile--tel', format === 'tel'); toile.classList.toggle('dx-toile--bureau', format !== 'tel');
    const z = (c.zoom && c.zoom[format]) || { s: 1, ox: 0, oy: 0 }, img = c.avant[format];
    const ancienHTML = img ? `<div class="dx-ancien" style="background-image:url(${img});background-size:${W * z.s}px ${Hh * z.s}px;background-position:${-z.ox}px 0"></div>` : `<div class="dx-ancien dx-ancien--aucun">${AUCUN}</div>`;
    toile.innerHTML = `${ancienHTML}<div class="dx-site" data-c="${cle}">${siteHTML(cle)}</div>${editeurHTML(cle)}${statsHTML(cle)}
<div class="dx-sb" aria-hidden="true"><b>9:41</b><span>${SBICO}</span></div><div class="dx-tbar" aria-hidden="true"><span class="dx-url dx-url--tel"><span class="dx-url__vieux"><b>${c.vieuxLib}</b><span>${c.url}</span></span><span class="dx-url__neuf"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><span>${c.nom} · nouveau site</span></span></span>${EXTICO}</div>`;
    ancien = toile.querySelector('.dx-ancien'); siteEl = toile.querySelector('.dx-site'); edit = toile.querySelector('.dx-code'); stats = toile.querySelector('.dx-stats');
    onde = siteEl.querySelector('.dx-onde'); ondeIn = siteEl.querySelector('.dx-onde__in');
    pages = [...siteEl.querySelectorAll('.dx-page')];
    reveals = [...siteEl.querySelectorAll('[data-r]')].map(el => { const [t, a, b] = el.dataset.r.split(' '), o = el.dataset.o ? el.dataset.o.split(' ').map(Number) : null;
      return { el, t, a: +a, b: +b, o, u: -1 }; });
    bascules = [...siteEl.querySelectorAll('[data-on]')].map(el => ({ el, a: +el.dataset.on, on: true }));
    statsM = [...stats.querySelectorAll('.dx-m')].map((el, i) => { const m = c.stats[i], cv = courbe(m), ch = cheminCourbe(cv);
      return { el, m, cv, ch, n: el.querySelector('[data-n]'), cache: el.querySelector('.dx-m__cache'), tete: el.querySelector('.dx-m__tete'), x: el.querySelector('[data-x]'), graph: el.querySelector('.dx-m__graph'), val: -1 }; });
    // éditeur
    const tot = []; let cum = 0;
    c.code.forEach((f, fi) => f.src.split('\n').forEach((l, li) => { tot.push({ fi, li, len: l.length, deb: cum }); cum += l.length + 1; }));
    ed = { files: [...edit.querySelectorAll('.ed-f')].map(f => ({ el: f, def: f.querySelector('.ed-def'), bas: f.querySelector('.ed-cache--bas'), dr: f.querySelector('.ed-cache--dr'), caret: f.querySelector('.ed-caret'), bande: f.querySelector('.ed-bande'), mini: f.querySelector('.ed-mini__in'), on: null })),
      tab: [...edit.querySelectorAll('.ed-onglet')], arbo: [...edit.querySelectorAll('.ed-a[data-a]')], term: [...edit.querySelectorAll('.ed-t')], termIn: edit.querySelector('.ed-term__in'), pos: edit.querySelector('.ed-pos'),
      lang: edit.querySelector('.ed-lang'), tot, total: cum, cw: 7.8, cx: 62, visL: 28, zone: edit.querySelector('.ed-zone'), tv: null, derPos: '', nTerm: 0, fcur: -1 };
    exts = $$('.dx-ext'); urlsV = $$('.dx-url__vieux'); urlsN = $$('.dx-url__neuf');
    $('[data-dx-url]').textContent = c.url; $('[data-dx-url-neuf]').textContent = `${c.nom} · nouveau site`;
    $$('.dx-url__vieux b').forEach(b => { b.textContent = c.vieuxLib; });
    { const md = c.mod, n = document.createElement('div'); n.className = 'dx-notif'; n.setAttribute('aria-hidden', 'true');
      n.innerHTML = `<div class="dx-notif__tete"><i style="background:${md.coul}">${md.ini}</i><b>${md.qui}</b><span>maintenant</span></div><p class="dx-notif__msg">${md.msg}</p>
<div class="dx-notif__bas"><div class="dx-notif__rep"><span class="dx-notif__champ"><span class="dx-notif__txt"></span><i class="dx-notif__caret"></i><em>Répondre…</em></span><span class="dx-notif__env">Envoyer</span></div><p class="dx-notif__bulle">Je m’en occupe.<small>✓✓</small></p></div>`;
      toile.appendChild(n);
      const mods = [...siteEl.querySelectorAll('.dx-mod')], cib = mods[mods.length - 1], inn = cib.querySelector('.dx-mod__in'), page = cib.closest('.dx-page'), vol = inn.cloneNode(true);
      vol.classList.add('dx-mod-vol'); page.appendChild(vol);
      M = { notif: n, mods, cib, inn, inns: mods.map(e => e.querySelector('.dx-mod__in')), page, vol, ax: cib.dataset.ax,
        txt: n.querySelector('.dx-notif__txt'), champ: n.querySelector('.dx-notif__champ'), env: n.querySelector('.dx-notif__env'), bulle: n.querySelector('.dx-notif__bulle'), rep: n.querySelector('.dx-notif__rep'),
        phrase: 'Je m’en occupe.', kf: [], k: null }; }
    etapesUl.innerHTML = etapesHTML(cle, false);
    etapesLi = $$('.dx-etape');
    { const ex = $('.dx-extrait'); if (ex) ex.outerHTML = extraitHTML(cle); }
    cadre.setAttribute('aria-label', `${c.nom} : le code s’écrit, puis le site se monte, puis les statistiques de la fiche montent.`);
    if (avantImg) { avantImg.parentElement.style.display = img ? '' : 'none'; if (img) { avantImg.src = img; avantImg.alt = `Ancien site de ${c.nom}`;
      Object.assign(avantImg.style, z.s > 1 ? { aspectRatio: `${W} / ${Math.round(Hh / z.s)}`, objectFit: 'cover', objectPosition: 'left top' } : { aspectRatio: '', objectFit: '', objectPosition: '' }); } }
    puces.forEach(p => p.setAttribute('aria-pressed', String(p.dataset.cle === cle)));
    derniereLeg = null; dernierIdx = null; lastY = null; ct = 0;
    mesurer();
  }
  let etapesLi = [];
  const SBICO = '<svg viewBox="0 0 18 12" width="18" height="12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx=".8"/><rect x="5" y="5.5" width="3" height="6.5" rx=".8"/><rect x="10" y="3" width="3" height="9" rx=".8"/><rect x="15" y="0" width="3" height="12" rx=".8"/></svg><svg viewBox="0 0 16 12" width="16" height="12" fill="currentColor"><path d="M8 2.2c2.3 0 4.4.9 6 2.4l1.3-1.4A10.5 10.5 0 0 0 8 .3 10.5 10.5 0 0 0 .7 3.2L2 4.6a8.6 8.6 0 0 1 6-2.4Zm0 3.7c1.3 0 2.5.5 3.4 1.3l1.3-1.4A6.8 6.8 0 0 0 8 4a6.8 6.8 0 0 0-4.7 1.8l1.3 1.4c.9-.8 2.1-1.3 3.4-1.3ZM8 9.6l2-2.1a3 3 0 0 0-4 0Z"/></svg><svg viewBox="0 0 27 13" width="27" height="13" fill="none"><rect x=".5" y=".5" width="23" height="12" rx="3.6" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="17" height="9" rx="2.2" fill="currentColor"/><path d="M25 4.4v4.2c.8-.3 1.4-1.1 1.4-2.1s-.6-1.8-1.4-2.1Z" fill="currentColor" opacity=".45"/></svg>';
  const EXTICO = '<span class="dx-ext" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 11H19V7a2 2 0 0 0-2-2h-4V3.5a2.5 2.5 0 0 0-5 0V5H4a2 2 0 0 0-2 2v3.8h1.5a2.7 2.7 0 0 1 0 5.4H2V20a2 2 0 0 0 2 2h3.8v-1.5a2.7 2.7 0 0 1 5.4 0V22H17a2 2 0 0 0 2-2v-4h1.5a2.5 2.5 0 0 0 0-5z"/></svg></span>';

  const posPage = (el, page) => { let x = 0, y = 0, e = el; while (e && e !== page) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };
  const scrollY = p => { const L = scrollKf; if (!L.length || p <= L[0].p) return 0; for (let i = 1; i < L.length; i++) if (p <= L[i].p) { const t = va(seg(p, L[i - 1].p, L[i].p)); return mix(L[i - 1].y, L[i].y, t); } return L[L.length - 1].y; };
  function mesurer() {
    if (!pages.length) return;
    const page = pages[0]; pageH = page.offsetHeight; scrollMax = Math.max(0, pageH - Hh);
    const P = PARCOURS[cle];
    scrollKf = P.scroll.map(([p, s, o]) => { let y = 0; if (s) { const el = page.querySelector(s); if (el) { const r = posPage(el, page); y = o === 'bas' ? Math.min(r.y + r.h - Hh + 24, r.y - TB) : r.y + (o || 0) - TB; } } return { p, y: cl(y, 0, scrollMax) }; });
    cursKf = [...P.curs, ...EXT].map(kf => {
      if (kf.ext) return { p: kf.p, x: format === 'tel' ? W - 32 : (W * k - 32) / k, y: format === 'tel' ? TB - 23 : -22 / k, pr: kf.pr || 0 };
      if (kf.s) { const el = page.querySelector(kf.s); if (el && el.offsetParent) { const r = posPage(el, page); return { p: kf.p, x: cl(r.x + r.w * (kf.ox ?? .5), 30, W - 30), y: cl(r.y + r.h * (kf.oy ?? .5) - scrollY(kf.p), TB + 30, Hh - 60), pr: kf.pr || 0 }; } return { p: kf.p, x: W * .5, y: Hh * .5, pr: kf.pr || 0 }; }
      return { p: kf.p, x: W * (format === 'tel' && kf.fxT != null ? kf.fxT : kf.fx), y: Hh * (format === 'tel' && kf.fyT != null ? kf.fyT : kf.fy), pr: kf.pr || 0 };
    }).sort((a, b) => a.p - b.p);
    statsM.forEach(s => { s.gw = s.graph.offsetWidth; }); stH = stats.offsetHeight; stT = stats.offsetTop; stP = statsM[0] ? statsM[0].graph.offsetTop - 10 : 120; // téléphone : tiroir replié = titre + 1re ligne (nom, chiffre, ×), courbe cachée sous le bord
    reveals.forEach(r => { if (r.t === 'track') r.W = r.el.parentElement.offsetWidth, r.N = r.el.children.length; });
    if (edit) { const probe = document.createElement('span'); probe.className = 'ed-c'; probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre'; probe.textContent = 'x'.repeat(40); ed.files[0].def.appendChild(probe); ed.cw = probe.offsetWidth / 40; probe.remove();
      const c1 = ed.files[0].def.querySelector('.ed-c'); ed.cx = c1.offsetLeft; ed.visL = Math.floor(ed.zone.offsetHeight / LH); ed.zw = ed.zone.offsetWidth; }
    if (M) mesurerMod();
    lastY = null; lastPos = '';
  }
  function curseurA(p) {
    const L = cursKf; let x, y, pr = 0;
    if (p <= L[0].p) { x = L[0].x; y = L[0].y; } else if (p >= L[L.length - 1].p) { const q = L[L.length - 1]; x = q.x; y = q.y; }
    else for (let i = 1; i < L.length; i++) if (p <= L[i].p) { const a = L[i - 1], b = L[i], t = va(seg(p, a.p, b.p)); x = mix(a.x, b.x, t); y = mix(a.y, b.y, t); pr = mix(a.pr, b.pr, seg(p, a.p, b.p)); break; }
    return { x, y, pr };
  }
  const centre = (el, dx = .5, dy = .5) => { let x = 0, y = 0, e = el; while (e && e !== toile) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { x: x + el.offsetWidth * dx, y: y + el.offsetHeight * dy }; };
  function mesurerMod() {
    const y0 = scrollY(P_GEL), prop = M.ax === 'v' ? 'maxHeight' : 'maxWidth';
    M.mods.forEach(e => { e.style.maxHeight = ''; e.style.maxWidth = ''; });
    M.nat = M.ax === 'v' ? M.cib.offsetHeight : M.cib.offsetWidth;
    const r = posPage(M.inn, M.page); M.w = r.w; M.h = r.h; M.cx = r.x; M.cy = r.y;
    M.vol.style.width = r.w + 'px'; M.vol.style.height = r.h + 'px';
    const n = M.notif, nl = n.offsetLeft, nt = n.offsetTop, nw = n.offsetWidth; M.nw = nw;
    M.dx = cl(nl + nw - r.w - 6, 16, W - r.w - 16); M.dy = nt - r.h - 18 + y0; // pièce posée au-dessus de la notification (coordonnées de page)
    M.k = null; M.gk = null;
    const S = curseurA(P_GEL), ch = centre(M.champ, .3), en = centre(M.env), ext = cursKf.find(q => q.p >= .762) || S, gx = Math.min(r.w * .5, 70), gy = r.h * .5;
    M.ext = ext;
    M.kf = [{ m: 0, x: S.x, y: S.y, pr: 0 }, { m: .1, x: S.x, y: S.y, pr: 0 }, { m: .19, x: ch.x, y: ch.y, pr: 0 }, { m: .2, x: ch.x, y: ch.y, pr: 1 }, { m: .215, x: ch.x, y: ch.y, pr: 0 },
      { m: .345, x: en.x, y: en.y, pr: 0 }, { m: .37, x: en.x, y: en.y, pr: 1 }, { m: .39, x: en.x, y: en.y, pr: 0 },
      { m: .47, x: M.dx + gx, y: M.dy - y0 + gy, pr: 0 }, { m: .5, x: M.dx + gx, y: M.dy - y0 + gy, pr: 1 }, { m: .54, x: M.dx + gx, y: M.dy - y0 + gy, pr: 1 },
      { m: .74, x: r.x + gx, y: r.y - y0 + gy, pr: 1 }, { m: .76, x: r.x + gx, y: r.y - y0 + gy, pr: 1 }, { m: .79, x: r.x + gx, y: r.y - y0 + gy, pr: 0 }, { m: .84, x: cl(r.x + r.w + 24, 30, W - 30), y: r.y - y0 + r.h + 64, pr: 0 }, { m: 1, x: ext.x, y: ext.y, pr: 0 }];
  }
  function curseurM(m) {
    const L = M.kf; for (let i = 1; i < L.length; i++) if (m <= L[i].m) { const a = L[i - 1], b = L[i], t = va(seg(m, a.m, b.m)); return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), pr: mix(a.pr, b.pr, seg(m, a.m, b.m)) }; }
    const q = L[L.length - 1]; return { x: q.x, y: q.y, pr: q.pr };
  }
  function rendreMod(m) {
    const key = m.toFixed(4); if (M.k === key) return; M.k = key;
    const g = va(seg(m, .47, .6)), gk = g.toFixed(3);
    if (M.gk !== gk) { M.gk = gk; const v = (g * M.nat).toFixed(1) + 'px'; M.mods.forEach(e => { if (M.ax === 'v') e.style.maxHeight = g >= 1 ? '' : v; else e.style.maxWidth = g >= 1 ? '' : v; }); }
    const pose = m >= .78, hl = pose ? 1 - seg(m, .8, 1) : 0; M.inns.forEach(e => { e.style.opacity = pose || m <= 0 ? 1 : 0; e.style.setProperty('--dx-hl', hl.toFixed(3)); });
    // notification
    const a = sortie(seg(m, 0, .1)), o = va(seg(m, .58, .7)), op = m <= 0 || m >= 1 ? 0 : a * (1 - o);
    M.notif.style.opacity = op.toFixed(3); M.notif.style.visibility = op <= 0 ? 'hidden' : 'visible';
    M.notif.style.transform = `translate3d(${((1 - a + o) * (M.nw + 60)).toFixed(1)}px,0,0)`;
    const n = Math.round(seg(m, .215, .33) * M.phrase.length), t = M.phrase.slice(0, n); if (M.txt.textContent !== t) M.txt.textContent = t;
    M.champ.classList.toggle('is-vide', n === 0 && m < .2); M.champ.classList.toggle('is-actif', m >= .2 && m < .385);
    M.env.classList.toggle('is-appui', m >= .365 && m < .39);
    const b = sortie(seg(m, .385, .43)); M.rep.style.opacity = (1 - seg(m, .38, .4)).toFixed(3); M.bulle.style.opacity = b.toFixed(3); M.bulle.style.transform = `translate3d(0,${((1 - b) * 10).toFixed(1)}px,0)`;
    // pièce : sort de la notification, saisie, glissée, posée
    const ap = sortie(seg(m, .41, .47)), dr = va(seg(m, .54, .74)), lev = m < .5 ? ap : m < .76 ? 1 : 1 - seg(m, .76, .78);
    const vo = m <= .41 || pose ? 0 : ap; M.vol.style.opacity = vo.toFixed(3); M.vol.style.visibility = vo <= 0 ? 'hidden' : 'visible';
    const x = mix(M.dx, M.cx, dr), y = mix(M.dy, M.cy, dr) + (1 - ap) * 16 - Math.sin(dr * Math.PI) * M.h * .7, rot = -2.6 * Math.sin(dr * Math.PI) * lev, sc = 1 + .05 * lev * (m >= .5 ? 1 : .4);
    M.vol.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
    M.vol.style.setProperty('--dx-lev', lev.toFixed(3));
  }
  function dimensionner() {
    const r = scene.getBoundingClientRect(), av = calme && avantImg && avantImg.parentElement.style.display !== 'none' ? avantImg.parentElement.offsetWidth + (format === 'tel' ? 12 : 20) : 0;
    if (format === 'tel') k = Math.min((r.width - av - 14) / (390 * 1.11364), (r.height - 14) / (844 * 1.04609)); // cadre iPhone 17 Pro autour de l'écran
    else k = Math.min((r.width - av) / 1440, (r.height - 44) / 900);
    k = Math.max(.2, k);
    cadre.style.setProperty('--dx-k', k.toFixed(4)); cadre.style.setProperty('--dx-w', (W * k).toFixed(1) + 'px'); cadre.style.setProperty('--dx-h', (Hh * k).toFixed(1) + 'px');
  }

  /* ---------- Application des révélations ---------- */
  const tr = (el, x, y, s) => { el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)${s === 1 ? '' : ` scale(${s.toFixed(4)})`}`; };
  function appliquer(r, p) {
    const raw = seg(p, r.a, r.b), u = r.t === 'pas' ? (p >= r.a ? 1 : 0) : r.t === 'drop' ? rebond(raw) : sortie(raw);
    const o = r.o ? 1 - seg(p, r.o[0], r.o[1]) : 1, cle2 = Math.round(u * 400) + o * 1000;
    if (r.k === cle2) return; r.k = cle2; const e = r.el;
    switch (r.t) {
      case 'rise': e.style.opacity = (u * o).toFixed(3); tr(e, 0, (1 - u) * 34, 1); break;
      case 'left': e.style.opacity = u.toFixed(3); tr(e, -(1 - u) * 90, 0, 1); break;
      case 'right': e.style.opacity = u.toFixed(3); tr(e, (1 - u) * 90, 0, 1); break;
      case 'pop': e.style.opacity = u.toFixed(3); tr(e, 0, 0, .9 + .1 * u); break;
      case 'fade': e.style.opacity = u.toFixed(3); break;
      case 'drop': e.style.opacity = Math.min(1, raw * 7).toFixed(3); tr(e, 0, -(1 - u) * 240, 1); break;
      case 'pas': e.style.opacity = u; break;
      case 'track': { const s = sortie(raw) * (r.N - 1), i = Math.min(r.N - 2, Math.floor(s)), f = s - i, pos = i + va(cl((f - .18) / .64)); tr(e, -pos * r.W, 0, 1); break; }
    }
  }

  /* ---------- L'éditeur : le code se tape, le terminal compile ---------- */
  function rendreCode(p, cq) {
    const entree = sortie(seg(p, .058, .088)), sort = 1 - sortie(seg(p, .284, .306)), op = entree * sort;
    if (edit.__op !== op) { edit.__op = op; edit.style.opacity = op.toFixed(3); edit.style.visibility = op <= 0 ? 'hidden' : 'visible';
      edit.style.transform = `translate3d(0,${((1 - entree) * 26).toFixed(1)}px,0) scale(${(1 + .02 * (1 - sort)).toFixed(4)})`; }
    if (op <= 0) return;
    const c = DATA[cle], typing = cl(cq / .64), idx = typing * ed.total; let g = ed.tot[ed.tot.length - 1], i = 0;
    for (; i < ed.tot.length; i++) if (idx < ed.tot[i].deb + ed.tot[i].len + 1) { g = ed.tot[i]; break; }
    const done = typing >= 1, col = done ? g.len : Math.min(g.len, Math.max(0, Math.floor(idx - g.deb))), fi = g.fi;
    const split = format !== 'tel' && fi > 0; if (ed.split !== split) { ed.split = split; edit.classList.toggle('is-split', split); }
    ed.files.forEach((F, j) => { const etat = j === fi ? 'cur' : split && j === fi - 1 ? 'prec' : 'off';
      if (F.on !== etat) { F.el.style.opacity = etat === 'off' ? 0 : 1; F.el.classList.toggle('is-prec', etat === 'prec'); F.on = etat;
        if (etat === 'prec') { const n = c.code[j].lignes.length, sc = Math.max(0, n - ed.visL + 2) * LH; F.bas.style.transform = `translate3d(0,${n * LH}px,0)`; F.dr.style.transform = 'translate3d(0,-200px,0)';
          F.def.style.transform = `translate3d(0,${-sc}px,0)`; F.mini.style.transform = `translate3d(0,${-sc / LH * 1.2}px,0)`; F.pos = null; F.scK = null; } }
      if (j === fi) { const x = ed.cx + col * ed.cw, y = g.li * LH, frac = g.len ? col / g.len : 0, sc = Math.max(0, g.li + frac - (ed.visL - 3)) * LH;
        const posK = `${g.li}|${col}`; if (posK !== F.pos) { F.pos = posK;
          F.bas.style.transform = `translate3d(0,${y + LH}px,0)`; F.dr.style.transform = `translate3d(${x}px,${y}px,0)`; F.caret.style.transform = `translate3d(${x}px,${y + 1}px,0)`; F.bande.style.transform = `translate3d(0,${y}px,0)`; }
        const scK = Math.round(sc * 2); if (scK !== F.scK) { F.scK = scK; F.def.style.transform = `translate3d(0,${-sc}px,0)`; F.mini.style.transform = `translate3d(0,${-sc / LH * 1.2}px,0)`; } } });
    if (ed.fcur !== fi) { ed.fcur = fi; ed.tab.forEach((t, j) => t.classList.toggle('is-on', j === fi || (format !== 'tel' && j === fi - 1))); ed.arbo.forEach(a => a.classList.toggle('is-on', +a.dataset.a === fi)); ed.lang.textContent = c.code[fi].lang === 'js' ? 'JavaScript' : 'CSS'; }
    const ps = `Ln ${g.li + 1}, Col ${col + 1}`; if (ps !== ed.derPos) { ed.derPos = ps; ed.pos.textContent = ps; }
    // terminal
    const tt = cl((cq - .04) / .9), n = ed.term.length, nb = Math.floor(tt * n * 1.001);
    if (nb !== ed.nTerm) { ed.term.forEach((t, j) => { t.style.opacity = j < nb ? 1 : 0; }); ed.nTerm = nb; const visT = 11; ed.termIn.style.transform = `translate3d(0,${-(Math.max(0, nb - visT) * 17 + (nb > visT ? 6 : 0))}px,0)`; }
  }

  /* ---------- Le temps (p de 0 à 1) → la scène ---------- */
  const cqDe = p => { const s = seg(p, .075, .285); return p > .075 && p < .285 ? Math.max(s, cl(ct / 6.4)) : s; };
  let cqCourant = 0;
  const pDe = q => { const v = q * (1 + D_MOD); return v < P_GEL ? v : v < P_GEL + D_MOD ? P_GEL : v - D_MOD; };
  const mDe = q => seg(q * (1 + D_MOD), P_GEL, P_GEL + D_MOD);
  function rendre(q) { rendreP(pDe(q), mDe(q)); }
  function rendreP(p, m) {
    // avant → après
    const av = p < .284 ? 1 : 1 - seg(p, .284, .30); if (ancien.__o !== av) { ancien.__o = av; ancien.style.opacity = av; ancien.style.visibility = av <= 0 ? 'hidden' : 'visible'; }
    const sv = p >= .283 ? 'visible' : 'hidden'; if (siteEl.__v !== sv) { siteEl.__v = sv; siteEl.style.visibility = sv; }
    const fin = va(seg(p, .962, .995)), y = scrollY(p) * (1 - fin), yk = Math.round(y * 2);
    if (yk !== lastY) { lastY = yk; const t = `translate3d(0,${(-y).toFixed(1)}px,0)`; pages.forEach(pg => { pg.style.transform = t; }); }
    for (let i = 0; i < reveals.length; i++) appliquer(reveals[i], p);
    for (let i = 0; i < bascules.length; i++) { const b = bascules[i], on = p >= b.a; if (b.on !== on) { b.on = on; b.el.classList.toggle('is-on', on); if (b.el.hasAttribute('aria-pressed')) b.el.setAttribute('aria-pressed', String(on)); } }
    if (onde) { const u = va(seg(p, .43, .51));
      if (u <= 0) { onde.style.transform = 'translate3d(0,-130%,0)'; ondeIn.style.transform = 'none'; }
      else if (u >= 1) { onde.style.transform = 'none'; ondeIn.style.transform = 'none'; }
      else { const Y = -(1 - u) * (Hh + 240), a = format === 'tel' ? 3.6 : 3.2; onde.style.transform = `translate3d(0,${Y.toFixed(1)}px,0) skewY(${-a}deg)`; ondeIn.style.transform = `skewY(${a}deg) translate3d(0,${(-Y).toFixed(1)}px,0)`; } }
    cqCourant = cqDe(p); rendreCode(p, cqCourant);
    if (M) rendreMod(m);
    // statistiques
    const ou = sortie(seg(p, .785, .822)), ok = ou.toFixed(3) + '|' + fin.toFixed(3);
    if (stats.__o !== ok) { stats.__o = ok; stats.style.opacity = ou.toFixed(3); stats.style.visibility = ou <= 0 ? 'hidden' : 'visible';
      const S = format === 'tel' ? 1 : .6, ty = format === 'tel' ? Hh - (stT + stP) : (Hh - 14) - (stT + stH);
      stats.style.transform = `translate3d(0,${(-12 * (1 - ou) + ty * fin).toFixed(1)}px,0) scale(${((.965 + .035 * ou) * (1 - (1 - S) * fin)).toFixed(4)})`; }
    statsM.forEach((s, i) => { const f = lisse(seg(p, .82 + .022 * i, .905 + .022 * i)), fk = Math.round(f * 600); if (s.fk !== fk) { s.fk = fk;
      s.cache.style.transform = `scaleX(${(1 - f).toFixed(4)})`; const ix = f * (s.cv.n - 1), j = Math.min(s.cv.n - 1, Math.round(ix)), v = Math.round(s.cv.tend[j] * s.m.apres);
      if (v !== s.val) { s.val = v; s.n.textContent = v; }
      s.tete.style.opacity = f > 0 && f < 1 ? 1 : 0; const gk = s.gw / GW; s.tete.style.transform = `translate3d(${(s.ch.X(ix) * gk).toFixed(1)}px,${(s.ch.Y(s.cv.pts[j]) * gk).toFixed(1)}px,0)`; }
      const bx = sortie(seg(p, .935 + .012 * i, .96 + .012 * i)), bk = bx.toFixed(2); if (s.bk !== bk) { s.bk = bk; s.x.style.opacity = bk; s.x.style.transform = `translate3d(0,${(6 * (1 - bx)).toFixed(1)}px,0)`; } });
    const ext = p >= .786; exts.forEach(e => { if (e.__on !== ext) { e.__on = ext; e.classList.toggle('is-on', ext); } });
    // curseur
    const C = M && m > 0 && m < 1 ? curseurM(m) : M && m >= 1 && p < M.ext.p ? { x: M.ext.x, y: M.ext.y, pr: 0 } : curseurA(p); let cx = C.x, cy = C.y, pr = C.pr;
    const pos = `${cx.toFixed(1)}|${cy.toFixed(1)}|${pr.toFixed(2)}`; if (pos !== lastPos) { lastPos = pos; curseur.style.transform = `translate3d(${(cx * k).toFixed(1)}px,${(cy * k).toFixed(1)}px,0)`; curFleche.style.transform = `scale(${(1 - .16 * pr).toFixed(3)})`; const g = cx > W - 110; if (curseur.__g !== g) { curseur.__g = g; curseur.classList.toggle('dx-curseur--g', g); } }
    const ns = M && m > .5 && m < .8 ? 1 : 0; if (curseur.__ns !== ns) { curseur.__ns = ns; curseur.classList.toggle('dx-curseur--muet', !!ns); }
    const co = format === 'tel' ? (1 - seg(p, .965, .99)).toFixed(2) : '1'; if (curseur.__o !== co) { curseur.__o = co; curseur.style.opacity = co; }
    // barre d'adresse, étapes, légende
    const u = seg(p, .29, .32), uk = u.toFixed(2); if (toile.__u !== uk) { toile.__u = uk; urlsV.forEach(e => { e.style.opacity = 1 - u; }); urlsN.forEach(e => { e.style.opacity = u; }); }
    let idx = p < SC[0] ? -1 : p >= .97 ? 6 : SC.findIndex((s, i) => p >= s && p < SC[i + 1]);
    if (m > 0 && m < 1) idx = 5; else if (m >= 1) idx = idx >= 5 ? idx + 1 : 6;
    const fEt = i => i < 5 ? seg(p, SC[i], SC[i + 1]) : i === 5 ? m : seg(p, SC[5], SC[6]);
    etapesLi.forEach((li, i) => { const etat = i < idx ? 'fait' : i === idx ? 'en-cours' : 'a-faire'; if (li.dataset.etat !== etat) { li.dataset.etat = etat; if (i === idx) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); }
      const bar = li.__b || (li.__b = li.querySelector('.dx-etape__barre b')), f = i < idx ? 1 : i === idx ? fEt(i) : 0;
      if (li.__f !== f) { bar.style.transform = `${format === 'tel' && !calme ? 'scaleY' : 'scaleX'}(${f.toFixed(3)})`; li.__f = f; } });
    const fini = p >= .965; if (fini !== estFini) { racine.classList.toggle('is-fini', fini); estFini = fini; }
    if (idx !== dernierIdx || derniereLeg === null) { const c = DATA[cle], txt = idx < 0 ? (mode === 'auto' ? c.intro.replace(/ Descendez\s?: je/, ' Je').replace(/ Descendez\./, '') : c.intro) : idx > 6 ? 'Fini. En ligne en 48 h. Le vôtre, je le prépare gratuitement.' : c.leg[idx];
      if (txt !== derniereLeg) { legende.innerHTML = `<span>${txt}</span>`; derniereLeg = txt; } dernierIdx = idx; }
  }

  /* ---------- Boucle : défilement lissé, lecture automatique, le temps pousse le code ---------- */
  let cible = 0, actuel = 0, raf = 0, prec = 0, visible = false, mode = 'defile', t0 = 0;
  const DUREE = 24000 * (1 + D_MOD);
  /* 23/12 · 3 écrans au lieu de 7,5 : le défilement n'est plus réparti à égalité. Le code (long) passe vite, les pièces gardent leur temps.
     [part du défilement, temps v de la scène] ; auDefilement fait le chemin inverse. */
  const TEMPO = [[0, 0], [.03, .06], [.17, .30], [.31, .42], [.45, .54], [.59, .66], [.71, P_GEL], [.87, P_GEL + D_MOD], [1, 1 + D_MOD]];
  const suivre = (x, a, b) => { for (let i = 1; i < TEMPO.length; i++) if (x <= TEMPO[i][a]) { const [p, n] = [TEMPO[i - 1], TEMPO[i]]; return p[b] + (n[b] - p[b]) * (x - p[a]) / (n[a] - p[a]); } return TEMPO[TEMPO.length - 1][b]; };
  const auDefilement = q => suivre(q * (1 + D_MOD), 1, 0); // image de la scène → endroit de la page
  const lireDefile = () => { const r = piste.getBoundingClientRect(), d = r.height - innerHeight; return d > 0 ? suivre(cl(-r.top / d), 0, 1) / (1 + D_MOD) : 1; };
  const enCode = () => { const p = pDe(actuel); return p > .07 && p < .29 && cqCourant < 1; };
  function image(now) {
    raf = 0; const dt = Math.min(64, now - prec || 16); prec = now;
    if (mode === 'auto') { actuel = cible = cl((now - t0) / DUREE); if (cible >= 1) { mode = 'tenu'; racine.classList.remove('is-auto'); } }
    else { actuel += (cible - actuel) * (1 - Math.exp(-dt / 130)); if (Math.abs(cible - actuel) < .0003) actuel = cible; }
    { const pa = pDe(actuel); if (pa > .075 && pa < .285) ct += dt / 1000; else if (pa <= .07) ct = 0; }
    rendre(actuel);
    if (visible && !document.hidden && (mode === 'auto' || actuel !== cible || enCode())) raf = requestAnimationFrame(image);
  }
  const relancer = () => { if (!raf && visible && !document.hidden && !calme) { prec = performance.now(); raf = requestAnimationFrame(image); } };
  const auDefile = () => { if (calme || mode !== 'defile') return; cible = lireDefile(); relancer(); };
  let change = 0, lancer = false; // changement de commerce en attente ; lecture à lancer ensuite, sauf si le visiteur a bougé
  let doigt = null, vise = null; // téléphone : le doigt posé, et l'arrêt demandé tant que le défilement doux court
  /* Téléphone et ordinateur : après « Rejouer » ou un autre commerce, la page n'a pas bougé ; on la cale sur l'image affichée (collée, donc sans saut à l'écran).
     Sauf si l'on remonte depuis le haut de la section : on la quitte. */
  const caler = e => {
    const r = piste.getBoundingClientRect(), t = e && e.touches && e.touches[0];
    if (r.top > innerHeight * .25 || r.bottom < innerHeight * .75) return;
    if (e && e.deltaY < 0 && r.top > -8) return; // molette vers le haut, au début : on quitte la section
    if (t && doigt && r.top > -8 && t.clientY - doigt.y > Math.abs(t.clientX - doigt.x)) return;
    scrollTo({ top: globalThis.scrollY + r.top + auDefilement(actuel) * (r.height - innerHeight), behavior: 'instant' });
  };
  const reprendre = e => { if (mode !== 'defile' && !calme) { caler(e); mode = 'defile'; racine.classList.remove('is-auto'); cible = lireDefile(); relancer(); } };
  addEventListener('scroll', auDefile, { passive: true });
  let depart = null;
  addEventListener('touchstart', e => { depart = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
  addEventListener('touchmove', e => { // deux doigts : c'est un zoom, la page ne bouge pas
    if (!depart || e.touches.length > 1 || Math.hypot(e.touches[0].clientX - depart.x, e.touches[0].clientY - depart.y) < 10) return;
    lancer = false; reprendre(e);
  }, { passive: true });
  addEventListener('wheel', e => { vise = null; lancer = false; reprendre(e); }, { passive: true });
  addEventListener('keydown', e => { if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'].includes(e.key) && !e.target.closest('input,textarea') && !(e.key === ' ' && e.target.closest('button'))) { vise = null; lancer = false; reprendre(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else relancer(); });
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) { racine.classList.add('is-vu'); if (mode === 'defile') cible = lireDefile(); relancer(); } else { cancelAnimationFrame(raf); raf = 0; } }, { rootMargin: '80px 0px' }).observe(piste);

  function jouer() { if (calme) return; mode = 'auto'; vise = null; racine.classList.add('is-auto'); t0 = performance.now(); actuel = cible = 0; ct = 0; derniereLeg = null; rendre(0); relancer();
    const haut = piste.getBoundingClientRect().top; if (haut > 0) scrollBy({ top: haut, behavior: 'smooth' }); } // section entière à l'écran dès le lancement : la fin reste atteignable
  rejouer.addEventListener('click', jouer);

  /* 22/12 · Téléphone : un visiteur glissait de côté, la barre horizontale le suggérait. Le rail est devenu vertical (v9.css)
     et glisser de côté marche aussi : une étape en avant ou en arrière, par le vrai défilement de la page. */
  /* Arrêts : le départ, puis une image stable et lisible par étape (temps virtuel v), hors fondus et défilements de la page filmée.
     Le Zorba a ses propres moments aux étapes 3 (nouvelles couleurs, avant de défiler) et 4 (sa carte arrive plus tard). */
  const arret = j => [0, .28, .40, cle === 'zorba' ? .495 : .53, cle === 'zorba' ? .655 : .615,.756, P_GEL + .97 * D_MOD, 1 + D_MOD][j] / (1 + D_MOD);
  const allerEtape = (sens, d) => { // d : ce qui était affiché quand le doigt s'est posé (j : rang de l'arrêt de l'étape, q : où elle en était)
    const j = vise && performance.now() - vise.t < 1500 ? vise.j + sens : sens < 0 ? d.j - 1 : d.q < arret(d.j) - .004 ? d.j : d.j + 1;
    if (j > 7 || (j <= 0 && d.q < .004 && !vise)) return;
    vise = { j: Math.max(0, j), t: performance.now() };
    const r = piste.getBoundingClientRect();
    scrollTo({ top: globalThis.scrollY + r.top + auDefilement(arret(vise.j)) * (r.height - innerHeight), behavior: 'smooth' }); // « scrollY » seul est ici la fonction de la page filmée
  };
  const colle = $('.dx-colle');
  colle.addEventListener('touchstart', e => { const t = e.touches[0]; doigt = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, j: Math.min(dernierIdx, 6) + 1, q: actuel } : null; }, { passive: true });
  colle.addEventListener('touchcancel', () => { doigt = vise = null; }, { passive: true });
  colle.addEventListener('touchend', e => {
    if (!doigt || calme || format !== 'tel') return;
    const d = doigt, t = e.changedTouches[0], dx = t.clientX - d.x, dy = t.clientY - d.y; doigt = null;
    if (d.x < 24 || Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.5) { vise = null; return; } // bord gauche : le retour d'iOS
    reprendre(); allerEtape(dx < 0 ? 1 : -1, d);
  }, { passive: true });
  puces.forEach(p => p.addEventListener('click', () => {
    if (p.dataset.cle === cle) { jouer(); return; }
    cle = p.dataset.cle;
    if (calme) { construire(); dimensionner(); mesurer(); rendre(1); return; }
    toile.classList.add('is-change');
    lancer = true; clearTimeout(change);
    change = setTimeout(() => { construire(); dimensionner(); mesurer(); if (lancer) rendre(0); else { mode = 'defile'; actuel = cible = lireDefile(); rendre(actuel); }
      requestAnimationFrame(() => { toile.classList.remove('is-change'); if (lancer) jouer(); }); }, 200);
  }));

  /* ---------- Mise en place ---------- */
  function installer() {
    cancelAnimationFrame(raf); raf = 0; mode = 'defile'; vise = null; // une lecture en cours s'arrête là
    calme = RM.matches; racine.classList.toggle('dx--calme', calme); racine.classList.remove('is-auto'); if (calme) racine.classList.add('is-vu');
    format = MQ.matches ? 'tel' : 'bureau';
    construire(); dimensionner(); mesurer();
    actuel = cible = calme ? 1 : lireDefile(); rendre(actuel);
  }
  installer();
  racine.classList.add('dx--pret');
  let attente = 0;
  const reajuster = () => { clearTimeout(attente); attente = setTimeout(() => {
    const f = MQ.matches ? 'tel' : 'bureau'; if (f !== format) { format = f; construire(); }
    dimensionner(); mesurer(); rendre(actuel); auDefile();
  }, 120); };
  addEventListener('resize', reajuster);
  // la page hôte peut changer la taille de la scène sans redimensionner la fenêtre (polices, barre basse, mouvement réduit)
  if (typeof ResizeObserver === 'function') { let sw = 0, sh = 0; new ResizeObserver(([e]) => { const { width: w, height: h } = e.contentRect;
    if (Math.abs(w - sw) > 1 || Math.abs(h - sh) > 1) { sw = w; sh = h; reajuster(); } }).observe(scene); }
  RM.addEventListener('change', installer);
  if (document.fonts) document.fonts.ready.then(() => { mesurer(); rendre(actuel); });
  globalThis.dxDebug = { rendre: (p, c = 99) => { mode = 'tenu'; actuel = cible = p; ct = c; rendre(p); }, v: (v, c = 99) => { const q = v / (1 + D_MOD); mode = 'tenu'; actuel = cible = q; ct = c; rendre(q); }, jouer, etat: () => ({ actuel, cible, mode, k, format, pageH, scrollMax }), choisir: c => { const b = puces.find(x => x.dataset.cle === c); b && b.click(); } };
})();

/* 15/12 · Scène plus haute que l'écran (PC très bas, téléphone en paysage) : elle colle par le bas,
   la légende et le bouton « Recevoir ma maquette gratuite » restent à l'écran pendant toute la construction. */
(function () {
  var c = document.querySelector('.dx-hote .dx-colle'); if (!c) return;
  function cale() {
    c.style.top = '';
    var s = getComputedStyle(c); if (s.position !== 'sticky') return;
    var t = parseFloat(s.top) || 0, h = c.offsetHeight;
    if (t + h > innerHeight) c.style.top = (innerHeight - h - 8) + 'px';
  }
  if (window.ResizeObserver) new ResizeObserver(cale).observe(c);
  addEventListener('resize', cale); cale();
})();
