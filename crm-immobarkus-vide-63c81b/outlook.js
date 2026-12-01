/* Outlook → CRM automatique (29/11) · ce que la synchro du serveur a lu dans Outlook, posé sur les fiches et dans l'agenda.
   Le serveur écrit seul la clé « outlook » des données (notes, rendez-vous, À trier) : l'outil la lit, ne la réécrit jamais.
   Écran « Outlook » : dernière synchro, ce qui a été ajouté tout seul, ce qui attend ton accord (1 clic : Valider ou Écarter).
   Chargé après crm-plus.js, avant menu-regroupe.js. Hors ligne (version sur l'appareil), l'écran dit simplement comment brancher. */
(function () {
  "use strict";
  const EL = window.__EN_LIGNE__ || null;
  const OL = memo.outlook && typeof memo.outlook === "object" && !Array.isArray(memo.outlook) ? memo.outlook : { notes: [], agenda: [], a_trier: [], complements: [] };
  const liste = k => Array.isArray(OL[k]) ? OL[k] : [];

  /* ---------- 1. les mails lus vont dans l'historique des fiches ; le dernier contact avance, la relance se recalcule */
  const touches = new Set();
  liste("notes").forEach(x => {
    const c = x && C[x.cid]; if (!c || !x.h) return;
    c.historique = (c.historique || []).concat([Object.assign({ _ol: true }, x.h)]); touches.add(c);
    if (!c.dernier_contact || x.h.date > c.dernier_contact) c.dernier_contact = x.h.date;
    if (x.rappel && x.rappel.date) { c.rappel = x.rappel.date; c.rappel_texte = x.rappel.texte || "recontacter"; c.rappelSource = "Outlook"; }
    if (x.tel && !c.tel) c.tel = x.tel; if (x.email && !c.email) c.email = x.email;
  });
  liste("complements").forEach(x => { const c = x && C[x.cid]; if (!c) return; if (x.tel && !c.tel) c.tel = x.tel; if (x.societe && !c.societe) c.societe = x.societe; });
  touches.forEach(c => c.historique.sort((a, b) => (a.date + (a.heure || "")).localeCompare(b.date + (b.heure || ""))));

  /* ---------- 2. l'écran */
  const nbATrier = () => liste("a_trier").length;
  I.outlook = '<rect x="3" y="5" width="18" height="14" rx="2.2"/><path d="m3.6 6.5 8.4 6 8.4-6"/><path d="M16 15.5h3.5M17.75 13.75v3.5" />';
  const iAg = MENU.findIndex(m => Array.isArray(m) && m[0] === "agenda");
  MENU.splice(iAg + 1, 0, ["outlook", "Outlook", () => nbATrier() || null, true, "u"]);
  NOM_VUE.outlook = "Outlook";
  const iS = SECONDAIRES.indexOf("agenda"); SECONDAIRES.splice(iS + 1, 0, "outlook");
  const sec = document.createElement("section"); sec.className = "vue"; sec.id = "vue-outlook";
  document.querySelector("#vue-agenda").after(sec);

  const css = document.createElement("style");
  css.textContent = `
#vue-outlook .ol-tete{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap}
#vue-outlook .ol-tete h1{margin-bottom:4px}
#vue-outlook .ol-etat{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:18px 0 26px}
#vue-outlook .ol-etat>div{background:var(--blanc);border:1px solid var(--trait);border-radius:14px;padding:13px 14px;min-width:0}
#vue-outlook .ol-etat b{display:block;font:600 22px/1.1 var(--titre, inherit);color:var(--encre);font-variant-numeric:tabular-nums}
#vue-outlook .ol-etat span{display:block;font-size:12.5px;color:var(--doux);margin-top:4px}
#vue-outlook .ol-etat .ol-sync b{font-size:15px;line-height:1.35}
#vue-outlook .ol-pastille{display:inline-flex;align-items:center;gap:7px;font-size:12.5px;font-weight:600;padding:5px 11px;border-radius:999px;background:var(--vert-fond);color:var(--vert)}
#vue-outlook .ol-pastille i{width:7px;height:7px;border-radius:50%;background:currentColor}
#vue-outlook .ol-pastille.att{background:var(--ambre-fond);color:var(--ambre)}
#vue-outlook h2{display:flex;align-items:baseline;gap:10px;font-size:18px;margin:0 0 10px}
#vue-outlook h2 small{font-size:13px;font-weight:500;color:var(--doux)}
#vue-outlook .ol-trier{display:grid;gap:10px;margin-bottom:28px}
#vue-outlook .ol-c{display:grid;grid-template-columns:40px minmax(0,1fr) auto;gap:4px 14px;align-items:start;background:var(--blanc);border:1px solid var(--trait);border-radius:var(--r);padding:15px 16px;transition:opacity 220ms ease,transform 220ms cubic-bezier(.2,.8,.2,1)}
#vue-outlook .ol-c.part{opacity:0;transform:translateX(12px)}
#vue-outlook .ol-ico{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--brume);color:var(--sapin)}
#vue-outlook .ol-ico svg{width:21px;height:21px}
#vue-outlook .ol-c[data-type=besoin] .ol-ico,#vue-outlook .ol-c[data-type=relance] .ol-ico{background:var(--ambre-fond);color:var(--ambre)}
#vue-outlook .ol-c h3{margin:0;font-size:15px;line-height:1.35;overflow-wrap:anywhere}
#vue-outlook .ol-c .ol-type{font:700 10.5px/1 var(--corps);letter-spacing:.12em;text-transform:uppercase;color:var(--doux);margin-bottom:5px}
#vue-outlook .ol-c p{margin:4px 0 0;font-size:13.5px;color:var(--encre);overflow-wrap:anywhere}
#vue-outlook .ol-c .ol-faits{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
#vue-outlook .ol-c .ol-faits span{font-size:12.5px;padding:3px 9px;border-radius:8px;background:var(--brume2);color:var(--encre)}
#vue-outlook .ol-c .ol-de{font-size:12px;color:var(--doux);margin-top:8px;overflow-wrap:anywhere}
#vue-outlook .ol-b{display:flex;flex-direction:column;gap:6px;min-width:128px}
#vue-outlook .ol-b .btn{min-height:40px}
#vue-outlook .ol-fil{list-style:none;margin:0 0 28px;padding:4px 16px;background:var(--blanc);border:1px solid var(--trait);border-radius:var(--r)}
#vue-outlook .ol-fil li{display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:10px;align-items:baseline;padding:10px 0;border-top:1px solid var(--trait);font-size:13.5px}
#vue-outlook .ol-fil li:first-child{border-top:0}
#vue-outlook .ol-fil li svg{width:17px;height:17px;color:var(--sapin);transform:translateY(3px)}
#vue-outlook .ol-fil li.ign svg{color:var(--doux)}
#vue-outlook .ol-fil li.ign span{color:var(--doux)}
#vue-outlook .ol-fil time{font-size:12px;color:var(--doux);white-space:nowrap;font-variant-numeric:tabular-nums}
#vue-outlook .ol-fil span{overflow-wrap:anywhere}
#vue-outlook .ol-regles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:10px}
#vue-outlook .ol-regles>div{padding:14px;border-radius:14px;background:var(--brume2);font-size:13px}
#vue-outlook .ol-regles b{display:block;margin-bottom:4px;font-size:13.5px;color:var(--encre)}
#vue-outlook .ol-vide{display:flex;gap:14px;align-items:center;padding:18px;border:1px dashed var(--trait);border-radius:var(--r);color:var(--doux);margin-bottom:28px}
#vue-outlook .ol-vide svg{width:26px;height:26px;color:var(--vert);flex:none}
#vue-outlook .ol-squelette{height:76px;border-radius:var(--r);background:linear-gradient(90deg,var(--brume2),var(--blanc),var(--brume2));background-size:200% 100%;animation:ol-sq 1.2s linear infinite}
@keyframes ol-sq{to{background-position:-200% 0}}
@media (prefers-reduced-motion:reduce){#vue-outlook .ol-squelette{animation:none}#vue-outlook .ol-c{transition:none}}
@media (max-width:860px){#vue-outlook .ol-etat{grid-template-columns:repeat(2,minmax(0,1fr))}#vue-outlook .ol-regles{grid-template-columns:1fr}
  #vue-outlook .ol-c{grid-template-columns:36px minmax(0,1fr)}#vue-outlook .ol-ico{width:36px;height:36px}#vue-outlook .ol-b{grid-column:1/-1;flex-direction:row;min-width:0;margin-top:8px}#vue-outlook .ol-b .btn{flex:1;min-height:44px}}`;
  document.head.appendChild(css);

  const ICO = {
    nouveau_contact: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="8" r="3.6"/><path d="M3.5 20c.8-3.6 3.4-5.6 6.5-5.6 1.3 0 2.5.3 3.5 1"/><path d="M18 14v6M15 17h6"/></svg>',
    besoin: svg("loupe", 1.9), rattacher: svg("carnet", 1.9), rendez_vous: svg("agenda", 1.9), relance: svg("rappel", 1.9),
  };
  const TYPE = { nouveau_contact: "Nouveau contact", besoin: "Besoin lu dans un mail", rendez_vous: "Rendez-vous lu dans un mail", relance: "Rappel lu dans un mail", rattacher: "Mail à ranger" };
  const ROLE = { client: "cherche un bien", proprietaire: "propriétaire", locataire: "locataire", notaire: "notaire", professionnel: "professionnel", inconnu: "" };
  const dFr = d => d ? d.split("-").reverse().join("/") : "";
  const quand = iso => { if (!iso) return "jamais"; const d = new Date(iso), a = new Date(), h = d.toLocaleTimeString("fr-BE", { hour: "2-digit", minute: "2-digit" });
    const m = Math.round((a - d) / 60e3); if (m < 1) return "à l'instant"; if (m < 60) return `il y a ${m} min`;
    return (d.toDateString() === a.toDateString() ? "aujourd'hui" : d.toLocaleDateString("fr-BE", { day: "numeric", month: "long" })) + " à " + h; };
  let serveur = null, charge = false, erreur = "";

  function carte(x) {
    const p = x.proposition || {}, b = p.bien && B[p.bien];
    const faits = [x.par ? "reconnu par " + (x.par === "client cité" ? "le nom du client cité" : "son " + x.par) : "", p.cherche_texte ? "" : ROLE[p.role || x.role] || "", p.tel, p.email, p.cherche_texte ? "cherche " + fmtMontants(p.cherche_texte) : "", b ? titreB(b.titre) + " · " + b.commune : "",
      p.rdv ? `rendez-vous le ${dFr(p.rdv.date)}${p.rdv.heure ? " à " + p.rdv.heure : ""}` : "", p.rappel ? `rappeler le ${dFr(p.rappel.date)}` : "",
      p.mails && p.mails.length > 1 ? `${p.mails.length} mails` : ""].filter(Boolean);
    const de = x.de ? `${esc(x.de.nom || x.de.email || "")}${x.de.sujet ? " · « " + esc(x.de.sujet) + " »" : ""}${x.de.date ? " · " + esc(dFr(x.de.date)) : ""}` : "";
    const oui = x.type === "nouveau_contact" ? "Créer la fiche" : x.type === "besoin" ? "Mettre à jour" : x.type === "rendez_vous" ? (p.remplace ? "Déplacer" : "Ajouter à l'agenda") : x.type === "rattacher" ? "Ranger sur sa fiche" : "Noter le rappel";
    return `<article class="ol-c" data-type="${esc(x.type)}" data-id="${esc(x.id)}"><span class="ol-ico">${ICO[x.type] || ICO.besoin}</span>
      <div><div class="ol-type">${esc(TYPE[x.type] || "À trier")}${x.sans_ia ? " · pas encore relu par l'IA" : ""}</div><h3>${esc(fmtMontants(x.titre))}</h3>${x.texte ? `<p>${esc(fmtMontants(x.texte))}</p>` : ""}
      ${faits.length ? `<div class="ol-faits">${faits.map(f => `<span>${esc(f)}</span>`).join("")}</div>` : ""}${de ? `<div class="ol-de">Lu dans : ${de}</div>` : ""}</div>
      <div class="ol-b"><button class="btn plein" data-ol-trier="valider" data-ol-id="${esc(x.id)}">${esc(oui)}</button><button class="btn" data-ol-trier="ignorer" data-ol-id="${esc(x.id)}">Écarter</button></div></article>`;
  }
  const ICO_FIL = { note: svg("mail", 1.9), rdv: svg("agenda", 1.9), fiche: svg("carnet", 1.9), "à trier": svg("question", 1.9), validé: svg("coche", 2), écarté: svg("points", 2), ignoré: svg("points", 2) };
  function fil() {
    const r = serveur && serveur.recents ? serveur.recents.filter(x => x.quoi !== "à trier") : liste("notes").slice(-12).reverse().map(n => ({ quoi: "note", texte: `${n.h.titre} → fiche de ${(C[n.cid] || {}).nom || "?"}`, quand: n.h.date + "T" + (n.h.heure || "12:00") + ":00" }));
    if (!r.length) return `<div class="ol-vide">${svg("mail", 1.7)}<div>Rien encore. Dès la première lecture, chaque mail rangé et chaque rendez-vous ajouté s'affichent ici.</div></div>`;
    return `<ul class="ol-fil">${r.slice(0, 25).map(x => `<li class="${x.quoi === "ignoré" || x.quoi === "écarté" ? "ign" : ""}">${ICO_FIL[x.quoi] || svg("mail", 1.9)}<span>${esc(fmtMontants(String(x.texte || "").replace(/^./, c => c.toUpperCase())))}</span><time>${esc(quand(x.quand))}</time></li>`).join("")}</ul>`;
  }
  function chiffres() {
    const t = serveur && serveur.dernier_tour, ia = serveur && serveur.ia;
    const eu = ia && ia.pret && ia.mois ? ia.mois.usd * 0.95 : null;
    const euro = eu === null ? "—" : eu < 0.01 ? "moins d'1 centime" : eu.toLocaleString("fr-BE", { style: "currency", currency: "EUR", minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const sync = !EL ? "version sur l'appareil" : !serveur ? "…" : serveur.en_cours ? "lecture en cours…" : quand(serveur.derniere_ok);
    return `<div class="ol-etat">
      <div class="ol-sync"><b>${esc(sync)}</b><span>dernière lecture${serveur && serveur.relie ? " · toutes les 15 min" : ""}</span></div>
      <div><b>${liste("notes").length}</b><span>mails rangés sur les fiches</span></div>
      <div><b>${liste("agenda").length}</b><span>rendez-vous Outlook dans ton agenda</span></div>
      <div><b>${serveur && serveur.cumul ? serveur.cumul.ignores : t ? t.ignores : "—"}</b><span>pubs et newsletters écartées${euro !== "—" ? ` · IA ce mois : ${esc(euro)}` : ""}</span></div></div>`;
  }
  function rendre() {
    const v = $("#vue-outlook"); if (!v) return;
    const relie = EL && serveur ? serveur.relie : EL && EL.microsoft && EL.microsoft.relie;
    const pret = EL && EL.microsoft && EL.microsoft.pret;
    const ORDRE = { nouveau_contact: 0, rattacher: 1, rendez_vous: 2, relance: 3, besoin: 4 };
    const at = liste("a_trier").slice().sort((a, b) => (ORDRE[a.type] ?? 9) - (ORDRE[b.type] ?? 9) || String(b.quand || "").localeCompare(String(a.quand || "")));
    let corps;
    if (!EL || !pret || !relie) {
      corps = `<div class="carte" style="margin-top:18px"><h3>${!EL ? "Outlook se lit dans ta version en ligne" : !pret ? "Le branchement est prêt, Mathys l'active avec toi" : "Relie ta boîte une fois"}</h3>
        <p class="note" style="font-size:14px">${!EL ? "Ouvre ton outil en ligne : il lit ta boîte et ton agenda Outlook, en lecture seule." : !pret ? "Une séance de quelques minutes : ensuite tes mails et ton agenda arrivent seuls sur tes fiches." : "Tu choisis ton compte chez Microsoft. L'outil lit seulement : il n'envoie, ne modifie et n'efface rien dans Outlook."}</p>
        ${EL && pret ? `<a class="btn plein" href="/microsoft/connecter" style="margin-top:10px">Relier ma boîte Outlook</a>` : ""}</div>`;
    } else {
      corps = `${chiffres()}
        <h2>À trier <small>${at.length ? `${at.length} en attente de ton accord` : "rien en attente"}</small></h2>
        ${at.length ? `<div class="ol-trier">${at.map(carte).join("")}</div>` : `<div class="ol-vide">${svg("coche", 2)}<div><b style="color:var(--encre)">Tout est trié.</b> Les nouveaux contacts et ce que l'assistant devine arrivent ici, jamais directement dans ton carnet.</div></div>`}
        <h2>Déjà fait <small>rangé par l'assistant, ou par toi d'un clic</small></h2>${fil()}`;
    }
    v.innerHTML = `<div class="ol-tete"><div><h1>Ta boîte et ton agenda, lus pour toi</h1>
      <p class="sous">Chaque mail d'un client va sur sa fiche, chaque rendez-vous Outlook dans ton agenda. Pubs et newsletters sont écartées.</p></div>
      ${EL && relie ? `<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="ol-pastille${serveur && serveur.erreur && !/plafond/.test(serveur.erreur) ? " att" : ""}"><i></i>${esc(serveur && serveur.erreur ? (/plafond/.test(serveur.erreur) ? "plafond IA du jour : la suite arrive sans résumé" : "dernier essai raté, nouvel essai dans 15 min") : "relié · " + (serveur ? serveur.compte || "" : ""))}</span>
        <button class="btn" data-ol-relire>${serveur && serveur.en_cours ? "Lecture…" : "Relire maintenant"}</button></div>` : ""}</div>
      ${corps}
      <div class="ol-regles"><div><b>Lecture seule</b>Rien n'est envoyé, écrit ni effacé dans ton Outlook.</div><div><b>Jamais sans toi</b>Un nouveau contact ou un besoin deviné attend ton clic. Ce qui est sûr (le mail d'un client connu, un rendez-vous) se range seul.</div><div><b>Un changement dans Outlook</b>Rendez-vous déplacé : la ligne bouge, elle ne se double pas. Annulé : elle part.</div></div>`;
  }
  async function charger() {
    if (!EL || charge) return; charge = true;
    try { const r = await fetch("/api/outlook", { headers: { "X-Immo": "1" }, credentials: "same-origin" }); if (r.ok) { serveur = await r.json(); erreur = ""; } else erreur = "état indisponible (" + r.status + ")"; }
    catch (e) { erreur = "hors ligne"; }
    charge = false; if (vueActive === "outlook") rendre();
  }
  RENDUS.outlook = () => { rendre(); charger(); };

  /* ---------- 3. un clic : le serveur applique, l'écran se met à jour juste après */
  let recharge = null;
  const calme = async () => { for (let i = 0; i < 40; i++) { const e = window.__enLigneEtat && window.__enLigneEtat(); if (!e || (!e.enAttente && !e.enVol)) return; await pause(150); } };
  document.addEventListener("click", async ev => {
    const b = ev.target.closest("[data-ol-trier], [data-ol-relire]"); if (!b || !b.closest("#vue-outlook")) return;
    if (b.dataset.olRelire !== undefined) {
      b.disabled = true; b.textContent = "Lecture…";
      try { const r = await fetch("/api/outlook/synchroniser", { method: "POST", headers: { "X-Immo": "1", "Content-Type": "application/json" }, credentials: "same-origin" }); const j = await r.json();
        if (!r.ok) throw new Error(j.erreur || r.status); serveur = j;
        const t = j.tour; toast(j.deja ? "Déjà relu il y a moins d'une minute" : t ? `Relu : ${t.notes} rangé${t.notes > 1 ? "s" : ""} sur les fiches, ${t.rdv_ajoutes + t.rdv_maj} rendez-vous, ${t.a_trier} à trier` : "Relu");
        if (t && (t.notes || t.rdv_ajoutes || t.rdv_maj || t.rdv_retires || t.a_trier)) setTimeout(() => location.reload(), 900); else rendre();
      } catch (e) { toast("Lecture impossible (" + e.message + ") : réessaie dans un moment"); b.disabled = false; b.textContent = "Relire maintenant"; }
      return;
    }
    const id = b.dataset.olId, action = b.dataset.olTrier, c = b.closest(".ol-c");
    c.querySelectorAll("button").forEach(x => { x.disabled = true; }); b.textContent = action === "valider" ? "…" : "…";
    await calme();
    try {
      const r = await fetch("/api/outlook/trier", { method: "POST", headers: { "X-Immo": "1", "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ id, action }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok && r.status !== 404) throw new Error(j.erreur || r.status);
      c.classList.add("part"); setTimeout(() => c.remove(), 230);
      OL.a_trier = liste("a_trier").filter(x => x.id !== id); rendreMenu(vueActive);
      toast(j.texte || (action === "valider" ? "Fait" : "Écarté"));
      clearTimeout(recharge); recharge = setTimeout(() => location.reload(), 1600);   // les fiches et l'agenda se remettent à jour depuis le serveur
    } catch (e) { c.querySelectorAll("button").forEach(x => { x.disabled = false; }); b.textContent = action === "valider" ? "Réessayer" : "Écarter"; toast("Pas enregistré (" + e.message + ") : réessaie"); }
  });
  window.BARKUS_OUTLOOK = { notes: () => liste("notes").length, agenda: () => liste("agenda").length, aTrier: nbATrier };
})();
