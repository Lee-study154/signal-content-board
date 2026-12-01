/* Legacy tasks have no required ID. Keep duplicate occurrences distinct when resolving a draft. */
function taskEditIdentity(record) {
  return JSON.stringify({...record, text:record.text.replace(/^\[[ x]\]\s/i, '')});
}
function matchingTaskIndices(records, identity) {
  return records.flatMap((record, index) =>
    taskState(record) && taskEditIdentity(record) === identity ? [index] : []);
}
function identifyTaskForEdit(records, index) {
  const identity = taskEditIdentity(records[index]);
  const matches = matchingTaskIndices(records, identity);
  return {identity, occurrence:matches.indexOf(index), count:matches.length};
}
function locateTaskForEdit(records, target) {
  const matches = matchingTaskIndices(records, target.identity);
  return matches.length === target.count ? matches[target.occurrence] : -1;
}
function editedTaskRecord(record, title, start, end) {
  return {...record, text:taskState(record)[0] + title, date:start === end ? start : start + '..' + end};
}
function taskEditButton(index, title) {
  return '<button type="button" class="task-edit-button" data-task-edit="'+index+'" aria-label="编辑待办：'+escapeHtml(title)+'">编辑</button>';
}
function openTaskEditor(trigger) {
  const index = Number(trigger.dataset.taskEdit), record = ideas[index];
  if (!record || !taskState(record)) return;
  const target = identifyTaskForEdit(ideas, index);
  const sourceList = trigger.closest('#selected-tasks, #todo-list');
  const range = calendarTaskRange(record);
  openModal(`<form id="task-edit-form">
    <h2 id="task-edit-heading">编辑待办</h2>
    <label>待办名称<input name="title" required></label>
    <div class="task-edit-dates">
      <label>开始日期<input type="date" name="start" required></label>
      <label>结束日期<input type="date" name="end" required></label>
    </div>
    <p class="task-edit-error" role="alert" hidden></p>
    <div class="task-edit-actions"><button type="button" data-edit-cancel>取消</button><button type="submit">保存修改</button></div>
  </form>`);
  const dialog = $('#modal'), form = $('#task-edit-form');
  dialog.setAttribute('aria-labelledby', 'task-edit-heading');
  const {title,start,end} = form.elements;
  title.value = record.text.slice(4);
  start.value = range.start;
  end.value = range.end;
  end.min = start.value;
  title.focus();
  title.select();
  form.addEventListener('input', () => {
    title.setCustomValidity('');
    end.setCustomValidity('');
    end.min = start.value;
  });
  form.querySelector('[data-edit-cancel]').addEventListener('click', () => dialog.close());
  form.addEventListener('submit', event => {
    event.preventDefault();
    const name = title.value.trim();
    title.setCustomValidity(name ? '' : '请输入待办名称。');
    if (end.value < relativeDay(-2)) end.setCustomValidity('结束日期须在近三天或未来。');
    if (!form.reportValidity()) return;

    const error = form.querySelector('.task-edit-error');
    let revisedTarget;
    try {
      const current = inMemoryTasks ? previewTasks : JSON.parse(localStorage.getItem(notebookKey) ?? '[]');
      const currentIndex = locateTaskForEdit(current, target);
      if (currentIndex < 0) {
        error.textContent = '这条待办已变更，请关闭后重新选择。';
        error.hidden = false;
        return;
      }
      current[currentIndex] = editedTaskRecord(current[currentIndex], name, start.value, end.value);
      revisedTarget = identifyTaskForEdit(current, currentIndex);
      if (inMemoryTasks) previewTasks = current;
      else localStorage.setItem(notebookKey, JSON.stringify(current));
      ideas = current;
    } catch {
      error.textContent = '无法保存待办。请检查浏览器是否允许本站保存数据后重试。';
      error.hidden = false;
      return;
    }
    // Keep the day the user was viewing if it remains inside the edited range.
    if (selectedDate < start.value || selectedDate > end.value) selectedDate = start.value;
    calendarMonth = new Date(selectedDate+'T12:00:00');
    if (!$('#todo-input').value) resetTaskDates(selectedDate);
    dialog.close();
    renderCalendar();
    document.dispatchEvent(new Event('signal:calendar-change'));
    const selector = '[data-task-edit="'+locateTaskForEdit(ideas, revisedTarget)+'"]';
    (sourceList?.querySelector(selector) || $('#selected-tasks '+selector) || $('#selected-day')).focus({preventScroll:true});
  });
}
