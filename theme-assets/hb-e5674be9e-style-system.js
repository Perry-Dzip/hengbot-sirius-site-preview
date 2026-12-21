/* Shared visual preferences. Runs in <head> before the first paint. */
(() => {
  const root = document.documentElement;
  if(!document.querySelector('link[data-header-chrome]')){
    const link=document.createElement('link');link.rel='stylesheet';link.href=globalThis.HBSiriusDraft.asset("/header-chrome.css");link.dataset.headerChrome='';document.head.append(link);
  }
  // Official Lucide 0.468.0 palette / arrow-up-right, under the existing MIT license.
  const styleIcon='<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>';
  const appearanceSvg = dark => `<svg data-appearance-icon class="appearance-icon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${dark ? '<path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/>' : '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>'}</svg>`;
  const exploreIcon='<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>';
  const STYLE_KEY = 'sirius:visual-style';
  const APPEARANCE_KEY = 'sirius:appearance';
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); } catch { /* This visit still responds. */ } };
  const isStyle = value => value === 'studio' || value === 'sketch';
  const isAppearance = value => ['light', 'dark', 'auto'].includes(value);
  const savedStyle = read(STYLE_KEY);
  const savedAppearance = read(APPEARANCE_KEY);
  root.dataset.style = isStyle(savedStyle) ? savedStyle : 'studio';
  root.dataset.appearance = isAppearance(savedAppearance) ? savedAppearance : 'auto';
  root.dataset.theme = savedAppearance === 'dark' ? 'dev' : 'companion';
  let styleTimer;
  const reduced = () => root.dataset.reduce === 'true' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const emit = (name, detail) => window.dispatchEvent(new CustomEvent(name, { detail }));
  const sync = () => {
    const style = root.dataset.style;
    const dark = root.dataset.theme === 'dev';
    document.querySelectorAll('[data-style-current]').forEach(label => { label.textContent = style === 'sketch' ? 'Sketch' : 'Studio'; });
    document.querySelectorAll('[data-style-switch]').forEach(button=>{button.title=`Style Switch · ${style==='sketch'?'Sketch':'Studio'}`;button.setAttribute('aria-description',`Current style: ${style==='sketch'?'Sketch':'Studio'}`);});
    document.querySelectorAll('[data-style-choice]').forEach(button => button.setAttribute('aria-checked', String(button.dataset.styleChoice === style)));
    document.querySelectorAll('[data-theme-toggle]').forEach(button => {
      button.setAttribute('aria-pressed', String(dark));
      button.setAttribute('aria-label', dark ? 'Switch to light appearance' : 'Switch to dark appearance');
      if (button.dataset.chromeAppearance !== String(dark)) {
        button.innerHTML = appearanceSvg(dark);
        button.dataset.chromeAppearance = String(dark);
      }
    });
    document.querySelectorAll('[data-auto-theme]').forEach(button => {
      button.hidden = root.dataset.appearance === 'auto';
      button.setAttribute('aria-label', 'Restore automatic chapter lighting');
    });
  };
  const close = (group, restoreFocus = false) => {
    const button = group.querySelector('[data-style-switch]');
    const menu = group.querySelector('[data-style-menu]');
    if (!button || !menu) return;
    button.setAttribute('aria-expanded', 'false');
    menu.hidden = true;
    if (restoreFocus) button.focus();
  };
  const setStyle = value => {
    if (!isStyle(value) || value === root.dataset.style) return;
    clearTimeout(styleTimer);
    if (!reduced()) root.classList.add('is-style-changing');
    root.dataset.style = value;
    write(STYLE_KEY, value);
    sync();
    emit('sirius:stylechange', { style: value });
    styleTimer = setTimeout(() => root.classList.remove('is-style-changing'), reduced() ? 0 : 520);
  };
  const setAppearance = (value, origin) => {
    if (!isAppearance(value)) return;
    root.dataset.appearance = value;
    write(APPEARANCE_KEY, value);
    if (document.getElementById('stage')) emit('sirius:appearancerequest', { appearance: value, origin });
    else {
      root.dataset.theme = value === 'dark' ? 'dev' : 'companion';
      emit('sirius:themechange', { theme: root.dataset.theme, appearance: value });
    }
    sync();
  };
  window.SiriusStyle = {
    get value() { return root.dataset.style; },
    set: setStyle,
    toggle() { setStyle(root.dataset.style === 'sketch' ? 'studio' : 'sketch'); },
  };
  window.SiriusAppearance = {
    get value() { return root.dataset.appearance; },
    get theme() { return root.dataset.theme; },
    set: setAppearance,
    toggle(origin) { setAppearance(root.dataset.theme === 'dev' ? 'light' : 'dark', origin); },
  };
  window.addEventListener('sirius:themechange', sync);
  const mount = () => {
    document.querySelectorAll('.fusion-header').forEach(header=>{
      const brand=header.querySelector('.brand');
      if(brand&&!brand.querySelector('[data-brand-mark]')){
        const mark=document.createElement('img');mark.src=globalThis.HBSiriusDraft.media(globalThis.HBSiriusDraft.asset("/assets/brand/logo-black.png"));mark.alt='';mark.width=64;mark.height=46;mark.className='header-brand-mark';mark.dataset.brandMark='';
        brand.setAttribute('aria-label','HENGBOT home');brand.replaceChildren(mark);
      }
      const trigger=header.querySelector('[data-style-switch]');
      if(trigger&&!trigger.querySelector('svg')){
        trigger.innerHTML=styleIcon+'<span class="header-sr-only" data-style-current>Studio</span>';
        trigger.setAttribute('aria-label','Style Switch');
      }
      if(!header.querySelector('.header-explore')){
        const explore=document.createElement('a');explore.className='header-explore';
        const product=document.documentElement.dataset.hbView === "sirius";
        explore.href=product?"./":"./?view=sirius#hero";
        explore.setAttribute('aria-label',product?'Explore HENGBOT home':'Explore Sirius');
        explore.innerHTML='<span>Explore</span>'+exploreIcon;header.querySelector('.site-nav')?.append(explore);
      }
      // One centered link group; the red purchase action always closes the toolbar.
      const nav=header.querySelector('.site-nav');
      const explore=header.querySelector('.header-explore');
      if(nav&&explore)nav.append(explore);
      header.querySelectorAll('[data-reduce-motion]').forEach(button=>button.remove());
      let controls=header.querySelector('.header-controls');
      if(!controls){controls=document.createElement('div');controls.className='header-controls';header.append(controls);}
      const appearance = header.querySelector('.appearance-control');
      const menuButton = header.querySelector('.mobile-menu');
      const cta = header.querySelector('.header-cta');
      const mobile = header.querySelector('#mobile-links');
      if (cta) {
        controls.append(cta);
        const full = document.createElement('span');
        full.className = 'header-cta-full';
        full.append(...cta.childNodes);
        const short = document.createElement('span');
        short.className = 'header-cta-short';
        short.textContent = 'Pre-Order';
        short.setAttribute('aria-hidden', 'true');
        cta.append(full, short);
      }
      if (menuButton && mobile) {
        header.prepend(menuButton);
        menuButton.type = 'button';
        menuButton.setAttribute('aria-label', 'Menu');
        menuButton.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
      }
      if(mobile&&!mobile.querySelector('[data-mobile-explore]')&&explore){
        const mobileExplore=explore.cloneNode(true);mobileExplore.className='mobile-explore';mobileExplore.dataset.mobileExplore='';
        mobile.insertBefore(mobileExplore,mobile.querySelector('a[href*=pre-order]'));
      }
      const preferences = document.createElement('div');
      preferences.className = 'header-mobile-preferences';
      preferences.setAttribute('role', 'group');
      preferences.setAttribute('aria-label', 'Style and appearance');
      mobile?.append(preferences);
      const compact = matchMedia(document.body.dataset.page === 'home' ? '(max-width: 700px)' : '(max-width: 1000px)');
      const placePreferences = () => {
        const useMobile = Boolean(mobile && menuButton && compact.matches);
        header.classList.toggle('is-compact', useMobile);
        if (mobile && !useMobile) {
          mobile.hidden = true;
          menuButton?.setAttribute('aria-expanded', 'false');
        }
        const destination = useMobile ? preferences : controls;
        for (const control of [trigger?.closest('.style-switch'), appearance]) {
          if (control && control.parentElement !== destination && !control.closest('.v7-main-menu-panel:not([hidden])')) {
            destination.append(control);
          }
        }
      };
      compact.addEventListener('change', placePreferences);
      header.addEventListener('sirius:headerpreferences', placePreferences);
      placePreferences();
    });
    document.querySelectorAll('.style-switch').forEach(group => {
      const button = group.querySelector('[data-style-switch]');
      const menu = group.querySelector('[data-style-menu]');
      if (!button || !menu) return;
      const options = [...menu.querySelectorAll('[data-style-choice]')];
      const focusOption = option => {
        options.forEach(item => { item.tabIndex = item === option ? 0 : -1; });
        option?.focus();
      };
      options.forEach(option => { option.tabIndex = option.dataset.styleChoice === root.dataset.style ? 0 : -1; });
      const open = (focusChoice = false) => {
        document.querySelectorAll('.style-switch').forEach(other => { if (other !== group) close(other); });
        menu.hidden = false;
        button.setAttribute('aria-expanded', 'true');
        const selected = options.find(option => option.dataset.styleChoice === root.dataset.style) || options[0];
        options.forEach(option => { option.tabIndex = option === selected ? 0 : -1; });
        if (focusChoice) focusOption(selected);
      };
      button.addEventListener('click', event => menu.hidden ? open(event.detail === 0) : close(group));
      button.addEventListener('keydown', event => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); event.stopPropagation(); open(true); }
      });
      options.forEach(option => option.addEventListener('click', () => {
        setStyle(option.dataset.styleChoice);
        close(group, true);
      }));
      group.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !menu.hidden) { event.preventDefault(); event.stopPropagation(); close(group, true); }
        if (menu.hidden || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const current = options.indexOf(document.activeElement);
        const target = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 : (current + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
        focusOption(options[target]);
      });
      group.addEventListener('focusout', event => { if (!group.contains(event.relatedTarget)) close(group); });
    });
    document.addEventListener('pointerdown', event => {
      document.querySelectorAll('.style-switch').forEach(group => { if (!group.contains(event.target)) close(group); });
    });
    if (!document.getElementById('stage')) {
      document.querySelectorAll('[data-theme-toggle]').forEach(button => button.addEventListener('click', () => window.SiriusAppearance.toggle(button)));
      document.querySelectorAll('[data-auto-theme]').forEach(button => button.addEventListener('click', () => setAppearance('auto', button)));
    }
    sync();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})();
