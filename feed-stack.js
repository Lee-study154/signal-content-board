/* Allan #147 groups the overlap into short runs, so the last card releases the stack. */
function renderCardStacks(entries) {
  const groups = [];
  for (let start = 0; start < entries.length; start += 3) {
    const cards = entries.slice(start, start + 3).map(card).join('');
    groups.push('<div class="feed-stack">' + cards + '</div>');
  }
  return groups.join('');
}

/* In #147 the covered card recedes around its top edge in proportion to scroll. */
(() => {
  const feed = document.getElementById('feed');
  const motion = matchMedia('(prefers-reduced-motion:no-preference) and (min-height:500px)');
  let stacks = [], frame = 0;

  function paint() {
    frame = 0;
    const samples = stacks.map(({element, cards, gap, top}) => {
      const bounds = element.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > innerHeight || !bounds.height) return null;
      const step = cards[0].offsetHeight + gap - 12;
      return Math.max(0, Math.min(cards.length - 1, (top - bounds.top) / Math.max(1,step)));
    });
    stacks.forEach(({cards},index) => {
      const position = samples[index];
      if (position === null) return;
      cards.forEach((card,layer) => {
        const depth = Math.max(0,position - layer);
        card.style.setProperty('--stack-scale', (1 - .045 * depth).toFixed(4));
        card.style.setProperty('--stack-shade', (.16 * Math.min(1,depth)).toFixed(3));
        card.classList.toggle('stack-covered', depth >= .94);
      });
    });
  }
  function schedule() {
    if (stacks.length && motion.matches && !frame) frame = requestAnimationFrame(paint);
  }
  const markerObserver = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove('marker-pending');
      markerObserver.unobserve(entry.target);
    }
  }, { rootMargin:'0px 0px -12% 0px' });

  function watchMarkers() {
    if (!markerObserver) return;
    markerObserver.disconnect();
    for (const phrase of feed.querySelectorAll('.feed-keyphrase')) {
      phrase.classList.add('marker-pending');
      markerObserver.observe(phrase);
    }
  }
  function refresh() {
    stacks = [...feed.querySelectorAll('.feed-stack')].map(element => {
      const style = getComputedStyle(element);
      return {element, cards:[...element.children], gap:parseFloat(style.rowGap), top:parseFloat(style.getPropertyValue('--stack-top'))};
    });
    if (!motion.matches) {
      cancelAnimationFrame(frame); frame = 0;
      for (const {cards} of stacks) for (const card of cards) card.classList.remove('stack-covered');
      return;
    }
    schedule();
  }
  new MutationObserver(() => { watchMarkers(); refresh(); }).observe(feed, {childList:true});
  watchMarkers();
  new ResizeObserver(refresh).observe(feed);
  motion.addEventListener('change', refresh);
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', refresh);
  refresh();
})();
