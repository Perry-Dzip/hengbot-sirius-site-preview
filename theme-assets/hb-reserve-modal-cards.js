import { reducedMotion } from './hb-b665df3ac-spring-motion.js';

const controllers = new WeakMap();
const duration = 460;
const easing = 'cubic-bezier(.2, .74, .22, 1)';

function moveCard(parent, card) {
  if (parent.moveBefore) parent.moveBefore(card, null);
  else parent.append(card);
}

// Each finish has the same 151-frame loop. Align late decoders in the
// background. Never issue a seek or reload in the radio change handler.
function syncFinishLoop(preview, options) {
  const videos = [...preview.parentElement.querySelectorAll('video[data-film]')];
  for (const video of videos) {
    video.addEventListener('playing', () => {
      const leader = videos.find(v => v !== video && v.readyState >= 3 && !v.paused && !v.seeking);
      if (!leader || !video.duration || reducedMotion()) return;
      const delta = Math.abs(leader.currentTime - video.currentTime);
      if (Math.min(delta, video.duration - delta) > .09) video.currentTime = leader.currentTime % video.duration;
    }, options);
  }
}

function sampleCard(card) {
  return {
    rect: card.getBoundingClientRect(),
    artHeight: card.querySelector('.v7-modal-card-art').getBoundingClientRect().height,
    radius: getComputedStyle(card).borderRadius,
    titleSize: getComputedStyle(card.querySelector('h3')).fontSize,
  };
}

function layoutFrom({ rect, artHeight, radius }, origin) {
  return {
    left: `${rect.left - origin.left}px`,
    top: `${rect.top - origin.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    borderRadius: radius,
    gridTemplateRows: `${artHeight}px minmax(0, 1fr)`,
  };
}

function mount(section) {
  if (controllers.has(section)) return;
  const dialog = section.querySelector('.v7-discover-dialog');
  if (!dialog?.showModal) return;
  const frame = dialog.querySelector('.v7-discover-dialog-frame');
  const shade = dialog.querySelector('.v7-discover-shade');
  const abort = new AbortController();
  const options = { signal: abort.signal };
  // Browsers may consider a sliver of the next card visible when tabbing.
  const grid = section.querySelector('.v7-modal-card-grid');
  grid?.addEventListener('focusin', ({ target }) => {
    if (target.matches(':focus-visible') && grid.scrollWidth > grid.clientWidth) {
      target.closest('.v7-modal-card-slot')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' });
    }
  }, options);
  for (const preview of section.querySelectorAll('.v7-shell-preview')) {
    syncFinishLoop(preview, options);
  }
  const triggers = section.querySelectorAll('[data-discover-open]');
  let active;
  let phase = '';
  let animations = [];
  const ambient = new MutationObserver(entries => {
    for (const { target } of entries) updateAmbient(target);
  });

  function updateAmbient(video) {
    video.parentElement.style.setProperty('--discover-ambient', `url(${JSON.stringify(video.poster)})`);
  }

  function cancelAnimations() {
    for (const animation of animations) animation.cancel();
    animations = [];
  }

  function restore() {
    cancelAnimations();
    if (!active) return;
    const { card, slot, trigger, close } = active;
    active = undefined;
    phase = '';
    moveCard(slot, card);
    slot.style.removeProperty('block-size');
    close.hidden = true;
    trigger.hidden = false;
    dialog.removeAttribute('aria-labelledby');
    if (dialog.open) dialog.close();
    if (section.isConnected) trigger.focus({ preventScroll: true });
  }

  function animate(start, end, origin, beginningShade, endingShade, finished) {
    if (reducedMotion() || !active.card.animate) {
      finished();
      return;
    }
    const timing = { duration, easing, fill: 'both' };
    const motion = active.card.animate([layoutFrom(start, origin), layoutFrom(end, origin)], timing);
    const title = active.card.querySelector('h3').animate([
      { fontSize: start.titleSize }, { fontSize: end.titleSize },
    ], timing);
    const backdrop = shade.animate([{ opacity: beginningShade }, { opacity: endingShade }], {
      ...timing,
    });
    animations = [motion, backdrop, title];
    motion.finished.then(() => {
      if (animations[0] !== motion) return;
      finished();
    }, () => {});
  }

  function open(trigger) {
    if (active || dialog.open) return;
    const card = trigger.closest('[data-discover-card]');
    const slot = card.parentElement;
    const close = card.querySelector('[data-discover-close]');
    const before = sampleCard(card);
    slot.style.blockSize = `${before.rect.height}px`;
    active = { card, slot, trigger, close, before };
    phase = 'opening';
    dialog.setAttribute('aria-labelledby', card.querySelector('h3').id);
    dialog.showModal();
    moveCard(frame, card);
    trigger.hidden = true;
    close.hidden = false;
    close.focus({ preventScroll: true });
    animate(before, sampleCard(card), frame.getBoundingClientRect(), 0, 1, () => {
      cancelAnimations();
      phase = 'open';
    });
  }

  function close() {
    if (!active || phase === 'closing') return;
    const { card, slot, before } = active;
    const start = sampleCard(card);
    const shadeOpacity = getComputedStyle(shade).opacity;
    const end = { ...before, rect: slot.getBoundingClientRect() };
    const origin = frame.getBoundingClientRect();
    phase = 'closing';
    cancelAnimations();
    animate(start, end, origin, shadeOpacity, 0, restore);
  }

  for (const trigger of triggers) {
    trigger.hidden = false;
    const art = trigger.closest('[data-discover-card]').querySelector('.v7-modal-card-art');
    const video = art.querySelector('video');
    ambient.observe(video, { attributes: true, attributeFilter: ['poster'] });
    updateAmbient(video);
    trigger.addEventListener('click', () => open(trigger), options);
  }
  dialog.addEventListener('click', event => {
    if (event.target === shade || event.target.closest('[data-discover-close]')) close();
  }, options);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    close();
  }, options);
  dialog.addEventListener('close', () => {
    if (!dialog.open) restore();
  }, options);

  controllers.set(section, () => {
    restore();
    abort.abort();
    ambient.disconnect();
    controllers.delete(section);
  });
}

const selector = '[data-discover-cards]';
document.querySelectorAll(selector).forEach(mount);
document.addEventListener('shopify:section:load', event => {
  if (event.target.matches(selector)) mount(event.target);
  else event.target.querySelectorAll(selector).forEach(mount);
});
document.addEventListener('shopify:section:unload', event => {
  if (event.target.matches(selector)) controllers.get(event.target)?.();
  else event.target.querySelectorAll(selector).forEach(section => controllers.get(section)?.());
});
