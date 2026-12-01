/* Actions « un coup d'œil » (refonte UX du 28/11).
   Chaque bouton dit ce qu'il fait : une icône d'un seul jeu (trait 1,8, grille 24) et une couleur par famille.
     dicter (micro, corail : le geste n° 1)   appeler (téléphone, vert)   écrire / copier (enveloppe, copie, bleu)
     planifier (calendrier, violet)   valider (coche, sapin)   créer (plus, sapin)   supprimer (corbeille, rouge)
     fichier, connecter, ouvrir, modifier (neutres, icône seule colorée en gris-encre)
   Hiérarchie : un bouton plein par écran ; un « plein » répété dans une liste devient teinté (une ligne = une action douce).
   Rien d'autre ne change : mêmes boutons, mêmes libellés, mêmes gestes. Le classement se fait sur le libellé (ou data-famille). */
(() => {
  const P = (d) => d;
  const ICO = {
    micro: P('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
    tel: P('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'),
    mail: P('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>'),
    copie: P('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
    agenda: P('<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
    coche: P('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
    plus: P('<path d="M12 5v14M5 12h14"/>'),
    corbeille: P('<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5M10 11v5M14 11v5"/>'),
    croix: P('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>'),
    fleche: P('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    crayon: P('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>'),
    telecharger: P('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
    importer: P('<path d="M12 15V4M7 9l5-5 5 5M5 20h14"/>'),
    imprimer: P('<path d="M7 9V4h10v5"/><rect x="3.5" y="9" width="17" height="8" rx="2"/><path d="M7 14h10v6H7z"/>'),
    prise: P('<path d="M9 7V3M15 7V3"/><path d="M6 7h12v4a6 6 0 0 1-12 0z"/><path d="M12 17v4"/>'),
    lecture: P('<path d="M8 5.5v13l10.5-6.5z"/>'),
    loupe: P('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/>'),
    externe: P('<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
    signer: P('<path d="M3 19c2.5 0 3.5-3 5.5-3s1.5 3 3.5 3 2.5-2 4-2"/><path d="m14.5 4.5 4 4L11 16H7v-4z"/>'),
    courbe: P('<path d="M4 20V4M4 20h16"/><path d="M7 16c3-1 5-5 12-9"/>'),
    rejouer: P('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/>')
  };
  const svgUX = k => `<svg class="ux-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;
  window.svgUX = svgUX;

  // [motif sur le libellé, famille, icône] : le premier qui colle gagne
  const REGLES = [
    [/^(écouter|rejouer|réécouter|jouer)|l'appel$|l'alerte$/i, "neutre", "lecture"],
    [/dict/i, "dicter", "micro"],
    [/signer|itsme/i, "valider", "signer"],
    [/^refuser/i, "supprimer", "croix"],
    [/^(appeler|rappeler|accepter)|^appel\b/i, "appeler", "tel"],
    [/^copier|copier$/i, "ecrire", "copie"],
    [/supprim|effacer|^retirer|^vider/i, "supprimer", "corbeille"],
    [/^(écrire|répondre|envoyer)|e-?mail|\bmail\b/i, "ecrire", "mail"],
    [/rendez-vous|rappel|échéance|agenda|planifi|horaires|vacances|déplacer|programmer/i, "planifier", "agenda"],
    [/^(valider|tout valider|marquer|enregistrer|garder|confirmer|terminer)|^fait\b|signée|il est loué|^c'est bon|^ok\b/i, "valider", "coche"],
    [/^(nouve|créer|ajouter|\+)/i, "creer", "plus"],
    [/^(importer|choisir|glisser|lire (un|le|des|mes))|dossier/i, "fichier", "importer"],
    [/imprimer|pdf|page pour le client/i, "fichier", "imprimer"],
    [/connect|brancher|branchement/i, "neutre", "prise"],
    [/excel|\.xlsx|csv|export|télécharger|sauvegarde|fichier/i, "fichier", "telecharger"],
    [/estim|loyer|courbe/i, "neutre", "courbe"],
    [/retouch|corriger|modifier|éditer|changer/i, "neutre", "crayon"],
    [/publier|remettre en ligne|en ligne|ton site|immoweb/i, "neutre", "externe"],
    [/cherch/i, "neutre", "loupe"],
    [/^(annuler|fermer|pas maintenant|plus tard|non\b)/i, "neutre", "croix"],
    [/essayer|exemple/i, "neutre", "lecture"],
    [/^(revenir|reprendre|recommencer|réessayer)/i, "neutre", "rejouer"]
  ];
  const SEL = "button.btn, a.btn, .contact-actions > a, .contact-actions > button";
  const lib = b => (b.dataset.uxLib || b.textContent || b.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim();
  function classer(b) {
    if (b.dataset.famille) return [b.dataset.famille, b.dataset.icone || "fleche"];
    const t = lib(b);
    for (const [m, f, i] of REGLES) if (m.test(t)) return [f, i];
    return ["neutre", "fleche"];
  }
  const FAMS = ["dicter", "appeler", "ecrire", "planifier", "valider", "creer", "supprimer", "fichier", "neutre"];
  function decorer(b) {
    const t = lib(b);
    if (b.dataset.ux === t) return;
    const [f, i] = classer(b);
    FAMS.forEach(x => b.classList.remove("fam-" + x));
    b.classList.add("ux", "fam-" + f);
    // une seule icône, celle de la famille : remplace l'icône de tête si le bouton en avait une
    const tete = b.firstElementChild && b.firstElementChild.tagName.toLowerCase() === "svg" ? b.firstElementChild : null;
    if (!b.dataset.uxGarder && !b.closest(".exemples")) {
      const tmp = document.createElement("span"); tmp.innerHTML = svgUX(i); const n = tmp.firstChild;
      if (tete) tete.replaceWith(n); else if (!b.querySelector("svg.ux-i")) b.insertBefore(n, b.firstChild);
    }
    b.dataset.ux = t;
  }
  // un « plein » répété dans un même écran (liste) devient teinté ; seul reste plein le bouton unique de l'écran
  function hierarchie() {
    document.querySelectorAll("#main > .vue, #tiroir, #modale").forEach(z => {
      // jury du 28/11 : un bouton plein par ligne se lit mieux qu'un teinté pâle ; on ne garde le teinté que pour
      // un second « plein » dans la même ligne (deux actions fortes côte à côte)
      z.querySelectorAll(".btn.plein").forEach(b => { const l = b.parentElement; const pleins = l ? [...l.children].filter(x => x.classList && x.classList.contains("plein")) : [];
        b.classList.toggle("ux-teinte", pleins.length > 1 && pleins.indexOf(b) > 0); });
    });
  }
  let prevu = false;
  function passe() {
    prevu = false;
    document.querySelectorAll(SEL).forEach(decorer);
    hierarchie();
  }
  const planifier = () => { if (!prevu) { prevu = true; requestAnimationFrame(passe); } };
  new MutationObserver(planifier).observe(document.body, {childList: true, subtree: true, characterData: true});
  passe();

  // retour immédiat : copier / valider → l'icône devient une coche une seconde (le toast dit le reste)
  document.addEventListener("click", e => {
    const b = e.target.closest(".btn.ux.fam-ecrire, .btn.ux.fam-valider"); if (!b || b.disabled) return;
    const i = b.querySelector("svg.ux-i"); if (!i || !/copie|coche/.test(classer(b)[1])) return;
    if (b.classList.contains("ux-ok")) return;
    const avant = i.innerHTML; i.innerHTML = ICO.coche; b.classList.add("ux-ok");
    // « Copié » à l'endroit même du geste (la notification du bas passe inaperçue sur grand écran)
    const tn = [...b.childNodes].reverse().find(n => n.nodeType === 3 && n.textContent.trim());
    const copie = /copie/.test(classer(b)[1]) && tn; const texte = tn && tn.textContent;
    if (copie) { b.dataset.uxLib = lib(b); tn.textContent = "Copié"; }
    clearTimeout(b._uxT); b._uxT = setTimeout(() => { if (b.isConnected) { i.innerHTML = avant; b.classList.remove("ux-ok"); if (copie && tn.isConnected) tn.textContent = texte; delete b.dataset.uxLib; } }, 1600);
  }, true);

  const css = document.createElement("style");
  css.textContent = `
:root{--f-dicter:#b0480a;--f-dicter-fond:#fdf0e4;--f-appeler:#15703a;--f-appeler-fond:#e4f4e9;--f-ecrire:#1d5c9e;--f-ecrire-fond:#e7f0fa;
  --f-planifier:#6243ad;--f-planifier-fond:#efeafa;--f-valider:#136b62;--f-valider-fond:#e2f0ee;--f-creer:#136b62;--f-creer-fond:#e2f0ee;
  --f-supprimer:#a3302a;--f-supprimer-fond:#fbe9e7;--f-fichier:#3d4a48;--f-fichier-fond:#eef2f1;--f-neutre:#3d4a48;--f-neutre-fond:#eef2f1;
  --ux-ease:cubic-bezier(.23,1,.32,1)}
.ux{--fc:var(--f-neutre);--ff:var(--f-neutre-fond)}
.btn.ux{gap:8px;transition:background-color 160ms var(--ux-ease),border-color 160ms var(--ux-ease),color 160ms var(--ux-ease),transform 140ms var(--ux-ease)}
.ux.fam-dicter{--fc:var(--f-dicter);--ff:var(--f-dicter-fond)}.ux.fam-appeler{--fc:var(--f-appeler);--ff:var(--f-appeler-fond)}
.ux.fam-ecrire{--fc:var(--f-ecrire);--ff:var(--f-ecrire-fond)}.ux.fam-planifier{--fc:var(--f-planifier);--ff:var(--f-planifier-fond)}
.ux.fam-valider{--fc:var(--f-valider);--ff:var(--f-valider-fond)}.ux.fam-creer{--fc:var(--f-creer);--ff:var(--f-creer-fond)}
.ux.fam-supprimer{--fc:var(--f-supprimer);--ff:var(--f-supprimer-fond)}.ux.fam-fichier{--fc:var(--f-fichier);--ff:var(--f-fichier-fond)}
.btn.ux svg.ux-i{width:17px;height:17px;flex:none;margin:0}
/* contour : fond blanc, l'icône porte la couleur de la famille */
.btn.ux:not(.plein):not(.discret){background:var(--blanc);border-color:var(--trait);color:var(--encre)}
.btn.ux:not(.plein):not(.discret) svg.ux-i{color:var(--fc)}
.btn.ux:not(.plein):not(.discret):hover{border-color:color-mix(in srgb,var(--fc) 45%,var(--trait));background:color-mix(in srgb,var(--ff) 55%,#fff)}
.btn.ux.fam-supprimer:not(.plein){color:var(--fc)}
.btn.ux.discret{color:var(--fc);background:none;border-color:transparent}.btn.ux.discret:hover{background:var(--ff)}
/* plein : l'action principale de l'écran, dans la couleur de sa famille */
.btn.ux.plein{background:var(--fc);border-color:var(--fc);color:#fff}
.btn.ux.plein:hover{background:color-mix(in srgb,var(--fc) 86%,#000);border-color:color-mix(in srgb,var(--fc) 86%,#000)}
/* teinté : l'action d'une ligne dans une liste */
.btn.ux.plein.ux-teinte{background:var(--ff);border-color:transparent;color:var(--fc)}
.btn.ux.plein.ux-teinte:hover{background:color-mix(in srgb,var(--ff) 75%,var(--fc) 25%);border-color:transparent}
.btn.ux:active{transform:scale(.97)}
.btn.ux[disabled]{filter:grayscale(1);opacity:.5}
.btn.ux.ux-ok svg.ux-i{animation:ux-pop 260ms var(--ux-ease)}
.btn.fait[aria-pressed=true]::before,.btn[data-ok][aria-pressed=true]::before{display:none}
.btn.ux.fait[aria-pressed=true],.btn.ux[data-ok][aria-pressed=true]{background:var(--f-valider-fond);border-color:transparent;color:var(--f-valider)}
@keyframes ux-pop{from{transform:scale(.55);opacity:.4}to{transform:scale(1);opacity:1}}
/* barre du haut : Dicter devient l'action principale partout (besoin n° 1) ; Nouveau client teinté */
#dicter.ux{background:var(--f-dicter-fond);border-color:color-mix(in srgb,var(--f-dicter) 30%,transparent);color:var(--f-dicter)}#dicter.ux svg.ux-i{color:var(--f-dicter)}
#dicter.ux:hover{background:color-mix(in srgb,var(--f-dicter-fond) 70%,var(--f-dicter) 30%)}
#nouveau.ux{background:var(--f-creer-fond);border-color:transparent;color:var(--f-creer)}#nouveau.ux:hover{background:color-mix(in srgb,var(--f-creer-fond) 75%,var(--f-creer) 25%)}
/* fiche client : quatre tuiles, quatre familles */
.contact-actions{grid-template-columns:repeat(4,minmax(0,1fr))}
.contact-actions>.ux{background:var(--ff);border-color:transparent;color:var(--fc);transition:background-color 160ms var(--ux-ease),transform 140ms var(--ux-ease)}
.contact-actions>.ux:hover{background:color-mix(in srgb,var(--ff) 75%,var(--fc) 25%);border-color:transparent}
.contact-actions>.ux:active{transform:scale(.96)}
.contact-actions>.ux svg.ux-i{width:20px;height:20px}
/* jury 2 : la fiche a une action principale, la première possible (Appeler, sinon Écrire) */
.contact-actions>.ux:not([disabled]):first-child,.contact-actions>[disabled]:first-child+.ux:not([disabled]){background:var(--fc);color:#fff}
.contact-actions>.ux:not([disabled]):first-child:hover,.contact-actions>[disabled]:first-child+.ux:not([disabled]):hover{background:color-mix(in srgb,var(--fc) 86%,#000)}
/* pastilles de canal (Accueil, Relances) : même code couleur que les boutons */
/* ce sont des états, pas des boutons : une pastille pâle, sans icône d'action */
.canal{color:var(--f-ecrire);background:none;padding:0;font-size:12.5px;font-weight:600;gap:7px}
.canal svg{display:none}
.canal.appel,.rel.promis .canal{color:var(--f-appeler)}.canal.stop{color:var(--rouge)}.canal.vert{color:var(--vert)}.canal.gris{color:var(--doux)}
.canal::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--f-ecrire);flex:none}
.canal.appel::before,.rel.promis .canal::before{background:var(--f-appeler)}
.canal.stop::before{background:var(--rouge)}.canal.vert::before{background:var(--vert)}.canal.gris::before{background:#b8c4c2}
/* téléphone : Dicter en rond au centre de la barre du bas ; l'accueil montre « À faire » avant les trouvailles, sans la photo */
.onglets .onglet-dicter{color:var(--f-dicter)}
.onglets .onglet-dicter .rond{display:grid;place-items:center;width:52px;height:52px;margin-top:-22px;border-radius:50%;background:var(--f-dicter);color:#fff;box-shadow:0 2px 4px rgba(194,65,12,.25),0 8px 20px rgba(194,65,12,.28);transition:transform 140ms var(--ux-ease)}
.onglets .onglet-dicter .rond svg{width:24px;height:24px}
.onglets .onglet-dicter:active .rond{transform:scale(.94)}
.onglets .onglet-dicter[aria-current=page]{color:var(--f-dicter)}
@media (max-width:1100px){.acc-droite{order:-1}}
@media (max-width:700px){.heros.tete .tete-photo{display:none}.heros.tete h1{font-size:34px}}
/* Mes biens : « Prioritaire » ne recouvre plus « 2 intéressés » ; deux groupes de filtres qui se voient */
.bien-c.prio .interesses{top:42px}
@media (max-width:700px){.grille .bien-c.prio .interesses{top:auto}}
.puces[aria-label=Type]{padding-left:14px;margin-left:4px;border-left:1px solid var(--trait)}
/* Accueil bureau : le salut prend moins de place, le travail remonte */
@media (min-width:701px){.heros.tete{min-height:0}.heros.tete .tete-txt{padding:24px 36px 24px}.heros.tete h1{font-size:44px}.heros.tete .nuit{margin-top:8px}}
/* liens texte au contraste AA (sarcelle #338380 = 4,47 sur blanc) */
.lien-fin,.lien-site,a:not(.btn){color:#2b7572}
/* fiche : la croix reste visible quand on fait défiler la fiche (personas : « après défilement, la croix disparaît ») */
#fermer-tiroir{position:fixed;right:22px}
@media (max-width:700px){#fermer-tiroir{right:12px}}
/* rendez-vous : la date en un geste */
.jours-vite{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 -2px}
.puce-j{border:1px solid var(--trait);background:var(--blanc);color:var(--encre);border-radius:999px;padding:6px 12px;font-size:13px;font-weight:600;cursor:pointer;min-height:36px;transition:background-color 140ms var(--ux-ease),border-color 140ms var(--ux-ease)}
.puce-j:hover{border-color:var(--f-planifier)}.puce-j[aria-pressed=true]{background:var(--f-planifier-fond);border-color:var(--f-planifier);color:var(--f-planifier)}
@media (max-width:700px){.puce-j{min-height:44px}}
/* dictée sur téléphone : « Enregistrer » reste sous le pouce, au-dessus de la barre du bas */
@media (max-width:700px){#compris .actions:has([data-enregistrer-dictee]){position:sticky;bottom:calc(78px + env(safe-area-inset-bottom));z-index:6;background:rgba(255,255,255,.96);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);padding:10px;margin:12px -10px 0;border-radius:14px;box-shadow:0 2px 6px rgba(0,0,0,.06),0 10px 24px rgba(0,0,0,.10)}}
/* téléphone : champs des réglages à 16 px et 44 px de haut (sinon l'iPhone zoome sur le champ) */
@media (max-width:700px){#vue-reglages input,#vue-reglages select{font-size:16px;min-height:44px}}
/* téléphone (bon-sens 28/11) : libellés des tuiles sur une ligne ; « Ajouter à l'agenda » collé en bas de la feuille ; cibles de 44 px */
@media (max-width:700px){
  .contact-actions{gap:6px}.contact-actions>*{font-size:11.5px;letter-spacing:-.01em;white-space:nowrap;padding-left:0;padding-right:0}
  #form-rdv .actions{position:sticky;bottom:0;z-index:2;background:var(--blanc);padding:10px 0 4px;box-shadow:0 -10px 14px -6px rgba(255,255,255,.95)}
  #form-rdv .actions .btn{white-space:nowrap}#form-rdv .actions .btn[data-fermer-modale]{flex:0 0 auto}
}
/* téléphone et tablette : cibles de 44 px, champs à 16 px (sinon l'iPhone et l'iPad zooment) */
@media (max-width:1024px){
  .copiable{position:relative}.copiable::before{content:"";position:absolute;inset:-11px -4px}
  .rc-bien,.prio-bascule{min-height:44px}
  #vue-reglages input,#vue-reglages select{font-size:16px;min-height:44px}
}
/* fiche : gestes de suivi */
.fiche-gestes{align-items:center;flex-wrap:wrap;margin-top:12px}.fiche-gestes .note{margin:0;color:var(--doux);font-size:13px}
@media (prefers-reduced-motion:reduce){.btn.ux,.contact-actions>.ux{transition:none}.btn.ux:active,.contact-actions>.ux:active{transform:none}.btn.ux.ux-ok svg.ux-i{animation:none}}
`;
  document.head.appendChild(css);
})();
