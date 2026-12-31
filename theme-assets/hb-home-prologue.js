import { homeLanguage, mountHomeSection } from './hb-home-editor.js';

mountHomeSection('[data-home-prologue]', (intro, scope) => {
  const stage = intro.querySelector('.hb-prologue-stage');
  const steps = intro.querySelector('.hb-prologue-steps');
  const buttons = [...steps.querySelectorAll('button')];
  const players = [...stage.querySelectorAll('video')];
  const [opening, approach, idle, retreat] = players;
  const frames = [...stage.querySelectorAll('.hb-prologue-frame')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const portrait = matchMedia('(max-width:700px) and (orientation:portrait), (max-aspect-ratio:19/20)');
  const root = document.documentElement;
  const isReduced = () => motion.matches || root.dataset.reduce === 'true';

  let selected = -1;
  let activeVideo;
  let activeLayer;
  let playbackTicket = 0;
  let scrollFrame = 0;
  let fadeCleanup;
  let openingSeen = false;
  let requestedScene;

  function language(lang) {
    for (const element of intro.querySelectorAll('[data-prologue-en]')) {
      const chinese = lang === 'zh' && Boolean(element.dataset.prologueZh);
      element.textContent = chinese ? element.dataset.prologueZh : element.dataset.prologueEn;
      element.lang = chinese ? 'zh-CN' : 'en';
    }
    for (const button of buttons) {
      button.setAttribute('aria-label', lang === 'zh' ? button.dataset.ariaZh : button.dataset.ariaEn);
    }
  }

  let assetKey;
  let changeTicket = 0;
  function studioKey() {
    const day = root.dataset.theme === 'companion';
    return day ? (portrait.matches ? 'lightPortrait' : 'lightWide') :
      (portrait.matches ? 'portrait' : 'wide');
  }

  // Do not preload a second film set for a different appearance. Keep the last
  // good image on screen while the replacement poster is being decoded.
  function setPosters(key) {
    assetKey = key;
    intro.dataset.studio = key.startsWith('light') ? 'light' : 'dark';
    for (const frame of frames) {
      const image = frame.querySelector('img');
      image.src = image.dataset[key];
    }
  }

  async function switchStudio() {
    const ticket = ++changeTicket;
    const next = studioKey();
    if (next === assetKey) return;
    const poster = new Image();
    poster.src = frames[Math.max(0, selected)].querySelector('img').dataset[next];
    try { await poster.decode(); } catch { /* Media can still play. */ }
    if (scope.signal.aborted || ticket !== changeTicket) return;

    const current = Math.max(0, selected);
    const time = activeVideo === idle ? idle.currentTime : 0;
    showPoster(current);
    setPosters(next);
    for (const video of players) {
      if (!video.hasAttribute('src')) continue;
      video.removeAttribute('src');
      video.preload = 'none';
      video.load();
    }
    if (isReduced() || selected < 0) return;
    if (current === 1) void play(idle, 1, {startAt: time});
  }

  function prepare(video) {
    const source = video.dataset[assetKey];
    if (video.getAttribute('src') === source) return;
    video.preload = 'auto';
    video.src = source;
  }

  function showLayer(layer, index, crossfade = false) {
    clearTimeout(fadeCleanup);
    const previous = activeLayer;
    for (const element of [...frames, ...players]) {
      element.classList.toggle('is-current', element === layer);
      element.classList.toggle('is-outgoing', crossfade && element === previous && element !== layer);
      element.classList.toggle('is-entering', crossfade && previous !== layer && element === layer);
    }
    if (crossfade && previous && previous !== layer) {
      fadeCleanup = setTimeout(() => {
        previous.classList.remove('is-outgoing');
        layer.classList.remove('is-entering');
      }, 170);
    }
    activeLayer = layer;
    activeVideo = players.includes(layer) ? layer : undefined;
    for (const video of players) if (video !== activeVideo) video.pause();
    if (activeVideo) intro.dataset.playingClip = activeVideo.dataset.prologueClip;
    else delete intro.dataset.playingClip;
    intro.dataset.visibleScene = String(index + 1);
    intro.classList.remove('is-first-loading');
  }

  function showPoster(index, crossfade = false) {
    playbackTicket++;
    showLayer(frames[index], index, crossfade);
  }

  // The play promise can resolve before the compositor receives a frame.
  // Keep the outgoing layer visible until the incoming video has painted.
  function firstPaint(video) {
    return new Promise(resolve => {
      if (!video.requestVideoFrameCallback) {
        requestAnimationFrame(() => requestAnimationFrame(resolve));
        return;
      }
      let callbackId;
      const timeout = setTimeout(() => {
        video.cancelVideoFrameCallback(callbackId);
        resolve();
      }, 100);
      callbackId = video.requestVideoFrameCallback(() => {
        clearTimeout(timeout);
        resolve();
      });
    });
  }

  function cancelPending() {
    playbackTicket++;
    for (const video of players) {
      if (video !== activeVideo) video.pause();
    }
  }

  // The two camera moves contain the same source frames in opposite order.
  // Reverse from the current camera pose even if the last move is still playing.
  function mirroredTime(video) {
    if (!Number.isFinite(video.duration)) return 0;
    return Math.max(0, video.duration - 1 / 60 - video.currentTime);
  }

  async function play(video, index, { crossfade = false, startAt = 0 } = {}) {
    const ticket = ++playbackTicket;
    prepare(video);
    if (video.currentTime !== startAt || video.ended) video.currentTime = startAt;
    try {
      await video.play();
      if (ticket !== playbackTicket) return;
      await firstPaint(video);
      if (ticket !== playbackTicket) return;
      if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
        showPoster(index, true);
        return;
      }
      showLayer(video, index, crossfade);
      if (document.hidden) video.pause();
    } catch {
      if (ticket === playbackTicket) showPoster(index, true);
    }
  }

  function showScene(index) {
    if (selected === index) return;
    const previous = selected;
    selected = index;
    intro.dataset.prologueScene = String(index + 1);
    for (const [step, button] of buttons.entries()) {
      if (step === index) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    }

    if (index === 0) {
      if (!openingSeen) {
        openingSeen = true;
        intro.classList.add('is-first-loading');
        void play(opening, index);
      } else if (previous === 1 && activeVideo === approach) {
        void play(retreat, 0, { startAt: mirroredTime(approach) });
      } else if (previous === 1 && activeVideo === idle) {
        // Fade between the breath cycle and the start of the reverse
        // shot, whose camera position is identical.
        void play(retreat, 0, { crossfade: true });
      } else if (previous === 1 && activeVideo) {
        cancelPending();
      } else {
        showPoster(index);
      }
    } else {
      intro.classList.remove('is-first-loading');
      if (previous === 0) {
        if (!activeLayer) showPoster(0);
        if (activeVideo === approach || activeVideo === idle) {
          cancelPending();
          if (activeVideo === approach && approach.ended) void play(idle, index);
        } else {
          const startAt = activeVideo === retreat ? mirroredTime(retreat) : 0;
          const crossfade = activeVideo === opening && !opening.ended;
          void play(approach, index, { crossfade, startAt });
        }
      } else {
        void play(idle, index);
      }
    }
  }

  function geometry() {
    const box = intro.getBoundingClientRect();
    const travel = Math.max(1, intro.offsetHeight - stage.clientHeight);
    // Settle a few pixels earlier on the way back so trackpad jitter
    // around the chapter boundary doesn't repeatedly restart the shot.
    return { box, travel, scrollRatio: -box.top / travel };
  }

  function update() {
    scrollFrame = 0;
    const { box, scrollRatio } = geometry();
    if (isReduced()) return;
    if (box.bottom <= 0 || box.top >= innerHeight) {
      if (selected !== -1) {
        showPoster(selected);
        selected = -1;
        delete intro.dataset.prologueScene;
      }
      return;
    }

    if (requestedScene !== undefined) {
      const reached = requestedScene === 0 ? scrollRatio < .035 : scrollRatio >= .08;
      if (!reached) return;
      requestedScene = undefined;
    }
    showScene(scrollRatio >= (selected === 1 ? .035 : .08) ? 1 : 0);
  }

  function schedule() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(update);
  }

  for (const [index, button] of buttons.entries()) {
    scope.on(button, 'click', () => {
      if (index === selected) return;
      const { box, travel } = geometry();
      requestedScene = index;
      showScene(index);
      window.scrollTo({ top: scrollY + box.top + (index ? travel * .14 : 0), behavior: 'instant' });
      schedule();
    });
  }

  // The first shot needs only the opening clip. Queue the next shot on
  // intent, then its loop as soon as the transition starts playing.
  function cueNext() {
    if (isReduced() || selected !== 0 || document.hidden || navigator.connection?.saveData) return;
    prepare(approach);
  }
  scope.on(steps, 'pointerenter', cueNext);
  scope.on(steps, 'focusin', cueNext);
  scope.on(stage, 'touchstart', cueNext, {passive:true});
  scope.on(stage, 'wheel', event => {if (event.deltaY > 0) cueNext()}, {passive:true});
  scope.on(approach, 'playing', () => {if (selected===1 && !isReduced()) prepare(idle)});
  scope.on(idle, 'playing', () => {
    if (selected===1 && !isReduced() && !navigator.connection?.saveData) prepare(retreat);
  });
  scope.on(approach, 'ended', () => {
    if (selected === 1 && activeVideo === approach) void play(idle, 1);
  });

  function applyMode() {
    const reduced = isReduced();
    intro.classList.toggle('is-enhanced', !reduced);
    steps.hidden = reduced;
    if (reduced) {
      showPoster(0);
      selected = -1;
      requestedScene = undefined;
      openingSeen = false;
      delete intro.dataset.prologueScene;
      for (const video of players) {
        if (!video.hasAttribute('src')) continue;
        video.removeAttribute('src');
        video.preload = 'none';
        video.load();
      }
    }
    schedule();
  }

  setPosters(studioKey());
  language(homeLanguage());
  scope.on(document, 'sirius-site-language', event => language(event.detail.language));
  scope.on(window, 'scroll', schedule, { passive: true });
  scope.on(window, 'resize', schedule, { passive: true });
  scope.on(motion, 'change', applyMode);
  scope.on(portrait, 'change', switchStudio);
  scope.observe(new MutationObserver(switchStudio),root,{attributes:true,attributeFilter:['data-theme']});
  scope.on(document, 'visibilitychange', () => {
    if (!activeVideo || activeVideo.ended) return;
    if (document.hidden) activeVideo.pause();
    else void activeVideo.play().catch(() => {});
  });
  scope.observe(new MutationObserver(applyMode), root, { attributes: true, attributeFilter: ['data-reduce'] });
  scope.cleanup(() => {
    cancelAnimationFrame(scrollFrame);
    clearTimeout(fadeCleanup);
    playbackTicket++;
    for (const video of players) video.pause();
  });
  idle.loop = true;
  applyMode();
});
