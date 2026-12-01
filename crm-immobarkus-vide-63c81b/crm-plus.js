/* Lot 2 du 26/11 (retouches de Mathys) : un vrai agenda, des échéances, des annonces qu'on crée,
   connecteurs avec leurs logos. Chargé après la page (et après pret.js dans la version prête), avant le premier rendu.
   Tout ce qui se crée à la main est gardé dans ce navigateur (memo → localStorage), comme le reste. */
"use strict";
(() => {
  const PRET = !!E.pret;
  const MAIL_AGENCE = "info@immobarkus.com";   // relevé sur immobarkus.com (18 occurrences dans les pages enregistrées) et agence.md
  const SIGNATURE = "Benjamin Fanuel\nIMMO BARKUS · 071/159.158\nRoute de Philippeville 375, 6010 Couillet";
  const FR_DATE = d => d12(d).toLocaleDateString("fr-BE", {day: "2-digit", month: "2-digit", year: "numeric"});
  const joursDe = d => Math.round((d12(d) - REF) / 864e5);
  const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const DATE_OK = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(d12(s));
  const HEURE_OK = s => /^\d{2}:\d{2}$/.test(s);
  const pile = k => { const m = memo[k]; if (!m || typeof m !== "object" || Array.isArray(m)) memo[k] = {};
    const x = memo[k]; if (!Array.isArray(x.ajouts)) x.ajouts = []; if (!x.modifs || typeof x.modifs !== "object") x.modifs = {}; if (!Array.isArray(x.suppr)) x.suppr = []; return x; };

  /* ---------- logos (dessinés ici : aucune image en ligne) */
  const LOGO = {
    outlook: `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="11" y="5" width="19" height="22" rx="3" fill="#0F78D4"/><path d="M11 12.5l9.5 6.5 9.5-6.5V24a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3z" fill="#28A8EA"/><rect x="2" y="8" width="16" height="16" rx="3" fill="#0A5BA8"/><ellipse cx="10" cy="16" rx="3.6" ry="4.3" fill="none" stroke="#fff" stroke-width="2.2"/></svg>`,
    mail: `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="2" y="2" width="28" height="28" rx="8" fill="#136b62"/><rect x="7.5" y="10" width="17" height="12" rx="2" fill="none" stroke="#fff" stroke-width="2"/><path d="m8.5 11.5 7.5 5.5 7.5-5.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    excel: `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="11" y="5" width="19" height="22" rx="3" fill="#21A366"/><path d="M20 5v22M11 12h19M11 19h19" stroke="#107C41" stroke-width="1.4"/><rect x="2" y="8" width="16" height="16" rx="3" fill="#107C41"/><path d="M6.6 12.2l6.8 7.6M13.4 12.2l-6.8 7.6" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    facebook: `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#1877F2"/><path d="M17.7 27v-8.6h2.9l.4-3.4h-3.3v-2.1c0-1 .3-1.6 1.7-1.6h1.8V8.3a24 24 0 0 0-2.6-.1c-2.6 0-4.4 1.6-4.4 4.5V15h-2.9v3.4h2.9V27z" fill="#fff"/></svg>`,
    whatsapp: `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#25D366"/><path d="M9.2 23.2l1.1-3.4a7.4 7.4 0 1 1 2.8 2.6z" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><path d="M13.6 12.7c.2-.4.4-.4.7-.4h.4c.2 0 .4.1.5.4l.6 1.4c.1.2 0 .4-.1.6l-.4.5c.4.9 1.2 1.7 2.1 2.1l.5-.4c.2-.2.4-.2.6-.1l1.4.6c.3.1.4.3.4.5v.4c0 .3-.1.6-.4.8-.5.3-1.3.5-2.2.2a6.6 6.6 0 0 1-4.1-4.1c-.3-.9-.1-1.7.2-2.2z" fill="#fff"/></svg>`,
    google: `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#fff" stroke="#dfe5e4"/><path d="M23.6 16.2c0-.6 0-1.1-.1-1.6H16v3.1h4.3a3.7 3.7 0 0 1-1.6 2.4v2h2.6c1.5-1.4 2.3-3.4 2.3-5.9z" fill="#4285F4"/><path d="M16 24c2.2 0 4-.7 5.3-1.9l-2.6-2a4.8 4.8 0 0 1-7.2-2.5H8.8v2A8 8 0 0 0 16 24z" fill="#34A853"/><path d="M11.5 17.6a4.8 4.8 0 0 1 0-3.2v-2H8.8a8 8 0 0 0 0 7.2z" fill="#FBBC05"/><path d="M16 11.2c1.2 0 2.3.4 3.2 1.2l2.3-2.3A8 8 0 0 0 8.8 12.4l2.7 2a4.8 4.8 0 0 1 4.5-3.2z" fill="#EA4335"/></svg>`,
    immoweb: `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="2" y="2" width="28" height="28" rx="8" fill="#0c2b4b"/><path d="M8 17.5 16 10l8 7.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 16.5V23h10v-6.5" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>`,
    zimmo: `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="2" y="2" width="28" height="28" rx="8" fill="#c2410c"/><path d="M10 10.5h12L10 21.5h12" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    telephone: `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="2" y="2" width="28" height="28" rx="8" fill="#6a7f9a"/><path d="M12.2 9.5h2l1.2 3.4-1.6 1.1a8.6 8.6 0 0 0 4.2 4.2l1.1-1.6 3.4 1.2v2a1.7 1.7 0 0 1-1.8 1.7A11.2 11.2 0 0 1 10.5 11.3a1.7 1.7 0 0 1 1.7-1.8z" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    site: `<img src="img/da/icone.svg" alt="" width="32" height="32">`
  };
  const logo = k => `<span class="logo-s" aria-hidden="true">${LOGO[k] || ""}</span>`;
  // pastille « connecté à … » : demo = connecté (la démo raconte le branchement fait) ; prête = au branchement
  const pastille = (k, nom, etat) => `<span class="cnx ${etat === "on" ? "on" : "att"}">${logo(k)}<span class="cnx-t"><b>${esc(nom)}</b><small><i></i>${etat === "on" ? "connecté" : "au branchement"}</small></span></span>`;
  const pastillesOutlook = () => `<div class="cnx-l" aria-label="Comptes reliés">${pastille("outlook", "Agenda Outlook", PRET ? "att" : "on")}${pastille("outlook", "Boîte " + MAIL_AGENCE, PRET ? "att" : "on")}</div>`;

  /* =====================================================================  AGENDA */
  const AG0 = (E.agenda || []).map((e, i) => Object.assign({}, e, {id: "ag-" + i}));
  const SEM0 = (E.semaine || []).map((v, i) => Object.assign({}, v, {id: "sem-" + i, source: "agenda", avenir: true}));
  const QUAND = (d, h) => { const n = joursDe(d), hh = (h || "").replace(":00", " h").replace(":", " h ");
    const j = n === 0 ? "aujourd'hui" : n === 1 ? "demain" : "le " + d12(d).toLocaleDateString("fr-BE", {weekday: "long", day: "numeric", month: "long"});
    return h ? `${j} à ${hh}` : j; };
  const confirmation = e => { const c = C[e.contact], b = e.bien && B[e.bien], visite = /visite/i.test(e.titre) || !!b;
    return `Bonjour ${c.nom},\n\nJe vous confirme notre ${visite ? "visite" : "rendez-vous"} ${QUAND(e.date, e.heure)}${b || e.lieu ? " :\n" + [b ? titreB(b.titre) : "", e.lieu].filter(Boolean).join(" – ") + "." : "."}\n\nUn empêchement ? Répondez simplement à ce message.\n\nBien à vous,\n${SIGNATURE}`; };
  function agendaTout() {
    const p = pile("agenda");
    // rendez-vous lus dans Outlook par le serveur (clé « outlook », jamais réécrite ici) : modifiables ici seulement, Outlook reste tel quel
    const ol = memo.outlook && Array.isArray(memo.outlook.agenda) ? memo.outlook.agenda.map(x => Object.assign({}, x, {outlook: true})) : [];
    return AG0.concat(SEM0, ol, p.ajouts.map(x => Object.assign({}, x, {main: true})))
      .filter(e => !p.suppr.includes(e.id))
      .map(e => p.modifs[e.id] ? Object.assign({}, e, p.modifs[e.id], {modifie: true}) : e)
      .filter(e => DATE_OK(e.date))
      .sort((a, b) => (a.date + (a.heure || "")).localeCompare(b.date + (b.heure || "")));
  }
  // la semaine de l'Accueil suit l'agenda : un rendez-vous ajouté avec un client dans les 7 jours y arrive, confirmation prête
  function majSemaine() {
    const s = agendaTout().filter(e => e.source !== "mail" && e.contact && C[e.contact] && joursDe(e.date) >= 0 && joursDe(e.date) <= 7).map(e => {
      const o = SEM0.find(x => x.id === e.id), garde = o && !e.modifie;
      return Object.assign({}, e, {quand: garde ? o.quand : QUAND(e.date, e.heure), confirmation: garde ? o.confirmation : confirmation(e)}); });
    if (E.semaine) E.semaine.splice(0, E.semaine.length, ...s); else E.semaine = s;
    if (!PRET && E.sources) E.sources.rendez_vous = agendaTout().filter(e => e.source !== "mail").length;
  }
  // l'historique de la fiche client garde aussi les rendez-vous notés ici
  function majHistoriques() {
    E.contacts.forEach(c => { if (Array.isArray(c.historique)) c.historique = c.historique.filter(h => !h._ag); });
    agendaTout().filter(e => (e.main || e.outlook) && e.contact && C[e.contact]).forEach(e => { const c = C[e.contact];
      c.historique = (c.historique || []).concat([{_ag: true, date: e.date, heure: e.heure || "", source: "agenda", titre: e.titre, texte: e.lieu || "Rendez-vous noté dans l'agenda"}])
        .sort((a, b) => (a.date + (a.heure || "")).localeCompare(b.date + (b.heure || ""))); });
  }
  let filtreAg = "tout";
  const lundiDe = d => { const x = d12(d); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x.toISOString().slice(0, 10); };
  function ligneEvt(e) {
    const mail = e.source === "mail", c = e.contact && C[e.contact];
    const tag = c ? `<button class="tag vert" style="border:0;cursor:pointer" data-fiche="${esc(c.id)}" title="Ouvrir la fiche de ${esc(c.nom)}">fiche : ${esc(c.nom)}</button>` : mail ? `<span class="tag gris">sans fiche client</span>` : "";
    const marque = e.main ? `<span class="tag">ajouté ici</span>` : e.modifie ? `<span class="tag">modifié ici</span>` : e.outlook ? `<span class="tag gris">${e.propose ? "lu dans un mail" : "Outlook"}</span>` : "";
    const corps = `<span class="evt-ico" aria-hidden="true">${svg(mail ? "mail" : "agenda", 1.9)}</span><span class="h">${esc(e.heure || "")}</span><div style="min-width:0;flex:1"><b>${esc(e.titre)}</b>${e.lieu ? `<div class="l">${esc(e.lieu)}</div>` : ""}</div>${marque}${tag}`;
    return mail ? `<div class="evt mail${c ? "" : " ignore"}">${corps}</div>`
      : `<div class="evt evt-m${c ? "" : " ignore"}" role="button" tabindex="0" data-rdv="${esc(e.id)}" aria-label="Modifier : ${esc(e.titre)}, ${esc(FR_DATE(e.date))}${e.heure ? " à " + esc(e.heure) : ""}">${corps}<span class="evt-crayon" aria-hidden="true">${CRAYON}</span></div>`;
  }
  const CRAYON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m14 6 4 4"/></svg>`;
  function blocJours(l) {
    const j = {}; l.forEach(e => (j[e.date] = j[e.date] || []).push(e));
    return Object.entries(j).map(([d, evs]) => `<div class="jour-a"><div class="dt"><b>${esc(d12(d).getDate())}</b>${esc(d12(d).toLocaleDateString("fr-BE", {weekday: "short", month: "short"}))}</div><div>${evs.map(ligneEvt).join("")}</div></div>`).join("");
  }
  RENDUS.agenda = () => {
    majSemaine();
    const tout = agendaTout().filter(e => filtreAg === "tout" || (filtreAg === "mail" ? e.source === "mail" : e.source !== "mail"));
    const avenir = tout.filter(e => joursDe(e.date) >= 0), passe = tout.filter(e => joursDe(e.date) < 0).reverse();
    const sem = {}; passe.forEach(e => (sem[lundiDe(e.date)] = sem[lundiDe(e.date)] || []).push(e));
    const nRdv = agendaTout().filter(e => e.source !== "mail").length, nMail = agendaTout().filter(e => e.source === "mail").length;
    $("#vue-agenda").innerHTML = `<div class="ag-tete"><div><h1>Ton agenda, relié à tes clients</h1>
      <p class="sous">${PRET ? "Note tes rendez-vous : chaque client les retrouve dans sa fiche, ta semaine à l'Accueil. Au branchement, Outlook suit."
        : "Tes rendez-vous Outlook et tes mails info@ arrivent chaque nuit dans la bonne fiche. Ajoute, déplace, annule : Outlook suit."}</p></div>
      <button class="btn plein" data-rdv-nouveau>${svg("plus", 2)}Nouveau rendez-vous</button></div>
      ${pastillesOutlook()}
      <div class="outils"><div class="puces" role="group" aria-label="Afficher">${[["tout", "Tout"], ["rdv", `Rendez-vous · ${nRdv}`], ["mail", `Mails · ${nMail}`]].map(([k, t]) => `<button data-filtre-ag="${k}" aria-pressed="${filtreAg === k}">${esc(t)}</button>`).join("")}</div></div>
      <section class="semaine" aria-labelledby="ag-t-venir"><h2 id="ag-t-venir" style="margin:0 0 6px">À venir <small>${avenir.length ? avenir.length + " entrée" + (avenir.length > 1 ? "s" : "") : "rien de prévu"}</small></h2>
        ${avenir.length ? blocJours(avenir) : `<div class="vide-ag">${svg("agenda", 1.6)}<div><b>Rien de prévu pour l'instant.</b><p>Ajoute ta prochaine visite : le client reçoit sa confirmation prête, et la visite s'affiche dans ta semaine.</p><button class="btn plein" data-rdv-nouveau>${svg("plus", 2)}Nouveau rendez-vous</button></div></div>`}</section>
      ${Object.entries(sem).map(([s, l]) => `<section class="semaine"><h2 style="margin:0 0 6px">Semaine du ${esc(d12(s).toLocaleDateString("fr-BE", {day: "numeric", month: "long"}))} <small>${l.length} entrée${l.length > 1 ? "s" : ""}</small></h2>${blocJours(l)}</section>`).join("")}`;
  };
  function joursVite() {   // « Aujourd'hui », « Demain », puis les jours suivants (sans le dimanche)
    const d0 = d12(E.agence.date_reference), iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const l = [[iso(d0), "Aujourd'hui"]];
    for (let i = 1; l.length < 6 && i < 10; i++) { const d = new Date(d0); d.setDate(d0.getDate() + i); if (d.getDay() === 0) continue;
      l.push([iso(d), (i === 1 ? "Demain, " : "") + d.toLocaleDateString("fr-BE", {weekday: i === 1 ? "short" : "long", day: "numeric"})]); }
    return l.map(([d, t]) => [d, t[0].toUpperCase() + t.slice(1)]);
  }
  function modaleRdv(id, pour) {
    const e = id ? agendaTout().find(x => x.id === id) : null; if (id && !e) return;
    const v = e || {date: E.agence.date_reference, heure: "10:00", titre: pour && C[pour] ? "Visite avec " + C[pour].nom : "", lieu: "", contact: pour && C[pour] ? pour : "", bien: ""};
    const clients = E.contacts.slice().sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
    const biens = E.biens.slice().sort((a, b) => a.commune.localeCompare(b.commune, "fr"));
    $("#modale-in").innerHTML = `<h3 id="modale-titre" class="m-titre">${e ? "Modifier le rendez-vous" : "Nouveau rendez-vous"}</h3>
      <p class="note" style="margin-top:4px">${PRET ? "Gardé sur cet appareil. Au branchement, il s'ajoute aussi dans ton agenda Outlook." : "Il s'ajoute aussi à ton agenda Outlook."}</p>
      <form class="form" id="form-rdv" novalidate>
        <label>Quoi<input name="titre" autocomplete="off" maxlength="120" value="${esc(v.titre)}" placeholder="ex. Visite entrepôt Jumet avec M. Lambert"></label>
        <div class="jours-vite" role="group" aria-label="Date en un geste">${joursVite().map(([d, t]) => `<button type="button" class="puce-j" data-jour="${d}" aria-pressed="${d === v.date}">${esc(t)}</button>`).join("")}</div>
        <div class="f-duo"><label>Date<input name="date" type="date" value="${esc(v.date)}" required></label><label>Heure<input name="heure" type="time" value="${esc(v.heure || "")}" step="300"></label></div>
        <label>Avec quel client<select name="contact"><option value="">Pas de client (rendez-vous perso, collègue…)</option>${clients.map(c => `<option value="${esc(c.id)}"${c.id === v.contact ? " selected" : ""}>${esc(c.nom)}${c.societe ? " · " + esc(c.societe) : ""}</option>`).join("")}</select></label>
        <label><span>Quel bien <span class="opt">facultatif</span></span><select name="bien"><option value="">Aucun bien précis</option>${biens.map(b => `<option value="${esc(b.id)}"${b.id === v.bien ? " selected" : ""}>${esc(titreB(b.titre))} · ${esc(b.commune)}</option>`).join("")}</select></label>
        <label><span>Où <span class="opt">facultatif</span></span><input name="lieu" autocomplete="off" maxlength="160" value="${esc(v.lieu || "")}" placeholder="adresse, ou « à l'agence »"></label>
        <div class="err" id="err-rdv" role="alert"></div>
        <div class="actions" style="margin-top:2px"><button class="btn plein" type="submit">${e ? "Enregistrer" : "Ajouter à l'agenda"}</button><button class="btn" type="button" data-fermer-modale>Annuler</button>${e ? `<button class="btn suppr" type="button" data-rdv-suppr="${esc(e.id)}">Supprimer</button>` : ""}</div></form>`;
    ouvrir("#modale"); const f = $("#form-rdv"); const puces = () => f.querySelectorAll(".puce-j");
    f.addEventListener("input", () => { $("#err-rdv").textContent = ""; puces().forEach(b => b.setAttribute("aria-pressed", String(b.dataset.jour === f.date.value))); }); f.titre.focus();
    f.addEventListener("click", ev => { const j = ev.target.closest(".puce-j"); if (!j) return; f.date.value = j.dataset.jour; puces().forEach(b => b.setAttribute("aria-pressed", String(b === j))); });
    f.bien.addEventListener("change", () => { const b = B[f.bien.value]; if (b && !f.lieu.value.trim()) f.lieu.value = [b.rue, ((b.code_postal || "") + " " + b.commune).trim()].filter(Boolean).join(", "); });
    f.addEventListener("submit", ev => { ev.preventDefault();
      const titre = f.titre.value.trim().replace(/\s+/g, " "), date = f.date.value, heure = f.heure.value;
      const err = m => { $("#err-rdv").textContent = m; };
      if (!titre) { err("Écris en deux mots de quoi il s'agit (ex. « Visite entrepôt Jumet »)."); f.titre.focus(); return; }
      if (!DATE_OK(date)) { err("Choisis une date."); f.date.focus(); return; }
      if (heure && !HEURE_OK(heure)) { err("L'heure doit s'écrire comme 14:30."); f.heure.focus(); return; }
      const champs = {titre, date, heure, lieu: f.lieu.value.trim(), contact: f.contact.value, bien: f.bien.value, source: "agenda"};
      const p = pile("agenda");
      if (e && e.main) p.ajouts = p.ajouts.map(x => x.id === e.id ? Object.assign({}, x, champs) : x);
      else if (e) p.modifs[e.id] = champs;
      else p.ajouts.push(Object.assign({id: uid("rdv-")}, champs));
      garder(); majSemaine(); majHistoriques(); fermerTout(false, false); RENDUS.agenda(); rendreMenu(vueActive);
      toast(e ? "Rendez-vous mis à jour" : `Ajouté à ton agenda${champs.contact ? " et à la fiche de " + C[champs.contact].nom : ""}`);
      if (!e && pour && C[pour]) setTimeout(() => ouvrirFiche(pour), 60);
    });
  }
  function supprimerRdv(id) {
    const p = pile("agenda"), avant = JSON.stringify(p);
    const e = agendaTout().find(x => x.id === id); if (!e) return;
    if (e.main) p.ajouts = p.ajouts.filter(x => x.id !== id); else if (!p.suppr.includes(id)) p.suppr.push(id);
    garder(); majSemaine(); majHistoriques(); fermerTout(false, false); RENDUS.agenda(); rendreMenu(vueActive);
    toast("Rendez-vous supprimé", ["Annuler", () => { memo.agenda = JSON.parse(avant); garder(); majSemaine(); majHistoriques(); if (vueActive === "agenda") RENDUS.agenda(); }]);
  }
  // la visite de l'Accueil : la note dit d'où elle vient
  const visiteOrigine = modaleVisite;
  modaleVisite = function (i) { visiteOrigine(i); const v = (E.semaine || [])[i]; const n = $("#modale-in .note");
    if (n && v && (v.main || PRET)) n.innerHTML = n.innerHTML.replace("Lue dans ton agenda Outlook", "Dans ton agenda"); };

  /* =====================================================================  ÉCHÉANCES */
  const QUOI = ["indexation", "révision du loyer", "renouvellement", "renon / préavis", "fin du bail", "enregistrement", "garantie locative", "autre"];
  const propre = t => String(t || "").replace(/\s*\((fictif|fictive)\)/gi, "").split(/,\s*/).filter(x => !/fictif|fictive/i.test(x)).join(", ");
  (E.baux || []).forEach(b => { b.locataire = propre(b.locataire); b.bien = propre(b.bien); });
  const BX = Object.fromEntries((E.baux || []).map(b => [b.id, b]));
  const ECH0 = (E.baux_a_faire || []).map((x, i) => ({id: "ech-" + i, quoi: x.quoi, locataire: BX[x.bail] ? BX[x.bail].locataire : "", bien: BX[x.bail] ? BX[x.bail].bien : "", du: x.du, au: x.au, texte: x.texte, bail: x.bail}));
  const statutEch = x => { const j = joursDe(x.au); return j < 0 ? "en retard" : (x.du && joursDe(x.du) <= 0) || j <= 30 ? "en cours" : "bientôt"; };
  function echTout() {
    const p = pile("echeances");
    return ECH0.concat(p.ajouts.map(x => Object.assign({}, x, {main: true}))).filter(x => !p.suppr.includes(x.id))
      .map(x => p.modifs[x.id] ? Object.assign({}, x, p.modifs[x.id], {modifie: true}) : x).filter(x => DATE_OK(x.au))
      .map(x => Object.assign(x, {jours: joursDe(x.au), statut: statutEch(x)})).sort((a, b) => a.au.localeCompare(b.au));
  }
  // l'Accueil et le menu lisent E.baux_a_faire : on le tient à jour
  function majEch() { const l = echTout(); if (E.baux_a_faire) E.baux_a_faire.splice(0, E.baux_a_faire.length, ...l); else E.baux_a_faire = l; }
  RENDUS.baux = () => {
    majEch();
    const A = E.baux_a_faire, enCours = A.filter(x => x.statut === "en cours" || x.statut === "en retard").length;
    const tete = x => x.statut === "en retard" ? `${-x.jours} j de retard` : x.jours === 0 ? "aujourd'hui" : "J-" + x.jours;
    $("#vue-baux").innerHTML = `<div class="ag-tete"><div><h1>${enCours ? `${enCours} échéance${enCours > 1 ? "s" : ""} à traiter` : "Aucune échéance urgente"}</h1>
      <p class="sous">Indexations, renons, renouvellements : l'outil te prévient à temps. Ajoute, déplace ou supprime une échéance.</p></div>
      <button class="btn plein" data-ech-nouveau>${svg("plus", 2)}Nouvelle échéance</button></div>
      ${A.length ? `<div class="frise surface">${A.map(x => `<div class="ech ech-m${x.statut !== "bientôt" ? " en-cours" : ""}" role="button" tabindex="0" data-ech="${esc(x.id)}" aria-label="Modifier : ${esc(x.quoi)}${x.locataire ? ", " + esc(x.locataire) : ""}">
        <div class="j">${esc(tete(x))}<small>${x.du && joursDe(x.du) > 0 ? "à partir du " + esc(FR_DATE(x.du)) : "limite " + esc(FR_DATE(x.au))}</small></div>
        <div style="min-width:0"><b>${esc(x.quoi[0].toUpperCase() + x.quoi.slice(1))}${x.locataire ? " · " + esc(x.locataire) : ""}</b><span class="soc">${esc([x.texte, x.bien].filter(Boolean).join(" · "))}</span></div>
        <span class="ech-d"><span class="tag ${x.statut === "bientôt" ? "gris" : x.statut === "en retard" ? "stop" : "appel"}">${esc(x.statut)}</span><span class="evt-crayon" aria-hidden="true">${CRAYON}</span></span></div>`).join("")}</div>`
        : `<div class="vide-ag">${svg("baux", 1.6)}<div><b>Aucune échéance notée.</b><p>Ajoute la prochaine indexation ou le prochain renon : l'outil te le rappelle ici et à l'Accueil, 4 mois à l'avance.</p><button class="btn plein" data-ech-nouveau>${svg("plus", 2)}Nouvelle échéance</button></div></div>`}
      ${(E.baux || []).length ? `<h2>Tous les baux <small>${E.baux.length} baux d'exemple</small></h2>
      <div style="overflow-x:auto"><table class="tab"><thead><tr><th>Locataire</th><th>Bien</th><th>Régime</th><th>Début</th><th class="n">Loyer</th></tr></thead><tbody>${E.baux.map(b => `<tr><td>${esc(b.locataire)}</td><td data-l="Bien">${esc(b.bien)}</td><td data-l="Régime">${esc(b.regime)}</td><td data-l="Début">${esc(FR_DATE(b.debut))}</td><td class="n" data-l="Loyer">${eur(b.loyer)}</td></tr>`).join("")}</tbody></table></div>` : ""}
      <p class="note" style="margin-top:12px">Loi de 1951 : commerce de détail et artisan qui reçoit du public. Entrepôts et bureaux : en principe droit commun, à valider avec un juriste. L'outil range des dates, il ne donne pas d'avis juridique.</p>`;
  };
  function modaleEch(id) {
    const x = id ? echTout().find(y => y.id === id) : null; if (id && !x) return;
    const v = x || {quoi: "indexation", locataire: "", bien: "", du: "", au: "", texte: ""};
    const autre = !QUOI.includes(v.quoi);
    $("#modale-in").innerHTML = `<h3 id="modale-titre" class="m-titre">${x ? "Modifier l'échéance" : "Nouvelle échéance"}</h3>
      <p class="note" style="margin-top:4px">${PRET ? "Gardée sur cet appareil." : "Démo : gardée dans ce navigateur."} Elle remonte à l'Accueil dès qu'elle approche.</p>
      <form class="form" id="form-ech" novalidate>
        <label>Quoi<select name="quoi">${QUOI.map(q => `<option value="${esc(q)}"${(autre ? "autre" : v.quoi) === q ? " selected" : ""}>${esc(q[0].toUpperCase() + q.slice(1))}</option>`).join("")}</select></label>
        <label class="quoi-autre"${autre ? "" : " hidden"}>Précise<input name="quoi_autre" maxlength="60" autocomplete="off" value="${autre ? esc(v.quoi) : ""}" placeholder="ex. état des lieux de sortie"></label>
        <label>Locataire<input name="locataire" maxlength="80" autocomplete="off" value="${esc(v.locataire)}" placeholder="ex. Boulangerie Delvaux"></label>
        <label>Bien<input name="bien" maxlength="120" autocomplete="off" list="cp-biens" value="${esc(v.bien)}" placeholder="choisis un de tes biens ou écris l'adresse"><datalist id="cp-biens">${E.biens.map(b => `<option value="${esc(titreB(b.titre) + " · " + b.commune)}"></option>`).join("")}</datalist></label>
        <div class="f-duo"><label>À faire avant le<input name="au" type="date" value="${esc(v.au)}" required></label><label><span>À partir du <span class="opt">facultatif</span></span><input name="du" type="date" value="${esc(v.du || "")}"></label></div>
        <label><span>Note <span class="opt">facultatif</span></span><textarea name="texte" maxlength="240" placeholder="ex. indice santé de novembre, courrier au locataire">${esc(v.texte || "")}</textarea></label>
        <div class="err" id="err-ech" role="alert"></div>
        <div class="actions" style="margin-top:2px"><button class="btn plein" type="submit">${x ? "Enregistrer" : "Ajouter l'échéance"}</button><button class="btn" type="button" data-fermer-modale>Annuler</button>${x ? `<button class="btn suppr" type="button" data-ech-suppr="${esc(x.id)}">Supprimer</button>` : ""}</div></form>`;
    ouvrir("#modale"); const f = $("#form-ech"); f.addEventListener("input", () => { $("#err-ech").textContent = ""; }); f.quoi.focus();
    f.quoi.addEventListener("change", () => { const a = f.quoi.value === "autre"; $(".quoi-autre").hidden = !a; if (a) f.quoi_autre.focus(); });
    f.addEventListener("submit", ev => { ev.preventDefault();
      const err = m => { $("#err-ech").textContent = m; };
      const quoi = f.quoi.value === "autre" ? f.quoi_autre.value.trim().replace(/\s+/g, " ").toLowerCase() : f.quoi.value;
      if (!quoi) { err("Précise de quelle échéance il s'agit."); f.quoi_autre.focus(); return; }
      if (!DATE_OK(f.au.value)) { err("Choisis la date limite."); f.au.focus(); return; }
      if (f.du.value && (!DATE_OK(f.du.value) || f.du.value > f.au.value)) { err("« À partir du » doit tomber avant la date limite."); f.du.focus(); return; }
      const champs = {quoi, locataire: f.locataire.value.trim(), bien: f.bien.value.trim(), au: f.au.value, du: f.du.value, texte: f.texte.value.trim()};
      const p = pile("echeances");
      if (x && x.main) p.ajouts = p.ajouts.map(y => y.id === x.id ? Object.assign({}, y, champs) : y);
      else if (x) p.modifs[x.id] = champs;
      else p.ajouts.push(Object.assign({id: uid("ech-m-")}, champs));
      garder(); majEch(); fermerTout(false, false); RENDUS.baux(); rendreMenu(vueActive);
      toast(x ? "Échéance mise à jour" : "Échéance ajoutée : tu seras prévenu à temps");
    });
  }
  function supprimerEch(id) {
    const p = pile("echeances"), avant = JSON.stringify(p), x = echTout().find(y => y.id === id); if (!x) return;
    if (x.main) p.ajouts = p.ajouts.filter(y => y.id !== id); else if (!p.suppr.includes(id)) p.suppr.push(id);
    garder(); majEch(); fermerTout(false, false); RENDUS.baux(); rendreMenu(vueActive);
    toast("Échéance supprimée", ["Annuler", () => { memo.echeances = JSON.parse(avant); garder(); majEch(); if (vueActive === "baux") RENDUS.baux(); rendreMenu(vueActive); }]);
  }

  /* =====================================================================  ANNONCES */
  const T = {
    type: {fr: {"entrepôt": "Entrepôt", "commerce": "Commerce", "bureau": "Bureaux", "terrain": "Terrain", "maison": "Maison", "appartement": "Appartement", "immeuble de rapport": "Immeuble de rapport"},
      nl: {"entrepôt": "Magazijn", "commerce": "Handelspand", "bureau": "Kantoorruimte", "terrain": "Bouwgrond", "maison": "Woning", "appartement": "Appartement", "immeuble de rapport": "Opbrengsteigendom"},
      en: {"entrepôt": "Warehouse", "commerce": "Retail space", "bureau": "Office space", "terrain": "Plot of land", "maison": "House", "appartement": "Apartment", "immeuble de rapport": "Income property"}},
    accroche: {fr: {"entrepôt": "Pour du stockage, un atelier ou une activité logistique.", "commerce": "Une vitrine pour votre commerce ou votre showroom.", "bureau": "Des bureaux pour installer votre équipe.", "terrain": "Un terrain pour votre projet.", "maison": "Une maison à découvrir à {c}.", "appartement": "Un appartement à découvrir à {c}.", "immeuble de rapport": "Un immeuble de rapport, à étudier pour un investissement."},
      nl: {"entrepôt": "Geschikt voor opslag, een werkplaats of logistiek.", "commerce": "Een zichtbare ruimte voor uw winkel of showroom.", "bureau": "Kantoorruimte om uw team te huisvesten.", "terrain": "Een perceel voor uw project.", "maison": "Een woning in {c}.", "appartement": "Een appartement in {c}.", "immeuble de rapport": "Een opbrengsteigendom, interessant voor investeerders."},
      en: {"entrepôt": "Suited to storage, a workshop or logistics.", "commerce": "A shopfront for your store or showroom.", "bureau": "Office space to house your team.", "terrain": "A plot for your project.", "maison": "A house in {c}.", "appartement": "An apartment in {c}.", "immeuble de rapport": "An income property for investors."}},
    op: {fr: {louer: "à louer", vendre: "à vendre"}, nl: {louer: "te huur", vendre: "te koop"}, en: {louer: "for rent", vendre: "for sale"}},
    a: {fr: "à", nl: "in", en: "in"},
    surface: {fr: "Surface", nl: "Oppervlakte", en: "Floor area"},
    hauteur: {fr: "Hauteur libre", nl: "Vrije hoogte", en: "Clear height"}, quais: {fr: "Quais de chargement", nl: "Laadkades", en: "Loading docks"},
    triphase: {fr: "Électricité triphasée", nl: "Driefasige stroom", en: "Three-phase power"}, charge: {fr: "Charge au sol", nl: "Vloerbelasting", en: "Floor load"},
    parking: {fr: "Places de parking", nl: "Parkeerplaatsen", en: "Parking spaces"}, chambres: {fr: "Chambres", nl: "Slaapkamers", en: "Bedrooms"},
    porte: {fr: "Porte", nl: "Poort", en: "Door"}, sect: {fr: "Porte sectionnelle", nl: "Sectionaalpoort", en: "Sectional door"},
    prixL: {fr: "Loyer", nl: "Huurprijs", en: "Rent"}, prixV: {fr: "Prix", nl: "Prijs", en: "Price"}, mois: {fr: "/mois", nl: "/maand", en: "/month"},
    demande: {fr: "prix sur demande", nl: "prijs op aanvraag", en: "price on request"}, offre: {fr: "offre à partir de", nl: "bod vanaf", en: "offers from"},
    precompte: {fr: "précompte immobilier", nl: "onroerende voorheffing", en: "property tax"}, adresse: {fr: "Adresse", nl: "Adres", en: "Address"},
    contact: {fr: "Visites et renseignements", nl: "Bezoek en info", en: "Viewings and information"}
  };
  const montant = (n, l) => l === "en" ? "€" + Math.round(n).toLocaleString("en-GB") : l === "nl" ? "€ " + Math.round(n).toLocaleString("nl-BE") : eur(n);
  function prixLangue(b, l) {
    if (!b.prix) return T.demande[l];
    const base = (/offre/i.test(b.prix_texte || "") ? T.offre[l] + " " : "") + montant(b.prix, l) + (b.operation === "louer" ? T.mois[l] : "");
    return base + (b.precompte ? ` + ${T.precompte[l]} ${montant(b.precompte, l)}` : "");
  }
  function ecrireAnnonce(b, forts) {
    const tech = Object.assign({}, b.tech || {}, Object.fromEntries(Object.entries(b.tech_site || {}).map(([k, v]) => [k, v.valeur])), (memo.tech && memo.tech[b.id]) || {});
    const out = {};
    for (const l of ["fr", "nl", "en"]) {
      const type = T.type[l][b.type] || T.type[l]["entrepôt"], com = b.commune || "";
      const titre = `${type}${b.surface ? (l === "fr" ? " de " : l === "nl" ? " van " : " of ") + b.surface + " m²" : ""} ${T.op[l][b.operation] || ""} ${com ? T.a[l] + " " + com : ""}`.replace(/\s+/g, " ").trim() + ` – ${prixLangue(b, l)}`;
      const pts = [];
      if (b.surface) pts.push(`${T.surface[l]} : ${b.surface} m²`.replace(" :", l === "fr" ? " :" : ":"));
      if (tech.hauteur) pts.push(`${T.hauteur[l]}${l === "fr" ? " : " : ": "}${String(tech.hauteur).replace(".", l === "en" ? "." : ",")} m`);
      if (tech.quais) pts.push(`${T.quais[l]}${l === "fr" ? " : " : ": "}${tech.quais}`);
      if (tech.porte) { const n = String(tech.porte).match(/\d+(?:[,.]\d+)?/g) || [], dims = n.length >= 3 ? ` ${n[n.length - 2]} × ${n[n.length - 1]} m` : "";
        pts.push(l === "fr" ? String(tech.porte).replace(/^./, x => x.toUpperCase()) : (/sectionn/i.test(tech.porte) ? T.sect[l] : T.porte[l]) + dims); }
      if (tech.triphase) pts.push(T.triphase[l] + " (3×400 V)");
      if (tech.charge) pts.push(`${T.charge[l]}${l === "fr" ? " : " : ": "}${tech.charge}`);
      if (tech.parking) pts.push(`${T.parking[l]}${l === "fr" ? " : " : ": "}${tech.parking}`);
      if (b.chambres) pts.push(`${T.chambres[l]}${l === "fr" ? " : " : ": "}${b.chambres}`);
      if (l === "fr") (forts || []).forEach(x => pts.push(x));
      const adr = [b.rue, ((b.code_postal || "") + " " + com).trim()].filter(Boolean).join(", ");
      out[l] = `${titre}\n\n${T.accroche[l][b.type] ? T.accroche[l][b.type].replace("{c}", com) : ""}\n\n${pts.map(x => "• " + x).join("\n")}\n\n${b.operation === "vendre" ? T.prixV[l] : T.prixL[l]}${l === "fr" ? " : " : ": "}${prixLangue(b, l)}${adr ? `\n${T.adresse[l]}${l === "fr" ? " : " : ": "}${adr}` : ""}\n\n${T.contact[l]}${l === "fr" ? " : " : ": "}Benjamin Fanuel · 071/159.158 · ${MAIL_AGENCE}`.replace(/\n{3,}/g, "\n\n");
    }
    return out;
  }
  const LANGUES = [["fr", "Français"], ["nl", "Nederlands"], ["en", "English"]];
  const annMemo = () => { if (!Array.isArray(memo.annonces)) memo.annonces = []; return memo.annonces; };
  function annoncesTout() {
    const l = annMemo().slice().reverse();
    const ex = E.annonce && E.biens.find(x => x.titre === E.annonce.bien_titre);
    if (ex && !memo.annonce_ex_suppr) l.push({id: "exemple", bien: ex.id, titre: titreB(ex.titre) + " · " + ex.commune, cree: null, textes: Object.fromEntries(E.annonce.versions.filter(v => ["fr", "nl", "en"].includes(v.id)).map(v => [v.id, v.id === "fr" ? fmtMontants(v.texte) : v.texte])), origine: (E.annonce.versions.find(v => v.id === "origine") || {}).texte, exemple: true});
    return l;
  }
  let annChoisie = null, langueAnn = "fr", retouche = false;
  RENDUS.annonces = () => {
    const L = annoncesTout(); if (!L.find(a => a.id === annChoisie)) annChoisie = L[0] ? L[0].id : null;
    const a = L.find(x => x.id === annChoisie), b = a && a.bien && B[a.bien];
    const langues = a && a.origine ? [["origine", "Ton annonce actuelle"]].concat(LANGUES) : LANGUES;
    if (a && !langues.some(([k]) => k === langueAnn)) langueAnn = "fr";
    const texte = a ? (langueAnn === "origine" ? a.origine : (a.textes[langueAnn] || "")) : "";
    const publier = PRET ? `<button class="btn" disabled aria-disabled="true" title="La publication automatique arrive avec les portails">Publier · en chantier</button>`
      : `<button class="btn" data-modale="publier">Publier sur Immoweb, Facebook…</button>`;
    $("#vue-annonces").innerHTML = `<div class="ag-tete"><div><h1>Une annonce, trois langues</h1>
      <p class="sous">Choisis un bien : l'annonce s'écrit en français, néerlandais et anglais, prête à coller sur Immoweb, ton site ou Facebook.</p></div>
      <button class="btn plein" data-ann-nouveau>${svg("plus", 2)}Créer une annonce</button></div>
      ${a ? `<div class="ann">
        <div class="ann-l surface" role="list" aria-label="Tes annonces">${L.map(x => { const bx = x.bien && B[x.bien]; return `<button class="rang${x.id === annChoisie ? " choisi" : ""}" role="listitem" data-ann="${esc(x.id)}" aria-current="${x.id === annChoisie}">${bx ? `<img class="ann-ph" src="${photo(bx)}" alt="" loading="lazy">` : `<span class="avatar ico-rang" aria-hidden="true">${svg("annonces", 1.9)}</span>`}<span class="t"><b>${esc(x.titre)}</b><span class="s">${x.exemple ? "exemple de la démo" : "créée le " + esc(FR_DATE(x.cree).slice(0, 5))} · 3 langues</span></span></button>`; }).join("")}</div>
        <div class="carte apparait ann-e">
          <div class="outils" style="margin-bottom:12px"><div class="puces" role="group" aria-label="Version">${langues.map(([k, t]) => `<button data-ann-langue="${k}" aria-pressed="${k === langueAnn}">${esc(t)}</button>`).join("")}</div></div>
          ${retouche && langueAnn !== "origine" ? `<textarea class="ann-txt" id="ann-txt" aria-label="Texte de l'annonce">${esc(texte)}</textarea>
            <div class="actions"><button class="btn plein" data-ann-garder>Enregistrer le texte</button><button class="btn" data-ann-annuler>Annuler</button></div>`
          : `<pre class="texte">${esc(texte)}</pre>
            <div class="actions"><button class="btn plein" id="copier-annonce">Copier</button>${langueAnn !== "origine" ? `<button class="btn" data-ann-retoucher>${CRAYON}Retoucher</button>` : ""}${publier}${!a.exemple ? `<button class="btn suppr" data-ann-suppr="${esc(a.id)}">Supprimer</button>` : ""}</div>`}
          ${a.forts && ["nl", "en"].includes(langueAnn) ? `<p class="note ann-forts">Tes ${a.forts > 1 ? a.forts + " points forts sont" : "point fort est"} dans la version française : « Retoucher » pour ${a.forts > 1 ? "les ajouter" : "l'ajouter"} ici, traduit${a.forts > 1 ? "s" : ""}.</p>` : ""}<div class="note">${a.exemple ? esc(E.annonce.source) : "Écrite à partir de ta fiche du bien (annonce relevée sur ton site et ta dictée). Relis avant de publier."}${PRET ? " Publication automatique : en chantier, avec les portails." : ""}</div>
          ${b ? `<button class="ann-bien" data-bien="${esc(b.id)}"><img src="${photo(b)}" alt="" loading="lazy"><span><b>${esc(titreB(b.titre))}</b><span class="soc">${esc(b.commune)} · ${esc(prixCourt(b))}</span></span></button>` : ""}
        </div></div>`
      : `<div class="vide-ag">${svg("annonces", 1.6)}<div><b>Pas encore d'annonce.</b><p>Immoweb affiche « pas de traduction anglaise » sur tes biens. Choisis un bien : l'annonce s'écrit en trois langues avec sa surface, son prix et sa fiche technique.</p><button class="btn plein" data-ann-nouveau>${svg("plus", 2)}Créer une annonce</button></div></div>`}`;
    $("#copier-annonce")?.addEventListener("click", () => copier(texte, "Annonce copiée : colle-la sur Immoweb, ton site ou Facebook"));
    if (retouche) $("#ann-txt")?.focus();
  };
  function modaleAnnonce() {
    const groupes = [["À louer", "louer"], ["À vendre", "vendre"]];
    $("#modale-in").innerHTML = `<h3 id="modale-titre" class="m-titre">Créer une annonce</h3>
      <p class="note" style="margin-top:4px">Écrite en français, néerlandais et anglais avec les vrais chiffres du bien. Tu relis avant de publier.</p>
      <form class="form" id="form-ann" novalidate>
        <div class="puces" role="group" aria-label="Point de départ"><button type="button" data-ann-depart="bien" aria-pressed="true">Un de mes biens</button><button type="button" data-ann-depart="zero" aria-pressed="false">Un nouveau bien</button></div>
        <div class="dep-bien"><label>Le bien<select name="bien">${groupes.map(([g, op]) => `<optgroup label="${g}">${E.biens.filter(b => b.operation === op).map(b => `<option value="${esc(b.id)}">${esc(titreB(b.titre))} · ${esc(b.commune)}</option>`).join("")}</optgroup>`).join("")}</select></label></div>
        <div class="dep-zero" hidden>
          <div class="f-duo"><label>Type<select name="type">${Object.entries(T.type.fr).map(([k, t]) => `<option value="${esc(k)}">${esc(t)}</option>`).join("")}</select></label>
            <label>Opération<select name="operation"><option value="louer">À louer</option><option value="vendre">À vendre</option></select></label></div>
          <div class="f-duo"><label>Commune<input name="commune" autocomplete="off" list="cp-communes" maxlength="60" placeholder="ex. Gosselies"><datalist id="cp-communes">${COMMUNES.map(c => `<option value="${esc(c)}"></option>`).join("")}</datalist></label>
            <label>Surface (m²)<input name="surface" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="ex. 420"></label></div>
          <div class="f-duo"><label>Prix ou loyer (€)<input name="prix" inputmode="numeric" maxlength="10" autocomplete="off" placeholder="ex. 2500"></label>
            <label><span>Rue <span class="opt">facultatif</span></span><input name="rue" maxlength="80" autocomplete="off"></label></div>
        </div>
        <label><span>Points forts <span class="opt">un par ligne, facultatif</span></span><textarea name="forts" maxlength="400" placeholder="ex. accès direct au ring R3&#10;libre tout de suite"></textarea></label>
        <div class="err" id="err-ann" role="alert"></div>
        <div class="actions" style="margin-top:2px"><button class="btn plein" type="submit">Écrire l'annonce</button><button class="btn" type="button" data-fermer-modale>Annuler</button></div></form>`;
    ouvrir("#modale"); const f = $("#form-ann"); f.addEventListener("input", () => { $("#err-ann").textContent = ""; }); let depart = "bien"; f.bien.focus();
    f.querySelectorAll("[data-ann-depart]").forEach(bt => bt.addEventListener("click", () => { depart = bt.dataset.annDepart;
      f.querySelectorAll("[data-ann-depart]").forEach(x => x.setAttribute("aria-pressed", String(x === bt)));
      f.querySelector(".dep-bien").hidden = depart !== "bien"; f.querySelector(".dep-zero").hidden = depart !== "zero"; (depart === "bien" ? f.bien : f.type).focus(); }));
    f.addEventListener("submit", ev => { ev.preventDefault();
      const err = m => { $("#err-ann").textContent = m; };
      const forts = f.forts.value.split("\n").map(x => x.trim().replace(/^[•\-*]\s*/, "")).filter(Boolean).slice(0, 8);
      let b, titre;
      if (depart === "bien") { b = B[f.bien.value]; if (!b) { err("Choisis un bien."); return; } titre = titreB(b.titre) + " · " + b.commune; }
      else {
        const commune = f.commune.value.trim().replace(/\s+/g, " "), surface = Number(f.surface.value.replace(/\s/g, "")), prix = Number(f.prix.value.replace(/[\s.€]/g, "").replace(",", "."));
        if (!commune) { err("Indique la commune."); f.commune.focus(); return; }
        if (f.surface.value.trim() && !(surface > 0 && surface < 1e6)) { err("La surface s'écrit en chiffres, ex. 420."); f.surface.focus(); return; }
        if (f.prix.value.trim() && !(prix > 0 && prix < 1e8)) { err("Le prix s'écrit en chiffres, ex. 2500."); f.prix.focus(); return; }
        b = {id: "", type: f.type.value, operation: f.operation.value, commune, surface: surface || null, prix: prix || null, rue: f.rue.value.trim()};
        titre = `${T.type.fr[b.type]}${b.surface ? " de " + b.surface + " m²" : ""} · ${commune}`;
      }
      const a = {id: uid("ann-"), bien: b.id || "", titre, cree: E.agence.date_reference, forts: forts.length, textes: ecrireAnnonce(b, forts)};
      annMemo().push(a); garder(); annChoisie = a.id; langueAnn = "fr"; retouche = false;
      fermerTout(false, false); RENDUS.annonces(); toast("Annonce écrite en trois langues : relis-la, puis copie");
      $("#vue-annonces .ann-e")?.scrollIntoView({behavior: LENT ? "smooth" : "auto", block: "nearest"});
    });
  }
  function garderTexte() {
    const t = $("#ann-txt"); if (!t) return;
    if (annChoisie === "exemple") { const L = annoncesTout(), a = L.find(x => x.id === "exemple"); const copie = {id: uid("ann-"), bien: a.bien, titre: a.titre, cree: E.agence.date_reference, textes: Object.assign({}, a.textes, {[langueAnn]: t.value})}; annMemo().push(copie); annChoisie = copie.id; }
    else { const a = annMemo().find(x => x.id === annChoisie); if (a) a.textes[langueAnn] = t.value; }
    garder(); retouche = false; RENDUS.annonces(); toast("Texte gardé");
  }
  function supprimerAnnonce(id) {
    const avant = JSON.stringify(annMemo()); memo.annonces = annMemo().filter(x => x.id !== id); garder(); annChoisie = null; RENDUS.annonces();
    toast("Annonce supprimée", ["Annuler", () => { memo.annonces = JSON.parse(avant); garder(); annChoisie = id; if (vueActive === "annonces") RENDUS.annonces(); }]);
  }

  /* =====================================================================  CONNECTEURS */
  const CNX = [
    {id: "outlook-agenda", nom: "Agenda Outlook", logo: "outlook", demo: "on", quoi: "Tes rendez-vous deviennent des fiches clients, et ceux que tu ajoutes ici partent dans ton Outlook.", dernier: "lu cette nuit à 3 h"},
    {id: "outlook-mail", nom: "Boîte " + MAIL_AGENCE, logo: "outlook", demo: "on", quoi: "Les demandes du site et d'Immoweb, et les mails de tes clients, rangés dans la bonne fiche.", dernier: "lue cette nuit à 3 h"},
    {id: "site", nom: "Ton site immobarkus.com", logo: "site", demo: "lu", quoi: "Tes 65 biens, photos, prix et fiches techniques.", dernier: "relevé le 24/11"},
    {id: "excel", nom: "Excel sur OneDrive", logo: "excel", demo: "off", quoi: "Ton fichier de gros clients et de baux, repris sans doublon."},
    {id: "immoweb", nom: "Immoweb", logo: "immoweb", demo: "off", quoi: "Chaque demande sur tes annonces arrive dans le carnet, réponse prête."},
    {id: "zimmo", nom: "Zimmo et Immovlan", logo: "zimmo", demo: "off", quoi: "Même chose pour les autres portails belges."},
    {id: "facebook", nom: "Facebook et Instagram", logo: "facebook", demo: "off", quoi: "Un message sur ta page devient une fiche ; une annonce se partage en un geste."},
    {id: "whatsapp", nom: "WhatsApp Business", logo: "whatsapp", demo: "off", quoi: "Relancer là où tes clients répondent le plus."},
    {id: "google", nom: "Google : ta fiche et tes avis", logo: "google", demo: "off", quoi: "Demander un avis après chaque signature."},
    {id: "telephone", nom: "Téléphone : appels manqués", logo: "telephone", demo: "off", quoi: "La réceptionniste IA répond, la fiche se crée seule."}
  ];
  RENDUS.connecteurs = () => {
    const etat = x => PRET ? (x.id === "site" ? "lu" : "off") : x.demo;
    const on = CNX.filter(x => etat(x) !== "off"), off = CNX.filter(x => etat(x) === "off");
    const ligne = x => { const e = etat(x);
      const badge = e === "on" ? `<span class="etat on"><i></i>Connecté · ${esc(x.dernier)}</span>` : e === "lu" ? `<span class="etat lu"><i></i>${PRET ? "Relevé le 24/11" : "Relu chaque nuit"}</span>` : PRET ? `<span class="chantier-b">${svg("regle", 2)}Au branchement</span>` : `<span class="etat"><i></i>À brancher</span>`;
      const btn = PRET ? `<button class="btn" disabled aria-disabled="true">${e === "lu" ? "Relevé" : "Au branchement"}</button>` : `<button class="btn${e === "off" ? " plein" : ""}" data-connecter="${esc(x.id)}">${e === "off" ? "Connecter" : "Voir"}</button>`;
      return `<div class="conn-l">${logo(x.logo).replace("logo-s", "logo-s grand")}<div class="conn-t"><h3>${esc(x.nom)}</h3><p>${esc(x.quoi)}</p></div>${badge}${btn}</div>`; };
    $("#vue-connecteurs").innerHTML = `<h1>${PRET ? "Tes outils, prêts à brancher" : "Tes outils, branchés une fois"}</h1>
      <p class="sous">${PRET ? "Tu gardes Outlook, ton site et ton Excel. On les branche ensemble, en une séance. D'ici là, tout reste sur cet appareil."
        : "Tu gardes Outlook, ton site et ton Excel. On les branche ensemble, une fois : ensuite, ton carnet se remplit seul."}</p>
      <div class="cnx-resume surface"><div><b>${on.length}</b><span>${PRET ? "relevé" : "branchés"}</span></div><div><b>${off.length}</b><span>à brancher</span></div><div><b>0</b><span>envoi sans toi</span></div></div>
      ${on.length ? `<section class="bloc-l"><header><h2>${PRET ? "Déjà dedans" : "Branchés"}</h2></header><div class="surface">${on.map(ligne).join("")}</div></section>` : ""}
      <section class="bloc-l"><header><h2>À brancher <small>un par un, avec ton accord</small></h2></header><div class="surface">${off.map(ligne).join("")}</div></section>`;
  };
  const connOrigine = modaleConnecteur;
  modaleConnecteur = function (id) { connOrigine(id); const x = CNX.find(c => c.id === id), ic = $("#modale-in .haut .ico");
    if (x && ic) ic.outerHTML = logo(x.logo).replace("logo-s", "logo-s grand"); const h = $("#modale-titre"); if (x && h) h.textContent = x.nom; };

  /* =====================================================================  RÉGLAGES : l'agence d'abord, puis les règles, puis les garde-fous */
  const reglOrigine = RENDUS.reglages;
  RENDUS.reglages = () => {
    reglOrigine();
    const v = $("#vue-reglages"), h = v.querySelector("h1"), s = v.querySelector(".sous"), deux = v.querySelector(".deux"); if (!deux) return;
    if (h) h.textContent = "Tes réglages";
    if (s) s.textContent = PRET ? "Quand ton assistant relance, ce qu'il te propose, ce qu'il ne fait jamais sans toi. Chaque changement s'applique tout de suite."
      : "Comment ton assistant travaille pour toi : quand il relance, ce qu'il te propose, et ce qu'il ne fait jamais sans toi.";
    deux.insertAdjacentHTML("beforebegin", `<section class="agence-c surface" aria-label="Ton agence">
      <img src="img/da/icone.svg" alt="" width="56" height="56"><div class="agence-t"><b>IMMO BARKUS</b><span>Benjamin Fanuel, gérant · 071/159.158 · ${MAIL_AGENCE}</span><span>Route de Philippeville 375, 6010 Couillet</span></div>
      <div class="agence-cnx">${pastillesOutlook()}<button class="btn" data-aller="connecteurs">Tous tes outils ${svg("chevron", 2)}</button></div></section>`);
    const rel = deux.querySelector(".carte"); if (!rel) return;
    const garde = [...rel.querySelectorAll(".reglage")].filter(r => /Particulier sans accord|Envoi automatique|Valider les fiches/.test(r.textContent));
    if (garde.length) {
      const col = document.createElement("div"); col.className = "col-r"; rel.before(col); col.appendChild(rel);
      const c = document.createElement("div"); c.className = "carte"; c.innerHTML = `<h3>Jamais sans toi</h3><p class="note">Les garde-fous : rien ne part, rien ne compte sans ton accord.</p>`;
      garde.forEach(r => c.appendChild(r)); col.appendChild(c);
    }
    const t = rel.querySelector("h3"); if (t) t.insertAdjacentHTML("afterend", `<p class="note">Qui revient dans ta liste du lundi, et quand.</p>`);
    v.querySelectorAll(".secteur div").forEach(d => { const vu = new Set(); d.querySelectorAll(".tag").forEach(x => { const k = norm(x.textContent); if (vu.has(k)) x.remove(); else vu.add(k); }); });
  };

  /* =====================================================================  QUI LE CHERCHE ? (vue d'ensemble) */
  const chercheOrigine = RENDUS.cherche;
  RENDUS.cherche = () => {
    chercheOrigine();
    const avec = E.biens.filter(b => nbDem(b.id)).sort((a, b) => nbDem(b.id) - nbDem(a.id)), outils = $("#vue-cherche .outils"); if (!outils) return;
    const lab = $("#choix-bien"); if (lab) lab.setAttribute("aria-label", "Choisir un autre de tes biens");
    outils.insertAdjacentHTML("beforebegin", avec.length ? `<div class="preneurs"><h2>${avec.length} de tes ${E.biens.length} biens ont déjà preneur <small>clique un bien pour voir qui le cherche</small></h2>
      <div class="preneurs-l">${avec.map(b => `<button class="preneur${b.id === bienChoisi ? " choisi" : ""}" data-qui="${esc(b.id)}" aria-pressed="${b.id === bienChoisi}"><img src="${photo(b)}" alt="" loading="lazy"><span><b>${esc(titreB(b.titre))}</b><span class="soc">${esc(b.commune)}</span><span class="n">${nbDem(b.id)} client${nbDem(b.id) > 1 ? "s" : ""} le cherche${nbDem(b.id) > 1 ? "nt" : ""}</span></span></button>`).join("")}</div></div>`
      : `<p class="note">Aucun de tes biens n'a encore de preneur noté : ajoute ce que cherchent tes clients, ils apparaîtront ici.</p>`);
    outils.insertAdjacentHTML("afterbegin", `<span class="note" style="margin:0">Ou un autre de tes ${E.biens.length} biens :</span>`);
    $("#vue-cherche .preneur.choisi")?.scrollIntoView?.({block: "nearest", inline: "center"});
  };

  /* =====================================================================  ACCUEIL (version prête : « Ma semaine » vient de ton agenda) */
  const accOrigine = RENDUS.accueil;
  RENDUS.accueil = () => { majSemaine(); majEch(); accOrigine(); if (PRET) { const s = $("#t-sem small"); if (s) s.textContent = "depuis ton agenda"; } };

  /* =====================================================================  gestes */
  document.addEventListener("click", ev => {
    const t = ev.target.closest("button,[role=button]"); if (!t || (ev.detail > 1 && (t.dataset.rdv || t.dataset.ech))) return;
    if (t.dataset.fiche || t.closest("#sections")) return;
    if (t.hasAttribute("data-rdv-nouveau")) modaleRdv(null, t.dataset.rdvNouveau);
    else if (t.dataset.rdv) modaleRdv(t.dataset.rdv);
    else if (t.dataset.rdvSuppr) supprimerRdv(t.dataset.rdvSuppr);
    else if (t.dataset.filtreAg) { filtreAg = t.dataset.filtreAg; RENDUS.agenda(); $(`[data-filtre-ag="${filtreAg}"]`)?.focus(); }
    else if (t.hasAttribute("data-ech-nouveau")) modaleEch();
    else if (t.dataset.ech) modaleEch(t.dataset.ech);
    else if (t.dataset.echSuppr) supprimerEch(t.dataset.echSuppr);
    else if (t.hasAttribute("data-ann-nouveau")) modaleAnnonce();
    else if (t.dataset.ann) { annChoisie = t.dataset.ann; retouche = false; RENDUS.annonces(); $(`[data-ann="${CSS.escape(annChoisie)}"]`)?.focus(); if (petit()) $("#vue-annonces .ann-e")?.scrollIntoView({behavior: LENT ? "smooth" : "auto", block: "start"}); }
    else if (t.dataset.annLangue) { langueAnn = t.dataset.annLangue; retouche = false; RENDUS.annonces(); $(`[data-ann-langue="${langueAnn}"]`)?.focus(); }
    else if (t.hasAttribute("data-ann-retoucher")) { retouche = true; RENDUS.annonces(); }
    else if (t.hasAttribute("data-ann-annuler")) { retouche = false; RENDUS.annonces(); }
    else if (t.hasAttribute("data-ann-garder")) garderTexte();
    else if (t.dataset.annSuppr) supprimerAnnonce(t.dataset.annSuppr);
  });
  document.addEventListener("keydown", ev => { if ((ev.key === "Enter" || ev.key === " ") && ev.target.matches("[data-rdv][role=button],[data-ech][role=button]") ) { ev.preventDefault(); ev.target.click(); } });

  /* =====================================================================  styles */
  const css = document.createElement("style");
  css.textContent = `
.ag-tete{display:flex;gap:16px;align-items:flex-start;justify-content:space-between}.ag-tete>div{min-width:0}.ag-tete>.btn{flex:none;margin-top:4px}
.cnx-l{display:flex;flex-wrap:wrap;gap:10px;margin:-4px 0 20px}
.cnx{display:inline-flex;align-items:center;gap:10px;background:var(--blanc);border:1px solid var(--trait);border-radius:999px;padding:5px 16px 5px 5px;min-height:44px}
.cnx-t{display:grid;line-height:1.2}.cnx-t b{font-size:13.5px;color:var(--encre);font-weight:600}.cnx-t small{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600}
.cnx-t small i{width:7px;height:7px;border-radius:50%}.cnx.on small{color:var(--vert)}.cnx.on small i{background:#2fb36b;box-shadow:0 0 0 3px rgba(47,179,107,.18)}
.cnx.att small{color:var(--ambre)}.cnx.att small i{background:#d99a3a}
.logo-s{display:inline-grid;place-items:center;width:32px;height:32px;flex:none}.logo-s svg,.logo-s img{width:100%;height:100%;display:block}
.logo-s.grand{width:42px;height:42px}
.evt-m{cursor:pointer;transition:border-color var(--vite),background var(--vite)}.evt-m:hover{border-color:var(--sarcelle2)}.evt-m:active{background:var(--brume2)}
.evt-m:focus-visible,.ech-m:focus-visible{outline:2px solid var(--sarcelle2);outline-offset:2px}
.evt-crayon{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;color:var(--doux);flex:none}.evt-crayon svg{width:16px;height:16px}
.evt-m:hover .evt-crayon,.ech-m:hover .evt-crayon{background:var(--brume);color:var(--sapin)}
.evt .tag+.tag{margin-left:0}
.ech-m{cursor:pointer;transition:background var(--vite)}.ech-m:hover{background:var(--brume2)}.ech-d{display:flex;align-items:center;gap:6px}
.vide-ag{display:flex;gap:16px;align-items:flex-start;background:var(--blanc);border:1px dashed #c9dcd9;border-radius:var(--r);padding:22px;margin-top:8px}
.vide-ag>svg{width:32px;height:32px;flex:none;color:var(--sarcelle2)}.vide-ag b{color:var(--encre);font-size:15.5px}.vide-ag p{margin:6px 0 14px;color:var(--doux);max-width:560px}
.m-titre{margin:0;font-size:18px;color:var(--encre)}
.form select{border:1px solid var(--trait);border-radius:10px;padding:10px 12px;min-height:44px;font:inherit;font-weight:400;background:var(--blanc);color:var(--texte);width:100%}
.form select:focus{outline:2px solid var(--sarcelle2);outline-offset:0;border-color:transparent}
.form input,.form select,.form textarea{font-size:16px}
.f-duo{display:grid;grid-template-columns:1fr 1fr;gap:12px}.form .opt{font-weight:400;color:var(--doux);font-size:12px}
.form .puces button{min-height:40px}
.btn.suppr{color:var(--rouge);border-color:transparent;background:none;margin-left:auto}.btn.suppr:hover{background:var(--rouge-fond)}
.ann{display:grid;grid-template-columns:minmax(0,320px) minmax(0,1fr);gap:18px;align-items:start}
.ann-l .rang{grid-template-columns:44px minmax(0,1fr)}.ann-l .rang b{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.ann-l .rang.choisi{background:var(--brume)}.ann-l .rang.choisi b{color:var(--sapin)}
.ann-ph{width:44px;height:44px;border-radius:10px;object-fit:cover}
.ann-txt{width:100%;min-height:320px;border:1px solid var(--trait);border-radius:12px;padding:14px;font:15px/1.55 var(--corps);color:var(--texte);resize:vertical}
.ann-txt:focus{outline:2px solid var(--sarcelle2);border-color:transparent}
.ann-bien{display:flex;gap:12px;align-items:center;margin-top:14px;padding:8px;border:1px solid var(--trait);border-radius:12px;background:var(--blanc);width:100%;text-align:left;cursor:pointer}
.ann-bien img{width:64px;height:48px;border-radius:8px;object-fit:cover}.ann-bien b{display:block;color:var(--encre);font-size:14px}.ann-bien .soc{font-size:12.5px}
.preneurs{margin:0 0 16px}.preneurs h2{margin:0 0 10px}
.preneurs-l{display:flex;gap:10px;overflow-x:auto;padding:2px 2px 8px;scroll-snap-type:x proximity;scrollbar-width:thin}
.preneur{flex:none;width:232px;display:flex;gap:10px;align-items:center;padding:8px;border:1px solid var(--trait);border-radius:14px;background:var(--blanc);text-align:left;cursor:pointer;scroll-snap-align:start;transition:border-color var(--vite),background var(--vite)}
.preneur:hover{border-color:var(--sarcelle2)}.preneur[aria-pressed=true]{border-color:var(--sapin);background:var(--brume2);box-shadow:inset 0 0 0 1px var(--sapin)}
.preneur img{width:56px;height:56px;border-radius:10px;object-fit:cover;flex:none}.preneur>span{min-width:0;display:grid;gap:1px}
.preneur b{font-size:13.5px;color:var(--encre);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.preneur .soc{font-size:12px}
.preneur .n{font-size:12px;font-weight:600;color:var(--vert)}
.cnx-resume{display:grid;grid-template-columns:repeat(3,1fr);margin-bottom:22px}.cnx-resume>div{padding:14px 18px;border-left:1px solid var(--trait2)}.cnx-resume>div:first-child{border-left:0}
.cnx-resume b{display:block;font:300 30px/1 var(--titre);color:var(--encre);font-variant-numeric:tabular-nums}.cnx-resume span{font-size:13px;color:var(--doux)}
.conn-l .chantier-b{margin-left:0}
.agence-c{display:flex;gap:16px;align-items:center;padding:16px 18px;margin-bottom:18px;flex-wrap:wrap}.agence-c>img{width:56px;height:56px;border-radius:14px;flex:none}
.agence-t{display:grid;gap:2px;min-width:0;flex:1 1 260px}.agence-t b{font:400 20px/1.2 var(--titre);color:var(--encre)}.agence-t span{font-size:13px;color:var(--doux)}
.agence-cnx{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.agence-cnx .cnx-l{margin:0}
.col-r{display:grid;gap:18px;align-content:start;min-width:0}
.reglage small{display:block}
@media (max-width:860px){
  .ag-tete{flex-direction:column;gap:4px}.ag-tete>.btn{width:100%;margin:0 0 16px}
  .cnx{flex:1 1 100%}
  .ann{grid-template-columns:minmax(0,1fr)}.ann-l{order:2}
  .f-duo{grid-template-columns:minmax(0,1fr)}
  .vide-ag{flex-direction:column}
  .cnx-resume b{font-size:24px}.cnx-resume>div{padding:12px}
  .conn-l{grid-template-columns:42px minmax(0,1fr)}.conn-l>.etat,.conn-l>.chantier-b{grid-column:2;justify-self:start}.conn-l>.btn{grid-column:1/-1}
  .ech-d{grid-column:1;justify-self:start}
  .btn.suppr{margin-left:0}
  .agence-c{display:grid;grid-template-columns:44px minmax(0,1fr);gap:12px}.agence-c>img{width:44px;height:44px;border-radius:12px}.agence-cnx{grid-column:1/-1}.agence-cnx .btn{width:100%}
}`;
  document.head.appendChild(css);

  majSemaine(); majEch(); majHistoriques();
})();
