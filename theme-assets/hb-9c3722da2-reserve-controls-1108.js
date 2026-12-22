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

  const device = section.querySelector('.v7-app-device');
  const preview = section.querySelector('.v7-app-lightbox');
  const dismiss = preview?.querySelector('.v7-app-dismiss');
  if (device && dismiss) {
    device.addEventListener('click', () => {
      // Reuse the current scene and overlay without moving the phone in the rail.
      if (!dismiss.firstElementChild) dismiss.append(device.querySelector('.v7-app-screen').cloneNode(true));
      preview.showModal();
    }, { signal });
    preview.addEventListener('click', () => preview.close(), { signal });
  }

  function setLabels(lang) {
    const zh = lang.startsWith('zh');
    device?.setAttribute('aria-label', zh ? '放大 App 预览' : 'Enlarge app preview');
    dismiss?.setAttribute('aria-label', zh ? '关闭 App 预览' : 'Close app preview');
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
