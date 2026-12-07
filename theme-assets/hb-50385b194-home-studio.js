import { bindDragX, clamp, createSpring, reducedMotion, rubberBand } from "./hb-b665df3ac-spring-motion.js";
import { initHeroFilm } from "./hb-e2a4b339e-home-cinema.js";

import { homeLanguage, mountHomeSection } from "./hb-home-editor.js";

function mountOpeningFilm(hero, film, scope) {
  const heroFraming = [
    [50, 46, 53, 46, 1.025, 50],
    [63, 48, 59, 48, 1.06, 51],
    [56, 37, 48, 43, 1.035, 56],
  ];
  const heroLenses = ['light-x', 'light-y', 'pivot-x', 'pivot-y', 'zoom', 'copy-center'].map((axis, index) => {
    const spring = createSpring(value => hero.style.setProperty(`--studio-${axis}`, index === 4 ? value : `${value}%`), {
      stiffness: 45, epsilon: .002, velocityEpsilon: .025,
    });
    spring.set(heroFraming[0][index]);
    return spring;
  });
  scope.observe(new MutationObserver(() => {
    const framing = heroFraming[(Number(hero.dataset.phase) || 1) - 1];
    framing.forEach((value, index) => heroLenses[index].to(value));
  }), hero, { attributes: true, attributeFilter: ['data-phase'] });

  const phrases = [...hero.querySelectorAll('.hero-phrase')];
  const phraseSprings = phrases.map(phrase => createSpring(amount => {
    phrase.dataset.studioCopy = '';
    phrase.style.setProperty('--studio-copy-opacity', clamp(amount, 0, 1));
    phrase.style.setProperty('--studio-copy-y', `${(1 - amount) * 32}px`);
  }, { stiffness: 95, epsilon: .002, velocityEpsilon: .025 }));
  phrases.forEach((phrase, index) => phraseSprings[index].set(Number(phrase.classList.contains('is-current'))));
  scope.observe(new MutationObserver(() => {
    phrases.forEach((phrase, index) => phraseSprings[index].to(Number(phrase.classList.contains('is-current'))));
  }), hero, { attributes: true, attributeFilter: ['data-phase'] });

  scope.cleanup(() => {
    heroLenses.forEach(spring => spring.stop());
    phraseSprings.forEach(spring => spring.stop());
  });
  return initHeroFilm(hero, film, scope);
}

mountHomeSection('#studio-carousel', (carousel, scope) => {
const hero = carousel.querySelector('.immersive-hero');
const film = hero?.querySelector('.hero-film');
const filmPlayback = film ? mountOpeningFilm(hero, film, scope) : null;

const deck = carousel.querySelector('.home-studio-deck');
const slides = [...deck.querySelectorAll('[data-studio-shot]')];
const controls = carousel.querySelector('.home-studio-controls');
const markers = [...controls.querySelectorAll('[data-studio-jump]')];
const count = slides.length;
const slideDuration = 5500;
const filmStallLimit = 10000;
const wrap = value => ((value % count) + count) % count;
let active = 0, visible = false, dragging = false, settling = false;
let elapsed = 0, lastFrame = 0, clock = 0;
let dragStart = 0, dragWidth = 1;
let lastFilmTime = 0, filmStalledFor = 0;
let swipe = false, editorSelected = false;

function featureLanguage(language) {
  for (const label of carousel.querySelectorAll('.home-studio-frame h2[data-en]')) {
    label.textContent = label.dataset[language] || label.dataset.en;
  }
}
featureLanguage(homeLanguage());
scope.on(document, 'sirius-site-language', event => featureLanguage(event.detail.language));

const position = createSpring(value => {
  slides.forEach((slide, index) => {
    const distance = wrap(index - value + count / 2) - count / 2;
    const shown = Math.abs(distance) <= 1.08;
    slide.classList.toggle('is-in-frame', shown);
    if (shown) {
      slide.style.setProperty('--studio-slide-x', swipe ? `${distance * 100}%` : '0%');
      slide.style.setProperty('--studio-slide-y', swipe ? '0%' : `${distance * 17}%`);
      slide.style.setProperty('--studio-slide-opacity', swipe ? 1 : 1 - clamp(Math.abs(distance), 0, 1));
    }
  });
}, { stiffness: 105, epsilon: .001, velocityEpsilon: .012 });

const captions = slides.map(slide => {
  const frame = slide.querySelector('.home-studio-frame');
  if (!frame) return null;
  let direction = 1;
  const spring = createSpring(value => {
    frame.style.setProperty('--studio-title-y', `${(1 - value) * 46 * direction}px`);
    frame.style.setProperty('--studio-title-opacity', clamp(value, 0, 1));
  }, { stiffness: 65, epsilon: .002, velocityEpsilon: .025 });
  return {
    enter(nextDirection, velocity) {
      direction = nextDirection;
      spring.set(0);
      spring.to(1, Math.min(2.2, Math.abs(velocity) * .65));
    },
    exit() { spring.to(.65); },
    finish() { spring.set(1); },
    stop() { spring.stop(); },
  };
});

function syncMarkers() {
  slides.forEach((slide, index) => {
    const inactive = index !== active;
    slide.inert = inactive;
    slide.setAttribute('aria-hidden', String(inactive));
    const marker = markers[index];
    if (index === active) marker.setAttribute('aria-current', 'true');
    else marker.removeAttribute('aria-current');
    marker.classList.toggle('is-past', index < active);
    marker.style.setProperty('--studio-progress', inactive ? Number(index < active) : currentProgress());
  });
}

function syncClock() {
  const running = (count > 1 || film) && !reducedMotion() && visible && !document.hidden && !dragging && !settling && !editorSelected &&
    !carousel.querySelector(':focus-visible');
  filmPlayback?.setPlaying(running && active === 0);
  if (running) {
    if (!clock) clock = requestAnimationFrame(tick);
  } else {
    cancelAnimationFrame(clock);
    clock = 0;
    lastFrame = 0;
  }
}

function isShowingFilm() {
  return film && active === 0 && hero.dataset.film !== 'poster';
}

function currentProgress() {
  if (isShowingFilm()) {
    return Number.isFinite(film.duration) && film.duration > 0 ? film.currentTime / film.duration : 0;
  }
  return clamp(elapsed / slideDuration, 0, 1);
}

function tick(now) {
  clock = 0;
  const delta = lastFrame ? now - lastFrame : 0;
  lastFrame = now;
  const watchingFilm = isShowingFilm();
  if (watchingFilm) {
    filmStalledFor = film.currentTime === lastFilmTime ? filmStalledFor + delta : 0;
    lastFilmTime = film.currentTime;
  } else {
    elapsed += delta;
  }
  markers[active].style.setProperty('--studio-progress', currentProgress());
  const finished = watchingFilm ? film.ended || filmStalledFor >= filmStallLimit : elapsed >= slideDuration;
  if (finished) select(active + 1);
  else syncClock();
}

function select(destination, { velocity = 0, reset = true, fromSwipe = false } = {}) {
  destination = Math.round(destination);
  const previous = active;
  if (fromSwipe !== swipe && settling) position.set(previous);
  swipe = fromSwipe;
  active = wrap(destination);
  if (reset) {
    elapsed = 0;
    filmStalledFor = 0;
    lastFilmTime = 0;
    if (active === 0) filmPlayback?.restart();
  }
  if (active !== previous) {
    captions[active]?.enter(Math.sign(destination - position.value) || 1, velocity);
    captions[previous]?.exit();
  }
  syncMarkers();
  settling = true;
  syncClock();
  position.to(destination, velocity, () => {
    position.set(active);
    settling = false;
    syncClock();
  });
}

function jump(index) {
  const here = position.value;
  select(here + wrap(index - here + count / 2) - count / 2);
}

carousel.classList.add('is-ready');
controls.hidden = false;
position.set(0);
syncMarkers();
syncMotionPreference();
markers.forEach((button, index) => scope.on(button, 'click', () => jump(index)));
scope.on(controls, 'keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  const next = active + (event.key === 'ArrowRight' ? 1 : -1);
  jump(wrap(next));
  markers[wrap(next)].focus({ preventScroll: true });
});

bindDragX(deck, {
  start() {
    dragging = true;
    dragStart = swipe ? position.value : active;
    swipe = true;
    // Keep the coordinate in this pass so the two outer edges can resist a swipe.
    dragStart += Math.round((active - dragStart) / count) * count;
    dragWidth = Math.max(1, deck.clientWidth);
    position.set(dragStart);
    syncClock();
    return dragStart * dragWidth;
  },
  move(dx) {
    const target = dragStart - dx / dragWidth;
    const bounded = clamp(target, 0, count - 1);
    position.set(reducedMotion() ? active : bounded + rubberBand(target - bounded, .36));
    return (reducedMotion() ? target : position.value) * dragWidth;
  },
  end(velocity, cancelled) {
    dragging = false;
    const projection = position.value + velocity / dragWidth * .16;
    const destination = cancelled ? active : clamp(Math.round(projection), 0, count - 1);
    select(destination, { velocity: cancelled ? 0 : velocity / dragWidth, reset: destination !== active, fromSwipe: true });
  },
}, { signal: scope.signal });

scope.observe(new IntersectionObserver(([entry]) => {
  visible = entry.intersectionRatio >= .55;
  syncClock();
}, { threshold: [.55] }), carousel);

// Prevent the outgoing hero CTA from showing through the fixed glass header.
const heroCta = hero?.querySelector('.hero-bottom-cta');
const header = document.querySelector('.fusion-header');
let ctaObserver;
if (heroCta && header) {
  scope.observe(new ResizeObserver(() => {
    ctaObserver?.disconnect();
    const height = header.offsetHeight;
    ctaObserver = new IntersectionObserver(([entry]) => {
      heroCta.toggleAttribute('data-studio-covered', entry.boundingClientRect.bottom <= height + 1);
    }, { rootMargin: `-${height + 1}px 0px 0px`, threshold: [0] });
    ctaObserver.observe(heroCta);
  }), header);
}
scope.on(document, 'visibilitychange', syncClock);
scope.on(carousel, 'focusin', syncClock);
scope.on(carousel, 'focusout', () => queueMicrotask(() => { if (!scope.signal.aborted) syncClock(); }));
scope.on(window, 'pageshow', syncClock);
function syncMotionPreference() {
  const reduce = reducedMotion();
  deck.setAttribute('aria-live', reduce ? 'polite' : 'off');
  if (reduce) {
    position.set(active);
    captions[active]?.finish();
    settling = false;
  }
  syncClock();
}
scope.on(matchMedia('(prefers-reduced-motion: reduce)'), 'change', syncMotionPreference);
scope.on(window, 'sirius:motionchange', syncMotionPreference);

function openLegacySlide() {
  const index = location.hash === '#studio-film' && !film
    ? 0
    : slides.findIndex(slide => `#${slide.id}` === location.hash);
  if (index === -1) return;
  active = index;
  elapsed = 0;
  lastFilmTime = 0;
  filmStalledFor = 0;
  settling = false;
  if (index === 0) filmPlayback?.restart();
  captions[index]?.finish();
  position.set(index);
  syncMarkers();
  carousel.scrollIntoView({ block: 'start', behavior: 'instant' });
  syncClock();
}
scope.on(window, 'hashchange', openLegacySlide);
if (location.hash.startsWith('#studio-') && location.hash !== '#studio-carousel') {
  requestAnimationFrame(openLegacySlide);
}


scope.on(document, 'shopify:block:select', event => {
  const selected = event.target.closest('[data-studio-shot]');
  const index = slides.indexOf(selected);
  if (index < 0) return;
  editorSelected = true;
  filmPlayback?.setEditing(true);
  jump(index);
});
scope.on(document, 'shopify:section:select', event => {
  if (!event.target.contains(carousel)) return;
  editorSelected = true;
  filmPlayback?.setEditing(true);
  syncClock();
});
for (const type of ['shopify:block:deselect', 'shopify:section:deselect']) {
  scope.on(document, type, event => {
    if (!event.target.contains(carousel) && !carousel.contains(event.target)) return;
    editorSelected = false;
    filmPlayback?.setEditing(false);
    syncClock();
  });
}
scope.cleanup(() => {
  cancelAnimationFrame(clock);
  ctaObserver?.disconnect();
  position.stop();
  captions.forEach(caption => caption?.stop());
});
});
