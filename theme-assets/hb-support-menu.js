(() => {
  const root = document.documentElement;
  document.addEventListener('pointerdown', () => root.setAttribute('data-hb-pointer', ''), true);
  document.addEventListener('keydown', () => root.removeAttribute('data-hb-pointer'), true);

  const desktopMenus = '[data-hb-support-menu], [data-hb-cocreate-menu]';
  const compactMenus = '.hb-support-compact, .hb-cocreate-menu--compact';

  function revealPreview(menu) {
    menu.querySelectorAll('img[data-flyout-src]').forEach(image => {
      image.src = image.dataset.flyoutSrc;
      image.removeAttribute('data-flyout-src');
    });
  }

  // The kit page already switches to its own chapter bar. This behavior belongs
  // to the home and Sirius reading experience, including their compact menus.
  function followReading(header) {
    const view = document.documentElement.dataset.hbView;
    if (view !== 'home' && view !== 'sirius') return;

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const idleDelay = 780;
    const topZone = 72;
    let high = 0;
    let low = 0;
    let timer;
    const position = () => Math.max(0, window.scrollY);

    function reveal() {
      clearTimeout(timer);
      low = high = position();
      header.removeAttribute('data-nav-away');
    }

    function scroll() {
      const y = position();
      if (y <= topZone || header.inert || document.documentElement.dataset.reduce === 'true' ||
          header.querySelector('[aria-expanded="true"], #mobile-links:not([hidden]), :focus-visible')) {
        reveal();
        return;
      }
      // Accumulate trackpad movement and ignore small direction changes.
      low = Math.min(low, y);
      high = Math.max(high, y);
      if (header.hasAttribute('data-nav-away')) {
        if (high - y >= 5) return reveal();
      } else {
        if (y - low < 16) return;
        high = y;
        header.setAttribute('data-nav-away', '');
      }
      clearTimeout(timer);
      timer = setTimeout(reveal, idleDelay);
    }

    function reset() {
      reveal();
      window.removeEventListener('scroll', scroll);
      if (!reduced.matches) window.addEventListener('scroll', scroll, {passive: true});
    }

    header.addEventListener('focusin', reveal);
    window.addEventListener('pageshow', reveal);
    window.addEventListener('resize', reveal);
    reduced.addEventListener('change', reset);
    reset();
  }

  for (const header of document.querySelectorAll('.fusion-header')) {
    followReading(header);
    const menus = Array.from(header.querySelectorAll(desktopMenus), menu => ({
      menu,
      trigger: menu.querySelector('button'),
      panel: menu.querySelector('.hb-support-panel, .hb-cocreate-panel'),
    }));
    const compact = Array.from(header.querySelectorAll(compactMenus));
    const mobileNav = header.querySelector('#mobile-links');
    let active;
    let mode;
    let previousY;
    let closeTimer;
    let switchTimer;
    let switchCandidate;

    function alignPanel(entry) {
      const bar = header.getBoundingClientRect();
      const anchor = entry.menu.getBoundingClientRect();
      entry.menu.style.setProperty('--nav-panel-left', `${bar.left - anchor.left}px`);
      entry.menu.style.setProperty('--nav-panel-top', `${bar.bottom - anchor.top}px`);
      entry.menu.style.setProperty('--nav-panel-width', `${bar.width}px`);
      entry.menu.style.setProperty('--nav-panel-space', `${Math.max(0, window.innerHeight - bar.bottom)}px`);
    }

    function cancelClose() {
      clearTimeout(closeTimer);
      closeTimer = undefined;
    }

    function cancelSwitch() {
      clearTimeout(switchTimer);
      switchCandidate = undefined;
    }

    function close(restoreFocus = false) {
      cancelClose();
      cancelSwitch();
      if (!active) return;
      const { menu, trigger, panel } = active;
      active = undefined;
      mode = undefined;
      menu.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
      panel.inert = true;
      if (restoreFocus) trigger.focus({preventScroll: true});
    }

    function open(entry, source) {
      if (header.inert || !entry.menu.getClientRects().length) return;
      revealPreview(entry.menu);
      if (entry !== active) {
        close(active?.panel.contains(document.activeElement));
        for (const disclosure of compact) disclosure.open = false;
        active = entry;
        alignPanel(entry);
        entry.menu.classList.add('is-open');
        entry.trigger.setAttribute('aria-expanded', 'true');
        entry.panel.inert = false;
      }
      mode = source;
    }

    function leave() {
      cancelSwitch();
      if (mode === 'hover' && !closeTimer && !active.panel.contains(document.activeElement)) {
        closeTimer = setTimeout(() => close(), 175);
      }
    }

    // The bar and open panel share one hover region even when they occupy separate boxes.
    function inHoverRegion(event) {
      if (header.contains(event.target)) return true;
      const bar = header.getBoundingClientRect();
      const panel = active.panel.getBoundingClientRect();
      return event.clientX >= bar.left && event.clientX <= bar.right &&
        event.clientY >= bar.top && event.clientY <= Math.max(bar.bottom, panel.bottom);
    }

    document.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || event.buttons) return;
      const movingDown = previousY !== undefined && event.clientY > previousY;
      previousY = event.clientY;
      const overTrigger = menus.find(({trigger}) => trigger.contains(event.target));
      if (!active) {
        if (overTrigger) open(overTrigger, 'hover');
        return;
      }
      if (!inHoverRegion(event)) {
        leave();
        return;
      }
      cancelClose();
      if (!overTrigger || overTrigger === active || active.panel.contains(document.activeElement)) {
        cancelSwitch();
        return;
      }
      const trigger = overTrigger.trigger.getBoundingClientRect();
      // Downward travel through a neighboring button's lower half belongs to the open panel.
      if (movingDown && event.clientY >= trigger.top + trigger.height / 2) {
        cancelSwitch();
        return;
      }
      if (switchCandidate !== overTrigger) {
        cancelSwitch();
        switchCandidate = overTrigger;
        switchTimer = setTimeout(() => open(overTrigger, 'hover'), movingDown ? 430 : 235);
      }
    });
    document.addEventListener('pointerout', event => {
      if (event.pointerType === 'mouse' && !event.relatedTarget) {
        previousY = undefined;
        leave();
      }
    });

    for (const entry of menus) {
      entry.trigger.addEventListener('click', event => {
        cancelClose();
        cancelSwitch();
        if (entry === active && mode === 'hover' && event.detail > 0) mode = 'click';
        else if (entry === active) close();
        else open(entry, event.detail > 0 ? 'click' : 'keyboard');
      });
      entry.trigger.addEventListener('keydown', event => {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        event.preventDefault();
        cancelClose();
        cancelSwitch();
        open(entry, 'keyboard');
        const links = entry.panel.querySelectorAll('a[href]');
        const link = event.key === 'ArrowDown' ? links[0] : links[links.length - 1];
        link?.focus();
      });
      entry.panel.addEventListener('click', event => {
        if (!event.target.closest('a[href]')) return;
        // Keep the link active through native navigation, including hash links.
        setTimeout(() => { if (active === entry) close(); }, 0);
      });
    }

    document.addEventListener('pointerdown', event => {
      cancelClose();
      cancelSwitch();
      if (active && !active.menu.contains(event.target)) close();
    });
    document.addEventListener('focusin', event => {
      if (active && !active.menu.contains(event.target)) close();
    });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !active || event.defaultPrevented) return;
      const restoreFocus = active.menu.contains(document.activeElement);
      if (restoreFocus) event.preventDefault();
      close(restoreFocus);
    });

    function updateLayout() {
      if (!active) return;
      if (header.inert || !active.menu.getClientRects().length) close();
      else alignPanel(active);
    }

    const layout = new ResizeObserver(updateLayout);
    layout.observe(header);
    for (const {menu} of menus) layout.observe(menu);
    window.addEventListener('resize', updateLayout);
    new MutationObserver(updateLayout).observe(header, {attributes: true, attributeFilter: ['inert']});

    for (const disclosure of compact) {
      disclosure.addEventListener('toggle', () => {
        if (!disclosure.open || mobileNav.hidden) return;
        revealPreview(disclosure);
        close();
        for (const other of compact) if (other !== disclosure) other.open = false;
      });
      disclosure.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || !disclosure.open) return;
        event.preventDefault();
        event.stopPropagation();
        disclosure.open = false;
        disclosure.querySelector('summary').focus();
      });
    }
    if (mobileNav) {
      new MutationObserver(() => {
        if (mobileNav.hidden) for (const disclosure of compact) disclosure.open = false;
      }).observe(mobileNav, {attributes: true, attributeFilter: ['hidden']});
    }
  }
})();
