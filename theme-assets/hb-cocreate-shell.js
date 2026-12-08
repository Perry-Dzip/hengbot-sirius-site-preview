function announceNavOpen(menu) {
  document.dispatchEvent(new CustomEvent('hb:nav-open', {detail: menu}));
}

for (const menu of document.querySelectorAll('[data-hb-cocreate-menu]')) {
  const trigger = menu.querySelector('.hb-cocreate-trigger');
  const panel = menu.querySelector('.hb-cocreate-panel');
  const header = menu.closest('.fusion-header');
  let closeTimer;
  let openedByHover = false;

  function alignPanel() {
    const bar = header.getBoundingClientRect();
    const anchor = menu.getBoundingClientRect();
    panel.style.setProperty('--cocreate-panel-left', `${bar.left - anchor.left}px`);
    panel.style.setProperty('--cocreate-panel-top', `${bar.bottom - anchor.top}px`);
    menu.style.setProperty('--cocreate-hover-gap', `${Math.max(0, bar.bottom - anchor.bottom) + 2}px`);
    panel.style.setProperty('--cocreate-panel-width', `${bar.width}px`);
    panel.style.setProperty('--cocreate-panel-space', `${Math.max(0, window.innerHeight - bar.bottom)}px`);
  }

  function setOpen(open, byHover = false) {
    clearTimeout(closeTimer);
    if (panel.inert === !open) return;
    if (open) alignPanel();
    openedByHover = open && byHover;
    menu.classList.toggle('is-open', open);
    trigger.setAttribute('aria-expanded', String(open));
    panel.inert = !open;
    if (open) announceNavOpen(menu);
  }

  trigger.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') setOpen(true, true);
  });
  menu.addEventListener('pointerenter', () => clearTimeout(closeTimer));
  menu.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse' || !openedByHover || panel.contains(document.activeElement)) return;
    closeTimer = setTimeout(() => setOpen(false), 160);
  });
  trigger.addEventListener('click', event => {
    if (openedByHover && event.detail > 0) {
      clearTimeout(closeTimer);
      openedByHover = false;
      return;
    }
    setOpen(panel.inert);
  });
  menu.addEventListener('focusout', event => {
    if (!menu.contains(event.relatedTarget) && !menu.matches(':hover')) setOpen(false);
  });
  trigger.addEventListener('keydown', event => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    setOpen(true);
    openedByHover = false;
    const cards = panel.querySelectorAll('a');
    const target = event.key === 'ArrowDown' ? cards[0] : cards[cards.length - 1];
    target?.focus({preventScroll: true});
  });
  panel.addEventListener('click', event => {
    if (event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || panel.inert || event.defaultPrevented) return;
    const focusWasInside = menu.contains(document.activeElement);
    setOpen(false);
    if (focusWasInside) {
      event.preventDefault();
      trigger.focus({preventScroll: true});
    }
  });
  document.addEventListener('pointerdown', event => {
    if (!menu.contains(event.target)) setOpen(false);
  });
  document.addEventListener('hb:nav-open', event => {
    if (event.detail === menu || panel.inert) return;
    const restoreFocus = panel.contains(document.activeElement);
    setOpen(false);
    if (restoreFocus) trigger.focus({preventScroll: true});
  });
  const layout = new ResizeObserver(() => {
    if (!menu.getClientRects().length) setOpen(false);
    else if (!panel.inert) alignPanel();
  });
  layout.observe(menu);
  layout.observe(header);
  window.addEventListener('resize', () => {
    if (!panel.inert) alignPanel();
  });
  new MutationObserver(() => {
    if (header.inert) setOpen(false);
  }).observe(header, {attributes: true, attributeFilter: ['inert']});
}

for (const menu of document.querySelectorAll('.hb-cocreate-menu--compact')) {
  const nav = menu.closest('#mobile-links');

  menu.addEventListener('toggle', () => {
    if (menu.open) announceNavOpen(menu);
  });
  menu.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !menu.open) return;
    event.preventDefault();
    event.stopPropagation();
    menu.open = false;
    menu.querySelector('summary').focus();
  });
  document.addEventListener('hb:nav-open', event => {
    if (event.detail !== menu) menu.open = false;
  });
  if (nav) {
    new MutationObserver(() => {
      if (nav.hidden) menu.open = false;
    }).observe(nav, {attributes: true, attributeFilter: ['hidden']});
  }
}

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
