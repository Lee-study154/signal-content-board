/* Run in the head so the first painted frame uses the selected appearance. */
(() => {
  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const sessionKey = 'signal-dither-intro-seen';
  const forced = new URLSearchParams(location.search).get('play') === '1';
  try {
    if (!forced && sessionStorage.getItem(sessionKey)) return;
  } catch { /* Session storage can be disabled. */ }
  if (motion.matches) return;

  root.dataset.signalIntro = 'pending';
  let curtain;
  let workspace;
  let previousInert = false;
  let frame;
  let revealTimer;
  // Release the workspace even if other startup scripts or frames stall.
  const deadline = setTimeout(finish, 2900);

  function finish() {
    if (!root.hasAttribute('data-signal-intro')) return;
    delete root.dataset.signalIntro;
    clearTimeout(deadline);
    clearTimeout(revealTimer);
    cancelAnimationFrame(frame);
    if (curtain) curtain.hidden = true;
    if (workspace) workspace.inert = previousInert;
    document.removeEventListener('keydown', skipOnKey, true);
    window.removeEventListener('pagehide', finish);
    motion.removeEventListener('change', changeMotion);
    try { sessionStorage.setItem(sessionKey, '1'); } catch { /* Best effort. */ }
  }

  function skipOnKey(event) {
    if (event.key !== 'Escape' && event.key !== 'Tab' && event.key !== '/') return;
    if (event.key === 'Escape') event.preventDefault();
    finish();
  }

  function changeMotion(event) {
    if (event.matches) finish();
  }

  function play() {
    if (!root.hasAttribute('data-signal-intro')) return;
    curtain = document.getElementById('signal-intro');
    const percent = curtain?.querySelector('#intro-percent');
    const track = curtain?.querySelector('[role="progressbar"]');
    const app = document.querySelector('.app');
    if (!app || !percent || !track || getComputedStyle(curtain).position !== 'fixed') {
      finish();
      return;
    }
    workspace = app;
    previousInert = workspace.inert;
    workspace.inert = true;
    curtain.hidden = false;
    root.dataset.signalIntro = 'playing';
    curtain.addEventListener('pointerdown', finish, { once: true });
    curtain.addEventListener('wheel', finish, { once: true, passive: true });
    curtain.addEventListener('animationend', event => {
      if (event.target === curtain && event.animationName === 'signal-intro-lift') finish();
    });

    // The percentage tracks the opening animation's playhead.
    const start = performance.now();
    function advance(now) {
      const t = Math.min(1, Math.max(0, (now - start) / 1180));
      const value = t < 1 ? Math.min(99, Math.round((1 - (1 - t) ** 1.6) * 100)) : 100;
      percent.textContent = value + '%';
      track.setAttribute('aria-valuenow', String(value));
      curtain.style.setProperty('--intro-fill', String(value / 100));
      if (value >= 56 && !curtain.hasAttribute('data-ignited')) {
        curtain.dataset.ignited = '';
      }
      if (t < 1) {
        frame = requestAnimationFrame(advance);
      } else {
        curtain.dataset.ignited = '';
        curtain.dataset.complete = '';
        revealTimer = setTimeout(() => { curtain.dataset.revealing = ''; }, 240);
      }
    }
    frame = requestAnimationFrame(advance);
  }

  document.addEventListener('keydown', skipOnKey, true);
  motion.addEventListener('change', changeMotion);
  window.addEventListener('pagehide', finish);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', play, { once: true });
  else play();
})();
