const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');

function calendar(records) {
  const elements = new Map();
  const ctx = vm.createContext({
    window: {}, location: { search: '' }, URLSearchParams, Intl, records,
    escapeHtml: String,
    $: key => {
      if (!elements.has(key)) elements.set(key, {setAttribute() {}});
      return elements.get(key);
    }
  });
  const run = code => vm.runInContext(code, ctx);
  for (const name of ['calendar-grid.js', 'calendar.js', 'calendar-task-edit.js']) {
    run(readFileSync(__dirname + '/' + name, 'utf8'));
  }
  run('let ideas = records');
  return { run, elements };
}

test('agenda and checklist offer edit buttons only for stored tasks', () => {
  const { run, elements } = calendar([{ text: '[ ] One', date: '' }]);
  run(`ideas[0].date = selectedDate;
    renderSelectedDay([], [...calendarTasks(), {title:'Preview',start:selectedDate,end:selectedDate}]);
    renderChecklist();`);
  for (const key of ['#selected-tasks', '#todo-list']) {
    assert.deepEqual(elements.get(key).innerHTML.match(/data-task-edit="[0-9]+"/g), ['data-task-edit="0"']);
  }
});

test('edits find the original task after another insertion and preserve its latest completion status and metadata', () => {
  const {run}=calendar([{text:'[ ] One',date:'2026-12-02',group:'Work',id:'existing'}]);
  run('const target = identifyTaskForEdit(ideas, 0)');
  run("ideas.unshift({text:'[ ] Other',date:'2026-12-02'}); ideas[1].text = '[x] One'");
  assert.equal(run('locateTaskForEdit(ideas,target)'),1);
  run("ideas[1] = editedTaskRecord(ideas[1],'Renamed','2026-12-03','2026-12-04')");
  assert.deepEqual(JSON.parse(run('JSON.stringify(ideas[1])')), {
    text:'[x] Renamed',date:'2026-12-03..2026-12-04',group:'Work',id:'existing'
  });
  assert.equal(run('locateTaskForEdit(ideas,target)'),-1);
});

test('indistinguishable old tasks retain their position and ambiguous stale drafts cannot overwrite a sibling', () => {
  const {run}=calendar(Array.from({length:2},()=>({text:'[ ] Same',date:'2026-12-02'})));
  run('const target = identifyTaskForEdit(ideas, 1)');
  assert.equal(run('locateTaskForEdit(ideas,target)'),1);
  run('ideas.shift()');
  assert.equal(run('locateTaskForEdit(ideas,target)'),-1);
});
