const demoRepositories = [
  {name:'RSSNext / Folo', description:'把文章、视频与社媒放进一个阅读空间。', language:'TypeScript', color:'#3178c6', total:'39.3k', weekly:2840, url:'https://github.com/RSSNext/Folo'},
  {name:'sansan0 / TrendRadar', description:'热榜、RSS 与 AI 筛选，组成一份个人简报。', language:'Python', color:'#e7c85c', total:'63.7k', weekly:1960, url:'https://github.com/sansan0/TrendRadar'},
  {name:'glanceapp / glance', description:'一个轻量、可配置的个人信息看板。', language:'Go', color:'#5bbbcf', total:'38.3k', weekly:1420, url:'https://github.com/glanceapp/glance'}
];
function renderGitHub() {
  document.querySelector('#repo-list').innerHTML = demoRepositories.map(repo => `
    <a class="repo-row" href="${repo.url}" target="_blank" rel="noopener noreferrer">
      <div class="repo-title">${repo.name}<span>↗</span></div><p>${repo.description}</p>
      <div class="repo-meta"><span><i data-language="${repo.language}"></i>${repo.language}</span><span>☆ ${repo.total} <small>total stars</small></span></div>
    </a>`).join('');
  document.querySelector('#repo-ranking').innerHTML = demoRepositories.map((repo, index) => `
    <a class="repo-rank" href="${repo.url}" target="_blank" rel="noopener noreferrer" aria-label="${repo.name}, ${repo.weekly.toLocaleString()} new stars in seven days, demo">
      <div class="rank-bar" style="width:${repo.weekly / demoRepositories[0].weekly * 100}%"></div>
      <span class="rank-order">${index + 1}</span><span class="rank-name">${repo.name.split(' / ')[1]}</span><strong>+${repo.weekly.toLocaleString()}</strong>
    </a>`).join('');
}
const briefItemIds = ['02','05','03'];
function briefContent() {
  const selected = briefItemIds.map(id => items.find(item => item.id === id)).filter(Boolean);
  return `<header class="digest-header"><div class="digest-issue"><span>2026 年 11 月 18–20 日</span><span>演示简报</span></div><h2 id="digest-title">三天内容简报</h2></header>
    <section class="digest-summary" aria-labelledby="digest-highlights"><h3 id="digest-highlights">本期看点</h3><ul>
      <li><strong>Folo</strong><p>集中订阅文章、图片和视频。</p></li>
      <li><strong>Horizon</strong><p>合并重复内容，按评分筛选更新。</p></li>
      <li><strong>界面设计</strong><p>把次要操作收进详情，让内容先进入视线。</p></li>
    </ul></section>
    <div class="digest-insights">${selected.map((item, index) => `
      <article class="digest-insight"><div class="insight-kicker">${['多平台阅读','信息筛选','界面减法'][index]}<span>${item.date.slice(5)}</span></div>
        <h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.summary_zh)}</p>
        ${sourcePreview(item.url)}
        <div class="insight-source"><span class="platform-icon">${platformIcon(item.platform)}</span><span>${escapeHtml(displaySource(item))}</span><a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">Open source ↗</a>${favoriteButton(item)}</div>
      </article>`).join('')}</div>
    <div class="digest-creators"><h3>People behind the tools</h3>
      <a href="https://github.com/DIYgod" target="_blank" rel="noopener noreferrer"><img src="assets/diygod.png" alt="DIYgod"><span><b>DIYgod</b><small>RSSHub · Folo contributor</small></span><span>↗</span></a>
      <a href="https://github.com/Thysrael" target="_blank" rel="noopener noreferrer"><img src="assets/thysrael.png" alt="Thysrael"><span><b>Thysrael</b><small>Horizon · 信息筛选</small></span><span>↗</span></a>
    </div><p class="digest-footnote">演示简报，内容与收录日期为布局样例。博主头像来自对应 GitHub 公开资料。</p>`;
}
renderGitHub();
