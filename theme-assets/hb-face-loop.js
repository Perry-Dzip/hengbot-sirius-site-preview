// Run before the scene controller indexes the original buttons. Moving the
// nodes keeps each poster, expression source, label and upload handler intact.
const rail = document.querySelector('[data-anno-face-rail]');
if (rail) {
  const buttons = [...rail.querySelectorAll('[data-anno-face]')];
  const find = id => buttons.find(button => button.dataset.annoFace === id);
  const blink = find('face_generic_fastblink2_brief__v0000');
  if (blink) {
    // Highest frame-to-frame changes sit either side of the opening blink.
    const right = [
      find('face_excited_cheerflash2_brief__v0000'),
      find('face_excited_proudraisehead105_brief__v0000'),
      find('ui_dialog_ebubbleheartbeat_brief'),
    ].filter(Boolean);
    const left = [
      find('face_happy_proudpout4_brief__v0001'),
      find('face_excited_idle_idle__v0024'),
      find('face_generic_gasp6_brief__v0000'),
    ].filter(Boolean);
    rail.prepend(blink, ...right);
    rail.append(...left);
    rail.querySelectorAll('[data-anno-face]').forEach((button, index) => {
      button.dataset.faceIndex = index;
    });
  }
}

// One unbounded position drives the fan. Only the distance of each individual
// card is wrapped, so crossing either seam never reverses the spring.
export const hbFaceLoop = (rail, cards, current, select, createSpring, bindDragX) => {
  const count = cards.length;
  const distance = delta => delta - count * Math.round(delta / count);
  rail.classList.add('spring-card-rail');
  // Fade by distance rather than by elapsed time. A fast flick can reverse
  // anywhere without restarting an opacity transition on the outer cards.
  cards.forEach(card => { card.style.transitionProperty = 'border-color, background-color'; });
  const spring = createSpring(position => {
    cards.forEach((card, index) => {
      const offset = distance(index - position);
      const depth = Math.abs(offset);
      if (depth > 4 && card.dataset.outside === 'true') return;
      card.style.setProperty('--face-offset', offset);
      card.style.setProperty('--face-depth', depth);
      card.style.opacity = Math.min(1, Math.max(0, 4 - depth));
      card.dataset.outside = String(depth >= 4);
      card.style.zIndex = String(10 - Math.round(depth));
    });
  }, { stiffness: 320, epsilon: .002, velocityEpsilon: .025 });
  spring.set(current());

  let start, stride, velocity;
  function go(index) {
    const target = spring.value + distance(index - spring.value);
    spring.to(target, velocity);
  }

  bindDragX(rail, {
    start() {
      spring.stop();
      start = spring.value;
      // Read spacing from the responsive fan before perspective projection.
      const x = delta => {
        const index = (Math.round(start) + delta) % count;
        const button = cards[index < 0 ? index + count : index];
        return new DOMMatrixReadOnly(getComputedStyle(button).transform).m41;
      };
      stride = Math.abs(x(1) - x(0)) || cards[0].offsetWidth || 1;
      return start * stride;
    },
    move(dx) {
      spring.set(start - dx / stride);
      return spring.value * stride;
    },
    end(speed, cancelled) {
      velocity = speed / stride;
      const next = Math.round(spring.value + velocity * .14);
      if (cancelled || !distance(next - current())) go(current());
      else select(next);
      velocity = undefined;
    },
  });

  rail.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();
    select(step ? current() + step : event.key === 'Home' ? 0 : count - 1);
    const active = cards[current()];
    // Keep the rail focused when Home/End targets a card still off-screen.
    (active.dataset.outside === 'true' ? rail : active).focus({ preventScroll: true });
  });

  let lastStep = -Infinity, lastWheel = -Infinity, verticalStart;
  rail.addEventListener('wheel', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const now = performance.now();
    const vertical = Math.abs(event.deltaY) > Math.abs(event.deltaX) && !event.shiftKey;
    // A sustained vertical swipe must still be able to leave this chapter.
    if (!vertical || now - lastWheel > 160) verticalStart = now;
    lastWheel = now;
    if (vertical && now - verticalStart > 320) return;
    const delta = vertical ? event.deltaY : event.deltaX || event.deltaY;
    if (!delta) return;
    event.preventDefault();
    if ((!event.deltaMode && Math.abs(delta) < 4) || now - lastStep < 185) return;
    lastStep = now;
    select(current() + Math.sign(delta));
  }, { passive: false });

  return { go };
};
