/* The V7 page has one owner for header / chapter bar / purchase shortcut visibility.
   Preference controls are moved intact, preserving the shared style/theme behavior. */
import { createSpring } from "./hb-b665df3ac-spring-motion.js";
import { mountReserveShopTools } from "./hb-15970b35c-reserve-shop-tools.js";

(() => {
  function mount() {
    if (!document.body.matches('[data-page="reserve-v7"]') || document.getElementById('v7-chapter-nav')) return;
    const header = document.querySelector('.fusion-header');
    const sourceNav = header?.querySelector('.site-nav');
    const sticky = document.querySelector('.v7-sticky-buy');
    if (!header || !sourceNav || !sticky) return;

    const chapterLabels = [
      ['overview', 'Overview', '概览'], ['v7-companion', 'Character', '个性'],
      ['v7-discover', 'Play', '玩法'], ['v7-design', 'Design', '设计'],
      ['v7-kits', 'Kits', '套装'],
      ['v7-commerce', 'Voucher', '定金券'],
    ];
    const bar = document.createElement('nav');
    bar.id = 'v7-chapter-nav';
    bar.className = 'v7-chapter-nav';
    bar.setAttribute('aria-label', 'On this page');
    let sections = [];
    let links = [];
    bar.innerHTML = `<button class="v7-main-menu-toggle" type="button" aria-label="Open main navigation" aria-haspopup="dialog" aria-expanded="false" aria-controls="v7-main-menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/></svg></button><div class="v7-chapter-links"></div>`;
    header.after(bar);
    const menuButton = bar.querySelector('button');
    const linkStrip = bar.querySelector('.v7-chapter-links');

    const panel = document.createElement('div');
    panel.id = 'v7-main-menu';
    panel.className = 'v7-main-menu-panel';
    panel.hidden = true;
    panel.inert = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Main navigation');
    const realLinks = document.createElement('nav');
    function cloneMainMenuLinks() {
      const links = sourceNav.cloneNode(true);
      const compactMenus = header.querySelector('#mobile-links');
      for (const [desktopSelector, compactSelector] of [
        ['[data-hb-support-menu]', '.hb-support-compact'],
        ['[data-hb-cocreate-menu]', '.hb-cocreate-menu--compact'],
      ]) {
        const disclosure = compactMenus.querySelector(compactSelector).cloneNode(true);
        disclosure.open = false;
        disclosure.setAttribute('name', 'v7-main-menu-disclosure');
        links.querySelector(desktopSelector).replaceWith(disclosure);
      }
      return [...links.childNodes];
    }
    realLinks.className = 'v7-main-menu-links';
    realLinks.setAttribute('aria-label', 'Main navigation');
    const home = document.createElement('a');
    home.href = header.querySelector('.brand').href;
    realLinks.prepend(home);
    panel.append(realLinks);
    const preferences = document.createElement('div');
    preferences.className = 'v7-main-menu-preferences';
    preferences.setAttribute('role', 'group');
    preferences.setAttribute('aria-label', 'Style and appearance');
    panel.append(preferences);
    bar.after(panel);
    mountReserveShopTools(header.querySelector('.header-controls'), header.querySelector('#mobile-links'), panel);
    const panelSpring = createSpring(amount => {
      const visible = Math.max(0, Math.min(1, amount));
      panel.style.opacity = String(visible);
      panel.style.transform = `translateY(${(visible - 1) * 15}px) scale(${.98 + .02 * visible})`;
      panel.style.clipPath = visible === 1 ? 'none' : `inset(0 0 ${(1 - visible) * 32}% round 24px)`;
    }, { stiffness: 400, epsilon: .004, velocityEpsilon: .03 });
    panelSpring.set(0);

    const controls = ['.style-switch', '.appearance-control'].map(selector => header.querySelector(selector)).filter(Boolean);
    let menuOpen = false;
    let idleTimer = 0;
    let frame = 0;
    let scrolling = false;
    let previousActive = '';
    const isTop = () => scrollY <= 12;
    const hasModal = () => Boolean(document.querySelector('dialog[open]'));
    const isChinese = () => document.documentElement.lang.toLowerCase().startsWith('zh');

    function closeStyleMenus() {
      document.querySelectorAll('[data-style-menu]').forEach(menu => { menu.hidden = true; });
      document.querySelectorAll('[data-style-switch]').forEach(button => button.setAttribute('aria-expanded', 'false'));
    }
    function closeHeaderMenu() {
      const mobileMenu = header.querySelector('#mobile-links');
      if (mobileMenu) mobileMenu.hidden = true;
      header.querySelector('.mobile-menu')?.setAttribute('aria-expanded', 'false');
    }
    function hidePanel() {
      panel.hidden = true;
      header.dispatchEvent(new Event('sirius:headerpreferences'));
    }
    function closeMainMenu(restoreFocus = false, immediately = false) {
      if (panel.hidden || (!menuOpen && !immediately)) return;
      closeStyleMenus();
      menuOpen = false;
      menuButton.setAttribute('aria-expanded', 'false');
      syncMenuLabel();
      panel.inert = true;
      if (restoreFocus && !bar.inert) menuButton.focus({ preventScroll: true });
      if (immediately) {
        panelSpring.set(0);
        hidePanel();
      } else {
        panelSpring.to(0, undefined, hidePanel);
      }
    }
    function setVisible(element, visible) {
      element.classList.toggle('is-visible', visible);
      element.inert = !visible;
      element.setAttribute('aria-hidden', String(!visible));
    }
    function shortcutEligible() {
      const purchase = document.getElementById('v7-commerce');
      const hero = document.getElementById('overview');
      const bottom = parseFloat(getComputedStyle(sticky).bottom) || 0;
      const shortcutTop = innerHeight - bottom - sticky.offsetHeight;
      const controls = document.querySelectorAll('.reserve-detail-presets, .v7-capability-controls');
      const coversChoices = Array.from(controls).some(control => {
        const { top, bottom: end } = control.getBoundingClientRect();
        return end > shortcutTop - 12 && top < innerHeight;
      });
      return !coversChoices && (!hero || hero.getBoundingClientRect().bottom < innerHeight * .25) &&
        purchase && purchase.getBoundingClientRect().top > innerHeight * .7;
    }
    function renderChrome() {
      const top = isTop(), modal = hasModal();
      const showHeader = top && !modal;
      if (!showHeader) closeHeaderMenu();
      header.classList.toggle('v7-header-away', !showHeader);
      header.inert = !showHeader;
      if (showHeader) header.removeAttribute('aria-hidden');
      else header.setAttribute('aria-hidden', 'true');
      const showBar = sections.length > 0 && !top && !modal && !scrolling;
      if (!showBar) closeMainMenu(false, true);
      setVisible(bar, showBar);
      setVisible(sticky, showBar && shortcutEligible());
    }
    function updateActive() {
      const probe = Math.min(innerHeight * .35, 180);
      let active = sections[0]?.[0];
      for (const [id] of sections) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= probe) active = id;
      }
      if (active === previousActive) return;
      previousActive = active;
      links.forEach(link => {
        if (link.dataset.v7Chapter === active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
      const current = links.find(link => link.dataset.v7Chapter === active);
      if (current && linkStrip.scrollWidth > linkStrip.clientWidth) {
        const left = current.offsetLeft - linkStrip.offsetLeft - (linkStrip.clientWidth - current.offsetWidth) / 2;
        linkStrip.scrollTo({ left: Math.max(0, left), behavior: 'auto' });
      }
    }
    function queueActive() {
      if (frame) return;
      frame = requestAnimationFrame(() => { frame = 0; updateActive(); });
    }
    function waitForIdle() {
      clearTimeout(idleTimer);
      if (isTop() || hasModal()) return;
      idleTimer = setTimeout(() => {
        scrolling = false;
        renderChrome();
      }, 3500);
    }
    function onScroll() {
      scrolling = !isTop();
      if (!isTop()) closeStyleMenus();
      renderChrome();
      queueActive();
      waitForIdle();
    }
    function syncMenuLabel() {
      menuButton.setAttribute('aria-label', menuOpen
        ? (isChinese() ? '关闭主导航' : 'Close main navigation')
        : (isChinese() ? '打开主导航' : 'Open main navigation'));
    }
    function syncLanguage() {
      const zh = isChinese();
      bar.setAttribute('aria-label', zh ? '页面目录' : 'On this page');
      panel.setAttribute('aria-label', zh ? '主导航' : 'Main navigation');
      preferences.setAttribute('aria-label', zh ? '风格与明暗' : 'Style and appearance');
      syncMenuLabel();
      home.textContent = zh ? '首页' : 'Home';
      links.forEach((link, index) => { link.textContent = sections[index][zh ? 2 : 1]; });
    }

    menuButton.addEventListener('click', () => {
      if (menuOpen) { closeMainMenu(true); return; }
      closeStyleMenus();
      realLinks.replaceChildren(home, ...cloneMainMenuLinks());
      preferences.append(...controls);
      panel.hidden = false;
      panel.inert = false;
      menuOpen = true;
      menuButton.setAttribute('aria-expanded', 'true');
      syncMenuLabel();
      panelSpring.to(1);
      panel.querySelector('[data-reserve-tool]').focus({ preventScroll: true });
    });
    realLinks.addEventListener('click', event => {
      if (event.target instanceof Element && event.target.closest('a')) closeMainMenu();
    });
    document.addEventListener('pointerdown', event => {
      if (menuOpen && !panel.contains(event.target) && !menuButton.contains(event.target)) closeMainMenu();
    });
    document.addEventListener('focusin', event => {
      if (menuOpen && !panel.contains(event.target) && !menuButton.contains(event.target)) closeMainMenu();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menuOpen) { event.preventDefault(); closeMainMenu(true); }
      // Keyboard navigation can reach the directory without waiting for the idle delay.
      if (event.key === 'Tab' && !isTop() && !hasModal()) {
        clearTimeout(idleTimer);
        scrolling = false;
        renderChrome();
      }
    });

    const observedDialogs = new WeakSet();
    function watchDialogs() {
      document.querySelectorAll('dialog').forEach(dialog => {
        if (observedDialogs.has(dialog)) return;
        observedDialogs.add(dialog);
        new MutationObserver(() => {
          clearTimeout(idleTimer);
          scrolling = !isTop();
          renderChrome();
          waitForIdle();
        }).observe(dialog, { attributes: true, attributeFilter: ['open'] });
      });
    }
    new MutationObserver(watchDialogs).observe(document.body, { childList: true });
    watchDialogs();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', () => { previousActive = ''; queueActive(); renderChrome(); }, { passive: true });
    addEventListener('v7:language', syncLanguage);
    function syncChapters() {
      sections = [...document.querySelectorAll('#main .v7-chapter')]
        .map(element => chapterLabels.find(([id]) => id === element.id))
        .filter(Boolean);
      links = sections.map(([id]) => {
        const anchor = document.createElement('a');
        anchor.href = '#' + id;
        anchor.dataset.v7Chapter = id;
        return anchor;
      });
      linkStrip.replaceChildren(...links);
      const homeChapter = document.querySelector('.v7-sticky-name');
      if (sections.length) {
        const entry = sections.find(([id]) => id === 'overview') ?? sections[0];
        const href = '#' + entry[0];
        if (homeChapter) homeChapter.href = href;
        header.querySelectorAll('a[aria-current="page"]').forEach(link => link.setAttribute('href', href));
      }
      previousActive = '';
      syncLanguage();
      updateActive();
      renderChrome();
    }
    for (const name of ['load', 'unload', 'reorder']) {
      document.addEventListener('shopify:section:' + name, () => requestAnimationFrame(syncChapters));
    }
    syncChapters();
    scrolling = !isTop();
    renderChrome();
    updateActive();
    waitForIdle();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})();
