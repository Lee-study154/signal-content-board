let selectedDate = dateKey(new Date());
let calendarMonth = new Date(selectedDate + 'T12:00:00');
const notebookKey = 'signal-prototype-ideas';
const checklistPreview = new URLSearchParams(location.search).get('preview') === 'checklist';
const plannerPreview = new URLSearchParams(location.search).get('preview') === 'planner';
const sidebarDigestPreview = new URLSearchParams(location.search).get('preview') === 'sidebar-digest';
const inMemoryTasks = checklistPreview || sidebarDigestPreview;
let previewTasks = [
  ['内容采集', '核对 Folo 的原始出处', -2, true],
  ['内容采集', '整理 Horizon 的仓库链接', -1, true],
  ['内容采集', '补充本期简报的来源截图', -1, false],
  ['阅读收藏', '给组件资源补上主题标签', -1, true],
  ['阅读收藏', '试用保存的阅读工具', 0, false],
  ['阅读收藏', '回看界面动效视频', 0, false],
  ['简报复盘', '确认三条精选内容', -2, true],
  ['简报复盘', '写下下一期的选题', 0, false]
].map(([group,title,day,done]) => ({group,text:(done?'[x] ':'[ ] ')+title,date:relativeDay(day)}));
if (sidebarDigestPreview) {
  previewTasks = [
    {text:'[ ] 确认本期选题', date:relativeDay(-1)+'..'+relativeDay(0)},
    {text:'[ ] 交付界面初稿', date:relativeDay(2)}
  ];
}
function dateKey(date) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
}
function relativeDay(offset) {
  const day = new Date();
  day.setDate(day.getDate()+offset);
  return dateKey(day);
}
function ideaDate(idea) {
  const parts = String(idea.date).match(/^(\d{4})[年/.-](\d{1,2})[月/.-](\d{1,2})/);
  return parts ? [parts[1],parts[2].padStart(2,'0'),parts[3].padStart(2,'0')].join('-') : '';
}
function taskState(idea) { return /^\[( |x)\]\s/i.exec(idea.text); }
function taskCounts(date) {
  const tasks = ideas.filter(idea => taskState(idea) && calendarTaskRange(idea).start <= date && calendarTaskRange(idea).end >= date);
  return {total:tasks.length,done:tasks.filter(idea => taskState(idea)[1].toLowerCase() === 'x').length};
}
window.SignalCalendar = {taskCounts};
function pruneTasks() {
  const cutoff = relativeDay(-2);
  ideas = inMemoryTasks ? previewTasks : load(notebookKey, []);
  const retained = ideas.filter(idea => !taskState(idea) || !ideaDate(idea) || calendarTaskRange(idea).end >= cutoff);
  if (retained.length !== ideas.length) {
    ideas = retained;
    if (inMemoryTasks) previewTasks = retained;
    else store(notebookKey, ideas);
    document.dispatchEvent(new Event('signal:calendar-change'));
  }
}
const calendarSources = ['TikTok', 'X', 'GitHub', 'Websites', 'Direct'];
const visibleSources = new Set(calendarSources);
function indexDays() {
  const days = new Map();
  function add(date, entry) {
    if (!date) return;
    if (!days.has(date)) days.set(date, []);
    days.get(date).push(entry);
  }
  for (const resource of window.SignalSavedStore.getSnapshot().resources) {
    if (resource.origin !== 'shared' || !resource.createdAt) continue;
    const instant = new Date(resource.createdAt);
    if (Number.isNaN(instant.getTime())) continue;
    const date = resource.createdAt.length === 10 ? resource.createdAt : dateKey(instant);
    add(date, {resource, title:resource.title, platform:window.SignalSavedStore.platformFor(resource)});
  }
  for (const item of items) add(item.date, {item, title:item.title, platform:platformName(item.platform)});
  return days;
}
function selectDay(key) {
  const date = new Date(key+'T12:00:00');
  if (dateKey(date) !== key) return;
  if (selectedDate !== key) { $('#todo-input').value = ''; resetTaskDates(key); }
  selectedDate = key; calendarMonth = date;
  renderCalendar();
}
function renderChecklist() {
  const today = relativeDay(0);
  const start = relativeDay(-2);
  const rows = [];
  ideas.forEach((record, index) => {
    const state = taskState(record);
    const range = calendarTaskRange(record), date = range.end;
    if (!state || range.end < start || range.start > today) return;
    rows.push({index, date, done:state[1].toLowerCase() === 'x', title:record.text.slice(4),group:checklistPreview ? record.group || '个人待办' : '任务清单'});
  });
  rows.sort((a, b) => a.date.localeCompare(b.date));
  const completed = rows.filter(row => row.done).length;
  const overdue = rows.filter(row => !row.done && row.date < today).length;
  $('#todo-count').textContent = '共 ' + rows.length + ' 项，已完成 ' + completed + ' 项' + (overdue ? '，' + overdue + ' 项逾期' : '');
  $('#todo-progress').max = Math.max(1, rows.length);
  $('#todo-progress').value = completed;
  const groups = new Map();
  for (const row of rows) {
    if (!groups.has(row.group)) groups.set(row.group, []);
    groups.get(row.group).push(row);
  }
  const sections = [...groups.entries()].map(([name, tasks]) => {
    const finished = tasks.filter(task => task.done).length;
    const lines = tasks.map(({index, date, done, title}) => {
      const late = !done && date < today;
      const dueToday = !done && date === today;
      const stamp = date === today ? '今天' : date.slice(5).replace('-', '/');
      const status = late ? '逾期 · ' + stamp : dueToday ? '今天到期' : stamp;
      return '<div class="task-edit-checklist-row"><label class="todo-item '+(done ? 'done' : '')+'"><input type="checkbox" data-task-index="'+index+'" '+(done ? 'checked' : '')+'><span>'+escapeHtml(title)+'</span><time class="'+(late?'late':dueToday?'due':'')+'" datetime="'+date+'">'+status+'</time></label>'+taskEditButton(index,title)+'</div>';
    }).join('');
    return '<section class="checklist-group"><header><h3>'+escapeHtml(name)+'</h3><span>'+finished+' / '+tasks.length+' 已完成</span></header>'+lines+'</section>';
  });
  $('#todo-list').innerHTML = sections.join('') || '<p class="agenda-empty">近三天还没有待办。</p>';
}
function resetTaskDates(key) {
  $('#todo-end').setCustomValidity('');
  $('#todo-start').value = key;
  $('#todo-end').value = key;
  $('#todo-end').min = key;
}
const agendaDate = new Intl.DateTimeFormat('en-US', {weekday:'long', month:'short', day:'numeric'});
const agendaTime = new Intl.DateTimeFormat('en-US', {hour:'numeric', minute:'2-digit', hour12:true});
const taskDate = new Intl.DateTimeFormat('en-US', {month:'short', day:'numeric', year:'numeric'});
function renderSelectedDay(entries,tasks) {
  const covered = tasks.filter(task => task.start <= selectedDate && task.end >= selectedDate);
  $('#selected-day').textContent = agendaDate.format(new Date(selectedDate+'T12:00:00'));
  const count = entries.length + covered.length;
  $('#selected-total').textContent = count + (count === 1 ? ' event' : ' events');
  $('#calendar-agenda-shortcut').textContent = selectedDate.slice(5).replace('-', '/') + ' · ' + count + ' 项议程 ↓';
  $('#calendar-agenda-shortcut').setAttribute('aria-label', '查看 ' + selectedDate + ' 的 ' + count + ' 项议程');
  $('#selected-tasks').innerHTML = covered.map(({title,start,end,done,index}) => {
    const stamp = taskDate.formatRange(new Date(start+'T12:00:00'),new Date(end+'T12:00:00'));
    const task = index === undefined ? '<span class="sample-task">示例</span>' : '<input type="checkbox" data-task-index="'+index+'" '+(done?'checked':'')+' aria-label="'+escapeHtml(title)+'">';
    return '<div class="day-task-row"><span class="agenda-when">All day</span><span class="planner-copy"><strong>'+escapeHtml(title)+'</strong><small>Task · '+stamp+'</small></span>'+(index === undefined ? '' : taskEditButton(index,title))+task+'</div>';
  }).join('');
  $('#day-content').innerHTML = entries.map(({item, resource, platform, title}) => {
    const attr = item ? 'data-detail="'+escapeHtml(item.id)+'"' : 'data-saved-resource="'+escapeHtml(resource.id)+'"';
    const when = item ? item.type : resource.createdAt.includes('T') ? agendaTime.format(new Date(resource.createdAt)) : 'Shared';
    const source = item ? displaySource(item) : '';
    const attribution = source.startsWith(platform+' · ') ? source.slice(platform.length+3) : source === platform ? '' : source;
    const caption = [attribution, item ? item.type : '主动分享'].filter(Boolean).join(' · ');
    return '<div class="day-update-row" data-source="'+escapeHtml(platform)+'"><span class="agenda-when">'+escapeHtml(when)+'</span><button class="day-update" '+attr+'><span class="planner-copy"><strong>'+escapeHtml(title)+'</strong><small class="agenda-source">'+calendarPostIcon(platform)+'<span>'+escapeHtml(caption)+'</span></small></span></button>'+sourcePreview((item || resource).url, true, item || resource)+(item?favoriteButton(item):'')+'</div>';
  }).join('') || (covered.length ? '' : '<p class="agenda-empty">这一天没有收录内容或待办。</p>');
  $('#todo-end').min = $('#todo-start').value;
}
function renderCalendar() {
  pruneTasks();
  const allDays = indexDays();
  const days = new Map([...allDays].map(([date,entries]) => [date,entries.filter(entry => visibleSources.has(entry.platform))]));
  const daySources = new Set((allDays.get(selectedDate) || []).map(entry => entry.platform));
  $('#planner-sources').innerHTML = calendarSources.filter(name => daySources.has(name)).map(name => '<label data-source="'+name+'"><input type="checkbox" value="'+name+'" '+(visibleSources.has(name)?'checked':'')+'><span class="filter-origin" aria-hidden="true">'+calendarPostIcon(name)+'</span><span>'+name+'</span></label>').join('');
  $('#planner-sources').hidden = daySources.size === 0;
  const year=calendarMonth.getFullYear(), month=calendarMonth.getMonth();
  $('#calendar-month').textContent = calendarMonth.toLocaleDateString('en-US',{month:'long',year:'numeric'});
  const monthKey = dateKey(calendarMonth).slice(0,7);
  const monthEntries = [...days].filter(([key]) => key.startsWith(monthKey)).flatMap(([,entries]) => entries);
  const sharedCount = monthEntries.filter(entry => entry.resource).length;
  $('#calendar-summary').textContent = (plannerPreview?'日历示例 · ':'')+sharedCount+' 条分享 · '+(monthEntries.length-sharedCount)+' 条精选内容';
  const start = new Date(year, month, 1, 12);
  const mondayOffset = (start.getDay() + 6) % 7;
  const weekCount = Math.ceil((mondayOffset + new Date(year, month + 1, 0).getDate()) / 7);
  start.setDate(1 - mondayOffset);
  const tasks = calendarTasks();
  $('#month-grid').innerHTML = Array.from({length:weekCount},(_,week) => {
    const dates = Array.from({length:7},(_,day) => {
      const date = new Date(start); date.setDate(start.getDate()+week*7+day); return date;
    });
    return calendarWeek(dates, month, days, tasks);
  }).join('');
  renderSelectedDay(days.get(selectedDate) || [],tasks);
  renderChecklist();
}
function saveNotes() {
  if (!inMemoryTasks) store(notebookKey, ideas);
  renderCalendar();
  document.dispatchEvent(new Event('signal:calendar-change'));
}
function setupCalendar() {
  const shortcut = document.createElement('button');
  shortcut.id = 'calendar-agenda-shortcut';
  shortcut.type = 'button';
  shortcut.setAttribute('aria-controls', 'selected-day');
  $('.month-heading').append(shortcut);
  $('#selected-day').tabIndex = -1;
  shortcut.addEventListener('click', () => {
    $('.planner-agenda').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block:'start'});
    $('#selected-day').focus({preventScroll:true});
  });
  resetTaskDates(selectedDate);
  $('#todo-start').addEventListener('change', () => {
    const start = $('#todo-start').value;
    $('#todo-end').min = start;
    if (!$('#todo-end').value || $('#todo-end').value < start) $('#todo-end').value = start;
  });
  $('#planner-sources').addEventListener('change', event => {
    const input = event.target;
    if (input.checked) visibleSources.add(input.value); else visibleSources.delete(input.value);
    renderCalendar();
    $('#planner-sources input[value="'+CSS.escape(input.value)+'"]')?.focus({preventScroll:true});
  });
  document.addEventListener('signal:saved-change', () => {
    if (page === 'calendar') {
      const active = document.activeElement;
      renderCalendar();
      if (active?.dataset.save) $('#day-content [data-save="'+CSS.escape(active.dataset.save)+'"]')?.focus({preventScroll:true});
      if (active?.dataset.date) $('#month-grid .selected')?.focus({preventScroll:true});
    }
  });
  $('#month-grid').addEventListener('keydown', event => {
    const date = new Date(selectedDate+'T12:00:00');
    const weekday = (date.getDay() + 6) % 7;
    const offset = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-7, ArrowDown:7, Home:-weekday, End:6-weekday}[event.key];
    if (offset === undefined) return;
    event.preventDefault();
    date.setDate(date.getDate()+offset);
    selectDay(dateKey(date));
    $('#month-grid .selected').focus({preventScroll:true});
  });
  document.addEventListener('signal:calendar-day',event=>{
    if (!event.detail?.date) return;
    go('calendar'); selectDay(event.detail.date);
  });
  $('#calendar-page').addEventListener('click',event=>{
    const edit=event.target.closest('[data-task-edit]');
    if (edit) { openTaskEditor(edit); return; }
    const day=event.target.closest('[data-date]');
    if (day) {
      selectDay(day.dataset.date);
      $('#month-grid .selected').focus({preventScroll:true});
    }
    const step=event.target.closest('[data-month-step]');
    if (step) selectDay(dateKey(new Date(calendarMonth.getFullYear(),calendarMonth.getMonth()+Number(step.dataset.monthStep),1,12)));
    if (event.target.closest('#calendar-today')) selectDay(relativeDay(0));
  });
  $('#todo-form').addEventListener('input', () => $('#todo-end').setCustomValidity(''));
  $('#todo-form').addEventListener('submit', event => {
    event.preventDefault();
    const input = $('#todo-input');
    const text = input.value.trim();
    const start = $('#todo-start').value, end = $('#todo-end').value;
    if (!text || !start || !end || end < start) return;
    if (end < relativeDay(-2)) { $('#todo-end').setCustomValidity('结束日期须在近三天或未来。'); $('#todo-end').reportValidity(); return; }
    pruneTasks();
    ideas.unshift({text:'[ ] '+text,date:start === end ? start : start+'..'+end});
    selectedDate = start; calendarMonth = new Date(start+'T12:00:00');
    saveNotes(); resetTaskDates(start); input.value=''; input.focus();
  });
  $('#calendar-page').addEventListener('change',event=>{
    const checkbox=event.target.closest('[data-task-index]');
    if (!checkbox) return;
    const index = Number(checkbox.dataset.taskIndex), record = ideas[index];
    if (!record) return;
    const container = checkbox.closest('#selected-tasks, #todo-list');
    pruneTasks();
    const matches = entry => entry?.date===record.date && entry.text===record.text;
    const current = matches(ideas[index]) ? index : ideas.findIndex(matches);
    if (current >= 0) {
      ideas[current].text=ideas[current].text.replace(/^\[( |x)\]/i,checkbox.checked?'[x]':'[ ]');
      saveNotes();
      container?.querySelector('[data-task-index="'+current+'"]')?.focus({preventScroll:true});
    }
  });
  window.addEventListener('storage',event=>{ if (event.key===notebookKey || event.key===null) { renderCalendar(); document.dispatchEvent(new Event('signal:calendar-change')); } });
  function scheduleRollover() {
    const tomorrow = new Date(); tomorrow.setHours(24,0,0,0);
    setTimeout(()=>{renderCalendar();document.dispatchEvent(new Event('signal:calendar-change'));scheduleRollover();},tomorrow.getTime()-Date.now()+100);
  }
  scheduleRollover();
  $('.exit-checklist-preview').hidden = !checklistPreview;
  if (checklistPreview || new URLSearchParams(location.search).get('view') === 'calendar') go('calendar');
}
