/* The brief selects published sources by URL, independently of generated item IDs. */
const briefPicks = [
  {
    url: 'https://x.com/chddaniel/status/2127520602160611524',
    name: 'Grok Build', kicker: 'X · 多智能体',
    image: 'assets/previews/post-x-2127520602160611524.jpg',
    highlight: '一句话编排工程、设计、营销与运营多智能体团队，秒级协作上线并追踪效果。'
  },
  {
    url: 'https://www.douyin.com/video/7713967569375350035',
    name: 'AI懵子 · 组件合集', kicker: '抖音 · 前端交互',
    image: 'assets/previews/post-f38649fb4864.jpg',
    highlight: '一期收齐弹珠机钢珠、切开水果、肥皂膜到复古桌面 5 套可试玩控件，附代码与接入链接。'
  },
  {
    url: 'https://css-tricks.com/almanac/functions/a/alpha/',
    name: 'CSS alpha()', kicker: '网站 · 前端样式',
    image: 'assets/previews/post-8ad9cc678d9e.jpg',
    highlight: '原生 CSS alpha() 函数可直接调整已有色值的透明度，简化浅色与暗黑主题的配色层次。'
  }
];
const briefStories = briefPicks.flatMap(pick => {
  const item = window.SIGNAL_DEMO.items.find(entry => entry.url === pick.url);
  return item ? [{pick, item}] : [];
});
const briefItemIds = briefStories.map(({item}) => item.id);

const briefEsc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

function renderBriefCover() {
  const cover = document.querySelector('.home-brief');
  if (!cover) return;
  cover.querySelector('.brief-top span:last-child').textContent = 'NOV 30 – DEC 2 · 2026';
  cover.querySelector('#brief-title').innerHTML = '<span class="brief-emphasis">Grok Build</span> 编排团队，<br>前沿交互与样式上新。';
  cover.querySelector('.brief-preview-copy > p').textContent = '本期覆盖 X、抖音与网站各一条高能信号：看 Grok Build 一句话调度多智能体，抖音 5 套可试玩物理控件合集，以及原生 CSS alpha() 透明配色技巧。';
  const body = cover.querySelector('.brief-preview-body');
  if (body) {
    const oldSingle = body.querySelector('.brief-source');
    const oldStack = body.querySelector('.brief-collage');
    if (oldSingle) oldSingle.remove();
    if (oldStack) oldStack.remove();
    const collage = document.createElement('div');
    collage.className = 'brief-collage';
    collage.setAttribute('aria-label', '本期三条精选真实截图');
    // Order: back-left (Website), back-right (Douyin), front-center (X)
    const ordered = [briefPicks[2], briefPicks[1], briefPicks[0]].filter(Boolean);
    collage.innerHTML = ordered.map((pick, idx) =>
      `<a class="brief-collage-card card-${idx + 1}" href="${briefEsc(pick.url)}" target="_blank" rel="noopener noreferrer" title="${briefEsc(pick.kicker + ' · ' + pick.name)}">` +
        `<img src="${briefEsc(pick.image)}" alt="${briefEsc(pick.name)} 真实截图" loading="eager">` +
        `<span>${briefEsc(pick.kicker.split(' · ')[0])}</span>` +
      `</a>`
    ).join('');
    body.append(collage);
  }
}

function briefContent() {
  return `<header class="digest-header"><div class="digest-issue"><span>2026 年 11 月 30 日 – 12 月 2 日</span><span>X · 抖音 · 网站</span></div><h2 id="digest-title">三天内容简报</h2></header>
    <section class="digest-summary" aria-labelledby="digest-highlights"><h3 id="digest-highlights">本期看点</h3><ul>
      ${briefStories.map(({pick}) => `<li><strong>${escapeHtml(pick.name)}</strong><p>${escapeHtml(pick.highlight)}</p></li>`).join('')}
    </ul></section>
    <div class="digest-insights">${briefStories.map(({pick, item}) => `
      <article class="digest-insight"><div class="insight-kicker">${escapeHtml(pick.kicker)}<span>${escapeHtml(item.date.slice(5))}</span></div>
        <h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.summary_zh)}</p>
        ${sourcePreview(item.url, false, item)}
        <div class="insight-source"><span class="platform-icon">${platformIcon(item.platform)}</span><span>${escapeHtml(displaySource(item))}</span><a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">Open source ↗</a>${favoriteButton(item)}</div>
      </article>`).join('')}</div>
    <div class="digest-creators"><h3>本期出处</h3>
      <a href="https://x.com/chddaniel/status/2127520602160611524" target="_blank" rel="noopener noreferrer"><img src="assets/x.svg" alt=""><span><b>@chddaniel</b><small>X · Grok Build</small></span><span>↗</span></a>
      <a href="https://www.douyin.com/video/7713967569375350035" target="_blank" rel="noopener noreferrer"><img src="assets/tiktok.svg" alt=""><span><b>AI懵子</b><small>抖音 · 5 套组件库</small></span><span>↗</span></a>
    </div>`;
}
renderBriefCover();
