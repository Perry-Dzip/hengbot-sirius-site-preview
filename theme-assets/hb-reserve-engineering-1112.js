class SiriusEngineeringRail extends HTMLElement {
  connectedCallback() {
    this.track = this.querySelector('.v7-engineering-track');
    this.controls = this.querySelector('.v7-engineering-controls');
    this.previous = this.controls.querySelector('[data-engineering-step="-1"]');
    this.next = this.controls.querySelector('[data-engineering-step="1"]');
    this.events = new AbortController();
    const { signal } = this.events;

    this.track.addEventListener('scroll', () => this.updateControls(), { passive: true, signal });
    this.controls.addEventListener('click', event => {
      const button = event.target.closest('[data-engineering-step]');
      if (!button) return;
      const firstCard = this.track.firstElementChild;
      const secondCard = firstCard.nextElementSibling;
      const step = secondCard.offsetLeft - firstCard.offsetLeft;
      const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.track.scrollBy({
        left: step * Number(button.dataset.engineeringStep),
        behavior: reduceMotion ? 'instant' : 'smooth',
      });
    }, { signal });

    this.resize = new ResizeObserver(() => this.updateControls());
    this.resize.observe(this.track);
    this.updateControls();
  }

  disconnectedCallback() {
    this.events.abort();
    this.resize.disconnect();
  }

  updateControls() {
    const maxScroll = this.track.scrollWidth - this.track.clientWidth;
    this.controls.hidden = maxScroll <= 2;
    this.previous.disabled = this.track.scrollLeft <= 2;
    this.next.disabled = this.track.scrollLeft >= maxScroll - 2;
  }
}

if (!customElements.get('hb-engineering-rail')) {
  customElements.define('hb-engineering-rail', SiriusEngineeringRail);
}
