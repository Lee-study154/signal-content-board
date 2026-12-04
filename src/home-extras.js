(() => {
  'use strict';
  const board = document.querySelector('#board-page');
  const feed = document.querySelector('#feed');
  if (!board || !feed || document.querySelector('.home-discovery')) return;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const creators = [
    {id:'diygod',name:'DIYgod',platform:'GitHub · 开源阅读',url:'https://github.com/DIYgod',avatar:'assets/diygod.png',works:['RSSHub','Folo'],reason:'RSSHub、Folo 作者：适合继续探索多来源订阅与阅读工作流。'},
    {id:'thysrael',name:'Thysrael',platform:'GitHub · AI 筛选',url:'https://github.com/Thysrael',avatar:'assets/thysrael.png',works:['Horizon','AI 摘要'],reason:'Horizon 作者：从开源实现了解信息筛选、去重与中文摘要。'},
    {id:'addy',name:'Addy Osmani',platform:'Web · 前端工程',url:'https://addyosmani.com/',initials:'AO',works:['Web Perf','AI Eng'],reason:'持续分享 Web 性能、前端架构与 AI 编程实践，连接工具发现与实际使用。'}
  ];
  let followed = [];
  try {
    const stored = JSON.parse(localStorage.getItem('signal-home-creators') || '[]');
    if (Array.isArray(stored)) followed = stored.filter(id => creators.some(creator => creator.id === id));
  } catch {}
  const layout = document.createElement('div');
  layout.className = 'home-discovery';
  const main = document.createElement('div');
  main.className = 'home-discovery-main';
  const heading = board.querySelector('.section-heading');
  board.insertBefore(layout, heading || feed);
  const sectionHeader = document.createElement('header');
  sectionHeader.className = 'discovery-header';
  sectionHeader.append(heading, board.querySelector('#filters'));
  layout.append(sectionHeader, main);
  main.append(feed);
  const shortlist = document.createElement('aside');
  shortlist.className = 'home-shortlist card';
  shortlist.setAttribute('aria-label', 'Saved shortlist');
  layout.append(shortlist);
  const creatorPanel = document.createElement('section');
  creatorPanel.className = 'home-creators';
  creatorPanel.setAttribute('aria-labelledby', 'home-creators-title');
  main.append(creatorPanel);
  function navigateSaved() {
    document.querySelector('[data-page="saved"]')?.click();
  }
  function snapshot() {
    try { return window.SignalSaved?.getSnapshot() || null; } catch { return null; }
  }
  let shortlistTab = 'revisit';
  function formatDateMeta(value) {
    if (!value) return '';
    const raw = String(value).trim();
    const date = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? new Date(`${raw}T00:00:00`) : new Date(raw);
    if (Number.isNaN(date.getTime())) return raw.slice(0, 10);
    const pad = n => String(n).padStart(2, '0');
    const ymd = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    const days = Math.max(0, Math.floor((Date.now() - date.getTime()) / 86400000));
    const age = days === 0 ? '今天' : `${days} 天前`;
    return `${ymd} · ${age}`;
  }
  function getRevisitResources() {
    const all = (snapshot()?.resources || []).filter(r => r.status !== 'tried');
    const nowMs = Date.now();
    const aged = all.filter(r => {
      const t = Date.parse(r.createdAt || '');
      return Number.isFinite(t) && (nowMs - t) >= 15 * 86400000;
    }).sort((a, b) => Date.parse(a.createdAt || 0) - Date.parse(b.createdAt || 0));
    if (aged.length) return { aged: true, list: aged.slice(0, 6) };
    const fallback = all.slice().sort((a, b) => Date.parse(a.createdAt || 0) - Date.parse(b.createdAt || 0)).slice(0, 4);
    return { aged: false, list: fallback };
  }
  function renderShortlist() {
    const liked = (snapshot()?.resources || []).filter(resource => resource.legacyId).slice(0, 4);
    const revisit = getRevisitResources();
    const activeList = shortlistTab === 'revisit' ? revisit.list : liked;
    const subNote = shortlistTab === 'revisit'
      ? (revisit.aged ? '收藏超过 15 天仍为 Want to try 的内容，点击可复盘或标为 Tried。' : '满 15 天未复盘的 Saved 收藏会自动归入此处；以下先按最早入库展示待试用项。')
      : '点推送旁的 ♡，最近喜欢的内容会出现在这里。';
    const rowHtml = resource => {
      const plat = window.SignalSavedStore?.platformFor ? window.SignalSavedStore.platformFor(resource) : resource.platform;
      const dateText = formatDateMeta(resource.createdAt);
      return `<button type="button" class="home-liked-row" data-home-resource="${esc(resource.id)}"><span class="platform-icon">${platformIcon(plat)}</span><span><small>${esc(platformName(plat))}${dateText ? ` · ${esc(dateText)}` : ''}</small><strong>${esc(resource.title)}</strong></span></button>`;
    };
    shortlist.innerHTML = `<div class="home-aside-heading"><div class="home-shortlist-tabs" role="tablist" aria-label="收藏回看切换"><button type="button" role="tab" class="home-shortlist-tab ${shortlistTab === 'revisit' ? 'is-active' : ''}" data-shortlist-tab="revisit" aria-selected="${shortlistTab === 'revisit'}">值得回看 <span>${revisit.list.length}</span></button><button type="button" role="tab" class="home-shortlist-tab ${shortlistTab === 'liked' ? 'is-active' : ''}" data-shortlist-tab="liked" aria-selected="${shortlistTab === 'liked'}">最近喜欢 <span>${liked.length}</span></button></div><button type="button" data-home-saved aria-label="打开完整 Saved 知识库">↗</button></div>
      <p class="home-shortlist-note">${esc(subNote)}</p>
      ${activeList.length ? '<div class="home-liked-list">' + activeList.map(rowHtml).join('') + '</div>' : '<p class="home-shortlist-empty">暂无对应内容。</p>'}`;
  }
  function renderCreators() {
    const total = String(creators.length).padStart(2, '0');
    creatorPanel.innerHTML = `<div class="home-creators-heading"><h2 id="home-creators-title">People to follow<span class="dot">.</span></h2><span class="home-creators-count">${total} CURATED</span></div><p class="home-creators-note">围绕开源阅读、信息筛选与前端实践 · Follow 仅保存到本机关注列表</p><div class="home-creators-grid">${creators.map((creator, index) => {
      const selected = followed.includes(creator.id);
      const idx = String(index + 1).padStart(2, '0');
      const tags = (creator.works || []).map(tag => `<span>${esc(tag)}</span>`).join('');
      return `<article class="home-creator"><div class="home-creator-top"><a class="home-creator-profile" href="${creator.url}" target="_blank" rel="noopener noreferrer">${creator.avatar ? `<img src="${creator.avatar}" alt="">` : `<span class="home-creator-initials" aria-hidden="true">${creator.initials}</span>`}<span class="home-creator-id"><strong>${esc(creator.name)} <span class="home-creator-arrow" aria-hidden="true">↗</span></strong><small>${esc(creator.platform)}</small></span></a><span class="home-creator-index" aria-hidden="true">${idx}</span></div><p class="home-creator-bio">${esc(creator.reason)}</p><div class="home-creator-foot"><div class="home-creator-tags">${tags}</div><button type="button" class="home-follow ${selected ? 'is-following' : ''}" data-home-follow="${creator.id}" aria-pressed="${selected}" aria-label="${selected ? '取消本地关注' : '保存到本地关注'} ${esc(creator.name)}">${selected ? 'Following ✓' : 'Follow +'}</button></div></article>`;
    }).join('')}</div><p class="home-follow-feedback" role="status"></p>`;
  }
  layout.addEventListener('click', event => {
    const target = event.target.closest('button');
    if (!target) return;
    if (target.dataset.shortlistTab) {
      shortlistTab = target.dataset.shortlistTab;
      renderShortlist();
      return;
    }
    if (target.hasAttribute('data-home-saved')) navigateSaved();
    if (target.dataset.homeResource) {
      if (window.SignalSaved?.openResource) window.SignalSaved.openResource(target.dataset.homeResource); else navigateSaved();
    }
    if (target.dataset.homeFollow) {
      const id = target.dataset.homeFollow;
      followed = followed.includes(id) ? followed.filter(value => value !== id) : [...followed,id];
      let persisted = true;
      try { localStorage.setItem('signal-home-creators', JSON.stringify(followed)); } catch { persisted = false; }
      renderCreators();
      creatorPanel.querySelector(`[data-home-follow="${id}"]`)?.focus();
      creatorPanel.querySelector('.home-follow-feedback').textContent = persisted ? (followed.includes(id) ? '已保存到本机关注列表。' : '已取消本地关注。') : '本机存储不可用，本次关注仅在当前页面保留。';
    }
  });
  document.addEventListener('signal:saved-change', renderShortlist);
  window.addEventListener('storage', event => {
    if (event.key === 'signal-home-creators') {
      try { const value = JSON.parse(event.newValue || '[]'); if (Array.isArray(value)) followed = value; } catch {}
      renderCreators();
    }
    renderShortlist();
  });
  const trending = board.querySelector('.github-trending');
  if (trending) {
    trending.classList.add('home-repo-expanded');
    const disclosure = document.createElement('button');
    disclosure.type = 'button'; disclosure.className = 'repo-disclosure';
    disclosure.setAttribute('aria-expanded','false');
    disclosure.setAttribute('aria-controls','home-repo-body');
    disclosure.textContent = 'Show weekly ranking +';
    trending.querySelector('.github-body').id = 'home-repo-body';
    trending.classList.add('is-collapsed');
    trending.querySelector('.github-heading').append(disclosure);
    disclosure.addEventListener('click', () => {
      const open = trending.classList.toggle('is-collapsed') === false;
      disclosure.setAttribute('aria-expanded',String(open));
      disclosure.textContent = open ? 'Hide weekly ranking −' : 'Show weekly ranking +';
    });
  }
  renderShortlist();
  renderCreators();
})();
