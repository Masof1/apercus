/* Lot 3 du 26/11 (après le rendez-vous avec Benjamin) :
   1. Estimer un loyer par points de comparaison : sa base de biens loués (baux, Excel, à la main), la courbe logarithmique et son équation,
      les comparables, l'export Excel, la page à montrer au client.
   2. Ses données restent sur son ordinateur : import Excel, contacts et mails sortis d'Outlook (CSV, .eml), dossiers d'annonces et de photos.
   3. « Remettre en ligne » une annonce d'un bien qui redevient libre ; 4. « Envoyer à signer avec itsme » un bail.
   Aucune requête réseau : tout est lu et écrit dans ce navigateur (memo → localStorage), les fichiers produits sont téléchargés sur l'appareil.
   Chargé après crm-plus.js (démo et version prête). */
"use strict";
(() => {
  const PRET = !!E.pret;
  const AUJ = E.agence.date_reference;
  const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const FR_D = d => d ? d12(d).toLocaleDateString("fr-BE", {day: "2-digit", month: "2-digit", year: "numeric"}) : "";
  const MOIS = d => d ? d12(d).toLocaleDateString("fr-BE", {month: "short", year: "numeric"}) : "";
  const nb = (n, d = 0) => Number(n).toLocaleString("fr-BE", {minimumFractionDigits: d, maximumFractionDigits: d});
  const pl = (n, un, plus) => n > 1 ? plus : un;
  const CAP = s => s ? s[0].toUpperCase() + s.slice(1) : "";
  let l3Large = false;
  const st = () => { const m = memo.l3 && typeof memo.l3 === "object" && !Array.isArray(memo.l3) ? memo.l3 : (memo.l3 = {});
    for (const k of ["ajouts", "suppr", "dossiers", "imports"]) if (!Array.isArray(m[k])) m[k] = [];
    for (const k of ["modifs", "remis", "sign", "loues"]) if (!m[k] || typeof m[k] !== "object" || Array.isArray(m[k])) m[k] = {};
    return m; };

  /* ---------- icônes du menu */
  I.estimer = '<path d="M4 4v16h16"/><path d="M7 15.5c2.5-5 5-7.5 12-9"/><circle cx="9" cy="16" r="1.2"/><circle cx="13" cy="12.5" r="1.2"/><circle cx="17" cy="9.5" r="1.2"/>';
  I.donnees = '<rect x="3" y="13" width="18" height="7" rx="2"/><path d="M5 13 7.5 5h9L19 13"/><path d="M7 16.5h.01M10 16.5h.01"/>';
  I.remettre = '<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.7"/><path d="M20 4v4.7h-4.7"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15.3"/><path d="M4 20v-4.7h4.7"/>';
  I.signer = '<path d="M3 17c3-1 4-6 6-6s1 5 3 5 2-3 4-3 2 2 5 2"/><path d="M3 21h18"/>';
  I.fichier = '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>';
  I.dossier = '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>';
  I.nuage = '<path d="M7 18h10a4 4 0 0 0 .6-8A6 6 0 0 0 6.2 9.4 4.3 4.3 0 0 0 7 18z"/><path d="M4 4l16 16"/>';
  I.cadenas = '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>';
  I.telecharger = '<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>';
  I.copie = '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>';
  I.imprimer = '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>';

  /* =====================================================================  LA BASE DES BIENS LOUÉS */
  const TYPES = ["entrepôt", "commerce", "bureau", "appartement", "maison", "terrain"];
  const TYPE_L = {"entrepôt": "Entrepôts", "commerce": "Commerces", "bureau": "Bureaux", "appartement": "Appartements", "maison": "Maisons", "terrain": "Terrains"};
  // Exemples de la démo : ses biens loués en 2025-2026 (sociétés et montants inventés, communes réelles de son secteur).
  // Entrepôts calés sur sa règle : 200 m² ≈ 1 000 €/mois, 400 m² ≈ 1 500-1 600 €/mois (pas 2 000) ; 500 m² ≈ 43-44 €/m²/an (son « 46 » est dans la fourchette).
  const EX = [
    ["entrepôt", "Gosselies", 120, 770, "2025-01-14", "Atelier Mécanique Dussart"], ["entrepôt", "Couillet", 160, 850, "2025-02-03", "Menuiserie Hennaut"],
    ["entrepôt", "Jumet", 200, 1030, "2025-03-10", "Boulangerie Delcroix"], ["entrepôt", "Charleroi", 240, 1190, "2025-04-22", "Pneus Express Charleroi"],
    ["entrepôt", "Montignies-Sur-Sambre", 300, 1240, "2025-05-06", "Stockage Delhaye"], ["entrepôt", "Gosselies", 350, 1470, "2025-06-17", "Logistique Gosselies SRL"],
    ["entrepôt", "Ransart", 400, 1480, "2025-07-01", "Toitures Wauthier"], ["entrepôt", "Fleurus", 450, 1650, "2025-08-25", "Carrelages Saint-Amand"],
    ["entrepôt", "Couillet", 520, 1700, "2025-09-15", "Électricité Pirson"], ["entrepôt", "Marchienne-Au-Pont", 600, 1910, "2025-10-20", "Pièces Auto Sambre"],
    ["entrepôt", "Courcelles", 750, 1920, "2025-12-01", "Collard Transports", "c-thierry-collard"], ["entrepôt", "Châtelet", 900, 2130, "2026-01-19", "Matériaux Godart"],
    ["entrepôt", "Gosselies", 1100, 2070, "2026-03-02", "Euro Palettes Gosselies"], ["entrepôt", "Jumet", 280, 1270, "2026-04-13", "Garage Bastin"],
    ["entrepôt", "Charleroi", 380, 1550, "2026-06-08", "Imprimerie Rouxhet"], ["entrepôt", "Fleurus", 640, 1810, "2026-08-24", "Froid Industriel Lardinois"],
    ["entrepôt", "Couillet", 210, 1050, "2026-10-05", "Ébénisterie Fontaine"],
    ["commerce", "Charleroi", 45, 690, "2025-02-11", "Coiffure Élodie"], ["commerce", "Gosselies", 70, 910, "2025-03-24", "Fleurs de Gosselies"],
    ["commerce", "Marcinelle", 90, 1170, "2025-05-19", "Optique Marcinelle"], ["commerce", "Couillet", 110, 1250, "2025-07-07", "Boucherie Renard"],
    ["commerce", "Charleroi", 150, 1650, "2025-09-29", "Pharmacie Hublet"], ["commerce", "Montignies-Sur-Sambre", 200, 1930, "2025-11-17", "Bio Sambre"],
    ["commerce", "Jumet", 260, 2400, "2026-02-09", "Vélos Jumet"], ["commerce", "Charleroi", 60, 810, "2026-05-04", "Snack Le Palais"],
    ["commerce", "Gilly", 120, 1410, "2026-07-13", "Animalerie Gilly"], ["commerce", "Marcinelle", 320, 2570, "2026-09-21", "Literie Dupont"],
    ["bureau", "Charleroi", 40, 500, "2025-01-27", "Cabinet Delvaux"], ["bureau", "Gosselies", 80, 870, "2025-04-07", "Fiduciaire Collin"],
    ["bureau", "Couillet", 120, 1310, "2025-06-30", "Géomètre Mertens"], ["bureau", "Charleroi", 180, 1790, "2025-10-13", "Intérim Sambre"],
    ["bureau", "Gosselies", 250, 2510, "2026-01-26", "Bureau d'études Lemaire"], ["bureau", "Charleroi", 400, 3560, "2026-04-27", "Assurances Hautem"],
    ["bureau", "Marcinelle", 60, 700, "2026-08-03", "Kiné Vandenberghe"],
    ["appartement", "Charleroi", 55, 710, "2025-03-03", "M. et Mme Lejeune"], ["appartement", "Marcinelle", 70, 740, "2025-06-02", "Mme Daems"],
    ["appartement", "Couillet", 85, 830, "2025-09-01", "M. Ferrari"], ["appartement", "Gosselies", 95, 820, "2026-01-05", "Mme Bertrand"],
    ["appartement", "Jumet", 110, 890, "2026-04-01", "M. Kaya"], ["appartement", "Charleroi", 130, 850, "2026-09-01", "M. et Mme Henrard"]
  ];
  // annonces gardées au moment de la location (démo) : texte d'origine + photos ; le bail se termine, le bien redevient libre
  const PH = id => (B[id] && B[id].photo_local) || "";
  const ARCHIVE = {
    "Jumet|200": {fin: "2026-12-31", photos: ["f2c69073-6101-4920-b7c3-59d84c8fdf8f"], titre: "Entrepôt de ± 200 m² à Jumet",
      texte: "À louer à Jumet : entrepôt de ± 200 m² avec porte sectionnelle, hauteur libre de 5 m, bureau et sanitaire.\nAccès facile au ring R3, parking devant le bâtiment.\nLoyer : 1 030 €/mois. Disponible de suite.\nRenseignements et visites : IMMO BARKUS, 071/159.158."},
    "Couillet|520": {fin: "2027-01-31", photos: ["ef6ac0fa-24c5-4194-97fb-eae791ff6c53"], titre: "Entrepôt de ± 520 m² à Couillet",
      texte: "À louer à Couillet : entrepôt de ± 520 m² sur dalle béton, quai de chargement, porte sectionnelle 4 × 4,5 m, bureaux de 40 m² à l'étage.\nZoning proche de l'E420.\nLoyer : 1 700 €/mois. Disponible de suite.\nRenseignements et visites : IMMO BARKUS, 071/159.158."},
    "Charleroi|150": {fin: "2026-12-15", photos: ["dee67722-58e3-4eab-957b-153406f3943d"], titre: "Commerce de ± 150 m² à Charleroi",
      texte: "À louer en plein centre de Charleroi : surface commerciale de ± 150 m² avec belle vitrine, réserve et sanitaire.\nForte visibilité, passage piéton important.\nLoyer : 1 650 €/mois. Disponible de suite.\nRenseignements et visites : IMMO BARKUS, 071/159.158."}
  };
  const bailNom = (t, com, s, d) => `Bail ${t} ${com} ${s} m² · ${FR_D(d)}.pdf`;
  const SEED = PRET ? [] : EX.map((r, i) => { const [type, commune, surface, loyer, date, client, contact] = r, a = ARCHIVE[commune + "|" + surface];
    return {id: "ex-" + i, op: "loué", type, commune, surface, loyer, date, client, contact: contact || "", source: "bail", exemple: true,
      bail: {fichier: bailNom(type, commune, surface, date), duree: type === "appartement" ? "3 ans" : "3-6-9 ans", regime: type === "commerce" ? "loi 1951 (bail commercial)" : type === "appartement" ? "bail de résidence principale" : "droit commun"},
      annonce: a ? {titre: a.titre, texte: a.texte, photos: a.photos.map(PH).filter(Boolean)} : null, fin: a ? a.fin : ""}; });
  // les baux encodés dans « Baux et échéances » entrent seuls dans la base (lus : type, surface, commune dans la description du bien)
  const TYPE_MOT = [["entrep", "entrepôt"], ["atelier", "entrepôt"], ["hangar", "entrepôt"], ["depot", "entrepôt"], ["cellule", "commerce"], ["commerce", "commerce"], ["magasin", "commerce"], ["bureau", "bureau"], ["appart", "appartement"], ["studio", "appartement"], ["maison", "maison"], ["terrain", "terrain"]];
  const typeDe = s => (TYPE_MOT.find(([k]) => norm(s).includes(k)) || [])[1] || "";
  const COMMUNES = [...new Set(E.biens.map(b => b.commune).concat(...Object.values(E.secteurs || {})))].sort((a, b) => b.length - a.length);
  const communeDe = s => { const n = norm(s); return COMMUNES.find(c => n.includes(norm(c))) || ""; };
  function deBaux() {
    return (E.baux || []).map(b => { const m = String(b.bien || "").match(/(\d[\d .]*)\s*m²/), surface = m ? Number(m[1].replace(/[ .]/g, "")) : 0;
      return {id: "bail-" + b.id, op: "loué", type: typeDe(b.bien), commune: communeDe(b.bien), surface, loyer: Number(b.loyer) || 0, date: b.debut, client: b.locataire,
        source: "bail", bailRef: b.id, bail: {fichier: bailNom(typeDe(b.bien), communeDe(b.bien), surface, b.debut), duree: b.duree_mois ? Math.round(b.duree_mois / 12) + " ans" : "", regime: b.regime || ""}, exemple: !PRET}; })
      .filter(x => x.type && x.surface && x.loyer);
  }
  // un de ses biens en ligne passé « loué » depuis sa fiche
  function deLoues() {
    return Object.entries(st().loues).filter(([id]) => B[id]).map(([id, x]) => { const b = B[id];
      return {id: "loue-" + id, op: "loué", type: b.type, commune: b.commune, surface: Number(x.surface) || b.surface, loyer: Number(x.loyer) || b.prix, date: x.date, client: x.client || "", contact: x.contact || "",
        bien: id, source: "main", annonce: {titre: titreB(b.titre), texte: x.texte || texteAnnonce(b), photos: [b.photo_local || b.photo].filter(Boolean)}, fin: x.fin || ""}; });
  }
  const enLigne = () => E.biens.filter(b => b.operation === "louer" && b.surface && b.prix && b.statut !== "SOUS OPTION" && TYPES.includes(b.type))
    .map(b => ({id: "ligne-" + b.id, op: "demandé", type: b.type, commune: b.commune, surface: b.surface, loyer: b.prix, date: "", client: "", bien: b.id, source: "site"}));
  function base(avecLigne) {
    const s = st();
    const l = SEED.concat(deBaux(), deLoues(), s.ajouts).filter(x => !s.suppr.includes(x.id)).map(x => s.modifs[x.id] ? Object.assign({}, x, s.modifs[x.id]) : x)
      .filter(x => x && TYPES.includes(x.type) && Number(x.surface) > 0 && Number(x.loyer) > 0).map(x => x.commune && x.commune !== joli(x.commune) ? Object.assign({}, x, {commune: joli(x.commune)}) : x);
    return avecLigne ? l.concat(enLigne().map(x => Object.assign(x, {commune: joli(x.commune)}))) : l;
  }
  const ppm = x => x.loyer * 12 / x.surface;
  const joli = c => String(c || "").replace(/-(Au|Sur|Lez|La|Le|Les|Sous|Lès)-/g, (m, w) => "-" + w.toLowerCase() + "-").replace(/-L-/g, "-l'");   // € par m² et par an (l'unité de Benjamin : « 500 m², on est à 46 »)

  /* ---------- la courbe : moindres carrés sur y = a·ln(x) + b, comme la courbe de tendance « logarithmique » d'Excel */
  function ajuster(pts) {
    const p = pts.filter(x => x.surface > 0 && x.loyer > 0), n = p.length;
    if (n < 3 || new Set(p.map(x => x.surface)).size < 2) return null;
    const X = p.map(x => Math.log(x.surface)), Y = p.map(ppm), mx = X.reduce((a, b) => a + b) / n, my = Y.reduce((a, b) => a + b) / n;
    let sxy = 0, sxx = 0, syy = 0; X.forEach((x, i) => { sxy += (x - mx) * (Y[i] - my); sxx += (x - mx) ** 2; syy += (Y[i] - my) ** 2; });
    const a = sxy / sxx, b = my - a * mx, r2 = syy ? Math.max(0, 1 - X.reduce((s, x, i) => s + (Y[i] - (a * x + b)) ** 2, 0) / syy) : 1;
    const ecart = Math.sqrt(X.reduce((s, x, i) => s + (Y[i] - (a * x + b)) ** 2, 0) / Math.max(1, n - 2));
    return {a, b, r2, ecart, n, f: s => a * Math.log(s) + b, min: Math.min(...p.map(x => x.surface)), max: Math.max(...p.map(x => x.surface))};
  }
  const equation = m => `y = ${m.a < 0 ? "−" : ""}${nb(Math.abs(m.a), 2)} ln(x) ${m.b < 0 ? "−" : "+"} ${nb(Math.abs(m.b), 2)}`;
  window.BARKUS_L3 = {ajuster, base: () => base(false), ppm};   // pour les juges (tests-personas/lot3.mjs)

  /* =====================================================================  ÉCRAN « ESTIMER » */
  let traceCle = "", typeE = "entrepôt", zoneE = "tout", surfE = PRET ? "" : "500", ongletE = "estimer", periodeB = "12", typeB = "tous", avecLigne = null;
  const zones = () => [["tout", "Toutes les communes"]].concat(Object.keys(E.secteurs || {}).map(k => [k, k]));
  const dansZone = (x, z) => z === "tout" || (E.secteurs[z] || []).some(c => norm(c) === norm(x.commune));
  const inclureLigne = () => avecLigne == null ? PRET && base(false).length < 6 : avecLigne;   // version prête vide : ses biens en ligne servent de premiers repères
  function selection() {
    const s = Number(String(surfE).replace(",", ".")), proche = x => x.op !== "demandé" || (s > 0 ? x.surface >= s / 4 && x.surface <= s * 4 : x.surface >= 50 && x.surface <= 3000);
    const tous = base(inclureLigne()).filter(x => x.type === typeE && proche(x)), zone = tous.filter(x => dansZone(x, zoneE));
    const repli = zoneE !== "tout" && ajuster(zone) == null && ajuster(tous) != null;
    return {pts: repli ? tous : zone, repli};
  }
  const S_MIN = 5, S_MAX = 50000;
  function calc() {
    const {pts, repli} = selection(), m = ajuster(pts), s = Number(String(surfE).replace(",", "."));
    const ok = m && Number.isFinite(s) && s >= S_MIN && s <= S_MAX;
    const v = ok ? Math.max(1, m.f(s)) : null;
    return {pts, repli, m, s: ok ? s : null, v, mois: ok ? v * s / 12 : null, bas: ok ? Math.max(1, v - m.ecart) * s / 12 : null, haut: ok ? (v + m.ecart) * s / 12 : null,
      hors: ok && (s < m.min * 0.7 || s > m.max * 1.3)};
  }
  const arrondi = n => n >= 1000 ? Math.round(n / 10) * 10 : Math.round(n / 5) * 5;

  /* ---------- le graphique (SVG dessiné ici : nuage de points, courbe, repère de l'estimation) */
  const C_LOUE = "#008f7a", C_LIGNE = "#c4720c";   // validés (dataviz/validate_palette.js : chroma, daltonisme, contraste)
  const pas = max => { const r = max / 5, p = 10 ** Math.floor(Math.log10(r)), k = r / p; return (k <= 1 ? 1 : k <= 2 ? 2 : k <= 2.5 ? 2.5 : k <= 5 ? 5 : 10) * p; };
  function graphique(r, opt = {}) {
    const tel = !opt.statique && petit(), W = tel ? 380 : 720, H = opt.h || (tel ? 330 : 360), g = tel ? {l: 40, r: 14, t: 34, b: 44} : {l: 58, r: 22, t: 34, b: 46}, pts = r.pts;
    if (!pts.length) return "";
    const xs = pts.map(x => x.surface).concat(r.s ? [r.s] : []), ys = pts.map(ppm).concat(r.v ? [r.v] : []);
    const px = pas(Math.max(...xs) * 1.06), xMax = Math.ceil(Math.max(...xs) * 1.06 / px) * px;
    const py = pas(Math.max(...ys) * 1.12), yMax = Math.ceil(Math.max(...ys) * 1.12 / py) * py;
    const X = v => g.l + v / xMax * (W - g.l - g.r), Y = v => H - g.b - v / yMax * (H - g.t - g.b);
    let o = `<svg class="courbe-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Loyer au m² selon la surface : ${pts.length} biens${r.m ? ", courbe " + esc(equation(r.m)) : ""}">`;
    for (let v = 0; v <= yMax + 1e-9; v += py) o += `<line class="grille" x1="${g.l}" x2="${W - g.r}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${g.l - 10}" y="${Y(v) + 4}" text-anchor="end">${nb(v)}</text>`;
    for (let v = 0; v <= xMax + 1e-9; v += px) o += `<text class="ax" x="${X(v)}" y="${H - g.b + 20}" text-anchor="middle">${nb(v)}</text>`;
    o += `<line class="axe" x1="${g.l}" x2="${W - g.r}" y1="${H - g.b}" y2="${H - g.b}"/>`;
    o += `<text class="ax-t" x="${W - g.r}" y="${H - 6}" text-anchor="end">surface (m²)</text><text class="ax-t" x="${tel ? 2 : g.l - 10}" y="${g.t - 16}" text-anchor="${tel ? "start" : "end"}">€/m²/an</text>`;
    if (r.m) { const d = [], a = Math.max(r.m.min * 0.8, xMax * 0.02), b = Math.min(xMax, r.m.max * 1.15);
      for (let i = 0; i <= 80; i++) { const s = a + (b - a) * i / 80, v = r.m.f(s); if (v > 0 && v <= yMax) d.push(`${d.length ? "L" : "M"}${X(s).toFixed(1)},${Y(v).toFixed(1)}`); }
      o += `<path class="tendance" d="${d.join("")}"/>`; }
    if (r.v) o += `<line class="guide" x1="${X(r.s)}" x2="${X(r.s)}" y1="${H - g.b}" y2="${Y(r.v)}"/><line class="guide" x1="${g.l}" x2="${X(r.s)}" y1="${Y(r.v)}" y2="${Y(r.v)}"/>`;
    pts.slice().sort((a, b) => (a.op === "demandé") - (b.op === "demandé")).forEach(x => { const lg = x.op === "demandé";
      o += `<g class="pt${lg ? " lg" : ""}"${opt.statique ? "" : ` tabindex="0" role="button" data-comp="${esc(x.id)}"`} data-tip="${esc(`${CAP(x.type)} · ${x.commune} · ${nb(x.surface)} m²|${eur(x.loyer)}/mois · ${nb(ppm(x), 1)} €/m²/an|${lg ? "prix demandé en ligne" : (x.date ? "loué " + MOIS(x.date) : "loué")}`)}">
        <circle class="pt-zone" cx="${X(x.surface)}" cy="${Y(ppm(x))}" r="14"/><circle class="pt-m" cx="${X(x.surface)}" cy="${Y(ppm(x))}" r="5.5" fill="${lg ? "#fff" : C_LOUE}" stroke="${lg ? C_LIGNE : "#fff"}" stroke-width="2"/></g>`; });
    if (r.v) { const cx = X(r.s), cy = Y(r.v), droite = cx > W * (tel ? 0.5 : 0.62);
      o += `<circle class="est-halo" cx="${cx}" cy="${cy}" r="13"/><circle class="est-pt" cx="${cx}" cy="${cy}" r="7"/>
        <text class="est-t" x="${droite ? cx - 16 : cx + 16}" y="${cy - 16}" text-anchor="${droite ? "end" : "start"}">${nb(r.s)} m² → ${nb(r.v, 1)} €/m²/an</text>`; }
    if (r.m && !opt.sansEq && !tel) o += `<g class="eq"><rect x="${W - g.r - 262}" y="${g.t - 2}" width="262" height="44" rx="10"/><text x="${W - g.r - 14}" y="${g.t + 16}" text-anchor="end">${esc(equation(r.m))}</text><text class="r2" x="${W - g.r - 14}" y="${g.t + 34}" text-anchor="end">R² = ${nb(r.m.r2, 2)} · ${r.m.n} ${pl(r.m.n, "bien", "biens")}</text></g>`;
    return o + `</svg>`;
  }
  function comparables(r, n = 6) {
    const s = r.s || (r.m ? Math.exp((Math.log(r.m.min) + Math.log(r.m.max)) / 2) : 1);
    return r.pts.filter(x => x.op !== "demandé").sort((a, b) => Math.abs(Math.log(a.surface / s)) - Math.abs(Math.log(b.surface / s)) || (b.date || "").localeCompare(a.date || "")).slice(0, n);
  }
  const srcTag = x => x.op === "demandé" ? `<span class="tag l3-ligne">en ligne · prix demandé</span>` : x.source === "excel" ? `<span class="tag gris">Excel</span>` : x.source === "main" ? `<span class="tag gris">ajouté ici</span>` : x.bail ? `<span class="tag">bail</span>` : "";
  const clientH = x => x.contact && C[x.contact] ? nomLien(C[x.contact], x.client || C[x.contact].nom) : esc(x.client || "");
  function ligneComp(x) {
    return `<div class="l3-comp" role="button" tabindex="0" data-comp="${esc(x.id)}" aria-label="${esc(`${CAP(x.type)} de ${x.surface} m² à ${x.commune}, ${eur(x.loyer)} par mois`)}">
      <span class="l3-m2"><b>${nb(x.surface)}</b> m²</span>
      <span class="l3-q"><b>${esc(x.commune)}</b><span class="soc">${x.date ? "loué " + esc(MOIS(x.date)) : "en ligne"}${x.client ? " · " : ""}${clientH(x)}</span></span>
      <span class="l3-p"><b>${eur(x.loyer)}<small>/mois</small></b><span class="soc">${nb(ppm(x), 1)} €/m²/an</span></span>
      <span class="l3-tg">${srcTag(x)}${x.annonce ? `<span class="tag vert">annonce gardée</span>` : ""}</span></div>`;
  }

  RENDUS.estimer = () => {
    const nBase = base(false).length;
    const tete = `<div class="ag-tete"><div><h1>Estimer un loyer</h1>
      <p class="sous">${PRET ? "Tes biens loués servent de points de comparaison. La courbe se recalcule à chaque bien ajouté." : "Tes biens loués servent de points de comparaison : la courbe se fait seule, plus besoin de refaire le tableau."}</p></div>
      <div class="l3-tete-a"><button class="btn" data-l3-ajout>${svg("plus", 2)}Ajouter un bien loué</button></div></div>
      <div class="puces l3-onglets" role="tablist" aria-label="Estimer">${[["estimer", "Estimer"], ["base", `Ma base · ${nBase}`]].map(([k, t]) => `<button role="tab" data-l3-onglet="${k}" aria-selected="${ongletE === k}" aria-pressed="${ongletE === k}">${esc(t)}</button>`).join("")}</div>`;
    $("#vue-estimer").innerHTML = tete + (ongletE === "base" ? vueBase() : vueEstimer());
    const cle = [typeE, zoneE, inclureLigne(), ongletE].join("|"), g = $("#vue-estimer .l3-graph");
    if (g && cle !== traceCle) g.classList.add("trace"); traceCle = ongletE === "estimer" ? cle : "";
    if (ongletE === "estimer") brancherSurface();
  };
  function vueEstimer() {
    const r = calc(), dispo = TYPES.filter(t => base(inclureLigne()).some(x => x.type === t)), nLigne = enLigne().filter(x => x.type === typeE).length;
    const types = (dispo.length ? dispo : ["entrepôt", "commerce", "bureau"]).concat(dispo.includes(typeE) ? [] : [typeE]).filter((t, i, a) => a.indexOf(t) === i);
    const choix = `<div class="l3-choix surface">
      <div class="l3-c"><span class="l3-lab" id="l3-lab-type">Type de bien</span><div class="puces" role="group" aria-labelledby="l3-lab-type">${types.map(t => `<button data-l3-type="${esc(t)}" aria-pressed="${typeE === t}">${esc(TYPE_L[t])}</button>`).join("")}</div></div>
      <div class="l3-duo"><label class="l3-c"><span class="l3-lab">Zone</span><select id="l3-zone">${zones().map(([k, t]) => `<option value="${esc(k)}"${k === zoneE ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></label>
      <label class="l3-c l3-surf"><span class="l3-lab">Surface du bien</span><span class="l3-in"><input id="l3-surface" type="text" inputmode="decimal" autocomplete="off" maxlength="6" value="${esc(surfE)}" placeholder="ex. 500" aria-describedby="l3-surf-err"><span>m²</span></span></label></div>
      <label class="l3-bascule"><input type="checkbox" id="l3-ligne"${inclureLigne() ? " checked" : ""}><span>Ajouter tes ${nLigne} ${pl(nLigne, "bien", "biens")} en ligne (prix demandés, de taille proche ; souvent au-dessus du loyer signé)</span></label>
      <div class="err" id="l3-surf-err" role="alert"></div></div>`;
    if (!r.pts.length || !r.m) return choix + `<div class="vide-ag">${svg("estimer", 1.6)}<div><b>${r.pts.length ? `${r.pts.length} ${pl(r.pts.length, "bien", "biens")} pour l'instant : il en faut 3 pour tracer la courbe.` : `Pas encore de ${TYPE_L[typeE].toLowerCase()} loués dans ta base.`}</b>
      <p>Ajoute tes derniers biens loués (à la main, ou glisse ton Excel dans « Mes données ») : chaque bien devient un point de comparaison.${nLigne && !inclureLigne() ? " Ou coche « Ajouter tes biens en ligne » pour partir de tes prix demandés." : ""}</p>
      <div class="actions"><button class="btn plein" data-l3-ajout>${svg("plus", 2)}Ajouter un bien loué</button><button class="btn" data-aller="donnees">Importer un Excel</button></div></div></div>`;
    const comps = comparables(r);
    const res = r.v ? `<div class="l3-res" aria-live="polite">
        <div class="l3-chiffre"><span class="l3-lab">Loyer conseillé</span><b>${eur(arrondi(r.mois))}<small>/mois</small></b>
          <span class="l3-four">entre ${eur(arrondi(r.bas))} et ${eur(arrondi(r.haut))}</span></div>
        <div class="actions l3-act l3-act-haut"><button class="btn plein" data-l3-rapport>${svg("imprimer", 1.9)}Page pour le client</button><button class="btn" data-l3-xlsx="estim">${svg("telecharger", 1.9)}Excel des comparables</button></div>
        <dl class="l3-faits"><div><dt>€/m²/an</dt><dd>${nb(r.v, 1)}</dd></div><div><dt>€/m²/mois</dt><dd>${nb(r.v / 12, 2)}</dd></div><div><dt>Par an</dt><dd>${eur(arrondi(r.mois * 12))}</dd></div></dl>
        <div class="l3-reperes"><span class="l3-lab">Repères de ta courbe</span>${reperes(r).map(([s, m]) => `<div${s === r.s ? ' class="ici"' : ""}><span>${nb(s)} m²</span><i></i><b>${eur(arrondi(m))}</b></div>`).join("")}</div>
        ${r.hors ? `<p class="l3-alerte">${svg("alerte", 1.9)}${nb(r.s)} m² sort de tes comparables (${nb(r.m.min)} à ${nb(r.m.max)} m²) : chiffre à prendre avec prudence.</p>` : ""}
        ${r.pts.every(x => x.op === "demandé") ? `<p class="l3-alerte">${svg("alerte", 1.9)}Calculé sur tes prix demandés en ligne : le loyer signé est souvent plus bas. Ajoute tes biens loués pour affiner.</p>` : ""}
        ${r.repli ? `<p class="l3-alerte">${svg("alerte", 1.9)}Moins de 3 biens dans cette zone : la courbe prend toutes les communes.</p>` : ""}

      </div>` : `<div class="l3-res l3-res-vide"><span class="l3-lab">Loyer conseillé</span><p>Tape la surface du bien : le loyer s'affiche ici, avec la fourchette.</p></div>`;
    return choix + `<div class="l3-grille">
      <section class="l3-graph surface" aria-labelledby="l3-t-graph"><h2 id="l3-t-graph">${TYPE_L[typeE]} · loyer au m² selon la surface <small>${r.pts.length} ${pl(r.pts.length, "point", "points")}${zoneE !== "tout" && !r.repli ? " · " + esc(zoneE) : ""}</small></h2>
        ${graphique(r)}
        <div class="l3-leg"><span><i class="lg-l"></i>loué par toi</span>${r.pts.some(x => x.op === "demandé") ? `<span><i class="lg-d"></i>en ligne (prix demandé)</span>` : ""}<span><i class="lg-c"></i>courbe logarithmique</span>${r.v ? `<span><i class="lg-e"></i>ton estimation</span>` : ""}<span class="l3-eq-t">${esc(equation(r.m))} · R² = ${nb(r.m.r2, 2)}</span></div>
        <div class="l3-tip" role="tooltip" hidden></div></section>
      ${res}</div>
      <section class="l3-comps" aria-labelledby="l3-t-comps"><h2 id="l3-t-comps">Les plus proches${r.s ? ` de ${nb(r.s)} m²` : ""} <small>clique pour voir le bien, le bail ou le client</small></h2>
        ${comps.length ? `<div class="surface">${comps.map(ligneComp).join("")}</div>` : `<div class="vide">Que des prix demandés pour l'instant : ajoute tes biens loués.</div>`}</section>`;
  }
  // la règle de Benjamin, lue sur sa courbe : « 200 m² à 1 000 €, 400 m² ça ne vaut pas 2 000 »
  function reperes(r) { const l = [100, 200, 400, 800, 1500, 3000].filter(s => s >= r.m.min * 0.8 && s <= r.m.max * 1.25);
    const c = (l.length > 4 ? l.slice(0, 4) : l).concat(r.s ? [r.s] : []); return [...new Set(c)].sort((a, b) => a - b).map(s => [s, Math.max(1, r.m.f(s)) * s / 12]); }
  function brancherSurface() {
    const i = $("#l3-surface"); if (!i) return;
    let t = 0;
    i.addEventListener("input", () => { clearTimeout(t); const v = i.value.trim(), n = Number(v.replace(",", "."));
      const err = v && (!Number.isFinite(n) || n < S_MIN || n > S_MAX) ? `Surface entre ${S_MIN} et ${nb(S_MAX)} m², en chiffres (ex. 500).` : "";
      $("#l3-surf-err").textContent = err; i.setAttribute("aria-invalid", err ? "true" : "false");
      if (err) return; t = setTimeout(() => { surfE = v; const p = i.selectionStart; RENDUS.estimer(); const n2 = $("#l3-surface"); if (n2) { n2.focus(); n2.setSelectionRange(p, p); } }, 160); });
    $("#l3-zone")?.addEventListener("change", e => { zoneE = e.target.value; RENDUS.estimer(); $("#l3-zone")?.focus(); });
    $("#l3-ligne")?.addEventListener("change", e => { avecLigne = e.target.checked; RENDUS.estimer(); $("#l3-ligne")?.focus(); });
    const svgEl = $("#vue-estimer .courbe-svg"), tip = $("#vue-estimer .l3-tip"); if (!svgEl || !tip) return;
    const montrerTip = g => { if (!g) { tip.hidden = true; return; } const [a, b, c] = g.dataset.tip.split("|"), rg = g.querySelector(".pt-m").getBoundingClientRect(), rb = svgEl.parentElement.getBoundingClientRect();
      tip.innerHTML = `<b>${esc(a)}</b><span>${esc(b)}</span><small>${esc(c)}</small>`; tip.hidden = false;
      const x = rg.left - rb.left + rg.width / 2, y = rg.top - rb.top; tip.style.left = Math.min(Math.max(x, 110), rb.width - 110) + "px"; tip.style.top = y + "px"; };
    svgEl.addEventListener("pointerover", e => montrerTip(e.target.closest(".pt")));
    svgEl.addEventListener("pointerleave", () => montrerTip(null));
    svgEl.addEventListener("focusin", e => montrerTip(e.target.closest(".pt")));
    svgEl.addEventListener("focusout", () => montrerTip(null));
  }

  /* ---------- ma base : la liste, la période, l'export */
  const depuis = mois => { const d = d12(AUJ); d.setMonth(d.getMonth() - mois); return d.toISOString().slice(0, 10); };
  const listeBase = () => base(false).filter(x => (typeB === "tous" || x.type === typeB) && (periodeB === "tout" || (x.date && x.date >= depuis(Number(periodeB))))).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const PERIODES = [["12", "12 derniers mois"], ["24", "2 ans"], ["tout", "Tout"]];
  function vueBase() {
    const l = listeBase(), tous = base(false), types = TYPES.filter(t => tous.some(x => x.type === t));
    const libre = tous.filter(x => x.annonce && x.op === "loué");
    return `<div class="outils l3-outils"><div class="puces" role="group" aria-label="Période">${PERIODES.map(([k, t]) => `<button data-l3-periode="${k}" aria-pressed="${periodeB === k}">${esc(t)}</button>`).join("")}</div>
        <div class="puces" role="group" aria-label="Type">${[["tous", "Tous types"]].concat(types.map(t => [t, TYPE_L[t]])).map(([k, t]) => `<button data-l3-typeb="${esc(k)}" aria-pressed="${typeB === k}">${esc(t)}</button>`).join("")}</div></div>
      <div class="l3-export surface"><div><b>${l.length} ${pl(l.length, "bien loué", "biens loués")}</b><span class="soc">${periodeB === "tout" ? "depuis le début de ta base" : "depuis le " + esc(FR_D(depuis(Number(periodeB))))}${typeB !== "tous" ? " · " + esc(TYPE_L[typeB].toLowerCase()) : ""}</span></div>
        <div class="actions"><button class="btn plein" data-l3-xlsx="base"${l.length ? "" : " disabled"}>${svg("telecharger", 1.9)}Fichier Excel</button><button class="btn" data-l3-csv${l.length ? "" : " disabled"}>CSV</button></div></div>
      ${libre.length ? `<section class="l3-libres"><h2>Bientôt libres <small>l'annonce et les photos d'origine sont gardées</small></h2><div class="surface">${libre.map(x => `<div class="l3-libre">${x.annonce.photos[0] ? `<img src="${esc(x.annonce.photos[0])}" alt="" loading="lazy">` : `<span class="l3-ph-vide">${svg("dossier", 1.6)}</span>`}
        <span class="l3-q"><b>${esc(x.annonce.titre)}</b><span class="soc">loué à ${esc(x.client || "—")}${x.fin ? " · bail jusqu'au " + esc(FR_D(x.fin)) : ""}</span></span>
        ${st().remis[x.id] ? `<span class="tag vert">remis en ligne le ${esc(FR_D(st().remis[x.id].date))}</span>` : ""}<button class="btn" data-l3-remettre="${esc(x.id)}">${svg("remettre", 1.9)}Remettre en ligne</button></div>`).join("")}</div></section>` : ""}
      ${l.length ? `<div style="overflow-x:auto"><table class="tab l3-tab"><thead><tr><th>Loué le</th><th>Bien</th><th class="n">Surface</th><th class="n">Loyer</th><th class="n">€/m²/an</th><th>Client</th><th>Source</th></tr></thead><tbody>
        ${l.map(x => `<tr data-comp="${esc(x.id)}" tabindex="0" role="button" aria-label="${esc(`${CAP(x.type)} ${x.commune} ${x.surface} m²`)}"><td>${esc(FR_D(x.date) || "—")}</td><td data-l="Bien"><b>${esc(CAP(x.type))}</b> · ${esc(x.commune)}</td><td class="n" data-l="Surface">${nb(x.surface)} m²</td><td class="n" data-l="Loyer">${eur(x.loyer)}</td><td class="n" data-l="€/m²/an">${nb(ppm(x), 1)}</td><td data-l="Client">${clientH(x) || "—"}</td><td data-l="Source">${x.bail ? "bail" : x.source === "excel" ? "Excel" : "ajouté ici"}</td></tr>`).join("")}</tbody></table></div>`
        : `<div class="vide-ag">${svg("estimer", 1.6)}<div><b>${tous.length ? "Rien sur cette période." : "Ta base est vide pour l'instant."}</b><p>${tous.length ? "Choisis « Tout » pour voir tes biens plus anciens." : "Ajoute tes biens loués un par un, ou glisse ton Excel dans « Mes données » : l'outil reconnaît les colonnes et fusionne les doublons."}</p>
          <div class="actions"><button class="btn plein" data-l3-ajout>${svg("plus", 2)}Ajouter un bien loué</button><button class="btn" data-aller="donnees">Importer un Excel</button></div></div></div>`}`;
  }

  /* ---------- fiche d'un comparable */
  function modaleComp(id) {
    const x = base(true).find(y => y.id === id); if (!x) return;
    const b = x.bien && B[x.bien], lg = x.op === "demandé";
    $("#modale-in").innerHTML = `<h3 id="modale-titre" class="m-titre">${esc(CAP(x.type))} de ${nb(x.surface)} m² · ${esc(x.commune)}</h3>
      <p class="note" style="margin-top:4px">${lg ? "Un de tes biens en ligne : son prix demandé sert de repère." : x.date ? "Loué le " + esc(FR_D(x.date)) : "Loué"}${x.exemple ? " · exemple de la démo" : ""}</p>
      <dl class="l3-faits l3-faits-m"><div><dt>Loyer</dt><dd>${eur(x.loyer)}/mois</dd></div><div><dt>Au m²</dt><dd>${nb(ppm(x), 1)} €/an</dd></div><div><dt>Client</dt><dd>${clientH(x) || "—"}</dd></div></dl>
      <div class="l3-liens">
        ${x.bail ? `<button class="l3-lien" data-l3-bail="${esc(x.id)}">${svg("fichier", 1.8)}<span><b>${esc(x.bail.fichier)}</b><small>${esc([x.bail.regime, x.bail.duree].filter(Boolean).join(" · "))}${st().sign[x.id] ? " · " + (st().sign[x.id].etat === "signé" ? "signé avec itsme" : "envoyé à signer") : ""}</small></span></button>` : ""}
        ${b ? `<button class="l3-lien" data-bien="${esc(b.id)}"><img src="${photo(b)}" alt=""><span><b>${esc(titreB(b.titre))}</b><small>fiche du bien</small></span></button>` : ""}
        ${x.annonce ? `<button class="l3-lien" data-l3-remettre="${esc(x.id)}">${svg("remettre", 1.8)}<span><b>Remettre en ligne</b><small>annonce et photos d'origine gardées${x.fin ? " · bail jusqu'au " + esc(FR_D(x.fin)) : ""}</small></span></button>` : ""}
      </div>
      <div class="actions" style="margin-top:16px">${!lg && !x.bailRef ? `<button class="btn" data-l3-modif="${esc(x.id)}">Modifier</button>` : ""}<button class="btn" type="button" data-fermer-modale>Fermer</button>${!lg ? `<button class="btn suppr" data-l3-suppr="${esc(x.id)}">Retirer de la base</button>` : ""}</div>`;
    ouvrir("#modale");
  }

  /* ---------- ajouter / modifier un bien loué à la main */
  function modaleAjout(id) {
    const x = id ? base(false).find(y => y.id === id) : null;
    const v = x || {type: typeE, commune: "", surface: "", loyer: "", date: AUJ, client: "", contact: ""};
    const clients = E.contacts.slice().sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
    $("#modale-in").innerHTML = `<h3 id="modale-titre" class="m-titre">${x ? "Modifier le bien loué" : "Ajouter un bien loué"}</h3>
      <p class="note" style="margin-top:4px">Il devient un point de comparaison pour tes estimations. Gardé sur cet ordinateur.</p>
      <form class="form" id="form-l3" novalidate>
        <div class="f-duo"><label>Type<select name="type">${TYPES.map(t => `<option value="${esc(t)}"${t === v.type ? " selected" : ""}>${esc(CAP(t))}</option>`).join("")}</select></label>
          <label>Commune<input name="commune" list="l3-communes" autocomplete="off" maxlength="60" value="${esc(v.commune)}" placeholder="ex. Gosselies"><datalist id="l3-communes">${COMMUNES.slice().sort((a, b) => a.localeCompare(b, "fr")).map(c => `<option value="${esc(c)}"></option>`).join("")}</datalist></label></div>
        <div class="f-duo"><label>Surface (m²)<input name="surface" inputmode="decimal" autocomplete="off" maxlength="6" value="${esc(v.surface)}" placeholder="ex. 400"></label>
          <label>Loyer (€/mois)<input name="loyer" inputmode="decimal" autocomplete="off" maxlength="7" value="${esc(v.loyer)}" placeholder="ex. 1500"></label></div>
        <div class="f-duo"><label>Loué le<input name="date" type="date" value="${esc(v.date || "")}"></label>
          <label><span>Client <span class="opt">facultatif</span></span><input name="client" list="l3-clients" autocomplete="off" maxlength="80" value="${esc(v.client || "")}" placeholder="ex. Toitures Wauthier"><datalist id="l3-clients">${clients.map(c => `<option value="${esc(c.societe || c.nom)}"></option>`).join("")}</datalist></label></div>
        <div class="err" id="err-l3" role="alert"></div>
        <div class="actions" style="margin-top:2px"><button class="btn plein" type="submit">${x ? "Enregistrer" : "Ajouter à ma base"}</button><button class="btn" type="button" data-fermer-modale>Annuler</button></div></form>`;
    ouvrir("#modale"); const f = $("#form-l3"); f.addEventListener("input", () => { $("#err-l3").textContent = ""; }); f.commune.focus();
    f.addEventListener("submit", ev => { ev.preventDefault();
      const err = (m, c) => { $("#err-l3").textContent = m; c.focus(); };
      const s = Number(f.surface.value.replace(",", ".").replace(/\s/g, "")), l = Number(f.loyer.value.replace(",", ".").replace(/[\s€]/g, ""));
      if (!f.commune.value.trim()) return err("Écris la commune (ex. Gosselies).", f.commune);
      if (!(s >= S_MIN && s <= S_MAX)) return err(`Surface entre ${S_MIN} et ${nb(S_MAX)} m², en chiffres.`, f.surface);
      if (!(l >= 10 && l <= 1e6)) return err("Écris le loyer mensuel en euros (ex. 1500).", f.loyer);
      if (f.date.value && f.date.value > AUJ) return err("La date de location ne peut pas être dans le futur.", f.date);
      const com = communeDe(f.commune.value) || CAP(f.commune.value.trim().replace(/\s+/g, " "));
      const cl = f.client.value.trim(), c = E.contacts.find(y => norm(y.societe || "") === norm(cl) || norm(y.nom) === norm(cl));
      const champs = {type: f.type.value, commune: com, surface: s, loyer: Math.round(l), date: f.date.value, client: cl, contact: c ? c.id : ""};
      const S = st();
      if (x && x.source === "main" && S.ajouts.some(y => y.id === x.id)) S.ajouts = S.ajouts.map(y => y.id === x.id ? Object.assign({}, y, champs) : y);
      else if (x) S.modifs[x.id] = champs;
      else S.ajouts.push(Object.assign({id: uid("m-"), op: "loué", source: "main"}, champs));
      garder(); typeE = champs.type; fermerTout(false, false); RENDUS.estimer(); rendreMenu(vueActive);
      toast(x ? "Bien mis à jour" : `Ajouté à ta base : ${nb(s)} m² à ${eur(l)}`);
    });
  }
  function retirer(id) {
    const S = st(), avant = JSON.stringify(S);
    if (S.ajouts.some(y => y.id === id)) S.ajouts = S.ajouts.filter(y => y.id !== id); else if (!S.suppr.includes(id)) S.suppr.push(id);
    if (id.startsWith("loue-")) delete S.loues[id.slice(5)];
    garder(); fermerTout(false, false); RENDUS.estimer();
    toast("Retiré de ta base", ["Annuler", () => { memo.l3 = JSON.parse(avant); garder(); if (vueActive === "estimer") RENDUS.estimer(); }]);
  }

  /* =====================================================================  FICHIERS : Excel (.xlsx) et CSV, lus et écrits ici */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = u => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(fichiers) {   // archive « stockée » (sans compression) : ce qu'il faut pour un .xlsx valide
    const enc = new TextEncoder(), parts = [], cd = []; let off = 0;
    const u16 = n => [n & 255, (n >>> 8) & 255], u32 = n => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];
    for (const [nom, txt] of fichiers) {
      const n = enc.encode(nom), d = enc.encode(txt), c = crc32(d);
      const tete = [0x50, 0x4b, 3, 4, ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(c), ...u32(d.length), ...u32(d.length), ...u16(n.length), ...u16(0)];
      parts.push(new Uint8Array(tete), n, d);
      cd.push(new Uint8Array([0x50, 0x4b, 1, 2, ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(c), ...u32(d.length), ...u32(d.length), ...u16(n.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off)]), n);
      off += tete.length + n.length + d.length;
    }
    const taille = cd.reduce((s, x) => s + x.length, 0);
    return new Blob([...parts, ...cd, new Uint8Array([0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...u16(fichiers.length), ...u16(fichiers.length), ...u32(taille), ...u32(off), 0, 0])], {type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
  }
  const xe = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
  function xlsx(feuille, entetes, lignes, largeurs, pied = []) {   // lignes : valeurs (nombre, texte, ou {date:"AAAA-MM-JJ"})
    const col = i => String.fromCharCode(65 + i);
    const cel = (v, r, i, s) => v == null || v === "" ? "" : typeof v === "number" ? `<c r="${col(i)}${r}" s="${s || 0}"><v>${v}</v></c>`
      : v && v.date ? `<c r="${col(i)}${r}" s="2"><v>${Math.round((Date.UTC(+v.date.slice(0, 4), +v.date.slice(5, 7) - 1, +v.date.slice(8, 10)) - Date.UTC(1899, 11, 30)) / 864e5)}</v></c>`
      : `<c r="${col(i)}${r}" t="inlineStr"${s ? ` s="${s}"` : ""}><is><t xml:space="preserve">${xe(v)}</t></is></c>`;
    const rows = [`<row r="1">${entetes.map((h, i) => cel(h, 1, i, 1)).join("")}</row>`].concat(lignes.map((l, k) => `<row r="${k + 2}">${l.map((v, i) => cel(v, k + 2, i, typeof v === "number" ? (Number.isInteger(v) ? 3 : 4) : 0)).join("")}</row>`),
      pied.map((l, k) => `<row r="${lignes.length + 3 + k}">${l.map((v, i) => cel(v, lignes.length + 3 + k, i, typeof v === "number" ? (Number.isInteger(v) ? 3 : 4) : 0)).join("")}</row>`));
    const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${largeurs.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${rows.join("")}</sheetData><autoFilter ref="A1:${col(entetes.length - 1)}${lignes.length + 1}"/></worksheet>`;
    const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/><numFmt numFmtId="165" formatCode="#,##0.0"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF136B62"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs></styleSheet>`;
    return zip([
      ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
      ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ["xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${xe(feuille.slice(0, 31))}" sheetId="1" r:id="rId1"/></sheets><definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">'${xe(feuille.slice(0, 31))}'!$A$1:$${col(entetes.length - 1)}$${lignes.length + 1}</definedName></definedNames></workbook>`],
      ["xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
      ["xl/worksheets/sheet1.xml", sheet], ["xl/styles.xml", styles]]);
  }
  function telecharger(blob, nom) {
    const a = document.createElement("a"), u = URL.createObjectURL(blob); a.href = u; a.download = nom; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 4000);
    window.BARKUS_L3.dernier = {nom, taille: blob.size, blob};   // pour les juges
  }
  const ENT = ["Loué le", "Type", "Commune", "Surface (m²)", "Loyer (€/mois)", "Loyer (€/m²/an)", "Client", "Source", "Bail"];
  const versLigne = x => [x.date ? {date: x.date} : "", CAP(x.type), x.commune, x.surface, x.loyer, Math.round(ppm(x) * 10) / 10, x.client || "", x.op === "demandé" ? "en ligne (prix demandé)" : x.bail ? "bail" : x.source === "excel" ? "Excel" : "ajouté à la main", x.bail ? x.bail.fichier : ""];
  const jourFichier = () => FR_D(AUJ).replace(/\//g, "-");
  function exporter(quoi, csv) {
    let l, nom, pied = [];
    if (quoi === "estim") { const r = calc(); l = r.pts.slice().sort((a, b) => a.surface - b.surface); nom = `Comparables ${TYPE_L[typeE].toLowerCase()}${r.s ? " " + r.s + " m²" : ""} - ${jourFichier()}`;
      if (r.m) pied = [["Courbe", "logarithmique", equation(r.m), "R²", Math.round(r.m.r2 * 100) / 100]].concat(r.v ? [["Estimation", CAP(typeE), zoneE === "tout" ? "toutes communes" : zoneE, r.s, arrondi(r.mois), Math.round(r.v * 10) / 10, `fourchette ${arrondi(r.bas)} – ${arrondi(r.haut)} €/mois`]] : []); }
    else { l = listeBase(); nom = `Biens loués - ${PERIODES.find(p => p[0] === periodeB)[1].toLowerCase()}${typeB !== "tous" ? " - " + TYPE_L[typeB].toLowerCase() : ""} - ${jourFichier()}`; }
    if (!l.length) { toast("Rien à exporter sur cette sélection"); return; }
    if (csv) { const q = v => { const s = v && v.date ? FR_D(v.date) : typeof v === "number" ? String(v).replace(".", ",") : String(v ?? ""); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
      telecharger(new Blob(["﻿" + [ENT].concat(l.map(versLigne)).map(r => r.map(q).join(";")).join("\r\n")], {type: "text/csv;charset=utf-8"}), nom + ".csv"); }
    else telecharger(xlsx("Biens loués", ENT, l.map(versLigne), [12, 13, 22, 13, 15, 15, 30, 16, 44], pied), nom + ".xlsx");
    toast(`${l.length} ${pl(l.length, "bien", "biens")} dans « ${nom}${csv ? ".csv" : ".xlsx"} » (Téléchargements)`);
  }

  /* ---------- lire un Excel : .xlsx (zip + XML), .csv ; aucune bibliothèque, rien n'est envoyé */
  async function dezip(buf) {
    const v = new DataView(buf), u8 = new Uint8Array(buf), dec = new TextDecoder();
    let e = -1; for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 66000); i--) if (v.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error("pas un fichier Excel");
    const n = v.getUint16(e + 10, true); let p = v.getUint32(e + 16, true); const out = {};
    for (let k = 0; k < n; k++) {
      const meth = v.getUint16(p + 10, true), csize = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), lo = v.getUint32(p + 42, true);
      const nom = dec.decode(u8.subarray(p + 46, p + 46 + nl)); p += 46 + nl + xl + cl;
      const d0 = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true), brut = u8.subarray(d0, d0 + csize);
      out[nom] = async () => meth === 0 ? dec.decode(brut) : meth === 8 ? await new Response(new Blob([brut]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text() : "";
    }
    return out;
  }
  async function lireXlsx(buf) {
    const z = await dezip(buf), P = new DOMParser(), X = s => P.parseFromString(s, "application/xml");
    const partages = z["xl/sharedStrings.xml"] ? [...X(await z["xl/sharedStrings.xml"]()).getElementsByTagName("si")].map(si => [...si.getElementsByTagName("t")].map(t => t.textContent).join("")) : [];
    let cible = "xl/worksheets/sheet1.xml";
    if (z["xl/workbook.xml"] && z["xl/_rels/workbook.xml.rels"]) { const s1 = X(await z["xl/workbook.xml"]()).getElementsByTagName("sheet")[0], rid = s1 && (s1.getAttribute("r:id") || s1.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id"));
      const rel = [...X(await z["xl/_rels/workbook.xml.rels"]()).getElementsByTagName("Relationship")].find(r => r.getAttribute("Id") === rid);
      if (rel) { const t = rel.getAttribute("Target").replace(/^\//, ""); cible = t.startsWith("xl/") ? t : "xl/" + t; } }
    if (!z[cible]) cible = Object.keys(z).find(k => /^xl\/worksheets\/sheet\d+\.xml$/.test(k));
    if (!cible) throw new Error("aucune feuille");
    const lignes = [];
    for (const row of X(await z[cible]()).getElementsByTagName("row")) {
      const l = [];
      for (const c of row.getElementsByTagName("c")) { const ref = c.getAttribute("r") || "", col = ref.replace(/\d+/g, "").split("").reduce((s, ch) => s * 26 + ch.charCodeAt(0) - 64, 0) - 1;
        const t = c.getAttribute("t"), vv = c.getElementsByTagName("v")[0], val = t === "s" ? partages[Number(vv?.textContent)] : t === "inlineStr" ? [...c.getElementsByTagName("t")].map(x => x.textContent).join("") : vv ? vv.textContent : "";
        l[col >= 0 ? col : l.length] = val ?? ""; }
      lignes.push(Array.from(l, x => x ?? ""));
    }
    return lignes;
  }
  function lireCsv(txt) {
    txt = txt.replace(/^﻿/, ""); const prem = txt.split(/\r?\n/)[0] || "", sep = (prem.match(/;/g) || []).length > (prem.match(/,/g) || []).length ? ";" : (prem.match(/\t/g) || []).length > (prem.match(/,/g) || []).length ? "\t" : ",";
    const l = [[]]; let c = "", q = false;
    for (let i = 0; i < txt.length; i++) { const ch = txt[i];
      if (q) { if (ch === '"') { if (txt[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
      else if (ch === '"') q = true; else if (ch === sep) { l[l.length - 1].push(c); c = ""; }
      else if (ch === "\n" || ch === "\r") { if (ch === "\r" && txt[i + 1] === "\n") i++; l[l.length - 1].push(c); c = ""; l.push([]); }
      else c += ch; }
    l[l.length - 1].push(c);
    return l.filter(r => r.some(x => String(x).trim()));
  }
  async function lireTableau(f) {
    if (/\.xlsx$/i.test(f.name)) return lireXlsx(await f.arrayBuffer());
    if (/\.(csv|txt)$/i.test(f.name)) { const b = await f.arrayBuffer(); let t = new TextDecoder("utf-8").decode(b); if (t.includes("�")) t = new TextDecoder("windows-1252").decode(b); return lireCsv(t); }
    if (/\.xls$/i.test(f.name)) throw new Error("ancien format .xls : dans Excel, « Enregistrer sous » → Classeur Excel (.xlsx)");
    throw new Error("format non reconnu");
  }
  // colonnes reconnues par leur titre (ses tableaux n'ont pas tous les mêmes)
  const COLS = {date: /(^|\b)(date|loue le|signe|debut|entree|prise d.?effet|mois|annee)/, type: /(type|nature|genre|categorie|bien)/, commune: /(commune|localite|ville|lieu|adresse|situation|zone)/,
    surface: /(surface|superficie|m2|m²|metres|taille)/, loyer: /(loyer|prix|montant|€|eur|location)/, client: /(client|locataire|preneur|societe|nom|occupant)/, bail: /(bail|contrat|fichier|document)/};
  function colonnes(ent) {
    const n = ent.map(h => norm(h).replace(/[_.]/g, " ")), pris = new Set(), res = {};
    for (const k of ["surface", "loyer", "date", "commune", "client", "bail", "type"]) { const i = n.findIndex((h, j) => !pris.has(j) && COLS[k].test(h) && !(k === "loyer" && /m2|m²/.test(h) && n.some((g, jj) => jj !== j && COLS.loyer.test(g) && !/m2|m²/.test(g))));
      if (i >= 0) { res[k] = i; pris.add(i); } }
    res.annuel = res.loyer != null && /\b(an|annuel|annee|\/an)\b/.test(n[res.loyer]); res.parM2 = res.loyer != null && /(m2|m²|au metre)/.test(n[res.loyer]);
    return res;
  }
  const num = v => { if (typeof v === "number") return v; const s = String(v ?? "").replace(/[€\s  ]|m²|m2|eur/gi, ""); if (!s) return NaN;
    return Number(/,\d{1,2}$/.test(s) ? s.replace(/\./g, "").replace(",", ".") : s.replace(/[.,](?=\d{3}\b)/g, "").replace(",", ".")); };
  const dateDe = v => { if (v === "" || v == null) return ""; const n = Number(v);
    if (Number.isFinite(n) && n > 20000 && n < 80000) return new Date(Date.UTC(1899, 11, 30) + n * 864e5).toISOString().slice(0, 10);
    const s = String(v).trim(), m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/); if (m) return `${m[3].length === 2 ? "20" + m[3] : m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
    const i = s.match(/^(\d{4})-(\d{2})-(\d{2})/); if (i) return i[0]; const a = s.match(/^(20\d{2})$/); return a ? a[1] + "-06-30" : ""; };
  const cle = x => [x.type, norm(x.commune), Math.round(x.surface), (x.date || "").slice(0, 7)].join("|");
  function lireBiens(lignes, nomFichier) {
    const h = lignes.findIndex(l => l.filter(x => String(x).trim()).length >= 2 && l.some(x => COLS.surface.test(norm(x))));
    if (h < 0) return {erreur: "Aucune colonne « surface » trouvée : la première ligne doit porter les titres (surface, loyer, commune…)."};
    const c = colonnes(lignes[h]); if (c.loyer == null) return {erreur: "Aucune colonne « loyer » ou « prix » trouvée."};
    const ok = [], ignore = [];
    lignes.slice(h + 1).forEach((l, k) => { const s = num(l[c.surface]); let y = num(l[c.loyer]);
      if (!(s > 0) || !(y > 0)) { if (l.some(x => String(x).trim())) ignore.push(k + h + 2); return; }
      if (c.parM2) y = y * s / (c.annuel ? 12 : 1); else if (c.annuel) y = y / 12;
      const texte = [c.type != null ? l[c.type] : "", c.commune != null ? l[c.commune] : ""].join(" ");
      ok.push({op: "loué", type: typeDe(c.type != null ? l[c.type] : texte) || typeDe(nomFichier) || "entrepôt", commune: communeDe(c.commune != null ? l[c.commune] : texte) || CAP(String(c.commune != null ? l[c.commune] : "").trim()),
        surface: Math.round(s), loyer: Math.round(y), date: c.date != null ? dateDe(l[c.date]) : "", client: c.client != null ? String(l[c.client]).trim() : "", source: "excel", fichier: nomFichier,
        bail: c.bail != null && String(l[c.bail]).trim() ? {fichier: String(l[c.bail]).trim(), regime: "", duree: ""} : null}); });
    return {ok, ignore, colonnes: Object.keys(c).filter(k => typeof c[k] === "number").map(k => [k, lignes[h][c[k]]])};
  }
  // aperçu avant d'ajouter : nouvelles lignes, doublons fusionnés, lignes ignorées
  let attente = null;
  async function importerTableaux(files) {
    const tab = [...files].filter(f => /\.(xlsx|xls|csv)$/i.test(f.name));
    if (!tab.length) { toast("Aucun fichier Excel (.xlsx) ou CSV dans ce que tu as choisi"); return; }
    const vus = new Set(base(false).map(cle)), nouv = [], dbl = [], err = [], cols = new Set(); let ign = 0;
    for (const f of tab) {
      try { const r = lireBiens(await lireTableau(f), f.name);
        if (r.erreur) { err.push([f.name, r.erreur]); continue; }
        r.colonnes.forEach(([k, t]) => cols.add(t)); ign += r.ignore.length;
        r.ok.forEach(x => { const k = cle(x); if (vus.has(k)) dbl.push(x); else { vus.add(k); nouv.push(x); } });
      } catch (e) { err.push([f.name, e.message === "format non reconnu" ? "format non reconnu" : String(e.message || e)]); }
    }
    attente = nouv;
    l3Large = false;
    $("#modale-in").innerHTML = `<h3 id="modale-titre" class="m-titre">${nouv.length ? `${nouv.length} ${pl(nouv.length, "bien loué", "biens loués")} à ajouter` : "Rien de nouveau à ajouter"}</h3>
      <p class="note" style="margin-top:4px">Lu sur cet ordinateur : ${tab.length} ${pl(tab.length, "fichier", "fichiers")}, rien n'a été envoyé.</p>
      <ul class="l3-bilan">
        ${nouv.length ? `<li class="ok">${svg("coche", 2)}<span><b>${nouv.length} ${pl(nouv.length, "nouveau", "nouveaux")}</b> ${esc(nouv.slice(0, 3).map(x => `${x.commune || "?"} ${x.surface} m²`).join(", "))}${nouv.length > 3 ? "…" : ""}</span></li>` : ""}
        ${dbl.length ? `<li>${svg("coche", 2)}<span><b>${dbl.length} déjà dans ta base</b> : fusionnés, pas de doublon</span></li>` : ""}
        ${ign ? `<li>${svg("regle", 2)}<span><b>${ign} ${pl(ign, "ligne ignorée", "lignes ignorées")}</b> : sans surface ou sans loyer</span></li>` : ""}
        ${err.map(([n, m]) => `<li class="ko">${svg("regle", 2)}<span><b>${esc(n)}</b> : ${esc(m)}</span></li>`).join("")}
      </ul>
      ${cols.size ? `<p class="note">Colonnes reconnues : ${esc([...cols].join(" · "))}</p>` : ""}
      <div class="actions" style="margin-top:14px">${nouv.length ? `<button class="btn plein" data-l3-import-ok>Ajouter à ma base</button>` : ""}<button class="btn" type="button" data-fermer-modale>${nouv.length ? "Annuler" : "Fermer"}</button></div>`;
    ouvrir("#modale");
    window.BARKUS_L3.apercu = {nouveaux: nouv.length, doublons: dbl.length, ignores: ign, erreurs: err.length};
  }
  function validerImport() {
    if (!attente || !attente.length) return; const S = st(), n = attente.length;
    S.ajouts.push(...attente.map(x => Object.assign({id: uid("x-")}, x))); S.imports.push({date: AUJ, n, quoi: "biens loués"}); attente = null;
    garder(); fermerTout(false, false); if (RENDUS[vueActive]) RENDUS[vueActive](); rendreMenu(vueActive);
    toast(`${n} ${pl(n, "bien ajouté", "biens ajoutés")} à ta base : la courbe est à jour`, ["Voir", () => { ongletE = "base"; montrer("estimer", true); }]);
  }

  /* =====================================================================  PAGE À MONTRER AU CLIENT (imprimer ou PDF) */
  function modaleRapport() {
    const r = calc(); if (!r.v) return;
    const comps = comparables(r, 8), dates = r.pts.filter(x => x.date).map(x => x.date).sort();
    l3Large = true;
    $("#modale-in").innerHTML = `<div class="l3-rap-barre"><h3 id="modale-titre" class="m-titre">Page pour le client</h3><div class="actions"><button class="btn plein" data-l3-imprimer>${svg("imprimer", 1.9)}Imprimer ou PDF</button><button class="btn" type="button" data-fermer-modale>Fermer</button></div></div>
      <article class="l3-rapport" id="l3-rapport">
        <header class="rap-tete"><img src="img/da/icone.svg" alt="" width="40" height="40"><div><b>IMMO BARKUS</b><span>Route de Philippeville 375, 6010 Couillet · 071/159.158 · IPI 510310</span></div><span class="rap-date">${esc(FR_D(AUJ))}</span></header>
        <h1 class="rap-h1">Estimation de la valeur locative</h1>
        <p class="rap-sous">${esc(CAP(typeE))} de ${nb(r.s)} m²${zoneE !== "tout" && !r.repli ? " · " + esc(zoneE) : ""}</p>
        <div class="rap-chiffres"><div><span>Loyer conseillé</span><b>${eur(arrondi(r.mois))}<small> /mois</small></b></div><div><span>Fourchette</span><b class="m">${eur(arrondi(r.bas))} – ${eur(arrondi(r.haut))}</b></div><div><span>Au m²</span><b class="m">${nb(r.v, 1)} €/m²/an</b></div></div>
        <figure class="rap-fig">${graphique(r, {statique: true, h: 330})}<figcaption>Chaque point est un ${esc(typeE)} loué par l'agence${dates.length ? ` entre ${esc(MOIS(dates[0]))} et ${esc(MOIS(dates[dates.length - 1]))}` : ""}. La courbe suit la tendance : plus la surface est grande, plus le loyer au m² baisse. Équation : ${esc(equation(r.m))} (x = surface en m², y = loyer en €/m²/an), R² = ${nb(r.m.r2, 2)}.</figcaption></figure>
        <h2 class="rap-h2">Les biens comparables</h2>
        <table class="rap-tab"><thead><tr><th>Commune</th><th class="n">Surface</th><th class="n">Loyer</th><th class="n">€/m²/an</th><th>Loué en</th></tr></thead><tbody>${comps.map(x => `<tr><td>${esc(x.commune)}</td><td class="n">${nb(x.surface)} m²</td><td class="n">${eur(x.loyer)}/mois</td><td class="n">${nb(ppm(x), 1)}</td><td>${esc(MOIS(x.date) || "—")}</td></tr>`).join("")}</tbody></table>
        <footer class="rap-pied">Benjamin Fanuel · IMMO BARKUS · info@immobarkus.com · Estimation indicative fondée sur les locations conclues par l'agence ; la valeur finale dépend de l'état du bien, de son accès et du marché au moment de la mise en location.</footer>
      </article>`;
    ouvrir("#modale");
  }

  /* =====================================================================  MES DONNÉES : tout reste sur ton ordinateur */
  const OUTLOOK_PAS = [
    ["Outlook sur Windows (classique)", "Fichier → Ouvrir et exporter → Importer/Exporter → « Exporter vers un fichier » → Valeurs séparées par des virgules → dossier Contacts."],
    ["Nouvel Outlook", "Contacts (icône Personnes) → Gérer les contacts → Exporter les contacts → Tous les contacts → Exporter : un fichier CSV."],
    ["Outlook sur le web", "Contacts → Gérer les contacts → Exporter les contacts : un fichier CSV. Un mail : « … » → Télécharger → .eml."]
  ];
  RENDUS.donnees = () => {
    const S = st(), nB = base(false).length, nC = E.contacts.filter(c => c.origine === "outlook").length, nD = S.dossiers.length;
    $("#vue-donnees").innerHTML = `<h1>Tes données restent sur ton ordinateur</h1>
      <p class="sous">L'outil lit tes fichiers ici, sur cet ordinateur. Rien ne part sur Internet : ni cloud, ni serveur.</p>
      <div class="l3-flux surface" aria-label="Le chemin de tes données">
        <div class="l3-f">${svg("donnees", 1.7)}<b>Ton disque</b><span>Excel, contacts et mails sortis d'Outlook, dossiers d'annonces et de photos</span></div>
        <div class="l3-fleche" aria-hidden="true">${FLECHE}</div>
        <div class="l3-f l3-moi">${svg("cadenas", 1.7)}<b>L'outil, sur cet ordinateur</b><span>il lit, range, calcule</span></div>
        <div class="l3-fleche l3-coupe" aria-hidden="true">${FLECHE}</div>
        <div class="l3-f l3-non">${svg("nuage", 1.7)}<b>Aucun cloud</b><span>rien ne part sur Internet, aucune copie ailleurs</span></div>
      </div>
      <div class="l3-imports">
        <section class="l3-imp surface" aria-labelledby="l3-t-xl"><div class="l3-imp-t"><span class="logo-s grand">${LOGO_XL}</span><div><h2 id="l3-t-xl">Tes Excel de biens loués</h2><p>Glisse un ou plusieurs fichiers, ou tout un dossier : les colonnes (surface, loyer, commune, date, client) sont reconnues, les doublons fusionnés.</p></div><span class="l3-compte"><b>${nB}</b> dans ta base</span></div>
          <label class="l3-depot" data-l3-depot="tableaux" tabindex="0"><input type="file" accept=".xlsx,.csv,.xls" multiple data-l3-fichiers="tableaux" hidden>${svg("telecharger", 1.6)}<b><span class="l3-bur">Glisse tes fichiers Excel ici</span><span class="l3-tel">Choisir mes fichiers Excel</span></b><span>.xlsx ou .csv<span class="l3-bur"> · ou clique pour les choisir</span></span></label>
          <div class="actions"><label class="btn">${svg("dossier", 1.8)}Choisir un dossier<input type="file" webkitdirectory multiple data-l3-fichiers="tableaux" hidden></label>${PRET ? "" : `<button class="btn discret" data-l3-exemple="xlsx">Essayer avec l'exemple « locations 2025.xlsx »</button>`}</div></section>
        <section class="l3-imp surface" aria-labelledby="l3-t-ol"><div class="l3-imp-t"><span class="logo-s grand">${LOGO_OL}</span><div><h2 id="l3-t-ol">Tes contacts et tes mails Outlook</h2><p>Chaque contact et chaque mail devient une fiche : nom, prénom, téléphone, mail, adresse, pourquoi il a écrit, et les biens qui lui conviennent.</p></div><span class="l3-compte"><b>${nC}</b> ${pl(nC, "fiche", "fiches")} d'Outlook</span></div>
          <label class="l3-depot" data-l3-depot="outlook" tabindex="0"><input type="file" accept=".csv,.eml,.txt" multiple data-l3-fichiers="outlook" hidden>${svg("telecharger", 1.6)}<b><span class="l3-bur">Glisse ici l'export de tes contacts (.csv) ou des mails (.eml)</span><span class="l3-tel">Choisir l'export des contacts ou des mails</span></b><span>.csv ou .eml<span class="l3-bur"> · ou clique pour les choisir</span></span></label>
          <details class="l3-comment"><summary>Comment sortir mes contacts d'Outlook (2 minutes)</summary><ol>${OUTLOOK_PAS.map(([v, t]) => `<li><b>${esc(v)}</b> : ${esc(t)}</li>`).join("")}</ol><p class="note">Chemins relevés sur l'aide Microsoft (support.microsoft.com, « Exporter des contacts depuis Outlook »). Ta version d'Outlook décide du chemin.</p></details>
          <div class="actions">${PRET ? "" : `<button class="btn discret" data-l3-exemple="outlook">Essayer avec l'exemple (8 contacts, 2 mails)</button>`}</div>
          <p class="l3-plus">${PRET ? `<span class="chantier-b">${svg("regle", 2)}En chantier</span> ` : ""}<b>Au branchement :</b> l'outil lit Outlook directement (autorisation Microsoft « lecture seule » des mails et contacts) ; les mails vont de Microsoft à ton ordinateur, sans passer par un autre serveur.</p></section>
        <section class="l3-imp surface" aria-labelledby="l3-t-ph"><div class="l3-imp-t"><span class="logo-s grand l3-ico-d">${svg("dossier", 1.6)}</span><div><h2 id="l3-t-ph">Tes annonces et tes photos</h2><p>Choisis le dossier où tu ranges tes biens (un sous-dossier par bien) : l'outil relie chaque dossier au bon bien, garde le texte de l'annonce et compte les photos.</p></div><span class="l3-compte"><b>${nD}</b> ${pl(nD, "dossier", "dossiers")}</span></div>
          <div class="actions"><label class="btn plein">${svg("dossier", 1.8)}Choisir le dossier de mes biens<input type="file" webkitdirectory multiple data-l3-fichiers="dossiers" hidden></label>${PRET ? "" : `<button class="btn discret" data-l3-exemple="dossiers">Essayer avec l'exemple</button>`}</div>
          ${nD ? `<div class="l3-dossiers">${S.dossiers.slice(-8).reverse().map(d => `<div class="l3-dos">${d.vignette ? `<img src="${esc(d.vignette)}" alt="" loading="lazy">` : `<span class="l3-ph-vide">${svg("dossier", 1.6)}</span>`}<span class="l3-q"><b>${esc(d.nom)}</b><span class="soc">${d.photos} ${pl(d.photos, "photo", "photos")}${d.texte ? " · annonce trouvée" : ""}${d.bien && B[d.bien] ? " · relié à " + esc(titreB(B[d.bien].titre)) : " · à relier"}</span></span>${d.bien && B[d.bien] ? `<button class="btn" data-bien="${esc(d.bien)}">Fiche</button>` : ""}</div>`).join("")}</div>` : ""}
          <p class="l3-plus">${PRET ? `<span class="chantier-b">${svg("regle", 2)}En chantier</span> ` : ""}Les photos restent dans ton dossier : l'outil garde l'index (noms, liens vers les biens). Relire le dossier seul chaque nuit : au branchement.</p></section>
      </div>`;
  };
  const FLECHE = `<svg viewBox="0 0 64 16" preserveAspectRatio="none"><path d="M2 8h56" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="m52 3 6 5-6 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const LOGO_XL = `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="11" y="5" width="19" height="22" rx="3" fill="#21A366"/><path d="M20 5v22M11 12h19M11 19h19" stroke="#107C41" stroke-width="1.4"/><rect x="2" y="8" width="16" height="16" rx="3" fill="#107C41"/><path d="M6.6 12.2l6.8 7.6M13.4 12.2l-6.8 7.6" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>`;
  const LOGO_OL = `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="11" y="5" width="19" height="22" rx="3" fill="#0F78D4"/><path d="M11 12.5l9.5 6.5 9.5-6.5V24a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3z" fill="#28A8EA"/><rect x="2" y="8" width="16" height="16" rx="3" fill="#0A5BA8"/><ellipse cx="10" cy="16" rx="3.6" ry="4.3" fill="none" stroke="#fff" stroke-width="2.2"/></svg>`;

  /* ---------- Outlook : contacts (CSV exporté) et mails (.eml) → fiches du carnet */
  const TEL = /(?:\+32\s?|0)(?:4\d{2}|\d{1,2})(?:[\s./-]?\d{2}){3,4}/;
  function qp(s) { return s.replace(/=\r?\n/g, "").replace(/(=[0-9A-F]{2})+/gi, m => { try { return new TextDecoder().decode(new Uint8Array(m.slice(1).split("=").map(h => parseInt(h, 16)))); } catch (e) { return m; } }); }
  function entetesMime(s) { return s.replace(/=\?([^?]+)\?([BQ])\?([^?]*)\?=/gi, (m, cs, enc, t) => { try { const b = enc.toUpperCase() === "B" ? Uint8Array.from(atob(t), c => c.charCodeAt(0)) : new TextEncoder().encode(qp(t.replace(/_/g, " "))); return new TextDecoder(cs).decode(b); } catch (e) { return t; } }); }
  function lireEml(txt) {
    const i = txt.search(/\r?\n\r?\n/), tete = txt.slice(0, i).replace(/\r?\n[ \t]+/g, " "), corps = txt.slice(i).trim();
    const h = k => { const m = tete.match(new RegExp("^" + k + ":\\s*(.*)$", "im")); return m ? entetesMime(m[1].trim()) : ""; };
    const de = h("From"), m = de.match(/^"?([^"<]*)"?\s*<([^>]+)>/) || [null, "", de];
    let texte = corps; const bnd = (tete.match(/boundary="?([^";]+)"?/i) || [])[1];
    if (bnd) { const part = corps.split("--" + bnd).find(p => /content-type:\s*text\/plain/i.test(p)) || corps.split("--" + bnd)[1] || ""; const j = part.search(/\r?\n\r?\n/); const ent = part.slice(0, j); texte = part.slice(j).trim();
      if (/base64/i.test(ent)) try { texte = new TextDecoder().decode(Uint8Array.from(atob(texte.replace(/\s/g, "")), c => c.charCodeAt(0))); } catch (e) {} else if (/quoted-printable/i.test(ent)) texte = qp(texte); }
    else if (/quoted-printable/i.test(tete)) texte = qp(texte);
    else if (/content-transfer-encoding:\s*base64/i.test(tete)) try { texte = new TextDecoder().decode(Uint8Array.from(atob(texte.replace(/\s/g, "")), c => c.charCodeAt(0))); } catch (e) {}
    texte = texte.replace(/<[^>]+>/g, " ").replace(/\n>.*$/gs, "").replace(/[ \t]+/g, " ").trim();
    const d = new Date(h("Date")), sign = texte.match(/\n(?:cordialement|bien à vous|bàv|merci)[,.]?\s*\n+([^\n]{3,40})/i);
    return {nom: (m[1] || "").trim() || (sign ? sign[1].trim() : ""), email: (m[2] || "").trim().toLowerCase(), sujet: h("Subject"), date: isNaN(d) ? AUJ : d.toISOString().slice(0, 10), texte, tel: (texte.match(TEL) || [""])[0]};
  }
  function lireContactsCsv(lignes) {
    const ent = lignes[0].map(x => norm(x)), col = (...ks) => { for (const k of ks) { const i = ent.findIndex(h => h === k); if (i >= 0) return i; } for (const k of ks) { const i = ent.findIndex(h => h.includes(k)); if (i >= 0) return i; } return -1; };
    const c = {pre: col("first name", "prenom", "given name"), nom: col("last name", "nom", "surname", "family name"), plein: col("display name", "name", "nom complet"),
      mail: col("e-mail address", "e-mail 1 - value", "email address", "adresse de messagerie", "courrier electronique", "e-mail"), mob: col("mobile phone", "telephone mobile", "portable", "mobile"),
      tel: col("business phone", "telephone (bureau)", "telephone bureau", "home phone", "telephone"), soc: col("company", "societe", "entreprise"),
      rue: col("business street", "home street", "rue (bureau)", "rue", "adresse"), cp: col("business postal code", "home postal code", "code postal"), ville: col("business city", "home city", "ville"), notes: col("notes", "remarques")};
    return lignes.slice(1).map(l => { const v = i => i >= 0 ? String(l[i] || "").trim() : "";
      const nom = [v(c.pre), v(c.nom)].filter(Boolean).join(" ") || v(c.plein);
      return {nom, prenom: v(c.pre), nom_famille: v(c.nom), email: v(c.mail).toLowerCase(), tel: v(c.mob) || v(c.tel), societe: v(c.soc), adresse: [v(c.rue), [v(c.cp), v(c.ville)].filter(Boolean).join(" ")].filter(Boolean).join(", "), notes: v(c.notes)}; })
      .filter(x => x.nom || x.email);
  }
  function versFiches(contacts, mails) {
    const parCle = new Map(), cleC = x => x.email || norm(x.nom);
    contacts.forEach(x => parCle.set(cleC(x), Object.assign({mails: []}, x)));
    mails.forEach(m => { const k = m.email || norm(m.nom); const x = parCle.get(k) || [...parCle.values()].find(y => m.nom && norm(y.nom) === norm(m.nom));
      if (x) { x.mails.push(m); if (!x.tel && m.tel) x.tel = m.tel; } else parCle.set(k, {nom: m.nom || m.email.split("@")[0], email: m.email, tel: m.tel, societe: "", adresse: "", notes: "", mails: [m]}); });
    const deja = c => E.contacts.find(y => (c.email && y.email && norm(y.email) === norm(c.email)) || (c.tel && y.tel && y.tel.replace(/\D/g, "") === c.tel.replace(/\D/g, "")) || norm(y.nom) === norm(c.nom));
    const nouv = [], maj = [];
    [...parCle.values()].forEach(x => { const d = deja(x); (d ? maj : nouv).push(Object.assign(x, {existant: d ? d.id : ""})); });
    return {nouv, maj};
  }
  let attenteOL = null;
  async function importerOutlook(files) {
    const csv = [], mails = [];
    for (const f of [...files]) {
      try { if (/\.eml$/i.test(f.name)) mails.push(lireEml(await f.text())); else if (/\.(csv|txt)$/i.test(f.name)) { const b = await f.arrayBuffer(); let t = new TextDecoder().decode(b); if (t.includes("�")) t = new TextDecoder("windows-1252").decode(b); csv.push(...lireContactsCsv(lireCsv(t))); } } catch (e) {}
    }
    if (!csv.length && !mails.length) { toast("Rien de lisible : choisis l'export CSV des contacts ou des mails .eml"); return; }
    previsuOutlook(versFiches(csv, mails), csv.length, mails.length);
  }
  const pourquoi = x => { const m = x.mails[x.mails.length - 1]; return m ? (m.sujet ? m.sujet + " : " : "") + m.texte.replace(/\s+/g, " ").slice(0, 220) : x.notes ? x.notes + (communeDe(x.notes) || !x.adresse ? "" : " à " + (communeDe(x.adresse) || "")) : ""; };
  function previsuOutlook(r, nCsv, nMail) {
    attenteOL = r; l3Large = true;
    const carte = x => { const p = pourquoi(x), sug = p ? suggerer(lireDemande(p)).slice(0, 2) : [];
      return `<div class="l3-ol"><span class="l3-av" aria-hidden="true">${esc((x.nom || "?").split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase())}</span><div class="l3-q"><span class="l3-ol-n"><b>${esc(x.nom || x.email)}</b>${x.societe ? ` <span class="soc">· ${esc(x.societe)}</span>` : ""}</span>
        <span class="soc">${esc([x.tel, x.email, x.adresse].filter(Boolean).join(" · ") || "—")}</span>${p ? `<span class="l3-pq">« ${esc(p.slice(0, 140))}${p.length > 140 ? "…" : ""} »</span>` : ""}
        ${sug.length ? `<span class="l3-sug">${sug.map(s => `<span class="tag vert">${esc(titreB(B[s.bien]?.titre || ""))}${B[s.bien] ? " · " + esc(B[s.bien].commune) : ""}</span>`).join("")}</span>` : ""}</div>${x.existant ? `<span class="tag gris">déjà dans ton carnet</span>` : `<span class="tag">nouvelle fiche</span>`}</div>`; };
    $("#modale-in").innerHTML = `<h3 id="modale-titre" class="m-titre">${r.nouv.length} ${pl(r.nouv.length, "nouvelle fiche", "nouvelles fiches")}${r.maj.length ? ` · ${r.maj.length} déjà ${pl(r.maj.length, "connue", "connues")}` : ""}</h3>
      <p class="note" style="margin-top:4px">Lu sur cet ordinateur : ${nCsv} ${pl(nCsv, "contact", "contacts")}, ${nMail} ${pl(nMail, "mail", "mails")}. Rien n'a été envoyé. Les fiches déjà connues gardent leurs infos ; le mail s'ajoute à leur historique.</p>
      <div class="l3-ol-l">${r.nouv.concat(r.maj).map(carte).join("")}</div>
      <div class="actions" style="margin-top:14px">${r.nouv.length || r.maj.length ? `<button class="btn plein" data-l3-ol-ok>Ranger dans mon carnet</button>` : ""}<button class="btn" type="button" data-fermer-modale>Annuler</button></div>`;
    ouvrir("#modale");
    window.BARKUS_L3.apercuOutlook = {nouvelles: r.nouv.length, connues: r.maj.length};
  }
  function validerOutlook() {
    const r = attenteOL; if (!r) return; attenteOL = null; let n = 0;
    r.nouv.forEach(x => { const p = pourquoi(x), last = x.mails[x.mails.length - 1];
      const h = x.mails.map(m => ({date: m.date, heure: "", source: "mail", titre: m.sujet || "Mail", texte: m.texte.slice(0, 600)}));
      const brut = {id: uid("c-ol-"), nom: x.nom || x.email, societe: x.societe, tel: x.tel, email: x.email, adresse: x.adresse, cherche_texte: p || "", origine: "outlook", pro: !!x.societe, historique: h,
        premier_contact: (x.mails[0] && x.mails[0].date) || AUJ, dernier_contact: (last && last.date) || AUJ, nouveau: true};
      memo.ajouts = (Array.isArray(memo.ajouts) ? memo.ajouts : []).concat([brut]);
      const c = vierge(Object.assign({}, brut, {suggestions: suggerer(lireDemande(brut.cherche_texte))})); E.contacts.unshift(c); C[c.id] = c; if (c.suggestions.length) relier(c); n++; });
    r.maj.forEach(x => { const c = C[x.existant]; if (!c) return; x.mails.forEach(m => { const h = {date: m.date, heure: "", source: "mail", titre: m.sujet || "Mail", texte: m.texte.slice(0, 600)};
      memo.notes = (Array.isArray(memo.notes) ? memo.notes : []).concat([{cid: c.id, h, tel: x.tel, email: x.email}]); c.historique = c.historique.concat([h]); c.dernier_contact = m.date; });
      if (x.tel && !c.tel) c.tel = x.tel; if (x.email && !c.email) c.email = x.email; });
    st().imports.push({date: AUJ, n, quoi: "outlook"}); garder(); fermerTout(false, false); if (RENDUS[vueActive]) RENDUS[vueActive](); rendreMenu(vueActive);
    toast(`${n} ${pl(n, "fiche rangée", "fiches rangées")} dans ton carnet`, ["Voir le carnet", () => montrer("carnet", true)]);
  }

  /* ---------- dossiers d'annonces et de photos (un sous-dossier par bien) */
  function relierDossier(nom) {
    const n = norm(nom), m = n.match(/(\d{2,5})\s*m/), s = m ? Number(m[1]) : null, com = communeDe(nom), t = typeDe(nom);
    const cands = E.biens.filter(b => (!com || norm(b.commune) === norm(com)) && (!t || b.type === t) && (!s || (b.surface && Math.abs(b.surface - s) / s < 0.12)));
    return com || s ? (cands.length === 1 ? cands[0].id : cands.find(b => s && b.surface === s)?.id || "") : "";
  }
  async function importerDossiers(files, vign = {}) {
    const parDos = new Map();
    for (const f of [...files]) { const ch = (f.webkitRelativePath || f.name).split("/"); const nom = ch.length > 2 ? ch[1] : ch.length === 2 ? ch[0] : "Sans dossier";
      if (!parDos.has(nom)) parDos.set(nom, {nom, photos: 0, texte: "", vignette: "", fichiers: 0}); const d = parDos.get(nom); d.fichiers++;
      if (/\.(jpe?g|png|webp|heic)$/i.test(f.name)) { d.photos++; if (!d.vignette && f.size < 6e6 && !/heic/i.test(f.name)) d.vignette = await vignette(f); }
      else if (/\.txt$/i.test(f.name) && !d.texte) d.texte = (await f.text()).slice(0, 4000); }
    const l = [...parDos.values()].filter(d => d.photos || d.texte);
    if (!l.length) { toast("Aucune photo ni annonce (.txt) dans ce dossier"); return; }
    const S = st(); l.forEach(d => { d.vignette = d.vignette || vign[d.nom] || ""; d.bien = relierDossier(d.nom); d.date = AUJ; S.dossiers = S.dossiers.filter(x => x.nom !== d.nom).concat([d]); });
    garder(); RENDUS.donnees && vueActive === "donnees" && RENDUS.donnees();
    const lies = l.filter(d => d.bien).length;
    toast(`${l.length} ${pl(l.length, "dossier rangé", "dossiers rangés")} · ${lies} ${pl(lies, "relié", "reliés")} à un de tes biens`);
    window.BARKUS_L3.dossiers = {n: l.length, lies};
  }
  function vignette(f) {   // petite image gardée dans l'index (la photo d'origine reste dans son dossier)
    return new Promise(res => { const u = typeof f === "string" ? f : URL.createObjectURL(f), im = new Image();
      im.onload = () => { try { const c = document.createElement("canvas"), k = 160 / Math.max(im.width, im.height); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", 0.7)); } catch (e) { res(""); } if (typeof f !== "string") URL.revokeObjectURL(u); };
      im.onerror = () => res(""); im.src = u; });
  }

  /* ---------- exemples de la démo : de vrais fichiers fabriqués ici, puis lus par le même lecteur que ses fichiers */
  async function exemple(quoi) {
    if (quoi === "xlsx") {
      const lignes = [["Gosselies", "Entrepôt", 260, 1250, "2025-11-03", "Transports Mahieu"], ["Jumet", "Entrepôt", 430, 1720, "2026-02-16", "Peintures Hainaut"], ["Couillet", "Entrepôt + bureaux", 800, 2580, "2026-05-11", "Cuisines Detry"],
        ["Charleroi", "Surface commerciale", 85, 1080, "2026-03-09", "Boulangerie Vanbever"], ["Gilly", "Bureaux", 140, 1420, "2026-06-22", "Comptables Associés"],
        ["Jumet", "Entrepôt", 200, 1040, "2025-03-10", "Boulangerie Delcroix"], ["Ransart", "Entrepôt", 400, 1610, "2025-07-01", "Toitures Wauthier"], ["Fleurus", "Atelier", "", 900, "2026-01-12", "(surface à retrouver)"]]
        .map(([c, t, s, l, d, cl]) => [{date: d}, t, c, s === "" ? "" : s, l, cl]);
      const blob = xlsx("Locations 2025", ["Date", "Nature du bien", "Localité", "Superficie m²", "Loyer mensuel €", "Locataire"], lignes, [12, 22, 14, 14, 16, 26]);
      return importerTableaux([new File([blob], "locations 2025.xlsx")]);
    }
    if (quoi === "outlook") {
      const csv = `First Name,Last Name,Company,E-mail Address,Mobile Phone,Business Phone,Business Street,Business City,Business Postal Code,Notes
Nathalie,Gérard,Gérard Fleurs,n.gerard@exemple.be,0400 00 07 11,,Rue de la Montagne 14,Charleroi,6000,cherche une cellule commerciale de 60 m² à Charleroi
Youssef,Amrani,Amrani Logistique,y.amrani@exemple.be,0400 00 07 12,071 00 07 12,,Gosselies,6041,entrepôt 400 m² avec quai
Céline,Masset,,celine.masset@exemple.be,0400 00 07 13,,Rue du Pont 3,Couillet,6010,
Bruno,Lecocq,Lecocq Toitures,b.lecocq@exemple.be,0400 00 07 14,,,Jumet,6040,atelier 250 m² à Jumet ou Gosselies
Sandrine,Pirotte,,s.pirotte@exemple.be,0400 00 07 15,,,Marcinelle,6001,
Hakim,Bensaïd,HB Auto,hakim@exemple.be,0400 00 07 16,,Chaussée de Bruxelles 210,Jumet,6040,garage 300 m² en location
Julien,Masson,Masson Matériaux,julien.masson@exemple.be,0400 00 02 31,,,Charleroi,6000,
Laura,Dethier,,laura.dethier@exemple.be,,,,Fleurus,6220,`;
      const eml1 = `From: "Patrick Willems" <p.willems@exemple.be>\r\nTo: info@immobarkus.com\r\nSubject: Recherche bureaux Gosselies\r\nDate: Tue, 14 Oct 2025 09:12:00 +0200\r\nContent-Type: text/plain; charset=utf-8\r\n\r\nBonjour Monsieur Fanuel,\r\n\r\nPour notre bureau d'architectes, nous cherchons des bureaux de 120 m² à Gosselies ou Charleroi, à louer début 2026.\r\nVous pouvez me joindre au 0400 00 07 21.\r\n\r\nCordialement,\r\nPatrick Willems\r\n`;
      const eml2 = `From: Nathalie =?utf-8?Q?G=C3=A9rard?= <n.gerard@exemple.be>\r\nTo: info@immobarkus.com\r\nSubject: =?utf-8?Q?Cellule_commerciale_=C3=A0_Charleroi?=\r\nDate: Mon, 03 Nov 2025 18:40:00 +0100\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Transfer-Encoding: quoted-printable\r\n\r\nBonjour,=0D=0AVotre commerce rue de la Montagne est-il encore libre ? Je cherche 60 =C3=A0 90 m=C2=B2 pour un fleuriste.=0D=0AMerci,=0D=0ANathalie\r\n`;
      return importerOutlook([new File([csv], "contacts.csv"), new File([eml1], "Recherche bureaux Gosselies.eml"), new File([eml2], "Cellule commerciale.eml")]);
    }
    if (quoi === "dossiers") {
      const pris = E.biens.filter(b => b.operation === "louer" && b.surface && b.photo_local).slice(0, 4), files = [], vign = {};
      // la page ouverte en double-clic ne peut pas relire ses propres photos en fichier : l'exemple reprend l'image affichée
      for (const b of pris) { const nom = `${CAP(b.type)} ${b.commune} ${b.surface} m2`; vign[nom] = b.photo_local;
        const f = (n, c, t) => Object.defineProperty(new File([c], n, {type: t}), "webkitRelativePath", {value: `Mes biens/${nom}/${n}`});
        files.push(f("photo-1.jpg", "", "image/jpeg"), f("photo-2.jpg", "", "image/jpeg"), f("annonce.txt", titreB(b.titre) + "\n" + (b.prix_texte || ""), "text/plain")); }
      return importerDossiers(files, vign);
    }
  }

  /* =====================================================================  REMETTRE EN LIGNE */
  function texteAnnonce(b) {
    return `À louer à ${b.commune} : ${titreB(b.titre).replace(/^./, c => c.toLowerCase())}.\n${b.rue ? "Adresse : " + b.rue + ", " + (b.code_postal || "") + " " + b.commune + ".\n" : ""}Loyer : ${eur(b.prix)}/mois${b.precompte ? " + précompte" : ""}.\nRenseignements et visites : IMMO BARKUS, 071/159.158.`;
  }
  const majTexte = (t, loyer, dispo) => t.replace(/Loyer\s*:\s*[\d\s.  ]+€\/mois/i, `Loyer : ${eur(loyer)}/mois`).replace(/Disponible[^.\n]*\.?/i, dispo ? `Disponible à partir du ${FR_D(dispo)}.` : "Disponible de suite.") + (/Disponible/i.test(t) || !dispo ? "" : `\nDisponible à partir du ${FR_D(dispo)}.`);
  function modaleRemettre(id) {
    const x = base(false).find(y => y.id === id); if (!x || !x.annonce) return;
    const S = st(), deja = S.remis[id], m = ajuster(base(inclureLigne()).filter(y => y.type === x.type)), conseil = m ? arrondi(Math.max(1, m.f(x.surface)) * x.surface / 12) : null;
    const loyer0 = deja ? deja.loyer : x.loyer, dispo0 = deja ? deja.dispo : (x.fin && x.fin > AUJ ? (() => { const d = d12(x.fin); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); })() : "");
    l3Large = true;
    $("#modale-in").innerHTML = `<h3 id="modale-titre" class="m-titre">Remettre en ligne · ${esc(x.annonce.titre)}</h3>
      <p class="note" style="margin-top:4px">L'annonce et les photos gardées quand tu l'as loué${x.date ? " le " + esc(FR_D(x.date)) : ""}. Change ce qui a bougé : le texte se met à jour.</p>
      <div class="l3-rem">
        <div class="l3-rem-ph">${x.annonce.photos.length ? x.annonce.photos.map((p, i) => `<figure><img src="${esc(p)}" alt="Photo ${i + 1} de l'annonce d'origine"><a class="btn" href="${esc(p)}" download="${esc(x.commune + "-" + x.surface + "m2-photo-" + (i + 1) + ".jpg")}">${svg("telecharger", 1.9)}Enregistrer la photo</a></figure>`).join("") : `<span class="l3-ph-vide">${svg("dossier", 1.6)}</span>`}</div>
        <form class="form l3-rem-f" id="form-rem" novalidate>
          <div class="f-duo"><label>Loyer (€/mois)<input name="loyer" inputmode="decimal" value="${esc(loyer0)}" autocomplete="off"></label><label><span>Disponible le <span class="opt">vide = de suite</span></span><input name="dispo" type="date" value="${esc(dispo0)}"></label></div>
          ${conseil ? `<p class="l3-conseil">${svg("estimer", 1.8)}<span>La courbe de tes ${esc(TYPE_L[x.type].toLowerCase())} dit <b>${eur(conseil)}/mois</b> pour ${nb(x.surface)} m²${Math.abs(conseil - x.loyer) / x.loyer < 0.03 ? ` : le loyer de ${esc(MOIS(x.date))} tient toujours.` : ` (loué ${eur(x.loyer)} en ${esc(MOIS(x.date))}).`}</span><button class="btn discret" type="button" data-l3-conseil="${conseil}">Prendre ce loyer</button></p>` : ""}
          <label>Annonce, prête à coller<textarea name="texte" class="ann-txt l3-rem-t">${esc(majTexte(x.annonce.texte, loyer0, dispo0))}</textarea></label>
          <div class="err" id="err-rem" role="alert"></div>
          <div class="actions"><button class="btn plein" type="button" data-l3-copier-ann>${svg("copie", 1.9)}Copier l'annonce</button><button class="btn" type="button" data-l3-remis="${esc(id)}">${deja ? "Mettre à jour" : "Marquer remis en ligne"}</button>
            <button class="btn" type="button" disabled aria-disabled="true" title="Immoweb ne publie que depuis un logiciel qui a reçu ses accès">Publier sur Immoweb · en chantier</button></div>
          <p class="note">${deja ? `Remis en ligne le ${esc(FR_D(deja.date))}. ` : ""}Aujourd'hui : copie l'annonce et enregistre les photos, puis colle-les dans ton espace Immoweb. Publication directe : Immoweb ne la permet qu'aux logiciels qui ont reçu ses accès (demande à faire auprès d'Immoweb).</p>
        </form></div>`;
    ouvrir("#modale");
    const f = $("#form-rem"), maj = () => { const l = num(f.loyer.value); if (l > 0) f.texte.value = majTexte(f.texte.value, l, f.dispo.value); };
    f.loyer.addEventListener("change", maj); f.dispo.addEventListener("change", maj); f.addEventListener("input", () => { $("#err-rem").textContent = ""; });
  }
  function marquerRemis(id) {
    const f = $("#form-rem"); if (!f) return; const l = num(f.loyer.value);
    if (!(l >= 10)) { $("#err-rem").textContent = "Écris le loyer mensuel en euros (ex. 1500)."; f.loyer.focus(); return; }
    st().remis[id] = {date: AUJ, loyer: Math.round(l), dispo: f.dispo.value, texte: f.texte.value}; garder(); fermerTout(false, false); if (RENDUS[vueActive]) RENDUS[vueActive]();
    toast("Noté : remis en ligne aujourd'hui");
  }
  // depuis la fiche d'un de ses biens : « Il est loué » (le bien entre dans la base, l'annonce est gardée)
  const ficheBienOrigine = ficheBien;
  ficheBien = function (id) {
    const h = ficheBienOrigine(id), b = B[id]; if (!b || b.operation !== "louer") return h;
    const lo = st().loues[id];
    const bloc = `<div class="l3-fb">${lo ? `<span class="tag vert">loué le ${esc(FR_D(lo.date))}${lo.client ? " · " + esc(lo.client) : ""}</span><button class="btn" data-l3-remettre="loue-${esc(id)}">${svg("remettre", 1.9)}Remettre en ligne</button>`
      : `<button class="btn" data-l3-loue="${esc(id)}">${svg("coche", 2)}Il est loué : garder l'annonce</button>`}</div>`;
    return h.replace('<div class="actions fb-actions">', bloc + '<div class="actions fb-actions">');
  };
  function modaleLoue(id) {
    const b = B[id]; if (!b) return;
    $("#modale-in").innerHTML = `<h3 id="modale-titre" class="m-titre">${esc(titreB(b.titre))} est loué</h3>
      <p class="note" style="margin-top:4px">Il entre dans ta base d'estimation, et l'annonce et la photo sont gardées pour le jour où il redevient libre.</p>
      <form class="form" id="form-loue" novalidate>
        <div class="f-duo"><label>Loyer signé (€/mois)<input name="loyer" inputmode="decimal" value="${esc(b.prix || "")}" autocomplete="off"></label><label>Loué le<input name="date" type="date" value="${esc(AUJ)}"></label></div>
        <div class="f-duo"><label><span>Client <span class="opt">facultatif</span></span><input name="client" autocomplete="off" maxlength="80" placeholder="ex. Toitures Wauthier"></label><label><span>Fin du bail <span class="opt">facultatif</span></span><input name="fin" type="date"></label></div>
        <div class="err" id="err-loue" role="alert"></div>
        <div class="actions"><button class="btn plein" type="submit">Enregistrer</button><button class="btn" type="button" data-fermer-modale>Annuler</button></div></form>`;
    ouvrir("#modale"); const f = $("#form-loue"); f.loyer.focus();
    f.addEventListener("submit", ev => { ev.preventDefault(); const l = num(f.loyer.value);
      if (!(l >= 10)) { $("#err-loue").textContent = "Écris le loyer signé en euros (ex. 1500)."; f.loyer.focus(); return; }
      if (!DATE_OK(f.date.value)) { $("#err-loue").textContent = "Choisis la date."; f.date.focus(); return; }
      const cl = f.client.value.trim(), c = cl && E.contacts.find(y => norm(y.societe || "") === norm(cl) || norm(y.nom) === norm(cl));
      st().loues[id] = {loyer: Math.round(l), date: f.date.value, client: cl, contact: c ? c.id : "", fin: f.fin.value, texte: texteAnnonce(b)}; garder();
      fermerTout(false, false); toast("Gardé : il compte dans tes estimations", ["Voir la courbe", () => { typeE = b.type; ongletE = "estimer"; montrer("estimer", true); }]); });
  }
  const joursDepuis = d => Math.round((d12(AUJ) - d12(d)) / 864e5);
  const DATE_OK = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(d12(s));

  /* =====================================================================  SIGNATURE ITSME (un bail) */
  // fournisseur conseillé (sources : demo/refonte/lot3/sources-itsme.md, relevé le 26/11/2026) : signature qualifiée via itsme, API incluse
  const SIGN = {fournisseur: "Dioss Sign", prix: "69 €/mois, API incluse"};
  function modaleBail(id) {
    const x = base(false).find(y => y.id === id); if (!x || !x.bail) return;
    const s = st().sign[id], c = x.contact && C[x.contact];
    $("#modale-in").innerHTML = `<h3 id="modale-titre" class="m-titre">${esc(x.bail.fichier.replace(/\.pdf$/, ""))}</h3>
      <dl class="l3-faits l3-faits-m"><div><dt>Preneur</dt><dd>${clientH(x) || "—"}</dd></div><div><dt>Loyer</dt><dd>${eur(x.loyer)}/mois</dd></div><div><dt>Début</dt><dd>${esc(FR_D(x.date) || "—")}</dd></div></dl>
      <p class="note">${esc([x.bail.regime, x.bail.duree].filter(Boolean).join(" · "))}${x.bailRef ? " · aussi dans « Baux et échéances »" : ""}</p>
      <div class="l3-sign">${signeBloc(id, s)}</div>
      <div class="actions" style="margin-top:14px">${x.bailRef ? `<button class="btn" data-aller="baux">Voir ses échéances</button>` : ""}<button class="btn" type="button" data-fermer-modale>Fermer</button></div>`;
    ouvrir("#modale");
    if (c && !$("#modale-in .l3-sign .nom-lien")) {}
  }
  const ITSME = `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="2" y="2" width="28" height="28" rx="8" fill="#FF4612"/><circle cx="11" cy="12" r="2.2" fill="#fff"/><circle cx="21" cy="12" r="2.2" fill="#fff"/><path d="M9.5 18.5c3.4 3.6 9.6 3.6 13 0" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>`;
  function signeBloc(id, s) {
    const x0 = base(false).find(y => y.id === id), neuf = !x0 || !x0.date || joursDepuis(x0.date) <= 60;
    const quoi = neuf ? "ce bail" : "l'avenant ou le renouvellement", Quoi = neuf ? "Signer ce bail avec itsme" : "Signer un avenant ou le renouvellement avec itsme";
    if (PRET) return `<div class="l3-sign-t"><span class="logo-s grand">${ITSME}</span><div><b>${Quoi}</b><span class="soc">Signature électronique qualifiée : même valeur qu'une signature à la main.</span></div></div>
      <p class="l3-plus"><span class="chantier-b">${svg("regle", 2)}En chantier</span> Avec ${esc(SIGN.fournisseur)}${SIGN.prix ? ` (${esc(SIGN.prix)})` : ""}. Le PDF passe par ce service le temps de la signature ; le bail signé revient ici et dans la fiche.</p>
      <button class="btn" disabled aria-disabled="true">Envoyer à signer avec itsme · en chantier</button>`;
    if (!s) return `<div class="l3-sign-t"><span class="logo-s grand">${ITSME}</span><div><b>${Quoi}</b><span class="soc">${neuf ? "" : "Bail signé le " + esc(FR_D(x0.date)) + ". "}Le preneur et le propriétaire signent sur leur téléphone. Signature qualifiée : même valeur qu'à la main.</span></div></div>
      <button class="btn plein" data-l3-signer="${esc(id)}">Envoyer à signer avec itsme</button>`;
    const etapes = [["envoyé", "Envoyé au preneur et au propriétaire"], ["preneur", "Le preneur a signé avec itsme"], ["signé", `Le propriétaire a signé : ${neuf ? "bail" : "avenant"} signé`]], k = ["envoyé", "preneur", "signé"].indexOf(s.etat);
    return `<div class="l3-sign-t"><span class="logo-s grand">${ITSME}</span><div><b>${s.etat === "signé" ? (neuf ? "Bail signé avec itsme" : "Avenant signé avec itsme") : "En attente des signatures"}</b><span class="soc">envoyé le ${esc(FR_D(s.date))}</span></div></div>
      <ol class="l3-etapes">${etapes.map(([e, t], i) => `<li class="${i <= k ? "fait" : ""}">${i <= k ? svg("coche", 2.2) : "<i></i>"}<span>${esc(t)}</span></li>`).join("")}</ol>
      ${s.etat === "signé" ? `<p class="note">Le document signé et sa preuve de signature sont rangés dans ${s.contact && C[s.contact] ? "la fiche de " + nomLien(C[s.contact]) : "ta base"}. ${esc(SIGN.fournisseur ? "Service : " + SIGN.fournisseur + "." : "")}</p>` : ""}`;
  }
  function envoyerSigner(id) {
    const x = base(false).find(y => y.id === id); if (!x) return;
    const S = st(); S.sign[id] = {etat: "envoyé", date: AUJ, contact: x.contact || ""}; garder(); maj();
    function maj() { const el = $("#modale-in .l3-sign"); if (el) el.innerHTML = signeBloc(id, st().sign[id]); }
    toast("Envoyé à signer : le preneur reçoit un SMS et un mail itsme");
    // démo : les deux signatures arrivent quelques secondes plus tard
    setTimeout(() => { if (st().sign[id]?.etat !== "envoyé") return; st().sign[id].etat = "preneur"; garder(); maj(); toast(`${x.client || "Le preneur"} a signé avec itsme`); }, 2600);
    setTimeout(() => { const z = st().sign[id]; if (!z || z.etat !== "preneur") return; z.etat = "signé"; garder(); maj();
      const c = x.contact && C[x.contact];
      if (c) { const h = {date: AUJ, heure: new Date().toTimeString().slice(0, 5), source: "agenda", titre: (joursDepuis(x.date || AUJ) <= 60 ? "Bail" : "Avenant au bail") + " signé avec itsme", texte: x.bail.fichier + " · signé par le preneur et le propriétaire"};
        memo.notes = (Array.isArray(memo.notes) ? memo.notes : []).concat([{cid: c.id, h}]); c.historique = c.historique.concat([h]); garder(); }
      toast("Signé avec itsme : rangé dans la fiche", c ? ["Ouvrir la fiche", () => ouvrirFiche(c.id)] : null); }, 5200);
  }

  /* =====================================================================  menu, écrans, gestes */
  const main = $("#main");
  ["estimer", "donnees"].forEach(v => { if (!$("#vue-" + v)) { const s = document.createElement("section"); s.className = "vue"; s.id = "vue-" + v; main.insertBefore(s, $("#vue-apropos") || null); } });
  const iRadar = MENU.findIndex(m => !estTitre(m) && m[0] === "radar");
  MENU.splice(iRadar + 1, 0, ["estimer", "Estimer", null, false, "v"]);
  const iConn = MENU.findIndex(m => !estTitre(m) && m[0] === "connecteurs");
  MENU.splice(iConn, 0, ["donnees", "Mes données", null, false, "k"]);
  NOM_VUE.estimer = "Estimer un loyer"; NOM_VUE.donnees = "Mes données";
  SECONDAIRES.splice(SECONDAIRES.indexOf("connecteurs"), 0, "donnees");
  const menuOrigine = rendreMenu;
  rendreMenu = function (v) {
    menuOrigine(v);
    const r = $("#sections button[data-vue='radar']"); if (!r || $("#sections button[data-vue='estimer']")) return;
    r.insertAdjacentHTML("afterend", `<button data-vue="estimer" title="Estimer un loyer · touches G puis V"${v === "estimer" ? ' aria-current="page"' : ""}>${svg("estimer")}Estimer<span class="nb nouveau-l3">nouveau</span></button>`);
  };
  // « Bientôt » : le lot 3 passe dans « Arrivé », la signature itsme dit son fournisseur et son prix vérifiés
  const bientotOrigine = RENDUS.bientot;
  RENDUS.bientot = () => { bientotOrigine();
    const l = document.querySelector("#vue-bientot .surface");
    if (l && !l.querySelector('[data-aller="estimer"]')) l.insertAdjacentHTML("afterbegin", [["estimer", "Estimer un loyer", "Tes biens loués, la courbe et son équation, la page pour le client, l'Excel en un clic."], ["donnees", "Mes données, sur ton ordinateur", "Tes Excel, tes contacts et mails Outlook, tes dossiers de photos : rien dans le cloud."]]
      .map(([v, t, x]) => `<button class="rang rang-large" data-aller="${v}"><span class="avatar ico-rang vert" aria-hidden="true">${svg(v, 1.9)}</span><span class="t"><b>${esc(t)}</b><span class="s">${esc(x)}</span></span></button>`).join(""));
    document.querySelectorAll("#vue-bientot .aussi").forEach(d => { if (!/itsme/.test(d.textContent)) return; const sp = d.querySelector("span");
      if (sp) sp.textContent = (PRET ? "" : "Montré sur un bail de la démo. ") + "Avec Dioss Sign, 69 €/mois (API incluse), ou Banqup Sign, 5 €/mois + 2,50 € la signature."; }); };
  const ouvrirOrigine = ouvrir;
  ouvrir = function (...s) { const m = $("#modale-in"); if (m && s.includes("#modale")) m.toggleAttribute("data-l3", l3Large); l3Large = false; return ouvrirOrigine.apply(this, s); };

  document.addEventListener("click", ev => {
    const t = ev.target.closest("button,[role=button],label[data-l3-depot]"); if (!t) return;
    if (t.dataset.fiche || t.dataset.bien || t.closest("#sections")) return;
    const d = t.dataset;
    if (d.l3Onglet) { ongletE = d.l3Onglet; RENDUS.estimer(); $(`[data-l3-onglet="${ongletE}"]`)?.focus(); }
    else if (d.l3Type) { typeE = d.l3Type; RENDUS.estimer(); $(`[data-l3-type="${CSS.escape(typeE)}"]`)?.focus(); }
    else if (d.l3Periode) { periodeB = d.l3Periode; RENDUS.estimer(); $(`[data-l3-periode="${periodeB}"]`)?.focus(); }
    else if (d.l3Typeb) { typeB = d.l3Typeb; RENDUS.estimer(); $(`[data-l3-typeb="${CSS.escape(typeB)}"]`)?.focus(); }
    else if ("l3Ajout" in d) modaleAjout();
    else if (d.l3Modif) modaleAjout(d.l3Modif);
    else if (d.l3Suppr) retirer(d.l3Suppr);
    else if (d.comp && !t.matches("[data-l3-x]")) { if (ev.detail > 1) return; modaleComp(d.comp); }
    else if (d.l3Xlsx) exporter(d.l3Xlsx, false);
    else if ("l3Csv" in d) exporter("base", true);
    else if ("l3Rapport" in d) modaleRapport();
    else if ("l3Imprimer" in d) { document.body.classList.add("l3-impr"); window.print(); setTimeout(() => document.body.classList.remove("l3-impr"), 500); }
    else if ("l3ImportOk" in d) validerImport();
    else if ("l3OlOk" in d) validerOutlook();
    else if (d.l3Exemple) exemple(d.l3Exemple);
    else if (d.l3Remettre) modaleRemettre(d.l3Remettre);
    else if (d.l3Remis) marquerRemis(d.l3Remis);
    else if (d.l3Conseil) { const f = $("#form-rem"); if (f) { f.loyer.value = d.l3Conseil; f.texte.value = majTexte(f.texte.value, Number(d.l3Conseil), f.dispo.value); toast("Loyer de la courbe repris dans l'annonce"); } }
    else if ("l3CopierAnn" in d) { const f = $("#form-rem"); if (f) copier(f.texte.value, "Annonce copiée : colle-la dans Immoweb"); }
    else if (d.l3Loue) modaleLoue(d.l3Loue);
    else if (d.l3Bail) modaleBail(d.l3Bail);
    else if (d.l3Signer) envoyerSigner(d.l3Signer);
  });
  document.addEventListener("keydown", ev => { if ((ev.key === "Enter" || ev.key === " ") && ev.target.matches("[data-comp][role=button],label[data-l3-depot]")) { ev.preventDefault(); ev.target.click(); } });
  document.addEventListener("change", ev => { const i = ev.target.closest("input[data-l3-fichiers]"); if (!i || !i.files.length) return; const k = i.dataset.l3Fichiers, f = [...i.files]; i.value = "";
    if (k === "tableaux") importerTableaux(f); else if (k === "outlook") importerOutlook(f); else importerDossiers(f); });
  document.addEventListener("dragover", ev => { const z = ev.target.closest?.("[data-l3-depot]"); if (z) { ev.preventDefault(); z.classList.add("survol"); } });
  document.addEventListener("dragleave", ev => { const z = ev.target.closest?.("[data-l3-depot]"); if (z) z.classList.remove("survol"); });
  document.addEventListener("drop", ev => { const z = ev.target.closest?.("[data-l3-depot]"); if (!z) return; ev.preventDefault(); z.classList.remove("survol");
    const f = [...(ev.dataTransfer?.files || [])]; if (!f.length) return; z.dataset.l3Depot === "outlook" ? importerOutlook(f) : importerTableaux(f); });
  matchMedia("(max-width:860px)").addEventListener?.("change", () => { if (vueActive === "estimer" && ongletE === "estimer") RENDUS.estimer(); });
  window.BARKUS_L3.exemple = exemple; window.BARKUS_L3.importerTableaux = importerTableaux; window.BARKUS_L3.lireXlsx = lireXlsx; window.BARKUS_L3.xlsx = xlsx;

  /* =====================================================================  styles */
  const css = document.createElement("style");
  css.textContent = `
.nb.nouveau-l3{background:#f3d9a8;color:#6b3f00}
.l3-tete-a{display:flex;gap:8px;flex:none;margin-top:4px}
.l3-onglets{margin:2px 0 18px}.l3-onglets button{min-height:40px;padding:8px 16px;font-size:14px}
.l3-choix{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:14px 22px;padding:18px 20px;margin-bottom:18px;align-items:end}
.l3-c{display:grid;gap:7px;min-width:0}.l3-lab{font-size:12px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--doux)}
.l3-duo{display:grid;grid-template-columns:minmax(0,1fr) 168px;gap:14px}
.l3-choix select{border:1px solid var(--trait);border-radius:11px;padding:10px 12px;min-height:46px;font:inherit;font-size:16px;background:var(--blanc);width:100%}
.l3-in{display:flex;align-items:center;border:1.5px solid var(--sapin);border-radius:12px;background:var(--blanc);min-height:46px;padding:0 14px 0 4px;transition:box-shadow var(--vite)}
.l3-in:focus-within{box-shadow:0 0 0 4px rgba(19,107,98,.14)}.l3-in input{border:0;outline:0;background:none;width:100%;font:500 22px/1 var(--corps);color:var(--encre);padding:8px 10px;font-variant-numeric:tabular-nums}
.l3-in span{font-weight:600;color:var(--doux)}.l3-in:has(input[aria-invalid=true]){border-color:var(--rouge)}
.l3-bascule{grid-column:1/-1;display:flex;gap:10px;align-items:center;font-size:13.5px;color:var(--doux);cursor:pointer;min-height:32px}.l3-bascule input{width:18px;height:18px;accent-color:var(--sapin)}
.l3-choix .err{grid-column:1/-1;margin:-6px 0 0}.l3-choix .err:empty{display:none}
.l3-grille{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:18px;align-items:stretch}
.l3-graph{padding:16px 18px 14px;position:relative;min-width:0}.l3-graph h2{margin:0 0 8px;font-size:15.5px}
.courbe-svg{width:100%;height:auto;display:block;overflow:visible;font-family:var(--corps)}
.courbe-svg .grille{stroke:#edf1f0;stroke-width:1}.courbe-svg .axe{stroke:#c9d3d1;stroke-width:1}
.courbe-svg .ax{font-size:12px;fill:var(--doux);font-variant-numeric:tabular-nums}.courbe-svg .ax-t{font-size:11.5px;fill:var(--doux);font-weight:600}
.courbe-svg .tendance{fill:none;stroke:var(--sapin);stroke-width:2.2;stroke-linecap:round;stroke-dasharray:1400;stroke-dashoffset:0}
.courbe-svg .guide{stroke:var(--sapin);stroke-width:1.2;stroke-dasharray:4 4;opacity:.55}
.courbe-svg .pt{cursor:pointer;outline:none}.courbe-svg .pt-zone{fill:transparent}.courbe-svg .pt-m{transition:r 160ms var(--sortie,ease-out)}
@media (hover:hover) and (pointer:fine){.courbe-svg .pt:hover .pt-m{r:7.5}}.courbe-svg .pt:focus-visible .pt-m{r:7.5}.courbe-svg .pt:focus-visible .pt-zone{stroke:var(--sarcelle2);stroke-width:2;fill:rgba(71,149,147,.08)}
.courbe-svg .est-halo{fill:rgba(19,107,98,.14)}.courbe-svg .est-pt{fill:var(--sapin);stroke:#fff;stroke-width:2.5}
.courbe-svg .est-t{font-size:13px;font-weight:700;fill:var(--encre);paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round}
.courbe-svg .eq rect{fill:var(--brume2);stroke:var(--trait)}.courbe-svg .eq text{font-size:13px;font-weight:600;fill:var(--encre);font-variant-numeric:tabular-nums}.courbe-svg .eq .r2{font-size:11.5px;font-weight:500;fill:var(--doux)}
@media (prefers-reduced-motion:no-preference){.l3-graph.trace .courbe-svg .tendance{animation:l3-trace 900ms cubic-bezier(.23,1,.32,1) both}.l3-graph.trace .courbe-svg .est-halo{animation:l3-pouls 1.6s cubic-bezier(.23,1,.32,1) 900ms 2}}
@keyframes l3-trace{from{stroke-dashoffset:1400}}@keyframes l3-pouls{0%{r:9;opacity:.9}100%{r:20;opacity:0}}
.l3-leg{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:12.5px;color:var(--doux);margin-top:6px}.l3-leg span{display:inline-flex;align-items:center;gap:7px}
.l3-leg i{display:inline-block;width:10px;height:10px;border-radius:50%}.lg-l{background:${C_LOUE}}.lg-d{border:2px solid ${C_LIGNE};background:#fff}.lg-c{width:18px!important;height:2.5px!important;border-radius:2px!important;background:var(--sapin)}.lg-e{background:var(--sapin);box-shadow:0 0 0 3px rgba(19,107,98,.18)}
.l3-tip{position:absolute;transform:translate(-50%,calc(-100% - 12px));background:var(--encre);color:#fff;border-radius:10px;padding:8px 11px;font-size:12.5px;line-height:1.35;pointer-events:none;display:grid;gap:1px;white-space:nowrap;box-shadow:0 8px 24px rgba(0,0,0,.18);z-index:3}
.l3-tip small{color:#bfe0dc}.l3-tip[hidden]{display:none}
.l3-res{background:linear-gradient(180deg,#0f5a52 0%,var(--sapin) 100%);color:#e8f3f1;border-radius:var(--r);padding:22px 22px 18px;display:flex;flex-direction:column;gap:16px;min-width:0}
.l3-res .l3-lab{color:#bfe0dc}
.l3-chiffre{display:grid;gap:6px}.l3-chiffre b{font:300 44px/1.05 var(--titre);color:#fff;letter-spacing:.01em;font-variant-numeric:tabular-nums}.l3-chiffre b small{font:500 15px var(--corps);color:#cfe7e3;margin-left:4px}
.l3-four{font-size:13.5px;color:#cfe7e3}
.l3-faits{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:0;border-top:1px solid rgba(255,255,255,.16);padding-top:12px;gap:8px}
.l3-faits div{min-width:0}.l3-faits dt{font-size:11.5px;color:#bfe0dc}.l3-faits dd{margin:2px 0 0;font-weight:600;color:#fff;font-variant-numeric:tabular-nums;font-size:14.5px}
.l3-alerte{display:flex;gap:8px;align-items:flex-start;font-size:12.5px;background:rgba(255,255,255,.1);border-radius:10px;padding:8px 10px;margin:0}.l3-alerte svg{width:16px;height:16px;flex:none;margin-top:1px}
.l3-act{margin-top:auto;display:grid;gap:8px}.l3-res .btn{width:100%;justify-content:center;display:inline-flex;align-items:center;gap:8px}.l3-res .btn svg{width:18px;height:18px}
.l3-res .btn.plein{background:#fff;color:var(--sapin);border-color:#fff}.l3-res .btn.plein:hover{background:#eaf3f3}
.l3-res .btn:not(.plein){background:transparent;color:#fff;border-color:rgba(255,255,255,.35)}.l3-res .btn:not(.plein):hover{background:rgba(255,255,255,.08)}
.l3-res-vide p{margin:0;color:#cfe7e3}
.l3-reperes{display:grid;gap:6px}.l3-reperes .l3-lab{margin-bottom:2px}.l3-reperes div{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;font-size:13.5px;color:#cfe7e3;font-variant-numeric:tabular-nums}
.l3-reperes i{height:1px;background:rgba(255,255,255,.18)}.l3-reperes b{color:#fff;font-weight:600}.l3-reperes .ici{color:#fff;font-weight:600}.l3-reperes .ici i{background:rgba(255,255,255,.5)}
.l3-eq-t{display:none!important}
.l3-comps h2{margin-top:26px}
.l3-comp{display:grid;grid-template-columns:86px minmax(0,1fr) 150px 200px;gap:14px;align-items:center;padding:12px 16px;border-top:1px solid var(--trait2);cursor:pointer;transition:background var(--vite)}
.l3-comp:first-child{border-top:0}.l3-comp:hover{background:var(--brume2)}.l3-comp:active,.l3-tab tbody tr:active{background:var(--brume)}.l3-comp:focus-visible{outline:2px solid var(--sarcelle2);outline-offset:-2px}
.l3-m2{font-size:13px;color:var(--doux)}.l3-m2 b{font:400 22px/1 var(--titre);color:var(--encre);font-variant-numeric:tabular-nums}
.l3-q{display:grid;min-width:0}.l3-q b{color:var(--encre);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.l3-q .soc{font-size:12.5px}
.l3-p{text-align:right;display:grid;justify-items:end}.l3-p b{color:var(--encre);font-variant-numeric:tabular-nums;white-space:nowrap}.l3-p small{font-size:12px;color:var(--doux);font-weight:500;margin-left:2px}.l3-p .soc{font-size:12px;font-variant-numeric:tabular-nums}
.l3-tg{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-start}.tag.l3-ligne{background:#fbeedd;color:#7a4300}
.l3-outils{margin-bottom:14px}
.l3-export{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:14px 18px;margin-bottom:16px;flex-wrap:wrap}.l3-export>div:first-child{display:grid}.l3-export b{color:var(--encre);font-size:16px}
.l3-export .btn{display:inline-flex;align-items:center;gap:8px}.l3-export .btn svg{width:18px;height:18px}
.l3-tab tbody tr{cursor:pointer}.l3-tab tbody tr:hover{background:var(--brume2)}.l3-tab tbody tr:focus-visible{outline:2px solid var(--sarcelle2);outline-offset:-2px}
.l3-libres{margin-bottom:18px}.l3-libres h2{margin-top:6px}
.l3-libre,.l3-dos{display:grid;grid-template-columns:64px minmax(0,1fr) auto auto;gap:14px;align-items:center;padding:10px 14px;border-top:1px solid var(--trait2)}.l3-libre:first-child,.l3-dos:first-child{border-top:0}
.l3-libre img,.l3-dos img,.l3-ph-vide{width:64px;height:48px;border-radius:9px;object-fit:cover;background:var(--brume);display:grid;place-items:center;color:var(--sarcelle2)}.l3-ph-vide svg{width:22px;height:22px}
.l3-libre .btn{display:inline-flex;align-items:center;gap:8px}.l3-libre .btn svg{width:17px;height:17px}
.l3-faits-m{border-top:0;padding-top:4px;margin-top:10px}.l3-faits-m dt{color:var(--doux)}.l3-faits-m dd{color:var(--encre)}
.l3-liens{display:grid;gap:8px;margin-top:14px}
.l3-lien{display:grid;grid-template-columns:44px minmax(0,1fr);gap:12px;align-items:center;text-align:left;padding:8px 12px 8px 8px;border:1px solid var(--trait);border-radius:12px;background:var(--blanc);cursor:pointer;min-height:56px;transition:border-color var(--vite),background var(--vite)}
.l3-lien:hover{border-color:var(--sarcelle2);background:var(--brume2)}.l3-lien>svg{width:24px;height:24px;justify-self:center;color:var(--sapin)}.l3-lien img{width:44px;height:44px;border-radius:9px;object-fit:cover}
.l3-lien span{display:grid;min-width:0}.l3-lien b{color:var(--encre);font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.l3-lien small{color:var(--doux);font-size:12.5px}
.l3-bilan{list-style:none;padding:0;margin:14px 0 6px;display:grid;gap:8px}.l3-bilan li{display:flex;gap:10px;align-items:flex-start;font-size:14px}.l3-bilan svg{width:18px;height:18px;flex:none;margin-top:2px;color:var(--doux)}
.l3-bilan .ok svg{color:var(--vert)}.l3-bilan .ko svg{color:var(--rouge)}.l3-bilan b{color:var(--encre)}
#modale-in[data-l3]{max-width:980px;max-height:92vh;overflow-y:auto}
.l3-rap-barre{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px;flex-wrap:wrap}.l3-rap-barre .btn{display:inline-flex;align-items:center;gap:8px}.l3-rap-barre .btn svg{width:18px;height:18px}
.l3-rapport{border:1px solid var(--trait);border-radius:14px;padding:30px 34px;background:#fff;color:#2b3634}
.rap-tete{display:flex;gap:12px;align-items:center;border-bottom:1px solid var(--trait);padding-bottom:14px}.rap-tete>div{display:grid;flex:1;min-width:0}.rap-tete b{font:300 18px/1.1 var(--titre);letter-spacing:.12em;color:var(--sapin)}.rap-tete span{font-size:11.5px;color:var(--doux)}
.rap-date{font-size:12.5px!important;white-space:nowrap}
.rap-h1{font:300 30px/1.15 var(--titre);letter-spacing:.04em;color:var(--encre);margin:22px 0 2px}.rap-sous{margin:0 0 18px;color:var(--doux);font-weight:600}
.rap-chiffres{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:0;border:1px solid var(--trait);border-radius:12px;margin-bottom:18px}.rap-chiffres>div{padding:12px 16px;border-left:1px solid var(--trait);display:grid}.rap-chiffres>div:first-child{border-left:0}
.rap-chiffres span{font-size:11.5px;text-transform:uppercase;letter-spacing:.05em;color:var(--doux);font-weight:600}.rap-chiffres b{font:300 30px/1.1 var(--titre);color:var(--sapin);font-variant-numeric:tabular-nums}.rap-chiffres b small{font:500 13px var(--corps);color:var(--doux)}.rap-chiffres b.m{font:600 17px/1.5 var(--corps);color:var(--encre)}
.rap-fig{margin:0 0 18px}.rap-fig figcaption{font-size:12.5px;color:var(--doux);margin-top:8px;line-height:1.5}
.rap-h2{font:600 15px var(--corps);margin:0 0 8px}
.rap-tab{width:100%;border-collapse:collapse;font-size:13px}.rap-tab th{text-align:left;font-size:11.5px;color:var(--doux);font-weight:600;border-bottom:1px solid var(--trait);padding:6px 8px}.rap-tab td{padding:7px 8px;border-bottom:1px solid var(--trait2);font-variant-numeric:tabular-nums}.rap-tab .n{text-align:right}
.rap-pied{margin-top:18px;font-size:11px;color:var(--doux);border-top:1px solid var(--trait);padding-top:10px}
@media print{body.l3-impr>*:not(#modale){display:none!important}body.l3-impr{background:#fff}body.l3-impr #modale{position:static;display:block;padding:0;background:none}
  body.l3-impr #modale-in{box-shadow:none;max-width:none;max-height:none;overflow:visible;padding:0;opacity:1;transform:none}body.l3-impr .l3-rap-barre{display:none}body.l3-impr .l3-rapport{border:0;padding:0}
  body.l3-impr .courbe-svg .tendance{animation:none}body.l3-impr .courbe-svg .est-halo{animation:none}@page{size:A4;margin:14mm}}
.l3-flux{display:grid;grid-template-columns:minmax(0,1fr) 64px minmax(0,1fr) 64px minmax(0,1fr);gap:12px;align-items:start;padding:20px 22px;margin-bottom:20px}
.l3-f{display:grid;gap:3px;justify-items:start;min-width:0}.l3-f svg{width:28px;height:28px;color:var(--sapin);margin-bottom:6px}.l3-f b{color:var(--encre)}.l3-f span{font-size:12.5px;color:var(--doux);line-height:1.45}
.l3-f.l3-moi svg{color:var(--vert)}.l3-f.l3-non svg{color:var(--rouge)}
.l3-fleche{color:var(--sarcelle2);padding-top:10px}.l3-fleche svg{width:64px;height:16px;display:block}.l3-fleche.l3-coupe{color:#d9a9a4}.l3-fleche.l3-coupe path:first-child{stroke-dasharray:4 5}
.l3-imports{display:grid;gap:16px}.l3-tel{display:none}.l3-depot b span,.l3-depot>span span{font:inherit;color:inherit}
.l3-tab th.n{text-align:right}
.l3-imp{padding:18px 20px;display:grid;gap:14px}.l3-imp-t{display:grid;grid-template-columns:42px minmax(0,1fr) auto;gap:14px;align-items:start}.l3-imp-t h2{margin:2px 0 4px;font-size:16px}.l3-imp-t p{margin:0;color:var(--doux);font-size:14px;max-width:640px}
.l3-ico-d{background:var(--brume);border-radius:11px;color:var(--sapin)}.l3-ico-d svg{width:24px;height:24px}
.l3-compte{font-size:12.5px;color:var(--doux);text-align:right;white-space:nowrap}.l3-compte b{display:block;font:300 26px/1 var(--titre);color:var(--encre);font-variant-numeric:tabular-nums}
.l3-depot{display:grid;justify-items:center;gap:4px;text-align:center;border:1.5px dashed #b9d3cf;border-radius:14px;padding:20px 16px;cursor:pointer;background:var(--brume2);transition:background var(--vite),border-color var(--vite)}
.l3-depot:hover,.l3-depot.survol{border-color:var(--sapin);background:var(--brume)}.l3-depot:focus-visible{outline:2px solid var(--sarcelle2);outline-offset:2px}.l3-depot svg{width:26px;height:26px;color:var(--sapin)}.l3-depot b{color:var(--encre)}.l3-depot span{font-size:12.5px;color:var(--doux)}
.l3-imp .actions{margin:0}.l3-imp label.btn{display:inline-flex;align-items:center;gap:8px;cursor:pointer}.l3-imp label.btn svg{width:18px;height:18px}.l3-imp label.btn:focus-within{outline:2px solid var(--sarcelle2);outline-offset:2px}
.l3-comment{font-size:14px}.l3-comment summary{cursor:pointer;font-weight:600;color:var(--sapin);min-height:32px;display:flex;align-items:center}.l3-comment ol{margin:6px 0 4px;padding-left:20px;display:grid;gap:6px}
.l3-plus{margin:0;font-size:13px;color:var(--doux)}.l3-plus b{color:var(--encre)}
.l3-dossiers{border:1px solid var(--trait2);border-radius:12px}
.l3-ol-l{display:grid;gap:0;margin-top:12px;border:1px solid var(--trait);border-radius:12px;max-height:56vh;overflow-y:auto}
.l3-ol{display:grid;grid-template-columns:40px minmax(0,1fr) auto;gap:12px;align-items:start;padding:12px 14px;border-top:1px solid var(--trait2)}.l3-ol:first-child{border-top:0}
.l3-av{width:40px;height:40px;border-radius:50%;background:var(--brume);color:var(--sapin);display:grid;place-items:center;font-weight:700;font-size:13px}
.l3-ol .l3-q b{white-space:normal}.l3-ol-n{display:flex;gap:6px;align-items:baseline;flex-wrap:wrap}.l3-pq{font-size:12.5px;color:var(--texte);font-style:italic;margin-top:4px}.l3-sug{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.l3-rem{display:grid;grid-template-columns:minmax(0,340px) minmax(0,1fr);gap:20px;margin-top:14px;align-items:start}
.l3-rem-ph{display:grid;gap:10px}.l3-rem-ph figure{margin:0;display:grid;gap:8px}.l3-rem-ph img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:12px}.l3-rem-ph .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;text-decoration:none;color:var(--texte)}.l3-rem-ph .btn svg{width:17px;height:17px}
.form textarea.l3-rem-t{min-height:250px;height:250px}
.l3-conseil{display:flex;gap:10px;align-items:center;background:var(--brume2);border:1px solid var(--trait);border-radius:12px;padding:10px 12px;margin:0;font-size:13.5px;flex-wrap:wrap}.l3-conseil>svg{width:20px;height:20px;color:var(--sapin);flex:none}.l3-conseil span{flex:1 1 220px}.l3-conseil b{color:var(--encre)}
.l3-rem-f .actions .btn{display:inline-flex;align-items:center;gap:8px}.l3-rem-f .actions .btn svg{width:17px;height:17px}
.l3-fb{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:14px 0 -4px}.l3-fb .btn{display:inline-flex;align-items:center;gap:8px}.l3-fb .btn svg{width:17px;height:17px}
.l3-sign{border:1px solid var(--trait);border-radius:14px;padding:14px 16px;margin-top:14px;display:grid;gap:12px}
.l3-sign-t{display:grid;grid-template-columns:42px minmax(0,1fr);gap:12px;align-items:center}.l3-sign-t>div{display:grid}.l3-sign-t b{color:var(--encre)}.l3-sign-t .soc{font-size:12.5px}
.l3-sign .btn.plein{background:#FF4612;border-color:#FF4612}.l3-sign .btn.plein:hover{background:#e63d0d}
.l3-etapes{list-style:none;margin:0;padding:0;display:grid;gap:8px}.l3-etapes li{display:flex;gap:10px;align-items:center;font-size:14px;color:var(--doux);transition:color var(--moyen)}
.l3-etapes li svg{width:20px;height:20px;color:#fff;background:var(--vert);border-radius:50%;padding:3px;flex:none;animation:l3-pop 220ms cubic-bezier(.23,1,.32,1)}.l3-etapes li i{width:20px;height:20px;border-radius:50%;border:2px solid var(--trait);flex:none}
.l3-etapes li.fait{color:var(--encre);font-weight:600}@keyframes l3-pop{from{transform:scale(.7);opacity:0}}
@media (max-width:860px){
  .l3-tete-a{width:100%;margin:0 0 12px}.l3-tete-a .btn{flex:1;justify-content:center;display:inline-flex;align-items:center;gap:8px}
  .l3-choix{grid-template-columns:minmax(0,1fr);padding:14px}.l3-duo{grid-template-columns:minmax(0,1fr)}
  .l3-grille{grid-template-columns:minmax(0,1fr)}.l3-res{order:-1}.l3-chiffre b{font-size:38px}
  .l3-graph{padding:12px 10px 12px}.courbe-svg .ax{font-size:12.5px}.courbe-svg .ax-t{font-size:12px}.courbe-svg .est-t{font-size:13.5px}
  .l3-comp{grid-template-columns:64px minmax(0,1fr) auto;padding:12px}.l3-tg{grid-column:2/-1;justify-content:flex-start}.l3-eq-t{display:inline-flex!important;width:100%;font-weight:600;color:var(--encre)}
  .l3-libre,.l3-dos{grid-template-columns:56px minmax(0,1fr)}.l3-libre>.btn,.l3-libre>.tag,.l3-dos>.btn{grid-column:1/-1}.l3-libre>.tag{justify-self:start}
  .l3-flux{grid-template-columns:minmax(0,1fr);gap:4px;padding:16px}.l3-fleche{padding:0;height:44px;display:grid;place-items:center start}.l3-fleche svg{width:40px;height:14px;transform:rotate(90deg);margin-left:-4px}
  .l3-tel{display:inline}.l3-bur{display:none}
  .l3-imp-t{grid-template-columns:42px minmax(0,1fr)}.l3-compte{grid-column:2;text-align:left}.l3-compte b{display:inline;font-size:20px;margin-right:4px}
  .l3-imp .actions .btn,.l3-imp label.btn{width:100%;justify-content:center}
  .l3-rem{grid-template-columns:minmax(0,1fr)}.l3-rem-ph{grid-template-columns:minmax(0,1fr)}
  .l3-rapport{padding:18px 16px}.rap-chiffres{grid-template-columns:minmax(0,1fr)}.rap-chiffres>div{border-left:0;border-top:1px solid var(--trait)}.rap-chiffres>div:first-child{border-top:0}
  .l3-ol{grid-template-columns:40px minmax(0,1fr)}.l3-ol>.tag{grid-column:2;justify-self:start}
  .l3-export .actions{width:100%}.l3-export .actions .btn{flex:1;justify-content:center}
}`;
  document.head.appendChild(css);
})();
