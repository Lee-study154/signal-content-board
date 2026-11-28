(() => {
  const panel = document.querySelector('.home-calendar');
  if (!panel) return;
  const monthFormat = new Intl.DateTimeFormat('en', {month:'long', year:'numeric'});
  const shortDate = new Intl.DateTimeFormat('en', {month:'short', day:'numeric', timeZone:'UTC'});
  const initial = new Date();
  let month = new Date(initial.getFullYear(), initial.getMonth(), 1, 12);
  let focusedDate = dateKey(initial);
  panel.innerHTML = `<header><h2 id="home-calendar-month" aria-live="polite"></h2><div class="mini-month-nav"><button type="button" data-home-today>Today</button><button type="button" data-home-month-step="-1" aria-label="Previous calendar month">‹</button><button type="button" data-home-month-step="1" aria-label="Next calendar month">›</button></div><button type="button" class="home-month-disclosure" aria-expanded="false" aria-controls="home-month-view">Show month +</button></header>
    <div class="home-planner-body"><div id="home-month-view"><div class="home-weekdays" aria-hidden="true"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div><div id="home-calendar-days" class="home-month-days" role="group" aria-label="Open a date in Calendar"></div></div>
    <section class="home-deadlines" aria-labelledby="home-deadlines-title"><div class="home-deadlines-heading"><h3 id="home-deadlines-title">Deadlines</h3><button type="button" data-home-manage aria-label="Manage tasks in Calendar">↗</button></div><div id="home-deadline-list"></div></section></div>
    <footer><button type="button" data-home-agenda>Today's agenda ↗</button><button type="button" data-home-add>+ Add task</button></footer>`;
  panel.classList.add('is-collapsed');
  const grid = panel.querySelector('#home-calendar-days');

  function renderDeadlines() {
    const today = Date.parse(relativeDay(0));
    const upcoming = calendarTasks().filter(task => !task.done && Number.isFinite(Date.parse(task.end)))
      .sort((a, b) => a.end.localeCompare(b.end)).slice(0, 2);
    const rows = upcoming.map(({title, end}) => {
      // Compare calendar keys at UTC midnight to keep countdowns stable across DST.
      const days = (Date.parse(end) - today) / 86400000;
      const duration = Math.abs(days) + (Math.abs(days) === 1 ? ' day' : ' days');
      const label = days < 0 ? duration + ' overdue' : days === 0 ? 'Due today' : 'Due in ' + duration;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'home-deadline';
      button.dataset.homeDeadline = end;
      button.title = title + ' · ' + end;
      const name = document.createElement('strong');
      name.textContent = title;
      const time = document.createElement('time');
      time.dateTime = end;
      time.dataset.urgency = days < 0 ? 'late' : days <= 3 ? 'soon' : 'later';
      time.textContent = label;
      const date = document.createElement('span');
      date.textContent = shortDate.format(new Date(end));
      button.append(name, time, date);
      return button;
    });
    const list = panel.querySelector('#home-deadline-list');
    list.replaceChildren(...rows);
    if (!rows.length) {
      const empty = document.createElement('p');
      empty.className = 'home-deadline-empty';
      empty.textContent = 'No upcoming tasks.';
      list.append(empty);
    }
  }

  function render() {
    const year = month.getFullYear(), monthNumber = month.getMonth();
    const lastDay = new Date(year, monthNumber + 1, 0).getDate();
    const offset = (month.getDay() + 6) % 7;
    const today = dateKey(new Date());
    if (!focusedDate.startsWith(dateKey(month).slice(0, 7))) focusedDate = dateKey(month);
    const days = document.createDocumentFragment();
    panel.querySelector('#home-calendar-month').textContent = monthFormat.format(month);
    for (let day = 1; day <= lastDay; day++) {
      const key = dateKey(new Date(year, monthNumber, day, 12));
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.homeDate = key;
      const counts = window.SignalCalendar.taskCounts(key);
      button.classList.toggle('has-task', counts.total > counts.done);
      button.setAttribute('aria-label', counts.total ? key + ', ' + counts.done + ' of ' + counts.total + ' tasks complete' : key);
      button.tabIndex = key === focusedDate ? 0 : -1;
      button.textContent = day;
      if (day === 1) button.style.gridColumnStart = offset + 1;
      if (key === today) button.setAttribute('aria-current', 'date');
      days.append(button);
    }
    grid.replaceChildren(days);
    renderDeadlines();
  }

  function openAgenda(date, addTask = false) {
    document.dispatchEvent(new CustomEvent('signal:calendar-day', {detail:{date}}));
    const target = document.getElementById(addTask ? 'todo-input' : 'selected-day');
    if (addTask) target.closest('details').open = true;
    target.tabIndex = addTask ? 0 : -1;
    target.scrollIntoView({block:'center', behavior:'instant'});
    target.focus({preventScroll:true});
  }
  panel.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.homeDate) openAgenda(button.dataset.homeDate);
    if (button.dataset.homeDeadline) openAgenda(button.dataset.homeDeadline);
    if (button.dataset.homeMonthStep) {
      month = new Date(month.getFullYear(), month.getMonth() + Number(button.dataset.homeMonthStep), 1, 12);
      render();
    }
    if (button.hasAttribute('data-home-today')) {
      const today = new Date();
      month = new Date(today.getFullYear(), today.getMonth(), 1, 12);
      focusedDate = dateKey(today);
      render();
    }
    if (button.hasAttribute('data-home-agenda') || button.hasAttribute('data-home-manage')) openAgenda(relativeDay(0));
    if (button.hasAttribute('data-home-add')) openAgenda(relativeDay(0), true);
    if (button.classList.contains('home-month-disclosure')) {
      const open = panel.classList.toggle('is-collapsed') === false;
      button.setAttribute('aria-expanded', String(open));
      button.textContent = open ? 'Hide month −' : 'Show month +';
    }
  });
  grid.addEventListener('keydown', event => {
    if (!event.target.dataset.homeDate || event.altKey || event.ctrlKey || event.metaKey) return;
    const date = new Date(event.target.dataset.homeDate + 'T12:00:00');
    const weekday = (date.getDay() + 6) % 7;
    const offset = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-7, ArrowDown:7, Home:-weekday, End:6-weekday}[event.key];
    if (offset === undefined) return;
    event.preventDefault();
    date.setDate(date.getDate() + offset);
    focusedDate = dateKey(date);
    month = new Date(date.getFullYear(), date.getMonth(), 1, 12);
    render();
    grid.querySelector('[tabindex="0"]').focus({preventScroll:true});
  });
  document.addEventListener('signal:calendar-change', render);
  render();
})();
