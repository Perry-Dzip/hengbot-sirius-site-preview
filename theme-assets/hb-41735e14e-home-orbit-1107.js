/* Native constellation and scroll story. The next scene shares the same drifting particles. */
import { mountHomeSection } from './hb-home-editor.js';
mountHomeSection('[data-home-orbit]', (story, scope) => {
  const root = document.documentElement;
  const stage = story.querySelector('.home-orbit-stage');
  const room = story.closest('.home-stack-orbit');
  const section = story.closest('.hb-home-orbit-section');
  const detail = section?.querySelector('#home-discover');
  if (!detail) return;
  const detailStage = detail.querySelector('.tile-reveal-stage');
  const space = story.querySelector('.home-orbit-space');
  const sky = space.querySelector('canvas');
  const intro = story.querySelector('.home-orbit-intro');
  const arc = intro.querySelector('svg');
  const arcPath = arc.querySelector('path');
  const arcText = arc.querySelector('textPath');
  const cards = [...story.querySelectorAll('.home-orbit-card')];
  const captions = cards.map(card => card.querySelector('.home-orbit-copy'));
  const figures = cards.map(card => card.querySelector('.home-orbit-media'));
  const films = figures.map(figure => figure.querySelector('video'));
  const dots = [...story.querySelectorAll('.home-orbit-progress i')];
  const dotsTrack = story.querySelector('.home-orbit-progress');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width:700px)');
  const transitionSpacing = .28 / Math.max(2, cards.length - 1);
  const transitionDuration = Math.min(.075, transitionSpacing * .78);

  const clamp = value => Math.max(0, Math.min(1, value));
  const mix = (from, to, fraction) => from + (to - from) * fraction;
  const smooth = value => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  };
  const easeOut = value => 1 - (1 - clamp(value)) ** 3;
  const wrap = (value, length) => ((value % length) + length) % length;
  const isReduced = () => reduced.matches || root.dataset.reduce === 'true';
  const getContext = canvas => canvas.getContext('2d', { alpha: true });

  function addDust(container) {
    const canvas = document.createElement('canvas');
    canvas.className = 'home-orbit-dust';
    canvas.setAttribute('aria-hidden', 'true');
    container.append(canvas);
    return { canvas, ctx: getContext(canvas), width: 0, height: 0 };
  }

  const skyLayer = { canvas: sky, ctx: getContext(sky), width: 0, height: 0 };
  const storyDust = addDust(stage);
  const detailDust = addDust(detailStage);
  const seen = new Set();
  let width = 1, height = 1, stickyTop = 0, travel = 1, mediaWidth = 1, mediaCenter = 1;
  let frame = 0, last = 0, time = 0, p = 0, slide = 0, speed = 0, activeFilm = -1;
  let previousSection = null, lifeRoom = null;
  let seed = 71126;
  let nodes = [], edges = [], projected = [];

  function random() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function buildGlobe() {
    seed = 71126;
    const count = mobile.matches ? 330 : 660;
    const golden = Math.PI * (3 - Math.sqrt(5));
    nodes = Array.from({ length: count }, (_, i) => {
      const y = 1 - (i + .5) / count * 2;
      const a = i * golden + (random() - .5) * .095;
      const r = Math.sqrt(1 - y * y);
      return { x: Math.cos(a) * r, y, z: Math.sin(a) * r, size: .5 + random() * .72, phase: random() * Math.PI * 2 };
    });
    projected = nodes.map(() => ({ x: 0, y: 0, z: 0 }));
    edges = [];
    nodes.forEach((node, i) => {
      // Nearby turns in a Fibonacci sphere are 13 or 21 nodes apart, including at the poles.
      for (const offset of [8, 13, 21, 34]) {
        const other = nodes[i + offset];
        if (!other) continue;
        const distance = (node.x - other.x) ** 2 + (node.y - other.y) ** 2 + (node.z - other.z) ** 2;
        if (distance < (mobile.matches ? .095 : .052)) edges.push([i, i + offset]);
      }
    });
  }

  function sizeCanvas(layer, w, h) {
    const ratio = Math.min(devicePixelRatio || 1, mobile.matches ? 1.25 : 1.5);
    layer.width = w;
    layer.height = h;
    layer.canvas.width = Math.round(w * ratio);
    layer.canvas.height = Math.round(h * ratio);
    layer.ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function progress(rect) {
    return clamp((stickyTop - rect.top) / travel);
  }

  function measure() {
    if (isReduced()) return;
    width = stage.clientWidth;
    height = stage.clientHeight;
    stickyTop = parseFloat(getComputedStyle(stage).top) || 0;
    travel = Math.max(1, story.offsetHeight - height);
    const copyBottom = Math.max(0, ...captions.map(caption => caption.offsetTop + caption.offsetHeight));
    const gap = mobile.matches ? 18 : Math.max(22, height * .033);
    const mediaTop = copyBottom + gap;
    const mediaRoom = Math.max(72, height - mediaTop - 30);
    mediaWidth = Math.min(width * (mobile.matches ? .9 : .76), 980, mediaRoom * 16 / 9);
    mediaCenter = Math.max(mediaTop + mediaWidth * 9 / 32, height * (mobile.matches ? .45 : .54));
    stage.style.setProperty('--orbit-media-width', mediaWidth + 'px');
    stage.style.setProperty('--orbit-media-top', mediaCenter + 'px');
    arc.setAttribute('viewBox', `0 0 ${width} ${height}`);
    sizeCanvas(skyLayer, width, height);
    sizeCanvas(storyDust, width, height);
    sizeCanvas(detailDust, detailStage.clientWidth, detailStage.clientHeight);
    const rect = story.getBoundingClientRect();
    p = progress(rect);
    slide = cardStep(p);
    speed = 0;
    paintStory(rect, 16.7);
    schedule();
  }

  function cardStep(value) {
    let step = 0;
    for (let index = 1; index < cards.length; index++) {
      step += easeOut((value - .52 - (index - 1) * transitionSpacing) / transitionDuration);
    }
    return step;
  }

  function clearEntry(target) {
    target?.style.removeProperty('--orbit-entry');
    target?.style.removeProperty('--orbit-entry-halo');
  }

  function paintEntry(entry) {
    const previous = section.previousElementSibling;
    if (previous !== previousSection) {
      clearEntry(lifeRoom);
      previousSection = previous;
      lifeRoom = previous?.matches('.hb-home-life-section') ? previous.querySelector('.home-stack-orbit') : null;
    }
    const halo = Math.sin(entry * Math.PI).toFixed(3);
    room.style.setProperty('--orbit-entry', entry.toFixed(3));
    room.style.setProperty('--orbit-entry-halo', halo);
    lifeRoom?.style.setProperty('--orbit-entry', entry.toFixed(3));
  }

  function chooseFilm(index) {
    if (index === activeFilm) return;
    activeFilm = index;
    films.forEach((video, i) => {
      if (!video) return;
      if (i !== index) {
        video.pause();
        return;
      }
      if (!video.hasAttribute('src')) {
        video.src = globalThis.HBSiriusDraft.media(video.dataset.orbitSource || `/assets/reserve-v7/${video.dataset.homeOrbitFilm}-desktop.mp4`);
      }
      if (figures[i].querySelector('.home-orbit-dialogue')) {
        video.currentTime = 0;
        delete figures[i].dataset.dialoguePhase;
      }
      video.play().catch(() => {});
    });
  }
  films.forEach((video, index) => {
    if (!video) return;
    const figure = figures[index];
    scope.on(video, 'playing', () => video.classList.add('is-playing'));
    if (!figure.querySelector('.home-orbit-dialogue')) return;
    const renderDialogue = () => {
      const time = video.currentTime;
      figure.dataset.dialoguePhase = time < .32 ? 'arrival'
        : time < 1.32 ? 'prompt'
        : time < 3.5 ? 'thinking'
        : time < 7.55 ? 'reply' : 'reset';
    };
    scope.on(video, 'playing', renderDialogue);
    scope.on(video, 'timeupdate', renderDialogue);
    scope.on(video, 'error', () => { delete figure.dataset.dialoguePhase; });
  });

  function drawGlobe(cx, cy, radius, alpha, close) {
    const ctx = skyLayer.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    if (alpha < .005) return;
    ctx.globalAlpha = alpha;
    const halo = ctx.createRadialGradient(cx, cy, radius * .64, cx, cy, radius * 1.42);
    halo.addColorStop(0, 'transparent');
    halo.addColorStop(.44, `rgba(227,52,70,${.16 + close * .25})`);
    halo.addColorStop(.62, `rgba(133,16,38,${.095 + close * .13})`);
    halo.addColorStop(1, 'transparent');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, width, height);

    const face = ctx.createLinearGradient(0, cy - radius, 0, cy + radius);
    face.addColorStop(0, `rgba(200,35,58,${.21 + close * .27})`);
    face.addColorStop(.43, 'rgba(52,15,25,.32)');
    face.addColorStop(1, 'rgba(8,9,11,.85)');
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = face;
    ctx.fill();

    const spin = time * .07 + p * 1.6;
    const cs = Math.cos(spin), sn = Math.sin(spin);
    const ct = Math.cos(.26), st = Math.sin(.26);
    nodes.forEach((node, i) => {
      const x = node.x * cs + node.z * sn;
      const z = -node.x * sn + node.z * cs;
      const y = node.y * ct - z * st;
      const depth = node.y * st + z * ct;
      const scale = radius * (1 + depth * .08);
      projected[i].x = cx + x * scale;
      projected[i].y = cy + y * scale;
      projected[i].z = depth;
    });

    // Group by depth to avoid changing canvas state on every edge.
    ctx.lineWidth = .62;
    for (let band = 0; band < 4; band++) {
      ctx.beginPath();
      for (const [i, j] of edges) {
        const a = projected[i], b = projected[j];
        const depth = Math.min(3, Math.floor((a.z + b.z + 2) * .9999));
        if (depth !== band) continue;
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
      }
      ctx.strokeStyle = `rgba(232,190,201,${.045 + band * .038})`;
      ctx.stroke();
    }

    for (let band = 0; band < 5; band++) {
      ctx.beginPath();
      nodes.forEach((node, i) => {
        const dot = projected[i];
        const hot = Math.sin(node.phase * 3 + time * .32) > .965;
        const depth = Math.min(3, Math.floor((dot.z + 1) * 1.9999));
        if ((hot ? 4 : depth) !== band) return;
        const size = node.size * (.66 + (dot.z + 1) * .25);
        ctx.moveTo(dot.x + size, dot.y);
        ctx.arc(dot.x, dot.y, size, 0, Math.PI * 2);
      });
      ctx.fillStyle = band === 4 ? 'rgba(255,99,117,.85)' : `rgba(236,223,233,${.19 + band * .19})`;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawDust(layer, viewportTop, alpha) {
    const { ctx, width: w, height: h } = layer;
    if (!ctx || !w || !h) return;
    ctx.clearRect(0, 0, w, h);
    if (alpha < .005) return;
    const count = mobile.matches ? 50 : 88;
    const fieldHeight = innerHeight + 70;
    const scrollDrift = scrollY * .42;
    for (let i = 0; i < count; i++) {
      const depth = .42 + (i % 7) * .115;
      const x = wrap(i * 137.4 + time * (3.3 + depth) + Math.sin(time * .33 + i) * 11, w);
      const y = wrap(i * 79.73 - (time * 5 + scrollDrift) * depth, fieldHeight) - viewportTop - 30;
      if (y < -5 || y > h + 5) continue;
      const hot = i % 5 === 0;
      const brightness = (.17 + depth * .32 + Math.sin(time * .8 + i) * .12) * alpha;
      ctx.fillStyle = hot ? `rgba(247,102,119,${brightness})` : `rgba(230,217,221,${brightness * .8})`;
      ctx.beginPath();
      ctx.arc(x, y, (hot ? 1.55 : .98) * depth, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function paintStory(rect, dt) {
    const entry = smooth((stickyTop + height * .88 - rect.top) / (height * 1.015));
    const appear = smooth((p - .045) / .09);
    const close = smooth((p - .19) / .175);
    const globeFade = 1 - smooth((p - .34) / .19);
    const radius = mix(Math.min(width * .42, height * .37), Math.min(width * .94, height * .86), close);
    const centerX = width / 2;
    const centerY = mix(height * .56, height * (mobile.matches ? .85 : 1.02), close);
    paintEntry(entry);
    const afterglow = smooth((p - .025) / .12);
    stage.style.setProperty('--orbit-light', (afterglow * mix(.32, .9, close) * (1 - smooth((p - .56) / .53)) + afterglow * .09).toFixed(3));
    stage.style.setProperty('--orbit-light-y', `${mix(55, 76, close) + Math.sin(time * .43) * 3}%`);
    drawGlobe(centerX, centerY, radius, appear * globeFade, close);

    const typeProgress = smooth((p - .09) / .25);
    const arcRadius = radius + (mobile.matches ? 15 : 24);
    const left = centerX - arcRadius * .966;
    const right = centerX + arcRadius * .966;
    const endY = centerY + arcRadius * .259;
    arcPath.setAttribute('d', `M${left.toFixed(2)} ${endY.toFixed(2)} A${arcRadius.toFixed(2)} ${arcRadius.toFixed(2)} 0 1 1 ${right.toFixed(2)} ${endY.toFixed(2)}`);
    arcText.setAttribute('startOffset', `${mix(66, 34, typeProgress).toFixed(2)}%`);
    intro.style.opacity = (smooth((p - .085) / .06) * (1 - smooth((p - .27) / .085))).toFixed(3);

    // Short holds and a damped spring settle each film at the center.
    const step = cardStep(p);
    const k = Math.min(2, dt / (1000 / 60));
    speed += (step - slide) * .125 * k;
    speed *= .68 ** k;
    slide += speed * k;
    if (Math.abs(slide - step) < .0001 && Math.abs(speed) < .0001) {
      slide = step;
      speed = 0;
    }
    const arrival = easeOut((p - .345) / .115);
    const zoom = smooth((p - .82) / .15);
    const blackout = smooth((p - .945) / .054);
    stage.style.setProperty('--orbit-blackout', blackout.toFixed(3));
    cards.forEach((card, i) => {
      const offset = i - slide;
      const distance = Math.abs(offset);
      const x = offset * width * .97 + (i === 0 ? (1 - arrival) * width : 0);
      card.style.opacity = (smooth((p - .345) / .034) * (1 - smooth((distance - .6) / .57))).toFixed(3);
      card.style.transform = `translate3d(${x.toFixed(2)}px,${(Math.min(1, distance) * 18).toFixed(2)}px,0) rotateY(${(-offset * 8).toFixed(2)}deg)`;
    });

    const fullWidth = Math.max(width, height * 16 / 9) + 4;
    const finalFigure = figures.at(-1);
    if (finalFigure) {
      finalFigure.style.setProperty('--orbit-media-scale', mix(1, fullWidth / mediaWidth, zoom).toFixed(4));
      finalFigure.style.setProperty('--orbit-media-shift', mix(0, height / 2 - mediaCenter, zoom).toFixed(2) + 'px');
      finalFigure.style.setProperty('--orbit-media-radius', mix(mobile.matches ? 16 : 28, 0, zoom).toFixed(2) + 'px');
      captions.at(-1).style.opacity = (1 - smooth((zoom - .015) / .72)).toFixed(3);
    }
    const current = Math.max(0, Math.min(cards.length - 1, Math.round(slide)));
    dotsTrack.style.opacity = (smooth((p - .11) / .075) * (1 - smooth((p - .83) / .07))).toFixed(3);
    dots.forEach((dot, index) => dot.classList.toggle('is-current', p > .35 && index === current));
    chooseFilm(seen.has(story) && p > .37 && p < .97 ? current : -1);
    story.dataset.orbitProgress = p.toFixed(3);
  }

  function paintDetail() {
    const fraction = Number(detail.dataset.tileProgress) || 0;
    const viewportTop = detailStage.getBoundingClientRect().top;
    detail.style.setProperty('--home-detail-glow', mix(.11, .74, smooth(fraction / .42)).toFixed(3));
    detail.style.setProperty('--home-detail-drift', mix(19, -34, fraction).toFixed(1) + 'px');
    drawDust(detailDust, viewportTop, 1 - smooth((fraction - .86) / .15) * .32);
  }

  function tick(now) {
    frame = 0;
    if (!seen.size || isReduced() || document.hidden) return;
    const dt = Math.min(40, last ? now - last : 16.67);
    last = now;
    time += dt / 1000;
    if (seen.has(story)) {
      const rect = story.getBoundingClientRect();
      const viewportTop = stage.getBoundingClientRect().top;
      const target = progress(rect);
      p = mix(p, target, 1 - Math.exp(-dt / 77));
      if (Math.abs(target - p) < .00002) p = target;
      paintStory(rect, dt);
      drawDust(storyDust, viewportTop, smooth((stickyTop + height * .08 - rect.top) / (height * .16)));
    }
    if (seen.has(detail)) paintDetail();
    schedule();
  }

  function schedule() {
    if (!frame && seen.size && !isReduced() && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function mode() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    chooseFilm(-1);
    story.classList.toggle('is-enhanced', !isReduced());
    if (isReduced()) {
      clearEntry(room);
      clearEntry(lifeRoom);
      [stage, intro, dotsTrack, ...cards, ...figures, ...captions].forEach(element => element.removeAttribute('style'));
      figures.forEach(figure => { delete figure.dataset.dialoguePhase; });
      detail.style.removeProperty('--home-detail-glow');
      detail.style.removeProperty('--home-detail-drift');
      return;
    }
    buildGlobe();
    measure();
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) seen.add(target);
      else seen.delete(target);
    });
    if (!seen.has(story)) chooseFilm(-1);
    if (!seen.size) last = 0;
    schedule();
  }, { rootMargin: '12% 0px' });
  scope.observe(observer, story);
  scope.observe(observer, detail);
  const resizeObserver = new ResizeObserver(measure);
  scope.observe(resizeObserver, detailStage);
  scope.observe(resizeObserver, stage);
  captions.forEach(caption => resizeObserver.observe(caption));
  scope.on(window, 'resize', measure, { passive: true });
  scope.on(mobile, 'change', mode);
  scope.on(reduced, 'change', mode);
  scope.observe(new MutationObserver(mode), root, { attributes: true, attributeFilter: ['data-reduce'] });
  scope.on(document, 'visibilitychange', () => {
    if (document.hidden) chooseFilm(-1);
    else {
      last = 0;
      schedule();
    }
  });
  scope.on(story, 'shopify:block:select', event => {
    const card = event.target.closest('.home-orbit-card');
    const index = cards.indexOf(card);
    if (index < 0) return;
    if (isReduced()) {
      card.scrollIntoView({ block: 'center' });
      return;
    }
    const selectedProgress = index === 0 ? .46 : .52 + (index - 1) * transitionSpacing + transitionDuration + .006;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (scope.signal.aborted) return;
      const y = scrollY + story.getBoundingClientRect().top - stickyTop + travel * selectedProgress;
      window.scrollTo({ top: y, behavior: 'instant' });
      measure();
    }));
  });
  scope.cleanup(() => {
    cancelAnimationFrame(frame);
    chooseFilm(-1);
    clearEntry(room);
    clearEntry(lifeRoom);
    storyDust.canvas.remove();
    detailDust.canvas.remove();
  });
  mode();
});
