/* Dictée « rien n'est perdu » (décision du projet, 28/11) — chargé après le code de l'outil.
   1. Le rond micro devient un vrai bouton : reconnaissance vocale du navigateur (Chrome, Edge, Safari), état visible,
      erreurs expliquées avec une issue (la dictée du Mac, le micro du clavier du téléphone, ou taper).
   2. Les règles lisent d'abord (dictee.js, gratuit, sur l'appareil). Quand un champ manque ou doute, l'assistant IA peut relire
      la phrase : en chantier tant que la clé n'est pas branchée (window.DICTEE_IA absent).
   3. Rien n'est perdu : « Garder dans À trier » range le texte brut, même quand rien n'est compris ; à l'enregistrement,
      le texte brut va dans l'historique de la fiche (déjà le cas dans l'outil).
   4. Phrases à apprendre : chaque dictée que les règles n'ont pas entièrement comprise est notée (dans les données de l'agence) ;
      Réglages › Phrases à apprendre : export où noms, téléphones et e-mails sont masqués, pour améliorer les règles. */
(function () {
  "use strict";
  if (typeof memo === "undefined" || typeof garder !== "function" || !document.querySelector("#vue-dictee")) return;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const MAX_JOURNAL = 300, auj = () => (E.agence && E.agence.date_reference) || new Date().toISOString().slice(0, 10);
  const heure = () => new Date().toTimeString().slice(0, 5);
  memo.a_trier = Array.isArray(memo.a_trier) ? memo.a_trier : [];
  memo.journal_dictee = Array.isArray(memo.journal_dictee) ? memo.journal_dictee : [];

  const css = document.createElement("style");
  css.textContent = `
  .micro button.rond{width:48px;height:48px;border:0;cursor:pointer;flex:none;display:grid;place-items:center;border-radius:50%;background:var(--sapin);color:#fff;transition:transform .12s ease,box-shadow .2s ease}
  .micro button.rond:active{transform:scale(.94)}
  .micro button.rond:focus-visible{outline:3px solid var(--glacier);outline-offset:2px}
  .micro button.rond svg{width:22px;height:22px}
  .micro button.rond.on{background:var(--rouge);animation:micro-onde 1.4s ease-out infinite;transform:none}
  @keyframes micro-onde{0%{box-shadow:0 0 0 0 rgba(163,48,42,.35)}100%{box-shadow:0 0 0 14px rgba(163,48,42,0)}}
  @media (prefers-reduced-motion:reduce){.micro button.rond.on{animation:none;box-shadow:0 0 0 4px rgba(163,48,42,.25)}}
  .micro button.rond.erreur{background:var(--ambre)}
  .micro .etat{display:flex;flex-direction:column;gap:2px;min-width:0}
  .micro .etat b{color:var(--encre);font-size:14px}
  .micro .etat .issue{font-size:12.5px;color:var(--doux)}
  .micro .provisoire{font-style:italic;color:var(--doux)}
  .ia-relire{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-top:12px;padding:12px 14px;border-radius:14px;background:var(--brume2);border:1px dashed var(--trait)}
  .ia-relire p{margin:0;flex:1 1 220px;font-size:13.5px}
  .a-trier{margin-top:22px}
  .a-trier li{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border:1px solid var(--trait);border-radius:12px;background:var(--blanc);margin-top:8px}
  .a-trier li p{margin:0;flex:1;min-width:0;overflow-wrap:anywhere;font-size:14px}
  .a-trier li small{display:block;color:var(--doux);margin-top:2px}
  .a-trier ul{list-style:none;padding:0;margin:0}
  @media (max-width:860px){.micro button.rond{width:56px;height:56px}}`;
  document.head.appendChild(css);

  // ---------- 1. le micro
  let reco = null, ecoute = false, arretVoulu = false, base = "";
  const MESSAGES = {
    "not-allowed": ["Le micro est bloqué pour cette page.", "Autorise le micro (icône à gauche de l'adresse), ou dicte avec ton Mac : appuie deux fois sur fn, le texte s'écrit dans la case."],
    "service-not-allowed": ["Ce navigateur refuse la dictée ici.", "Dicte avec ton Mac (fn deux fois) ou le micro du clavier de ton téléphone ; ou tape ta note."],
    "audio-capture": ["Aucun micro trouvé.", "Branche ou active un micro, ou tape ta note."],
    "network": ["La dictée du navigateur a besoin d'internet.", "Sans réseau, la dictée du Mac marche : appuie deux fois sur fn."],
    "no-speech": ["Je n'ai rien entendu.", "Touche le micro et parle normalement, près de l'ordinateur."],
    "language-not-supported": ["Le français n'est pas proposé par ce navigateur.", "Dicte avec ton Mac (fn deux fois) ou tape ta note."]
  };
  function afficher(mode, titre, issue) {
    const r = document.querySelector("#rond"), e = document.querySelector("#micro-etat"); if (!r || !e) return;
    r.classList.toggle("on", mode === "ecoute"); r.classList.toggle("erreur", mode === "erreur");
    r.setAttribute("aria-pressed", mode === "ecoute" ? "true" : "false");
    r.setAttribute("aria-label", mode === "ecoute" ? "Arrêter la dictée" : "Dicter avec le micro");
    e.innerHTML = `<b>${esc(titre)}</b>${issue ? `<span class="issue">${esc(issue)}</span>` : ""}`;
  }
  function repos() {
    if (!SR) return afficher("repos", "Ce navigateur ne sait pas dicter (Firefox).", "Dicte avec ton Mac : appuie deux fois sur fn. Au téléphone : le micro du clavier. Le texte s'écrit dans la case.");
    afficher("repos", "Touche le micro et parle.", "Ou la dictée de ton appareil : fn deux fois sur Mac, le micro du clavier sur téléphone.");
  }
  function ecrire(fin, provisoire) {
    const ta = document.querySelector("#dictee-t"); if (!ta) return;
    ta.value = base + fin + provisoire;
    ta.dispatchEvent(new Event("input", {bubbles: true}));   // l'outil relit à chaque morceau
  }
  function demarrer() {
    if (!SR) { repos(); document.querySelector("#dictee-t")?.focus(); return; }
    if (ecoute) { arretVoulu = true; try { reco.stop(); } catch (e) { afficher("repos", "Dictée arrêtée.", ""); ecoute = false; } return; }
    const ta = document.querySelector("#dictee-t"); base = ta && ta.value.trim() ? ta.value.replace(/\s*$/, " ") : "";
    reco = new SR(); reco.lang = "fr-BE"; reco.continuous = true; reco.interimResults = true; arretVoulu = false;
    reco.onstart = () => { ecoute = true; afficher("ecoute", "J'écoute… parle normalement.", "Touche le rond rouge quand tu as fini."); };
    reco.onresult = e => {
      let fin = "", prov = "";
      // les morceaux se suivent avec un espace, sans point : un point ajouté couperait « … cherche un commerce » de « 1200 € par mois » (bon-sens, 29/11)
      for (let i = 0; i < e.results.length; i++) { const x = e.results[i]; if (x.isFinal) fin += x[0].transcript.trim() + " "; else prov += x[0].transcript; }
      ecrire(fin, prov);
    };
    reco.onerror = e => {
      if (e.error === "aborted") return;
      const m = MESSAGES[e.error] || ["La dictée s'est arrêtée (" + e.error + ").", "Réessaie, ou dicte avec ton Mac (fn deux fois)."];
      ecoute = false; arretVoulu = true; afficher("erreur", m[0], m[1]);
    };
    reco.onend = () => {
      const etaitEnErreur = document.querySelector("#rond")?.classList.contains("erreur");
      ecoute = false; if (etaitEnErreur) return;
      const ta2 = document.querySelector("#dictee-t");
      if (ta2) { ta2.value = ta2.value.replace(/\s+$/, ""); ta2.dispatchEvent(new Event("input", {bubbles: true})); }
      if (arretVoulu) afficher("repos", "C'est noté.", "Vérifie à droite ce que j'ai compris, puis Enregistrer.");
      else afficher("repos", "Micro coupé après un silence.", "Touche le micro pour reprendre : la suite s'ajoute au texte.");
    };
    try { reco.start(); afficher("ecoute", "J'ouvre le micro…", "Autorise le micro si le navigateur le demande."); }
    catch (e) { afficher("erreur", "Le micro n'a pas pu s'ouvrir.", "Dicte avec ton Mac (fn deux fois), ou tape ta note."); }
  }

  // ---------- 2 à 4 : sous « Ce que j'ai compris »
  const incomplet = r => !!r && !!r.texte && (!r.client || (r.manque || []).length > 0 || Object.entries(r.doute || {}).some(([k, v]) => k !== "tech" && v === true));
  function noter(r, geste) {   // une phrase que les règles n'ont pas entièrement comprise
    if (!incomplet(r)) return;
    const j = memo.journal_dictee, dernier = j[j.length - 1];
    const ligne = {date: auj(), heure: heure(), geste, texte: r.texte, manque: (r.manque || []).slice(0, 6),
      lu: {nom: !!r.client, tel: !!(r.client && r.client.tel), type: !!(r.cherche && r.cherche.type), surface: !!(r.cherche && r.cherche.surface), budget: !!(r.cherche && r.cherche.budget), communes: !!(r.cherche && r.cherche.communes && r.cherche.communes.length), rappel: !!r.rappel},
      doute: Object.keys(r.doute || {}).filter(k => k !== "tech" && r.doute[k] === true), ia: null};
    if (dernier && dernier.texte === ligne.texte) j[j.length - 1] = ligne; else j.push(ligne);
    if (j.length > MAX_JOURNAL) j.splice(0, j.length - MAX_JOURNAL);
    garder();
  }
  function aTrier(texte) {
    const t = String(texte || "").trim(); if (!t) return false;
    memo.a_trier.unshift({id: "t-" + Date.now().toString(36), date: auj(), heure: heure(), texte: t}); garder(); return true;
  }
  function enrichirCompris() {
    const el = document.querySelector("#compris"); if (!el || el.querySelector(".ia-relire, [data-a-trier]")) return;
    const r = typeof dicteeLue !== "undefined" ? dicteeLue : null; if (!r || !r.texte) return;
    const actions = el.querySelector(".actions");
    if (actions) actions.insertAdjacentHTML("beforeend", `<button class="btn" data-a-trier title="Le texte est gardé tel quel, tu le ranges plus tard">Garder dans « À trier »</button>`);
    else el.insertAdjacentHTML("beforeend", `<div class="actions"><button class="btn plein" data-a-trier>Garder dans « À trier »</button></div>`);
    if (incomplet(r)) {
      const ia = typeof window.DICTEE_IA === "function";
      el.insertAdjacentHTML("beforeend", `<div class="ia-relire"><p><b>Pas tout compris ?</b> L'assistant IA peut relire ta phrase et remplir ce qui manque. Tu vérifies avant d'enregistrer.</p>
        ${ia ? `<button class="btn plein" data-ia-relire>Faire relire par l'IA</button>` : `<span class="chantier-b">En chantier</span><button class="btn" disabled title="Au branchement de l'assistant IA">Faire relire par l'IA</button>`}</div>`);
    }
  }
  async function relireIA(bouton) {
    const r = dicteeLue; if (!r || typeof window.DICTEE_IA !== "function") return;
    bouton.disabled = true; bouton.textContent = "L'IA relit…";
    try {
      const champs = await window.DICTEE_IA(r.texte, {ref: auj()});
      const j = memo.journal_dictee; const l = j.slice().reverse().find(x => x.texte === r.texte); if (l) { l.ia = champs; garder(); }
      // l'IA rend un texte remis en ordre, que les règles relisent : Benjamin voit et coche comme d'habitude
      if (champs && champs.texte_reformule) { const ta = document.querySelector("#dictee-t"); ta.value = champs.texte_reformule; ta.dispatchEvent(new Event("input", {bubbles: true})); toast("Relu par l'IA : vérifie avant d'enregistrer"); }
      else toast("L'IA n'a rien trouvé de plus : complète ta note ou garde-la dans « À trier »");
    } catch (e) { bouton.disabled = false; bouton.textContent = "Faire relire par l'IA"; toast("L'IA n'a pas répondu (" + (e && e.message || "réseau") + ") : ta note reste là, réessaie ou garde-la dans « À trier »"); }
  }
  function rendreATrier() {
    const v = document.querySelector("#vue-dictee"); if (!v) return;
    v.querySelector(".a-trier")?.remove();
    if (!memo.a_trier.length) return;
    v.insertAdjacentHTML("beforeend", `<section class="a-trier" aria-labelledby="a-trier-t"><h2 id="a-trier-t">À trier <small>${memo.a_trier.length} note${memo.a_trier.length > 1 ? "s" : ""} gardée${memo.a_trier.length > 1 ? "s" : ""} telle${memo.a_trier.length > 1 ? "s" : ""} quelle${memo.a_trier.length > 1 ? "s" : ""}</small></h2><ul>
      ${memo.a_trier.map(x => `<li><p>${esc(x.texte)}<small>${esc(x.date.split("-").reverse().join("/"))} à ${esc(x.heure)}</small></p><button class="btn" data-reprendre="${esc(x.id)}">Reprendre</button><button class="btn" data-jeter="${esc(x.id)}" aria-label="Supprimer cette note">Supprimer</button></li>`).join("")}</ul></section>`);
  }
  function brancherVue() {
    const rond = document.querySelector("#vue-dictee .micro .rond");
    if (rond && rond.tagName !== "BUTTON") {
      const b = document.createElement("button"); b.type = "button"; b.className = "rond"; b.id = "rond"; b.innerHTML = rond.innerHTML;
      b.setAttribute("aria-pressed", "false"); b.setAttribute("aria-label", "Dicter avec le micro"); b.title = "Dicter avec le micro";
      const txt = rond.nextElementSibling; rond.replaceWith(b);
      if (txt) { txt.id = "micro-etat"; txt.className = "etat"; }
      ecoute = false; repos();
    }
    if (!document.querySelector("#vue-dictee .a-trier") && memo.a_trier.length) rendreATrier();
    enrichirCompris();
  }
  new MutationObserver(brancherVue).observe(document.querySelector("#vue-dictee"), {childList: true, subtree: true});

  document.addEventListener("click", e => {
    const t = e.target.closest("button"); if (!t) return;
    if (t.id === "rond" && t.closest("#vue-dictee")) { e.preventDefault(); demarrer(); return; }
    if (t.matches("[data-enregistrer-dictee]")) noter(dicteeLue, "enregistrée");
    if (t.matches("[data-a-trier]")) {
      const r = dicteeLue; noter(r, "à trier");
      if (aTrier(r && r.texte)) { if (reco && ecoute) { arretVoulu = true; try { reco.stop(); } catch (x) { ecoute = false; } }
        dicteeTexte = ""; rendreDictee(); toast("Gardé dans « À trier » : rien n'est perdu"); }
    }
    if (t.matches("[data-ia-relire]")) relireIA(t);
    if (t.matches("[data-reprendre]")) {
      const i = memo.a_trier.findIndex(x => x.id === t.dataset.reprendre); if (i < 0) return;
      const [x] = memo.a_trier.splice(i, 1); garder(); dicteeTexte = x.texte; rendreDictee(); document.querySelector("#dictee-t")?.focus();
      toast("Note reprise : complète-la, puis Enregistrer");
    }
    if (t.matches("[data-jeter]")) {
      const i = memo.a_trier.findIndex(x => x.id === t.dataset.jeter); if (i < 0) return;
      const [x] = memo.a_trier.splice(i, 1); garder(); rendreATrier();
      toast("Note supprimée", ["Annuler", () => { memo.a_trier.splice(i, 0, x); garder(); rendreATrier(); }]);
    }
    if (t.matches("[data-exporter-phrases]")) exporter();
  }, true);
  // « Effacer » ou quitter l'écran avec une note non enregistrée : on la note aussi (elle reste dans la case de toute façon)
  document.addEventListener("click", e => { if (e.target.closest("[data-effacer-dictee]")) { const r = dicteeLue; if (r && r.texte) noter(r, "effacée"); } }, true);

  // ---------- 4. Réglages › Phrases à apprendre (export masqué pour l'équipe)
  const COMMUNES = () => new Set([...(E.biens || []).map(b => b.commune), ...Object.values(E.secteurs || {}).flat()].map(x => DICTEE.norm(x)));
  function masquer(t) {
    const cs = COMMUNES();
    return String(t)
      .replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, "[e-mail]")
      .replace(/(?:\+32|\b0)[\s./-]?\d(?:[\s./-]?\d){7,9}\b/g, "[téléphone]")
      .replace(/\b(?:monsieur|madame|mme|m\.)\s+[A-ZÀ-Ý][\wà-ÿ'’-]+/gi, "[civilité Nom]")
      .replace(/\b[A-ZÀ-Ý][a-zà-ÿ'’-]+(?:[ -](?:(?:van|von|der|den|de|du|le|la)\s+)*[A-ZÀ-Ý][a-zà-ÿ'’-]+)+/g, m => cs.has(DICTEE.norm(m)) || /^(Rendez|Alors|Donc|Bon|Je|Il|Elle|Son|Sa|Rappel|Budget|Notez|C'était)\b/.test(m) ? m : "[Prénom Nom]");
  }
  function exporter() {
    const lignes = memo.journal_dictee.map(x => Object.assign({}, x, {texte: masquer(x.texte), manque: x.manque.map(masquer), ia: x.ia ? "relu par l'IA" : null}));
    const blob = new Blob([JSON.stringify({agence: E.agence && E.agence.nom, exporte_le: new Date().toISOString(), phrases: lignes}, null, 1)], {type: "application/json"});
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `phrases-a-apprendre-${auj()}.json`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast(`${lignes.length} phrase${lignes.length > 1 ? "s" : ""} exportée${lignes.length > 1 ? "s" : ""}, noms, téléphones et e-mails masqués`);
  }
  function brancherReglages() {
    const v = document.querySelector("#vue-reglages"); if (!v || v.querySelector("#phrases-apprendre") || !v.firstElementChild) return;
    const n = memo.journal_dictee.length;
    v.insertAdjacentHTML("beforeend", `<div class="carte" id="phrases-apprendre" style="margin-top:18px"><h3>Phrases à apprendre</h3>
      <p class="note">${n ? `${n} dictée${n > 1 ? "s" : ""} que les règles n'ont pas entièrement comprise${n > 1 ? "s" : ""}.` : "Aucune pour l'instant : chaque dictée mal comprise sera notée ici."} Elles servent à améliorer la lecture. L'export masque les noms, les téléphones et les e-mails.</p>
      <button class="btn" data-exporter-phrases${n ? "" : " disabled"}>Exporter (données masquées)</button></div>`);
  }
  new MutationObserver(brancherReglages).observe(document.querySelector("#vue-reglages"), {childList: true});
  window.DICTEE_PLUS = {masquer, incomplet, version: "2026-11-28"};
  brancherVue(); brancherReglages();
})();
