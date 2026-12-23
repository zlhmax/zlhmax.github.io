(() => {
  const header = document.querySelector('.reading-index');
  if (!header?.querySelector('.brand-wordmark')) return;

  const wide = matchMedia('(min-width: 961px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = n => Math.min(1, Math.max(0, n));
  let height, pinned = false, last = -1;

  function update() {
    const offset = Math.min(2, Math.max(0, scrollY / height));
    if (offset === last) return;
    last = offset;

    // Switch orientation offscreen. The two thresholds keep small reversals
    // from repeatedly sliding the mark in and out.
    const pin = wide.matches && offset >= (pinned ? 1 : 1.9);
    if (pin !== pinned) {
      pinned = pin;
      header.classList.toggle('is-pinned', pin);
    }
    if (pin) {
      header.style.removeProperty('scale');
      header.style.setProperty('--retract', clamp((1.6 - offset) / .6));
    } else {
      const t = clamp(offset / .68);
      const shrink = (wide.matches ? .54 : .36) * t * t * (3 - 2 * t);
      header.style.scale = reduced.matches || !t ? '' : String(1 - shrink);
    }
  }

  function measure() {
    height = header.offsetHeight;
    last = -1;
    update();
  }
  measure();
  new ResizeObserver(measure).observe(header);
  wide.addEventListener('change', measure);
  reduced.addEventListener('change', measure);
  window.addEventListener('pageshow', measure);
  window.addEventListener('scroll', update, { passive: true });
})();
