/* The brief reads dynamically from window.SIGNAL_DEMO.brief (updated via data/signals.json), with fallback defaults. */
const defaultBriefConfig = {
  issueRange: 'NOV 30 – DEC 2 · 2026',
  issueDateZh: '2026 年 11 月 30 日 – 12 月 2 日',
  channels: 'X · 抖音 · 网站',
  emphasis: 'Grok Build',
  titleRest: '编排团队，',
  titleLine2: '前沿交互与样式上新。',
  lead: '本期覆盖 X、抖音与网站各一条高能信号：看 Grok Build 一句话调度多智能体，抖音 5 套可试玩物理控件合集，以及原生 CSS alpha() 透明配色技巧。',
  picks: [
    {
      url: 'https://x.com/chddaniel/status/2127520602160611524',
      name: 'Grok Build',
      kicker: 'X · 多智能体',
      image: 'assets/previews/post-x-2127520602160611524.jpg',
      highlight: '一句话编排工程、设计、营销与运营多智能体团队，秒级协作上线并追踪效果。'
    },
    {
      url: 'https://www.douyin.com/video/7713967569375350035',
      name: 'AI懵子 · 组件合集',
      kicker: '抖音 · 前端交互',
      image: 'assets/previews/post-f38649fb4864.jpg',
      highlight: '一期收齐弹珠机钢珠、切开水果、肥皂膜到复古桌面 5 套可试玩控件，附代码与接入链接。'
    },
    {
      url: 'https://css-tricks.com/almanac/functions/a/alpha/',
      name: 'CSS alpha()',
      kicker: '网站 · 前端样式',
      image: 'assets/previews/post-8ad9cc678d9e.jpg',
      highlight: '原生 CSS alpha() 函数可直接调整已有色值的透明度，简化浅色与暗黑主题的配色层次。'
    }
  ],
  creators: [
    { name: '@chddaniel', sub: 'X · Grok Build', url: 'https://x.com/chddaniel/status/2127520602160611524', icon: 'assets/x.svg' },
    { name: 'AI懵子', sub: '抖音 · 5 套组件库', url: 'https://www.douyin.com/video/7713967569375350035', icon: 'assets/tiktok.svg' }
  ]
};

const briefEsc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

function getActiveBrief() {
  const dynamic = window.SIGNAL_DEMO?.brief;
  if (dynamic && Array.isArray(dynamic.picks) && dynamic.picks.length) {
    return { ...defaultBriefConfig, ...dynamic };
  }
  return defaultBriefConfig;
}

function getBriefStories() {
  const brief = getActiveBrief();
  const pool = Array.isArray(window.SIGNAL_DEMO?.items) ? window.SIGNAL_DEMO.items : [];
  return brief.picks.flatMap(pick => {
    const item = pool.find(entry => entry.url === pick.url) || (pick.title ? {
      id: pick.id || '',
      platform: pick.platform || 'Websites',
      title: pick.title || pick.name,
      summary_zh: pick.summary_zh || pick.highlight || '',
      url: pick.url,
      date: pick.date || '',
      image: pick.image || '',
      source: pick.source || pick.kicker || ''
    } : null);
    return item ? [{ pick, item }] : [];
  });
}

let briefItemIds = getBriefStories().map(({ item }) => item.id).filter(Boolean);

function renderBriefCover() {
  const cover = document.querySelector('.home-brief');
  if (!cover) return;
  const brief = getActiveBrief();
  briefItemIds = getBriefStories().map(({ item }) => item.id).filter(Boolean);

  const rangeEl = cover.querySelector('.brief-top span:last-child');
  if (rangeEl) rangeEl.textContent = brief.issueRange || defaultBriefConfig.issueRange;

  const titleEl = cover.querySelector('#brief-title');
  if (titleEl) {
    const emphasis = brief.emphasis ? `<span class="brief-emphasis">${briefEsc(brief.emphasis)}</span>` : '';
    const line1 = `${emphasis}${briefEsc(brief.titleRest || '')}`;
    const line2 = brief.titleLine2 ? `<br>${briefEsc(brief.titleLine2)}` : '';
    titleEl.innerHTML = `${line1}${line2}`;
  }

  const copyWrap = cover.querySelector('.brief-preview-copy');
  if (copyWrap) {
    const oldSub = copyWrap.querySelector('.brief-sub-picks');
    if (oldSub) oldSub.remove();
    const subPicks = Array.isArray(brief.subPicks) && brief.subPicks.length
      ? brief.subPicks
      : (brief.picks || []).map(p => String(p.name || '').split(' · ').pop()).filter(Boolean).slice(0, 3);
    if (subPicks.length && titleEl) {
      const subEl = document.createElement('div');
      subEl.className = 'brief-sub-picks';
      subEl.innerHTML = subPicks.map(label => `<span>${briefEsc(label)}</span>`).join('<i aria-hidden="true">·</i>');
      titleEl.insertAdjacentElement('afterend', subEl);
    }
  }

  const leadEl = cover.querySelector('.brief-preview-copy > p');
  if (leadEl) leadEl.textContent = brief.lead || defaultBriefConfig.lead;

  const body = cover.querySelector('.brief-preview-body');
  if (body) {
    const oldSingle = body.querySelector('.brief-source');
    const oldStack = body.querySelector('.brief-collage');
    if (oldSingle) oldSingle.remove();
    if (oldStack) oldStack.remove();
    const collage = document.createElement('div');
    collage.className = 'brief-collage';
    collage.setAttribute('aria-label', '本期三条精选真实截图');
    const picks = brief.picks || [];
    // Order: back-left (3rd), back-right (2nd), front-center (1st)
    const ordered = picks.length >= 3 ? [picks[2], picks[1], picks[0]] : picks.slice();
    collage.innerHTML = ordered.filter(Boolean).map((pick, idx) =>
      `<a class="brief-collage-card card-${idx + 1}" href="${briefEsc(pick.url)}" target="_blank" rel="noopener noreferrer" title="${briefEsc((pick.kicker || '') + ' · ' + (pick.name || ''))}">` +
        `<img src="${briefEsc(pick.image)}" alt="${briefEsc(pick.name)} 真实截图" loading="eager">` +
        `<span>${briefEsc(String(pick.kicker || '').split(' · ')[0] || '精选')}</span>` +
      `</a>`
    ).join('');
    body.append(collage);
  }
}

function briefContent() {
  const brief = getActiveBrief();
  const stories = getBriefStories();
  const creators = Array.isArray(brief.creators) && brief.creators.length ? brief.creators : defaultBriefConfig.creators;
  const mentionsHtml = item => (window.SignalBoardHelpers?.renderMentions ? window.SignalBoardHelpers.renderMentions(item, false) : '');
  return `<header class="digest-header"><div class="digest-issue"><span>${escapeHtml(brief.issueDateZh)}</span><span>${escapeHtml(brief.channels)}</span><a class="digest-standalone-link" href="./brief.html" target="_blank" rel="noopener noreferrer">独立简报页 ↗</a></div><h2 id="digest-title">三天内容简报</h2></header>
    <section class="digest-summary" aria-labelledby="digest-highlights"><h3 id="digest-highlights">本期看点</h3><ul>
      ${stories.map(({ pick }) => `<li><strong>${escapeHtml(pick.name)}</strong><p>${escapeHtml(pick.highlight)}</p></li>`).join('')}
    </ul></section>
    <div class="digest-insights">${stories.map(({ pick, item }) => `
      <article class="digest-insight"><div class="insight-kicker">${escapeHtml(pick.kicker)}<span>${escapeHtml(String(item.date || '').slice(5))}</span></div>
        <h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.summary_zh)}</p>
        ${sourcePreview(item.url, false, item)}
        ${mentionsHtml(item)}
        <div class="insight-source"><span class="platform-icon">${platformIcon(item.platform)}</span><span>${escapeHtml(displaySource(item))}</span><a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">Open source ↗</a>${item.id ? favoriteButton(item) : ''}</div>
      </article>`).join('')}</div>
    <div class="digest-creators"><h3>本期出处</h3>
      ${creators.map(c => `<a href="${escapeHtml(c.url)}" target="_blank" rel="noopener noreferrer"><img src="${escapeHtml(c.icon || 'assets/github.svg')}" alt=""><span><b>${escapeHtml(c.name)}</b><small>${escapeHtml(c.sub || '')}</small></span><span>↗</span></a>`).join('')}
    </div>`;
}

renderBriefCover();
document.addEventListener('signal:data-loaded', () => renderBriefCover());
