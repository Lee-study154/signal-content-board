/* One search surface across monitoring, saved resources, notes and collections. */
(() => {
  const input = document.querySelector('#search');
  const panel = document.createElement('section');
  panel.id = 'workspace-search-panel';
  panel.className = 'workspace-search-panel';
  panel.setAttribute('aria-label', '全工作台搜索');
  panel.hidden = true;
  panel.innerHTML = `<header><span id="workspace-search-status" role="status" aria-live="polite"></span><button type="button" data-search-clear>清除搜索</button></header><div id="workspace-search-results" role="listbox" aria-label="搜索结果"></div><footer><span>↑ ↓ 选择 · Enter 打开</span><span>Esc 清除并返回当前页</span></footer>`;
  document.body.append(panel);
  const results = panel.querySelector('#workspace-search-results');
  const status = panel.querySelector('#workspace-search-status');
  const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[character]));
  const normalize = value => String(value ?? '').normalize('NFKC').toLocaleLowerCase();
  let active = -1;
  let matches = [];
  let refreshAfterDialog = false;

  function records() {
    const snapshot = window.SignalSavedStore.getSnapshot();
    const savedIds = new Set(snapshot.resources.map(resource => resource.legacyId).filter(Boolean));
    const monitoring = window.SIGNAL_DEMO.items.filter(item => !savedIds.has(item.id)).map(item => ({
      id:item.id, kind:'monitor', title:item.title, source:displaySource(item),
      platform:platformName(item.platform), summary:item.summary_zh,
      fields:[item.title, displaySource(item), item.summary_zh, item.description, item.type, item.url, platformName(item.platform), ...item.tags]
    }));
    const archived = snapshot.resources.map(resource => {
      const collectionNames = resource.collectionIds.map(id => snapshot.collections.find(collection => collection.id === id)?.name || '').filter(Boolean);
      const source = resource.sources.map(value => [value.title, value.author, value.evidence].filter(Boolean).join(' ')).join(' · ');
      return {
        id:resource.id, kind:'saved', title:resource.title,
        source:window.SignalSavedStore.platformFor(resource), platform:'Saved',
        summary:resource.summary, note:resource.note, collections:collectionNames.join(' · '),
        fields:[resource.title, resource.url, resource.summary, resource.note, resource.type, source,
          window.SignalSavedStore.platformFor(resource), 'Saved', ...(resource.tags || []), ...collectionNames]
      };
    });
    return [...monitoring, ...archived];
  }
  function position() {
    const rect = input.closest('.search').getBoundingClientRect();
    const width = Math.min(600, innerWidth - 24);
    const left = Math.max(12, Math.min(rect.right - width, innerWidth - width - 12));
    const top = rect.bottom + 10;
    Object.assign(panel.style, {left:`${left}px`, top:`${top}px`, width:`${width}px`, maxHeight:`${Math.max(120, innerHeight - top - 12)}px`});
  }
  function hide() {
    panel.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    active = -1;
  }
  function clear() {
    input.value = '';
    matches = [];
    hide();
    input.focus({preventScroll:true});
  }
  function select(index) {
    const options = [...results.querySelectorAll('[role="option"]')];
    active = index;
    options.forEach((option, current) => option.setAttribute('aria-selected', String(current === active)));
    const selected = options[active];
    if (selected) {
      input.setAttribute('aria-activedescendant', selected.id);
      selected.scrollIntoView({block:'nearest'});
    }
  }
  function snippet(record, terms) {
    const contextual = [record.note && `笔记 · ${record.note}`, record.collections && `集合 · ${record.collections}`, record.summary];
    return contextual.find(value => value && terms.some(term => normalize(value).includes(term))) || record.summary || record.collections || record.source;
  }
  function render() {
    const terms = normalize(input.value).trim().split(/\s+/).filter(Boolean);
    if (!terms.length) { hide(); return; }
    matches = records().filter(record => terms.every(term => normalize(record.fields.join(' ')).includes(term)));
    active = -1;
    input.removeAttribute('aria-activedescendant');
    status.textContent = `全工作台 · ${matches.length} 条结果`;
    results.innerHTML = matches.length ? ['monitor', 'saved'].map(kind => {
      const group = matches.filter(record => record.kind === kind);
      if (!group.length) return '';
      const label = kind === 'monitor' ? '监测内容' : 'Saved 资源';
      return `<div role="group" aria-label="${label}"><h2>${label}<span>${group.length}</span></h2>${group.map(record => {
        const index = matches.indexOf(record);
        const action = kind === 'monitor' ? 'data-detail' : 'data-saved-resource';
        const attribution = record.source.startsWith(record.platform) ? record.source : `${record.platform} · ${record.source}`;
        return `<button type="button" role="option" tabindex="-1" id="workspace-result-${index}" aria-selected="false" ${action}="${escape(record.id)}"><span class="search-result-icon" aria-hidden="true">${kind === 'monitor' ? '↗' : '♡'}</span><span class="search-result-body"><strong>${escape(record.title)}</strong><span class="search-result-context">${escape(snippet(record, terms))}</span><small>${escape(attribution)}</small></span><span class="search-result-open" aria-hidden="true">↵</span></button>`;
      }).join('')}</div>`;
    }).join('') : `<div class="workspace-search-empty"><strong>没有匹配的内容</strong><p>试试标题、主题、来源、笔记或集合名。</p><button type="button" data-search-clear>清除并返回当前页</button></div>`;
    panel.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    position();
  }
  input.addEventListener('input', render);
  input.addEventListener('focus', () => { if (panel.hidden) render(); });
  input.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Escape' && input.value) {
      event.preventDefault();
      event.stopPropagation();
      clear();
    }
    if (panel.hidden || !matches.length) return;
    if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      select(active < 0 ? (step > 0 ? 0 : matches.length - 1) : (active + step + matches.length) % matches.length);
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      results.querySelector(`#workspace-result-${active < 0 ? 0 : active}`)?.click();
    }
    if (event.key === 'Tab') hide();
  });
  panel.addEventListener('click', event => {
    if (event.target.closest('[data-search-clear]')) clear();
  });
  document.addEventListener('pointerdown', event => {
    if (!panel.contains(event.target) && !input.closest('.search').contains(event.target)) hide();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && panel.contains(event.target) && !document.querySelector('dialog[open]')) {
      event.preventDefault();
      clear();
    }
  });
  document.addEventListener('signal:page-changed', hide);
  document.addEventListener('signal:saved-change', () => {
    if (panel.hidden) return;
    if (document.querySelector('dialog[open]')) refreshAfterDialog = true;
    else render();
  });
  document.addEventListener('close', () => {
    if (!refreshAfterDialog || document.querySelector('dialog[open]')) return;
    refreshAfterDialog = false;
    setTimeout(() => { render(); input.focus({preventScroll:true}); }, 0);
  }, true);
  window.addEventListener('resize', position);
  window.addEventListener('scroll', () => { if (!panel.hidden) position(); }, {passive:true});
})();
