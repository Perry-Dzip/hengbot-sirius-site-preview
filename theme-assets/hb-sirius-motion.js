import { polishDisplay } from './hb-sirius-surface.js?v=909ce8e66d0f';

// The reference LCD is 32 × 37.8 mm, set into a larger sheet of glass.
// UVs include the whole visor and the chin. Use the expression aperture for
// all app content, including the animated snapshot between two app pages.
function frameDisplay({model,face}) {
  polishDisplay(model.meshes.screen.geometry);
  const {canvas,expressionWindow:area} = face;
  face.fullWindow.copy(area);
  const width = 480, height = Math.round(width * 37.8 / 32);
  canvas.width = Math.round(width / area.z);
  canvas.height = Math.round(height / area.w);
  face.ctx.imageSmoothingQuality = 'high';
  face.copyDisplayTo = target => {
    if (target.width !== width) target.width = width;
    if (target.height !== height) target.height = height;
    target.getContext('2d').drawImage(canvas, area.x * canvas.width, area.y * canvas.height,
      area.z * canvas.width, area.w * canvas.height, 0, 0, width, height);
  };
  face.render();
}

// The two banks of app cards leave a clear strip around the face. Aim the
// same camera through it, so the LCD and the screen's hit area zoom together.
function focusPhoneApps({story, face}) {
  const chapter = document.getElementById('touch');
  const original = story.dynamic.get('touch');
  if (!chapter || !original) return;
  const center = face.framePoint.clone(), normal = center.clone();
  const closeup = {target: [0, 0, 0]};
  story.setDynamic('touch', progress => {
    const shot = original.shot(progress);
    if (innerWidth >= 860) return shot;
    const view = chapter.dataset.touchView;
    const open = view === 'apps' || view === 'preview';
    const landscape = innerHeight <= 550 && innerWidth > innerHeight;
    if (!open && !landscape) return shot;
    // In short landscape windows keep the ears and tail below the heading.
    const compact = innerHeight < 720;
    const elevation = landscape && innerHeight < 360 ? 13 : compact ? 15 : 19;
    const fraction = landscape ? (open ? .114 : .081) : compact ? .101 : .112;
    const lcdWidth = Math.min(.24 * innerWidth, fraction * innerHeight);
    const field = .032 * innerHeight / lcdWidth;
    const lift = landscape ? .112 + 89 / innerHeight : compact ? .203 : .182;
    face.getFrame(center, normal);
    center.y += field * lift / Math.cos(elevation * Math.PI / 180);
    center.toArray(closeup.target);
    // This chapter's mobile orbit has a fixed radius of 1.25 metres.
    closeup.fov = 2 * Math.atan(field / (2 * 1.25)) * 180 / Math.PI;
    closeup.ox = shot.ox;
    closeup.oy = shot.oy;
    closeup.el = elevation;
    closeup.az = shot.az;
    closeup.dist = shot.dist;
    return closeup;
  }, original.exact);
}

// Only the end of the 3D story plays the bow. Keep the camera still
// as the specs slide over it, including when scrolling back up.
function frameSignoff(story) {
  if (!document.getElementById('farewell')) return;
  const frame = {target:[.018, .125, 0], az:24, el:10, dist:1.02, ox:0, oy:-.035, fov:30, hbFramed:true};
  const fullBody = () => {
    frame.dist = Math.max(1.02, .62 * innerHeight / innerWidth);
    return frame;
  };
  story.setDynamic('reserve', fullBody);
  story.setDynamic('specs', fullBody);
}

// The player interpolates the returned shot with both adjacent chapters.
const clamp = x => Math.min(1, Math.max(0, x));
function smooth(a, b, x) {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

const still = matchMedia('(prefers-reduced-motion: reduce)');
const reduced = () => still.matches || document.documentElement.dataset.reduce === 'true';

export function headShot(ctx, platform, from, blend) {
  const chapter = document.getElementById('chip');
  frameDisplay(ctx);
  frameSignoff(ctx.story);
  // The player registers its app camera after building the chapter behaviours.
  queueMicrotask(() => focusPhoneApps(ctx));
  finishPackage(platform);
  const position = platform.anchor.clone();
  const normal = platform.normal.clone();
  const close = {...from, target: [...from.target]};
  const shot = {...close, target: [...from.target], hbFramed: true};
  let running = false;
  let last = -1;
  ctx.story.setDynamic('chip', progress => {
    const t = reduced() ? .65 : progress;
    const zoom = smooth(0, .42, t);
    const leave = smooth(.79, 1, t);
    platform.getFrame(position, normal);
    position.toArray(close.target);
    close.az = Math.atan2(normal.z, normal.x) * 180 / Math.PI;
    close.el = Math.asin(normal.y) * 180 / Math.PI;
    close.dist = Math.max(innerWidth < 860 ? .272 : .245, .155 * innerHeight / innerWidth);
    close.ox = 0;
    close.oy = innerWidth < 860 ? .105 : .155;
    blend(from, close, zoom * (1 - .35 * leave), shot);
    return shot;
  });
  ctx.onFrame(dt => {
    if (!running) return;
    const t = reduced() ? .65 : ctx.story.progressOf('chip');
    const out = 1 - smooth(.79, .98, t);
    platform.update(dt, smooth(.28, .51, t) * (1 - smooth(.83, 1, t)));
    if (t === last) return;
    last = t;
    chapter.style.setProperty('--chip-light', smooth(.25, .48, t) * out);
    chapter.style.setProperty('--chip-first', smooth(.43, .56, t) * out);
    chapter.style.setProperty('--chip-second', smooth(.48, .61, t) * out);
    chapter.style.setProperty('--chip-note', smooth(.52, .66, t) * out);
    chapter.style.setProperty('--chip-rise', (1 - smooth(.41, .64, t)) * 41 - (1 - out) * 38 + 'px');
  });
  addEventListener('pagehide', event => { if (!event.persisted) platform.dispose(); });
  return { chip: {
    look: 0, moves: [],
    enter() {
      running = true;
      last = -1;
      ctx.motion.setQuiet(true);
    },
    exit() {
      running = false;
      platform.reset();
      ctx.motion.setQuiet(false);
    }
  }};
}


// Scrub both ways with the same scroll position as the camera. The header can
// retract, so reserve its full height even while it is offscreen.
function mountReadingMotion() {
  const header = document.querySelector('.fusion-header');
  const rail = document.querySelector('.rail');
  const frames = new Map();
  const visible = new Set();
  let queued = false;
  const watch = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (isIntersecting) visible.add(target);
      else visible.delete(target);
    }
    queue();
  }, {rootMargin: '15% 0px'});

  function register(section, layer, heading, flow) {
    const productCopy = flow && !!section.closest('#box, #reserve');
    frames.set(section, {layer, heading, flow, productCopy, lift:0});
    layer.classList.add(flow ? 'hb-flow-text' : 'hb-sticky-text');
    watch.observe(section);
  }
  for (const layer of document.querySelectorAll('.scene > .scene__sticky')) {
    if (layer.closest('#chip')) continue;
    const heading = layer.querySelector('.headline, .display');
    if (heading) register(layer.parentElement, layer, heading, false);
  }
  document.querySelectorAll('.flow-section .wrap > .headline, .confirmed-specs > div, .box-content li, .faq-list > details, #owner-feedback')
    .forEach(el => register(el, el, el, true));

  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }
  function update() {
    queued = false;
    const H = innerHeight;
    const cap = Math.max(header.offsetHeight, innerWidth < 860 && rail ? rail.getBoundingClientRect().bottom : 0);
    const changes = [];
    for (const area of visible) {
      const frame = frames.get(area);
      const {layer, heading, flow, lift} = frame;
      const rect = area.getBoundingClientRect();
      const top = rect.top - (flow ? lift : 0);
      const entry = flow ? smooth(H, H * .78, top) : smooth(H * .50, H * .018, top);
      // Sticky headings near the rail must start exiting before the pin ends.
      const headingTop = flow ? top : heading.getBoundingClientRect().top - lift;
      const clearance = headingTop - cap;
      const remaining = rect.bottom - layer.offsetHeight;
      let out, liftLimit = 9;
      if (flow) {
        // Static product details stay readable up to the header on short screens.
        out = frame.productCopy ? smooth(-16, 10, clearance)
          : smooth(14, Math.min(114, H * .14), clearance);
      } else {
        const room = clamp((clearance - Math.min(remaining, 0) - 38) / H);
        liftLimit = clamp((clearance - 12) / 22) * 22;
        const end = -Math.min(.32, room) * H;
        const pin = Math.max(0, rect.height - layer.offsetHeight);
        const start = Math.min(end + .26 * H, .43 * pin);
        out = smooth(end, Math.max(end + 1, start), remaining);
        if (remaining < 0) out = Math.min(out, smooth(16, 50, clearance));
      }
      // Do not take a keyboard user's focused controls out of view.
      const focused = clearance > 14 && layer.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
      const amount = focused || reduced() ? 1 : entry * out;
      const rise = focused || reduced() ? 0 : (1 - entry) * (flow ? 15 : 40) - (1 - out) * liftLimit;
      changes.push([frame, amount, rise]);
    }
    for (const [frame, amount, rise] of changes) {
      if (frame.amount === amount && frame.lift === rise) continue;
      frame.amount = amount;
      frame.lift = rise;
      frame.layer.toggleAttribute('data-copy-gone', amount === 0);
      frame.layer.style.setProperty('--read-opacity', amount.toFixed(4));
      frame.layer.style.setProperty('--read-lift', rise.toFixed(2) + 'px');
    }
  }
  for (const name of ['scroll','resize','pageshow','focusin','focusout']) {
    window.addEventListener(name, queue, {passive:true});
  }
  document.addEventListener('toggle', queue, true);
  still.addEventListener('change', queue);
  document.fonts.ready.then(queue);
}
if (document.querySelector('#stage')) mountReadingMotion();


// Engraving is part of the existing die material. It moves with the physical
// head, including when entering this chapter in reverse.
function finishPackage(platform) {
  const [texture] = platform.textures;
  const canvas = texture.image;
  const ink = canvas.getContext('2d');
  canvas.width = 512;
  canvas.height = 576;
  const metal = ink.createLinearGradient(60, 0, 422, 576);
  metal.addColorStop(0, '#465260');
  metal.addColorStop(.53, '#111824');
  metal.addColorStop(1, '#2e3d50');
  ink.fillStyle = metal;
  ink.fillRect(0, 0, 512, 576);
  ink.lineWidth = 3;
  ink.strokeStyle = '#8794a4';
  ink.strokeRect(2, 2, 508, 572);
  ink.fillStyle = '#ef1733';
  ink.beginPath();
  ink.arc(33, 34, 9, 0, Math.PI * 2);
  ink.fill();
  ink.textAlign = 'center';
  ink.fillStyle = '#dbe5f4';
  ink.font = '500 34px "IBM Plex Sans", sans-serif';
  ink.fillText('H E N G B O T', 256, 112);
  ink.fillStyle = '#f7faff';
  ink.font = '500 212px "IBM Plex Sans", sans-serif';
  ink.fillText('AI', 256, 383);
  texture.needsUpdate = true;
}
