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
    const button = event.target.closest('.nav, .saved-state, [data-save], .calendar-day, .calendar-toolbar button, #todo-form button');
    if (!button || !window.SakugaFX || window.SakugaFX.calm) return;
    const isPostHeart = button.matches('[data-save]');
    const isCalendarControl = button.matches('.calendar-day, .calendar-toolbar button, #todo-form button');
    const isSidebarNavigation = button.matches('.nav') && button.closest('#workspace-sidebar');
    const isSavedStatus = button.matches('.saved-state');
    if (!isPostHeart && !isCalendarControl && !isSidebarNavigation && !isSavedStatus) return;
    // On post heart buttons, only burst when adding a favorite (not when unfavoriting).
    if (isPostHeart && button.classList.contains('on')) return;
    const colors = { fill: '#fff', shade: '#facc15', line: '#ef4444', accent: '#ef4444', ink: '#ef4444', sfx: ['#ef4444', '#fff'] };
    const rect = button.getBoundingClientRect();
    const x = event.detail > 0 ? event.pageX : rect.left + rect.width / 2 + scrollX;
    const y = event.detail > 0 ? event.pageY : rect.top + rect.height / 2 + scrollY;
    const showFeedback = () => {
      if (window.SakugaFX.calm) return;
      Object.assign(window.SakugaFX.P, colors);
      if (isPostHeart || isCalendarControl) {
        window.SakugaFX.burst(x, y, {r:27, spikes:9, life:.3});
        window.SakugaFX.shards(x, y, {n:5, speed:90, size:3, life:.45});
      }
      if (isSidebarNavigation || isSavedStatus) {
        // Dock the manga "ドン!" stamp in the bottom-right corner so it never covers
        // Saved platform filters, Trends topics, Calendar date cells, or the mobile bottom Dock.
        const isCompactDock = innerWidth <= 760 || (innerWidth <= 960 && innerHeight <= 520);
        const isNarrow = innerWidth <= 860 || isCompactDock;
        const size = Math.min(isCompactDock ? 56 : (isNarrow ? 64 : 78), (innerWidth - 32) / 1.64, (innerHeight - 32) / 1.26);
        // Include the traced glyph's padding, spring overshoot and rotation.
        const halfWidth = size * .82;
        const halfHeight = size * .63;
        const backToTop = document.querySelector('.back-to-top');
        const rightInset = backToTop && !backToTop.hidden ? 82 : 24;
        const bottomInset = isCompactDock ? (innerHeight <= 520 ? 74 : 88) : (isNarrow ? 76 : 24);
        const wordX = Math.max(halfWidth + 12, innerWidth - halfWidth - rightInset);
        const wordY = Math.max(halfHeight + 12, innerHeight - halfHeight - bottomInset);
        window.SakugaFX.sfx('don', wordX + scrollX, wordY + scrollY, {
          size, rot: -.12, life: 1.05, col: colors.sfx[0], edge: colors.sfx[1]
        });
      }
    };
    // Navigation resets scroll during bubbling; anchor its effects after that layout.
    if (isSidebarNavigation) requestAnimationFrame(showFeedback);
    else showFeedback();
  }, {capture:true}); // Read the target before DOM rebuilds during bubbling.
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
