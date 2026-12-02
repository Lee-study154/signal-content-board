/* Allan Motion Dictionary #074 — let newly reached reading cards rise into view. */
(() => {
  const workspace = document.querySelector('.content');
  if (!workspace || !('IntersectionObserver' in window)) return;
  const selector = '.home-creator, .home-shortlist, .github-trending, .agenda-tasks, .weekly-content, .weekly-topics';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const belowViewport = new WeakSet();
  const seen = new Set();

  function identity(card) {
    if (card.matches('.home-creator')) return 'creator:' + card.querySelector('a')?.href;
    return 'panel:' + card.classList[0];
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const card = entry.target;
      if (!entry.isIntersecting || !entry.boundingClientRect.height) {
        if (entry.boundingClientRect.height && entry.boundingClientRect.top >= entry.rootBounds?.bottom) {
          belowViewport.add(card);
        }
        continue;
      }
      observer.unobserve(card);
      const key = identity(card);
      if (belowViewport.has(card) && !seen.has(key) && !reducedMotion.matches && !card.matches(':focus-within')) {
        card.classList.add('scroll-revealing');
      }
      seen.add(key);
    }
  });

  function watch(element) {
    if (element.nodeType !== Node.ELEMENT_NODE) return;
    if (element.matches(selector)) observer.observe(element);
    for (const card of element.querySelectorAll(selector)) observer.observe(card);
  }
  watch(workspace);
  new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.removedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        observer.unobserve(node);
        for (const card of node.querySelectorAll(selector)) observer.unobserve(card);
      }
      for (const node of record.addedNodes) watch(node);
    }
  }).observe(workspace, {childList:true, subtree:true});
  workspace.addEventListener('animationend', event => {
    if (event.animationName === 'card-scroll-reveal') event.target.classList.remove('scroll-revealing');
  });
  workspace.addEventListener('focusin', event => event.target.closest(selector)?.classList.remove('scroll-revealing'));
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) workspace.querySelectorAll('.scroll-revealing').forEach(card => card.classList.remove('scroll-revealing'));
  });
})();
