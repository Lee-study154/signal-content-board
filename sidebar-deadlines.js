(() => {
  const list = document.getElementById('sidebar-deadlines');
  if (!list) return;

  function render() {
    const today = Date.parse(relativeDay(0));
    const upcoming = calendarTasks()
      .filter(task => !task.done && Number.isFinite(Date.parse(task.end)))
      .sort((a, b) => a.end.localeCompare(b.end))
      .slice(0, 2);
    const rows = upcoming.map(({title, end}) => {
      // ISO dates represent local calendar days here. Compare day keys at UTC midnight to avoid DST drift.
      const days = (Date.parse(end) - today) / 86400000;
      const count = Math.abs(days);
      const duration = count + (count === 1 ? ' day' : ' days');
      const label = days < 0 ? duration + ' overdue' : days === 0 ? 'Due today' : 'Due in ' + duration;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'digest-deadline';
      button.dataset.deadline = end;
      button.title = title + ' · ' + end;
      const name = document.createElement('span');
      name.className = 'digest-title';
      name.textContent = title;
      const time = document.createElement('time');
      time.className = 'digest-countdown';
      time.dateTime = end;
      time.dataset.urgency = days < 0 ? 'late' : days <= 3 ? 'soon' : 'later';
      time.textContent = label;
      const date = document.createElement('span');
      date.className = 'digest-date';
      date.textContent = new Intl.DateTimeFormat('en-US', {
        month: 'short', day: 'numeric', timeZone: 'UTC'
      }).format(new Date(end));
      const timing = document.createElement('span');
      timing.className = 'digest-timing';
      timing.append(time, date);
      button.append(name, timing);
      return button;
    });
    list.replaceChildren(...rows);
    list.hidden = rows.length === 0;
  }

  list.addEventListener('click', event => {
    const button = event.target.closest('button[data-deadline]');
    if (!button) return;
    document.dispatchEvent(new CustomEvent('signal:calendar-day', {detail:{date:button.dataset.deadline}}));
    const heading = document.getElementById('selected-day');
    heading.tabIndex = -1;
    heading.scrollIntoView({block:'center', behavior:'instant'});
    heading.focus({preventScroll:true});
  });
  document.addEventListener('signal:calendar-change', render);
  render();
})();
