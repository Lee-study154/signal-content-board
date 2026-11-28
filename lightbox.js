/* Local source screenshots keep their own original-source links. */
(() => {
  const dialog = document.createElement('dialog');
  dialog.className = 'source-lightbox';
  dialog.setAttribute('aria-labelledby', 'source-lightbox-title');
  dialog.innerHTML = '<header class="source-lightbox-header"><h2 id="source-lightbox-title"></h2><button type="button" class="detail-close" aria-label="Close image preview" autofocus><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m18 6-12 12M6 6l12 12"/></svg></button></header><img class="source-lightbox-image" alt=""><footer class="source-lightbox-footer"><a target="_blank" rel="noopener noreferrer">Open original source ↗</a></footer>';
  document.body.append(dialog);
  const closeButton = dialog.querySelector('button');
  const image = dialog.querySelector('img');
  const source = dialog.querySelector('a');
  let trigger = null, scrollPositions = [], pageScroll = [0, 0], overflow = '', animation = null, closing = false;
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  function rememberScroll(button) {
    scrollPositions = [];
    for (let parent = button.parentElement; parent; parent = parent.parentElement) {
      if (parent.scrollHeight > parent.clientHeight || parent.scrollWidth > parent.clientWidth) {
        scrollPositions.push([parent, parent.scrollLeft, parent.scrollTop]);
      }
    }
    pageScroll = [window.scrollX, window.scrollY];
  }
  function restoreScroll() {
    for (const [element, left, top] of scrollPositions) element.scrollTo({left, top, behavior:'instant'});
    window.scrollTo({left:pageScroll[0], top:pageScroll[1], behavior:'instant'});
  }
  function open(button) {
    if (dialog.open) return;
    trigger = button;
    rememberScroll(button);
    image.src = button.dataset.sourcePreview;
    image.alt = button.dataset.sourceAlt || '';
    dialog.querySelector('h2').textContent = button.dataset.sourceLabel || image.alt;
    source.href = button.dataset.sourceUrl;
    overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    dialog.showModal();
    closeButton.focus({preventScroll:true});
    restoreScroll();
    if (!reducedMotion()) animation = dialog.animate([{opacity:0,transform:'scale(.98)'},{opacity:1,transform:'scale(1)'}], {duration:180,easing:'ease-out'});
  }
  function close() {
    if (!dialog.open || closing) return;
    animation?.cancel();
    if (reducedMotion()) { dialog.close(); return; }
    closing = true;
    animation = dialog.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.98)'}], {duration:160,easing:'ease-in'});
    animation.finished.then(() => dialog.close()).catch(() => {});
  }
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  dialog.addEventListener('close', () => {
    animation?.cancel(); closing = false;
    document.documentElement.style.overflow = overflow;
    if (trigger?.isConnected) trigger.focus({preventScroll:true});
    restoreScroll();
  });
  closeButton.addEventListener('click', close);
  dialog.addEventListener('click', event => {
    const bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) close();
  });
  dialog.addEventListener('keydown', event => {
    event.stopPropagation();
    if (event.key !== 'Tab') return;
    const leavingFirst = event.shiftKey && document.activeElement === closeButton;
    const leavingLast = !event.shiftKey && document.activeElement === source;
    if (leavingFirst || leavingLast) {
      event.preventDefault();
      (leavingFirst ? source : closeButton).focus({preventScroll:true});
    }
  });
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-source-preview]');
    if (button && !button.classList.contains('source-zoom-thumb')) { event.preventDefault(); open(button); }
  });
  for (const anchor of document.querySelectorAll('a.source-figure')) {
    const originalImage = anchor.querySelector('img');
    if (!originalImage) continue;
    const figure = document.createElement('figure');
    figure.className = anchor.className;
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'source-zoom';
    button.dataset.sourcePreview = originalImage.getAttribute('src');
    button.dataset.sourceAlt = originalImage.alt;
    const captionText = anchor.textContent.trim();
    button.dataset.sourceLabel = captionText.replace(/\s*↗$/, '') || originalImage.alt;
    button.dataset.sourceUrl = anchor.href;
    button.setAttribute('aria-label', '放大 ' + button.dataset.sourceLabel);
    button.append(originalImage);
    figure.append(button);
    if (captionText) {
      const caption = document.createElement('figcaption');
      const link = anchor.cloneNode(false);
      link.removeAttribute('class'); link.textContent = captionText;
      caption.append(link); figure.append(caption);
    }
    anchor.replaceWith(figure);
  }
})();
