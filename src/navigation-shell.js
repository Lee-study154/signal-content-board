(() => {
  const shell = document.querySelector('.app');
  const sidebar = document.getElementById('workspace-sidebar');
  const toggle = document.querySelector('.rail-toggle');
  const account = sidebar?.querySelector('.accounts-mobile');
  const desktop = matchMedia('(min-width:761px) and (min-height:521px), (min-width:961px)');
  const navigation = document.getElementById('workspace-navigation');
  if (!shell || !sidebar || !toggle || !navigation) return;

  const backdrop = document.createElement('div');
  backdrop.className = 'mobile-drawer-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');
  sidebar.before(backdrop);

  const progress = document.createElement('input');
  progress.type = 'range';
  progress.className = 'nav-scroll-progress';
  progress.min = '0';
  progress.max = '1000';
  progress.step = '1';
  progress.value = '0';
  progress.hidden = true;
  progress.setAttribute('aria-label', '导航滚动位置');
  progress.setAttribute('aria-controls', navigation.id);
  progress.setAttribute('aria-orientation', 'vertical');
  sidebar.append(progress);
  navigation.classList.add('scroll-progress-ready');
  let layoutFrame;
  let progressFrame;
  let drawerOpen = false;
  let drawerOpener = null;

  function setMobileDrawer(open, { restoreFocus = false } = {}) {
    const next = !desktop.matches && Boolean(open);
    if (drawerOpen === next && shell.classList.contains('mobile-drawer-open') === next) return;
    drawerOpen = next;
    shell.classList.toggle('mobile-drawer-open', next);
    backdrop.classList.toggle('is-open', next);
    if (!desktop.matches) {
      toggle.setAttribute('aria-expanded', String(next));
      toggle.title = next ? '收起导航' : '展开导航';
      toggle.setAttribute('aria-label', toggle.title);
      if (account) account.setAttribute('aria-expanded', String(next));
    }
    if (next) {
      toggle.focus({ preventScroll: true });
    } else if (restoreFocus && drawerOpener && document.contains(drawerOpener)) {
      drawerOpener.focus({ preventScroll: true });
      drawerOpener = null;
    }
    sidebar.dispatchEvent(new Event('signal:rail-layout'));
  }

  function updateProgress() {
    const maximum = navigation.scrollHeight - navigation.clientHeight;
    const visible = desktop.matches && !shell.classList.contains('rail-collapsed') &&
      navigation.clientHeight > 0 && maximum > 1;
    navigation.tabIndex = visible ? 0 : -1;
    if (!visible && document.activeElement === progress) navigation.focus({preventScroll:true});
    progress.hidden = !visible;
    if (!visible) return;
    const fraction = Math.max(0, Math.min(1, navigation.scrollTop / maximum));
    const bounds = navigation.getBoundingClientRect();
    const rail = sidebar.getBoundingClientRect();
    progress.value = String(Math.round(fraction * 1000));
    progress.style.setProperty('--nav-progress', `${fraction * 100}%`);
    progress.style.top = `${bounds.top - rail.top + 6}px`;
    progress.style.left = `${bounds.right - rail.left - 10}px`;
    progress.style.height = `${Math.max(0, navigation.clientHeight - 12)}px`;
  }

  function scheduleProgress() {
    cancelAnimationFrame(progressFrame);
    progressFrame = requestAnimationFrame(updateProgress);
  }

  navigation.addEventListener('scroll', scheduleProgress, {passive:true});
  progress.addEventListener('input', () => {
    navigation.scrollTop = Number(progress.value) / 1000 * (navigation.scrollHeight - navigation.clientHeight);
    updateProgress();
  });
  progress.addEventListener('click', event => event.stopPropagation());
  const progressObserver = new ResizeObserver(scheduleProgress);
  [navigation, ...navigation.children].forEach(element => progressObserver.observe(element));
  new MutationObserver(scheduleProgress).observe(sidebar, {
    subtree:true, childList:true, characterData:true,
    attributes:true, attributeFilter:['aria-expanded', 'hidden', 'class']
  });
  window.addEventListener('resize', scheduleProgress);

  function documentTop(element) {
    let top = 0;
    for (let node = element; node; node = node.offsetParent) top += node.offsetTop;
    return top;
  }

  function alignSidebar() {
    if (!desktop.matches) return;
    const page = document.querySelector('.page:not([hidden])');
    if (!page) return;
    const isBoard = page.id === 'board-page';
    const ticker = document.querySelector('.main > .masthead');
    // The Board starts directly below its ticker, while other routes use content padding.
    const start = isBoard && ticker
      ? documentTop(ticker) + ticker.offsetHeight + parseFloat(getComputedStyle(ticker).marginBottom)
      : documentTop(page);
    const top = Math.min(start, Math.max(12, innerHeight - 320));
    const heading = document.querySelector('#fresh-finds')?.closest('.section-heading');
    const bottom = isBoard && heading
      ? start + documentTop(heading) + heading.offsetHeight - documentTop(page)
      : innerHeight - 12;
    shell.style.setProperty('--rail-top', top + 'px');
    shell.style.setProperty('--rail-height', Math.max(0, Math.min(bottom, innerHeight - 12) - top) + 'px');
  }

  function scheduleLayout() {
    cancelAnimationFrame(layoutFrame);
    layoutFrame = requestAnimationFrame(alignSidebar);
  }

  let compact = false;
  try { compact = localStorage.getItem('signal.sidebar.compact') === 'true'; } catch {}

  function update() {
    if (desktop.matches) {
      setMobileDrawer(false);
      const collapsed = compact;
      shell.classList.toggle('rail-collapsed', collapsed);
      toggle.setAttribute('aria-expanded', String(!collapsed));
      toggle.title = collapsed ? '展开侧栏' : '收起侧栏';
      toggle.setAttribute('aria-label', toggle.title);
    } else {
      shell.classList.remove('rail-collapsed');
      toggle.setAttribute('aria-expanded', String(drawerOpen));
      toggle.title = drawerOpen ? '收起导航' : '展开导航';
      toggle.setAttribute('aria-label', toggle.title);
      if (account) account.setAttribute('aria-expanded', String(drawerOpen));
    }
    scheduleProgress();
    sidebar.dispatchEvent(new Event('signal:rail-layout'));
  }

  toggle.addEventListener('click', () => {
    if (!desktop.matches) {
      if (!drawerOpen) drawerOpener = toggle;
      setMobileDrawer(!drawerOpen, { restoreFocus: drawerOpen });
      return;
    }
    shell.classList.add('rail-interactive');
    compact = !compact;
    try { localStorage.setItem('signal.sidebar.compact', String(compact)); } catch {}
    update();
  });

  if (account) {
    account.addEventListener('click', event => {
      if (desktop.matches) return;
      event.preventDefault();
      event.stopPropagation();
      if (!drawerOpen) drawerOpener = account;
      setMobileDrawer(!drawerOpen, { restoreFocus: drawerOpen });
    });
  }

  backdrop.addEventListener('click', () => setMobileDrawer(false, { restoreFocus: true }));

  navigation.addEventListener('click', event => {
    if (!desktop.matches && drawerOpen && event.target.closest('.nav')) {
      setMobileDrawer(false);
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && drawerOpen) {
      event.preventDefault();
      setMobileDrawer(false, { restoreFocus: true });
    }
  });

  desktop.addEventListener('change', () => { update(); scheduleLayout(); });
  document.addEventListener('signal:page-changed', () => {
    queueMicrotask(alignSidebar);
  });
  window.addEventListener('load', alignSidebar);
  window.addEventListener('resize', scheduleLayout);
  const observer = new ResizeObserver(scheduleLayout);
  document.querySelectorAll('.page, .content, .main > .masthead').forEach(element => observer.observe(element));
  update();
  alignSidebar();
  updateProgress();
})();
