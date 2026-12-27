(() => {
  'use strict';
  const MF = window.MF;
  /* Une pièce manque (fichier perdu, Safari sans fenêtre modale) : pas de parcours, et attente.js ouvre WhatsApp. */
  if (!MF?.METIERS || !['nom', 'cle', 'metier', 'recherche', 'contact', 'envoyer', 'recu', 'wa', 'rate', 'annonce', 'mot'].every(k => typeof MF[k] === 'function') || typeof window.HTMLDialogElement?.prototype.showModal !== 'function') return;
  const paths = {
    back: 'M21 12H4m7-7-7 7 7 7',
    next: 'M3 12h17m-7-7 7 7-7 7',
    close: 'M6 6l12 12M6 18 18 6',
    shop: 'M3 10v11h18V10M2 8l2-5h16l2 5a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0Zm7 13v-7h6v7',
    tel: 'M7 3H4a2 2 0 0 0-2 2c1 10 7 16 17 17a2 2 0 0 0 2-2v-3l-5-2-2 2a15 15 0 0 1-7-7l2-2Z',
    mail: 'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2Zm-1 2 9 7 9-7',
    social: 'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm0-4v6c0 5 6 2 6-2a10 10 0 1 0-5 8.66',
    pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    edit: 'M4 15 16 3l5 5L9 20l-6 1Zm10-10 5 5',
    check: 'M4 12l5 5L20 6',
    globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q-9 10 0 20 9-10 0-20Z',
    retry: 'M3 4v6h6M3 10a9 9 0 1 1 1 7',
    loupe: 'M18 11a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 5 5',
    non: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM8 12h8'
  };
  const icon = key => `<svg class="px-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[key]}"/></svg>`;
  const ink = words => `<span class="px-ink">${words}<svg aria-hidden="true" viewBox="0 0 360 22" preserveAspectRatio="none"><path d="M3 13Q98 2 206 5T357 5M21 20Q122 13 299 15"/></svg></span>`;
  const portrait = '<img src="/v9/img/mathys.jpg" alt="">';
  const repeat = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join('');

  // La même devanture passe de la rue à l’écran. Le nom reste du texte.
  function street(small = false) {
    return `<div class="px-shop" aria-hidden="true">
      <svg viewBox="0 0 560 364" fill="none" stroke="var(--encre)" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">
        <circle cx="388" cy="106" r="95" fill="var(--miel)" stroke="none"/>
        <g stroke="var(--gris)" opacity=".34" stroke-width="1.7" fill="var(--fond-2)">
          <path d="M12 301V155l37-36v-14h14v14l38 36v146m-82-142h75m-58-15h38M78 301V97h7V77h10V67h10V56h12V44h14v12h12v11h10v10h10v20h7v204M74 98h100M106 78h36"/>
          <path d="M406 301V130h77v171m-83-171 14-50h14V62h13v18h26l20 50ZM480 301V176l32-32 31 32v125M470 177h82"/>
          ${[20,49,91,136,450,493,522].map(x => repeat(2, i => `<path transform="translate(${x} ${187+i*55})" d="M0 36V0h13v36H0m0-25h13M-3 37h19"/>`)).join('')}
          <path d="M50 110V98m18 13V90m36 53v-26h16v26m-16-16h16m329-12 2-20h12l4 20Z"/>
        </g>
        <path d="M49 73q12-1 16 9 4-11 17-11m74-40q10 0 15 8 3-10 14-11m-2 26q6-1 10 5 3-7 10-7m295 70q11-1 15 7 4-10 13-9"/>
        <ellipse cx="288" cy="319" rx="245" ry="15" fill="var(--ligne-2)" stroke="none"/>
        <path d="M8 318h540M31 332h65m16 0h19m281 9h86m-263 8h69m11 0h24m-165-10h35"/>
        <path fill="var(--terre)" d="M116 80h328v236H116Z"/>
        <path fill="var(--encre-2)" d="M128 132h303v178H128Z"/>
        <path fill="var(--miel)" d="M139 171h156v106H139Zm177 0h98v138h-98Z"/>
        <path fill="var(--carte)" opacity=".65" stroke="none" d="m140 240 60-60h29l-89 89Zm44 37 97-97h12v17l-80 80Zm133-15 80-80h16v12l-96 96Z"/>
        <path fill="var(--encre)" opacity=".2" stroke="none" d="M129 173h300v37l-42-9H129Z"/>
        ${[179,254].map(x=>`<path d="M${x} 173v41"/><path fill="var(--encre)" d="M${x-13} 222q13-24 26 0Z"/><path stroke="var(--carte)" stroke-width="5" d="M${x-4} 226h8"/>`).join('')}
        <path d="M140 200h155m-79 0v76m100-76h98M331 275h-6v-23h6Z"/>
        <path fill="var(--feu)" d="M136 282h162v26H136Z"/>
        <path d="M147 290h140v10H147Z" stroke-width="1.6"/>
        <path fill="var(--carte)" d="M355 230l16-17 16 17m-37-4h42v21h-42Z"/>
        <path d="M359 236h24"/>
        ${[112,297,424].map(x=>`<path transform="translate(${x} 185)" fill="var(--feu)" d="M0 0h19v127H0Zm10 17v88M-3 126v-13h26v13Z"/>`).join('')}
        <path fill="var(--carte)" d="M104 311h349v8H104Z"/>
        <path fill="var(--nuit-3)" d="M114 75h332v65H114Z"/>
        <path fill="var(--feu)" d="M107 67h346v10H107Zm7 10h332v6H114Z"/>
        <path stroke="var(--miel)" stroke-width="1.4" d="M124 119V93h12m300 26V93h-12"/>
        ${small ? '<path stroke="var(--miel)" stroke-width="5" d="M250 108h60m-42-11h24"/>' : ''}
        ${repeat(13, i => `<path fill="${i%2?'var(--carte)':'var(--feu)'}" d="M${111+26*i} 131h26l${(i-5.5)*3} 36v6a14.5 14.5 0 0 1-29 0v-6Z"/>`)}
        <path d="M92 167h376M111 131h338"/>
        <g fill="var(--sauge)">
          <path d="M455 280q-37-14-17-40-7-20 12-24 1-33 20-26 20-5 20 26 24 11 14 29 18 36-32 36Z"/>
          <path d="M469 300v-86m1 42 17-18m-18 6-13-14m12 38-16-12"/>
          <path fill="var(--feu)" d="M444 289h51v8h-51Zm4 8h43l-5 25h-33Z"/>
          <path d="M162 295q-23-17-17-29 11 0 17 17-6-37 5-38 11 4 3 35 12-27 21-19 1 11-17 34Z"/>
          <path fill="var(--carte)" d="M150 292h36l-5 30h-26Z"/>
        </g>
        <g stroke-width="3">
          <circle cx="51" cy="298" r="23"/><circle cx="121" cy="298" r="23"/>
          <path d="m51 298 17-39-4-10h-9m13 13 29 33m-37-18 42-1 19 22H89l16-36m-7-1h17"/>
          <path fill="var(--miel)" d="M32 256h28l-4 18H37Z"/>
        </g>
      </svg>
      ${small ? '' : '<div class="px-sign" dir="auto"></div>'}
    </div>`;
  }

  const dialog = document.createElement('dialog');
  dialog.className = 'px-dialog';
  dialog.setAttribute('aria-label', 'Recevoir ma maquette gratuite');
  dialog.innerHTML = `
    <div class="px-page">
      <header class="px-bar">
        <button type="button" class="px-tool" data-act="back" aria-label="Retour">${icon('back')}<span>Retour</span></button>
        <img class="px-logo" src="/v9/logo/mot.svg" alt="MFgraphic">
        <button type="button" class="px-tool" data-act="close" aria-label="Fermer">${icon('close')}</button>
      </header>
      <i class="px-pas" aria-hidden="true"></i>
      <div class="px-content"></div>
      <div class="px-sr" role="status" aria-atomic="true"></div>
    </div>`;
  document.body.append(dialog);
  const get = selector => dialog.querySelector(selector);
  const content = get('.px-content');
  const back = get('[data-act="back"]');
  const announce = message => { get('[role="status"]').textContent = message; };
  const VIDE = {name:'', pour:'', commune:'', metier:'', tel:'', mail:'', reseau:'', fb:'', ig:'', choix:'', page:'', transmis:false}; // choix : la réponse donnée sur ses réseaux;
  const draft = {...VIDE};
  const slug = (location.search.match(/[?&]m=([a-z0-9-]+)(&|$)/) || [])[1] || '';
  const calme = window.matchMedia('(prefers-reduced-motion: reduce)');
  let venu = null;
  let source, step = 'name', mode = 'tel', error = '', busy = false, correcting = false;
  let research, received, key, keyPour, failed, initialName, peutEtre = false, refuse = '';
  let flou = false; // un envoi sans confirmation : ce que Mathys a reçu en dernier n’est pas sûr
  const coupe = t => Array.from(t).slice(0, 60).join(''); // jamais un émoji coupé en deux
  const name = () => coupe(MF.nom(draft.name));
  const fieldKey = () => step === 'contact' ? mode : step;
  const metier = () => draft.metier || MF.metier(draft.name);
  const nomMetier = k => k === 'commerce' ? 'Commerce' : MF.METIERS[k].mot.charAt(0).toUpperCase() + MF.METIERS[k].mot.slice(1);
  const aLieu = c => /^les? /i.test(c) ? c.replace(/^le(s?) /i, (_, s) => (s ? 'aux ' : 'au ')) : 'à ' + c; // au Rœulx, aux Bons Villers
  const pareil = (a, b) => (a || '').toLowerCase() === (b || '').toLowerCase();
  const memes = (a, b) => ['type', 'commerce', 'contact', 'courriel', 'saisie', 'travail', 'maquette'].every(k => (a[k] || '') === (b[k] || ''));
  /* Un autre commerce : rien de ce qui décrit le premier ne le suit. Ce qui restait à envoyer pour le premier garde sa propre copie. */
  function autre() {
    draft.metier = draft.reseau = draft.choix = draft.page = '';
    draft.fb = draft.ig = '';
    draft.transmis = correcting = flou = false;
    received = failed = key = keyPour = null;
    refuse = '';
  }
  const field = () => get('input');
  const RESEAUX = {fb:'Facebook', ig:'Instagram'};
  const siens = () => Object.keys(RESEAUX).filter(k => draft.reseau === 'Les deux' || draft.reseau === RESEAUX[k]);
  const focus = el => el.focus({preventScroll: true});
  const mobile = () => window.matchMedia('(pointer: coarse)').matches;

  /* Les recherches partent dès que la commune est connue : elles sont prêtes quand il a fini de répondre. */
  function search() {
    if (!name() || !draft.commune.trim()) return;
    const id = [name(), draft.commune.trim(), metier()].join('|');
    if (research?.id === id) return;
    const job = research = {id, metier: metier() || 'commerce', data: {}};
    const tasks = MF.recherche(name(), draft.commune.trim(), metier());
    for (const {src} of MF.METIERS[job.metier].im) new Image().src = src; // prêtes pour la dernière étape
    for (const kind of ['lieu', 'google', 'carte', 'adresse']) {
      job.data[kind] = undefined;
      tasks[kind].then(result => {
        job.data[kind] = result || null;
        if (job !== research) return;
        if (step === 'loading') arrived(kind);
        if (step === 'done') fillPreview();
      });
    }
  }

  function setSign() {
    const sign = get('.px-sign');
    if (!sign) return;
    sign.textContent = name() || 'Votre commerce';
    sign.style.setProperty('--px-sign', Math.min(7, 91 / sign.textContent.length) + 'cqw');
  }

  function previous() {
    if (busy) return;
    if (step === 'failure') return show(failed.from);
    if (correcting) {
      draft.name = received.commerce;
      mode = received.mode;
      draft[mode] = received.saisie || received.contact;
      correcting = false;
      if (!flou) completer();
      return show('done');
    }
    const before = {commune:'name', metier:'commune', contact: draft.metier ? 'metier' : 'commune', social:'contact', reseau:'social', loading:'social'}[step];
    if (before) show(before);
  }

  // Rechargement de la page : il retrouve où il en était (cet onglet seulement).
  const carnet = () => 'parcours' + (venu ? '-' + venu.s : '');
  function garder() {
    veiller();
    MF.recu(carnet(), {draft, mode, key, keyPour, received, flou, step: step === 'loading' ? 'done' : step === 'failure' ? 'contact' : step});
  }
  function reprendre() {
    const g = MF.recu(carnet());
    if (!g?.draft) return;
    Object.assign(draft, g.draft); mode = g.mode; key = g.key; keyPour = g.keyPour; received = g.received; flou = !!g.flou; step = g.step;
    veiller();
    initialName = name();
    peutEtre = !received && MF.doute()?.n === name(); // page rechargée pendant l’envoi
    if (step !== 'name' && step !== 'commune') search(); // commune pas encore validée : rien ne part
  }

  /* 30 minutes sans geste : la mémoire, les champs et le carnet s'effacent ensemble, comme le disent les mentions. */
  let geste = 0, veille;
  function veiller() {
    geste = Date.now();
    clearTimeout(veille);
    veille = setTimeout(perimer, 18e5);
  }
  function perimer() {
    if (!geste || busy || Date.now() - geste < 18e5) return;
    geste = 0;
    clearTimeout(veille);
    if (dialog.open) fermer();
    MF.recu(carnet(), null);
    autre();
    Object.assign(draft, VIDE);
    reste = [];
    MF.recu('parcours-reste', null);
    research = initialName = undefined;
    mode = 'tel'; step = 'name'; error = ''; peutEtre = false;
    content.innerHTML = '';
    bandeau();
    document.dispatchEvent(new CustomEvent('mf-nom', {detail: ''}));
  }
  document.addEventListener('visibilitychange', perimer);
  window.addEventListener('pageshow', perimer);

  function show(next, keyboard = false) {
    pause();
    step = next;
    garder();
    error = '';
    draw(keyboard);
    if (next === 'done') relancer();
  }

  function draw(keyboard) {
    const night = step === 'loading';
    dialog.dataset.step = step;
    get('.px-logo').src = '/v9/logo/' + (night ? 'mot-sombre' : 'mot') + '.svg';
    back.hidden = step === 'name' || step === 'done' || (venu && step === 'contact' && !correcting);
    get('.px-pas').style.setProperty('--fait', {name:.14, commune:.34, metier:.44, contact:.58, social:.8, reseau:.88}[step] || 1);
    get('.px-pas').hidden = night || step === 'done' || step === 'failure' || !!venu;
    announce('');
    if (night) drawLoading();
    else if (step === 'done') drawDone();
    else if (step === 'failure') drawFailure();
    else if (step === 'social') drawSocial();
    else if (step === 'metier') drawMetier();
    else drawQuestion();
    dialog.scrollTop = 0;
    if (!dialog.open) return;
    focus(field() && (keyboard || !mobile()) ? field() : get('h2'));
    if (night) resume();
  }

  function drawQuestion() {
    const email = mode === 'mail', deux = step === 'reseau' && draft.reseau === 'Les deux';
    const data = {
      name: ['Comment s’appelle<br>' + ink('votre commerce ?'), 'Ex. Chez Lulu', 'organization', 'text', 'shop', 'Continuer'],
      commune: ['Vous êtes dans<br>' + ink('quelle commune ?'), 'Ex. Namur', 'address-level2', 'text', 'pin', 'Continuer'],
      tel: [(venu ? 'Je vous appelle<br>' : 'Je vous l’envoie<br>') + ink('à quel numéro ?'), '0470 12 34 56', 'tel', 'tel', 'tel', 'Recevoir ma maquette'],
      mail: ['Quelle est votre<br>' + ink('adresse e-mail ?'), 'vous@exemple.be', 'email', 'email', 'mail', 'Recevoir ma maquette'],
      reseau: [deux ? 'Comment s’appellent<br>' + ink('vos deux pages ?') : 'Son nom sur<br>' + ink(draft.reseau + ' ?'), draft.name || '@votrepage', 'off', 'text', 'social', deux ? 'Continuer' : 'C’est celle-là']
    };
    const [title, example, auto, type, symbol, go] = data[fieldKey()];
    const submit = step === 'contact' && correcting ? 'Enregistrer' : step === 'contact' && venu ? 'Je veux ce site' : go;
    const helper = step === 'contact' ?
      `<button type="button" class="px-simple" data-act="mode">${icon(email?'tel':'mail')}${email?'Je préfère le téléphone':'Je préfère un e-mail'}</button>` :
      step === 'name' ? `<p class="px-trust">${icon('check')}Gratuit ${icon('check')}Sans engagement</p>` :
      step === 'commune' ? '<div class="px-puces" role="group" aria-label="Communes proposées"></div><p class="px-conf">Recherches faites chez Google et OpenStreetMap. <a href="/mentions/#confidentialite" target="_blank" rel="noopener">Confidentialité</a></p>' :
      '';
    const suite = step !== 'contact' ? '' : (venu || correcting || !metier() ? '' : `<p class="px-conf px-choix"><span></span><i>·</i><button type="button" data-act="metier">Changer</button></p>`) +
      `<p class="px-conf">Votre ${email ? 'e-mail' : 'numéro'} sert à vous répondre, rien d’autre. <a href="/mentions/#confidentialite" target="_blank" rel="noopener">Confidentialité</a></p>`;
    content.innerHTML = `
      <div class="px-scene">${street()}</div>
      <form class="px-copy" novalidate>
        <h2 tabindex="-1" class="px-title" id="px-question">${deux ? title : `<label for="px-answer">${title}</label>`}</h2>
        ${step === 'reseau' ? `<p class="px-intro">${deux ? 'Un seul nom suffit. ' : ''}J’y prendrai vos vraies photos.</p>` : ''}
        ${deux ? siens().map((k, i) => `<div class="px-frame"><div class="px-entry">
          ${k === 'fb' ? FB : IG}
          <input id="px-${k}" data-page="${k}" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="${i ? 'send' : 'next'}" aria-label="Nom sur ${RESEAUX[k]}" aria-describedby="px-error">
        </div></div>`).join('') : `<div class="px-frame"><div class="px-entry">
          ${icon(symbol)}
          <input id="px-answer" name="${auto==='off'?'social':auto}" type="${type}" inputmode="${type}"
            autocomplete="${auto}" autocapitalize="${step==='name'||step==='commune'?'words':'none'}" spellcheck="false"
            enterkeyhint="${step==='name'||step==='commune'?'next':'send'}"
            aria-describedby="px-error" ${step==='reseau'?`data-page="${siens()[0]}"`:'required'}>
        </div></div>`}
        <p id="px-error" role="alert"></p>
        <div class="px-buttons">${step === 'reseau' ? '<button type="button" class="px-simple px-passer" data-act="skip">Passer</button>' : ''}<button type="submit" class="px-btn">${submit} ${icon('next')}</button></div>
        ${helper}${suite}
      </form>`;
    if (get('.px-choix')) get('.px-choix span').textContent = nomMetier(metier()) + ' ' + aLieu(draft.commune);
    field().placeholder = example;
    if (step !== 'reseau') field().value = draft[fieldKey()];
    for (const i of dialog.querySelectorAll('[data-page]')) {
      i.placeholder = deux ? 'Ex. ' + example : example;
      i.value = draft[i.dataset.page] || (deux ? '' : draft.name); // les deux : rien d’écrit à sa place
    }
    setSign();
    if (step === 'commune') propose();
    if (error) invalidate(error);
    else if (peutEtre && step === 'contact') get('#px-error').textContent = 'Votre demande est peut-être déjà partie. Renvoyez-la pour être sûr.';
  }

  /* Ses réseaux : un geste, une icône */
  const FB = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#1877F2"/><path fill="#fff" d="M16.6 15.5l.55-3.500h-3.350V9.750c0-.95.45-1.900 1.950-1.900h1.500V4.900s-1.350-.25-2.700-.25c-2.750 0-4.500 1.650-4.500 4.700V12H7v3.500h3.050V24a12 12 0 0 0 3.750 0v-8.500z"/></svg>';
  const IG = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="px-ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#FEDA75"/><stop offset=".35" stop-color="#FA7E1E"/><stop offset=".65" stop-color="#D62976"/><stop offset="1" stop-color="#4F5BD5"/></linearGradient></defs><rect width="24" height="24" rx="6.500" fill="url(#px-ig)"/><rect x="5" y="5" width="14" height="14" rx="4.200" fill="none" stroke="#fff" stroke-width="1.800"/><circle cx="12" cy="12" r="3.400" fill="none" stroke="#fff" stroke-width="1.800"/><circle cx="16.200" cy="7.800" r="1.100" fill="#fff"/></svg>';
  function drawSocial() {
    content.innerHTML = `
      <div class="px-scene">${street()}</div>
      <div class="px-copy">
        <h2 tabindex="-1" class="px-title">Vous êtes sur<br><span>Facebook ou Instagram\u00a0?</span></h2>
        <p class="px-intro">Pour les photos de votre maquette.</p>
        <div class="px-res px-quatre">
          <button type="button" data-res="Facebook">${FB}Facebook</button>
          <button type="button" data-res="Instagram">${IG}Instagram</button>
          <button type="button" data-res="Les deux"><span class="px-duo" aria-hidden="true">${FB}${IG}</span>Les deux</button>
          <button type="button" class="px-res-non" data-res="">${icon('non')}Je n’en ai pas</button>
        </div>
      </div>`;
    setSign();
  }
  const TUILES = [['restaurant','Restaurant'],['cafe','Café ou bar'],['coiffeur','Coiffure'],['boulangerie','Boulangerie'],['garage','Garage'],['commerce','Autre']];
  function drawMetier() {
    content.innerHTML = `
      <div class="px-scene">${street()}</div>
      <div class="px-copy">
        <h2 tabindex="-1" class="px-title">Et vous êtes<br>${ink('plutôt…')}</h2>
        <div class="px-res px-met">${TUILES.map(([k, l]) => `<button type="button" data-met="${k}">${l}</button>`).join('')}</div>
      </div>`;
    setSign();
  }
  /* Trois communes au plus sous le champ, dès la deuxième lettre */
  function propose() {
    const zone = get('.px-puces');
    if (!zone) return;
    zone.innerHTML = '';
    for (const c of MF.communes ? MF.communes(field().value) : []) {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.com = c; b.textContent = c;
      zone.append(b);
    }
  }

  function invalidate(message) {
    error = message = message.replace(/(\d) (?=\d)/g, '$1\u00a0'); // un numéro ne se coupe pas
    get('#px-error').textContent = message;
    field().setAttribute('aria-invalid', 'true');
    if (dialog.open) focus(field());
  }

  function remember() {
    if (!field() || busy) return;
    if (step === 'reseau') for (const i of dialog.querySelectorAll('[data-page]')) draft[i.dataset.page] = i.value;
    else draft[fieldKey()] = field().value;
    if (error) {
      error = '';
      get('#px-error').textContent = '';
      field().removeAttribute('aria-invalid');
    }
    if (step === 'commune') propose();
    if (step === 'name') { setSign(); document.dispatchEvent(new CustomEvent('mf-nom', {detail: draft.name})); }
    garder();
  }

  function submit() {
    if (busy) return;
    remember();
    if (step === 'name') {
      if (!name()) return invalidate('Indiquez le nom de votre commerce.');
      draft.name = name();
      if (draft.pour && !pareil(draft.pour, draft.name)) autre();
      draft.pour = initialName = draft.name;
      return show('commune', true);
    }
    if (step === 'commune') {
      const c = coupe(MF.nom(draft.commune));
      if (!c) return invalidate('Indiquez votre commune.');
      draft.commune = MF.commune ? MF.commune(c) : c;
      if (!metier()) return show('metier');
      search();
      return show('contact', true);
    }
    if (step === 'reseau') {
      const noms = siens().map(k => [RESEAUX[k], (draft[k] || '').trim()]);
      if (!noms.some(([, nom]) => nom)) return invalidate(noms.length > 1 ? 'Écrivez au moins un nom, ou passez.' : 'Écrivez son nom, ou passez.');
      return repondre(draft.reseau, (noms.length > 1 ? 'Réseaux : les deux. ' : '') + noms.map(([r, nom]) => r + ' : ' + (nom || 'nom pas donné')).join('. '));
    }
    const contact = MF.contact(draft[mode]);
    if (!contact || contact.type !== mode) {
      if (mode === 'tel' && draft.tel.trim() && MF.pourquoi) return invalidate(MF.pourquoi(draft.tel, true));
      if (mode === 'mail') return invalidate('Indiquez un e-mail comme vous@exemple.be.');
      return invalidate(draft.tel.trim() ? 'Numéro non reconnu. Par exemple, 0470 12 34 56.' : 'Indiquez votre numéro de téléphone.');
    }
    if (contact.v === refuse) return invalidate((mode === 'mail' ? 'Cet e-mail n’est pas passé. Écrivez-en un autre' : 'Ce numéro n’est pas passé. Écrivez-en un autre') + ', ou appelez le 0489 99 36 11.');
    if (!venu && !name()) { show('name', true); return invalidate('Indiquez le nom de votre commerce.'); }
    if (!venu && !draft.commune.trim()) { show('commune', true); return invalidate('Indiquez votre commune.'); }
    const payload = demande(contact);
    if (received && !flou && memes(received, payload)) return afterContact();
    garder();
    send(payload, step);
  }

  /* Chaque envoi porte toute la demande : le dernier reçu par Mathys suffit. Même clé pour un même commerce : le service range la suite dans le même fil. */
  function demande({v, mail, brut}) {
    const commerce = name(), type = venu ? 'site' : 'maquette', pour = type + '|' + commerce.toLowerCase();
    if (!key || keyPour !== pour) { key = MF.cle(); keyPour = pour; }
    const m = metier(), l = ['Commune : ' + draft.commune];
    if (m) l.push('Métier : ' + nomMetier(m) + (draft.metier ? '' : ' (d’après le nom)'));
    if (draft.page) l.push(draft.page);
    else if (draft.choix || draft.transmis) {
      const c = draft.choix;
      l.push((!c || c === 'aucun' ? 'Réseaux : aucun, ni Facebook ni Instagram' : c === 'Les deux' ? 'Réseaux : les deux, Facebook et Instagram, noms pas donnés' : 'Réseaux : ' + c + ', nom pas donné') + (draft.transmis ? ' (celle d’avant est retirée)' : ''));
    }
    return {type, cle:key, commerce, contact:v, courriel:mail || '', saisie:brut, travail: venu ? '' : l.join('. '), maquette: venu ? venu.s : slug, site:''};
  }

  /* Ce qui suit l'accusé (sa page, un changement) part à côté, sans le faire attendre : une copie figée par commerce, un seul envoi à la fois.
     Gardée dans l'onglet jusqu'au « oui » : réessayée trois fois, puis au retour du réseau, au rechargement et à l'écran final. */
  let reste = [], fond = null, reveil;
  const enAttente = () => received && reste.find(x => x.p.cle === received.cle);
  function noter() { MF.recu('parcours-reste', reste.length ? reste : null); }
  function completer() {
    if (!received) return;
    const p = {...demande({v:received.contact, mail:received.courriel, brut:received.saisie}), visite:received.visite};
    const la = reste.find(x => x.p.cle === p.cle);
    if (la && memes(la.p, p)) return relancer(); // déjà en route
    reste = reste.filter(x => x !== la);
    if (fond?.x.p.cle === p.cle) fond.arret.couper?.();
    if (flou || fond?.x.p.cle === p.cle || !memes(p, received)) reste.push({p, n:0});
    if (draft.page) draft.transmis = true;
    noter();
    vider();
  }
  async function vider() {
    clearTimeout(reveil);
    const x = !fond && !busy && reste.find(x => x.n < 3);
    if (!x) return;
    const arret = {};
    let fini, ok = false;
    fond = {x, arret, fini: new Promise(r => { fini = r; })};
    x.n++;
    noter();
    try { ok = await MF.envoyer({...x.p}, message(x.p), null, 0, arret); } catch { /* reste en file */ }
    fond = null;
    if (arret.issue === 'trop') { x.n = 3; x.trop = true; }
    const mien = received?.cle === x.p.cle;
    if (ok) {
      reste = reste.filter(y => y !== x);
      if (mien) { received = {...received, ...x.p}; flou = false; garder(); }
      else { const g = MF.recu(carnet()); if (!received && g?.received?.cle === x.p.cle) MF.recu(carnet(), {...g, received:{...g.received, ...x.p}, flou:false}); }
    } else {
      if (arret.fini) x.n--;
      if (mien) { flou = true; garder(); }
    }
    noter();
    fini();
    if (step === 'done') manque();
    if (ok || arret.fini) vider();
    else reveil = setTimeout(vider, x.n < 2 ? 5000 : 20000);
  }
  function relancer() { for (const x of reste) if (x.n >= 3 && !x.trop) x.n = 0; vider(); }
  window.addEventListener('online', relancer);

  /* Sa réponse sur ses réseaux part toujours, « aucun » et « Passer » compris. */
  function repondre(choix, page = '') {
    draft.choix = choix;
    draft.page = page;
    completer();
    startLoading();
  }

  function afterContact() {
    const next = correcting || venu ? 'done' : 'social';
    correcting = false;
    show(next);
  }

  async function send(payload, from) {
    if (busy) return;
    busy = true;
    const button = get('button[type="submit"], [data-act="retry"]');
    button.setAttribute('aria-disabled', 'true');
    button.innerHTML = '<span class="px-spin" aria-hidden="true"></span>Envoi en cours…';
    if (field()) field().readOnly = true;
    content.setAttribute('aria-busy','true');
    announce('Envoi en cours…');
    // Cet envoi contient tout : ce qui restait à dire pour ce commerce est dedans, et l’ancien numéro ne peut plus arriver après.
    clearTimeout(reveil);
    const enFile = reste.filter(x => x.p.cle === payload.cle), {contact, courriel, saisie} = payload;
    reste = reste.map(x => x.p.cle === payload.cle ? {p:{...x.p, contact, courriel, saisie}, n:0} : x); // gardée dans l’onglet, avec le nouveau contact
    noter();
    if (!venu && draft.page) draft.transmis = true;
    let ok;
    // Sans réponse après 7,6 s : WhatsApp proposé, l’envoi continue ; un « oui » tardif l’emporte.
    const secours = setTimeout(() => {
      const p = document.createElement('p');
      p.className = 'px-secours';
      p.innerHTML = 'La confirmation n’arrive pas. <a target="_blank" rel="noopener">L’envoyer aussi sur WhatsApp</a>';
      p.lastChild.href = MF.wa(message(payload));
      button.closest('.px-buttons, .px-copy').append(p);
      announce('La confirmation n’arrive pas. Vous pouvez aussi l’envoyer sur WhatsApp.');
    }, 7600);
    if (fond) { const f = fond; f.arret.couper?.(); await f.fini; }
    const avant = flou;
    if (received?.cle === payload.cle) { flou = true; garder(); } // rechargement avant la réponse : on ne sait plus lequel est arrivé
    try { ok = await MF.envoyer(payload, message(payload)); } catch { ok = false; }
    clearTimeout(secours);
    peutEtre = false;
    busy = false;
    content.removeAttribute('aria-busy');
    const ferme = !dialog.open;
    const issue = !ok && MF.issue?.();
    // Arrivé : tout était dans cet envoi. Refusé : la file d’avant revient. Sinon elle repart avec le nouveau contact.
    reste = reste.filter(x => x.p.cle !== payload.cle).concat(ok ? [] : issue === 'contact' || issue === 'refus' ? enFile : enFile.map(x => ({p:{...x.p, contact, courriel, saisie}, n: issue === 'trop' ? 3 : 0, trop: issue === 'trop'})));
    noter();
    if (!ok) {
      flou = avant || issue === 'doute';
      vider();
      if (MF.issue?.() === 'contact') {
        failed = null;
        refuse = payload.contact;
        show('contact', true);
        invalidate(mode === 'mail' ? 'Cet e-mail n’est pas passé. Vérifiez-le.' : 'Ce numéro n’est pas passé. Vérifiez-le.');
      } else {
        failed = {payload, from};
        show('failure');
      }
      if (ferme) bandeau(MF.issue?.() === 'doute' ? 'La confirmation de votre demande n’arrive pas.' : 'Votre demande n’est pas partie.', 'Reprendre');
      return;
    }
    failed = null;
    flou = false;
    received = {...payload, mode, q:MF.annonce().q};
    afterContact();
    vider();
    if (ferme) bandeau(venu ? 'C’est noté, votre demande est arrivée.' : 'Demande reçue. Votre maquette arrive sous 24 h.', step === 'social' ? 'Ma page' : 'Voir');
  }

  /* Fenêtre fermée pendant l'envoi : le résultat se dit sur la page. */
  let bande;
  function bandeau(texte, bouton) {
    bande?.remove();
    bande = null;
    if (!texte) return;
    bande = document.createElement('div');
    bande.className = 'px-bande';
    bande.setAttribute('role', 'status');
    document.body.append(bande);
    bande.innerHTML = `<p></p><button type="button" class="px-bande-va"></button><button type="button" class="px-bande-x" aria-label="Fermer">${icon('close')}</button>`;
    bande.firstChild.textContent = texte;
    bande.children[1].textContent = bouton;
    bande.children[1].onclick = () => ouvrir({venu});
    bande.lastChild.onclick = () => bandeau();
  }

  const message = ({type, commerce, contact, travail, maquette}) => (type === 'site' ? `Bonjour Mathys, j’ai vu la maquette ${venu?.s === maquette ? venu.de : maquette}. Je veux ce site.` : `Bonjour Mathys, je souhaite une maquette gratuite pour ${commerce}.${travail ? ' ' + travail.replace(/ \([^)]*\)/g, '') + '.' : ''}`) + ` Vous pouvez me joindre ${contact.includes('@') ? 'à' : 'au'} ${contact}.`;
  function drawFailure() {
    // La raison exacte vient de demande.js : refusé, trop d’envois, ou peut-être parti.
    const mot = document.createElement('div');
    MF.rate(mot, message(failed.payload), true);
    const gras = mot.querySelector('b').textContent, suite = mot.querySelector('p').textContent.replace(gras, '').trim();
    const doute = /confirmation/.test(gras);
    content.innerHTML = `
      <div class="px-scene">${street()}</div>
      <div class="px-copy">
        <h2 class="px-title" tabindex="-1">${doute ? 'La confirmation<br>' + ink('n’arrive pas.') : 'L’envoi a<br>' + ink('échoué.')}</h2>
        <p class="px-intro">${doute ? 'Votre demande est peut-être partie. Pour être sûr, renvoyez-la.' : /^(Trop|Ce num)/.test(gras) ? gras : /peut-être partie/.test(suite) ? 'Votre demande précédente est peut-être partie.' : 'Vos réponses sont conservées ici.'}</p>
        ${MF.issue?.() === 'refus' ? `<button class="px-btn" type="button" data-act="modifier">${icon('edit')}Modifier mes réponses</button>` : `<button class="px-btn" type="button" data-act="retry">${icon('retry')}Réessayer</button>`}
        <a class="px-simple" data-wa target="_blank" rel="noopener">${icon('next')}Envoyer par WhatsApp</a>
        <a class="px-simple" href="tel:+32489993611">${icon('tel')}Appeler le 0489 99 36 11</a>
      </div>`;
    get('[data-wa]').href = MF.wa(message(failed.payload));
    setSign();
  }

  /* ---------- La recherche, sous ses yeux. Chaque étape montre un vrai résultat ; une recherche vide est sautée. ---------- */
  const esc = t => { const i = document.createElement('i'); i.textContent = t; return i.innerHTML; };
  const M = () => MF.METIERS[research.metier];
  const nb = t => String(t).replace(/ /g, '\u00a0');
  const G = '<svg class="lb-gg" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.500 12.200c0-.7-.1-1.400-.2-2H12v3.900h5.900a5 5 0 0 1-2.200 3.300v2.700h3.500c2.100-1.900 3.300-4.700 3.300-7.900z"/><path fill="#34A853" d="M12 23c3 0 5.500-1 7.300-2.700l-3.500-2.700c-1 .7-2.300 1-3.800 1-2.900 0-5.300-1.900-6.200-4.500H2.200v2.800A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.800 14.100a6.600 6.600 0 0 1 0-4.200V7.100H2.200a11 11 0 0 0 0 9.800z"/><path fill="#EA4335" d="M12 5.400c1.600 0 3.100.6 4.200 1.600l3.100-3.100A11 11 0 0 0 2.200 7.100l3.600 2.800C6.700 7.300 9.100 5.400 12 5.400z"/></svg>';
  const scenes = {
    google: {ms: 2900, label: 'Ce que vos clients tapent',
      titre: d => `«\u00a0${d.liste[0].replace(/-/g, '\u2011')}\u00a0»`,
      note: d => `${d.n} recherches lues chez Google à l’instant.`,
      vue: d => `<div class="lb-g"><p class="lb-q">${G}<span class="lb-tape" style="--n:${d.q.length}">${esc(d.q)}</span></p><ol>${d.liste.slice(0, 6).map((t, i) => `<li style="--i:${i}">${icon('loupe')}<span>${t.startsWith(d.q) ? esc(d.q) + '<b>' + esc(t.slice(d.q.length)) + '</b>' : '<b>' + esc(t) + '</b>'}</span></li>`).join('')}</ol></div>`},
    carte: {ms: 3400, label: 'Votre quartier',
      titre: d => `${d.n} ${M().pl} à moins de ${nb(d.rayon / 1000 + ' km')}.`,
      note: d => (d.site ? `${d.site} ${d.site > 1 ? 'montrent' : 'montre'} un site sur la carte.` : 'Aucun ne montre un site sur la carte.') + (d.proche ? ` Le plus proche : ${esc(d.proche)}.` : ''),
      vue: d => {
        const k = 92 / d.rayon, ronds = {1000: [250, 500, 1000], 3000: [1000, 2000, 3000], 8000: [2000, 5000, 8000]}[d.rayon];
        /* son nom se pose du côté où il cache le moins de points */
        const large = Math.min(68, received.commerce.length * 3.6 + 12), cotes = [['bas', -large / 2, 7], ['haut', -large / 2, -20], ['droite', 9, -6.5], ['gauche', -9 - large, -6.5]];
        const cote = cotes.map(([n, x, y]) => [n, d.points.filter(p => p.x * k > x - 2 && p.x * k < x + large + 2 && p.y * k > y - 2 && p.y * k < y + 15).length]).sort((a, b) => a[1] - b[1])[0][0];
        return `<div class="lb-c"><svg viewBox="-100 -100 200 200" aria-hidden="true">${ronds.map(m => `<circle class="lb-r" r="${m * k}"/><text class="lb-km" x="0" y="${-m * k - 2}">${m < 1000 ? m + ' m' : m / 1000 + ' km'}</text>`).join('')}<circle class="lb-onde" r="92"/>${d.points.map(p => `<circle class="lb-p${p.site ? ' s' : ''}" style="--d:${Math.round(Math.hypot(p.x, p.y) / d.rayon * 1500)}ms" cx="${(p.x * k).toFixed(1)}" cy="${(p.y * k).toFixed(1)}" r="2.300"/>`).join('')}<circle class="lb-pouls" r="7"/><circle class="lb-moi" r="4.600"/></svg><p class="lb-ici ${cote}">${esc(received.commerce)}</p><p class="lb-leg"><i class="s"></i>avec un site<i></i>sans</p></div>`;
      }},
    adresse: {ms: 2500, label: 'Votre adresse internet', saute: d => !d.mieux,
      titre: d => d.mieux.replace(/-/g, '\u2011') + ' semble\u00a0libre.', taille: d => Math.min(1, 16.5 / d.mieux.length), note: d => `${d.liste.length} noms vérifiés dans l’annuaire du web.`,
      vue: d => `<ul class="lb-d">${d.liste.map((x, i) => `<li style="--i:${i}" class="${x.libre ? 'ok' : ''}${x.nom === d.mieux ? ' top' : ''}">${icon('globe')}<span>${esc(x.nom)}</span><b>${x.libre ? icon('check') + 'libre' : 'pris'}</b></li>`).join('')}</ul>`},
    ia: {ms: 3300, label: 'Exemple de réponse d’IA', libre: true,
      titre: () => 'ChatGPT cite les sites qu’il peut\u00a0lire.', note: () => 'Horaires, carte, adresse : écrits pour être lus par les IA aussi.',
      vue: () => `<div class="lb-ia"><p class="lb-dem">Je cherche ${M().un} ${esc(aLieu(draft.commune))}. Tu me conseilles qui&nbsp;?</p><div class="lb-rep"><p>Je lis les sites des environs…</p><ul>${['Horaires', M().fiche[1], 'Adresse et accès', 'Avis des clients'].map((t, i) => `<li style="--i:${i}">${icon('check')}${esc(t)}</li>`).join('')}</ul><p class="lb-cite"><b>${esc(received.commerce)}</b><span>${esc(draft.commune)}</span></p></div></div>`},
    fiche: {ms: 3200, label: 'Votre référencement', libre: true,
      titre: () => 'J’écris la fiche que Google\u00a0lira.', note: () => 'Au format schema.org, lu par les moteurs et par les IA.',
      vue: () => {
        const l = research.data.lieu, a = research.data.adresse, L = [['@type', M().type], ['name', received.commerce], ['address', (l && l.rue ? l.rue + ', ' : '') + draft.commune], l && l.lat ? ['geo', [l.lat.toFixed(4), l.lon.toFixed(4)]] : null, a && a.mieux ? ['url', a.mieux] : null, ['potentialAction', M().fiche[0]]].filter(Boolean);
        return `<pre class="lb-f"><code><span class="lb-l" style="--i:0">{</span>${L.map(([k, v], i) => `<span class="lb-l" style="--i:${i + 1}">  <i>"${k}"</i>: ${Array.isArray(v) ? `[<b>${v.join('</b>, <b>')}</b>]` : `<em>"${esc(v)}"</em>`}${i < L.length - 1 ? ',' : ''}</span>`).join('')}<span class="lb-l" style="--i:${L.length + 1}">}</span></code></pre>`;
      }},
    chantier: {ms: 2300, label: 'Chez Mathys', libre: true, titre: () => 'J’ai tout. Je\u00a0construis.', note: () => '', vue: () => preview()}
  };
  let ordre = Object.keys(scenes);
  let phase, remaining, started, timer, arrete = false, lente = false;
  function startLoading() {
    if (correcting) {
      correcting = false;
      return show('done');
    }
    search();
    if (!research) return show('done');
    arrete = false;
    phase = 0;
    ordre = Object.keys(scenes);
    show('loading');
  }
  function pause() {
    if (!timer) return;
    clearTimeout(timer);
    timer = null;
    remaining = Math.max(0, remaining - (performance.now() - started));
  }
  const donnee = k => research.data[k];
  const vide = k => !scenes[k].libre && (donnee(k) === null || (donnee(k) && scenes[k].saute?.(donnee(k))));
  const attente = k => !scenes[k].libre && donnee(k) === undefined;
  function resume() {
    if (timer || arrete || document.hidden || !dialog.open || step !== 'loading') return;
    if (calme.matches && !lente) return; // mouvement réduit : il avance au doigt, avec « Suite »
    started = performance.now();
    timer = setTimeout(() => {
      timer = null;
      phase++;
      stage();
    }, remaining);
  }
  /* Montre l'étape en cours, ou la suivante qui a quelque chose à dire. Une recherche lente laisse passer devant une étape déjà prête ;
     s'il n'y en a plus, elle a 1,2 seconde, pas plus. */
  function stage() {
    while (phase < ordre.length && vide(ordre[phase])) phase++;
    if (phase >= ordre.length) return show('done');
    if (attente(ordre[phase])) {
      const pret = ordre.findIndex((x, i) => i > phase && x !== 'chantier' && !attente(x) && !vide(x));
      if (pret > 0) ordre.splice(phase, 0, ordre.splice(pret, 1)[0]);
    }
    const k = ordre[phase], lent = attente(k);
    lente = lent;
    remaining = lent ? 1200 : scenes[k].ms;
    paintStage(k, lent);
    resume();
  }
  function arrived(k) {
    if (ordre[phase] !== k) return;
    pause();
    stage();
  }

  function preview() {
    return `<div class="px-studio" aria-hidden="true">
      <div class="px-phone px-design">
        <div class="px-glass">
          <div class="px-web">
            <div class="px-mast"><b class="px-monogram"></b><span></span></div>
            <div class="px-place">${icon('pin')}<span></span></div>
            <div class="px-brand" dir="auto"></div>
            ${street(true)}
            <div class="px-nav"><span>${icon('tel')}Contact</span><i></i><i></i></div>
          </div>
          <div class="px-domain">${icon('globe')}<span></span></div>
        </div>
      </div>
      <div class="px-sites"></div>
    </div>`;
  }
  function fillPreview() {
    const brand = get('.px-brand');
    brand.textContent = received.commerce;
    let corps = Math.min(19, 160 / Math.max(1, ...received.commerce.split(/\s+/).map(m => m.length)));
    do { brand.style.setProperty('--px-brand', corps + 'cqw'); corps -= 1; } while (corps > 7 && brand.offsetHeight > 2.4 * parseFloat(getComputedStyle(brand).fontSize)); // deux lignes au plus
    get('.px-studio').dataset.metier = metier() || 'commerce';
    get('.px-monogram').textContent = Array.from(received.commerce)[0];
    const {adresse} = research?.data || {};
    if (draft.commune) get('.px-place span').textContent = draft.commune;
    if (adresse?.mieux) { const d = get('.px-domain span'); d.textContent = adresse.mieux; d.style.fontSize = Math.min(7, 122 / adresse.mieux.length) + 'cqw'; }
    const sites = get('.px-sites');
    if (!sites.childElementCount && research && step === 'loading') {
      for (const {src, nom} of M().im) {
        const image = new Image();
        image.src = src;
        image.alt = nom;
        sites.append(image);
      }
    }
  }

  function drawLoading() {
    content.innerHTML = `<p class="px-seg" aria-hidden="true">${ordre.map(() => '<i></i>').join('')}</p><div class="px-lab" aria-hidden="true"></div>
      <div class="px-copy">
        <h2 tabindex="-1" class="px-sr">Recherches pour votre site</h2>
        <div class="px-report"></div>
        <div class="px-lecture"><button type="button" class="px-simple px-passer" data-act="${calme.matches ? 'suite">Suite' : 'pause">Pause'}</button><button type="button" class="px-simple px-passer" data-act="finish">Passer ${icon('next')}</button></div>
      </div>`;
    delete dialog.dataset.pause;
    stage();
  }

  function paintStage(k, lent) {
    const s = scenes[k], d = donnee(k), lab = get('.px-lab'), report = get('.px-report');
    [...dialog.querySelectorAll('.px-seg i')].forEach((e, i) => { e.className = i < phase ? 'fait' : i === phase ? 'la' : ''; e.style.setProperty('--t', s.ms + 'ms'); });
    lab.dataset.k = k;
    lab.innerHTML = lent ? '<i class="lb-lent"></i>' : s.vue(d);
    const titre = lent ? 'Je cherche…' : s.titre(d), note = lent ? '' : s.note(d);
    report.innerHTML = `<div class="px-reveal">${k === 'chantier' ? portrait : ''}<p class="px-hand">${s.label}</p><p class="px-title" dir="auto"${!lent && s.taille ? ` style="--z:${s.taille(d).toFixed(2)}"` : ''}>${esc(titre)}</p>${note ? `<p class="lb-note">${note}</p>` : ''}${k === 'carte' && !lent ? '<a class="lb-osm" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">Carte : © OpenStreetMap</a>' : ''}</div>`;
    if (k === 'chantier') {
      fillPreview();
      const st = get('.px-studio');
      st.dataset.phase = '3';
      setTimeout(() => { if (st.isConnected && step === 'loading') st.dataset.phase = '4'; }, 1000);
    }
    announce(s.label + '. ' + titre + ' ' + note.replace(/<[^>]*>/g, ''));
  }
  /* À la fin : ce qui a été trouvé pour lui, en trois lignes */
  function trouvailles() {
    if (venu || !research) return '';
    const {google, carte, adresse} = research.data, l = [];
    if (google) l.push(['loupe', '« ' + google.liste[0] + ' »']);
    if (carte) l.push(['pin', `${carte.n} ${M().pl} autour de vous`]);
    if (adresse?.mieux) l.push(['globe', adresse.mieux]);
    return l.length > 1 ? `<ul class="px-trouve">${l.map(([i, t]) => `<li>${icon(i)}<span>${esc(t)}</span></li>`).join('')}</ul>` : '';
  }

  function drawDone() {
    const email = received.mode === 'mail', jour = received.q || MF.annonce().q; // la date promise ; son mot change à minuit
    const fixe = !email && /^0?(?!4[5-9])[1-9]\d{7}$/.test(received.contact.replace(/\(0\)/g, '').replace(/\D/g, '').replace(/^(00)?32/, ''));
    content.innerHTML = `${preview()}
      <div class="px-copy">
        <h2 class="px-title" tabindex="-1">${venu ? 'C’est ' + ink('noté.') : 'Votre maquette<br>arrive ' + ink('sous 24 h.')}</h2>
        <p class="px-intro">${venu || fixe ? (email ? 'Je vous écris ' : 'Je vous appelle ') + `<span data-jour="${jour}">${MF.mot(jour)}</span>` : 'Je vous l’envoie'} ${email?'à':'au'} <strong></strong>${fixe && !venu ? ' pour vous l’envoyer' : ''}.</p>
        ${!venu && draft.choix === 'aucun' ? '<p class="px-photos">Pour les photos, je prends celles de votre fiche Google, ou <a target="_blank" rel="noopener">vous m’envoyez les vôtres</a>.</p>' : ''}
        <p class="px-manque" hidden></p>
        ${trouvailles()}
        <button type="button" class="px-simple" data-act="edit">${icon('edit')}Corriger ${email?'mon e-mail':'mon numéro'}</button>
        <div class="px-by">${portrait}<span class="px-hand">À très vite, Mathys</span></div>
        <button type="button" class="px-btn" data-act="close">Fermer ${icon('check')}</button>
      </div>`;
    get('.px-intro strong').textContent = received.contact;
    if (get('.px-photos')) get('.px-photos a').href = MF.wa(`Bonjour Mathys, voici des photos de ${received.commerce} pour ma maquette.`);
    get('.px-studio').dataset.phase = '4';
    get('.px-studio').hidden = !!get('.px-trouve') && innerHeight < 812 || !!get('.px-photos') && innerHeight < 760;
    fillPreview();
    announce(get('.px-intro').textContent + ' À très vite, Mathys.');
    manque();
  }
  /* Sa page n'est pas arrivée : le dire, avec une issue. */
  function manque() {
    const zone = get('.px-manque'), x = enAttente();
    if (!zone) return;
    const retrait = !draft.page && /celle d’avant est retirée/.test(x?.p.travail);
    const dire = !!(x && x.n > 0 && fond?.x !== x && (draft.page || retrait));
    if (zone.hidden === !dire) return;
    zone.hidden = !dire;
    if (!dire) return;
    zone.innerHTML = 'Je n’ai pas encore reçu ' + (retrait ? 'le retrait de votre page' : draft.choix === 'Les deux' ? 'vos pages' : 'votre page ' + draft.choix) + '. <a target="_blank" rel="noopener">L’envoyer sur WhatsApp</a>';
    zone.lastChild.href = MF.wa(message(x.p));
    announce(zone.textContent);
  }

  content.addEventListener('input', remember);
  content.addEventListener('submit', event => {
    event.preventDefault();
    submit();
  });
  dialog.addEventListener('click', event => {
    const b = event.target.closest('[data-res],[data-met],[data-com]');
    if (b && !busy) {
      if ('com' in b.dataset) { draft.commune = field().value = b.dataset.com; return submit(); }
      if ('met' in b.dataset) { draft.metier = b.dataset.met; search(); return show('contact', true); }
      if (!b.dataset.res) { draft.reseau = ''; return repondre('aucun'); }
      draft.reseau = b.dataset.res;
      return show('reseau', true);
    }
    const action = event.target.closest('[data-act]')?.dataset.act;
    if (action === 'close') return fermer();
    if (busy) return;
    switch (action) {
      case 'back': previous(); break;
      case 'mode':
        remember();
        mode = mode === 'tel' ? 'mail' : 'tel';
        show('contact', true);
        break;
      case 'skip': repondre(draft.reseau); break;
      case 'metier': remember(); show('metier'); break;
      case 'suite': phase++; stage(); break;
      case 'pause':
        arrete = !arrete;
        dialog.toggleAttribute('data-pause', arrete);
        event.target.closest('button').textContent = arrete ? 'Reprendre' : 'Pause';
        arrete ? pause() : resume();
        break;
      case 'finish': show('done'); break;
      case 'retry': send(failed.payload, failed.from); break;
      case 'modifier': previous(); break;
      case 'edit':
        correcting = true;
        mode = received.mode;
        draft[mode] = received.saisie || received.contact;
        show('contact', true);
        field().select();
        break;
    }
  });

  // Le dialogue modal rend la page inerte. Boucler aussi aux deux extrémités.
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.isComposing) {
      event.preventDefault();
      fermer();
    }
    if (event.key === 'Enter' && !event.isComposing && event.target.dataset.page && event.target.enterKeyHint === 'next') { // le second nom est juste dessous
      event.preventDefault();
      focus(get('[data-page="ig"]'));
    }
    if (event.key !== 'Tab') return;
    const targets = [...dialog.querySelectorAll('button:not([hidden]),input,a[href]')];
    const current = targets.indexOf(document.activeElement);
    if (current < 0 || (event.shiftKey ? current === 0 : current === targets.length - 1)) {
      event.preventDefault();
      focus(event.shiftKey ? targets.at(-1) : targets[0]);
    }
  });
  /* Retour du téléphone : une étape en arrière s'il y en a une, sinon la fenêtre se ferme. Android l'annonce par « cancel », les autres par l'historique. */
  const recule = () => !busy && !back.hidden;
  dialog.addEventListener('cancel', event => { event.preventDefault(); recule() ? previous() : fermer(); });
  dialog.addEventListener('close', () => { // fermée par le navigateur, sans passer par nous
    if (dialog.open || returning || !history.state?.pxParcours) return;
    pause();
    returning = true;
    history.back();
  });

  const viewport = window.visualViewport;
  function resize() {
    if (!dialog.open || !viewport || viewport.scale !== 1) return;
    dialog.style.height = viewport.height + 'px';
    dialog.style.top = viewport.offsetTop + 'px';
  }
  viewport?.addEventListener('resize', resize);
  viewport?.addEventListener('scroll', resize);
  document.addEventListener('visibilitychange', () => document.hidden ? pause() : resume());

  let returning = false;
  function push() {
    if (!history.state?.pxParcours) history.pushState({...history.state, pxParcours:true}, '');
  }
  function ouvrir(options = {}) {
    if (dialog.open) return;
    perimer();
    bandeau();
    if (MF.chargerCommunes) MF.chargerCommunes(() => { if (step === 'commune' && field()) propose(); });
    source = options.source || document.activeElement;
    if ('venu' in options) venu = options.venu || null;
    if (!content.firstElementChild) reprendre();
    const brut = (venu ? venu.n : options.nom || '').trim(), initial = venu ? brut : coupe(MF.nom(brut)).trim();
    // Un nouveau commerce fourni par l’hôte commence une demande indépendante.
    if (brut && !initial && !busy) { // « !!! » : le nom est redemandé
      step = 'name';
      draft.name = brut;
      error = 'Indiquez le nom de votre commerce.';
      draw();
    } else if (initial && !busy && initial !== initialName && (!received || initial !== received.commerce)) {
      if (!pareil(initial, draft.pour || name())) {
        autre();
        draft.tel = draft.mail = draft.commune = '';
        mode = 'tel';
      }
      initialName = initial;
      draft.name = draft.pour = initial;
      step = venu ? 'contact' : 'commune';
      error = '';
      garder();
      draw();
    } else if (!content.firstElementChild) { if (step === 'done' && !received) step = 'name'; if (venu && !received) step = 'contact'; draw(); }
    if (!returning) push();
    dialog.showModal();
    resize();
    dialog.scrollTop = 0;
    focus(field() && !mobile() ? field() : get('h2'));
    resume();
  }
  function dismiss() {
    pause();
    dialog.close();
    if (source?.isConnected) focus(source);
  }
  function fermer() {
    if (!dialog.open) return;
    dismiss();
    if (history.state?.pxParcours && !returning) {
      returning = true;
      history.back();
    }
  }
  window.addEventListener('popstate', () => {
    if (returning) {
      returning = false;
      if (dialog.open) push();
    } else if (dialog.open) {
      if (recule()) { push(); previous(); } else dismiss();
    } else if (history.state?.pxParcours) ouvrir({source, venu: venu || window.Parcours.venu});
  });

  reste = (MF.recu('parcours-reste') || []).map(({p}) => ({p, n:0})); // page rechargée : ce qui n’était pas confirmé repart
  if (reste.length) setTimeout(vider, 1500);
  window.Parcours = {ouvrir, fermer};
})();
