(() => {
  const rail = document.getElementById('workspace-sidebar');
  const app = rail?.closest('.app');
  const account = rail?.querySelector('.accounts-mobile');
  const desktop = matchMedia('(min-width:761px) and (min-height:521px), (min-width:961px)');
  if (!rail || !app || !account) return;

  const key = 'signal.sidebar.dock-position';
  const handle = document.createElement('button');
  handle.type = 'button';
  handle.className = 'dock-handle';
  handle.title = '移动导航 · 拖动或按方向键，Home 复位';
  handle.setAttribute('aria-label', handle.title);
  handle.setAttribute('aria-keyshortcuts', 'ArrowUp ArrowDown ArrowLeft ArrowRight Home');
  const thumb = document.createElement('span');
  thumb.setAttribute('aria-hidden', 'true');
  handle.append(thumb);
  rail.prepend(handle);

  const hint = document.createElement('div');
  hint.className = 'dock-hint';
  hint.id = 'workspace-dock-help';
  hint.textContent = '拖动或用方向键移动 · Home 复位';
  const reset = document.createElement('button');
  reset.type = 'button';
  reset.textContent = '恢复默认位置';
  hint.append(reset);
  handle.after(hint);
  handle.setAttribute('aria-controls', hint.id);
  handle.setAttribute('aria-expanded', 'false');

  let position = null;
  try {
    const stored = JSON.parse(localStorage.getItem(key));
    if (Number.isFinite(stored?.x) && Number.isFinite(stored?.y)) position = stored;
  } catch {}
  let drag = null;
  let ignoreClick = false;
  let sheenTimer = 0;

  // Refined diagonal metallic sheen layer (clipped inside capsule, popovers stay unclipped)
  const sheen = document.createElement('span');
  sheen.className = 'dock-sheen';
  sheen.setAttribute('aria-hidden', 'true');
  rail.append(sheen);

  function isDockActive() {
    return (desktop.matches && app.classList.contains('rail-collapsed')) ||
      (!desktop.matches && !app.classList.contains('mobile-drawer-open'));
  }

  function triggerSheenSweep(ms = 1400) {
    if (!isDockActive()) return;
    clearTimeout(sheenTimer);
    rail.classList.remove('dock-sheen-sweep');
    void rail.offsetWidth;
    rail.classList.add('dock-sheen-sweep');
    sheenTimer = setTimeout(() => rail.classList.remove('dock-sheen-sweep'), ms);
  }
  rail.addEventListener('pointermove', event => {
    if (!isDockActive()) return;
    const rect = rail.getBoundingClientRect();
    rail.style.setProperty('--dock-mx', `${event.clientX - rect.left}px`);
    rail.style.setProperty('--dock-my', `${event.clientY - rect.top}px`);
    rail.style.setProperty('--dock-hover', '1');
  });
  rail.addEventListener('pointerleave', () => {
    rail.style.setProperty('--dock-hover', '0');
  });
  rail.addEventListener('click', event => {
    if (event.target.closest('.nav')) triggerSheenSweep(1400);
  });

  function update() {
    if (!desktop.matches) {
      rail.style.removeProperty('--dock-x');
      rail.style.removeProperty('--dock-y');
      rail.classList.remove('dock-below');
      return;
    }
    if (!app.classList.contains('rail-collapsed')) return;
    const limitX = Math.max(8, innerWidth - rail.offsetWidth - 8);
    const limitY = Math.max(8, innerHeight - rail.offsetHeight - 8);
    const x = Math.max(8, Math.min(position?.x ?? 18, limitX));
    const y = Math.max(8, Math.min(position?.y ?? limitY - 10, limitY));
    rail.style.setProperty('--dock-x', x + 'px');
    rail.style.setProperty('--dock-y', y + 'px');
    const above = y - 17;
    const below = innerHeight - y - rail.offsetHeight - 17;
    rail.classList.toggle('dock-below', below > above);
    rail.style.setProperty('--dock-popover-room', Math.max(1, above, below) + 'px');
  }

  function persist() {
    try {
      if (position) localStorage.setItem(key, JSON.stringify(position));
      else localStorage.removeItem(key);
    } catch {}
  }

  function setHint(open) {
    handle.setAttribute('aria-expanded', String(open));
    if (open) account.setAttribute('aria-expanded', 'false');
  }

  function resetPosition() {
    position = null;
    update();
    persist();
    setHint(false);
    handle.focus({preventScroll:true});
  }

  handle.addEventListener('pointerdown', event => {
    if (!desktop.matches || event.button !== 0 || !event.isPrimary) return;
    const bounds = rail.getBoundingClientRect();
    drag = {id:event.pointerId, x:event.clientX, y:event.clientY, left:bounds.left, top:bounds.top, moved:false};
    ignoreClick = false;
    handle.setPointerCapture(event.pointerId);
  });

  handle.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.id) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    drag.moved = true;
    setHint(false);
    account.setAttribute('aria-expanded', 'false');
    rail.classList.add('dock-dragging');
    position = {x:drag.left + dx, y:drag.top + dy};
    update();
  });

  function finish(event) {
    if (event.pointerId !== drag?.id) return;
    ignoreClick = drag.moved;
    if (drag.moved) {
      const bounds = rail.getBoundingClientRect();
      position = {x:bounds.left, y:bounds.top};
      persist();
    }
    drag = null;
    rail.classList.remove('dock-dragging');
    if (ignoreClick) triggerSheenSweep(1400);
  }

  handle.addEventListener('pointerup', finish);
  handle.addEventListener('lostpointercapture', finish);
  handle.addEventListener('click', event => {
    if (event.detail === 0 || !ignoreClick) setHint(handle.getAttribute('aria-expanded') === 'false');
    ignoreClick = false;
  });
  reset.addEventListener('click', resetPosition);
  handle.addEventListener('keydown', event => {
    const delta = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]}[event.key];
    if (event.key === 'Home') {
      event.preventDefault();
      resetPosition();
    } else if (delta) {
      event.preventDefault();
      const bounds = rail.getBoundingClientRect();
      const step = event.shiftKey ? 40 : 12;
      position = {x:bounds.left + step * delta[0], y:bounds.top + step * delta[1]};
      update();
      const moved = rail.getBoundingClientRect();
      position = {x:moved.left, y:moved.top};
      persist();
    }
  });
  document.addEventListener('pointerdown', event => {
    if (!hint.contains(event.target) && !handle.contains(event.target)) setHint(false);
  });
  document.addEventListener('focusin', event => {
    if (!hint.contains(event.target) && !handle.contains(event.target)) setHint(false);
    if (!rail.contains(event.target)) account.setAttribute('aria-expanded', 'false');
  });
  rail.addEventListener('keydown', event => {
    if (event.key === 'Escape' && handle.getAttribute('aria-expanded') === 'true') {
      setHint(false);
      handle.focus({preventScroll:true});
    }
  });
  rail.addEventListener('signal:rail-layout', () => {
    setHint(false);
    if (desktop.matches) account.setAttribute('aria-expanded','false');
    update();
  });
  desktop.addEventListener('change', update);
  window.addEventListener('resize', update);
  update();
})();
