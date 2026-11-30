/* Resolve the workspace appearance before the first paint. */
(() => {
  const key = 'signal-board-appearance';
  const query = new URLSearchParams(location.search);
  const system = matchMedia('(prefers-color-scheme: dark)');
  const valid = value => ['system', 'light', 'dark'].includes(value);
  let preference = query.get('theme');
  if (!valid(preference)) {
    try { preference = localStorage.getItem(key); } catch { preference = null; }
  }
  if (!valid(preference)) preference = 'system';
  function render() {
    const theme = preference === 'system' ? (system.matches ? 'dark' : 'light') : preference;
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.material = theme === 'dark' || query.get('material') === 'solid' ? 'solid' : 'glass';
    for (const button of document.querySelectorAll('[data-theme-choice]')) {
      button.setAttribute('aria-pressed', String(button.dataset.themeChoice === preference));
    }
  }
  render();
  system.addEventListener('change', render);
  document.addEventListener('DOMContentLoaded', render);
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-theme-choice]');
    if (!button) return;
    preference = button.dataset.themeChoice;
    try { localStorage.setItem(key, preference); } catch { /* The current tab can still switch. */ }
    const current = new URL(location.href);
    if (current.searchParams.has('theme')) {
      current.searchParams.set('theme', preference);
      history.replaceState(history.state, '', current);
    }
    render();
  });
})();
