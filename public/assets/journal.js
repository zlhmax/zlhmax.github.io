(() => {
  const nav = document.querySelector('.archive-nav');
  const links = [...nav.querySelectorAll('a')];
  const months = links.map(link => document.getElementById(link.hash.slice(1)));
  let current = links[0], tops, end, lastStop;

  function update() {
    // Track the last few short months even when their headings can't reach the top.
    const progress = scrollY > lastStop ? (scrollY - lastStop) / Math.max(1, end - lastStop) : 0;
    const line = Math.min(128, innerHeight / 4);
    const position = scrollY + line + progress * (innerHeight - line);
    let index = tops.findLastIndex(top => top <= position);

    // Prefer an explicit anchor when several links land at the same position.
    if (location.hash && scrollY >= end - 1) {
      const target = links.findIndex((link, i) => link.hash === location.hash && tops[i] >= end);
      if (target >= 0) index = target;
    }

    const next = links[Math.max(0, index)];
    if (next === current) return;
    current.removeAttribute('aria-current');
    current = next;
    current.setAttribute('aria-current', 'location');
    const panel = nav.parentElement;
    if (panel.scrollHeight > panel.clientHeight && !panel.matches(':hover, :focus-within')) {
      current.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  }

  function measure() {
    tops = months.map(month => month.getBoundingClientRect().top + scrollY);
    end = document.documentElement.scrollHeight - innerHeight;
    const margin = parseFloat(getComputedStyle(months[0]).scrollMarginTop);
    const last = tops.findLast(top => top <= end + margin) ?? 0;
    lastStop = Math.max(0, last - margin, end - innerHeight / 2);
    update();
  }
  measure();
  new ResizeObserver(measure).observe(document.querySelector('main'));
  window.addEventListener('resize', measure);
  window.addEventListener('pageshow', measure);
  window.addEventListener('hashchange', update);
  window.addEventListener('scroll', update, { passive: true });
})();
