import { mountHomeSection } from './hb-home-editor.js';

mountHomeSection('[data-highlights]', (section, scope) => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  const root = document.documentElement;

  for (const card of section.querySelectorAll('[data-highlight-card]')) {
    const title = card.querySelector('[data-highlight-title]');
    const drawer = card.querySelector('[data-highlight-drawer]');
    const video = card.querySelector('video');
    const moments = [...drawer.querySelectorAll('[data-highlight-time]')];
    let hoverOpen = false;
    let pinned = false;
    let dismissed = false;
    let visible = false;
    let requested = false;
    let pending = false;
    let targetTime;

    function setDrawer() {
      const open = pinned || !dismissed && (hoverOpen || drawer.contains(document.activeElement));
      card.toggleAttribute('data-highlight-revealed', open);
      title.setAttribute('aria-expanded', String(open));
      drawer.inert = !open;
    }

    card.classList.add('is-drawer-ready');
    scope.on(card, 'pointerenter', () => {
      hoverOpen = hover.matches;
      dismissed = false;
      setDrawer();
    });
    scope.on(card, 'pointerleave', () => {
      hoverOpen = dismissed = false;
      setDrawer();
    });
    scope.on(card, 'focusout', () => queueMicrotask(setDrawer));
    scope.on(title, 'click', () => {
      // A click opens the same drawer on a touch display and toggles a pinned drawer elsewhere.
      if (!pinned && hoverOpen && !dismissed) pinned = true;
      else {
        pinned = !pinned;
        dismissed = !pinned;
      }
      setDrawer();
    });
    scope.on(card, 'keydown', event => {
      if (event.key !== 'Escape') return;
      pinned = false;
      dismissed = true;
      title.focus();
      setDrawer();
    });
    setDrawer();
    if (!video) continue;

    function updateVideo() {
      const allowAutoplay = !reduce.matches && root.dataset.reduce !== 'true' && !navigator.connection?.saveData;
      const play = visible && !document.hidden && (allowAutoplay || requested);
      if (!play) {
        video.pause();
        return;
      }
      if (!video.hasAttribute('src')) video.src = video.dataset.highlightSrc;
      if (video.paused && !pending) {
        pending = true;
        video.play().catch(() => {}).finally(() => { pending = false; });
      }
    }

    function seek() {
      if (targetTime === undefined) return;
      video.currentTime = targetTime;
      targetTime = undefined;
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .24;
      updateVideo();
    }, { threshold:[0,.24] });
    scope.observe(observer, card);
    scope.on(reduce, 'change', () => { requested = false; updateVideo(); });
    scope.observe(new MutationObserver(() => { requested = false; updateVideo(); }), root,
      { attributes:true, attributeFilter:['data-reduce'] });
    scope.on(document, 'visibilitychange', updateVideo);
    scope.on(video, 'playing', () => card.setAttribute('data-highlight-started', ''));
    scope.on(video, 'loadedmetadata', seek);

    if (moments.length) {
      drawer.querySelector('[data-highlight-moods]').hidden = false;
      const mark = selected => {
        for (const moment of moments) moment.setAttribute('aria-pressed', String(moment === selected));
      };
      scope.on(video, 'timeupdate', () => {
        let selected = moments[0];
        for (const moment of moments) {
          if (Number(moment.dataset.highlightTime) <= video.currentTime) selected = moment;
        }
        mark(selected);
      });
      for (const moment of moments) {
        scope.on(moment, 'click', () => {
          targetTime = Number(moment.dataset.highlightTime);
          requested = true;
          if (video.readyState) seek();
          mark(moment);
          updateVideo();
        });
      }
    }
    scope.cleanup(() => video.pause());
  }
});
