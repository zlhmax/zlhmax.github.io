(() => {
  const storageKey = 'lhzhang-theme';
  const root = document.documentElement;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const defaultNight = root.dataset.theme === 'night';
  let night = defaultNight;

  function readPreference() {
    try {
      const saved = localStorage.getItem(storageKey);
      night = saved === 'day' ? false : saved === 'night' ? true : defaultNight;
    } catch { /* The toggle also works for the current page without storage. */ }
  }

  function applyTheme(button) {
    root.dataset.theme = night ? 'night' : 'day';
    if (themeColor) themeColor.content = night ? '#191c1d' : '#ffffff';
    if (button) {
      button.setAttribute('aria-pressed', String(night));
      button.title = night ? '切换到白天模式' : '切换到夜晚模式';
    }
  }

  readPreference();
  applyTheme();
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('[data-theme-toggle]');
    function syncTheme() {
      readPreference();
      applyTheme(button);
    }

    window.addEventListener('pageshow', (event) => {
      if (event.persisted) syncTheme();
    });
    window.addEventListener('storage', (event) => {
      if (event.key === storageKey || event.key === null) syncTheme();
    });
    syncTheme();
    if (!button) return;
    button.addEventListener('click', () => {
      night = !night;
      applyTheme(button);
      try {
        localStorage.setItem(storageKey, root.dataset.theme);
      } catch { /* Keep the selected theme for the current page. */ }
    });
  });
})();
