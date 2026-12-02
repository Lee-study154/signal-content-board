(() => {
  const link = document.querySelector('.workspace-home');
  if (!link) return;
  const text = link.querySelector('strong');
  const label = text.textContent;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let frame;

  function decode() {
    if (reducedMotion.matches || link.getAnimations().some(animation => animation.playState === 'running')) return;
    cancelAnimationFrame(frame);
    const start = performance.now();
    function draw(now) {
      const progress = Math.min((now - start) / 550, 1);
      const resolved = Math.floor(progress * label.length);
      text.textContent = Array.from(label, (character, index) =>
        index < resolved ? character : characters[Math.floor(Math.random() * characters.length)]
      ).join('');
      if (progress < 1) frame = requestAnimationFrame(draw);
      else text.textContent = label;
    }
    frame = requestAnimationFrame(draw);
  }
  function reset() {
    cancelAnimationFrame(frame);
    text.textContent = label;
  }
  link.addEventListener('pointerenter', decode);
  link.addEventListener('focus', decode);
  link.addEventListener('pointerleave', reset);
  link.addEventListener('blur', reset);
  reducedMotion.addEventListener('change', reset);
})();
