(() => {
  const section = document.querySelector('.ru#realisations');
  if (!section) return;

  const viewport = section.querySelector('.ru-fenetre');
  const track = viewport.querySelector('.ru-piste');
  const cards = Array.from(track.children);
  const count = cards.length;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // Position en pas de carte, indépendante de la largeur de la fenêtre.
  let position = 0;
  let pitch = 0;
  let origin = 0;
  let first = null;
  let speed = 0;
  let frame = 0;
  let timer = 0;
  let lastTime = 0;
  let resumeAt = 0;
  let visible = false;
  let aimed = null;
  let tenu = 0;
  let hovering = false;
  let keyboard = false;
  let pointer = null;
  let suppressClick = false;

  function draw() {
    // Une seule piste. Quand une carte est loin hors champ, elle passe
    // de l'autre côté sans déplacer son lien dans l'ordre de tabulation.
    position %= count;
    const start = Math.ceil(position - count / 2);
    if (start !== first) {
      first = start;
      cards.forEach((card, index) => {
        const turn = Math.ceil((first - index) / count);
        card.style.transform = turn ? `translateX(${turn * count * pitch}px)` : '';
      });
    }
    track.style.transform = `translate3d(${origin - position * pitch}px,0,0)`;
  }

  function measure() {
    const width = viewport.getBoundingClientRect().width;
    const card = cards[0].getBoundingClientRect().width;
    if (!width || !card) return;
    const step = (track.getBoundingClientRect().width - card) / (count - 1);
    if (!pitch) {
      // Décaler légèrement si les deux bords tombent entre deux modèles.
      const ratio = width / step;
      position = Math.abs(ratio % 2 - 1) < .32 ? .3 : 0;
      speed = step * .115;
    }
    pitch = step;
    origin = (width - card) / 2;
    first = null;
    draw();
  }

  function tick(now) {
    const dt = Math.max(0, Math.min(50, now - lastTime)) / 1000;
    lastTime = now;
    const auto = !hovering && now >= resumeAt;
    const target = auto ? Math.min(34, pitch * .115) : 0;
    // Décélération et reprise calculées en secondes, même à 120 Hz.
    speed += (target - speed) * (1 - Math.exp(-dt / (auto ? .42 : .23)));
    position -= speed * dt / pitch;
    draw();
    if (!auto && Math.abs(speed) < 1) {
      speed = 0;
      sync();
    } else {
      frame = requestAnimationFrame(tick);
    }
  }

  function sync() {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    if (!visible || document.hidden || !pitch || pointer || keyboard || reduced.matches) return;
    lastTime = performance.now();
    if (!speed && (hovering || lastTime < resumeAt)) {
      if (!hovering) timer = setTimeout(sync, resumeAt - lastTime);
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  // Le téléphone sous le doigt, la souris ou le clavier.
  function aim(card) {
    if (card === aimed) return;
    if (aimed) aimed.classList.remove('ru-vise');
    aimed = card;
    if (card) card.classList.add('ru-vise');
    viewport.classList.toggle('ru-pose', !!card);
  }
  const under = event => event.target.closest && event.target.closest('.ru-carte');

  reduced.addEventListener('change', () => { speed = resumeAt = 0; sync(); });

  // Un survol volontaire arrête la piste. Une souris immobile pendant le
  // défilement vertical de la page ne doit pas bloquer l'arrivée de la rue.
  viewport.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse' || !hovering) return;
    hovering = false;
    if (!pointer) aim(null);
    sync();
  });
  viewport.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || pointer) return;
    pointer = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      lastX: event.clientX, time: event.timeStamp, start: event.timeStamp, velocity: 0, drag: false
    };
    suppressClick = keyboard = false;
    speed = 0;
    sync();
    aim(under(event));
    if (event.pointerType !== 'mouse') tenu = setTimeout(() => document.documentElement.classList.add('ru-tenu'), 160);
    // Capturer sur le lien lui-même conserve le clic natif d'un simple appui.
    const target = event.target.closest('.ru-carte') || viewport;
    target.setPointerCapture(event.pointerId);
  });
  viewport.addEventListener('dragstart', event => event.preventDefault());

  function move(event) {
    if (!pointer) {
      if (event.pointerType === 'mouse' && !hovering && (event.movementX || event.movementY)) {
        hovering = true;
        sync();
      }
      if (event.pointerType === 'mouse' && hovering) aim(under(event));
      return;
    }
    if (event.pointerId !== pointer.id) return;
    if (!pointer.drag) {
      const dx = Math.abs(event.clientX - pointer.x);
      const dy = Math.abs(event.clientY - pointer.y);
      if (Math.max(dx, dy) < 5) return;
      suppressClick = true;
      if (dy > dx) return;
      pointer.drag = true;
      viewport.classList.add('ru-glisse');
    }
    const change = event.clientX - pointer.lastX;
    if (!change) return;
    const dt = Math.max(5, event.timeStamp - pointer.time);
    const instant = Math.max(-1800, Math.min(1800, change * 1000 / dt));
    pointer.velocity += (instant - pointer.velocity) * (1 - Math.exp(-dt / 45));
    pointer.time = event.timeStamp;
    pointer.lastX = event.clientX;
    position -= change / pitch;
    draw();
  }
  viewport.addEventListener('pointermove', move);

  function release(event) {
    if (!pointer || event.pointerId !== pointer.id) return;
    if (event.type === 'pointerup') {
      move(event);
      if (pointer.drag && !reduced.matches) {
        const idle = event.timeStamp - pointer.time;
        speed = idle > 90 ? 0 : pointer.velocity * Math.exp(-idle / 55);
      }
    } else {
      suppressClick = true;
    }
    // Doigt gardé pour regarder, puis levé : la rue repart, la page ne change pas.
    if (event.pointerType !== 'mouse' && event.timeStamp - pointer.start > 420) suppressClick = true;
    resumeAt = performance.now() + (pointer.drag ? 1000 : 260);
    const mouse = event.pointerType === 'mouse' && event.type === 'pointerup' && !pointer.drag;
    if (pointer.drag) hovering = false;
    clearTimeout(tenu);
    document.documentElement.classList.remove('ru-tenu');
    pointer = null;
    viewport.classList.remove('ru-glisse');
    if (!mouse) aim(null);
    sync();
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    viewport.addEventListener(type, release);
  }
  viewport.addEventListener('click', event => {
    if (suppressClick && event.detail !== 0) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);

  viewport.addEventListener('focusin', event => {
    const index = cards.indexOf(event.target);
    if (pointer || index < 0 || !event.target.matches(':focus-visible')) return;
    keyboard = true;
    position = index;
    aim(cards[index]);
    speed = 0;
    sync();
    draw();
  });
  viewport.addEventListener('focusout', () => {
    keyboard = false;
    aim(null);
    sync();
  });
  // Appui long : pas de menu par-dessus la maquette qui grandit.
  viewport.addEventListener('contextmenu', event => { if (pointer && event.button !== 2) event.preventDefault(); });

  viewport.classList.add('ru-active');
  measure();
  const resize = new ResizeObserver(measure);
  resize.observe(viewport);
  resize.observe(cards[0]);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) { hovering = false; if (!pointer) aim(null); }
    sync();
  }).observe(viewport);
  document.addEventListener('visibilitychange', sync);
})();
