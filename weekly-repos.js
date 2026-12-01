/* Source: https://github.com/trending?since=weekly, fetched 2026-12-01T18:59:15Z. */
(() => {
  const repositories = [
    {slug:'backnotprop/plannotator', description:'批注 Agent 的计划和代码，把团队反馈一次发回工作流。', language:'TypeScript', total:16032, weekly:1258},
    {slug:'google-labs-code/stitch-skills', description:'为 Stitch MCP 提供开放格式的技能，支持多种编程 Agent。', language:'TypeScript', total:15207, weekly:2555},
    {slug:'GoogleChrome/modern-web-guidance-src', description:'将现代 Web 开发实践整理成编程 Agent 可查阅的指引。', language:'TypeScript', total:12210, weekly:1547}
  ];
  const number = new Intl.NumberFormat('en-US');

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function repoLink(repo, className) {
    const link = element('a', className);
    link.href = 'https://github.com/' + repo.slug;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }
  function repositoryRow(repo) {
    const link = repoLink(repo, 'repo-row');
    const title = element('div', 'repo-title', repo.slug.replace('/', ' / '));
    title.append(element('span', '', '↗'));
    const language = element('span');
    const dot = element('i');
    dot.dataset.language = repo.language;
    language.append(dot, repo.language);
    const stars = element('span', '', '☆ ' + number.format(repo.total) + ' ');
    stars.append(element('small', '', 'total stars'));
    const meta = element('div', 'repo-meta');
    meta.append(language, stars);
    link.append(title, element('p', '', repo.description), meta);
    return link;
  }

  const ranked = [...repositories].sort((a, b) => b.weekly - a.weekly);
  document.getElementById('repo-list').replaceChildren(...repositories.map(repositoryRow));
  document.getElementById('repo-ranking').replaceChildren(...ranked.map((repo, index) => {
    const link = repoLink(repo, 'repo-rank');
    const gain = number.format(repo.weekly);
    link.setAttribute('aria-label', repo.slug + ', ' + gain + ' stars this week');
    const bar = element('div', 'rank-bar');
    bar.style.width = (repo.weekly / ranked[0].weekly * 100) + '%';
    link.append(bar, element('span', 'rank-order', String(index + 1)),
      element('span', 'rank-name', repo.slug.split('/')[1]), element('strong', '', '+' + gain));
    return link;
  }));
  document.querySelector('.github-trending .ranking-heading span').textContent = 'Dec 2 · 02:59 CST';
  document.querySelector('.github-trending .ranking-note').textContent =
    '取自 GitHub 官方周榜前三项，右图按本周新增星数排序。快照时间为北京时间。';
})();
