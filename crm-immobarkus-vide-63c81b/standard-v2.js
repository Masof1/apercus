/* Standard IA v2 (26/11, consignes de Mathys au rdv avec Benjamin) : biens prioritaires (pastille rouge, un clic),
   réglages du standard (horaires, mode vacances, numéro de transfert), alertes « Appel de … – URGENT / PRIORITAIRE »
   avec Accepter / Refuser, récap classé URGENT > PRIORITAIRE > STANDARD, appels d'essai joués par Vivienne.
   Chargé après crm-plus.js et estimation.js. Données des appels : standard-v2-appels.js (window.STD_V2).
   Tout ce qui se règle est gardé dans ce navigateur (memo → localStorage), comme le reste. */
"use strict";
(() => {
  const PRET = !!E.pret;
  const V2 = (window.STD_V2 && Array.isArray(window.STD_V2.appels)) ? window.STD_V2 : {appels: []};
  const RANG = {URGENT: 0, PRIORITAIRE: 1, STANDARD: 2};
  const CHIP = p => `<span class="prio-chip ${esc((p || "STANDARD").toLowerCase())}">${esc(p || "STANDARD")}</span>`;
  const h2txt = s => String(s || "").replace(":00", "\u00a0h").replace(":", "\u00a0h\u00a0");
  const hm = s => { const [h, m] = String(s).split(":").map(Number); return h * 60 + (m || 0); };
  const hTxt = s => { const [h, m] = String(s).split(":"); return Number(h) + " h" + (m && m !== "00" ? " " + m : ""); };

  /* ---------- 1. Biens prioritaires (pastille rouge) */
  const titreVers = t => (E.biens.find(b => b.titre === t) || {}).id;
  const PRIO_DEF = ["Entrepôt de +/- 790 m²", "RARE - Maison 4 chambres sur +/- 15 ares"].map(titreVers).filter(Boolean);
  const prioMap = () => (memo.prioritaires && typeof memo.prioritaires === "object" && !Array.isArray(memo.prioritaires)) ? memo.prioritaires
    : Object.fromEntries((PRET ? [] : PRIO_DEF).map(i => [i, true]));
  const estPrio = id => !!prioMap()[id];
  const nbPrio = () => E.biens.filter(b => estPrio(b.id)).length;
  function basculerPrio(id) {
    const m = Object.assign({}, prioMap()); const avant = !!m[id];
    if (avant) delete m[id]; else m[id] = true;
    memo.prioritaires = m; garder(); return !avant;
  }
  const carteOrig = carteBien;
  carteBien = function (b, i) {
    const h = carteOrig(b, i);
    return estPrio(b.id) ? h.replace('<span class="pastille">', '<span class="prio-pastille" title="Bien prioritaire : Vivienne te prévient tout de suite">Prioritaire</span><span class="pastille">').replace('class="bien-c ', 'class="bien-c prio ') : h;
  };
  const libPrio = on => `<svg class="prio-ico" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="4.5" fill="${on ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.6"/></svg>${on ? "Prioritaire" : "Marquer prioritaire"}`;
  const ficheOrig = ficheBien;
  ficheBien = function (id) {
    const h = ficheOrig(id), on = estPrio(id);
    const bouton = `<button class="prio-bascule" data-prio="${esc(id)}" aria-pressed="${on}" title="Un clic : prioritaire ou standard">${libPrio(on)}</button>`;
    return h.replace('<div class="fb-tags">', `<div class="fb-tags">${bouton}`)
      .replace('<h3 class="fb-titre">', `<p class="prio-aide">${on ? "Si quelqu'un appelle pour ce bien, Vivienne t'envoie une alerte tout de suite et te passe l'appel pendant tes horaires." : "Bien standard : les appels pour ce bien vont dans ton récap."}</p><h3 class="fb-titre">`);
  };

  /* ---------- 2. Réglages du standard : horaires, mode vacances, numéro de transfert */
  const DEF = {matinDe: "09:00", matinA: "12:00", apremDe: "14:00", apremA: "18:30", samedi: "rdv", vacances: false, retour: "", transfert: PRET ? "" : "0400 00 00 01", delai: "20", alerteHors: true};
  const reg = () => Object.assign({}, DEF, (memo.standard && typeof memo.standard === "object") ? memo.standard : {});
  const setReg = (k, v) => { memo.standard = Object.assign(reg(), {[k]: v}); garder(); };
  const plagesDu = (jour, r) => (jour >= 1 && jour <= 5) ? [[r.matinDe, r.matinA], [r.apremDe, r.apremA]] : (jour === 6 && r.samedi === "matin") ? [[r.matinDe, r.matinA]] : [];
  const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  const plageOk = p => /^\d{2}:\d{2}$/.test(p[0]) && /^\d{2}:\d{2}$/.test(p[1]) && hm(p[1]) > hm(p[0]);
  // Ce que le CRM passe à Vivienne au décroché : le moment et la phrase de rappel (l'IA ne calcule jamais une date)
  function etatAgence(now = new Date()) {
    const r = reg();
    if (r.vacances && /^\d{4}-\d{2}-\d{2}$/.test(r.retour) && d12(r.retour) > now)
      return {moment: "vacances", libelle: "En congés", quand: "à partir du " + d12(r.retour).toLocaleDateString("fr-BE", {weekday: "long", day: "numeric", month: "long"})};
    const j = now.getDay(), t = now.getHours() * 60 + now.getMinutes();
    const pl = plagesDu(j, r).filter(plageOk);
    const dedans = pl.find(p => t >= hm(p[0]) && t < hm(p[1]));
    if (dedans) {
      const fin = hm(pl[pl.length - 1][1]);
      return {moment: "ouvert", libelle: "Ouvert", quand: fin - t > 60 ? "dans la journée" : prochaine(now, r, true)};
    }
    const we = j === 0 || j === 6;
    return {moment: we ? "ferme_weekend" : "ferme_soir", libelle: we ? "Fermé ce week-end" : "Fermé", quand: prochaine(now, r, false)};
  }
  function prochaine(now, r, apresFermeture) {
    const t = now.getHours() * 60 + now.getMinutes();
    for (let k = 0; k < 8; k++) {
      const d = new Date(now); d.setDate(d.getDate() + k); const j = d.getDay();
      const pl = plagesDu(j, r).filter(plageOk);
      for (const p of pl) {
        if (k === 0 && (apresFermeture || hm(p[0]) <= t)) continue;
        const moment = hm(p[0]) < 13 * 60 ? "matin" : "après-midi";
        const jour = k === 0 ? (moment === "matin" ? "ce matin" : "cet après-midi") : k === 1 ? "demain " + moment : JOURS[j] + " " + moment;
        return `${jour}, à partir de ${hTxt(p[0])}`;
      }
    }
    return "dès la réouverture de l'agence";
  }
  const PHRASE = {
    ouvert: q => `Votre demande est bien enregistrée et en cours de traitement. Benjamin vous rappelle ${q}. Inutile de rappeler, nous avons toutes vos informations.`,
    ferme_soir: q => `L'agence est fermée pour le moment. Votre demande est bien enregistrée : vous serez rappelé ${q}. Inutile de rappeler d'ici là.`,
    ferme_weekend: q => `L'agence est fermée ce week-end. Votre demande est bien enregistrée : vous serez rappelé ${q}. Inutile de rappeler d'ici là, nous avons toutes vos informations.`,
    vacances: q => `L'agence est fermée pour congés. Votre demande est bien enregistrée et sera traitée dès notre retour : vous serez rappelé ${q}. Inutile de rappeler d'ici là.`
  };
  const phraseMaintenant = () => { const e = etatAgence(); return PHRASE[e.moment](e.quand); };

  function blocReglagesStd() {
    const r = reg(), e = etatAgence();
    const t = (k, v, lab) => `<input type="time" data-std="${k}" value="${esc(v)}" aria-label="${esc(lab)}" step="900">`;
    return `<section class="carte std-regl" id="regl-standard" aria-labelledby="t-regl-std">
      <h3 id="t-regl-std">Standard IA · Vivienne</h3>
      <p class="note">Elle s'en sert à chaque appel pour dire au client quand tu le rappelles.${PRET ? " Envoi des réglages à la plateforme téléphonique : en chantier." : ""}</p>
      <div class="reglage std-h"><span>Lundi au vendredi</span><span class="std-plages">${t("matinDe", r.matinDe, "Ouverture le matin")}<i>à</i>${t("matinA", r.matinA, "Fermeture à midi")}<i>·</i>${t("apremDe", r.apremDe, "Ouverture l'après-midi")}<i>à</i>${t("apremA", r.apremA, "Fermeture le soir")}</span></div>
      <div class="reglage"><span>Samedi</span><select data-std="samedi" aria-label="Le samedi"><option value="rdv"${r.samedi === "rdv" ? " selected" : ""}>sur rendez-vous (fermé au téléphone)</option><option value="matin"${r.samedi === "matin" ? " selected" : ""}>ouvert le matin</option><option value="ferme"${r.samedi === "ferme" ? " selected" : ""}>fermé</option></select></div>
      <div class="reglage"><span>Dimanche</span><b>fermé</b></div>
      <label class="reglage inter"><span>Mode vacances<small>${r.vacances ? "Activé : seules les urgences te dérangent." : "Pendant tes congés, seules les urgences te dérangent."}</small></span><input type="checkbox" role="switch" data-std="vacances"${r.vacances ? " checked" : ""} aria-label="Mode vacances"></label>
      <div class="reglage std-retour"${r.vacances ? "" : " hidden"}><span>Retour le</span><input type="date" data-std="retour" value="${esc(r.retour)}" aria-label="Date de retour de congés"></div>
      <div class="reglage"><span>Numéro de transfert<small class="std-small">ton GSM : jamais donné aux clients</small></span><input type="tel" data-std="transfert" value="${esc(r.transfert)}" placeholder="0470 00 00 00" inputmode="tel" autocomplete="off" aria-label="Numéro de transfert"></div>
      <div class="reglage"><span>Sans réponse de ta part, elle reprend après</span><select data-std="delai" aria-label="Délai avant reprise">${["15", "20", "30"].map(s => `<option value="${s}"${r.delai === s ? " selected" : ""}>${s} secondes</option>`).join("")}</select></div>
      <label class="reglage inter"><span>Alerte « bien prioritaire » en dehors des horaires<small>${r.alerteHors ? "Oui : tu es prévenu, sans transfert." : "Non : seulement dans ton récap du matin."}</small></span><input type="checkbox" role="switch" data-std="alerteHors"${r.alerteHors ? " checked" : ""} aria-label="Alerte bien prioritaire hors horaires"></label>
      <div class="std-apercu" aria-live="polite"><b><span class="std-pt ${esc(e.moment)}"></span>Maintenant : ${esc(e.libelle)}</b><p>Si quelqu'un appelle, Vivienne dit : « ${esc(phraseMaintenant())} »</p></div>
      <p class="note std-err" hidden></p>
    </section>`;
  }
  const reglOrig = RENDUS.reglages;
  RENDUS.reglages = () => { reglOrig(); const v = $("#vue-reglages"); const ag = v.querySelector(".agence-c") || v.querySelector(".deux"); if (ag) ag.insertAdjacentHTML("afterend", blocReglagesStd()); };
  function majApercu() {
    const a = $(".std-apercu"); if (!a) return; const e = etatAgence();
    a.innerHTML = `<b><span class="std-pt ${esc(e.moment)}"></span>Maintenant : ${esc(e.libelle)}</b><p>Si quelqu'un appelle, Vivienne dit : « ${esc(phraseMaintenant())} »</p>`;
  }
  const TEL_OK = s => !s || /^(\+32|0)[\d\s./]{8,14}$/.test(s.trim());
  document.addEventListener("change", ev => {
    const el = ev.target; if (!el.matches || !el.matches("[data-std]")) return;
    const k = el.dataset.std, err = $(".std-err");
    let v = el.type === "checkbox" ? el.checked : el.value;
    if (el.type === "time") { const r = Object.assign(reg(), {[k]: v}); const ok = plageOk([r.matinDe, r.matinA]) && plageOk([r.apremDe, r.apremA]) && hm(r.apremDe) >= hm(r.matinA);
      if (!ok) { if (err) { err.hidden = false; err.textContent = "Horaires incohérents : l'ouverture doit précéder la fermeture, et l'après-midi suivre le matin."; } el.value = reg()[k]; return; } }
    if (k === "transfert" && !TEL_OK(v)) { if (err) { err.hidden = false; err.textContent = "Numéro belge attendu : 04xx xx xx xx ou +32 4xx xx xx xx."; } el.value = reg().transfert; return; }
    if (k === "retour" && v && d12(v) <= new Date()) { if (err) { err.hidden = false; err.textContent = "La date de retour doit être dans le futur."; } el.value = reg().retour; return; }
    if (err) err.hidden = true;
    setReg(k, v);
    if (k === "vacances") { const rr = $(".std-retour"); if (rr) rr.hidden = !v; el.closest(".reglage").querySelector("small").textContent = v ? "Activé : seules les urgences te dérangent." : "Pendant tes congés, seules les urgences te dérangent.";
      if (v && !reg().retour) { const d = new Date(); d.setDate(d.getDate() + 7); const iso = d.toISOString().slice(0, 10); setReg("retour", iso); const i = $('[data-std="retour"]'); if (i) i.value = iso; } }
    if (k === "alerteHors") el.closest(".reglage").querySelector("small").textContent = v ? "Oui : tu es prévenu, sans transfert." : "Non : seulement dans ton récap du matin.";
    majApercu(); rendreMenu(vueActive);
    toast(k === "vacances" ? (v ? "Mode vacances activé : seules les urgences te dérangent" : "Mode vacances coupé") : k === "transfert" ? (v ? "Numéro de transfert gardé" : "Numéro de transfert retiré : plus aucun transfert") : "Réglage du standard gardé");
  });

  /* ---------- 3. Les appels d'essai v2 : fiches, historique, nouvelles demandes */
  const APP = PRET ? [] : V2.appels.map(a => Object.assign({}, a));   // la version prête n'a aucun appel d'exemple
  APP.forEach(a => {
    const prio = a.priorite || "STANDARD";
    const tr = a.lignes.some(l => l.qui === "attente");
    const h = {date: a.date, heure: a.heure, source: "appel", titre: `Standard IA · ${prio}${tr ? " · transfert" : ""}`, texte: (a.recap || a.issue.texte).replace(" – " + a.appelant + " – ", " – ")};   // le nom est déjà en tête de la fiche
    if (a.contact_existant) {
      // client qui a déjà appelé : la fiche existe, avec ses appels précédents
      const id = "c-" + norm(a.contact_existant).replace(/[^a-z]+/g, "-");
      let c = C[id];
      if (!c) { c = vierge({id, nom: a.appelant, tel: a.numero, cherche_texte: a.fiche.cherche, origine: "standard", projet: "locataire",
        historique: (a.precedents || []).map(p => ({date: p.date, heure: p.heure, source: "appel", titre: "Standard IA · " + (p.titre || "message"), texte: p.texte}))});
        c.premier_contact = (a.precedents && a.precedents[0] && a.precedents[0].date) || a.date; E.contacts.push(c); C[id] = c; }
      c.historique = c.historique.concat([h]); c.dernier_contact = a.date; c.priorite = prio; c.appelV2 = a.id; c.nouveau = true;
      c.rappel = a.date; c.rappel_texte = a.issue.titre;
      a.contact_existant = id;
    } else {
      const id = "c-appel-" + a.id; if (C[id]) return;
      const c = vierge({id, nom: a.fiche.nom, tel: a.numero, cherche_texte: a.fiche.cherche, origine: "standard", appel: a.id, historique: [h],
        premier_contact: a.date, dernier_contact: a.date, rappel: a.issue.type === "rappel" ? a.date : "", rappel_texte: a.issue.type === "rappel" ? a.issue.titre : "",
        suggestions: /^(Loue|Achète)/.test(a.fiche.cherche) ? suggerer(lireDemande(a.fiche.cherche)) : []});
      c.priorite = prio; c.appelV2 = a.id; E.contacts.push(c); C[id] = c;
    }
  });
  // les appels v2 rejoignent la liste du standard (en tête) : même lecteur, même texte synchronisé
  if (E.appels && Array.isArray(E.appels.appels) && !PRET) { E.appels.appels = APP.concat(E.appels.appels.filter(a => !String(a.id).startsWith("v2-"))); appelChoisi = APP[0] ? APP[0].id : appelChoisi; }
  if (!PRET && E.appels && E.appels.base) E.appels.base = {
    sait: ["Tes 65 biens et le texte de chaque annonce : prix, précompte, surfaces, disponibilité", "Tes horaires et ton mode vacances : elle dit toujours quand tu rappelles", "Tes biens prioritaires (pastille rouge) : elle t'alerte tout de suite", "Ton carnet : elle reconnaît un client qui rappelle", "Les urgences d'un locataire : chauffage, eau, électricité, sécurité ; gaz : ORES et 112 d'abord"],
    a_completer: ["Tes horaires et ton numéro de transfert (Réglages)", "Tes dates de congés", "Garder l'enregistrement audio ou non (proposé : non)"],
    jamais: ["Promettre une date, une visite, un prix ou une décision à ta place", "Négocier, donner tes honoraires", "Donner ton numéro personnel", "Inventer un détail absent de l'annonce", "Cacher qu'elle est l'assistante virtuelle de l'agence"]};
  const parId = id => APP.find(a => a.id === id);
  const triPrio = (a, b) => (RANG[a.priorite] ?? 2) - (RANG[b.priorite] ?? 2) || (!!a.exemple - !!b.exemple) || String(b.date + b.heure).localeCompare(String(a.date + a.heure));
  const jourCourt = a => d12(a.date).toLocaleDateString("fr-BE", {weekday: "short", day: "numeric", month: "numeric"}).replace(".", "");

  /* ---------- 4. Alertes (Accepter / Refuser) et récap classé, sur l'écran Standard IA */
  const DEF_ISSUE = a => { const t = a.lignes.filter(l => l.qui === "benjamin" && l.prive).map(l => l.texte).join(" ");
    return !a.alerte ? "" : !a.lignes.some(l => l.qui === "attente") ? "info" : /passe-la-moi|passe-le-moi|^oui/i.test(t) ? "accepte" : t ? "refuse" : "sans"; };
  const etatAlerte = a => ((memo.alertes || {})[a.id]) || DEF_ISSUE(a);
  const ETAT_TXT = {accepte: ["vert", "Tu as accepté : appel connecté"], refuse: ["stop", "Tu as refusé : Vivienne a repris, rappel promis"], sans: ["appel", "Pas de réponse : Vivienne a repris, rappel promis"], info: ["gris", "Alerte seule, sans transfert"], attente: ["appel", "En attente de ta réponse"]};
  const transfertTxt = a => { const s = etatAlerte(a); return s === "accepte" ? "Transféré · accepté" : s === "refuse" ? "Transféré · refusé" : s === "sans" ? "Transféré · sans réponse" : "Non transféré"; };
  function carteAlerte(a) {
    const s = etatAlerte(a), [k, t] = ETAT_TXT[s] || ETAT_TXT.info, c = C[cidAppel(a)];
    const quand = s === "refuse" || s === "sans" ? ` : « il vous rappelle ${esc(rappelDe(a))} »` : "";
    return `<article class="alerte ${esc((a.priorite || "standard").toLowerCase())}" data-alerte="${esc(a.id)}">
      <div class="alerte-t">${CHIP(a.priorite)}<span class="alerte-h">${esc(jourCourt(a))} · ${esc(h2txt(a.heure))}${a.exemple ? " · exemple" : ""}</span></div>
      <p class="alerte-m"><b>Appel de ${nomLien(c, a.appelant)}</b><span class="std-vh"> – </span><span class="alerte-n">${esc(a.numero)}</span><span class="std-vh"> – </span><span class="alerte-motif">Motif : ${esc(fmtMontants(motifDe(a)))}</span><span class="std-vh"> – ${esc(a.priorite)}</span></p>
      <div class="alerte-b">${s === "attente" ? (PRET ? `<span class="canal gris">Accepter / Refuser · en chantier (branchement de la ligne)</span>`
        : `<button class="btn plein" data-alerte-ok="${esc(a.id)}">Accepter</button><button class="btn" data-alerte-non="${esc(a.id)}">Refuser</button>`)
        : `<span class="canal ${k}">${esc(t)}${quand}</span>${!PRET && s !== "info" ? `<button class="lien-fin" data-alerte-rejouer="${esc(a.id)}">Rejouer l'alerte</button>` : ""}`}
        <button class="lien-fin" data-ecouter-v2="${esc(a.id)}">${a.audio ? "Écouter l'appel" : "Lire l'appel"} ${svg("chevron", 2)}</button></div>
    </article>`;
  }
  const motifDe = a => (a.alerte || "").split("Motif : ")[1]?.split(" – ")[0] || String(a.issue.texte).replace(/^[^·]*· /, "");
  const rappelDe = a => (a.recap || "").split("Rappel promis : ")[1] || "dès que possible";
  function ligneRecap(a) {
    const c = C[cidAppel(a)], b = a.bien && E.biens.find(x => x.titre === a.bien), s = etatAlerte(a);
    const rap = s === "accepte" ? "Tu lui as parlé" : "Rappel " + rappelDe(a);
    return `<div class="rc" role="listitem" data-recap="${esc(a.id)}">
      <div class="rc-p">${CHIP(a.priorite)}</div>
      <div class="rc-q"><b>${nomLien(c, a.appelant)}</b><small>${esc(a.statut || "")} · <span class="num">${esc(a.numero)}</span></small></div>
      <div class="rc-m"><p>${esc(fmtMontants(motifDe(a)))}</p>${b ? `<button class="rc-bien" data-bien="${esc(b.id)}">${estPrio(b.id) ? '<span class="prio-point" title="Bien prioritaire"></span>' : ""}${esc(titreB(b.titre))} · ${esc(b.commune)}</button>` : ""}</div>
      <div class="rc-w"><span class="num">${esc(jourCourt(a))} · ${esc(h2txt(a.heure))}</span>${a.exemple ? "<small>exemple</small>" : ""}</div>
      <div class="rc-t"><span class="canal ${s === "accepte" ? "vert" : s === "refuse" || s === "sans" ? "appel" : "gris"}">${esc(transfertTxt(a))}</span><small>${esc(rap)}</small></div>
    </div>`;
  }
  function blocStandardV2() {
    const e = etatAgence(), r = reg(), al = APP.filter(a => a.alerte).sort(triPrio), tri = APP.slice().sort(triPrio);
    const n = k => tri.filter(a => a.priorite === k).length;
    return `<div class="std-v2">
      <div class="std-etat surface"><span class="std-pt ${esc(e.moment)}" aria-hidden="true"></span><div><b>Maintenant : ${esc(e.libelle)}</b><span>Vivienne promet un rappel « ${esc(e.quand)} ». ${r.transfert ? "Transfert vers " + esc(r.transfert) + "." : "Aucun numéro de transfert : elle prend le message."}${r.vacances ? " Mode vacances : seules les urgences te dérangent." : ""}</span></div>
        <button class="btn" data-aller="reglages" data-std-regl>Horaires et vacances ${svg("chevron", 2)}</button></div>
      <section aria-labelledby="t-alertes"><h2 id="t-alertes">Alertes <small>ce que ton téléphone affiche avant de décrocher ; en vrai, tu réponds oui ou non au téléphone</small></h2>
        <div class="alertes">${al.map(carteAlerte).join("")}</div></section>
      <section aria-labelledby="t-recap"><h2 id="t-recap">Le récap du standard <small>${n("URGENT")} urgent · ${n("PRIORITAIRE")} prioritaires · ${n("STANDARD")} standard, du plus pressé au moins pressé</small></h2>
        <div class="recap-l surface" role="list">${tri.map(ligneRecap).join("")}</div>
        <p class="note">Chaque récap est aussi dans la fiche du client et dans « Nouvelles demandes » (Accueil), au même rang.</p></section>
    </div>`;
  }
  const stdOrig = RENDUS.standard;
  RENDUS.standard = () => {
    stdOrig();
    if (PRET) {   // version prête : l'écran reste « en chantier », mais ce qui est déjà réglable est dit
      const c = $("#vue-standard .chantier .carte"); if (!c) return; const e = etatAgence(), r = reg();
      const l0 = c.querySelector(".chantier-l"); if (l0) l0.innerHTML = ["Répondre à tes appels manqués, 24 h/24, avec tes 65 biens en tête.", "Dire à chaque client quand tu le rappelles, et qu'il n'a pas besoin de rappeler.", "Te passer une urgence ou un bien prioritaire, si tu acceptes."].map(x => `<li>${esc(x)}</li>`).join("");
      c.insertAdjacentHTML("afterend", `<div class="carte std-pret"><h3>Déjà prêt sur ton ordinateur</h3>
        <ul class="chantier-l"><li>Tes horaires, ton mode vacances et ton numéro de transfert : <button class="lien-fin" data-aller="reglages">Réglages ${svg("chevron", 2)}</button></li>
        <li>Tes biens prioritaires (pastille rouge) : ${nbPrio()} marqué${nbPrio() > 1 ? "s" : ""}. Un clic dans la fiche d'un bien.</li>
        <li>Si quelqu'un appelait maintenant : « ${esc(phraseMaintenant())} »</li></ul>
        <h3 style="margin-top:14px">En chantier (branchement de ta ligne)</h3>
        <ul class="chantier-l"><li>Alertes « Appel de … – URGENT / PRIORITAIRE » sur ton téléphone, Accepter ou Refuser.</li><li>Récap de chaque appel dans la fiche du client et dans « Nouvelles demandes », classé URGENT, PRIORITAIRE, STANDARD.</li><li>SMS de confirmation au client.</li></ul></div>`);
      return;
    }
    const v = $("#vue-standard"); const sous = v.querySelector(".sous");
    const h1 = v.querySelector("h1"); if (h1) h1.textContent = "Tu ne décroches pas ? Vivienne répond.";
    if (sous) { sous.textContent = "Urgence ou bien prioritaire : elle t'alerte et te passe l'appel si tu acceptes. Elle ne promet rien à ta place."; sous.insertAdjacentHTML("afterend", blocStandardV2()); }
    const t = v.querySelector(".std-jour"); if (t) t.textContent = "Tous les appels";
    v.querySelectorAll(".appel-c").forEach(el => { const a = parId(el.dataset.appel);
      if (!a) { if (!v.querySelector(".appels-v1")) el.insertAdjacentHTML("beforebegin", `<p class="appels-v1">Première version (lun 23/11), avant tes consignes du 26/11 : elle fixait encore les visites elle-même.</p>`);
        el.classList.add("v1"); const s = el.querySelector(".soc"); if (s) s.insertAdjacentHTML("afterbegin", "lun 23/11 · "); return; }
      const b = el.querySelector("b"); if (b) b.insertAdjacentHTML("afterbegin", `${CHIP(a.priorite)} `);
      const s = el.querySelector(".soc"); if (s) s.insertAdjacentHTML("afterbegin", esc(jourCourt(a)) + " · "); });
  };
  function ecouter(id) {   // 28/11 (personas) : on arrive sur le bon appel, et il se lit tout de suite
    if (document.querySelector("#tiroir.ouvert")) fermerTout(false, false);
    appelChoisi = id; if (vueActive !== "standard") { montrer("standard", true); } else RENDUS.standard();
    setTimeout(() => {
      appelChoisi = id; document.querySelectorAll("[data-appel]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.appel === id)));
      const t = $("#vue-standard .tel"); if (t) t.scrollIntoView({behavior: LENT ? "smooth" : "auto", block: "center"});
      const b = $("#ecouter"); if (b && !(typeof sonStd !== "undefined" && sonStd && !sonStd.paused)) b.click();
    }, 80);
  }

  /* ---------- 5. Accueil : « Nouvelles demandes » classées URGENT > PRIORITAIRE > STANDARD */
  const accOrig = RENDUS.accueil;
  RENDUS.accueil = () => {
    accOrig();
    const s = document.querySelector('#vue-accueil [aria-labelledby="t-nouv"] .surface'); if (!s) return;
    const rangs = [...s.querySelectorAll(".rang[data-fiche]")];
    rangs.forEach(el => { const c = C[el.dataset.fiche]; if (!c || !c.priorite) return;
      const can = el.querySelector(".canal"); const chip = document.createElement("span"); chip.innerHTML = CHIP(c.priorite); const x = chip.firstChild;
      if (can) can.replaceWith(x); else el.appendChild(x);
      const sub = el.querySelector(".s"); const a = parId(c.appelV2); if (sub && a) sub.textContent = "Appel du " + jourCourt(a) + ", " + h2txt(a.heure) + " · " + motifDe(a); });
    const rg = el => { const c = C[el.dataset.fiche]; return c && c.priorite ? RANG[c.priorite] : 3; };
    rangs.map((el, i) => [el, i]).sort((x, y) => rg(x[0]) - rg(y[0]) || x[1] - y[1]).forEach(([el]) => s.appendChild(el));
  };

  /* ---------- 6. Gestes */
  document.addEventListener("click", ev => {
    const t = ev.target.closest && ev.target.closest("[data-prio],[data-alerte-ok],[data-alerte-non],[data-alerte-rejouer],[data-ecouter-v2],[data-std-regl]"); if (!t) return;
    if (t.dataset.prio) {
      const id = t.dataset.prio, on = basculerPrio(id);
      t.setAttribute("aria-pressed", String(on)); t.innerHTML = libPrio(on);
      const aide = t.closest(".tiroir, #tiroir, body").querySelector(".prio-aide"); if (aide) aide.textContent = on ? "Si quelqu'un appelle pour ce bien, Vivienne t'envoie une alerte tout de suite et te passe l'appel pendant tes horaires." : "Bien standard : les appels pour ce bien vont dans ton récap.";
      if (["biens", "accueil", "radar", "standard"].includes(vueActive)) RENDUS[vueActive]();
      toast(on ? "Bien prioritaire : alerte immédiate quand on appelle pour lui" : "Bien remis en standard", ["Annuler", () => { basculerPrio(id); if (RENDUS[vueActive]) RENDUS[vueActive](); const b = $(`[data-prio="${CSS.escape(id)}"]`); if (b) { const o = estPrio(id); b.setAttribute("aria-pressed", String(o)); b.innerHTML = libPrio(o); } }]);
      return;
    }
    if (t.dataset.alerteOk || t.dataset.alerteNon) {
      const id = t.dataset.alerteOk || t.dataset.alerteNon, ok = !!t.dataset.alerteOk, a = parId(id);
      memo.alertes = Object.assign({}, memo.alertes, {[id]: ok ? "accepte" : "refuse"}); garder(); RENDUS.standard(); rendreMenu(vueActive);
      $(`[data-alerte="${CSS.escape(id)}"] .canal`)?.focus?.();
      toast(ok ? `Appel de ${a.appelant} : tu décroches` : `Refusé : Vivienne reprend et promet un rappel ${rappelDe(a)}`); return;
    }
    if (t.dataset.alerteRejouer) { memo.alertes = Object.assign({}, memo.alertes, {[t.dataset.alerteRejouer]: "attente"}); garder(); RENDUS.standard(); rendreMenu(vueActive);
      $(`[data-alerte-ok="${CSS.escape(t.dataset.alerteRejouer)}"]`)?.focus(); return; }
    if (t.dataset.ecouterV2) { ecouter(t.dataset.ecouterV2); return; }
  });
  // le menu : un point rouge sur « Standard IA » tant qu'une alerte attend ta réponse
  const menuOrig = rendreMenu;
  rendreMenu = function (v) { menuOrig(v); const att = APP.some(a => etatAlerte(a) === "attente"); const m = document.querySelector('#sections [data-vue="standard"]'); if (m) m.classList.toggle("alerte-att", att && !PRET); };

  /* ---------- 7. Styles (même système que la page) */
  const st = document.createElement("style");
  st.textContent = `
.prio-chip{display:inline-flex;align-items:center;font-size:11px;font-weight:700;letter-spacing:.04em;padding:3px 8px;border-radius:999px;white-space:nowrap;vertical-align:middle;line-height:1.3}
.prio-chip.urgent{background:var(--rouge);color:#fff}.prio-chip.prioritaire{background:var(--rouge-fond);color:var(--rouge);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--rouge) 35%,transparent)}.prio-chip.standard{background:#eef1f1;color:var(--doux)}
.bien-c .prio-pastille{position:absolute;top:10px;right:10px;z-index:2;background:var(--rouge);color:#fff;font-size:11.5px;font-weight:700;padding:4px 9px;border-radius:999px;box-shadow:0 1px 3px rgba(0,0,0,.18)}
.bien-c.prio .ph{box-shadow:inset 0 0 0 3px var(--rouge)}
.prio-bascule{display:inline-flex;align-items:center;gap:7px;font:inherit;font-size:13px;font-weight:650;padding:6px 12px;min-height:36px;border-radius:999px;border:1px solid var(--trait);background:var(--blanc);color:var(--doux);cursor:pointer;transition:background .15s,color .15s,border-color .15s,transform .1s}
.prio-bascule:active{transform:scale(.97)}.prio-bascule[aria-pressed=true]{background:var(--rouge);border-color:var(--rouge);color:#fff}
.prio-bascule:focus-visible{outline:2px solid var(--sapin);outline-offset:2px}
.prio-aide{font-size:13px;color:var(--doux);margin:8px 0 0}
.prio-point{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--rouge);vertical-align:middle}
.std-v2{display:grid;gap:22px;margin:18px 0 26px}
.std-etat{display:flex;align-items:center;gap:6px 14px;padding:14px 18px;border-radius:var(--r)}
.std-etat>div{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.std-etat span{color:var(--doux);font-size:14px}
.std-pt{display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--doux);flex:none;margin-right:8px}
.std-pt.ouvert{background:var(--vert);box-shadow:0 0 0 4px var(--vert-fond)}.std-pt.vacances{background:var(--ambre);box-shadow:0 0 0 4px var(--ambre-fond)}.std-pt.ferme_soir,.std-pt.ferme_weekend{background:#8a9895;box-shadow:0 0 0 4px #eef1f1}
.alertes{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:12px}
.alerte{background:var(--blanc);border:1px solid var(--trait);border-radius:var(--r);padding:14px 16px;display:flex;flex-direction:column;gap:8px;min-width:0;box-shadow:0 1px 2px rgba(16,40,36,.05)}
.alerte.urgent{border-color:color-mix(in srgb,var(--rouge) 45%,var(--trait));background:var(--rouge-fond)}.alerte.prioritaire{border-color:color-mix(in srgb,var(--rouge) 25%,var(--trait))}
.alerte-t{display:flex;align-items:center;gap:10px;justify-content:space-between}.alerte-h{font-size:12.5px;color:var(--doux);font-variant-numeric:tabular-nums}
.alerte-m{margin:0;font-size:14.5px;line-height:1.45;color:var(--encre);display:flex;flex-direction:column;gap:2px}.alerte-m>b{font-size:15.5px}
.alerte-n{font-variant-numeric:tabular-nums;color:var(--doux);font-size:13.5px}.alerte-motif{margin-top:4px}
.std-vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.alerte-b{margin-top:auto}
.alerte-b{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px}.alerte-b .btn{min-height:40px}
.recap-l{border-radius:var(--r);padding:0}
.rc{display:grid;grid-template-columns:112px minmax(150px,1.1fr) minmax(0,2fr) 150px minmax(150px,1fr);gap:4px 18px;align-items:start;padding:14px 18px;border-top:1px solid var(--trait)}
.rc:first-child{border-top:0}.rc small{display:block;color:var(--doux);font-size:12.5px;margin-top:2px}.rc .num{font-variant-numeric:tabular-nums;white-space:nowrap}
.rc-m p{margin:0;font-size:14px;line-height:1.45;color:var(--encre)}.rc-w{font-size:13.5px;color:var(--doux)}
.rc-bien{font:inherit;font-size:13px;color:var(--sapin);background:none;border:0;padding:4px 0;margin-top:2px;cursor:pointer;text-align:left;display:inline-flex;align-items:center;gap:6px;min-height:32px}
.rc-bien:hover{text-decoration:underline}.rc-bien:focus-visible{outline:2px solid var(--sapin);outline-offset:2px;border-radius:4px}
.rc-t .canal{white-space:normal}
.alerte .canal{white-space:normal;line-height:1.4}
.std-regl .std-plages{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end}.std-regl .std-plages i{font-style:normal;color:var(--doux);font-size:13px}
.std-regl input[type=time],.std-regl input[type=date],.std-regl input[type=tel],.std-regl select{font:inherit;font-size:14px;padding:7px 9px;min-height:40px;border:1px solid var(--trait);border-radius:10px;background:var(--blanc);color:var(--encre)}
.std-regl input[type=tel]{width:170px}.std-regl .std-small{display:block;color:var(--doux);font-size:12.5px;font-weight:400}
.std-regl>.reglage>span:first-child{display:flex;flex-direction:column;gap:2px}
.std-apercu{margin-top:14px;padding:12px 14px;border-radius:12px;background:var(--brume)}.std-apercu p{margin:4px 0 0;font-size:13.5px;color:var(--doux);line-height:1.45}
.std-err{color:var(--rouge)!important}
.appel-c b{white-space:normal}.appel-c .canal{white-space:normal}.appel-c .soc{overflow-wrap:anywhere}
.appels-v1{margin:0;padding:14px 18px 8px;font-size:12.5px;font-weight:600;color:var(--doux);border-top:1px solid var(--trait)}
.appel-c.v1 .tel-ico{opacity:.6}
.std-regl .reglage[hidden]{display:none}
.std-regl{margin-top:18px}
#sections [data-vue=standard].alerte-att{position:relative}#sections [data-vue=standard].alerte-att::after{content:"";position:absolute;top:8px;right:10px;width:8px;height:8px;border-radius:50%;background:var(--rouge)}
@media (max-width:860px){
  .alertes{grid-template-columns:1fr}.std-etat{flex-wrap:wrap;align-items:flex-start}.std-etat>.std-pt{margin-top:7px;margin-right:0}.std-etat>div{flex:1 1 calc(100% - 40px)}.std-etat .btn{width:100%}
  .rc{grid-template-columns:auto 1fr;gap:6px 12px;padding:14px}.rc-m,.rc-w,.rc-t{grid-column:1/-1}.rc-p{grid-row:1}
  .rc-w{order:-1;grid-column:2;grid-row:1;text-align:right}.rc-q{grid-column:1/-1}
  .std-regl .reglage.std-h,.std-regl .reglage:has(select),.std-regl .reglage:has(input[type=tel]),.std-regl .reglage:has(input[type=date]){grid-template-columns:1fr}.std-regl .std-plages{justify-content:flex-start}.std-regl .std-plages i:nth-of-type(2){flex-basis:100%;height:0;overflow:hidden}.std-regl input[type=tel],.std-regl select{width:100%}
  .alerte-b .btn{flex:1}
}
@media (prefers-reduced-motion:reduce){.prio-bascule{transition:none}}`;
  document.head.appendChild(st);

  // API pour les juges
  window.BARKUS_STD = {etatAgence, phraseMaintenant, estPrio, appels: () => APP, reg};
})();
