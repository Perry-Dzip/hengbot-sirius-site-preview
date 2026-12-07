import { bindSpringScroll } from "./hb-b665df3ac-spring-motion.js";
import { mountHomeSection } from "./hb-home-editor.js";

function showSelectedCard(scope, rail, selector) {
  scope.on(document, 'shopify:block:select', event => {
    const card = event.target.closest(selector);
    if (card && rail.contains(card)) card.scrollIntoView({ block: 'nearest', inline: 'center' });
  });
}

function animateArrival(section, scope) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.reduce === 'true') return;
  const arrive = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('is-editorial-visible');
      arrive.unobserve(entry.target);
    }
  }, { threshold: .08 });
  const items = section.querySelectorAll('.home-editorial-heading,.home-newsroom-card');
  items.forEach((item, index) => {
    item.classList.add('home-editorial-arrival');
    item.style.setProperty('--editorial-delay', `${index % 3 * 70}ms`);
    arrive.observe(item);
  });
  scope.cleanup(() => arrive.disconnect());
}

mountHomeSection('#home-reviews', (reviews, scope) => {
  const track = reviews.querySelector('.home-review-track');
  bindSpringScroll(track, [...reviews.querySelectorAll('.home-review-card')], {
    align: 'start',
    previous: reviews.querySelector('.home-review-arrow--prev'),
    next: reviews.querySelector('.home-review-arrow--next'),
    signal: scope.signal,
  });
  showSelectedCard(scope, track, '.home-review-card');
  animateArrival(reviews, scope);
});

mountHomeSection('#home-newsroom', (newsroom, scope) => {
  const narrow = matchMedia('(max-width: 700px)');
  const track = newsroom.querySelector('.home-newsroom-grid');
  function syncNewsroom() {
    track.tabIndex = narrow.matches ? 0 : -1;
    if (narrow.matches && !track.classList.contains('spring-scroll')) {
      bindSpringScroll(track, [...track.children], { wheel: false, signal: scope.signal });
    }
  }
  scope.on(narrow, 'change', syncNewsroom);
  syncNewsroom();
  showSelectedCard(scope, track, '.home-newsroom-card');
  animateArrival(newsroom, scope);
});
