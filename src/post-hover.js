/* Allan #157: show the verified original next to the post being read. */
(() => {
  let feed = new Map((window.SIGNAL_DEMO?.items || []).map(item => [item.id, item]));
  document.addEventListener('signal:data-loaded', event => {
    const next = event.detail?.items || window.SIGNAL_DEMO?.items || [];
    feed = new Map(next.map(item => [item.id, item]));
  });
  const rowSelector = '.feed-card, .timeline-entry, .saved-row';
  const panel = document.createElement('figure');
  panel.className = 'post-hover-preview';
  panel.id = 'post-hover-preview';
  panel.hidden = true;
  panel.innerHTML = '<div class="post-hover-media"><img alt=""><video class="post-hover-video" autoplay muted loop playsinline preload="auto" referrerpolicy="no-referrer" hidden></video><span class="post-hover-badge" hidden>PREVIEW</span></div><figcaption></figcaption><p hidden></p>';
  const picture = panel.querySelector('img');
  const video = panel.querySelector('video');
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.loop = true;
  const badge = panel.querySelector('.post-hover-badge');
  const caption = panel.querySelector('figcaption');
  const summary = panel.querySelector('p');
  document.body.append(panel);
  const hover = matchMedia('(any-hover:hover)');
  let row, trigger, pointer, frame, described;
  let stackHover, hoverTimer, pendingCard, pendingPoint;
  function stopVideo() {
    video.pause();
    video.hidden = true;
    badge.hidden = true;
    if (video.getAttribute('src')) video.removeAttribute('src');
    picture.hidden = false;
  }
  function clearStackHover() {
    clearTimeout(hoverTimer);
    stackHover?.classList.remove('stack-hover');
    stackHover = pendingCard = pendingPoint = null;
  }

  function close() {
    cancelAnimationFrame(frame);
    stopVideo();
    panel.hidden = true;
    row?.classList.remove('with-post-hover');
    if (trigger && described) {
      trigger.setAttribute('aria-describedby', described);
    } else if (trigger) trigger.removeAttribute('aria-describedby');
    row = trigger = pointer = described = null;
  }
  function place() {
    if (!row || !row.isConnected || !row.offsetHeight) return close();
    const rect = row.getBoundingClientRect();
    const width = panel.offsetWidth, height = panel.offsetHeight, gap = 12;
    const anchorX = pointer?.x ?? rect.right;
    const anchorY = pointer?.y ?? rect.top + rect.height / 2;
    const right = rect.right + gap, left = rect.left - gap - width;
    let x, y;
    if (right + width <= innerWidth - gap || left >= gap) {
      x = right + width <= innerWidth - gap ? right : left;
      y = anchorY - height / 2;
    } else {
      x = anchorX - width / 2;
      y = innerHeight - rect.bottom >= height + gap || rect.top < height + gap ? rect.bottom + gap : rect.top - height - gap;
    }
    panel.style.left = Math.max(gap, Math.min(innerWidth - width - gap, x))+'px';
    panel.style.top = Math.max(gap, Math.min(innerHeight - height - gap, y))+'px';
  }
  function show(target, position) {
    if (document.querySelector('dialog[open]')) return close();
    const next = target.closest(rowSelector);
    if (!next) return close();
    if (next === row) {
      pointer = position;
      cancelAnimationFrame(frame); frame = requestAnimationFrame(place);
      return;
    }
    close();
    const detail = next.querySelector('[data-detail], [data-saved-resource]');
    if (!detail) return;
    let original = next.querySelector('[data-source-preview]');
    const item = feed.get(detail.dataset.detail) || (window.SIGNAL_DEMO?.items || []).find(entry => entry.id === detail.dataset.detail);
    if (!original && item) {
      const source = sourcePreview(item.url, true);
      if (!source) return;
      const template = document.createElement('template');
      template.innerHTML = source;
      original = template.content.firstElementChild;
    }
    if (!original) return;
    const data = original.dataset;
    picture.src = data.sourcePreview;
    picture.alt = data.sourceAlt;
    if (item?.videoUrl) {
      video.muted = true;
      video.poster = data.sourcePreview;
      if (video.getAttribute('src') !== item.videoUrl) video.src = item.videoUrl;
      video.hidden = false;
      badge.hidden = false;
      picture.hidden = true;
      video.play().catch(() => {});
    } else {
      stopVideo();
    }
    caption.textContent = data.sourceLabel;
    summary.textContent = next.matches('.feed-card') ? item.summary_zh : '';
    summary.hidden = !summary.textContent;
    row = next; pointer = position;
    if (!position) {
      trigger = target; described = trigger.getAttribute('aria-describedby');
      trigger.setAttribute('aria-describedby',[described, panel.id].filter(Boolean).join(' '));
    }
    row.classList.add('with-post-hover'); panel.hidden = false; place();
  }
  picture.addEventListener('error',close);
  video.addEventListener('canplay', () => {
    if (!video.hidden && video.getAttribute('src')) video.play().catch(() => {});
  });
  video.addEventListener('error', () => {
    if (!video.getAttribute('src')) return;
    stopVideo();
  });
  document.addEventListener('pointermove',event => {
    if (event.pointerType !== 'mouse' || !hover.matches) return;
    const card = event.target.closest('.feed-stack > .feed-card');
    const point = {x:event.clientX, y:event.clientY};
    if (!card) { clearStackHover(); return show(event.target, point); }
    if (card === stackHover) return show(event.target, point);
    if (card === pendingCard) { pendingPoint = point; return; }
    close(); clearStackHover();
    pendingCard = card; pendingPoint = point;
    hoverTimer = setTimeout(() => {
      const target = document.elementFromPoint(pendingPoint.x,pendingPoint.y);
      if (target?.closest('.feed-card') !== card || document.querySelector('dialog[open]') || card.classList.contains('stack-covered')) return clearStackHover();
      stackHover = card; pendingCard = null;
      card.classList.add('stack-hover');
      show(target, pendingPoint);
    }, 130);
  },{passive:true});
  document.addEventListener('pointerout',event => {
    if (row && !row.contains(event.relatedTarget)) close();
    const stack = stackHover || pendingCard;
    if (stack && !stack.contains(event.relatedTarget)) clearStackHover();
  });
  document.addEventListener('focusin',event => {
    if (event.target.matches(':focus-visible')) show(event.target,null);
  });
  document.addEventListener('focusout',close);
  document.addEventListener('click',() => {clearStackHover(); close();},true);
  document.addEventListener('keydown',event => {if (event.key === 'Escape') {clearStackHover(); close();}});
  document.addEventListener('scroll',() => {
    if (pendingCard || stackHover) {
      clearStackHover();
      if (pointer) close();
      return;
    }
    if (!row) return;
    const point = pointer;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (!point) return place();
      const visible = document.elementFromPoint(point.x,point.y);
      if (visible) show(visible,point); else close();
    });
  },{capture:true,passive:true});
  window.addEventListener('blur', () => {clearStackHover(); close();});
  window.addEventListener('resize', close);
  new MutationObserver(() => {if (row && (!row.isConnected || !row.offsetHeight)) close();})
    .observe(document.querySelector('.content'), {childList:true,subtree:true});
})();
