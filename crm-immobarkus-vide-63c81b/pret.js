/* Version prête à l'emploi : couche posée sur la page de la démo, chargée avant le premier rendu.
   Aucune donnée d'exemple. Ce qui marche garde ses données dans ce navigateur (clé « barkus-pret »).
   Ce qui demande un branchement (Outlook, Excel, standard, portails) est montré « En chantier », sans faux résultat. */
"use strict";
(() => {
  const P = {};   // fonctions d'origine, gardées pour les envelopper
  const jours = d => d ? Math.round((REF - d12(d)) / 864e5) : 0;
  const chip = `<span class="chantier-b">${svg("regle", 2)}En chantier</span>`;

  /* ---------- réglages modifiables, gardés avec les fiches */
  if (memo.regles && typeof memo.regles === "object") {
    for (const k of ["jours_avant_relance", "relances_par_semaine", "jours_nouveau"]) {
      const v = Number(memo.regles[k]); if (Number.isInteger(v) && v >= 1 && v <= 365) E.regles[k] = v;
    }
  }

  /* ---------- relances calculées sur l'appareil (même règle que le moteur : moteur/relances.py) */
  const canalDe = c => c.consentement === false ? ["réponse unique", "case « J'accepte d'être recontacté(e) » non cochée : répondre à sa demande, sans relance commerciale"]
    : !c.email ? ["appel", "pas d'adresse e-mail"]
    : c.pro ? ["mail", "professionnel : relance permise, avec la possibilité de dire stop"]
    : c.consentement ? ["mail", "a coché « J'accepte d'être recontacté(e) »"]
    : ["appel", "particulier sans accord écrit pour les e-mails : un appel est plus sûr"];
  const brouillon = (c, k, props) => {
    const b = props[0] && B[props[0].bien];
    const bienTxt = b ? `${titreB(b.titre)} à ${b.commune}, ${prixTexte(b)}` : "";
    if (k === "appel") return {objet: "", texte: `Appeler ${c.nom}${c.tel ? " au " + c.tel : ""}.\n` + (c.rappel_texte ? `Tu avais noté : « ${c.rappel_texte} ».\n` : "") + (b ? `Lui proposer : ${bienTxt}.\n` : "") + "Demander où en est sa recherche."};
    return {objet: b ? `${titreB(b.titre)} à ${b.commune}` : "Votre recherche",
      texte: `Bonjour ${c.nom},\n\n` + (b ? `Un bien pourrait vous convenir : ${bienTxt}.\n\nVoulez-vous le visiter cette semaine ?` : "Où en est votre recherche ? Je reviens vers vous dès qu'un bien correspond.")
        + `\n\nSi vous ne souhaitez plus recevoir de propositions, dites-le moi simplement.\n\nBenjamin Fanuel\nIMMO BARKUS · 071/159.158`};
  };
  function calculerRelances() {
    const a = [], sansBien = [], ecartes = [];
    E.contacts.forEach(c => {
      c.nouveau = !!c.premier_contact && jours(c.premier_contact) <= E.regles.jours_nouveau;
      if (["clos", "suivi ailleurs", "hors offre"].includes(c.statut)) { ecartes.push({contact: c.id, pourquoi: (STATUT[c.statut] || [c.statut])[0]}); return; }
      const n = jours(c.dernier_contact || c.premier_contact);
      const rappelDu = !!c.rappel && d12(c.rappel) <= REF;
      const props = (c.suggestions || []).slice(0, 3);
      const raisons = [];
      if (rappelDu) raisons.push(`tu avais noté « ${c.rappel_texte || "rappeler"} »`);
      if (n >= E.regles.jours_avant_relance) raisons.push(`plus de nouvelles depuis ${n} jours`);
      if (!raisons.length) return;
      if (props.length) raisons.push(`${props.length} de tes biens lui correspond${props.length > 1 ? "ent" : ""}`);
      if (!props.length && !rappelDu && c.statut !== "mandat") { sansBien.push({contact: c.id, jours: n}); return; }
      const [k, pk] = canalDe(c);
      a.push({contact: c.id, score: (rappelDu ? 100 : 0) + 10 * props.length + Math.min(n, 120) / 10 + (c.statut === "mandat" ? 15 : 0),
        jours: n, raisons, biens: props, canal: k, canal_raison: pk, brouillon: brouillon(c, k, props)});
    });
    a.sort((x, y) => y.score - x.score);
    const max = E.regles.relances_par_semaine;
    R.a_relancer.splice(0, R.a_relancer.length, ...a.slice(0, max));
    R.plus_tard.splice(0, R.plus_tard.length, ...a.slice(max));
    R.sans_bien.splice(0, R.sans_bien.length, ...sansBien);
    R.ecartes.splice(0, R.ecartes.length, ...ecartes);
  }
  // le copier d'une relance lit R.a_relancer[].brouillon : rien d'autre à brancher

  /* ---------- biens qui traînent : clients comptés sur les vraies fiches de l'appareil */
  const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  function majRadar() {
    (E.radar || []).forEach(l => {
      if (l._action0 === undefined) { l._action0 = l.action; l._cr0 = l.compte_rendu; }
      const n = nbDem(l.bien); l.interesses = n; l.sous_prix = [];
      l.action = n ? `${n} client${n > 1 ? "s" : ""} le cherche${n > 1 ? "nt" : ""} : relance-${n > 1 ? "les" : "le"}` : l._action0;
      if (typeof l._cr0 === "string") {
        let t = l._cr0.replace(/Voici le point de \S+ sur/, `Voici le point de ${MOIS[REF.getMonth()]} sur`)
          .replace(/(Clients de mon carnet qui cherchent ce type de bien dans votre zone et votre budget : )\d+\./, `$1${n}.`);
        if (n) t = t.replace(/\nMa proposition : [^\n]*/, "\nMa proposition : je recontacte ces clients cette semaine pour organiser des visites.");
        l.compte_rendu = t;
      }
    });
  }
  P.radar = RENDUS.radar;
  RENDUS.radar = () => { majRadar(); if (filtreRadar === "prix") filtreRadar = "vieux"; P.radar();
    const f = $('#vue-radar [data-filtre-radar="prix"]');
    if (f) { f.disabled = true; f.setAttribute("aria-disabled", "true"); f.title = "En chantier : demande le budget de chaque client, avec le branchement"; f.classList.add("filtre-chantier"); f.textContent = "Prix à revoir · en chantier"; } };
  const crOrigine = modaleCompteRendu;
  modaleCompteRendu = function (id) { majRadar(); return crOrigine(id); };

  /* ---------- menu : la section « Démo » devient « Aide » */
  const iDemo = MENU.indexOf("Démo"); if (iDemo >= 0) MENU[iDemo] = "Aide";
  const entree = k => MENU.find(m => !estTitre(m) && m[0] === k);
  if (entree("bientot")) entree("bientot")[1] = "Avancement";
  NOM_VUE.bientot = "Avancement";
  if (entree("dictee")) entree("dictee")[2] = null;
  if (entree("connecteurs")) entree("connecteurs")[2] = null;

  /* ---------- un écran « En chantier » : ce qu'il fera, quand, et rien de faux */
  function chantier(id, titre, phrase, ce_quil_fera, quand) {
    $("#vue-" + id).innerHTML = `<div class="chantier">${chip}
      <h1>${esc(titre)}</h1><p class="sous">${esc(phrase)}</p>
      <div class="carte"><h3>Ce qu'il fera</h3><ul class="chantier-l">${ce_quil_fera.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
      <p class="chantier-quand">${svg("agenda", 1.9)}${esc(quand)}</p>
      <div class="actions"><button class="btn plein" disabled aria-disabled="true">Disponible au branchement</button><button class="btn" data-aller="bientot">Ce qui marche déjà</button></div></div></div>`;
  }
  const AU_BRANCHEMENT = "Disponible au branchement de ton Outlook (une séance avec toi, environ 1 à 2 semaines après ton accord).";
  // agenda, baux et annonces marchent sur l'appareil : crm-plus.js (lot 2 du 26/11)
  RENDUS.standard = () => chantier("standard", "Standard IA", "La réceptionniste qui répond quand tu ne décroches pas n'est pas encore installée sur ta ligne.",
    ["Répondre à tes appels manqués, avec tes 65 biens en tête.", "Fixer la visite dans ton agenda.", "Créer la fiche du client et te laisser le résumé."], "En option, installée avec toi après le branchement d'Outlook.");
  // connecteurs : crm-plus.js (logos, états clairs, boutons inactifs dans cette version)

  /* ---------- Accueil : vrai, même vide */
  P.accueil = RENDUS.accueil;
  RENDUS.accueil = () => {
    calculerRelances(); P.accueil();
    const v = $("#vue-accueil"), n = E.contacts.length, nRel = resteRelances(), nouv = E.contacts.filter(c => c.nouveau).length;
    const jour = REF.toLocaleDateString("fr-BE", {weekday: "long", day: "numeric", month: "long"});
    const lien = (k, txt, vue) => `<span class="chiffre-l" role="button" tabindex="0" data-aller="${vue}"><b>${k}</b> ${txt}</span>`;
    const nuit = v.querySelector(".nuit");
    if (nuit) nuit.innerHTML = `<span class="jour">${esc(jour[0].toUpperCase() + jour.slice(1))}.</span> ` + (n
      ? `Ton carnet : ${lien(n, n > 1 ? "fiches" : "fiche", "carnet")}. <span class="ce-matin">Aujourd'hui : ${nRel ? lien(nRel, (nRel > 1 ? "relances" : "relance") + " à faire", "relances") : "aucune relance en attente"}${nouv ? ` et ${lien(nouv, nouv > 1 ? "nouvelles fiches" : "nouvelle fiche", "relances")}` : ""}. Rien ne part sans toi.</span>`
      : `Ton carnet est prêt, et tes ${E.biens.length} biens sont déjà dedans. <span class="ce-matin">Commence par ton dernier rendez-vous : dicte-le, la fiche, le rappel et les biens qui collent se rangent seuls.</span>`);
    const br = v.querySelector(".brancher");
    if (br) br.outerHTML = `<div class="actions depart"><button class="btn plein" data-aller="dictee">${svg("dictee", 2)}Dicter un rendez-vous</button><button class="btn" data-pret-nouveau>${svg("plus", 2)}Nouveau client</button></div>`;
    const trouve = v.querySelector(".acc-gauche");
    if (trouve && !trouve.querySelector(".duo")) trouve.innerHTML = `<h2 id="t-trouve">Les bons clients pour tes biens</h2>
      <div class="vide-pret">${svg("cherche", 1.6)}<div><b>Ici, chaque matin : un bien et le client qui le cherche, avec le message prêt.</b>
      <p>Note ce que cherchent tes clients (« entrepôt 400 m² à Courcelles ») : l'outil les rapproche de tes ${E.biens.length} biens.</p></div></div>`;
    const faire = v.querySelector('[aria-labelledby="t-faire"] .vide-l');
    if (faire) faire.textContent = n ? "Aucune relance aujourd'hui." : "Rien pour l'instant. Tes relances arriveront ici, calculées chaque jour.";
    const tNouv = v.querySelector('[aria-labelledby="t-nouv"]');
    if (tNouv && !n) tNouv.remove();
    else if (tNouv) { const l = tNouv.querySelector(".lien-fin"); if (l) { l.dataset.aller = "carnet"; l.innerHTML = "Carnet " + svg("chevron", 2); }
      const s = tNouv.querySelector("h2 small"); if (s) s.textContent = `ces ${E.regles.jours_nouveau} derniers jours`;
      const vide = tNouv.querySelector(".vide-l"); if (vide) vide.textContent = "Aucune fiche créée ces derniers jours."; }
    const top = v.querySelector(".galerie")?.previousElementSibling;
    if (top && !E.contacts.some(c => c.suggestions.length)) top.innerHTML = "Tes biens en ligne <small>badge = clients qui le cherchent</small>";
  };

  /* ---------- Relances : calculées, et un vrai état vide */
  P.relances = RENDUS.relances;
  RENDUS.relances = () => {
    calculerRelances(); P.relances();
    const v = $("#vue-relances");
    if (!R.a_relancer.length) {
      const h = v.querySelector(".rel-haut h1"), s = v.querySelector(".rel-haut .sous");
      if (h) h.textContent = E.contacts.length ? "Aucune relance aujourd'hui" : "Pas encore de relance";
      if (s) s.textContent = `Un client revient ici après ${E.regles.jours_avant_relance} jours sans nouvelles, ou le jour du rappel que tu as noté. Avec le pourquoi, le canal et le texte prêt.`;
      const sem = v.querySelector('[aria-labelledby="rel-t-sem"] .vide'); if (sem) sem.textContent = E.contacts.length ? "Personne à relancer pour l'instant." : "Ajoute tes clients : leurs relances se calculeront seules.";
    }
    const prS = v.querySelector("#rel-t-promis small"); if (prS) prS.textContent = "noté en dictée";
    const semS = v.querySelector("#rel-t-sem small"); if (semS) semS.textContent = `${E.regles.relances_par_semaine} au plus, les plus utiles d'abord`;
    if (!R.a_relancer.length) v.querySelector(".rel-avance")?.remove();
    const nvS = v.querySelector("#rel-t-nouv small"); if (nvS) nvS.textContent = `fiches de ces ${E.regles.jours_nouveau} derniers jours : vérifie-les`;
    const nv = v.querySelector('[aria-labelledby="rel-t-nouv"]');
    if (nv && !E.contacts.some(c => c.nouveau)) nv.remove();
    const pas = v.querySelector(".liste-pas"); if (pas && !pas.textContent.trim()) pas.closest(".bloc-l").remove();
  };

  /* ---------- Carnet vide */
  P.carnet = RENDUS.carnet;
  RENDUS.carnet = () => {
    majRadar(); P.carnet();
    if (!E.contacts.length) {
      const v = $("#vue-carnet");
      v.innerHTML = `<h1>Ton carnet est vide</h1><p class="sous">Une fiche par personne. Ajoute ton premier client, ou dicte ton dernier rendez-vous.</p>
        <div class="vide-pret grand">${svg("carnet", 1.5)}<div><b>Pour commencer : un client que tu dois rappeler cette semaine.</b>
        <p>Son nom, son téléphone, ce qu'il cherche. L'outil trouve les biens qui collent et te rappelle de le relancer.</p>
        <div class="actions"><button class="btn plein" data-pret-nouveau>${svg("plus", 2)}Nouveau client</button><button class="btn" data-aller="dictee">${svg("dictee", 2)}Dicter un rendez-vous</button></div></div></div>`;
    }
  };

  /* ---------- Dictée : pas d'exemples */
  P.dictee = RENDUS.dictee;
  RENDUS.dictee = () => { P.dictee(); if (!(E.dictees || []).length) $("#vue-dictee .exemples")?.remove(); };

  /* ---------- Résultats */
  P.resultats = RENDUS.resultats;
  RENDUS.resultats = () => { P.resultats(); const v = $("#vue-resultats");
    v.querySelectorAll(".note").forEach(n => { if (n.textContent.includes("dans la démo")) n.textContent = "Aucune affaire signée pour l'instant : quand ça signe, clique « Affaire signée » dans la fiche du client."; });
    if (!E.contacts.length) { const t = v.querySelector("table.tab tbody"); if (t) t.innerHTML = `<tr><td colspan="5" class="note">Rien à compter encore : chaque fiche ajoutée garde sa source (site, Immoweb, téléphone…).</td></tr>`; } };

  /* ---------- Réglages : modifiables, et la sauvegarde des données */
  RENDUS.reglages = () => {
    const g = E.regles, nb = E.contacts.length;
    const champ = (k, lib, suf) => `<label class="reglage"><span>${lib}</span><span class="champ-n"><input type="number" min="1" max="365" step="1" inputmode="numeric" data-regle="${k}" value="${g[k]}" aria-label="${esc(lib)}">${suf}</span></label>`;
    $("#vue-reglages").innerHTML = `<h1>Tes règles et tes données</h1>
      <p class="sous">Change une règle : elle s'applique tout de suite et reste gardée.</p>
      <div class="deux" style="margin-top:0"><div class="carte"><h3>Relances</h3>
        ${champ("jours_avant_relance", "Relancer après un silence de", "jours")}
        ${champ("relances_par_semaine", "Relances par semaine, au plus", "")}
        ${champ("jours_nouveau", "Une fiche est « nouvelle » pendant", "jours")}
        <div class="reglage"><span>Particulier sans accord écrit</span><b>appel, pas de mail</b></div>
        <div class="reglage"><span>Envoi automatique</span><b>jamais : tu valides</b></div>
        ${reglageIA()}</div>
        <div class="carte"><h3>Tes données</h3>
        <p class="note">${nb} fiche${nb > 1 ? "s" : ""}, gardée${nb > 1 ? "s" : ""} dans ce navigateur, sur cet appareil. Rien ne part sur internet. Exporte une copie de temps en temps : c'est ta sauvegarde, et c'est elle qu'on reprendra au branchement.</p>
        <div class="actions"><button class="btn plein" id="pret-export">Exporter (fichier .json)</button><button class="btn" id="pret-import-b">Importer une sauvegarde</button><input type="file" id="pret-import" accept="application/json,.json" hidden></div>
        <div class="actions"><button class="btn discret" id="pret-effacer">Tout effacer sur cet appareil</button></div>
        <h3 style="margin-top:18px">Ta zone</h3><p class="note">Un client cherche à Jumet ? Les biens du même secteur lui sont aussi proposés.</p>
        ${Object.entries(E.secteurs || {}).map(([s, l]) => `<div class="secteur"><b>${esc(s)}</b><div>${[...new Set(l)].map(x => `<span class="tag">${esc(x)}</span>`).join("")}</div></div>`).join("")}</div></div>`;
    document.querySelectorAll("[data-regle]").forEach(i => i.addEventListener("change", () => {
      const v = Number(i.value);
      if (!Number.isInteger(v) || v < 1 || v > 365) { toast("Entre un nombre entier entre 1 et 365"); i.value = g[i.dataset.regle]; return; }
      g[i.dataset.regle] = v; memo.regles = Object.assign({}, memo.regles, {[i.dataset.regle]: v}); garder(); calculerRelances(); rendreMenu("reglages"); toast("Règle gardée");
    }));
    $("#pret-export").addEventListener("click", exporter);
    $("#pret-import-b").addEventListener("click", () => $("#pret-import").click());
    $("#pret-import").addEventListener("change", e => importer(e.target.files[0]));
    let arme = 0;
    $("#pret-effacer").addEventListener("click", e => {
      if (Date.now() - arme > 5000) { arme = Date.now(); e.currentTarget.textContent = "Confirmer : tout effacer"; e.currentTarget.classList.add("danger"); toast("Clique encore pour confirmer. Exporte d'abord si tu veux garder une copie."); return; }
      try { localStorage.removeItem("barkus-pret"); } catch (x) {} location.reload();
    });
  };
  function exporter() {
    const d = new Date(), j = d.toISOString().slice(0, 10);
    const blob = new Blob([JSON.stringify({outil: "IMMO BARKUS · ton assistant", format: 1, exporte_le: d.toISOString(), donnees: memo}, null, 2)], {type: "application/json"});
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `immo-barkus-sauvegarde-${j}.json`;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    toast("Sauvegarde exportée : range le fichier en lieu sûr");
  }
  function importer(f) {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => { try { const j = JSON.parse(r.result), d = j && j.donnees;
        if (!d || typeof d !== "object" || Array.isArray(d)) throw new Error("format");
        localStorage.setItem("barkus-pret", JSON.stringify(d)); toast("Sauvegarde reprise"); setTimeout(() => location.reload(), 600);
      } catch (e) { toast("Ce fichier n'est pas une sauvegarde de l'outil : rien n'a changé"); } };
    r.onerror = () => toast("Lecture du fichier impossible : rien n'a changé");
    r.readAsText(f);
  }

  /* ---------- Ce qui marche / En chantier */
  const ETAT_OUTIL = [
    ["Dicter un rendez-vous", "marche", "La fiche, le rappel et les biens qui collent se remplissent ; tu valides, c'est gardé."],
    ["Nouveau client", "marche", "Les biens qui collent s'affichent pendant que tu tapes."],
    ["Carnet et fiches", "marche", "Recherche, fiche complète, historique daté."],
    ["Relances calculées", "marche", "Silence de plus de 21 jours ou rappel noté ; mail ou appel selon l'accord du client ; texte prêt à copier."],
    ["Mes biens et « Qui le cherche ? »", "marche", "Tes 65 biens relevés sur ton site le 24/11, rapprochés de tes clients."],
    ["Biens qui traînent", "marche", "Tes locations en ligne depuis plus de 6 mois, avec le compte rendu propriétaire."],
    ["Fiche technique d'un bien", "marche", "Lue dans tes annonces, complétée par ta dictée."],
    ["Affaire signée et demande d'avis", "marche", "Le montant est gardé, le message d'avis est prêt à copier."],
    ["Agenda à la main", "marche", "Ajoute, déplace ou supprime un rendez-vous : il va dans la fiche du client et dans ta semaine, confirmation prête."],
    ["Échéances de baux", "marche", "Ajoute, modifie ou supprime une échéance : elle remonte à l'Accueil quand elle approche."],
    ["Annonces en trois langues", "marche", "Choisis un bien : l'annonce s'écrit en français, néerlandais et anglais, prête à copier."],
    ["Sauvegarde", "marche", "Tout reste sur cet appareil ; export et import dans Réglages."],
    ["Lecture d'Outlook et de info@immobarkus.com", "chantier", "Au branchement : tes rendez-vous et tes mails arrivent seuls, ceux notés ici partent dans ton Outlook."],
    ["Excel des gros clients et des baux", "chantier", "Au branchement de ton OneDrive : tes baux et leurs échéances repris sans recopier."],
    ["Standard IA (appels manqués)", "chantier", "En option, après Outlook."],
    ["Publication automatique des annonces", "chantier", "Après le branchement des portails ; d'ici là, tu copies et tu colles."],
    ["Portails (Immoweb, Zimmo), Facebook, WhatsApp, Google", "chantier", "Un par un, avec ton accord."],
    ["Envoi des mails depuis l'outil", "chantier", "Aujourd'hui : tu copies le texte prêt dans Outlook."],
    ["« Prix à revoir » dans Biens qui traînent", "chantier", "Compter les clients au budget plus bas demande leur budget : avec le branchement."],
    ["Mise à jour automatique de tes biens", "chantier", "Relevé fait le 24/11 ; relecture de ton site chaque nuit à venir."],
    ["Même carnet sur l'ordinateur et le téléphone", "chantier", "Viendra avec l'hébergement (ton compte Microsoft ou un serveur en Europe)."]
  ];
  RENDUS.bientot = () => {
    const l = k => ETAT_OUTIL.filter(x => x[1] === k);
    $("#vue-bientot").innerHTML = `<h1>Ce qui marche, ce qui arrive</h1>
      <p class="sous">Ce qui marche garde tes données sur cet appareil. Ce qui est « En chantier » se branche avec toi.</p>
      <section class="bloc-l"><header><h2>Marche aujourd'hui <small>${l("marche").length}</small></h2></header><div class="surface">${l("marche").map(x => `<div class="etat-l"><span class="ok">${svg("coche", 2.2)}</span><div><b>${esc(x[0])}</b><span>${esc(x[2])}</span></div></div>`).join("")}</div></section>
      <section class="bloc-l"><header><h2>En chantier <small>${l("chantier").length}</small></h2></header><div class="surface">${l("chantier").map(x => `<div class="etat-l"><span class="ch">${svg("regle", 2)}</span><div><b>${esc(x[0])}</b><span>${esc(x[2])}</span></div></div>`).join("")}</div></section>`;
  };
  RENDUS.apropos = () => {
    $("#vue-apropos").innerHTML = `<h1>À propos de ton outil</h1>
      <p class="sous">Version prête à l'emploi du 26/11/2026.</p>
      <div class="deux" style="margin-top:0"><div class="carte"><h3>Ce qui est dedans</h3><ul class="chantier-l">
        <li>Tes ${E.biens.length} biens, photos et prix, relevés sur ton site le ${esc((E.releve_site || "2026-11-24").split("-").reverse().slice(0, 2).join("/"))}.</li>
        <li>Leur fiche technique et le précompte, lus mot pour mot dans tes annonces.</li>
        <li>Tes règles de relance (Réglages) et ta zone.</li>
        <li>Ton carnet ne contient que ce que tu y notes : clients, dictées, rappels, affaires signées.</li></ul></div>
        <div class="carte"><h3>Où sont tes données</h3><p class="note">Dans ce navigateur, sur cet appareil. Rien ne part sur internet, rien n'est envoyé sans toi. Si tu vides les données du navigateur, elles partent : exporte une sauvegarde dans Réglages.</p>
        <div class="actions"><button class="btn" data-aller="reglages">Réglages et sauvegarde</button><button class="btn" data-aller="bientot">Ce qui marche</button></div></div></div>`;
  };

  /* ---------- gestes propres à la version prête */
  document.addEventListener("click", e => { const t = e.target.closest("[data-pret-nouveau]"); if (t && e.detail <= 1) modaleNouveau(); });
  calculerRelances(); majRadar();
})();
