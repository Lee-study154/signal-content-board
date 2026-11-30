/* Allan #153. Measure the resting card so its rotation cannot shift the pointer origin. */
(() => {
  const card = document.querySelector('.home-brief');
  const enabled = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  let frame = 0, pointer, resting;
  function reset() {
    cancelAnimationFrame(frame);
    frame = 0; resting = pointer = null;
    card.classList.remove('tilting');
    // Keep the reflection at its last position while it fades out.
    for (const key of ['--tilt-x','--tilt-y']) card.style.removeProperty(key);
  }
  function draw() {
    frame = 0;
    const x = Math.max(0, Math.min(1, (pointer.clientX - resting.left) / resting.width));
    const y = Math.max(0, Math.min(1, (pointer.clientY - resting.top) / resting.height));
    card.style.setProperty('--tilt-x', ((.5 - y) * 27) + 'deg');
    card.style.setProperty('--tilt-y', ((x - .5) * 32) + 'deg');
    card.style.setProperty('--glare-x', x * 100 + '%');
    card.style.setProperty('--glare-y', y * 100 + '%');
    card.classList.add('tilting');
  }
  function track(event) {
    if (!enabled.matches || event.pointerType !== 'mouse') return;
    if (!resting) {
      const group = card.parentElement.getBoundingClientRect();
      resting = {left:group.left, top:group.top, width:card.offsetWidth, height:card.offsetHeight};
    }
    pointer = event;
    if (!frame) frame = requestAnimationFrame(draw);
  }
  card.addEventListener('pointerenter', track);
  card.addEventListener('pointermove', track, {passive:true});
  card.addEventListener('pointerleave', reset);
  card.addEventListener('pointercancel', reset);
  window.addEventListener('resize', reset);
  window.addEventListener('scroll', reset, {capture:true,passive:true});
  window.addEventListener('blur', reset);
  enabled.addEventListener('change', reset);
})();
