const motion = matchMedia('(prefers-reduced-motion: reduce)');
const mounted = new Map();

function mountVideo(video) {
  const card = video.closest('.gesture-card');
  const lifecycle = new AbortController();
  const options = { signal: lifecycle.signal };
  let visible = false;

  const canPlay = () => visible
    && card.getAttribute('aria-pressed') === 'true'
    && !motion.matches
    && !document.hidden
    && document.documentElement.dataset.paused !== 'true';

  function sync() {
    if (canPlay()) {
      if (video.paused && !video.ended) video.play().catch(() => {});
    } else {
      video.pause();
      video.removeAttribute('data-playing');
    }
  }

  video.muted = true;
  video.addEventListener('playing', () => {
    if (canPlay()) video.setAttribute('data-playing', '');
  }, options);
  video.addEventListener('ended', () => video.removeAttribute('data-playing'), options);
  card.addEventListener('click', () => {
    video.currentTime = 0;
    if (canPlay()) video.play().catch(() => {});
  }, options);
  const settings = new MutationObserver(sync);
  settings.observe(card, { attributes: true, attributeFilter: ['aria-pressed'] });
  settings.observe(document.documentElement, { attributes: true, attributeFilter: ['data-paused'] });
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(card);
  document.addEventListener('visibilitychange', sync, options);
  motion.addEventListener('change', sync, options);

  return () => {
    lifecycle.abort();
    observer.disconnect();
    settings.disconnect();
    video.pause();
  };
}

function syncGestureVideos() {
  for (const [video, dispose] of mounted) {
    if (!video.isConnected) {
      dispose();
      mounted.delete(video);
    }
  }
  for (const video of document.querySelectorAll('.hb-sirius-gesture-video')) {
    if (!mounted.has(video)) mounted.set(video, mountVideo(video));
  }
}

syncGestureVideos();
window.addEventListener('sirius:editor-content', syncGestureVideos);
