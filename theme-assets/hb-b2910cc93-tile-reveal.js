/* Independent, buildless implementation of the public tile-reveal interaction.
 * No React Bits Pro source is included; licensed installation is documented in
 * docs/home-tile-reveal.md. The nine photos are original HENGBOT product assets.
 */
import { mountHomeSection } from './hb-home-editor.js';

export function initTileReveal(section, scope) {
  if (!section || section.dataset.tileReady) return;
  const stage = section.querySelector('.tile-reveal-stage');
  const gallery = section.querySelector('.tile-reveal-gallery');
  const tiles = [...section.querySelectorAll('.tile-reveal-tile')];
  const actions = section.querySelector('.tile-reveal-actions');
  const heading = section.querySelector('.tile-reveal-copy h2');
  if (!stage || !gallery || !tiles.length || !actions) return;
  const entersFromOrbit = section.hasAttribute('data-orbit-handoff');
  section.dataset.tileReady = 'true';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const isReduced = () => reduced.matches || document.documentElement.dataset.reduce === 'true';
  const clamp = n => Math.max(0, Math.min(1, n));
  const smooth = n => { const t = clamp(n); return t * t * (3 - 2 * t); };
  let frame = 0, lastTime = 0, progress = 0, target = 0, near = false;
  let width = 0, height = 0, tileSize = 0, step = 0, top = 0;

  function geometry() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    top = parseFloat(getComputedStyle(stage).top) || 0;
    const gap = width < 761 ? 12 : 24;
    const gridWidth = Math.min(720, width * .83, height * .90);
    tileSize = (gridWidth - gap * 2) / 3;
    step = tileSize + gap;
    gallery.style.setProperty('--tile-size', `${tileSize}px`);
  }

  function getProgress() {
    const leadIn = entersFromOrbit ? height * .94 : 0;
    return clamp((top + leadIn - section.getBoundingClientRect().top) /
      Math.max(1, section.offsetHeight - height + leadIn));
  }

  function paint(p) {
    // Columns approach from alternating edges. Each column's photos are staggered.
    const zoom = 1 + 1.05 * smooth((p - .38) / .42);
    const spread = smooth((p - .55) / .31);
    for (let i = 0; i < tiles.length; i++) {
      const column = i % 3 - 1, row = Math.floor(i / 3) - 1;
      const direction = column === 0 ? 1 : -1;
      const order = direction < 0 ? row + 1 : 1 - row;
      const arrival = smooth((p - (entersFromOrbit ? -.02 : .025) - order * .026 - (column + 1) * .014) /
        (entersFromOrbit ? .25 : .32));
      let x = column * step * zoom;
      const entryDistance = height / 2 + step + tileSize * .55;
      let y = row * step * zoom + direction * (1 - arrival) * entryDistance;
      // The middle column leaves vertically; both outside columns leave sideways.
      // The centre tile has an explicit direction so it never sits behind the CTA.
      if (column) x += column * (width / 2 + tileSize * zoom) * spread;
      else y += (row || -1) * (height / 2 + tileSize * zoom) * spread;
      tiles[i].style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${zoom.toFixed(4)})`;
    }
    const titleReveal = smooth((p - .21) / .23);
    if(heading){heading.style.opacity=titleReveal.toFixed(3);heading.style.transform=`translateY(${((1-titleReveal)*24).toFixed(2)}px)`;}
    const reveal = smooth((p - .85) / .09);
    actions.style.setProperty('--tile-action-opacity', reveal.toFixed(3));
    actions.style.setProperty('--tile-action-offset', `${(1 - reveal) * 18}px`);
    actions.style.pointerEvents = reveal > .98 ? 'auto' : 'none';
    section.dataset.tileProgress = p.toFixed(3);
    section.dataset.tileState = p >= .94 ? 'cleared' : p >= .55 ? 'spread' : p >= .36 ? 'assembled' : 'arriving';
  }

  function tick(now) {
    frame = 0;
    if (isReduced() || document.hidden) return;
    target = getProgress();
    const dt = lastTime ? Math.min(64, now - lastTime) : 100;
    lastTime = now;
    progress += (target - progress) * (1 - Math.exp(-dt / 80));
    if (Math.abs(target - progress) < .0001) progress = target;
    paint(progress);
    if (Math.abs(target - progress) >= .0001) frame = requestAnimationFrame(tick);
    else lastTime = 0;
  }

  function schedule() {
    if (!frame && !isReduced() && !document.hidden && near) frame = requestAnimationFrame(tick);
  }

  function resize() {
    if (!isReduced()) { geometry(); progress = getProgress(); paint(progress); }
    schedule();
  }

  function mode() {
    cancelAnimationFrame(frame); frame = 0; lastTime = 0;
    section.classList.toggle('is-enhanced', !isReduced());
    if (isReduced()) {
      gallery.style.removeProperty('--tile-size');
      for (const tile of tiles) tile.style.removeProperty('transform');
      actions.removeAttribute('style');
      heading?.removeAttribute('style');
      section.dataset.tileState = 'static';
      section.dataset.tileProgress = '1.000';
    } else resize();
  }

  scope.observe(new IntersectionObserver(entries => {
    near = entries[0].isIntersecting;
    if (near) {
      for (const img of gallery.querySelectorAll('img')) img.loading = 'eager';
      schedule();
    }
  }, { rootMargin: '90% 0px' }), section);
  scope.observe(new ResizeObserver(resize), stage);
  scope.on(window, 'scroll', schedule, { passive: true });
  scope.on(window, 'resize', resize, { passive: true });
  scope.on(document, 'visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(frame); frame = 0; lastTime = 0; }
    else resize();
  });
  scope.on(window, 'pageshow', resize);
  scope.on(reduced, 'change', mode);
  scope.observe(new MutationObserver(mode), document.documentElement, { attributes: true, attributeFilter: ['data-reduce'] });
  // Keyboard focus reveals the action immediately, independently of scroll progress.
  scope.on(actions, 'focusin', () => section.classList.add('tile-keyboard-focus'));
  scope.on(actions, 'focusout', () => section.classList.remove('tile-keyboard-focus'));
  scope.cleanup(() => cancelAnimationFrame(frame));
  mode();
}

mountHomeSection('[data-tile-reveal]', initTileReveal);
