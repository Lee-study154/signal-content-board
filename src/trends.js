(() => {
  const dayLength = 86400000;
  let selectedTopic = '';
  let selectedDay = '';
  let selectedPlatform = '';
  let showAll = false;

  function validDay(value) {
    const day = String(value ?? '').match(/^\d{4}-\d{2}-\d{2}(?=T|$)/)?.[0];
    const time = Date.parse(`${day}T00:00:00Z`);
    return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === day ? day : '';
  }

  function snapshot() {
    const end = validDay(window.SIGNAL_DEMO.asOf);
    if (!end) return null;
    const endTime = Date.parse(`${end}T00:00:00Z`);
    const days = Array.from({length: 7}, (_, index) => new Date(endTime - (6 - index) * dayLength).toISOString().slice(0, 10));
    const weekly = items.filter(item => {
      const day = validDay(item.date);
      return day && day >= days[0] && day <= end;
    });
    const topics = new Map();
    weekly.forEach(item => {
      const tags = Array.isArray(item.tags) ? item.tags.filter(tag => typeof tag === 'string' && tag.trim()).map(tag => tag.trim()) : [];
      new Set(tags).forEach(tag => {
        if (!topics.has(tag)) topics.set(tag, {name: tag, items: [], platforms: new Set()});
        const topic = topics.get(tag);
        topic.items.push(item);
        if (item.platform) topic.platforms.add(item.platform);
      });
    });
    return {days, weekly, topics: [...topics.values()].sort((a, b) => b.items.length - a.items.length || a.name.localeCompare(b.name, 'zh-CN'))};
  }

  function periodLabel(days) {
    const start = days[0].replaceAll('-', '/');
    const end = days[6].slice(days[0].slice(0, 4) === days[6].slice(0, 4) ? 5 : 0).replaceAll('-', '/');
    return `${start}–${end}`;
  }

  function topicButton(topic) {
    const name = escapeHtml(topic.name);
    return `<button type="button" class="weekly-topic" data-trend-topic="${name}" aria-pressed="${selectedTopic === topic.name}" aria-controls="weekly-topic-content">
      <span class="weekly-topic-label"><strong>${name}</strong><small>${topic.platforms.size} 个平台</small></span><span class="weekly-topic-count">${topic.items.length}<small>条</small></span>
    </button>`;
  }

  function topicContext(topic, data) {
    const count = days => topic.items.filter(item => days.includes(validDay(item.date))).length;
    const first = count(data.days.slice(0, 3)), last = count(data.days.slice(4));
    const difference = Math.abs(last - first);
    const direction = last === first ? 'flat' : last > first ? 'up' : 'down';
    const change = direction === 'flat' ? 'No change' : `${difference} ${direction === 'up' ? 'more' : 'fewer'} ${difference === 1 ? 'post' : 'posts'}`;
    const label = days => `${days[0].slice(5).replace('-', '/')}–${days.at(-1).slice(5).replace('-', '/')}`;
    const period = (days, total) => `<span class="weekly-period"><span>${label(days)}</span><b>${total} ${total === 1 ? 'post' : 'posts'}</b></span>`;
    const related = data.topics.filter(other => other.name !== topic.name)
      .map(other => ({...other, shared: other.items.filter(item => topic.items.includes(item)).length}))
      .filter(other => other.shared).sort((a, b) => b.shared - a.shared).slice(0, 3);
    return `<div class="weekly-insight" data-direction="${direction}"><p><strong class="weekly-change">${change}</strong><span class="weekly-period-comparison" aria-label="首三天与末三天内容数量对比">${period(data.days.slice(0, 3), first)}<span class="weekly-period-arrow" aria-hidden="true">→</span>${period(data.days.slice(4), last)}</span></p>
      ${related.length ? `<div class="weekly-related"><span>相关主题</span>${related.map(other => `<button type="button" data-trend-topic="${escapeHtml(other.name)}" aria-label="查看${escapeHtml(other.name)}，与当前主题共有${other.shared}条内容">${escapeHtml(other.name)} <span>${other.shared}</span></button>`).join('')}</div>` : ''}</div>`;
  }

  function chart(topic, days) {
    const values = days.map(day => topic.items.filter(item => validDay(item.date) === day).length);
    const maximum = Math.max(2, ...values);
    const middle = Math.ceil(maximum / 2);
    const pointY = value => 184 - value / maximum * 152;
    const points = values.map((value, index) => [50 + index * 100, pointY(value)]);
    const curve = points.slice(1).reduce((path, point, index) => {
      const previous = points[index];
      const middleX = (previous[0] + point[0]) / 2;
      return `${path} C${middleX},${previous[1]} ${middleX},${point[1]} ${point.join(',')}`;
    }, `M${points[0].join(',')}`);
    return `<section class="weekly-activity" aria-labelledby="weekly-activity-title">
      <header><h3 id="weekly-activity-title">七天内容分布</h3><span class="weekly-chart-legend">每日内容</span></header>
      <div class="weekly-chart">
        <div class="weekly-chart-axis" aria-hidden="true">${[maximum, middle, 0].map(value => `<span style="top:${pointY(value)}px">${value}</span>`).join('')}</div>
        <div class="weekly-chart-plot">
          <svg class="weekly-chart-line" viewBox="0 0 700 208" preserveAspectRatio="none" aria-hidden="true">
            <defs><linearGradient id="weekly-area-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="currentColor" stop-opacity=".18"/><stop offset="100%" stop-color="currentColor" stop-opacity=".015"/></linearGradient></defs>
            ${[maximum, middle, 0].map(value => `<line class="weekly-chart-guide" x1="0" x2="700" y1="${pointY(value)}" y2="${pointY(value)}"/>`).join('')}
            <path class="weekly-chart-area" d="${curve} L650,184 L50,184 Z"/>
            <path class="weekly-chart-stroke" d="${curve}"/>
          </svg>
          <div class="weekly-chart-days" role="group" aria-label="按日期筛选${escapeHtml(topic.name)}内容">
            ${days.map((day, index) => `<button type="button" class="weekly-day" data-trend-day="${day}" aria-pressed="${selectedDay === day}" aria-controls="weekly-resources" aria-label="${day}，${values[index]} 条内容，按日期筛选" style="--point-top:${pointY(values[index])}px;--tooltip-top:${pointY(values[index]) < 75 ? pointY(values[index]) + 18 : pointY(values[index]) - 72}px">
              <span class="weekly-chart-cursor" aria-hidden="true"></span><span class="weekly-chart-marker" aria-hidden="true"></span><span class="weekly-chart-value" aria-hidden="true"><span>${day.slice(5).replace('-', '/')}</span><strong>${values[index]} 条内容</strong></span><span class="weekly-chart-date">${day.slice(5).replace('-', '/')}</span>
            </button>`).join('')}
          </div>
        </div>
      </div>
    </section>`;
  }

  function priority(item) {
    if (saved.includes(item.id)) return -1;
    const briefIndex = briefItemIds.indexOf(item.id);
    return briefIndex < 0 ? briefItemIds.length : briefIndex;
  }

  function resource(item) {
    const context = [saved.includes(item.id) ? '已收藏，优先回看' : '', briefItemIds.includes(item.id) ? '三天简报精选' : ''].filter(Boolean);
    if (!context.length) context.push(`延伸「${selectedTopic}」主题`);
    return `<li class="weekly-resource">
      <div class="weekly-resource-meta"><span class="platform-icon">${platformIcon(item.platform)}</span><span>${escapeHtml(displaySource(item))}</span><time datetime="${escapeHtml(item.date)}">${escapeHtml(validDay(item.date).slice(5).replace('-', '/'))}</time>${favoriteButton(item)}</div>
      ${sourcePreview(item.url, true, item)}<h4><button type="button" data-detail="${escapeHtml(item.id)}">${escapeHtml(item.title)}</button></h4>
      <p>${escapeHtml(item.summary_zh)}</p>${context.length ? `<small class="weekly-resource-context">${context.join(' · ')}</small>` : ''}
    </li>`;
  }

  function resources(topic) {
    const candidates = topic.items.filter(item => (!selectedDay || validDay(item.date) === selectedDay) && (!selectedPlatform || item.platform === selectedPlatform))
      .sort((a, b) => priority(a) - priority(b) || b.date.localeCompare(a.date) || String(a.id).localeCompare(String(b.id)));
    const active = document.activeElement;
    const focusedId = active?.getAttribute('data-save') || active?.getAttribute('data-detail');
    if (focusedId && !selectedDay && candidates.some(item => item.id === focusedId) && !candidates.slice(0, 3).some(item => item.id === focusedId)) showAll = true;
    const visible = selectedDay || showAll ? candidates : candidates.slice(0, 3);
    const title = selectedDay ? `${selectedDay.slice(5).replace('-', '/')} 的内容` : showAll ? '全部主题内容' : '值得回看';
    return `<section class="weekly-resources" id="weekly-resources" aria-labelledby="weekly-resources-title">
      <header><h3 id="weekly-resources-title">${title} <span>${candidates.length} 条</span></h3>
        ${selectedDay ? '<button type="button" class="weekly-text-button" data-trend-reset>查看整周</button>' : ''}</header>
      <div class="weekly-resource-filters" role="group" aria-label="按来源筛选回看内容">${['', ...topic.platforms].map(platform => `<button type="button" data-trend-platform="${escapeHtml(platform)}" aria-pressed="${selectedPlatform === platform}">${platform ? escapeHtml(platformName(platform)) : '全部来源'}</button>`).join('')}</div>
      ${!selectedDay && !showAll ? '<p class="weekly-selection-note">收藏与简报优先，按更新日期补齐 3 条。</p>' : ''}
      ${visible.length ? `<ul>${visible.map(resource).join('')}</ul>` : '<div class="weekly-empty">当前日期与来源下暂无内容。可切换来源、日期，或查看整周。</div>'}
      ${!selectedDay && candidates.length > 3 ? `<button type="button" class="weekly-more" data-trend-expand aria-expanded="${showAll}" aria-controls="weekly-resources">${showAll ? '收起内容' : `查看全部 ${candidates.length} 条`}<span aria-hidden="true">${showAll ? '↑' : '↓'}</span></button>` : ''}
    </section>`;
  }

  function render(animateTopic = false) {
    const root = document.querySelector('#trends-page');
    if (!root) return;
    const active = root.contains(document.activeElement) ? document.activeElement : null;
    const topicScroller = root.querySelector('.weekly-topic-list');
    const topicScrollLeft = topicScroller?.scrollLeft ?? 0;
    const focusAttribute = active?.getAttributeNames().find(name => name.startsWith('data-trend-') || ['data-save', 'data-detail'].includes(name));
    const focusValue = focusAttribute ? active.getAttribute(focusAttribute) : '';
    const data = snapshot();
    if (!data) {
      root.innerHTML = '<div class="weekly-empty">快照日期不可用，暂时无法整理一周主题。</div>';
      return;
    }
    if (!data.topics.some(topic => topic.name === selectedTopic)) {
      selectedTopic = data.topics[0]?.name || '';
      selectedDay = '';
      selectedPlatform = '';
      showAll = false;
    }
    if (!data.days.includes(selectedDay)) selectedDay = '';
    const topic = data.topics.find(value => value.name === selectedTopic);
    root.innerHTML = `<div class="weekly-snapshot"><p>本期回顾 <time datetime="${data.days[6]}">${periodLabel(data.days)}</time></p><span>${data.weekly.length} 条内容 · ${data.topics.length} 个主题</span></div>
      ${topic ? `<div class="weekly-layout">
        <aside class="weekly-topics card${animateTopic ? ' is-switching' : ''}" aria-labelledby="weekly-topics-title"><h2 id="weekly-topics-title">一周主题 <span>${data.topics.length} 个</span></h2><div class="weekly-topic-list" role="group" aria-label="选择回顾主题">${data.topics.map(topicButton).join('')}</div></aside>
        <section class="weekly-content card${animateTopic ? ' is-switching' : ''}" id="weekly-topic-content" aria-labelledby="weekly-topic-title">
          <header class="weekly-topic-heading"><h2 id="weekly-topic-title">${escapeHtml(topic.name)}</h2><p>过去七天的内容变化与值得回看的更新。</p></header>
          <dl class="weekly-metrics"><div><dt>主题内容</dt><dd>${topic.items.length}<span>条</span></dd></div><div><dt>活跃天数</dt><dd>${new Set(topic.items.map(item => validDay(item.date))).size}<span>/ 7 天</span></dd></div><div><dt>覆盖平台</dt><dd>${topic.platforms.size}<span>个</span></dd></div></dl>
          ${chart(topic, data.days)}${topicContext(topic, data)}${resources(topic)}
        </section></div>` : '<div class="weekly-empty">这七天暂无主题内容。</div>'}`;
    if (focusAttribute) {
      [...root.querySelectorAll(`[${focusAttribute}]`)].find(button => button.getAttribute(focusAttribute) === focusValue)?.focus({preventScroll: true});
    }
    const nextTopicScroller = root.querySelector('.weekly-topic-list');
    if (nextTopicScroller) nextTopicScroller.scrollLeft = topicScrollLeft;
  }

  document.addEventListener('click', event => {
    const control = event.target.closest('[data-trend-topic], [data-trend-day], [data-trend-platform], [data-trend-reset], [data-trend-expand]');
    if (!control || !control.closest('#trends-page')) return;
    const topicChanged = control.hasAttribute('data-trend-topic') && selectedTopic !== control.dataset.trendTopic;
    if (control.hasAttribute('data-trend-topic')) {
      selectedTopic = control.dataset.trendTopic;
      selectedDay = '';
      selectedPlatform = '';
      showAll = false;
    }
    if (control.hasAttribute('data-trend-platform')) { selectedPlatform = control.dataset.trendPlatform; showAll = false; }
    if (control.hasAttribute('data-trend-day')) selectedDay = selectedDay === control.dataset.trendDay ? '' : control.dataset.trendDay;
    if (control.hasAttribute('data-trend-reset')) selectedDay = '';
    if (control.hasAttribute('data-trend-expand')) showAll = !showAll;
    const focusAttribute = control.hasAttribute('data-trend-reset') ? 'data-trend-day' : control.getAttributeNames().find(name => name.startsWith('data-trend-'));
    const focusValue = control.hasAttribute('data-trend-reset') ? '' : control.getAttribute(focusAttribute);
    render(topicChanged);
    const root = document.querySelector('#trends-page');
    const nextFocus = [...root.querySelectorAll(`[${focusAttribute}]`)].find(button => !focusValue || button.getAttribute(focusAttribute) === focusValue);
    nextFocus?.focus({preventScroll: true});
  });

  document.addEventListener('keydown', event => {
    const control = event.target.closest('#trends-page [data-trend-day]');
    if (!control || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const days = [...control.parentElement.children];
    const step = event.key === 'ArrowLeft' ? -1 : 1;
    let index = Math.max(0, Math.min(days.length - 1, days.indexOf(control) + step));
    if (event.key === 'Home') index = 0;
    if (event.key === 'End') index = days.length - 1;
    event.preventDefault();
    days[index].focus({preventScroll: true});
  });

  window.SignalTrends = {render};
})();
