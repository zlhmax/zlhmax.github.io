(() => {
  const header = document.querySelector('.reading-index');
  const mark = header?.querySelector('svg.brand-wordmark');
  if (!mark) return;

  const wide = matchMedia('(min-width: 961px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = n => Math.min(1, Math.max(0, n));
  let height, pinned = false, last = -1;

  // Each half of the motion overshoots its destination, then settles.
  const spring = 'linear(0, .17 2%, .82 8%, 1 10%, 1.14 12%, 1.22 14%, 1.27 17%, 1.25 20%, 1 30%, .93 37%, 1 50%, 1.017 57%, 1 70%, .996 78%, 1)';
  for (const letter of mark.querySelectorAll('rect + use')) {
    letter.parentElement.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse' || reduced.matches || letter.getAnimations().length) return;
      // The pinned home link is rotated 90 degrees.
      const drop = pinned ? 'translateX(5%)' : 'translateY(5%)';
      const tilt = Math.random() * 15 - 7;
      letter.animate([
        { transform: 'none', easing: spring },
        { transform: `${drop} rotate(${tilt}deg)`, easing: spring },
        { transform: 'none' }
      ], 1000);
    });
  }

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
