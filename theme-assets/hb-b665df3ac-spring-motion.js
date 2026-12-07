const preference = matchMedia('(prefers-reduced-motion: reduce)');
export const reducedMotion = () => preference.matches || document.documentElement.dataset.reduce === 'true';
export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

// Exact solution of m*x'' + 2*sqrt(k*m)*x' + k*x = 0 (damping ratio = 1).
export function createSpring(render, { stiffness = 260, mass = 1, epsilon = .25, velocityEpsilon = 4 } = {}) {
  const frequency = Math.sqrt(stiffness / mass);
  let frame = 0, value = 0, speed = 0, goal = 0, started = 0, origin = 0, momentum = 0, onRest;

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    speed = 0;
    onRest = undefined;
  }

  function finish() {
    frame = 0;
    value = goal;
    speed = 0;
    const callback = onRest;
    onRest = undefined;
    render(value);
    callback?.();
  }

  function tick(now) {
    const t = Math.max(0, (now - started) / 1000);
    const decay = Math.exp(-frequency * t);
    const displacement = (origin + momentum * t) * decay;
    speed = momentum * decay - frequency * displacement;
    if (reducedMotion() || (Math.abs(displacement) <= epsilon && Math.abs(speed) <= velocityEpsilon)) {
      finish();
      return;
    }
    value = goal + displacement;
    render(value);
    frame = requestAnimationFrame(tick);
  }

  return {
    get value() { return value; },
    stop,
    set(next) { stop(); value = next; render(value); },
    to(target, velocity = speed, done) {
      stop();
      goal = target;
      onRest = done;
      origin = value - target;
      momentum = velocity + frequency * origin;
      started = performance.now();
      if (reducedMotion() || (!origin && !velocity)) finish();
      else frame = requestAnimationFrame(tick);
    },
  };
}

export function rubberBand(distance, length) {
  return Math.sign(distance) * length * (1 - 1 / (1 + .55 * Math.abs(distance) / length));
}

// Axis lock lets vertical finger gestures scroll the page. Measure the actual
// rendered position so a resisted drag hands the spring its resisted velocity.
export function bindDragX(element, { start, move, end }, { signal } = {}) {
  let drag, suppressClick = false;
  const listen = (type, listener, options = {}) =>
    element.addEventListener(type, listener, { ...options, signal });
  listen('pointerdown', event => {
    if (drag || !event.isPrimary || event.button !== 0 ||
        event.target.closest('input,select,textarea,[data-no-drag]')) return;
    suppressClick = false;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, active: false, samples: [] };
  });

  listen('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!drag.active) {
      if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) { drag = undefined; return; }
      if (Math.abs(dx) < 7) return;
      drag.active = true;
      element.setPointerCapture(event.pointerId);
      element.classList.add('is-dragging');
      drag.samples.push({ value: start(), time: event.timeStamp - 12 });
    }
    const value = move(dx);
    drag.samples.push({ value, time: event.timeStamp });
    drag.samples = drag.samples.filter(sample => event.timeStamp - sample.time <= 92);
    if (event.cancelable) event.preventDefault();
  });

  function release(event) {
    // Touch initially captures on the child. Ignore its capture loss when this drag takes over.
    if (event.type === 'lostpointercapture' && event.target !== element) return;
    if (drag?.id !== event.pointerId) return;
    const { id, active, samples } = drag;
    drag = undefined;
    if (!active) return;
    element.classList.remove('is-dragging');
    if (element.hasPointerCapture(id)) element.releasePointerCapture(id);
    const first = samples[0], last = samples.at(-1);
    const elapsed = last && first ? last.time - first.time : 0;
    const velocity = event.type === 'pointerup' && elapsed > 0 && event.timeStamp - last.time < 92
      ? clamp((last.value - first.value) * 1000 / elapsed, -3400, 3400) : 0;
    suppressClick = true;
    end(velocity, event.type !== 'pointerup');
  }

  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(type, release);
  listen('dragstart', event => event.preventDefault());
  listen('click', event => {
    if (!suppressClick || event.detail === 0) return;
    suppressClick = false;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, { capture: true });
}

export function bindSpringScroll(view, cards, { previous, next, wheel = true, align = 'center', signal } = {}) {
  if (!view || !cards.length) return;
  let stops = [], positions = [], max = 0, origin = 0, selected = 0, active = false;
  let wheelDistance = 0, lastWheel = -Infinity;
  view.classList.add('spring-scroll');

  function paint(value) {
    const bounded = clamp(value, 0, max);
    view.scrollLeft = bounded;
    view.style.setProperty('--spring-edge', `${bounded - value}px`);
  }

  const spring = createSpring(paint);
  const nearest = value => stops.reduce((best, stop, i) =>
    Math.abs(stop - value) < Math.abs(stops[best] - value) ? i : best, 0);

  function go(index, velocity) {
    selected = clamp(index, 0, stops.length - 1);
    if (previous) previous.disabled = selected === 0;
    if (next) next.disabled = selected === stops.length - 1;
    active = true;
    spring.to(stops[selected], velocity, () => { active = false; });
  }

  function measure() {
    max = Math.max(0, view.scrollWidth - view.clientWidth);
    const viewportLeft = view.getBoundingClientRect().left;
    const startInset = parseFloat(getComputedStyle(view).scrollPaddingLeft) || 0;
    positions = cards.map(card => {
      const bounds = card.getBoundingClientRect();
      const edge = parseFloat(view.style.getPropertyValue('--spring-edge')) || 0;
      const inset = align === 'start' ? startInset : (view.clientWidth - bounds.width) / 2;
      return clamp(bounds.left - viewportLeft + view.scrollLeft - edge - inset, 0, max);
    });
    stops = positions.filter((stop, i) => !i || stop - positions[i - 1] > 2);
    spring.set(stops[clamp(selected, 0, stops.length - 1)]);
    go(selected);
  }

  bindDragX(view, {
    start() {
      origin = active ? spring.value : view.scrollLeft;
      active = true;
      spring.set(origin);
      return origin;
    },
    move(dx) {
      const raw = origin - dx, bounded = clamp(raw, 0, max);
      spring.set(bounded + rubberBand(raw - bounded, Math.min(view.clientWidth, 260)));
      return spring.value;
    },
    end(velocity, cancelled) {
      const projected = spring.value + velocity * .19;
      go(nearest(cancelled ? origin : projected), velocity);
    },
  }, { signal });
  previous?.addEventListener('click', () => go(selected - 1), { signal });
  next?.addEventListener('click', () => go(selected + 1), { signal });

  if (wheel) view.addEventListener('wheel', event => {
    if (event.ctrlKey || event.metaKey || !max) return;
    const component = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    const delta = component * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? view.clientWidth : 1);
    if (!delta || (selected === 0 && delta < 0) || (selected === stops.length - 1 && delta > 0)) return;
    event.preventDefault();
    if (event.timeStamp - lastWheel > 155 || Math.sign(delta) !== Math.sign(wheelDistance)) wheelDistance = 0;
    lastWheel = event.timeStamp;
    wheelDistance += delta;
    if (!active && Math.abs(wheelDistance) >= 26) {
      go(selected + Math.sign(wheelDistance), clamp(wheelDistance * 4, -520, 520));
      wheelDistance = 0;
    }
  }, { passive: false, signal });

  view.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const targets = { ArrowLeft: selected - 1, ArrowRight: selected + 1, Home: 0, End: stops.length - 1 };
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    go(targets[event.key]);
  }, { signal });

  view.addEventListener('scroll', () => {
    if (active || view.classList.contains('is-dragging')) return;
    selected = nearest(view.scrollLeft);
    if (previous) previous.disabled = selected === 0;
    if (next) next.disabled = selected === stops.length - 1;
  }, { passive: true, signal });

  view.addEventListener('shopify:block:select', event => {
    const index = cards.findIndex(card => card.contains(event.target));
    if (index === -1) return;
    const stop = nearest(positions[index]);
    spring.set(stops[stop]);
    go(stop);
  }, { signal });

  const observer = new ResizeObserver(measure);
  observer.observe(view);
  signal?.addEventListener('abort', () => { spring.stop(); observer.disconnect(); }, { once: true });
  measure();
}

// Press feedback is visual only. Native click, focus and form behavior remain in charge.
export function installSpringPress() {
  const springs = new WeakMap();
  const pointers = new Map();
  const buttons = 'button:not(:disabled), a.btn, a.header-cta, a.v7-button';
  let keyboardButton;

  function press(button) {
    if (reducedMotion() || !button || button.matches('[data-drive-pad], [data-no-spring-press]')) return;
    let spring = springs.get(button);
    if (!spring) {
      spring = createSpring(value => {
        button.style.setProperty('--press-scale', 1 - value * .038);
      }, { stiffness: 680, epsilon: .002, velocityEpsilon: .035 });
      springs.set(button, spring);
    }
    button.classList.add('spring-pressing');
    spring.to(1);
  }

  function release(button) {
    springs.get(button)?.to(0, undefined, () => {
      button.classList.remove('spring-pressing');
      button.style.removeProperty('--press-scale');
    });
  }

  document.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    const button = event.target.closest(buttons);
    if (button) { pointers.set(event.pointerId, button); press(button); }
  }, { capture: true, passive: true });
  for (const type of ['pointerup', 'pointercancel']) document.addEventListener(type, event => {
    const button = pointers.get(event.pointerId);
    if (button) release(button);
    pointers.delete(event.pointerId);
  }, { capture: true, passive: true });
  document.addEventListener('keydown', event => {
    if (event.repeat || !['Enter', ' '].includes(event.key)) return;
    keyboardButton = event.target.closest(buttons);
    press(keyboardButton);
  }, true);
  document.addEventListener('keyup', event => {
    if (!keyboardButton || !['Enter', ' '].includes(event.key)) return;
    release(keyboardButton);
    keyboardButton = undefined;
  }, true);
  window.addEventListener('blur', () => {
    pointers.forEach(release);
    pointers.clear();
    if (keyboardButton) release(keyboardButton);
    keyboardButton = undefined;
  });
}
