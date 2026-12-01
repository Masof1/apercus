/* Lecteur de dictée après rendez-vous, par règles (sans IA).
   Entrée : le texte dicté (dictée du Mac ou de l'iPhone, faite sur l'appareil) et le contexte (carnet, biens, secteurs, date).
   Sortie : ce qui a été compris (client, ce qu'il cherche, rappel, bien, fiche technique, avis), plus ce qui ne l'a pas été.
   Rien n'est enregistré ici : la page montre le résultat, Benjamin valide.
   Limites (dites à l'écran et dans ce-qui-manque.md) : les règles lisent des phrases complètes et des mots attendus ;
   « vu Dupont, ok jeudi » ou un ordre très libre leur échappe. C'est là qu'une IA aiderait. */
(function (racine) {
  "use strict";
  const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const NOMBRES = {un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, quinze: 15, vingt: 20};
  const nombre = s => { const n = norm(s).trim(); return NOMBRES[n] ?? Number(n.replace(/[\s.]/g, "").replace(",", ".")); };
  const TYPES = [["surface commerciale", "commerce"], ["cellule commerciale", "commerce"], ["entrepot", "entrepôt"], ["hangar", "entrepôt"], ["atelier", "entrepôt"],
    ["bureau", "bureau"], ["commerce", "commerce"], ["magasin", "commerce"], ["maison", "maison"], ["appartement", "appartement"], ["terrain", "terrain"], ["immeuble", "immeuble de rapport"]];
  const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  const MOIS = ["janvier", "fevrier", "mars", "avril", "mai", "juin", "juillet", "aout", "septembre", "octobre", "novembre", "decembre"];
  const MAJ = "A-ZÀ-ÖØ-Ý", MIN = "a-zà-öø-ÿ'’-";
  const PART = "(?:(?:van|von|der|den|ter|ten|di|da|del)\\s+)*";
  const NOM = `[${MAJ}][${MIN}]+(?:[ -]${PART}[${MAJ}][${MIN}]+){1,3}`;

  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const jour = s => { const [a, m, j] = s.split("-").map(Number); return new Date(a, m - 1, j, 12); };
  const NEG = /\b(pas|sans|jamais|aucune?|plus besoin|ni)\b|\bn['’]|\bne\b/;   // une négation : les règles ne savent pas la lire
  const NEG_SENS = /\bmanque|\ba prevoir\b|\ba installer\b|\ba refaire\b|\beviter?\b|\bhors (de|du|des)\b|\bailleurs que\b|\ba part\b|\bexcepte\b|\binstaller\b|\bil faut\b|\bil faudrait\b|\bhors service\b|\ben panne\b|\bdefectueu|\ba remplacer\b|\bcasse\b/;   // négations sans « pas » (absent, en panne, à faire)
  // indice de négation ou de doute : le champ qui en vient passe « à vérifier », non coché (décision du chef, 16/11)
  const DOUTE = /\b(non|pas|plus|peu|quitt\w*|sauf|evit\w*|hesit\w*|plutot|actuellement|ailleurs|coupee?|retiree?|condamnee?|muree?|inutilisable|manque\w*|prevoir|prevue?s?|jamais|aucune?|ni|sans|ne|loin|peut[- ]etre|a voir|confirm\w*|reflechi\w*|si|pardon|enfin|correction|corrige\w*|voire|crois|parait|facultati\w*|egal|deja|voisin\w*|demoli\w*|mesurer|moyennement|pense|selon|chang\w*|partag\w*|cassee?|ou bien|environ|pourrai\w*|possible\w*|projet|ajout\w*|verifi\w*|d'apres|demenag\w*|recuper\w*|celui|l'autre|mieux|mois dernier)\b|\bn'/;
  // deux valeurs du même genre dans la même phrase (« jeudi ou vendredi », « 6 m, 7 m », deux numéros) : c'est une correction ou un choix, à vérifier
  const JOUR_RE = /\b(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|demain|apres-demain|\d{1,2} (janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre)|\d{1,2}\/\d{1,2})\b/g;
  const compte = (re, p) => (norm(p).match(re) || []).length;
  const deuxJours = p => compte(JOUR_RE, p) >= 2, deuxNombres = p => compte(/\b\d+(?:[.,]\d+)?\b(?![./]\d)/g, p.replace(/(?:\+32\s?|\b0)4\d{2}(?:[\s./-]?\d{2}){3}/g, "")) >= 2;
  const COUPE = /,\s+(?=(?:et |mais )?(?:il|elle|ils|elles|on|je|j'|son|sa|ses|leur)\b)|\s+(?=(?:et |mais )?(?:il|elle|ils|elles) (?:cherch\w*|veu\w+|a|ont|peu\w+|souhait\w*|aimerai\w*|voudrai\w*|faut|n'|ne)\b|(?:et )?(?:il )?faut (?:le|la|les|que)\b|(?:son|sa|leur) (?:num[ée]ro|t[ée]l[ée]phone|portable|gsm|mail|adresse)\b|(?:[àa] |je (?:le |la )?)rappeler?\b)/i;
  const phrases = t => String(t).replace(/\s+/g, " ").split(/(?<=[.!?;])\s+|\n+/).map(x => x.trim()).filter(Boolean)
    .flatMap(p => { const m = p.split(/\s+/).length >= 20 ? p.split(COUPE).map(x => x.trim()).filter(Boolean) : [p]; if (m.length > 1) m.forEach(x => GROUPE.set(x, p)); return m; });
  const GROUPE = new Map();   // dictée du Mac sans point (« … Marc Dupuis il cherche … son numéro … ») : morceau → phrase entière dont il vient

  function lireDate(p, ref) {
    const n = norm(p), r = jour(ref), plus = k => { const d = new Date(r); d.setDate(d.getDate() + k); return d; };
    if (/apres-demain|apres demain/.test(n)) return plus(2);
    if (/\bdemain\b/.test(n)) return plus(1);
    if (/aujourd'?hui|ce soir|tout a l'heure/.test(n)) return plus(0);
    let m = n.match(/dans (\d+|un|une|deux|trois|quatre|cinq|six|sept|huit|dix|quinze|vingt) (jours?|semaines?)/);
    if (m) return plus(nombre(m[1]) * (m[2].startsWith("semaine") ? 7 : 1));
    const date = (mo, j) => { const d = new Date(r.getFullYear(), mo, j, 12); if (d.getMonth() !== mo) return "impossible"; if (d < r) d.setFullYear(d.getFullYear() + 1); return d; };
    m = n.match(/\ble (\d{1,2})[/.](\d{1,2})\b/);
    if (m) return date(Number(m[2]) - 1, Number(m[1]));
    m = n.match(new RegExp(`\\b(\\d{1,2}|premier|1er) (${MOIS.join("|")})\\b`));
    if (m) return date(MOIS.indexOf(m[2]), m[1].startsWith("p") || m[1] === "1er" ? 1 : Number(m[1]));
    const lundiProchain = plus(((1 - r.getDay() + 7) % 7) || 7), semaineProchaine = /semaine prochaine/.test(n);
    if (/fin de la semaine prochaine/.test(n)) { const l = plus(((1 - r.getDay() + 7) % 7) || 7); l.setDate(l.getDate() + 4); return l; }
    m = n.match(new RegExp(`\\b(${JOURS.join("|")}) en (huit|quinze)\\b`));
    if (m) return plus(((JOURS.indexOf(m[1]) - r.getDay() + 7) % 7 || 7) + (m[2] === "huit" ? 7 : 14));
    m = n.match(new RegExp(`\\b(${JOURS.join("|")})( prochain)?\\b`));
    if (m) { let d = plus((JOURS.indexOf(m[1]) - r.getDay() + 7) % 7 || 7);   // le prochain jour de ce nom, jamais aujourd'hui
      if (semaineProchaine && d < lundiProchain) d = plus((JOURS.indexOf(m[1]) - r.getDay() + 7) % 7 + 7); return d; }
    if (semaineProchaine) return lundiProchain;
    return null;
  }

  function trouverCommunes(n, communes) {
    return communes.filter(c => { const k = norm(c), tete = k.split(/[- ]/)[0]; return new RegExp(`\\b${k.replace(/[-]/g, "[- ]")}\\b`).test(n) || (tete.length >= 6 && new RegExp(`\\b${tete}\\b`).test(n)); });
  }

  function lireDictee(texte, ctx) {
    const brut = String(texte || "").trim(), out = {texte: brut, client: null, cherche: null, rappel: null, bien: null, tech: {}, besoins: {}, avis: null, raisons: [], manque: []};
    if (!brut) return out;
    const t = brut.replace(/\s+arobase\s+/gi, "@").replace(/(^|[\s,])(?:euh+|heu+|hum+|bah)(?=[\s,.!?]|$),?/gi, "$1").replace(/\s{2,}/g, " ").trim(), n = norm(t);
    const communes = [...new Set((ctx.biens || []).map(b => b.commune).concat(...Object.values(ctx.secteurs || {})))];
    GROUPE.clear(); const P = phrases(t);

    // ---- qui : un client déjà connu (nom complet présent), sinon un nom après « avec / chez / rendez-vous / vu »
    const nomExact = c => new RegExp(`(^|[^\\w-])${norm(c.nom).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`).test(n);
    let existant = (ctx.contacts || []).find(nomExact);
    let nom = existant ? existant.nom : "";
    let socChez = null;
    if (!nom) {   // « chez Transports Delhaize avec leur gérant Pierre Delhaize » : la société, puis la personne
      const m = t.match(new RegExp(`\\bchez (${NOM}) avec (?:leur |son |sa |le |la )?(?:g[ée]rante?|patron(?:ne)?|directeur|directrice|responsable|boss)?\\s*(${NOM})`));
      if (m) { socChez = m[1]; nom = m[2]; }
    }
    if (!nom) {   // mot repère (sans casse), puis un vrai nom propre : majuscules obligatoires (« monsieur Lemaire » : le nom seul suffit)
      const civ = /^(?:monsieur|madame|mademoiselle|m\.|mme)\s+/i, reP = new RegExp(`^${NOM}`), reSeul = new RegExp(`^[${MAJ}][${MIN}]+(?:-[${MAJ}][${MIN}]+)?`);
      for (const m of t.matchAll(/(?:\bavec|\bchez|rendez-vous|\brdv|\bvu|\bvoir|\brevu|rencontr[ée]e?|appel de|\bcliente?|\bmonsieur|\bmadame|\brappell?e(?:r)?|\brecontacte(?:r)?|\bappeler|\bg[ée]rante?|\bpatron(?:ne)?|\bdirect(?:eur|rice))\s+/gi)) {
        let reste = t.slice(m.index + m[0].length); const aCiv = civ.test(reste) || /monsieur|madame/i.test(m[0]); reste = reste.replace(civ, "");
        const x = reste.match(reP) || (aCiv ? reste.match(reSeul) : null);
        if (x) { nom = x[0].trim(); break; }
      }
    }
    const soc = socChez ? [socChez, socChez] : (() => { for (const m of t.matchAll(/(?:de la société|la société|société|entreprise|de chez|gérante? de)\s+/gi)) { const x = t.slice(m.index + m[0].length).match(new RegExp(`^[${MAJ}][${MIN}\\w'’&]*(?:\\s+[${MAJ}][${MIN}\\w'’&]*)*`)); if (x) return [x[0], x[0]]; } return null; })();
    const tel = t.match(/(?:\+32\s?|\b0)4\d{2}(?:[\s./-]?\d{2}){3}\b|\b0\d(?:[\s./-]?\d{2}){4}\b|\b0\d{1,2}(?:[\s./-]?\d{2,3}){3}\b/);
    const mail = t.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/);
    const proprio = /(?<!\b(?:son|sa|leur|le|du|au|un|mon) )proprietaire|veut (?:vendre|louer|mettre en location|mettre en vente) (?:sa|son)|veut (?:la|le) (?:louer|vendre)|mettre en vente/.test(n);
    const titres = /^(?:(?:monsieur|madame|mademoiselle|maitre|docteur|alors|donc|bon|bref|notez|note|ensuite|puis|voila|voilà|enfin|ok|c'était|c'etait|c’était)\s+)+/i, exclus = [soc ? norm(soc[1]) : "", ...communes.map(norm)];
    const personnes = [...new Set([...t.matchAll(new RegExp(NOM, "g"))].filter(x => !/(rue|avenue|av\.|boulevard|bd|place|chauss[ée]e|square|all[ée]e|quai|route|chemin|zoning|galerie|parc)\s+(de\s+la\s+|du\s+|des\s+|de\s+)?$/i.test(t.slice(Math.max(0, x.index - 20), x.index))).map(x => x[0].replace(titres, "").trim()).filter(x => x.includes(" ") && !exclus.some(e => e && (norm(x) === e || e.includes(norm(x)) || norm(x).includes(e)))).map(x => x))];
    const distincts = personnes.filter((x, i) => !personnes.some((y, j) => j !== i && norm(y).includes(norm(x)) && y.length > x.length));
    let nomSeul = false;
    if (!nom && distincts.length === 1) { nom = distincts[0]; nomSeul = true; }
    if (distincts.length > 1) { out.manque.push(`deux personnes entendues (${distincts.slice(0, 2).join(" et ")}) : dicte une personne à la fois`); nom = ""; existant = null; }
    if (nom) out.client = {existant: existant ? existant.id : null, nom, societe: soc ? soc[1].replace(/[.,]$/, "") : (existant?.societe || ""),
      tel: tel ? tel[0].replace(/[./-]/g, " ").replace(/\s+/g, " ") : "", email: mail ? mail[0] : "", proprietaire: proprio};
    else if (!out.manque.length) {   // un nom entendu sans majuscules : on ne crée pas de fiche, mais on dit pourquoi
      const m = t.match(/(?:(?:rendez-vous|rdv|visite) avec|je viens de voir|j'ai vu)\s+(?:(?:monsieur|madame)\s+)?([a-zà-ÿ'’-]{2,}\s+[a-zà-ÿ'’-]{2,})(?=[\s,.]|$)/);
      const vide = /^(le|la|les|un|une|des|son|sa|ses|mon|ma|mes|leur|du|de|lui|eux|notre|votre|ce|cette)\b/;
      out.manque.push(m && !vide.test(norm(m[1])) ? `le nom du client : j'ai entendu « ${m[1]} » sans majuscules. Écris-le avec ses majuscules (« ${m[1].replace(/(^|[\s-])([a-zà-ÿ])/g, (x, y, z) => y + z.toUpperCase())} ») et la fiche se crée.` : "le nom du client (dis « rendez-vous avec Prénom Nom »)");
    }

    // ---- ce qu'il cherche (ou ce que le propriétaire propose)
    const estDemande = p => /cherch|veut|voul|voudr|lui faut|souhait|besoin|budget|propriétaire|proprietaire|louer|acheter/i.test(norm(p)) && !/\bvisite\b|\bvisité|\ba visit/.test(norm(p));
    const demandeP = P.filter(p => estDemande(p) || (GROUPE.has(p) && /\d\s*(?:€|euros?\b|m2|m²|metres? carres?)/.test(norm(p)) && P.some(q => q !== p && GROUPE.get(q) === GROUPE.get(p) && estDemande(q)))), demande = demandeP.join(" ");
    if (demande) {
      const d = norm(demande).replace(/(\d+(?:[.,]\d+)?)\s*millions?(?:\s*d'euros|\s*euros?|\s*€)?/g, (x, v) => Math.round(parseFloat(v.replace(",", ".")) * 1e6) + " euros").replace(/\bballes\b/g, "euros").replace(/\b(a|met|mettre|budget de|budget)\s+(\d[\d\s.]*?)\s*(par mois|\/mois)/g, "$1 $2 euros $3").replace(/\bpas plus de\b|\bpas au-dessus de\b|\bpas plus cher que\b/g, "maximum"), s = d.match(/(\d[\d\s.]*)\s*(?:m2|m²|metres? carres?|mètres? carrés?)/);
      const b = d.match(/(?:budget|maximum|max|jusqu'a|a)\s*(?:de |d'environ |environ )?(\d[\d\s.]*)\s*(?:€|euros?)(\s*(?:par mois|\/mois|mensuels?|hors charges))?/) || d.match(/(\d[\d\s.]*)\s*(?:€|euros?)(\s*(?:par mois|\/mois))/);
      const montants = d.match(/\d[\d\s.]*\s*(?:€|euros?)/g) || [], b1 = !b && montants.length === 1 ? d.match(/(\d[\d\s.]*)\s*(?:€|euros?)(\s*(?:maximum |max )?(?:par mois|\/mois))?/) : null;
      const type = (TYPES.find(([k]) => d.includes(k)) || [])[1] || "";
      const cs = Object.values(trouverCommunes(d, communes).reduce((o, c) => { const k = norm(c); if (!o[k] || (/[^\x00-\x7f]/.test(c) && !/[^\x00-\x7f]/.test(o[k]))) o[k] = c; return o; }, {}));   // « Chatelet » et « Châtelet » : une seule commune, avec ses accents
      out.cherche = {type, surface: s ? nombre(s[1]) : null, communes: cs, budget: b ? nombre(b[1]) : b1 ? nombre(b1[1]) : null, mensuel: !!(b && b[2]) || !!(b1 && b1[2]) || /par mois|\/mois|loyer|louer/.test(d),
        operation: proprio ? (/vendre|vente/.test(d) ? "vendre" : "louer") : /acheter|achat/.test(d) ? "acheter" : /louer|location|loue/.test(d) ? "louer" : ""};
      if (!type && !cs.length) out.manque.push("le type de bien ou la commune cherchés");
      if (NEG.test(d) || NEG_SENS.test(d) || /\bsauf\b/.test(d)) {
        out.manque.push("une négation (« ne … pas », « sauf ») : vérifie ce qu'il cherche, les règles ne la comprennent pas"); out.cherche = null; out.besoins = {}; }
      if (out.cherche && /quai/.test(d)) out.besoins.quai = !/(pas|sans) (de )?quai/.test(d);
      if (out.cherche && /triphas/.test(d)) out.besoins.triphase = true;
      const h = d.match(/hauteur[^.]*?(\d+(?:[.,]\d+)?)\s*(?:m\b|metres?)/); if (h && out.cherche) out.besoins.hauteur = nombre(h[1]);
    }

    // ---- quel bien (une visite, un bien dont on parle) : surface exacte + commune ou type, hors phrases de recherche
    const autour = P.filter(p => !/cherch|proprietaire|\bveut\b|souhait/.test(norm(p))).map(norm).join(" ");
    let meilleur = null, candidats = 0;
    for (const b of ctx.biens || []) {
      let sc = 0;
      if (b.surface && new RegExp(`\\b${b.surface}\\s*(m2|m²|metres? carres?)`).test(autour)) sc += 4;
      if (trouverCommunes(autour, [b.commune]).length) sc += 3;
      if ((TYPES.find(([k]) => autour.includes(k)) || [])[1] === b.type) sc += 2;
      if (sc >= 6) { candidats++; if (!meilleur || sc > meilleur.sc) meilleur = {b, sc}; }
    }
    if (meilleur) out.bien = {id: meilleur.b.id, titre: meilleur.b.titre, commune: meilleur.b.commune};

    // ---- fiche technique du bien (si un bien est reconnu), phrase par phrase, hors phrases de recherche.
    //      Une phrase niée n'est lue que pour les tournures connues (« aucun quai », « pas de triphasé ») ; sinon : « Pas compris ».
    const NEG_TECH = /\b(aucun|pas de|pas d'|sans) quais?\b|\b(pas de |pas d'|sans )(courant |electricite |d'electricite )?triphas/;
    if (out.bien) {
      for (const a of P.map(norm).filter(p => !/cherch|proprietaire|\bveut\b|souhait/.test(p))) {
        const niee = NEG.test(a) || NEG_SENS.test(a), CARAC = /hauteur|quai|triphas|charge au sol|parking|stationnement|porte/;
        if (!NEG_SENS.test(a) && /\b(aucun|pas de|pas d'|sans) quais?\b/.test(a)) out.tech.quais = 0;
        if (!NEG_SENS.test(a) && /\b(pas de |pas d'|sans )(courant |electricite |d'electricite )?triphas/.test(a)) out.tech.triphase = false;
        if (niee) {   // hors des tournures connues, une phrase niée ne remplit rien et le dit
          const reste = NEG_SENS.test(a) ? a : a.replace(/\b(aucun|pas de|pas d'|sans) quais?( de chargement)?\b/g, "").replace(/\b(pas de |pas d'|sans )(courant |electricite |d'electricite )?triphase?e?s?/g, "");
          if (CARAC.test(reste) && !out.manque.some(m => /description du bien/.test(m))) out.manque.push("une négation dans la description du bien : dis chaque caractéristique dans sa propre phrase, sans « pas » ni « manque »");
          continue; }
        let m = a.match(/hauteur(?: libre| sous plafond| utile)?(?: de| d'environ)? (\d+(?:[.,]\d+)?)\s*(?:m\b|metres?)/); if (m) out.tech.hauteur = nombre(m[1]);
        m = a.match(/\b(\d+|un|une|deux|trois|quatre|cinq|six) quais? de chargement/); if (m) out.tech.quais = nombre(m[1]);
        else if (/quai de chargement/.test(a)) out.tech.quais = 1;
        if (/triphas/.test(a)) out.tech.triphase = true;
        m = a.match(/charge au sol(?: de)? (\d+(?:[.,]\d+)?)\s*(tonnes?|t\b|kg)/); if (m) out.tech.charge = nombre(m[1]) + (m[2].startsWith("k") ? " kg/m²" : " t/m²");
        m = a.match(/\b(\d+|un|une|deux|trois|quatre|cinq|dix) places? de (?:parking|stationnement)/); if (m) out.tech.parking = nombre(m[1]);
        if (/porte sectionnelle/.test(a)) out.tech.porte = "sectionnelle";
      }
    }

    // ---- avis après visite (une phrase niée ne donne ni avis ni raison, sauf « il n'est pas intéressé » seul)
    const pAvis = P.map(norm).filter(p => /interess|aime|plait|coup de coeur|convaincu|reflechi|hesit|trop |un peu (petit|cher|grand)|mal situe|travaux/.test(p));
    const simpleNon = p => /^((il|elle|ils|elles) (n'est|n'etait|ne sont) )?(non,? )?pas (du tout )?interesse?e?s?$/.test(p.replace(/[.!]+$/, "").trim());
    if (pAvis.some(p => NEG.test(p) && !simpleNon(p))) out.manque.push("une négation dans son avis : précise s'il est intéressé ou non, et pourquoi");
    const avisLisibles = pAvis.filter(p => !NEG.test(p)).join(" ");
    if (pAvis.some(simpleNon)) out.avis = "pas intéressé";
    else if (/(tres |vraiment )?interess|ca lui plait|il aime|elle aime|coup de coeur/.test(avisLisibles)) out.avis = "intéressé";
    else if (/reflechi|hesit/.test(avisLisibles)) out.avis = "réfléchit";
    for (const [k, l] of [["trop petit", "trop petit"], ["un peu petit", "un peu petit"], ["trop grand", "trop grand"], ["trop cher", "trop cher"], ["un peu cher", "un peu cher"], ["trop loin", "trop loin"], ["mal situe", "mal situé"], ["travaux", "travaux à prévoir"]])
      if (avisLisibles.includes(k) && !out.raisons.includes(l)) out.raisons.push(l);

    // ---- rappel / prochaine action, avec sa date
    const pa = P.find(p => /rappel|recontact|relanc|envoyer|renvoyer|prevoir|organiser|fixer|passer|\bje (re)?passe\b|estimation|coup de fil|\bl'appelle|\bappeler\b|a faire/.test(norm(p)) && lireDate(p, ctx.ref));
    if (pa && NEG.test(norm(pa))) out.manque.push("une négation autour du rappel : redis seulement le bon jour");
    else if (pa) { const d = lireDate(pa, ctx.ref); if (d === "impossible") out.manque.push("une date qui n'existe pas (ex. 31 novembre) : redis-la"); else out.rappel = {date: iso(d), texte: pa.replace(/[.;]$/, "")}; }
    else if (/rappel|recontact|relanc/.test(n)) out.manque.push("la date du rappel (dis « jeudi », « demain », « le 3 décembre »)");
    // ---- d'où vient chaque champ (la phrase dictée), et s'il est douteux : la page montre la phrase et décoche le champ
    const nonDemande = P.filter(p => !/cherch|proprietaire|\bveut\b|souhait/.test(norm(p)));
    const SRC_TECH = {hauteur: /hauteur/, quais: /quai/, triphase: /triphas/, charge: /charge au sol/, parking: /parking|stationnement/, porte: /porte/};
    const NUM_TECH = {hauteur: 1, quais: 1, charge: 1, parking: 1};
    out.sources = {tech: {}}; out.doute = {tech: {}};
    const douteux = p => DOUTE.test(norm(p)) || NEG.test(norm(p));
    if (out.client) {
      const ph = [P.find(p => p.includes(out.client.nom)), out.client.tel && P.find(p => p.replace(/\D/g, "").includes(out.client.tel.replace(/\D/g, ""))), out.client.email && P.find(p => p.includes(out.client.email))].filter(Boolean);
      out.sources.client = [...new Set(ph)].join(" ");
      const chiffres = (out.client.tel || "").replace(/\D/g, "").length;
      out.doute.client = (out.client.tel && chiffres !== 9 && chiffres !== 10) || /\b(fils|fille|femme|mari|frere|soeur|associee?|pere|mere|collegue|neveu|niece|cousin\w*) (de|d')/.test(n) || ph.some(p => /\b(pardon|enfin|correction|plutot|voire|je veux dire)\b/.test(norm(p))) || ph.slice(1).some(douteux) || compte(/(?:\+32\s?|\b0)4\d{2}(?:[\s./-]?\d{2}){3}/g, t) >= 2;
    }
    if (out.cherche) { out.sources.cherche = demandeP.join(" "); out.doute.cherche = demandeP.some(douteux) || (/louer|location/.test(norm(demande)) && /acheter|achat/.test(norm(demande))) || compte(/\d+\s*(?:m2|m²|metres? carres?)/g, demande) >= 2 || compte(/\d+\s*(?:€|euros?)/g, demande) >= 2 || /\b\d+\s*(?:m2|m²|metres? carres?)?\s*,?\s*(enfin|pardon|voire|ou)\s+\d/.test(norm(demande))
      || /\bentre \d/.test(norm(demande)) || compte(/\b\d{2,}\b(?!\s*(?:m2|m²|m\b|metres?|€|euros?|tonnes?|t\b|kg|places?|quais?|\d|[.,]\d|\/))/g, demande.replace(/(?:\+32\s?|\b0)4\d{2}(?:[\s./-]?\d{2}){3}/g, "")) > 0; }   // « entre 500 et 800 », « il peut monter à 3500 » : un nombre sans unité
    if (out.rappel) {   // la phrase du rappel, et celles qui suivent si elles reparlent d'un jour ou corrigent
      const k = P.indexOf(pa), suite = P.slice(k + 1).filter(p => compte(JOUR_RE, p) || /correction|pardon|enfin|plutot/.test(norm(p)));
      out.sources.rappel = [pa, ...suite].join(" "); out.doute.rappel = douteux(pa) || deuxJours(pa) || suite.length > 0 || /lui-meme|elle-meme|\b(me|nous) (rappel|recontact|relanc|appel)|\b(il|elle) (va|doit|devrait) (me|nous)\b|\bil rappell|\belle rappell/.test(norm(pa));   // « il me rappelle lui-même » : ce n'est pas à Benjamin d'appeler
    }
    if (out.bien) { const sb = (ctx.biens || []).find(b => b.id === out.bien.id)?.surface; const ph = P.filter(p => new RegExp(`\\b${sb}\\b`).test(p)); out.sources.bien = ph.join(" "); out.doute.bien = ph.some(douteux) || candidats > 1 || /\bcelui\b|l'autre|\bmieux\b|mois dernier/.test(n)
        || ph.some(p => trouverCommunes(norm(p), communes).some(c => norm(c) !== norm(out.bien.commune) && !norm(out.bien.commune).startsWith(norm(c))))   // la phrase du bien cite une autre commune
        || P.filter(p => !ph.includes(p)).some(p => TYPES.some(([k]) => norm(p).includes(k)) || trouverCommunes(norm(p), communes).some(c => norm(c) !== norm(out.bien.commune))); }   // un 2e bien cité ailleurs
    for (const k of Object.keys(out.tech)) { const ph = nonDemande.filter(p => SRC_TECH[k].test(norm(p))); out.sources.tech[k] = ph.join(" ");
      out.doute.tech[k] = !!out.doute.bien || ph.some(douteux) || (NUM_TECH[k] && ph.some(deuxNombres)) || /\bou\b/.test(norm(ph.join(" "))); }
    const pAvisBrut = P.filter(p => /interess|aime|plait|coup de coeur|convaincu|reflechi|hesit|trop |un peu (petit|cher|grand)|mal situe|travaux/.test(norm(p)));
    if (out.avis || out.raisons.length) { out.sources.avis = pAvisBrut.join(" "); out.doute.avis = pAvisBrut.some(douteux); }
    const utilisees = [out.sources.client, out.sources.cherche, out.sources.rappel, out.sources.bien, out.sources.avis, ...Object.values(out.sources.tech)].filter(Boolean).join(" ");
    out.nonUtilisees = P.filter(p => !utilisees.includes(p));
    if (out.nonUtilisees.filter(p => !/^(mais )?(il|elle|ils|elles) n'(est|sont) pas (tres |trop |si )?press/.test(norm(p))).some(p => douteux(p) || /\b(ah|oups|correction|pardon|plutot|enfin|non)\b/.test(norm(p)))) {   // une correction dans une phrase à part : on ne sait pas ce qu'elle corrige
      out.doute.tout = true; out.doute.client = out.doute.cherche = out.doute.rappel = out.doute.bien = out.doute.avis = true; for (const k of Object.keys(out.tech)) out.doute.tech[k] = true;
    }
    return out;
  }

  const API = {lireDictee, DOUTE, lireDate: (p, ref) => { const d = lireDate(p, ref); return d === "impossible" ? "impossible" : d ? iso(d) : null; }, norm};
  if (typeof module !== "undefined" && module.exports) module.exports = API; else racine.DICTEE = API;
})(typeof window !== "undefined" ? window : globalThis);
