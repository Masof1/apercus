/* IMMO BARKUS · maquette · comportements communs (aucune requête réseau : les formulaires sont simulés). */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* En-tête : filet au défilement */
  const entete = $("#entete");
  const surDefil = () => entete && entete.classList.toggle("defile", scrollY > 8);
  addEventListener("scroll", surDefil, { passive: true }); surDefil();

  /* Menu téléphone */
  const burger = $(".burger"), menu = $("#menu-mobile");
  if (burger && menu) {
    const basculer = (ouvrir) => {
      menu.classList.toggle("ouvert", ouvrir);
      burger.setAttribute("aria-expanded", String(ouvrir));
      burger.setAttribute("aria-label", ouvrir ? "Fermer le menu" : "Ouvrir le menu");
      burger.innerHTML = ouvrir
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
      document.body.style.overflow = ouvrir ? "hidden" : "";
    };
    burger.addEventListener("click", () => basculer(!menu.classList.contains("ouvert")));
    addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("ouvert")) { basculer(false); burger.focus(); } });
    $$("a", menu).forEach((a) => a.addEventListener("click", () => basculer(false)));
  }

  /* Apparition au défilement (un seul mouvement signé) */
  const aVoir = $$(".monte");
  if (aVoir.length && "IntersectionObserver" in window && !reduit) {
    const io = new IntersectionObserver((ent) => ent.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("vu"); io.unobserve(x.target); } }), { rootMargin: "0px 0px -8% 0px" });
    aVoir.forEach((el) => io.observe(el));
  } else aVoir.forEach((el) => el.classList.add("vu"));

  /* ---------- Effet d'entrée : le film du bien phare, les compteurs, la plaque ---------- */
  /* Téléphone et tablette : les photos sont sous le titre, le rideau s'ouvre quand on les voit */
  const mos = $(".mosaique");
  if (mos && !reduit && "IntersectionObserver" in window && matchMedia("(max-width: 1020px)").matches) {
    const haut = mos.getBoundingClientRect().top;
    if (haut > innerHeight * 0.85) {
      mos.classList.add("attente");
      const io = new IntersectionObserver(([x]) => { if (x.isIntersecting) { mos.classList.toggle("attente", false); io.disconnect(); } }, { threshold: 0.25 });
      io.observe(mos);
    }
  }
  const film = $(".film");
  if (film) {
    const imgs = $$(".film-cadre img", film), segs = $$(".film-segments i", film);
    let i = 0, minuteur = null, visible = true;
    const DUREE = 5200;
    const montrer = (n) => {
      imgs[i].classList.toggle("actif", false);
      if (segs[i]) { segs[i].classList.toggle("en-cours", false); segs[i].classList.add("vu"); }
      i = n % imgs.length;
      if (i === 0) segs.forEach((x) => x.classList.toggle("vu", false));
      imgs[i].classList.add("actif");
      if (segs[i]) { segs[i].classList.toggle("en-cours", false); void segs[i].offsetWidth; segs[i].classList.add("en-cours"); }
    };
    const suivant = () => {
      const n = (i + 1) % imgs.length, im = imgs[n];
      (im.complete && im.naturalWidth ? Promise.resolve() : im.decode().catch(() => {})).then(() => montrer(n));
    };
    const jouer = () => {
      if (minuteur || !visible || document.hidden) return;
      if (segs[i]) { segs[i].classList.toggle("en-cours", false); void segs[i].offsetWidth; segs[i].classList.add("en-cours"); }
      film.classList.toggle("en-pause", false);
      minuteur = setInterval(suivant, DUREE);
    };
    const arreter = () => { clearInterval(minuteur); minuteur = null; film.classList.add("en-pause"); };
    if (!reduit && imgs.length > 1) {
      /* Les 4 autres photos arrivent après la page : rien ne ralentit l'affichage. */
      const charger = () => {
        imgs.forEach((im) => { if (im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; } });
        setTimeout(jouer, 1400);
      };
      if (document.readyState === "complete") charger(); else addEventListener("load", charger, { once: true });
      document.addEventListener("visibilitychange", () => (document.hidden ? arreter() : jouer()));
      if ("IntersectionObserver" in window) new IntersectionObserver(([x]) => { visible = x.isIntersecting; if (visible) jouer(); else arreter(); }).observe(film);
    } else film.classList.add("fixe");
  }

  /* Chiffres qui défilent jusqu'à leur vraie valeur (la valeur est déjà dans la page sans script) */
  const compter = (el) => {
    const fin = +el.dataset.compte, t0 = performance.now(), D = 1500;
    el.style.display = "inline-block"; el.style.minWidth = String(fin).length + "ch"; el.style.textAlign = "right";
    const pas = (t) => {
      const k = Math.min(1, (t - t0) / D);
      el.textContent = k < 1 ? Math.round(fin * (1 - Math.pow(2, -10 * k))) : fin;
      if (k < 1) requestAnimationFrame(pas);
    };
    requestAnimationFrame(pas);
  };
  const aCompter = $$("[data-compte]");
  if (aCompter.length && !reduit && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((ent) => ent.forEach((x) => {
      if (!x.isIntersecting) return;
      io.unobserve(x.target);
      setTimeout(() => compter(x.target), x.target.closest(".heros") ? 650 : 0);
    }), { threshold: 0.6 });
    aCompter.forEach((el) => io.observe(el));
  }

  /* La lumière passe sur la plaque de l'agence quand elle entre à l'écran */
  const plaque = $("#plaque-agence");
  if (plaque && !reduit && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(([x]) => { if (x.isIntersecting) { plaque.classList.add("eclat"); io.disconnect(); } }, { threshold: 0.7 });
    io.observe(plaque);
  }

  /* ---------- Données des biens ---------- */
  const BIENS = window.BIENS || [];
  const ACTIFS = BIENS.filter((b) => b.statut !== "loue" && b.statut !== "vendu");
  const ZONES = {
    charleroi: (b) => /^60[0-6]/.test(b.cp),
    sud: (b) => /^6[0-9]/.test(b.cp) && !/^60[0-6]/.test(b.cp),
    hainaut: (b) => /^7/.test(b.cp),
    namur: (b) => /^[1-5]/.test(b.cp),
  };
  const norm = (s) => (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  const filtrer = (f) => ACTIFS.filter((b) =>
    (!f.mode || b.mode === f.mode) &&
    (!f.type || b.type === f.type) &&
    (!f.smin || (b.surfaceMax || b.surface || 0) >= +f.smin) &&
    (!f.zone || (ZONES[f.zone] && ZONES[f.zone](b))) &&
    (!f.commune || norm(b.commune).includes(norm(f.commune)) || b.cp === f.commune.trim()));

  /* Accueil : compteur en direct sur le bouton de recherche */
  const rech = $("#recherche-accueil");
  if (rech && BIENS.length) {
    const compte = $("#compte-live");
    const maj = () => {
      const f = Object.fromEntries(new FormData(rech));
      const n = filtrer(f).length;
      compte.textContent = n;
      compte.parentElement.firstChild.textContent = n === 1 ? "Voir le " : "Voir les ";
      compte.nextSibling.textContent = n === 1 ? " bien" : " biens";
    };
    rech.addEventListener("change", maj); maj();
    rech.addEventListener("submit", () => $$("select", rech).forEach((s) => { if (!s.value) s.disabled = true; }));
    addEventListener("pageshow", () => $$("select", rech).forEach((s) => (s.disabled = false)));
  }

  /* ---------- Page des biens ---------- */
  const grille = $("#grille");
  if (grille && BIENS.length) {
    const form = $("#filtres"), res = $("#resultat"), puces = $("#puces"), vide = $("#vide");
    const p = new URLSearchParams(location.search);
    const etat = { mode: p.get("mode") || "location", type: p.get("type") || "", smin: p.get("smin") || "", zone: p.get("zone") || "", commune: p.get("commune") || "", tri: p.get("tri") || "recent" };
    if (p.get("commune") && !p.get("mode")) { const b = ACTIFS.find((x) => norm(x.commune) === norm(etat.commune)); if (b) etat.mode = b.mode; }
    const NOMS_ZONE = { charleroi: "Charleroi et communes", sud: "Sud et ouest de Charleroi", hainaut: "Centre, Mons, Tournai", namur: "Namur, Brabant, Liège" };
    const PLURIEL = { "Entrepôt": "Entrepôts", "Commerce": "Surfaces commerciales", "Bureaux": "Bureaux", "Cabinet médical": "Cabinets médicaux", "Terrain": "Terrains", "Résidentiel": "Maisons et appartements" };
    const ecrireForm = () => {
      form.mode.value = etat.mode; form.type.value = etat.type; form.smin.value = etat.smin; form.commune.value = etat.commune; form.tri.value = etat.tri;
    };
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const m2 = (n) => n == null ? "" : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
    const prix = (b) => {
      if (b.prixNum == null) return ["Prix sur demande", ""];
      const n = m2(b.prixNum) + "\u00a0€";
      if (/mois/.test(b.prix)) return [(/partir/.test(b.prix) ? "dès " : "") + n, "/ mois"];
      return [(/offre/i.test(b.prix) ? "offre dès " : "") + n, ""];
    };
    const carte = (b) => {
      const s = b.surface ? (b.surfaceMax ? `${m2(b.surface)} à ${m2(b.surfaceMax)}` : m2(b.surface)) : "";
      const [pp, suf] = prix(b);
      const past = b.statut === "nouveau" ? '<span class="pastille nouveau">Nouveau</span>' : b.statut === "option" ? '<span class="pastille option">Sous option</span>' : "";
      return `<article class="carte"><div class="carte-photo">${b.photo ? `<img src="img/biens/${b.id}.webp" alt="" width="720" height="540" loading="lazy" decoding="async">` : ""}${past}</div><div class="carte-corps">${s ? `<p class="carte-surface">${s} <small>m²</small></p>` : ""}<p class="carte-type">${esc(b.type)} ${b.mode === "location" ? "à louer" : "à vendre"}</p><h2 class="carte-titre"><a href="biens/${b.slug}.html" data-suivi="carte-bien">${esc(b.titre)}</a></h2><p class="carte-lieu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><path d="M12 21s7-5.4 7-11.5A7 7 0 0 0 5 9.5C5 15.6 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>${esc(b.commune)}</p><div class="carte-prix"><strong>${pp}</strong><span>${suf}</span></div></div></article>`;
    };
    const rendre = (pousser) => {
      let l = filtrer(etat);
      const t = etat.tri;
      if (t === "surface-") l.sort((a, b) => (b.surface || 0) - (a.surface || 0));
      if (t === "surface+") l.sort((a, b) => (a.surface || 1e9) - (b.surface || 1e9));
      if (t === "prix+") l.sort((a, b) => (a.prixNum ?? 1e12) - (b.prixNum ?? 1e12));
      if (t === "prix-") l.sort((a, b) => (b.prixNum ?? -1) - (a.prixNum ?? -1));
      grille.innerHTML = l.map(carte).join("");
      vide.hidden = l.length > 0;
      res.innerHTML = `<span>${l.length}</span> ${l.length > 1 ? "biens" : "bien"}`;
      const titre = (etat.type ? PLURIEL[etat.type] : "Biens") + (etat.mode === "location" ? " à louer" : " à vendre");
      $("#titre-liste").textContent = titre;
      const surf = l.map((b) => b.surface).filter(Boolean);
      $("#sous-titre-liste").textContent = l.length ? `${l.length} ${l.length > 1 ? "biens" : "bien"} ${surf.length ? `de ${m2(Math.min(...surf))} à ${m2(Math.max(...surf))} m²` : ""}, de Charleroi au Hainaut, à Namur et Liège. Visites sur rendez-vous avec Benjamin.` : "Aucun bien pour ces critères aujourd'hui.";
      document.title = `${titre} autour de Charleroi | IMMO BARKUS`;
      const pp = [];
      if (etat.type) pp.push(["type", PLURIEL[etat.type]]);
      if (etat.smin) pp.push(["smin", `${m2(+etat.smin)} m² et plus`]);
      if (etat.zone) pp.push(["zone", NOMS_ZONE[etat.zone]]);
      if (etat.commune) pp.push(["commune", etat.commune]);
      puces.innerHTML = pp.map(([k, v]) => `<button type="button" class="puce-active" data-cle="${k}" aria-label="Retirer le filtre ${esc(v)}">${esc(v)}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>`).join("");
      if (pousser) {
        const q = new URLSearchParams(Object.entries(etat).filter(([k, v]) => v && !(k === "tri" && v === "recent")));
        history.replaceState(null, "", "?" + q.toString());
      }
      $$(".nav a").forEach((a) => a.removeAttribute("aria-current"));
      const nav = $(`.nav a[data-suivi="nav-${etat.mode === "location" ? "louer" : "vendre"}"]`); if (nav) nav.setAttribute("aria-current", "page");
    };
    ecrireForm(); rendre(false);
    let minuteur;
    form.addEventListener("input", (e) => {
      const n = e.target.name; if (!n) return;
      etat[n] = e.target.value;
      if (n === "mode") etat.type = etat.type && ACTIFS.some((b) => b.mode === etat.mode && b.type === etat.type) ? etat.type : "";
      clearTimeout(minuteur); minuteur = setTimeout(() => { if (n === "mode") ecrireForm(); rendre(true); }, n === "smin" || n === "commune" ? 220 : 0);
    });
    form.addEventListener("submit", (e) => e.preventDefault());
    puces.addEventListener("click", (e) => { const b = e.target.closest("[data-cle]"); if (!b) return; etat[b.dataset.cle] = ""; ecrireForm(); rendre(true); });
    $("#effacer").addEventListener("click", () => { Object.assign(etat, { type: "", smin: "", zone: "", commune: "" }); ecrireForm(); rendre(true); });
    const fb = $(".filtres-bouton");
    fb.addEventListener("click", () => { const o = form.classList.toggle("ouverts"); fb.setAttribute("aria-expanded", String(o)); fb.lastChild.textContent = o ? " Fermer les filtres" : " Filtres"; });
    /* Historique : rempli à l'ouverture */
    const hist = $("#historique");
    hist.addEventListener("toggle", () => {
      if (!hist.open || $("#corps-historique").children.length) return;
      $("#corps-historique").innerHTML = BIENS.filter((b) => b.statut === "loue" || b.statut === "vendu").map((b) => `<tr><td>${esc(b.titre)}</td><td>${esc(b.commune)}</td><td class="col-surface">${b.surface ? m2(b.surface) + " m²" : "–"}</td><td><span class="etiquette ${b.statut}">${b.statut === "loue" ? "Loué" : "Vendu"}</span></td></tr>`).join("");
    });
  }

  /* ---------- Fiche d'un bien ---------- */
  const principale = $("#photo-principale");
  if (principale) {
    const vignettes = $$(".vignettes button"), compte = $("#galerie-compte");
    vignettes.forEach((v, i) => v.addEventListener("click", () => {
      vignettes.forEach((x) => x.setAttribute("aria-pressed", String(x === v)));
      if (!reduit && principale.animate) principale.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 260, easing: "cubic-bezier(.16,1,.3,1)" });
      principale.src = v.dataset.src;
      if (compte) compte.textContent = `${i + 1} / ${vignettes.length}`;
    }));
  }
  const ouvrirVisite = $("#ouvrir-visite"), formVisite = $("#form-visite");
  const montrerVisite = () => {
    formVisite.hidden = false; ouvrirVisite.setAttribute("aria-expanded", "true");
    setTimeout(() => formVisite.querySelector("input:not([type=hidden])").focus({ preventScroll: true }), 50);
  };
  if (ouvrirVisite) ouvrirVisite.addEventListener("click", () => formVisite.hidden ? montrerVisite() : (formVisite.hidden = true, ouvrirVisite.setAttribute("aria-expanded", "false")));
  const barreVisite = $("#barre-visite");
  if (barreVisite) barreVisite.addEventListener("click", () => { if (formVisite.hidden) montrerVisite(); });
  const partager = $("#partager");
  if (partager) partager.addEventListener("click", async () => {
    const data = { title: partager.dataset.titre + " · IMMO BARKUS", url: location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(location.href); const t = partager.lastChild.textContent; partager.lastChild.textContent = " Lien copié"; setTimeout(() => (partager.lastChild.textContent = t), 1800); }
    } catch (err) { if (err && err.name !== "AbortError") { partager.lastChild.textContent = " Copiez l'adresse de la page"; } }
  });
  /* Barre d'appel au téléphone : apparaît quand le bloc contact sort de l'écran */
  const barre = $("#barre-mobile"), blocContact = $("#contact-bien");
  if (barre && blocContact && "IntersectionObserver" in window) {
    let vuContact = false, apresHaut = true;
    const maj = () => barre.classList.toggle("visible", apresHaut && !vuContact);
    new IntersectionObserver(([x]) => { vuContact = x.isIntersecting; maj(); }).observe(blocContact);
    maj();
  }

  /* ---------- Formulaires (simulés dans la maquette) ---------- */
  const MESSAGES = {
    valueMissing: "Ce champ est nécessaire pour vous rappeler.",
    typeMismatch: "Cette adresse e-mail semble incomplète (ex. nom@societe.be).",
  };
  const verifier = (champ) => {
    const conteneur = champ.closest(".champ"); if (!conteneur) return champ.checkValidity();
    const msg = conteneur.querySelector(".message-erreur");
    let ok = champ.checkValidity(), texte = "";
    if (!ok) texte = champ.validity.typeMismatch ? MESSAGES.typeMismatch : champ.validity.patternMismatch ? "Indiquez un nombre de m², sans lettres (ex. 450)." : MESSAGES.valueMissing;
    if (ok && champ.type === "tel" && champ.value && champ.value.replace(/\D/g, "").length < 9) { ok = false; texte = "Il manque des chiffres : 9 au minimum (ex. 0471 12 34 56)."; }
    if (ok && champ.name === "surface" && champ.value && !/^\d+$/.test(champ.value.replace(/\s/g, ""))) { ok = false; texte = "Indiquez un nombre de m², sans lettres (ex. 450)."; }
    conteneur.classList.toggle("invalide", !ok);
    champ.setAttribute("aria-invalid", String(!ok));
    if (msg) msg.textContent = texte;
    return ok;
  };
  const verifierBloc = (bloc) => {
    let premier = null;
    $$("input, select, textarea", bloc).forEach((c) => { if (c.type === "hidden" || c.type === "radio") return; const ok = c.type === "checkbox" ? c.checkValidity() : verifier(c); if (!ok && !premier) premier = c; if (c.type === "checkbox") c.closest(".consentement").style.color = ok ? "" : "var(--erreur)"; });
    if (premier) premier.focus();
    return !premier;
  };
  $$("[data-formulaire]").forEach((form) => {
    $$("input, textarea", form).forEach((c) => c.addEventListener("blur", () => { if (c.value && c.type !== "checkbox") verifier(c); }));
    $$("input, textarea", form).forEach((c) => c.addEventListener("input", () => { if (c.closest(".invalide")) verifier(c); }));
    /* Étapes de l'estimation */
    const etapes = $$(".etape", form);
    if (etapes.length) {
      let i = 0;
      const aller = (n) => {
        etapes[i].hidden = true; i = n; etapes[i].hidden = false;
        $$(".progression li").forEach((li, k) => { li.classList.toggle("actif", k === i); li.classList.toggle("fait", k < i); });
        const h = etapes[i].querySelector("h2"); h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true });
        const top = form.closest(".carte-form").getBoundingClientRect().top + scrollY - 96;
        if (scrollY > top) scrollTo({ top, behavior: reduit ? "auto" : "smooth" });
      };
      $$("[data-suivant]", form).forEach((b) => b.addEventListener("click", () => { if (verifierBloc(etapes[i])) aller(i + 1); }));
      $$("[data-precedent]", form).forEach((b) => b.addEventListener("click", () => aller(i - 1)));
    }
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const bloc = etapes.length ? etapes[etapes.length - 1] : form;
      if (!verifierBloc(bloc)) return;
      const bouton = form.querySelector("[type=submit]");
      bouton.setAttribute("aria-busy", "true"); const t = bouton.innerHTML; bouton.textContent = "Envoi…";
      setTimeout(() => {
        bouton.removeAttribute("aria-busy"); bouton.innerHTML = t;
        $$(".champ, .consentement, .etape, .actions-etape, [type=submit]", form).forEach((x) => { if (!x.closest(".succes")) x.hidden = true; });
        if (bouton.parentElement && bouton.parentElement.tagName === "DIV" && !bouton.parentElement.classList.contains("actions-etape")) bouton.parentElement.hidden = true;
        $$(".deux, .pile-champs", form).forEach((x) => (x.hidden = true));
        const ok = form.querySelector(".succes"); ok.hidden = false; ok.focus && ok.focus();
        $$(".progression li").forEach((li) => { li.classList.add("fait"); li.classList.remove("actif"); });
      }, 700);
    });
  });
  /* Contact : sujet pré-rempli depuis l'adresse (?sujet=recherche) */
  const sujet = $("#sujet"), qs = new URLSearchParams(location.search).get("sujet");
  if (sujet && qs && [...sujet.options].some((o) => o.value === qs)) sujet.value = qs;
})();
