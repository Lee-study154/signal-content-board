/* The line meets each date at the reading position; titles and summaries stay readable. */
(() => {
  const feed = document.getElementById('feed');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let groups = [];
  let frame = 0;

  function paint() {
    frame = 0;
    if (!feed.offsetHeight) return;
    const bounds = feed.getBoundingClientRect();
    const readingY = innerHeight * .52;
    const progress = Math.max(0, Math.min(bounds.height - 8, readingY - bounds.top - 8));
    const reached = groups.map(group => group.getBoundingClientRect().top + 8 <= readingY);
    feed.style.setProperty('--timeline-read', progress + 'px');
    groups.forEach((group, index) => group.classList.toggle('timeline-reached', reached[index]));
  }
  function schedule() {
    if (groups.length && !reduced.matches && !frame) frame = requestAnimationFrame(paint);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    frame = 0;
    groups = [...feed.querySelectorAll(':scope > .timeline-day')];
    const active = groups.length > 0 && !reduced.matches;
    feed.classList.toggle('timeline-reading', active);
    if (active) schedule();
    else {
      feed.style.removeProperty('--timeline-read');
      groups.forEach(group => group.classList.remove('timeline-reached'));
    }
  }
  new MutationObserver(refresh).observe(feed, {childList:true});
  new ResizeObserver(schedule).observe(feed);
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  reduced.addEventListener('change', refresh);
  refresh();
})();
