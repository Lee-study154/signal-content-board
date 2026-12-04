let items = Array.isArray(window.SIGNAL_DEMO?.items) ? window.SIGNAL_DEMO.items : [];
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
function formatItemCount(count) {
  return `${count} ${count === 1 ? 'ITEM' : 'ITEMS'}`;
}
function timelineSourceLabel(item) {
  const name = platformName(item.platform);
  const source = displaySource(item);
  if (!source) return name;
  if (source === name || source.startsWith(`${name} · `)) return source;
  return `${name} · ${source}`;
}
function normalizeSignalSnapshot(data) {
  if (!data || !Array.isArray(data.items)) return null;
  return {
    ...data,
    items: data.items.map(item => ({
      ...item,
      tags: Array.isArray(item.tags) ? item.tags : [],
      mentions: Array.isArray(item.mentions) ? item.mentions.filter(m => m && typeof m.label === 'string' && m.label.trim()) : []
    }))
  };
}
function renderMentions(item, compact = true) {
  const list = Array.isArray(item?.mentions) ? item.mentions.filter(m => m && typeof m.label === 'string' && m.label.trim()) : [];
  if (!list.length) return '';
  const shown = compact ? list.slice(0, 3) : list;
  const pills = shown.map(m => {
    const type = typeof m.type === 'string' && m.type.trim() ? `<span class="mention-type">${escapeHtml(m.type.trim())}</span>` : '';
    const label = `<span class="mention-label">${escapeHtml(m.label.trim())}</span>`;
    if (typeof m.url === 'string' && /^https?:\/\//i.test(m.url.trim())) {
      return `<a class="mention-pill" href="${escapeHtml(m.url.trim())}" target="_blank" rel="noopener noreferrer" title="${escapeHtml((m.type ? m.type + ' · ' : '') + m.label)}">${type}${label}<span class="mention-arrow" aria-hidden="true">↗</span></a>`;
    }
    return `<span class="mention-pill">${type}${label}</span>`;
  }).join('');
  if (compact) {
    return `<div class="feed-mentions" aria-label="文中提及资源">${pills}</div>`;
  }
  return `<div class="detail-mentions"><span class="detail-mentions-title">提及博主 · Skill · 网站</span><div class="detail-mentions-list">${pills}</div></div>`;
}
window.SignalBoardHelpers = { formatItemCount, timelineSourceLabel, normalizeSignalSnapshot, renderMentions };
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function store(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}
let saved = load('signal-prototype-saved', []);
let ideas = load('signal-prototype-ideas', []);
let platform = 'All';
let feedView = 'cards';
let page = 'board';
const pageInfo = {
  board:['Board','Overview',''],
  saved:['Saved','Saved',''],
  trends:['Trends','Weekly trends',''],
  calendar:['Calendar','Calendar','']
};
function favoriteButton(item) {
  const selected = saved.includes(item.id);
  return `<button type="button" class="save favorite-button ${selected ? 'on' : ''}" data-save="${escapeHtml(item.id)}" aria-pressed="${selected}" aria-label="Save item" title="${selected ? 'Remove from Saved' : 'Save to Saved'}">${favoriteIcon}</button>`;
}
function refreshFavoriteButtons() {
  $$('[data-save]').forEach(button => {
    const selected = saved.includes(button.dataset.save);
    button.classList.toggle('on', selected);
    button.setAttribute('aria-pressed', String(selected));
    button.title = selected ? 'Remove from Saved' : 'Save to Saved';
    const label = button.querySelector('.detail-save-label');
    if (label) label.textContent = selected ? '已收藏' : '收藏';
  });
  $$('[data-open-saved-item]').forEach(button => {
    button.hidden = !saved.includes(button.dataset.openSavedItem);
  });
}
const feedKeyphrases = new Map([
  ['post-b017cea49eaa', '字体回退'],
  ['post-8ad9cc678d9e', '加透明度'],
  ['post-9d4e61ebfea3', '网站自动化'],
  ['post-5008701dda78', '精简桌面引导'],
  ['post-7583efe9dd77', '弹珠机零件'],
  ['post-30017be74ba2', '气泡合并'],
  ['post-97174fffe966', 'REVIEW.md'],
  ['post-9967393098b1', '间距、颜色和字型'],
  ['post-3488bdae6b59', '联动多个轮播'],
  ['post-877b70f50a3a', '温度取整'],
  ['post-1e37f1b50f5c', '书签排序'],
  ['post-f38649fb4864', '前端组件库'],
  ['post-65faa2905e60', '丝滑滚动'],
  ['post-4e7bdd2a48c1', '撤销刷新'],
  ['post-7eab3251dbb3', 'RSS 订阅'],
  ['post-418af8d5c425', 'light-dark()'],
  ['post-d725ef22fb82', '双模式工作台'],
  ['post-c883eec166fe', 'Tokyo Design Forum'],
  ['post-x-2127520602160611524', '编排多智能体'],
  ['post-x-2127102020486418733', '节点系统'],
  ['post-x-2120230871181721905', '塔罗牌叙事'],
  ['post-x-2120085300185833878', '流体水墨画'],
  ['post-x-2113336314636689907', 'Stripe Press'],
  ['post-x-2110911649171505374', '言雨'],
  ['post-x-2110649301257060368', '10 个审美提升网站'],
  ['post-x-2107536262894915762', '手绘逐帧'],
  ['post-x-2092215202397773980', '国家选择器']
]);
function feedTitle(item) {
  const title = String(item.title ?? '');
  const phrase = feedKeyphrases.get(item.id) || (typeof item.keyphrase === 'string' ? item.keyphrase : '');
  const start = phrase ? title.indexOf(phrase) : -1;
  if (start < 0) return escapeHtml(title);
  const before = escapeHtml(title.slice(0, start));
  const after = escapeHtml(title.slice(start + phrase.length));
  return `${before}<span class="feed-keyphrase">${escapeHtml(phrase)}</span>${after}`;
}
function card(item) {
  const tags = Array.isArray(item.tags) ? item.tags : [];
  const intent = typeof item.intent === 'string' && item.intent.trim()
    ? `<span class="tag tag-intent">${escapeHtml(item.intent.trim())}</span>`
    : '';
  return `<article class="feed-card">
    <div class="feed-meta"><span class="platform-icon">${platformIcon(item.platform)}</span><span>${escapeHtml(displaySource(item))} · ${escapeHtml(item.type)}</span>${favoriteButton(item)}</div>
    ${sourcePreview(item.url, true, item)}
    <h3><button data-detail="${escapeHtml(item.id)}">${feedTitle(item)}</button></h3>
    <div class="summary-hover"><b>SUMMARY</b><p>${escapeHtml(item.summary_zh)}</p><span>点击标题查看详情 ↗</span></div>
    ${renderMentions(item, true)}
    <div class="feed-bottom">${intent}${tags.map(tag => `<span class="tag">${escapeHtml(tag)}</span>`).join('')}<span class="feed-date">${escapeHtml(String(item.date ?? '').slice(5))}</span></div>
  </article>`;
}
function filtered(source) {
  return source.filter(item => page !== 'board' || platform === 'All' || platformName(item.platform) === platformName(platform));
}
function timelineEntry(item) {
  const id = escapeHtml(item.id);
  return `<li class="timeline-entry"><span class="platform-icon">${platformIcon(item.platform)}</span><div>
    ${sourcePreview(item.url, true, item)}<small>${escapeHtml(timelineSourceLabel(item))}</small>
    <h4><button data-detail="${id}">${escapeHtml(item.title)}</button></h4><p>${escapeHtml(item.summary_zh)}</p>
    </div>${favoriteButton(item)}</li>`;
}
function renderTimeline(visible) {
  const days = new Map();
  for (const item of visible) {
    const day = String(item.date ?? '').slice(0, 10);
    if (!days.has(day)) days.set(day, []);
    days.get(day).push(item);
  }
  return [...days.keys()].sort().reverse().map(day => `<section class="timeline-day"><h3><time datetime="${escapeHtml(day)}">${escapeHtml(day)}</time></h3><ul>${days.get(day).map(timelineEntry).join('')}</ul></section>`).join('');
}
function renderFeed(visible) {
  if (!visible.length) return '<div class="empty">没有找到相关内容。试试其他关键词。</div>';
  if (feedView === 'timeline') return renderTimeline(visible);
  return renderCardStacks(visible);
}
function render() {
  const visible = filtered(items);
  $('#feed').innerHTML = renderFeed(visible);
  $('#result-count').textContent = formatItemCount(visible.length);
  window.SignalSaved.render();
  renderCalendar();
  if (page === 'trends') window.SignalTrends.render();
}
function go(next) {
  if (!pageInfo[next]) return;
  const samePage = page === next;
  page = next;
  document.dispatchEvent(new CustomEvent('signal:page-changed', {detail:page}));
  $$('.page').forEach(element => { element.hidden = element.id !== `${page}-page`; });
  document.querySelectorAll('.nav').forEach(element => {
    const active = element.dataset.page === page;
    element.classList.toggle('active', active);
    if (active) element.setAttribute('aria-current', 'page');
    else element.removeAttribute('aria-current');
  });
  const [crumb] = pageInfo[page];
  document.title = `${crumb} · Signal`;
  window.scrollTo({top:0,behavior:samePage ? 'auto' : 'instant'});
  render();
}
document.addEventListener('signal:navigate', event => go(event.detail?.page));
window.addEventListener('storage', event => {
  if (event.key === 'signal-prototype-saved' || event.key === null) {
    saved = load('signal-prototype-saved', []);
    window.SignalSaved.notifyLegacyChange();
    refreshFavoriteButtons();
    if (page === 'trends') window.SignalTrends.render();
  }
});
function openModal(html, brief = false) {
  const dialog = $('#modal');
  const close = dialog.querySelector('.modal-close');
  dialog.prepend(close);
  dialog.classList.toggle('brief-dialog', brief);
  $('#modal-body').innerHTML = `<div class="modal-content">${html}</div>`;
  if (brief) {
    dialog.setAttribute('aria-labelledby', 'digest-title');
  } else {
    dialog.removeAttribute('aria-labelledby');
  }
  dialog.showModal();
  $('#modal').scrollTop = 0;
}
document.addEventListener('click', event => {
  const nav = event.target.closest('[data-page], [data-go]');
  if (nav) { event.preventDefault(); go(nav.dataset.page || nav.dataset.go); }
  const view = event.target.closest('[data-feed-view]');
  if (view) {
    const scrollPosition = {left:window.scrollX, top:window.scrollY, behavior:'instant'};
    feedView = view.dataset.feedView;
    $$('[data-feed-view]').forEach(button => button.setAttribute('aria-pressed', String(button === view)));
    const visible = filtered(items);
    $('#feed').innerHTML = renderFeed(visible);
    $('#result-count').textContent = formatItemCount(visible.length);
    view.focus({preventScroll:true});
    window.scrollTo(scrollPosition);
  }
  const filter = event.target.closest('[data-platform]');
  if (filter) {
    platform = filter.dataset.platform;
    $('#search').value = '';
    $('#search').dispatchEvent(new Event('input'));
    $$('#filters button').forEach(element => element.classList.toggle('selected', element === filter));
    render();
  }
  const save = event.target.closest('[data-save]');
  if (save) {
    const id = save.dataset.save;
    const view = save.closest('dialog, .page');
    const previous = load('signal-prototype-saved', saved);
    const selected = !previous.includes(id);
    saved = selected ? [...previous, id] : previous.filter(value => value !== id);
    store('signal-prototype-saved', saved);
    refreshFavoriteButtons();
    window.SignalSaved.notifyLegacyChange();
    if (page === 'trends') window.SignalTrends.render();
    if (selected) {
      const current = save.isConnected ? save : view?.querySelector('[data-save="' + CSS.escape(id) + '"]');
      popFavorite(current);
    }
  }
  const openSavedItem = event.target.closest('[data-open-saved-item]');
  if (openSavedItem) {
    const id = openSavedItem.dataset.openSavedItem;
    const snapshot = window.SignalSavedStore?.getSnapshot();
    const resource = snapshot?.resources?.find(entry => entry.legacyId === id || entry.id === `legacy:${id}`);
    if (resource && window.SignalSaved?.openResource) {
      const dialog = $('#modal');
      if (dialog?.open) dialog.close();
      window.SignalSaved.openResource(resource.id, openSavedItem);
    }
  }
  const detail = event.target.closest('[data-detail]') || (event.target.closest('.source-zoom-thumb') && event.target.closest('.feed-card, .timeline-entry, .weekly-resource, .day-update-row')?.querySelector('[data-detail]'));
  if (detail) {
    const item = items.find(value => value.id === detail.dataset.detail);
    if (item) {
      const isSaved = saved.includes(item.id);
      const tags = Array.isArray(item.tags) ? item.tags : [];
      const metaParts = [platformName(item.platform) + ' / ' + item.type, item.date];
      if (typeof item.duration === 'string' && item.duration.trim()) metaParts.push(item.duration.trim());
      const tagPills = [item.intent, ...tags].filter(value => typeof value === 'string' && value.trim()).map((value, idx) => `<span class="tag${idx === 0 && item.intent ? ' tag-intent' : ''}">${escapeHtml(value.trim())}</span>`).join('');
      openModal(`<span class="eyebrow">${escapeHtml(metaParts.join(' · '))}</span><h2 id="post-detail-title">${escapeHtml(item.title)}</h2>${sourcePreview(item.url, false, item)}<p>${escapeHtml(item.summary_zh)}</p>${renderMentions(item, false)}${tagPills ? `<div class="detail-tags">${tagPills}</div>` : ''}<div class="detail-actions"><a class="detail-primary-link" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">Open source ↗</a><button type="button" class="detail-action-btn detail-save-btn favorite-button ${isSaved ? 'on' : ''}" data-save="${escapeHtml(item.id)}" aria-pressed="${isSaved}" title="${isSaved ? 'Remove from Saved' : 'Save to Saved'}">${favoriteIcon}<span class="detail-save-label">${isSaved ? '已收藏' : '收藏'}</span></button><button type="button" class="detail-action-btn detail-saved-jump" data-open-saved-item="${escapeHtml(item.id)}" ${isSaved ? '' : 'hidden'}>写笔记 / 改状态 ↗</button></div>`);
      const dialog = $('#modal');
      dialog.setAttribute('aria-labelledby', 'post-detail-title');
      postExpansion.open(dialog, event.target.closest('button') || detail);
    }
  }
  if (event.target.closest('#open-brief, [data-open-brief]')) openModal(briefContent(), true);
});
$('.feed-switch').addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const buttons = $$('[data-feed-view]');
  const current = buttons.indexOf(event.target);
  const next = {Home:0, End:buttons.length-1, ArrowLeft:(current+buttons.length-1)%buttons.length, ArrowRight:(current+1)%buttons.length}[event.key];
  if (current < 0 || next === undefined) return;
  event.preventDefault();
  buttons[next].click();
});
$('.modal-close').addEventListener('click', () => {
  if (!postExpansion.close($('#modal'))) $('#modal').close();
});
$('#modal').addEventListener('cancel', event => {
  if (postExpansion.close(event.currentTarget)) event.preventDefault();
});
document.addEventListener('keydown', event => {
  if (event.key === '/' && !document.querySelector('dialog[open]') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
    event.preventDefault();
    $('#search').focus();
  }
});
setupCalendar();
const entryParams = new URLSearchParams(location.search);
const initialView = entryParams.get('view');
if (!entryParams.has('preview') && ['saved', 'trends'].includes(initialView)) go(initialView);
else if (page === 'board') render();
if (page === 'calendar' && entryParams.get('date')) selectDay(entryParams.get('date'));
if (entryParams.get('preview') === 'saved-sources') {
  window.SignalSaved.openCollection('frontend');
}
async function loadExternalSignals() {
  if (typeof fetch !== 'function' || location.protocol === 'file:') return;
  try {
    const response = await fetch('./data/signals.json', { cache: 'no-store' });
    if (!response.ok) return;
    const snapshot = normalizeSignalSnapshot(await response.json());
    if (!snapshot) return;
    window.SIGNAL_DEMO = snapshot;
    items = snapshot.items;
    document.dispatchEvent(new CustomEvent('signal:data-loaded', { detail: snapshot }));
    render();
  } catch {
    /* Smoothly keep inline window.SIGNAL_DEMO fallback. */
  }
}
loadExternalSignals();
