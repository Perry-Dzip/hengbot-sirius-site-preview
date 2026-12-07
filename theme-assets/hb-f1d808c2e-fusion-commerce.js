/* Auxiliary-page behavior. Style and appearance are owned by style-system.js. */
(() => {
  const root = document.documentElement;
  const reduced = () => root.dataset.reduce === 'true' || matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.mobile-menu').forEach(button => {
    button.addEventListener('click', () => {
      const menu = document.getElementById('mobile-links');
      if (!menu) return;
      const open = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded', String(open));
      menu.hidden = !open;
    });
  });
  document.getElementById('mobile-links')?.addEventListener('click', event => {
    if (!(event.target instanceof Element) || !event.target.closest('a')) return;
    const menu = document.getElementById('mobile-links');
    if (menu) menu.hidden = true;
    document.querySelector('.mobile-menu')?.setAttribute('aria-expanded', 'false');
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const menu = document.getElementById('mobile-links');
    const button = document.querySelector('.mobile-menu');
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    button?.setAttribute('aria-expanded', 'false');
    button?.focus();
  });

  // Tracking has no live provider. The disabled form cannot submit order data.
  document.querySelector('form[aria-label="Order tracking"]')?.addEventListener('submit', event => event.preventDefault());

  const film = document.querySelector('.immersive-hero');
  if (film && 'IntersectionObserver' in window) {
    let filmInHeader = false;
    const syncFilmHeader = () => document.querySelector('.fusion-header')?.classList.toggle('over-film', filmInHeader && root.dataset.style !== 'sketch');
    new IntersectionObserver(entries => {
      filmInHeader = entries[0].isIntersecting;
      syncFilmHeader();
    }, { rootMargin: '-65px 0px -80% 0px' }).observe(film);
    addEventListener('sirius:stylechange', syncFilmHeader);
  }

  document.querySelector('[data-reduce-motion]')?.addEventListener('click', event => {
    const on = root.dataset.reduce !== 'true';
    root.dataset.reduce = String(on);
    const button = event.currentTarget;
    button.setAttribute('aria-pressed', String(on));
    button.textContent = on ? 'Full motion' : 'Less motion';
    // The film observes this preference; do not change the user's pause choice.
    dispatchEvent(new CustomEvent('sirius:motionchange', { detail: { reduced: on } }));
  });

  // Observe only the arriving pieces; long policy paragraphs always stay visible.
  if ('IntersectionObserver' in window && !reduced()) {
    const selectors = [
      '.home-companion > *', '.funding-copy', '.global-proof > h2', '.proof-grid > a',
      '.service-section > h2', '.service-grid > a', '.reserve-heading', '.reason-grid > article',
      '.voucher-total', '.reserve-box-layout', '.voucher-how li', '.legal-document > h2'
    ].join(',');
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -22px 0px', threshold: .08 });
    document.querySelectorAll(selectors).forEach(element => {
      if (element.getBoundingClientRect().top < innerHeight * .88) return;
      element.setAttribute('data-commerce-reveal', '');
      observer.observe(element);
    });
    document.body.classList.add('commerce-motion');
  }
})();
