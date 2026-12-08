document.querySelectorAll('[data-hb-support-menu]').forEach(menu => {
  const trigger = menu.querySelector('.hb-support-trigger');
  const panel = menu.querySelector('.hb-support-panel');
  let closeTimer;
  let hoverOpened = false;

  function setOpen(open) {
    clearTimeout(closeTimer);
    const wasOpen = !panel.inert;
    menu.classList.toggle('is-open', open);
    trigger.setAttribute('aria-expanded', String(open));
    panel.inert = !open;
    if (!open) hoverOpened = false;
    if (open && !wasOpen) document.dispatchEvent(new CustomEvent('hb:nav-open', {detail: menu}));
  }

  trigger.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hoverOpened = panel.inert || hoverOpened;
    setOpen(true);
  });
  panel.addEventListener('pointerenter', () => clearTimeout(closeTimer));
  menu.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse' || panel.contains(document.activeElement)) return;
    closeTimer = setTimeout(() => setOpen(false), 85);
  });
  trigger.addEventListener('click', () => {
    if (hoverOpened) {
      hoverOpened = false;
      return;
    }
    setOpen(panel.inert);
  });
  menu.addEventListener('focusout', event => {
    if (!menu.contains(event.relatedTarget) && !menu.matches(':hover')) setOpen(false);
  });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.inert) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      trigger.focus({ preventScroll: true });
    }
    if (event.key === 'ArrowDown' && event.target === trigger) {
      event.preventDefault();
      setOpen(true);
      panel.querySelector('a')?.focus({preventScroll: true});
    }
  });
  panel.addEventListener('click', event => {
    if (event.target.closest('a')) setOpen(false);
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

  // A breakpoint change or the reservation chapter bar can hide this header.
  new ResizeObserver(() => {
    if (!menu.getClientRects().length) setOpen(false);
  }).observe(menu);
  const header = menu.closest('.fusion-header');
  new MutationObserver(() => {
    if (header.inert) setOpen(false);
  }).observe(header, { attributes: true, attributeFilter: ['inert'] });
});

for (const menu of document.querySelectorAll('.hb-support-compact')) {
  menu.addEventListener('toggle', () => {
    if (menu.open) document.dispatchEvent(new CustomEvent('hb:nav-open', {detail: menu}));
  });
  document.addEventListener('hb:nav-open', event => {
    if (event.detail !== menu) menu.open = false;
  });
}
