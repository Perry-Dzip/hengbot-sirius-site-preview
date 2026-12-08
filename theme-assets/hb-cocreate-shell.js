const researchNavCopy = {
  menu: ['CO-CREATE', '共创'],
  owner: ['Sirius feedback', 'Sirius 反馈'],
  species: ['New companions', '新伙伴'],
};

function syncResearchNavigationLanguage() {
  const isChinese = document.documentElement.lang.startsWith('zh');
  for (const item of document.querySelectorAll('[data-hb-research-copy]')) {
    item.textContent = researchNavCopy[item.dataset.hbResearchCopy][Number(isChinese)];
  }
}

syncResearchNavigationLanguage();
new MutationObserver(syncResearchNavigationLanguage).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ['lang'],
});

if (document.body.dataset.page === 'research') {
  const button = document.querySelector('.mobile-menu');
  const nav = document.querySelector('#mobile-links');
  const toggleNavigation = (open) => {
    button.setAttribute('aria-expanded', String(open));
    nav.hidden = !open;
  };
  button.addEventListener('click', () => toggleNavigation(nav.hidden));
  document.addEventListener('click', event => {
    if (!nav.hidden && !nav.contains(event.target) && !button.contains(event.target)) toggleNavigation(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !nav.hidden && !event.defaultPrevented) {
      toggleNavigation(false);
      button.focus();
    }
  });
}
