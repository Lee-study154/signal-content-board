const favoriteHeartPath = '<path d="M20.8 4.9a5.3 5.3 0 0 0-7.5 0L12 6.2l-1.3-1.3a5.3 5.3 0 0 0-7.5 7.5L12 21l8.8-8.6a5.3 5.3 0 0 0 0-7.5Z"/>';
(() => {
  const paths = {
    board: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    heart: favoriteHeartPath,
    trend: '<path d="M3 17l6-6 4 4 8-9"/><path d="M15 6h6v6"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18M8 15h2M14 15h2"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
    idea: '<path d="M9 18h6M10 21h4M8.4 14.5A6.8 6.8 0 1 1 15.6 14.5c-.8.6-1 1.2-1 1.8H9.4c0-.6-.2-1.2-1-1.8Z"/>'
  };
  const svg = body => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = svg(paths[el.dataset.icon]); });
  });
  document.addEventListener('click', event => {
    const button = event.target.closest('.nav, .saved-state, .filters button, .idea-compose button, .calendar-day, .calendar-toolbar button, #todo-form button, .brief-link');
    if (!button || !window.SakugaFX || window.SakugaFX.calm) return;
    const palette = getComputedStyle(document.documentElement);
    const ink = palette.getPropertyValue('--ink').trim();
    const surface = palette.getPropertyValue('--palette-reading').trim();
    const isSidebarNavigation = button.matches('.nav') && button.closest('#workspace-sidebar');
    const isSavedStatus = button.matches('.saved-state');
    const colors = isSidebarNavigation || isSavedStatus
      ? { fill: '#fff', shade: '#facc15', line: '#ef4444', accent: '#ef4444', ink: '#ef4444', sfx: ['#ef4444', '#fff'] }
      : { fill: surface, shade: '#999', line: ink, accent: '#888', ink, sfx: [ink, surface] };
    const rect = button.getBoundingClientRect();
    const x = event.detail > 0 ? event.pageX : rect.left + rect.width / 2 + scrollX;
    const y = event.detail > 0 ? event.pageY : rect.top + rect.height / 2 + scrollY;
    const viewportX = x - scrollX;
    const viewportY = y - scrollY;
    const showFeedback = () => {
      if (window.SakugaFX.calm) return;
      Object.assign(window.SakugaFX.P, colors);
      const effectX = isSidebarNavigation ? viewportX + scrollX : x;
      const effectY = isSidebarNavigation ? viewportY + scrollY : y;
      window.SakugaFX.burst(effectX,effectY,{r:27,spikes:9,life:.3});
      window.SakugaFX.shards(effectX,effectY,{n:5,speed:90,size:3,life:.45});
      if (isSidebarNavigation || isSavedStatus) {
        // Saved replaces its rows during status updates; use the captured button bounds.
        const bounds = isSavedStatus ? rect : button.getBoundingClientRect();
        const iconOnly = isSidebarNavigation && bounds.width < 60;
        const size = Math.min(iconOnly ? 80 : 92, (innerWidth - 24) / 1.64, (innerHeight - 24) / 1.26);
        // Include the traced glyph's padding, spring overshoot and rotation.
        const halfWidth = size * .82;
        const halfHeight = size * .63;
        let wordX = bounds.right + halfWidth + 10;
        let wordY = bounds.top + bounds.height / 2 - 8;
        if (iconOnly) {
          wordX = bounds.left + bounds.width / 2 + 10;
          wordY = bounds.top - halfHeight - 10;
          if (wordY < halfHeight + 12) wordY = bounds.bottom + halfHeight + 10;
        } else if (wordX + halfWidth > innerWidth - 12) {
          wordX = bounds.left - halfWidth - 10;
        }
        wordX = Math.max(halfWidth + 12, Math.min(wordX, innerWidth - halfWidth - 12));
        wordY = Math.max(halfHeight + 12, Math.min(wordY, innerHeight - halfHeight - 12));
        window.SakugaFX.sfx('don', wordX + scrollX, wordY + scrollY, {
          size, rot: -.12, life: 1.05, col: colors.sfx[0], edge: colors.sfx[1]
        });
      }
    };
    // Navigation resets scroll during bubbling; anchor its effects after that layout.
    if (isSidebarNavigation) requestAnimationFrame(showFeedback);
    else showFeedback();
    button.animate([{transform:'scale(.9)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],{duration:360,easing:'cubic-bezier(.2,.8,.2,1)'});
  }, {capture:true}); // Read the target before calendar selection rebuilds its DOM.
})();

/* Allan #166. Use the live button after the Saved and Trends views have updated. */
function popFavorite(button) {
  if (!button || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const icon = button.querySelector('svg');
  if (!icon) return;
  for (const animation of icon.getAnimations()) animation.cancel();
  icon.animate([{transform:'scale(.76)'},{transform:'scale(1.45)',offset:.38},{transform:'scale(.94)',offset:.73},{transform:'scale(1)'}],{duration:480,easing:'ease-out'});
  const rect = icon.getBoundingClientRect();
  const burst = document.createElement('span');
  burst.className = 'favorite-burst';
  burst.setAttribute('aria-hidden','true');
  burst.style.left = (rect.left + rect.width / 2) + 'px';
  burst.style.top = (rect.top + rect.height / 2) + 'px';
  for (let index = 0; index < 8; index++) {
    const angle = index * Math.PI / 4 - Math.PI / 2;
    const radius = index % 2 ? 22 : 28;
    const particle = document.createElement('i');
    particle.style.setProperty('--x', (Math.cos(angle) * radius) + 'px');
    particle.style.setProperty('--y', (Math.sin(angle) * radius) + 'px');
    burst.append(particle);
  }
  (button.closest('dialog[open]') || document.body).append(burst);
  setTimeout(() => burst.remove(), 550);
}
