const cocreateMenus = [...document.querySelectorAll('.hb-cocreate-menu')];

for (const menu of cocreateMenus) {
  menu.addEventListener('toggle', () => {
    if (!menu.open) return;
    for (const other of cocreateMenus) {
      if (other !== menu) other.open = false;
    }
  });
  menu.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !menu.open) return;
    event.preventDefault();
    event.stopPropagation();
    menu.open = false;
    menu.querySelector('summary').focus();
  });
}

document.addEventListener('click', event => {
  for (const menu of cocreateMenus) {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  }
}, { passive: true });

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

  const translated = {
    menu: ['Co-create', '共创'],
    owner: ['Sirius feedback', 'Sirius 反馈'],
    species: ['New companions', '新伙伴'],
  };
  const syncResearchLanguage = () => {
    const isChinese = document.documentElement.lang.startsWith('zh');
    for (const item of document.querySelectorAll('[data-hb-research-copy]')) {
      item.textContent = translated[item.dataset.hbResearchCopy][Number(isChinese)];
    }
  };
  syncResearchLanguage();
  new MutationObserver(syncResearchLanguage).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['lang'],
  });
}
