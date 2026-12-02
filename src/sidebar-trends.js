(() => {
  const root = document.getElementById('sidebar-trends');
  if (!root) return;
  const snapshot = window.SIGNAL_DEMO;
  const end = Date.parse(snapshot.asOf.slice(0, 10));
  const start = end - 6 * 86400000;
  const captions = {
    '03': '让界面退到内容之后', '04': '一个人的工作流',
    '07': '给 Agent 划清边界', '08': '一张卡片的设计过程',
    '11': '把收藏连成主题', '12': '自动整理重复信息',
    '15': '用动效解释状态变化', '16': '给数字生活做减法'
  };
  const eligible = snapshot.items.filter(item => {
    const published = Date.parse(item.date);
    return Object.hasOwn(captions, item.id) && ['X','Douyin'].includes(item.platform) && published >= start && published <= end;
  });
  // Shuffle once on entry. Navigating between views keeps the three stories in place.
  for (let i = eligible.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [eligible[i], eligible[j]] = [eligible[j], eligible[i]];
  }
  const first = eligible[0];
  if (first) {
    const other = eligible.find(item => item.platform !== first.platform);
    const picks = [first, other, ...eligible.filter(item => item !== first && item !== other)].filter(Boolean).slice(0,3);
    const period = document.createElement('small');
    period.className = 'digest-meta';
    const format = new Intl.DateTimeFormat('en',{month:'short',day:'numeric',timeZone:'UTC'});
    period.textContent = format.formatRange(start,end) + ' · Demo';
    root.append(period);
    for (const item of picks) {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'digest-story'; button.dataset.detail = item.id;
      const platform = item.platform === 'X' ? 'X' : '抖音';
      button.title = platform + ' · ' + item.title;
      button.setAttribute('aria-label', button.title);
      const mark = document.createElement('img');
      mark.src = item.platform === 'X' ? 'assets/x.svg' : 'assets/tiktok.svg'; mark.alt = '';
      const title = document.createElement('span');
      title.className = 'digest-title'; title.textContent = captions[item.id];
      button.append(mark,title); root.append(button);
    }
    root.hidden = false;
  }
  const sidebar = document.querySelector('.sidebar');
  const toggle = sidebar.querySelector('.digest-toggle');
  function setExpanded(expanded) {
    sidebar.classList.toggle('digest-open',expanded);
    toggle.setAttribute('aria-expanded',String(expanded));
    toggle.setAttribute('aria-label',expanded ? '收起导航摘要' : '展开导航摘要');
    toggle.title = toggle.getAttribute('aria-label');
  }
  for (const control of sidebar.querySelectorAll('.group-toggle')) {
    const fold = document.getElementById(control.getAttribute('aria-controls'));
    control.addEventListener('click', () => {
      const expanded = control.getAttribute('aria-expanded') !== 'true';
      control.setAttribute('aria-expanded', String(expanded));
      fold.inert = !expanded;
    });
  }
  toggle.addEventListener('click',() => setExpanded(!sidebar.classList.contains('digest-open')));
  document.addEventListener('click',event => {
    if (!event.target.closest('.digest-toggle, .group-toggle') && sidebar.classList.contains('digest-open')) setExpanded(false);
  });
  document.addEventListener('keydown',event => {
    if (event.key === 'Escape' && sidebar.classList.contains('digest-open')) {
      setExpanded(false); toggle.focus();
    }
  });
  matchMedia('(max-width:700px)').addEventListener('change',()=>setExpanded(false));
})();
