import { bindSpringScroll } from "./hb-b665df3ac-spring-motion.js";

const mounts = new WeakMap();
function mount(scope) {
  const section = scope.querySelector('#v7-control-modes');
  if (!section || mounts.has(section)) return;
  const controller = new AbortController();
  mounts.set(section, controller);
  const { signal } = controller;
  const rail = section.querySelector('#v7-control-rail');
  const previous = section.querySelector('[data-control-prev]');
  const next = section.querySelector('[data-control-next]');

  const cards = [...rail.querySelectorAll('.v7-control-card')];
  bindSpringScroll(rail, cards, { previous, next, signal });
  section.querySelector('.v7-control-arrows').hidden = cards.length < 2;
  for (const sceneChoice of section.querySelectorAll('.v7-app-scene-input')) {
    sceneChoice.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') event.stopPropagation();
    }, { signal });
  }

  function setLabels(lang) {
    const zh = lang.startsWith('zh');
    rail.setAttribute('aria-label', zh ? '和 Sirius 玩的方式' : 'Ways to play');
    previous.setAttribute('aria-label', zh ? '上一种玩法' : 'Previous way to play');
    next.setAttribute('aria-label', zh ? '下一种玩法' : 'Next way to play');
  }
  setLabels(document.documentElement.lang);
  window.addEventListener('v7:language', event => setLabels(event.detail.lang), { signal });
}
mount(document);
document.addEventListener('shopify:section:load', event => mount(event.target));
document.addEventListener('shopify:section:unload', event => {
  const section = event.target.querySelector('#v7-control-modes');
  if (!section) return;
  mounts.get(section)?.abort();
  mounts.delete(section);
});
