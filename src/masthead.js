/* Allan #094. Keep the repeated run visual and expose each post to keyboard users once. */
(() => {
  const main = document.querySelector('.main');
  const entries = window.SIGNAL_DEMO.items.slice(0, 6);
  if (!entries.length) return;

  const strip = document.createElement('section');
  strip.className = 'masthead';
  strip.setAttribute('aria-label', 'Posts in this snapshot');
  strip.innerHTML = '<div class="masthead-viewport"><div class="masthead-track"><div class="masthead-run"></div></div></div><button type="button" class="masthead-toggle" aria-label="Pause headline scrolling" title="Pause headline scrolling"></button>';
  const viewport = strip.querySelector('.masthead-viewport');
  const track = strip.querySelector('.masthead-track');
  const run = strip.querySelector('.masthead-run');
  const toggle = strip.querySelector('.masthead-toggle');
  function populateEntries(list) {
    const entries = (list || []).slice(0, 6);
    run.innerHTML = '';
    for (const item of entries) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.detail = item.id;
      button.textContent = item.title;
      run.append(button);
    }
    const existingCopy = track.children[1];
    if (existingCopy) existingCopy.remove();
    const copy = run.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.querySelectorAll('button').forEach(button => { button.tabIndex = -1; });
    track.append(copy);
  }
  populateEntries(entries);
  main.prepend(strip);
  document.addEventListener('signal:data-loaded', event => {
    const next = event.detail?.items || window.SIGNAL_DEMO?.items || [];
    if (next.length) populateEntries(next);
  });

  toggle.addEventListener('click', () => {
    const paused = strip.classList.toggle('masthead-paused');
    const label = paused ? 'Resume headline scrolling' : 'Pause headline scrolling';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
  });
  run.addEventListener('focusin', event => {
    if (!event.target.matches(':focus-visible')) return;
    strip.classList.add('masthead-keyboard');
    const bounds = viewport.getBoundingClientRect();
    const item = event.target.getBoundingClientRect();
    if (item.right > bounds.right) viewport.scrollLeft += item.right - bounds.right + 4;
    if (item.left < bounds.left) viewport.scrollLeft += item.left - bounds.left - 4;
  });
  run.addEventListener('focusout', event => {
    if (!run.contains(event.relatedTarget)) {
      strip.classList.remove('masthead-keyboard');
      viewport.scrollLeft = 0;
    }
  });
  new ResizeObserver(() => {
    if (run.offsetWidth) track.style.setProperty('--masthead-period', run.offsetWidth / 32 + 's');
  }).observe(run);
  new IntersectionObserver(([entry]) => {
    strip.classList.toggle('masthead-in-view', entry.isIntersecting);
  }).observe(strip);
})();
