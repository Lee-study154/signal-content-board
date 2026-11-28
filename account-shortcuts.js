(() => {
  const trigger = document.querySelector('.accounts-mobile');
  function collapse() { trigger.setAttribute('aria-expanded', 'false'); }
  trigger.addEventListener('click', () => {
    trigger.setAttribute('aria-expanded', String(trigger.getAttribute('aria-expanded') !== 'true'));
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('#accounts-footer, .accounts-mobile')) collapse();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && trigger.getAttribute('aria-expanded') === 'true') {
      collapse();
      trigger.focus();
    }
  });
})();
