const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = vm.createContext({
  dateKey: date => date.toISOString().slice(0, 10),
  relativeDay: () => '2026-12-02',
  selectedDate: '2026-12-01',
  escapeHtml: value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;'),
  platformIcon: () => ''
});
vm.runInContext(fs.readFileSync(path.join(__dirname, 'calendar-grid.js'), 'utf8'), context);

function renderWeek(monday, tasks, entries = new Map()) {
  const dates = Array.from({ length: 7 }, (_, day) => {
    const date = new Date(monday + 'T12:00:00Z');
    date.setUTCDate(date.getUTCDate() + day);
    return date;
  });
  return context.calendarWeek(dates, dates[3].getMonth(), entries, tasks);
}

function bars(html) {
  return Array.from(html.matchAll(/<span aria-hidden="true" class="range-bar [^"]*" style="grid-column:(\d+) \/ (\d+);grid-row:(\d+)">([^<]+)<\/span>/g),
    ([, start, end, row, title]) => ({ start: Number(start), end: Number(end), row: Number(row), title }));
}

test('overlapping multi-day and one-day tasks each keep a visible lane', () => {
  const tasks = [
    { start: '2026-12-01', end: '2026-12-03', title: 'Intro' },
    { start: '2026-12-01', end: '2026-12-01', title: 'Preview' },
    { start: '2026-12-01', end: '2026-12-03', title: 'Layout' },
    { start: '2026-12-04', end: '2026-12-04', title: 'Review' }
  ];
  const entries = new Map([['2026-12-01', [{ title: 'Repository', platform: 'GitHub' }]]]);
  const html = renderWeek('2026-11-30', tasks, entries);
  assert.deepEqual(bars(html), [
    { start: 2, end: 5, row: 1, title: 'Intro' },
    { start: 2, end: 5, row: 2, title: 'Layout' },
    { start: 2, end: 3, row: 3, title: 'Preview' },
    { start: 5, end: 6, row: 1, title: 'Review' }
  ]);
  assert.match(html, /--lanes:3"><span class="month-entry"/);
  assert.doesNotMatch(html, /class="month-overflow"/);
});

test('range bars continue across month and week boundaries, including a stack of six', () => {
  const tasks = Array.from({ length: 6 }, (_, i) => ({
    start: '2026-11-29', end: '2026-12-01', title: 'Work ' + i
  }));
  for (const [monday, start, end] of [['2026-11-23', 7, 8], ['2026-11-30', 1, 3]]) {
    const html = renderWeek(monday, tasks);
    assert.deepEqual(bars(html), tasks.map((task, i) => ({ start, end, row: i + 1, title: task.title })));
    assert.match(html, /--lanes:6"/);
  }
});
