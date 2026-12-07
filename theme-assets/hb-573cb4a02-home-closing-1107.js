import { initFAQDrawers } from "./hb-2655453d4-faq-drawers.js";
import { mountHomeSection } from "./hb-home-editor.js";

/* This form stores no address and sends no requests. */
mountHomeSection('.home-closing-sequence', (closing, scope) => {
  const signup = closing.querySelector('#home-signup');
  const transition = closing.querySelector('.home-closing-transition');
  initFAQDrawers(closing, scope.signal);
  scope.on(document, 'shopify:block:select', event => {
    const answer = event.target.closest('details');
    if (answer && closing.contains(answer)) answer.dispatchEvent(new Event('hb:faq:open'));
  });
  scope.on(signup.querySelector('form'), 'submit', event => {
    event.preventDefault();
    const input = signup.querySelector('input');
    if (!input.reportValidity()) return;
    signup.querySelector('#home-signup-status').textContent = 'Preview only. Your email has not been sent.';
  });
  scope.on(signup.querySelector('input'), 'input', () => {
    signup.querySelector('#home-signup-status').textContent = '';
  });

  // All visual fields stop when outside the viewport or motion is reduced.
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let inView = false;
  let raf = 0;
  let lastProgress = -1;
  const clamp = v => Math.min(1, Math.max(0, v));
  const smooth = v => { const t = clamp(v); return t * t * (3 - 2 * t); };
  const canScrub = () => !reduced.matches && root.dataset.reduce !== 'true';
  function paintRoom() {
    raf = 0;
    if (!inView || !canScrub()) return;
    const rect = transition.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = smooth((vh * .85 - rect.top) / (rect.height + vh * .15));
    if (p === lastProgress || (p > 0 && p < 1 && Math.abs(p - lastProgress) < .001)) return;
    lastProgress = p;
    closing.style.setProperty('--closing-darkness', `${(p * 100).toFixed(2)}%`);
    closing.classList.toggle('is-dim', p >= .525);
    closing.style.setProperty('--closing-afterglow', (Math.sin(p * Math.PI) * .42).toFixed(3));
  }
  const scheduleRoom = () => { if (!raf && inView) raf = requestAnimationFrame(paintRoom); };
  const update = () => {
    const scrub = canScrub();
    const active = inView && !document.hidden && scrub;
    if (inView && scrub && !closing.classList.contains('is-scrubbed')) {
      cancelAnimationFrame(raf);
      paintRoom();
    }
    closing.classList.toggle('is-scrubbed', scrub);
    if (!scrub) {
      closing.classList.remove('is-dim');
      lastProgress = -1;
    }
    signup.classList.toggle('is-live', active);
    closing.classList.toggle('is-live', active);
    scheduleRoom();
  };
  scope.observe(new IntersectionObserver(entries => {
    inView = entries[0].isIntersecting;
    update();
  }, { rootMargin: '100px', threshold: 0 }), closing);
  scope.on(window, 'scroll', scheduleRoom, { passive: true });
  scope.on(window, 'resize', scheduleRoom, { passive: true });
  scope.observe(new ResizeObserver(scheduleRoom), closing);
  scope.on(document, 'visibilitychange', update);
  scope.on(reduced, 'change', update);
  scope.observe(new MutationObserver(update), root, {
    attributes: true, attributeFilter: ['data-reduce']
  });
  scope.cleanup(() => cancelAnimationFrame(raf));
});
