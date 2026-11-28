/* Lay out a Monday–Sunday row, clipping each inclusive task range to this week. */
function calendarTaskRange(record) {
  const [first, last] = String(record.date || '').split('..');
  const start = ideaDate({date:first});
  const end = last ? ideaDate({date:last}) : start;
  return {start, end: end >= start ? end : start};
}
function calendarTasks() {
  const records = ideas.map((record,index) => ({record,index}));
  if (plannerPreview) {
    records.push({record:{date:'2026-11-18..2026-11-20',text:'[ ] 整理本期设计案例'}},
      {record:{date:'2026-11-20..2026-11-23',text:'[ ] 试用开源阅读工具'}});
  }
  return records.flatMap(({record,index}) => {
    const state = taskState(record);
    if (!state) return [];
    const range = calendarTaskRange(record);
    return range.start ? [{...range,index,title:record.text.slice(4),done:state[1].toLowerCase()==='x'}] : [];
  });
}
function calendarPostIcon(platform) {
  const icon = platform === 'Direct' ? outlineIcon('<path d="M4 5h16v11H8l-4 4z"/>') : platformIcon(platform);
  return '<span class="post-origin" aria-label="'+escapeHtml(platform)+'">'+icon+'</span>';
}
const calendarShareTime = new Intl.DateTimeFormat('zh-CN', {hour:'2-digit', minute:'2-digit', hourCycle:'h23'});
function calendarPostRow({item, resource, title, platform}) {
  let label = '', context = platform;
  if (item) {
    const source = displaySource(item);
    const prefix = platform+' · ';
    label = source.startsWith(prefix) ? source.slice(prefix.length) : source;
    if (label === 'GitHub') {
      const url = URL.canParse(item.url) ? new URL(item.url) : null;
      label = url?.hostname === 'github.com' ? url.pathname.split('/')[1] : '';
    }
    if (label === platform) label = '';
  } else if (resource?.createdAt.includes('T')) {
    label = calendarShareTime.format(new Date(resource.createdAt));
    context += ' · 收录于 '+label;
  }
  const tooltip = [title, context, item && label].filter(Boolean).join(' · ');
  return '<span class="month-entry" data-source="'+escapeHtml(platform)+'" title="'+escapeHtml(tooltip)+'">'+calendarPostIcon(platform)+'</span>';
}
function calendarWeek(dates, month, days, tasks) {
  const keys = dates.map(dateKey), first = keys[0], last = keys[6];
  const weekTasks = tasks.filter(task => task.start <= last && task.end >= first)
    .sort((a,b) => a.start.localeCompare(b.start) || b.end.localeCompare(a.end));
  const laneEnds = [], laneCounts = Array(7).fill(0), hidden = Array(7).fill(0);
  const bars = weekTasks.map(task => {
    const start = task.start <= first ? 0 : keys.indexOf(task.start);
    const end = task.end >= last ? 6 : keys.indexOf(task.end);
    let lane = laneEnds.findIndex(previous => previous < start);
    if (lane < 0) lane = laneEnds.length;
    laneEnds[lane] = end;
    for (let i=start; i<=end; i++) {
      if (lane < 2) laneCounts[i] = Math.max(laneCounts[i],lane+1);
      else hidden[i]++;
    }
    if (lane >= 2) return '';
    const classes = ['range-bar', task.start < first ? 'from-previous' : '', task.end > last ? 'to-next' : '', task.done ? 'done' : ''].join(' ');
    return '<span aria-hidden="true" class="'+classes+'" style="grid-column:'+(start+1)+' / '+(end+2)+';grid-row:'+(lane+1)+'">'+escapeHtml(task.title)+'</span>';
  }).join('');
  const cells = dates.map((date,index) => {
    const key = keys[index], active = key === selectedDate, entries = days.get(key) || [];
    const count = Math.min(entries.length, Math.max(1,3-laneCounts[index]),2);
    const more = hidden[index]+entries.length-count;
    const names = weekTasks.filter(task=>task.start <= key && task.end >= key).map(task=>task.title);
    const rows = entries.slice(0,count).map(calendarPostRow).join('');
    const label = [key,names.length+' 项待办',entries.length+' 条内容',...names,...entries.slice(0,count).map(entry=>entry.title+' · '+entry.platform)].join('，');
    return '<button type="button" class="calendar-day '+(date.getMonth()===month?'':'outside')+' '+(active?'selected':'')+' '+(key===relativeDay(0)?'today':'')+'" data-date="'+key+'" aria-label="'+escapeHtml(label)+'" tabindex="'+(active?0:-1)+'" aria-pressed="'+active+'"><span class="day-number">'+date.getDate()+'</span><span class="month-previews" style="--lanes:'+laneCounts[index]+'">'+rows+(more?'<span class="month-overflow">+'+more+'</span>':'')+'</span></button>';
  }).join('');
  return '<div class="calendar-week">'+cells+'<div class="range-tracks">'+bars+'</div></div>';
}
