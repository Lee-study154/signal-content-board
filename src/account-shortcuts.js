(() => {
  const trigger = document.querySelector('.accounts-mobile');
  const desktop = matchMedia('(min-width:761px) and (min-height:521px), (min-width:961px)');
  if (!trigger) return;
  function collapse() {
    if (!desktop.matches) return;
    trigger.setAttribute('aria-expanded', 'false');
  }
  trigger.addEventListener('click', () => {
    if (!desktop.matches) return;
    trigger.setAttribute('aria-expanded', String(trigger.getAttribute('aria-expanded') !== 'true'));
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('#accounts-footer, .accounts-mobile')) collapse();
  });
  document.addEventListener('keydown', event => {
    if (desktop.matches && event.key === 'Escape' && trigger.getAttribute('aria-expanded') === 'true') {
      collapse();
      trigger.focus();
    }
  });
})();
