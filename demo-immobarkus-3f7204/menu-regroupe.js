/* Menu regroupé (29/11) · mission « CRM · menu regroupé ».
   Ce qui sert tous les jours reste devant (heatmap des personas du 28/11) ; le rare se range :
   - Réglages, Outils branchés (connecteurs, clés), Mes données, Avancement et À propos : une seule entrée « Paramètres »,
     épinglée en bas du menu, avec des sous-onglets en tête de ces 5 écrans ;
   - Standard IA : dans « Plus » tant qu'il n'est pas installé (version prête : écran en chantier) ; devant dans la démo, où il marche.
   Les écrans, leurs adresses (#reglages, #connecteurs…), les raccourcis G+lettre et la palette ne changent pas.
   Chargé en dernier. */
(function () {
  "use strict";
  const PRET = !!(window.ETAT && window.ETAT.pret);
  const STD_INSTALLE = !PRET;   // version prête : le standard s'installe après le branchement d'Outlook
  const PARAM = ["reglages", "connecteurs", "donnees", "bientot", "apropos"];
  const LIB = { reglages: "Réglages", connecteurs: "Outils branchés", donnees: "Mes données", apropos: "À propos" };
  const lib = k => LIB[k] || NOM_VUE[k] || k;   // « Avancement » (prête) ou « Bientôt » (démo)

  // « Plus » ne garde que les écrans de travail ; le standard y entre s'il n'est pas installé
  for (const k of ["reglages", "connecteurs", "donnees"]) { const i = SECONDAIRES.indexOf(k); if (i >= 0) SECONDAIRES.splice(i, 1); }
  if (!STD_INSTALLE && !SECONDAIRES.includes("standard")) SECONDAIRES.push("standard");

  const css = document.createElement("style");
  css.textContent = `
nav.sections .param-bas{display:flex;flex-direction:column;gap:0;margin-top:auto;padding-top:10px;border-top:1px solid rgba(255,255,255,.14)}
nav.sections .param-bas button{font-size:14px;padding:8px 12px;gap:12px;color:#d7ebe8}
nav.sections .param-bas button svg{width:19px;height:19px}
nav.sections .param-bas .param-l{display:flex;flex-direction:column;gap:2px;min-width:0}
nav.sections .param-bas .param-s{font-size:12px;font-weight:400;color:#a9d0ca;line-height:1.25}
.param-tete{display:flex;flex-direction:column;gap:10px;margin:-4px 0 22px}
.param-sur{display:flex;align-items:center;gap:7px;font:700 11px/1 var(--corps);letter-spacing:.14em;text-transform:uppercase;color:var(--doux)}
.param-onglets{position:relative;display:flex;gap:4px;border-bottom:1px solid var(--trait);overflow-x:auto;scrollbar-width:none}
.param-onglets::-webkit-scrollbar{display:none}
.param-onglets button{flex:none;display:inline-flex;align-items:center;gap:8px;min-height:42px;padding:8px 14px 10px;border:0;background:none;color:var(--doux);font:500 14px/1 var(--corps);cursor:pointer;border-radius:10px 10px 0 0;margin-bottom:-1px;box-shadow:inset 0 -2px 0 transparent;transition:color 140ms ease,box-shadow 180ms cubic-bezier(.2,.8,.2,1),background-color 140ms ease}
.param-onglets button svg{width:17px;height:17px;opacity:.8}
@media (hover:hover) and (pointer:fine){.param-onglets button:hover{color:var(--encre);background:var(--brume2)}}
@media (hover:none){nav.sections button:not([aria-current]):hover{background:none;color:#d7ebe8}}
.param-onglets button:active{background:var(--brume)}
.param-onglets button[aria-current=page]{color:var(--sapin);font-weight:600;box-shadow:inset 0 -2px 0 var(--sapin)}
.param-onglets button[aria-current=page] svg{opacity:1}
.param-onglets button:focus-visible{outline:2px solid var(--sarcelle2);outline-offset:-2px}
@media (max-width:1024px){.param-onglets button{min-height:44px}}
@media (max-width:700px){.param-tete{margin:0 -16px 18px}.param-sur{padding:0 16px}.param-onglets{padding:0 12px;scroll-padding-inline:12px;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 16px,#000 calc(100% - 28px),transparent);mask-image:linear-gradient(90deg,transparent 0,#000 16px,#000 calc(100% - 28px),transparent)}.param-onglets button{padding:8px 12px 10px}}
nav.sections .plus svg{margin:0 1.5px}
nav.sections .plus-n{min-width:28px;text-align:center}
nav.sections .plus[aria-expanded=true] .plus-n{visibility:hidden}
nav.sections button:focus-visible{outline:2px solid #fff;outline-offset:-2px}
nav.sections button{transition:background-color 140ms ease,color 140ms ease,transform 120ms ease}
nav.sections button:active{background:rgba(255,255,255,.18);transform:scale(.98)}
nav.sections .param-bas{padding-bottom:max(10px,env(safe-area-inset-bottom))}
@media (prefers-reduced-motion:reduce){.param-onglets button,nav.sections button{transition:none}nav.sections button:active{transform:none}}`;
  document.head.appendChild(css);

  /* ---------- le menu */
  const menuAvant = rendreMenu;
  rendreMenu = function (v) {
    menuAvant(v);
    const nav = $("#sections"); if (!nav) return;
    const plusL = nav.querySelector("#menu-plus");
    // standard pas installé : son entrée de devant part, celle de « Plus » reste (ajoutée par SECONDAIRES)
    if (!STD_INSTALLE) { const devant = [...nav.querySelectorAll(':scope > button[data-vue="standard"]')]; devant.forEach(b => b.remove()); }
    if (plusL) { const n = plusL.querySelectorAll("button[data-vue]").length; const c = nav.querySelector(".plus-n"); if (c) c.textContent = n; }
    // Avancement et À propos quittent le bas du menu ; « Paramètres » y prend leur place
    const bas = nav.querySelector(".discret");
    const ici = PARAM.includes(v);
    const html = `<button data-vue="reglages" data-param title="Paramètres : réglages, outils branchés, tes données, aide · touches G puis L"${ici ? ' aria-current="page"' : ""}>${svg("reglages")}<span class="param-l">Paramètres<span class="param-s">Relances, Outlook, données</span></span></button>`;
    if (bas) { bas.className = "param-bas"; bas.innerHTML = html; } else nav.insertAdjacentHTML("beforeend", `<div class="param-bas">${html}</div>`);
  };

  /* ---------- les sous-onglets en tête des 5 écrans */
  function tete(k) {
    return `<div class="param-tete" data-param-tete>
      <span class="param-sur">Paramètres</span>
      <nav class="param-onglets" aria-label="Paramètres">${PARAM.map(x => `<button data-param-onglet="${x}"${x === k ? ' aria-current="page"' : ""}>${svg(x, 1.9)}${esc(lib(x))}</button>`).join("")}</nav>
    </div>`;
  }
  // Réglages : la carte « Relances » (délai, nombre par semaine), cherchée par les personas, passe avant le bloc du standard
  function relancesDabord() {
    const v = document.getElementById("vue-reglages"), std = v && v.querySelector(":scope > #regl-standard"), deux = v && v.querySelector(":scope > .deux");
    if (std && deux && (std.compareDocumentPosition(deux) & Node.DOCUMENT_POSITION_FOLLOWING)) deux.after(std);
  }
  function poser(k) {
    const s = document.getElementById("vue-" + k); if (!s) return;
    if (k === "reglages") relancesDabord();
    const t = s.querySelector(":scope > [data-param-tete]");
    if (t && s.firstElementChild === t) return;
    if (t) t.remove();
    s.insertAdjacentHTML("afterbegin", tete(k));
    const choisi = s.querySelector('[data-param-onglet][aria-current="page"]');
    if (choisi) { const l = choisi.parentElement; l.scrollLeft = Math.max(0, choisi.offsetLeft - (l.clientWidth - choisi.offsetWidth) / 2); }
  }
  for (const k of PARAM) {
    const r = RENDUS[k]; if (!r) continue;
    RENDUS[k] = function (...a) { const x = r.apply(this, a); poser(k); return x; };
    const s = document.getElementById("vue-" + k);
    if (s) new MutationObserver(() => { if (s.firstElementChild && !s.firstElementChild.matches("[data-param-tete]")) poser(k); }).observe(s, { childList: true });
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-param-onglet]"); if (!b) return;
    const k = b.dataset.paramOnglet; if (k === vueActive) return;
    montrer(k, true);
    document.querySelector(`#vue-${k} [data-param-onglet="${k}"]`)?.focus({ preventScroll: true });
  });

  /* ---------- la recherche du haut trouve les réglages par leurs mots (« délai », « Outlook », « clé »…) */
  const MOTS = [
    ["reglages", "Délai de relance, horaires, vacances", "Paramètres › Réglages", "reglage parametre relance relancer delai jours horaire standard vacances transfert zone garde"],
    ["connecteurs", "Outils branchés : Outlook, Excel, ton site", "Paramètres › Outils branchés", "outlook excel cle api acces brancher branchement connecteur outil immoweb onedrive boite mail agenda site"],
    ["donnees", "Mes données : Excel, contacts, export", "Paramètres › Mes données", "donnee donnees export exporter sauvegarde import importer fichier contacts excel"]
  ];
  const paletteAvant = itemsPalette;
  itemsPalette = function (v) {
    const out = paletteAvant(v); const q = norm(String(v || "").trim()); if (q.length < 3) return out;
    const l = MOTS.filter(m => m[3].split(" ").some(w => w.startsWith(q) || (q.length >= 4 && q.startsWith(w))))
      .map(m => ({ ico: svg(m[0]), label: m[1], sous: m[2], run: () => montrer(m[0], true) }));
    if (l.length) out.push({ g: "Réglages" }, ...l);
    return out;
  };

  rendreMenu(typeof vueActive !== "undefined" ? vueActive : "accueil");
})();
