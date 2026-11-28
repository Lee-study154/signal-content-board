/* Keep the resource image in the same viewport coordinate space across native dialogs. */
const postExpansion = (() => {
  const sessions = new WeakMap();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const rows = '.feed-card, .timeline-entry, .saved-row, .weekly-resource, .day-update-row';
  const timing = { duration: 600, easing: 'cubic-bezier(.32,0,.15,1)', fill: 'both' };
  let hoverOrigin = null;
  function captureHover(event) {
    hoverOrigin = null;
    const trigger = event.target.closest('[data-detail], [data-saved-resource]');
    if (!trigger?.closest('.with-post-hover')) return;
    const image = document.querySelector('#post-hover-preview:not([hidden]) img');
    if (image) hoverOrigin = { trigger, src:image.src, rect:image.getBoundingClientRect() };
  }
  document.addEventListener('pointerdown', captureHover, true);
  document.addEventListener('click', event => { if (!event.detail) captureHover(event); }, true);

  function frame(rect, radius) {
    return { left: rect.left+'px', top: rect.top+'px', width: rect.width+'px', height: rect.height+'px', borderRadius: radius };
  }
  function visible(rect) {
    return rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.right > 0 && rect.top < innerHeight && rect.left < innerWidth;
  }
  function stop(session) {
    session.animations.forEach(animation => animation.cancel());
    session.animations = [];
    session.flight?.remove();
    session.surface?.remove();
    session.flight = session.surface = null;
    session.dialog.classList.remove('post-morphing', 'post-retracting');
    session.hero?.classList.remove('post-image-in-flight');
    session.thumb?.classList.remove('post-image-in-flight');
  }
  function travel(session, start, end, backwards, opacity = backwards ? 1 : 0) {
    const { dialog, hero, thumb } = session;
    stop(session);
    const bounds = dialog.getBoundingClientRect();
    const style = getComputedStyle(dialog);
    const surface = document.createElement('div');
    surface.className = 'post-detail-surface';
    surface.setAttribute('aria-hidden', 'true');
    Object.assign(surface.style, frame(bounds, style.borderRadius), {
      background: style.backgroundColor, border: style.border, borderRadius: style.borderRadius, boxShadow: style.boxShadow
    });
    const flight = hero.cloneNode(false);
    flight.className = 'post-image-flight';
    flight.removeAttribute('loading');
    flight.alt = '';
    flight.setAttribute('aria-hidden', 'true');
    session.surface = surface;
    session.flight = flight;
    const children = [...dialog.children];
    dialog.append(surface, flight);
    hero.classList.add('post-image-in-flight');
    thumb.classList.add('post-image-in-flight');
    dialog.classList.add('post-morphing');
    dialog.classList.toggle('post-retracting', backwards);
    const duration = backwards ? 330 : timing.duration;
    for (const node of [surface, ...children]) {
      session.animations.push(node.animate(backwards ? [{opacity}, {opacity:0, offset:.7}, {opacity:0}] : [{opacity:0}, {opacity:0, offset:.15}, {opacity:1}], { ...timing, duration }));
    }
    const animation = flight.animate([frame(start, '5px'), frame(end, '7px')], {...timing, duration});
    session.animations.push(animation);
    animation.finished.then(() => {
      if (session.flight !== flight) return;
      stop(session);
      if (backwards) dialog.close();
    }).catch(() => {});
  }
  function open(dialog, trigger) {
    if (reduced.matches || !trigger?.isConnected) return false;
    const thumb = trigger.closest(rows)?.querySelector('.source-zoom-thumb img');
    const hero = dialog.querySelector('.source-figure img');
    const session = {dialog, trigger, hero, thumb, animations:[], closing:false};
    const preview = hoverOrigin;
    hoverOrigin = null;
    const start = preview?.trigger === trigger && preview.src === hero?.src ? preview.rect : thumb?.getBoundingClientRect();
    const end = hero?.getBoundingClientRect();
    if (thumb && hero && thumb.src === hero.src && visible(start) && visible(end)) {
      travel(session, start, end, false);
    } else {
      const from = trigger.getBoundingClientRect();
      if (!visible(from) || dialog.id !== 'modal') return false;
      const to = dialog.getBoundingClientRect();
      const x = (from.left + from.width / 2 - to.left - to.width / 2) * .14;
      const y = (from.top + from.height / 2 - to.top - to.height / 2) * .14;
      session.fallback = 'translate('+x+'px,'+y+'px) scale(.95)';
      session.animations.push(dialog.animate([{opacity:0,transform:session.fallback}, {opacity:1,transform:'none'}], {duration:210, easing:'ease-out'}));
    }
    sessions.set(dialog,session);
    dialog.addEventListener('close', () => { stop(session); sessions.delete(dialog); }, {once:true});
    return true;
  }
  function close(dialog) {
    const session = sessions.get(dialog);
    if (!session) return false;
    if (session.closing) return true;
    session.closing = true;
    const origin = session.thumb?.getBoundingClientRect();
    const current = (session.flight || session.hero)?.getBoundingClientRect();
    if (reduced.matches) {
      stop(session);
      dialog.close();
    } else if (origin && current && visible(origin) && visible(current) && !session.fallback) {
      const opacity = session.surface ? Number(getComputedStyle(session.surface).opacity) : 1;
      travel(session, current, origin, true, opacity);
    } else {
      stop(session);
      const animation = dialog.animate([{opacity:1}, {opacity:0,transform:session.fallback || 'none'}], {duration:150,easing:'ease-in'});
      session.animations.push(animation);
      animation.finished.then(() => dialog.close()).catch(() => {});
    }
    return true;
  }
  return {open,close};
})();
