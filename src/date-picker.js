/* Signal custom popover date picker (progressive enhancement over native <input type="date">). */
(() => {
  const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日'];
  const CALENDAR_ICON = '<svg class="sdp-trigger-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3.2" width="12" height="10.8" rx="2"/><path d="M5.2 1.8v2.6M10.8 1.8v2.6M2 6.8h12"/></svg>';

  let activePopover = null;
  let activeState = null;

  function toIso(date) {
    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0')
    ].join('-');
  }

  function parseIso(iso) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ''))) return null;
    const d = new Date(iso + 'T12:00:00');
    return Number.isNaN(d.getTime()) ? null : d;
  }

  function addDays(iso, delta) {
    const d = parseIso(iso) || new Date();
    d.setDate(d.getDate() + delta);
    return toIso(d);
  }

  function todayIso() {
    return toIso(new Date());
  }

  function formatDisplay(iso) {
    const d = parseIso(iso);
    if (!d) return '选择日期';
    const nowYear = new Date().getFullYear();
    const m = d.getMonth() + 1;
    const day = d.getDate();
    if (d.getFullYear() === nowYear) return `${m}月${day}日`;
    return `${d.getFullYear()}年${m}月${day}日`;
  }

  function findPair(input) {
    const form = input.form || input.closest('form');
    if (!form) return { role: 'single', startInput: input, endInput: null };
    if (input.id === 'todo-start' || input.name === 'start') {
      const endInput = form.querySelector('#todo-end, input[name="end"]');
      return { role: 'start', startInput: input, endInput };
    }
    if (input.id === 'todo-end' || input.name === 'end') {
      const startInput = form.querySelector('#todo-start, input[name="start"]');
      return { role: 'end', startInput, endInput: input };
    }
    return { role: 'single', startInput: input, endInput: null };
  }

  function syncTrigger(input) {
    const trigger = input._sdpTrigger;
    if (!trigger) return;
    const label = trigger.querySelector('.sdp-trigger-label');
    const val = input.value;
    if (label) {
      label.textContent = formatDisplay(val);
      label.classList.toggle('is-placeholder', !parseIso(val));
    }
    trigger.title = val || '选择日期';
    trigger.classList.toggle('is-invalid', Boolean(input.validationMessage));
  }

  function closePopover(returnFocus = false) {
    if (!activePopover) return;
    const pop = activePopover;
    const prevTrigger = activeState?.trigger;
    activePopover = null;
    activeState = null;
    if (prevTrigger) prevTrigger.setAttribute('aria-expanded', 'false');
    pop.classList.remove('is-open');
    setTimeout(() => pop.remove(), 140);
    if (returnFocus && prevTrigger) prevTrigger.focus({ preventScroll: true });
  }

  function positionPopover(pop, trigger) {
    const rect = trigger.getBoundingClientRect();
    const popW = 268;
    const popH = pop.offsetHeight || 295;
    const bottomSafe = window.innerWidth <= 760 ? 84 : 14;
    const spaceBelow = window.innerHeight - rect.bottom - bottomSafe;
    const placeTop = spaceBelow < popH && rect.top > popH + 14;
    const top = placeTop ? rect.top - popH - 6 : rect.bottom + 6;
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - popW - 12));
    pop.dataset.placement = placeTop ? 'top' : 'bottom';
    pop.style.top = `${Math.round(top)}px`;
    pop.style.left = `${Math.round(left)}px`;
  }

  function commitDate(input, iso) {
    const { role, endInput } = findPair(input);
    input.value = iso;
    input.setCustomValidity('');
    if (role === 'start' && endInput) {
      endInput.min = iso;
      if (!endInput.value || endInput.value < iso) {
        endInput.value = iso;
        endInput.setCustomValidity('');
        syncTrigger(endInput);
      }
    }
    syncTrigger(input);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function renderPopoverGrid(pop, state) {
    const { input, viewYear, viewMonth, hoverIso } = state;
    const { role, startInput, endInput } = findPair(input);
    const today = todayIso();
    const selectedIso = input.value;
    const minIso = input.min || '';
    const pairedIso = role === 'start' ? endInput?.value : role === 'end' ? startInput?.value : '';

    // Compute displayed range (live hover preview when hovering a valid candidate)
    let rStart = startInput?.value || '';
    let rEnd = endInput?.value || '';
    if (hoverIso) {
      if (role === 'start') {
        rStart = hoverIso;
        rEnd = endInput?.value && endInput.value >= hoverIso ? endInput.value : hoverIso;
      } else if (role === 'end' && startInput?.value && hoverIso >= startInput.value) {
        rStart = startInput.value;
        rEnd = hoverIso;
      }
    }
    if (rStart && rEnd && rEnd < rStart) rEnd = rStart;

    pop.querySelector('.sdp-month-title').textContent = `${viewYear}年 ${viewMonth + 1}月`;

    const firstDay = new Date(viewYear, viewMonth, 1, 12, 0, 0);
    const leadOffset = (firstDay.getDay() + 6) % 7; // Monday = 0
    const startCursor = new Date(viewYear, viewMonth, 1 - leadOffset, 12, 0, 0);

    const grid = pop.querySelector('.sdp-grid');
    const cells = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(startCursor);
      d.setDate(startCursor.getDate() + i);
      const iso = toIso(d);
      const outside = d.getMonth() !== viewMonth;
      const disabled = Boolean(minIso && iso < minIso);
      const isSelected = iso === selectedIso;
      const isPaired = Boolean(pairedIso && iso === pairedIso && !isSelected);
      const inRange = Boolean(rStart && rEnd && rStart !== rEnd && iso >= rStart && iso <= rEnd);
      const isRangeStart = inRange && iso === rStart;
      const isRangeEnd = inRange && iso === rEnd;
      const isToday = iso === today;

      cells.push(
        `<button type="button" class="sdp-day" data-iso="${iso}"` +
        (outside ? ' data-outside="true"' : '') +
        (isToday ? ' data-today="true"' : '') +
        (isSelected ? ' data-selected="true" aria-pressed="true"' : '') +
        (isPaired ? ' data-paired="true"' : '') +
        (inRange ? ' data-in-range="true"' : '') +
        (isRangeStart ? ' data-range-start="true"' : '') +
        (isRangeEnd ? ' data-range-end="true"' : '') +
        (disabled ? ' disabled' : '') +
        `>${d.getDate()}</button>`
      );
    }
    grid.innerHTML = cells.join('');
  }

  function openPopover(input, trigger) {
    if (activeState?.input === input) {
      closePopover(false);
      return;
    }
    closePopover(false);

    const baseDate = parseIso(input.value) || parseIso(input.min) || new Date();
    const { role, startInput } = findPair(input);
    const state = {
      input,
      trigger,
      viewYear: baseDate.getFullYear(),
      viewMonth: baseDate.getMonth(),
      hoverIso: ''
    };

    const pop = document.createElement('div');
    pop.className = 'sdp-popover';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', role === 'end' ? '选择结束日期' : '选择开始日期');

    const thirdPresetLabel = role === 'end' ? '+3天' : '+3天';
    pop.innerHTML =
      `<div class="sdp-head">` +
        `<span class="sdp-month-title"></span>` +
        `<div class="sdp-nav">` +
          `<button type="button" class="sdp-nav-btn" data-step="-1" aria-label="上个月">‹</button>` +
          `<button type="button" class="sdp-nav-btn" data-step="1" aria-label="下个月">›</button>` +
        `</div>` +
      `</div>` +
      `<div class="sdp-weekdays" aria-hidden="true">${WEEKDAYS.map(w => `<span>${w}</span>`).join('')}</div>` +
      `<div class="sdp-grid"></div>` +
      `<div class="sdp-footer">` +
        `<div class="sdp-presets">` +
          `<button type="button" class="sdp-preset" data-preset="today">今天</button>` +
          `<button type="button" class="sdp-preset" data-preset="tomorrow">明天</button>` +
          `<button type="button" class="sdp-preset" data-preset="plus3">${thirdPresetLabel}</button>` +
        `</div>` +
        `<span class="sdp-hint">${role === 'end' ? '结束日期' : '开始日期'}</span>` +
      `</div>`;

    // Mount inside nearest <dialog> if open inside modal (stays in browser top-layer)
    const hostDialog = trigger.closest('dialog');
    (hostDialog || document.body).appendChild(pop);

    renderPopoverGrid(pop, state);
    positionPopover(pop, trigger);
    trigger.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => pop.classList.add('is-open'));

    activePopover = pop;
    activeState = state;

    pop.addEventListener('click', event => {
      const navBtn = event.target.closest('.sdp-nav-btn');
      if (navBtn) {
        const next = new Date(state.viewYear, state.viewMonth + Number(navBtn.dataset.step), 1, 12, 0, 0);
        state.viewYear = next.getFullYear();
        state.viewMonth = next.getMonth();
        state.hoverIso = '';
        renderPopoverGrid(pop, state);
        return;
      }
      const presetBtn = event.target.closest('.sdp-preset');
      if (presetBtn) {
        const kind = presetBtn.dataset.preset;
        const base = todayIso();
        let target = base;
        if (kind === 'tomorrow') target = addDays(base, 1);
        else if (kind === 'plus3') {
          target = role === 'end' && startInput?.value ? addDays(startInput.value, 2) : addDays(base, 3);
        }
        if (input.min && target < input.min) target = input.min;
        commitDate(input, target);
        closePopover(true);
        return;
      }
      const dayBtn = event.target.closest('.sdp-day[data-iso]');
      if (dayBtn && !dayBtn.disabled) {
        commitDate(input, dayBtn.dataset.iso);
        closePopover(true);
      }
    });

    pop.addEventListener('pointerover', event => {
      const dayBtn = event.target.closest('.sdp-day[data-iso]');
      if (!dayBtn || dayBtn.disabled) return;
      if (state.hoverIso !== dayBtn.dataset.iso) {
        state.hoverIso = dayBtn.dataset.iso;
        renderPopoverGrid(pop, state);
      }
    });

    pop.addEventListener('pointerleave', () => {
      if (state.hoverIso) {
        state.hoverIso = '';
        renderPopoverGrid(pop, state);
      }
    });
  }

  function enhanceInput(input) {
    if (!input || input._sdpEnhanced || input.type !== 'date') return;
    input._sdpEnhanced = true;

    const wrapper = document.createElement('span');
    wrapper.className = 'sdp-field';
    input.parentNode.insertBefore(wrapper, input);
    wrapper.appendChild(input);
    input.classList.add('sdp-native-input');
    input.tabIndex = -1;

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'sdp-trigger';
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.innerHTML = `<span class="sdp-trigger-label"></span>${CALENDAR_ICON}`;
    wrapper.appendChild(trigger);

    input._sdpTrigger = trigger;
    syncTrigger(input);

    // Intercept programmatic `.value = ...` assignments (e.g., resetTaskDates)
    const protoDesc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    if (protoDesc && protoDesc.set && protoDesc.get) {
      Object.defineProperty(input, 'value', {
        configurable: true,
        get() { return protoDesc.get.call(this); },
        set(next) {
          protoDesc.set.call(this, next);
          syncTrigger(this);
        }
      });
    }

    input.addEventListener('input', () => syncTrigger(input));
    input.addEventListener('change', () => syncTrigger(input));
    input.addEventListener('invalid', () => syncTrigger(input));

    trigger.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      openPopover(input, trigger);
    });
  }

  function enhanceAll(root = document) {
    root.querySelectorAll('input[type="date"]').forEach(enhanceInput);
  }

  document.addEventListener('pointerdown', event => {
    if (!activePopover) return;
    if (activePopover.contains(event.target) || activeState?.trigger?.contains(event.target)) return;
    closePopover(false);
  }, true);

  document.addEventListener('keydown', event => {
    if (!activePopover) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closePopover(true);
    }
  }, true);

  window.addEventListener('resize', () => {
    if (activePopover && activeState?.trigger) positionPopover(activePopover, activeState.trigger);
  });

  window.addEventListener('scroll', () => {
    if (activePopover && activeState?.trigger) positionPopover(activePopover, activeState.trigger);
  }, true);

  window.SignalDatePicker = { enhanceAll, syncTrigger, closePopover };

  function init() {
    enhanceAll(document);
    const modal = document.getElementById('modal');
    if (modal) {
      new MutationObserver(() => enhanceAll(modal)).observe(modal, { childList: true, subtree: true });
      modal.addEventListener('close', () => closePopover(false));
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
