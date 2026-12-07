/** Enhance only the homepage scene cards; navigation links remain ordinary links. */
export function initScenarioAccordion(section = document.querySelector('#scenarios')) {
  if (!section || section.dataset.accordionReady === 'true') return;
  const grid = section.querySelector('.audience-grid');
  const cards = grid ? [...grid.children].filter(card => card.classList.contains('audience-card')) : [];
  if (!cards.length) return;

  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  let hovered = null;
  let touched = null;
  let active = null;

  function setActive(card) {
    if (active === card) return;
    active = card;
    grid.classList.toggle('has-active', Boolean(card));
    cards.forEach(item => item.classList.toggle('is-active', item === card));
  }

  function focusedCard() {
    return cards.find(card => card.contains(document.activeElement) && card.matches(':focus-visible')) || null;
  }

  function restore() { setActive(hovered || focusedCard() || touched); }

  cards.forEach(card => {
    // Static scene previews are keyboard inspectable, without pretending to be links.
    if (!card.matches('a, button, [tabindex]')) card.tabIndex = 0;
    if (!card.hasAttribute('aria-label')) {
      const label = card.querySelector('h3')?.textContent?.trim();
      if (label) card.setAttribute('aria-label', label);
    }
    card.addEventListener('pointerenter', event => {
      if (!hover.matches || event.pointerType === 'touch') return;
      hovered = card;
      touched = null;
      setActive(card);
    });
    card.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'touch' && hover.matches) return;
      touched = card;
      setActive(card);
      // Never preventDefault: a scene with a destination opens on the first tap.
    }, { passive: true });
    card.addEventListener('focus', () => {
      if (card.matches(':focus-visible')) {
        touched = null;
        setActive(card);
      }
    });
  });

  grid.addEventListener('pointerleave', () => { hovered = null; restore(); });
  grid.addEventListener('focusout', () => queueMicrotask(restore));
  section.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    hovered = null;
    touched = null;
    setActive(null);
  });
  document.addEventListener('pointerdown', event => {
    if (section.contains(event.target)) return;
    hovered = null;
    touched = null;
    setActive(null);
  }, { passive: true });
  hover.addEventListener('change', () => {
    hovered = null;
    touched = null;
    setActive(focusedCard());
  });
  addEventListener('pagehide', () => { hovered = null; touched = null; setActive(null); });
  section.dataset.accordionReady = 'true';
  section.classList.add('scenario-accordion-ready');
}

initScenarioAccordion();
