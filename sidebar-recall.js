/* Likes are stored oldest first. Their original post dates are not like dates. */
(() => {
  const panel = document.getElementById('sidebar-recall');
  if (!panel) return;

  const preview = new URLSearchParams(location.search).get('preview') === 'sidebar-digest';
  function earliestLike(snapshot) {
    let ids;
    try { ids = JSON.parse(localStorage.getItem('signal-prototype-saved') || '[]'); }
    catch { return null; }
    if (!Array.isArray(ids)) return null;
    const byFeedId = new Map(snapshot.resources.filter(item => item.legacyId).map(item => [item.legacyId, item]));
    const ordered = ids.map(id => byFeedId.get(id)).filter(Boolean);
    // Keep the newest item for Board's Recently liked list.
    return ordered.length > 1 ? ordered[0] : null;
  }

  function render(event) {
    const liked = earliestLike(event?.detail || window.SignalSavedStore.getSnapshot());
    const sample = preview && !liked ? window.SIGNAL_DEMO.items.find(item => item.id === '06') : null;
    panel.hidden = !liked && !sample;
    if (panel.hidden) { panel.replaceChildren(); return; }
    const item = liked || sample;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'digest-recall';
    if (liked) button.dataset.savedResource = liked.id;
    else button.dataset.detail = sample.id;
    const meta = document.createElement('small');
    meta.className = 'digest-meta';
    meta.textContent = liked ? '最早点赞' : '旧藏回顾 · Demo';
    const title = document.createElement('span');
    title.className = 'digest-title';
    title.textContent = item.title;
    button.title = item.title;
    button.append(meta, title);
    panel.replaceChildren(button);
  }

  document.addEventListener('signal:saved-change', render);
  render();
})();
