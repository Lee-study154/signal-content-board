/* The brief selects published sources by URL, independently of generated item IDs. */
const briefPicks = [
  {
    url: 'https://github.com/RSSNext/Folo/commit/7107b7fe1192783a4cdabfa51445d2365895d65d',
    name: 'Folo', kicker: '订阅阅读', previewUrl: 'https://github.com/RSSNext/Folo',
    highlight: '桌面端合入了精简首次引导的改动。订阅导入仍在，AI 对话步骤已移除。'
  },
  {
    url: 'https://github.com/withastro/astro/releases/tag/astro%407.4.14',
    name: 'Astro', kicker: '网页排版',
    highlight: '7.4.14 修复了网页字体加载期间粗体、斜体暂时变回普通字形的问题。'
  },
  {
    url: 'https://github.com/anthropics/claude-code/releases/tag/v2.1.333',
    name: 'Claude Code', kicker: '代码审查',
    highlight: '2.1.333 的本地 /code-review 支持读取默认分支根目录的 REVIEW.md，让团队直接在仓库里维护审查规则。'
  }
];
const briefStories = briefPicks.flatMap(pick => {
  const item = window.SIGNAL_DEMO.items.find(entry => entry.url === pick.url);
  return item ? [{pick, item}] : [];
});
const briefItemIds = briefStories.map(({item}) => item.id);
const coverSource = briefPicks[1].url;

function renderBriefCover() {
  const cover = document.querySelector('.home-brief');
  if (!cover) return;
  cover.querySelector('.brief-top span:last-child').textContent = 'NOV 30 – DEC 2 · 2026';
  cover.querySelector('#brief-title').innerHTML = '<span class="brief-emphasis">Folo</span> 精简引导，<br>Astro 稳定字形。';
  cover.querySelector('.brief-preview-copy > p').textContent = 'Folo 保留订阅导入，Astro 修复粗体和斜体的加载过渡。另看 Claude Code 怎样读取团队的审查规则。';
  const imageLink = cover.querySelector('.brief-source');
  imageLink.href = coverSource;
  imageLink.title = 'Signal 图解 · Astro 字体回退';
  imageLink.querySelector('img').alt = 'Signal 图解：网页字体加载期间保留粗体和斜体';
}

function briefContent() {
  return `<header class="digest-header"><div class="digest-issue"><span>2026 年 11 月 30 日 – 12 月 2 日</span><span>北京时间</span></div><h2 id="digest-title">三天内容简报</h2></header>
    <section class="digest-summary" aria-labelledby="digest-highlights"><h3 id="digest-highlights">本期看点</h3><ul>
      ${briefStories.map(({pick}) => `<li><strong>${escapeHtml(pick.name)}</strong><p>${escapeHtml(pick.highlight)}</p></li>`).join('')}
    </ul></section>
    <div class="digest-insights">${briefStories.map(({pick, item}) => `
      <article class="digest-insight"><div class="insight-kicker">${escapeHtml(pick.kicker)}<span>${escapeHtml(item.date.slice(5))}</span></div>
        <h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.summary_zh)}</p>
        ${sourcePreview(pick.previewUrl || item.url)}
        <div class="insight-source"><span class="platform-icon">${platformIcon(item.platform)}</span><span>${escapeHtml(displaySource(item))}</span><a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">Open source ↗</a>${favoriteButton(item)}</div>
      </article>`).join('')}</div>
    <div class="digest-creators"><h3>项目主页</h3>
      <a href="https://github.com/RSSNext/Folo" target="_blank" rel="noopener noreferrer"><img src="assets/github.svg" alt=""><span><b>RSSNext / Folo</b><small>订阅与阅读</small></span><span>↗</span></a>
      <a href="https://github.com/withastro/astro" target="_blank" rel="noopener noreferrer"><img src="assets/github.svg" alt=""><span><b>withastro / astro</b><small>Web 框架</small></span><span>↗</span></a>
    </div>`;
}
renderBriefCover();
