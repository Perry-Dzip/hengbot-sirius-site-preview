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
    frames.set(section, { layer, heading, flow, lift: 0 });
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
        out = smooth(14, Math.min(114, H * .14), clearance);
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
