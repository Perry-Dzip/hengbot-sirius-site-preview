import { mountHomeSection } from './hb-home-editor.js';

mountHomeSection('[data-home-stack]', (stack, scope) => {
  scope.on(document, 'shopify:block:select', event => {
    const card = event.target.closest('.home-stack-card');
    if (!card || !stack.contains(card)) return;

    const marker = card.previousElementSibling;
    const top = parseFloat(getComputedStyle(card).getPropertyValue('--stack-top'));
    window.scrollTo({
      top: window.scrollY + marker.getBoundingClientRect().top - top,
      behavior: 'instant',
    });
  });
});
