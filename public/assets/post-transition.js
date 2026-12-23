(() => {
  const postPath = /^\/p\/[1-9]\d{0,15}\.html$/;
  const feedPath = /^(?:\/|\/page\/[1-9]\d*)$/;
  const pathOf = entry => entry?.url ? new URL(entry.url).pathname : '';
  const articleParts = [
    ['post-heading', '.note-meta'],
    ['post-body', '.note-body'],
  ];

  function animateArticle(transition, activation) {
    if (!transition) return;
    const from = pathOf(activation?.from);
    const to = pathOf(activation?.entry);
    const opening = feedPath.test(from) && postPath.test(to);
    const returning = postPath.test(from) && feedPath.test(to);
    if (!opening && !returning) return transition.skipTransition();

    const article = postPath.test(location.pathname)
      ? document.querySelector('.note-detail')
      : document.querySelector(`.note-meta a[href="${opening ? to : from}"]`)?.closest('.note');
    if (!article) return transition.skipTransition();

    const animated = [];
    for (const [name, selector] of articleParts) {
      const element = article.querySelector(selector);
      if (!element) continue;
      const { top, bottom } = element.getBoundingClientRect();
      if (bottom <= 0 || top >= innerHeight) continue;
      element.style.viewTransitionName = name;
      animated.push(element);
    }
    if (!animated.length) return transition.skipTransition();

    const reset = () => {
      for (const element of animated) element.style.removeProperty('view-transition-name');
    };
    transition.finished.then(reset, reset);
  }

  window.addEventListener('pageswap', event => animateArticle(event.viewTransition, event.activation));
  window.addEventListener('pagereveal', event => animateArticle(event.viewTransition, window.navigation?.activation));
})();
