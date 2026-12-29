const home = document.body;
const header = home.querySelector('header.fusion-header');
// The prologue now follows the site appearance, like the header itself.
const darkSurfaces = '.home-stack-scenes .home-stack-card:last-child, #home-discover, #home-signup, .home-footer-1107';

if (home.dataset.page === 'home' && header) {
  const root = document.documentElement;
  let darkRegions = [];
  let closing;
  let closingFade;
  let closingObserver;
  let frame = 0;

  function sync() {
    frame = 0;
    // Sample the resting edge, even while the bar is sliding offscreen.
    const sampleY = header.offsetHeight;
    const insideDarkRegion = darkRegions.some(element => {
      const { top, bottom } = element.getBoundingClientRect();
      return top <= sampleY && bottom > sampleY;
    });
    const dark = root.dataset.theme === 'dev' || insideDarkRegion || closingIsDarkAt(sampleY);
    const tone = dark ? 'dark' : 'light';
    if (home.dataset.homeHeaderTone !== tone) home.dataset.homeHeaderTone = tone;
  }

  function closingIsDarkAt(sampleY) {
    if (!closing) return false;
    if (closing.classList.contains('is-scrubbed')) {
      const { top, bottom } = closing.getBoundingClientRect();
      return top <= sampleY && bottom > sampleY && closing.classList.contains('is-dim');
    }
    const fade = closingFade?.getBoundingClientRect();
    return fade && sampleY >= fade.top + fade.height / 2 && sampleY < fade.bottom;
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(sync);
  }

  function refreshRegions() {
    darkRegions = [...home.querySelectorAll(darkSurfaces)];
    closing = home.querySelector('.home-closing-sequence');
    closingFade = closing?.querySelector('.home-closing-transition');
    closingObserver?.disconnect();
    if (closing) {
      closingObserver ??= new MutationObserver(schedule);
      closingObserver.observe(closing, { attributes: true, attributeFilter: ['class'] });
    }
    schedule();
  }

  const layout = new ResizeObserver(schedule);
  layout.observe(header);
  layout.observe(home);
  new MutationObserver(schedule).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('pageshow', schedule);
  document.addEventListener('shopify:section:load', refreshRegions);
  document.addEventListener('shopify:section:unload', () => requestAnimationFrame(refreshRegions));
  refreshRegions();
  cancelAnimationFrame(frame);
  sync();
}
