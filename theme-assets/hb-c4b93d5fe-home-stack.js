import { homeLanguage, mountHomeSection } from './hb-home-editor.js';

mountHomeSection('[data-home-stack], .hb-beyond#co-create', (stack, scope) => {
  const captions = stack.querySelectorAll(':is(.home-stack-copy, .beyond-copy) [data-en][data-zh]');
  function translate(language = homeLanguage()) {
    const locale = language.toLowerCase().startsWith('zh') ? 'zh' : 'en';
    for (const node of captions) {
      node.textContent = node.dataset[locale];
      node.lang = locale === 'zh' ? 'zh-CN' : 'en';
    }
  }
  translate();
  scope.on(document, 'sirius-site-language', event => translate(event.detail?.language));
  if (!stack.matches('[data-home-stack]')) return;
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
