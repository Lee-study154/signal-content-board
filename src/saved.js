/* Saved library view and resource detail drawer. */
(() => {
  const store = window.SignalSavedStore;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
  const labels = {All:'All',Note:'Text',Website:'Websites',Video:'Videos',Article:'Articles',Repo:'Repos',Post:'Posts'};
  const platforms = ['All', 'TikTok', 'X', 'GitHub', 'Websites', 'Direct'];
  const sampleIds = new Set(['video-components', 'video-motion', 'boardui', 'heroui', 'sakuga']);
  let platform = 'All', detailId = '';
  const facets = {Topic:new Set(), Collection:new Set(), Status:new Set()};
  const root = document.querySelector('#saved-page');
  root.innerHTML = '<div class="saved-heading"><nav id="saved-platforms" aria-label="Filter by platform"></nav>' +
    '<div class="saved-actions"><button type="button" class="saved-button" id="saved-new-collection">New collection +</button><button type="button" class="saved-button primary" id="saved-share">Add to Saved +</button></div></div>' +
    '<nav class="saved-collection-nav" id="saved-collection-nav" aria-label="Filter by collection"></nav>' +
    '<div class="saved-list card"><div class="library-filterbar" role="group" aria-label="Filter resources">' +
    Object.keys(facets).map(name => '<button type="button" class="facet-trigger" data-facet="'+name+'" aria-haspopup="menu" aria-expanded="false" aria-controls="library-facet-menu"><i aria-hidden="true">+</i>'+name+'<span class="facet-total" hidden></span></button>').join('') +
    '<button type="button" class="facet-reset" data-saved-reset hidden>Reset <span aria-hidden="true">×</span></button>' +
    '<span id="library-result-count" role="status"></span></div>' +
    '<div class="saved-list-head"><span>Resource</span><span>Topics</span><span>Status</span></div><div id="saved-rows"></div></div>' +
    '<div class="saved-secondary"><button data-saved-import>Import website links ↗</button></div>' +
    '<p id="saved-notice" class="saved-notice" role="status" aria-live="polite"></p>';
  const filterMenu = document.createElement('div');
  filterMenu.id = 'library-facet-menu';
  filterMenu.className = 'library-facet-menu';
  filterMenu.setAttribute('popover', 'manual');
  filterMenu.setAttribute('role','menu');
  filterMenu.tabIndex = -1;
  root.append(filterMenu);
  let openFacet = '', facetOptions = {};
  const triggerFor = name => root.querySelector('[data-facet="'+name+'"]');
  function positionMenu() {
    if (!openFacet || !filterMenu.matches(':popover-open')) return;
    const box = triggerFor(openFacet).getBoundingClientRect();
    const below = innerHeight - box.bottom - 12, above = box.top - 12;
    const upward = below < 190 && above > below;
    filterMenu.style.maxHeight = Math.max(30, upward ? above : below)+'px';
    filterMenu.style.left = Math.max(8, Math.min(box.left, innerWidth-filterMenu.offsetWidth-8))+'px';
    filterMenu.style.top = (upward ? box.top-filterMenu.offsetHeight-4 : box.bottom+4)+'px';
  }
  function renderMenu() {
    if (!openFacet) return;
    const selected = facets[openFacet];
    const focused = filterMenu.contains(document.activeElement) ? document.activeElement.dataset.value : undefined;
    filterMenu.setAttribute('aria-label',openFacet);
    filterMenu.innerHTML = '<div class="facet-caption" aria-hidden="true">'+openFacet+'</div>' + facetOptions[openFacet].map(({value,label,count}) =>
      '<button type="button" role="menuitemcheckbox" tabindex="-1" data-value="'+esc(value)+'" aria-checked="'+selected.has(value)+'"><i aria-hidden="true"></i><span>'+esc(label)+'</span><small>'+count+'</small></button>').join('') +
      (facetOptions[openFacet].length ? '' : '<p class="facet-empty">暂无可选主题</p>') +
      (selected.size ? '<button type="button" role="menuitem" tabindex="-1" class="facet-clear">Clear filter</button>' : '');
    positionMenu();
    if (focused !== undefined) filterMenu.querySelector('[data-value="'+CSS.escape(focused)+'"]')?.focus({preventScroll:true});
  }
  function closeMenu(restoreFocus) {
    if (!openFacet) return;
    const trigger = triggerFor(openFacet);
    filterMenu.hidePopover();
    if (restoreFocus) trigger.focus({preventScroll:true});
  }
  filterMenu.addEventListener('beforetoggle', event => {
    if (event.newState === 'closed' && openFacet) {
      triggerFor(openFacet).setAttribute('aria-expanded','false'); openFacet = '';
    }
  });
  function showMenu(trigger, last = false) {
    if (filterMenu.matches(':popover-open')) closeMenu(false);
    openFacet = trigger.dataset.facet;
    renderMenu(); filterMenu.showPopover({source:trigger});
    trigger.setAttribute('aria-expanded','true'); positionMenu();
    const choices = filterMenu.querySelectorAll('button');
    (choices[last ? choices.length-1 : 0] || filterMenu).focus();
  }
  document.addEventListener('pointerdown', event=>{
    if (openFacet && !filterMenu.contains(event.target) && !event.target.closest('[data-facet]')) closeMenu(false);
  });
  document.addEventListener('focusin', event=>{
    if (openFacet && !filterMenu.contains(event.target) && !event.target.closest('[data-facet]')) closeMenu(false);
  });
  window.addEventListener('resize',positionMenu);
  window.addEventListener('scroll',positionMenu,{passive:true});
  root.addEventListener('keydown',event=>{
    if (!openFacet) {
      if (event.target.matches('[data-facet]') && ['ArrowDown','ArrowUp'].includes(event.key)) {
        event.preventDefault(); showMenu(event.target,event.key==='ArrowUp');
      }
      return;
    }
    if (event.key==='Escape' || event.key==='Tab') {
      if (event.key==='Escape') event.preventDefault();
      closeMenu(true); return;
    }
    const choices = [...filterMenu.querySelectorAll('button')];
    if (!choices.length || !filterMenu.contains(event.target)) return;
    const index = choices.indexOf(document.activeElement);
    const targets = {ArrowDown:(index+1)%choices.length,ArrowUp:(index+choices.length-1)%choices.length,Home:0,End:choices.length-1};
    if (event.key in targets) {event.preventDefault(); choices[targets[event.key]].focus();}
  });
  filterMenu.addEventListener('click',event=>{
    const option = event.target.closest('[data-value]');
    if (option) {
      const value = option.dataset.value, selected = facets[openFacet];
      if (selected.has(value)) selected.delete(value); else selected.add(value);
      render();
    } else if (event.target.closest('.facet-clear')) {facets[openFacet].clear(); closeMenu(true); render();}
  });
  const drawer = document.createElement('dialog');
  drawer.id = 'saved-drawer'; drawer.className = 'saved-drawer'; drawer.setAttribute('aria-label','Resource details');
  document.body.append(drawer);
  let drawerTrigger = null, drawerScroll = [0, 0], drawerOverflow = '', drawerAnimation = null, drawerClosing = false;
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function closeDrawer() {
    if (!drawer.open || drawerClosing) return;
    if (postExpansion.close(drawer)) return;
    drawerAnimation?.cancel();
    if (reducedMotion()) { drawer.close(); return; }
    drawerClosing = true;
    drawer.classList.add('is-closing');
    drawerAnimation = drawer.animate([{transform:'translateX(0)',opacity:1},{transform:'translateX(32px)',opacity:0}], {duration:200,easing:'cubic-bezier(.4,0,1,1)'});
    drawerAnimation.finished.then(() => drawer.close()).catch(() => {});
  }
  drawer.addEventListener('cancel', event => { event.preventDefault(); closeDrawer(); });
  drawer.addEventListener('keydown', event => {
    event.stopPropagation();
    if (event.key !== 'Tab') return;
    const controls = [...drawer.querySelectorAll('button, a[href], input, select, textarea')].filter(control => !control.disabled && control.offsetParent);
    const first = controls[0], last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus({preventScroll:true}); }
    if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus({preventScroll:true}); }
  });
  drawer.addEventListener('close', () => {
    drawerAnimation?.cancel(); drawerClosing = false; drawer.classList.remove('is-closing');
    document.documentElement.style.overflow = drawerOverflow;
    if (document.querySelector('dialog[open]')) return;
    const replacement = [...document.querySelectorAll('[data-saved-resource], [data-home-resource]')].find(button => (button.dataset.savedResource || button.dataset.homeResource) === detailId && button.offsetParent);
    const trigger = drawerTrigger?.isConnected ? drawerTrigger : replacement;
    trigger?.focus({preventScroll:true});
    window.scrollTo({left:drawerScroll[0],top:drawerScroll[1],behavior:'instant'});
  });
  const collectionDialog = document.createElement('dialog');
  collectionDialog.className = 'saved-dialog'; collectionDialog.setAttribute('aria-label','New collection');
  collectionDialog.innerHTML = `<form id="saved-collection-form"><div class="saved-dialog-heading"><h2>New collection<span class="dot">.</span></h2><button type="button" data-collection-close aria-label="Close">×</button></div><label class="saved-field">Name<input name="name" placeholder="例如：前端组件" required maxlength="80"></label><p class="saved-form-error" role="alert"></p><button class="saved-button primary">Create collection ↗</button></form>`;
  document.body.append(collectionDialog);
  function notice(message) { document.querySelector('#saved-notice').textContent = message; }
  function isExample(resource) {
    return resource.origin === 'example' || (!resource.origin && sampleIds.has(resource.id));
  }
  function tagsOf(resource) { return store.topicTags(resource.tags); }
  function render() {
    const snapshot = store.getSnapshot();
    const personal = snapshot.resources.filter(resource => !isExample(resource));
    const {Topic,Collection,Status} = facets;
    const scoped = Collection.size ? snapshot.resources.filter(resource => resource.collectionIds.some(id => Collection.has(id))) : personal;
    const withinPlatform = resource => platform === 'All' || store.platformFor(resource) === platform;
    const byPlatform = scoped.filter(withinPlatform);
    const topicValues = resource => tagsOf(resource).length ? tagsOf(resource).map(tag=>'+'+tag) : ['-'];
    const matchesTopic = resource => !Topic.size || topicValues(resource).some(value=>Topic.has(value));
    const matchesStatus = resource => !Status.size || Status.has(resource.status);
    const searched = byPlatform;
    const visible = searched.filter(resource=>matchesTopic(resource) && matchesStatus(resource));
    const availableTopics = new Set([...Topic,...byPlatform.flatMap(topicValues)]);
    const topicCountRows = searched.filter(matchesStatus);
    const statusCountRows = searched.filter(matchesTopic);
    const collectionCountRows = snapshot.resources.filter(resource=>withinPlatform(resource) && matchesTopic(resource) && matchesStatus(resource));
    facetOptions = {
      Topic:[...availableTopics].sort((a,b)=>a==='-' ? 1 : b==='-' ? -1 : a.localeCompare(b,'zh-CN')).map(value=>({value,label:value==='-'?'未分类':value.slice(1),count:topicCountRows.filter(resource=>topicValues(resource).includes(value)).length})),
      Collection:snapshot.collections.map(group=>({value:group.id,label:group.name+(['frontend','motion'].includes(group.id)?' · 示例':''),count:collectionCountRows.filter(resource=>resource.collectionIds.includes(group.id)).length})),
      Status:[['want','Want to try'],['tried','Tried']].map(([value,label])=>({value,label,count:statusCountRows.filter(resource=>resource.status===value).length}))
    };
    const active = Boolean(platform!=='All' || Topic.size || Status.size || Collection.size);
    for (const [name, selected] of Object.entries(facets)) {
      const trigger = triggerFor(name), total = trigger.querySelector('.facet-total');
      total.hidden = !selected.size; total.textContent = selected.size;
      trigger.classList.toggle('is-active',Boolean(selected.size));
      trigger.setAttribute('aria-label',name+(selected.size?' · '+selected.size+' selected':''));
    }
    root.querySelector('#saved-collection-nav').innerHTML = '<button type="button" data-collection-filter="" aria-pressed="'+!Collection.size+'">All resources <span>'+personal.length+'</span></button>' + snapshot.collections.map(group => {
      const label = group.name + (['frontend','motion'].includes(group.id) ? ' · 示例' : '');
      const count = snapshot.resources.filter(resource => resource.collectionIds.includes(group.id)).length;
      const selected = Collection.has(group.id);
      return '<span class="collection-chip'+(selected?' is-selected':'')+'"><button type="button" data-collection-filter="'+esc(group.id)+'" aria-pressed="'+selected+'"><span class="collection-folder" aria-hidden="true">'+outlineIcon('<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>')+'</span>'+esc(label)+'<span>'+count+'</span></button><button type="button" class="collection-delete-btn" data-collection-delete="'+esc(group.id)+'" aria-label="删除分组 '+esc(group.name)+'" title="删除分组">×</button></span>';
    }).join('') + '<button type="button" class="collection-add-chip" data-collection-add title="新建分组">+ 新建分组</button>';
    renderMenu();
    root.querySelector('[data-saved-reset]').hidden = !active;
    root.querySelector('#library-result-count').textContent = visible.length+(visible.length===1?' resource':' resources');
    root.querySelector('#saved-platforms').innerHTML = platforms.filter(name => name !== 'Direct' || platform === name || scoped.some(resource => store.platformFor(resource) === 'Direct')).map(name => {
      const icon = ['All','Direct'].includes(name) ? '' : '<span class="platform-icon">' + platformIcon(name) + '</span>';
      return '<button data-library-platform="' + name + '" aria-pressed="' + (name === platform) + '">' + icon + name + '</button>';
    }).join('');
    document.querySelector('#saved-count').textContent = personal.length;
    root.querySelector('#saved-rows').innerHTML = visible.length ? visible.map(resourceRow).join('') :
      '<div class="saved-empty"><strong>' + (active ? '当前筛选下没有内容' : '还没有收藏内容') + '</strong><p>' +
      (active ? '调整上方筛选或搜索词后再试。' : '在 Board 点击 ♡，或用 Add to Saved 收录你主动分享的内容。') + '</p>' +
      (active ? '' : '<button class="saved-button" data-collection-example>查看示例收藏 ↗</button>') + '</div>';
  }
  function formatSavedTime(value) {
    if (!value) return '';
    const text = String(value).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
    const date = new Date(text);
    if (Number.isNaN(date.getTime())) return text;
    const pad = n => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }
  function resourceRow(resource) {
    const name = store.platformFor(resource);
    const tags = tagsOf(resource);
    const origin = isExample(resource) ? '示例' : resource.origin === 'shared' ? '主动分享' : resource.legacyId ? '点赞收藏' : '手动收录';
    const addedAt = formatSavedTime(resource.createdAt);
    const context = tags.length ? tags.map(tag => '<span class="saved-tag">' + esc(tag) + '</span>').join('') : '<span class="saved-untagged">未分类</span>';
    const selected = resource.status === 'tried';
    return '<article class="saved-row"><div class="saved-resource">' + (sourcePreview(resource.url, true, resource) || '<span class="saved-resource-mark platform-icon">' + (name === 'Direct' ? '✎' : platformIcon(name)) + '</span>') + '<button class="saved-resource-copy" data-saved-resource="' + esc(resource.id) + '"><strong>' + esc(resource.title) + '</strong><small>' + esc(name) + ' · ' + origin + '</small><p>' + esc(resource.summary) + '</p>' + (addedAt ? '<time class="saved-added-time" datetime="' + esc(resource.createdAt) + '">入库时间 · ' + esc(addedAt) + '</time>' : '') + '</button></div>' +
      '<div class="saved-context saved-tag-list">' + context + '</div><div class="saved-row-actions"><button class="saved-state ' + (selected ? 'tried' : '') + '" data-saved-toggle="' + esc(resource.id) + '" aria-label="Change status of ' + esc(resource.title) + '">' + (selected ? '✓ Tried' : 'Want to try') + '</button><button type="button" class="saved-delete-btn" data-saved-delete="' + esc(resource.id) + '" aria-label="删除 ' + esc(resource.title) + '" title="删除这条收藏">×</button></div></article>';
  }
  function sourceHTML(source) {
    let url = ''; try { url = store.normalizeUrl(source.url); } catch {}
    return `<article class="saved-source"><a ${url ? `href="${esc(url)}" target="_blank" rel="noopener noreferrer"` : ''}>${esc(source.title || 'Source video')} <span>↗</span></a><small>Author · ${esc(source.author || '未提供')}<br>Position · ${esc(source.position || '未提供')}</small><p>${esc(source.evidence || '未提供证据片段。')}</p></article>`;
  }
  function openResource(id, trigger = document.activeElement) {
    const snapshot = store.getSnapshot();
    const resource = snapshot.resources.find(value=>value.id===id);
    if (!resource) return;
    if (!drawer.open) {
      drawerTrigger = trigger;
      drawerScroll = [window.scrollX, window.scrollY];
      drawerOverflow = document.documentElement.style.overflow;
    }
    detailId = id;
    let safeUrl = ''; try { safeUrl = store.normalizeUrl(resource.url); } catch {}
    const typePaths = {
      Video:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
      Repo:'<path d="m8 8-4 4 4 4m8-8 4 4-4 4m-3-10-2 12"/>',
      Post:'<path d="M20 15a3 3 0 0 1-3 3H9l-5 3V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z"/>'
    };
    const typeGlyph = resource.type === 'Website' ? websiteIcon : outlineIcon(typePaths[resource.type] || '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8m-8 4h8m-8 4h5"/>');
    drawer.innerHTML = `<form id="saved-detail-form"><div class="saved-drawer-top"><span class="resource-kind"><i aria-hidden="true">${typeGlyph}</i>${labels[resource.type] || 'Resource'}</span><button type="button" data-saved-close class="detail-close" aria-label="Close resource details"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m18 6-12 12M6 6l12 12"/></svg></button></div><h2>${esc(resource.title)}</h2>${sourcePreview(resource.url, false, resource)}<p class="saved-drawer-summary">${esc(resource.summary)}</p>${safeUrl ? `<a class="saved-button primary saved-open" href="${esc(safeUrl)}" target="_blank" rel="noopener noreferrer">${resource.type === 'Website' ? 'Open website' : 'Open source'} ↗</a>` : ''}<label class="saved-field">Status<select name="status"><option value="want" ${resource.status==='want'?'selected':''}>Want to try</option><option value="tried" ${resource.status==='tried'?'selected':''}>Tried</option></select></label><label class="saved-field">Topics<input name="tags" value="${esc(tagsOf(resource).join('，'))}" placeholder="用逗号分隔主题"></label><fieldset class="saved-checks"><legend>Collections</legend>${snapshot.collections.map(collection=>`<label><input type="checkbox" name="collections" value="${esc(collection.id)}" ${resource.collectionIds.includes(collection.id)?'checked':''}><span>${esc(collection.name)}${['frontend','motion'].includes(collection.id)?' · 示例':''}</span></label>`).join('')}</fieldset><label class="saved-field">Personal note<textarea name="note" rows="4" placeholder="为什么收藏？试用后感觉如何？">${esc(resource.note)}</textarea></label><div class="saved-detail-save"><button class="saved-button primary">Save changes ↗</button><button type="button" class="saved-button saved-delete-drawer-btn" data-saved-delete="${esc(resource.id)}">删除</button><span id="saved-detail-status" role="status" aria-live="polite"></span></div><div class="saved-source-heading"><h3>Sources</h3>${resource.type==='Video'?`<button type="button" class="saved-button" data-saved-import="${esc(resource.id)}">Add websites +</button>`:''}</div><div>${resource.sources.length ? resource.sources.map(sourceHTML).join('') : '<p class="saved-muted">手动添加的链接，没有关联来源。</p>'}</div></form>`;
    if (!drawer.open) {
      document.documentElement.style.overflow = 'hidden';
      drawer.showModal();
      drawer.querySelector('[data-saved-close]').focus({preventScroll:true});
      drawer.scrollTop = 0;
      if (!postExpansion.open(drawer, trigger) && !reducedMotion()) drawerAnimation = drawer.animate([{transform:'translateX(32px)',opacity:0},{transform:'translateX(0)',opacity:1}], {duration:200,easing:'cubic-bezier(.2,.8,.2,1)'});
    }
    drawer.scrollTop = 0;
  }
  function navigate() { if (root.hidden) document.dispatchEvent(new CustomEvent('signal:navigate',{detail:{page:'saved'}})); }
  function openLibrary(nextPlatform = 'All', nextCollection = '') {
    platform = platforms.includes(platformName(nextPlatform)) ? platformName(nextPlatform) : 'All';
    closeMenu(false);
    for (const selected of Object.values(facets)) selected.clear();
    if (nextCollection) facets.Collection.add(nextCollection);
    notice(''); navigate(); render();
  }
  function openCollection(id) { openLibrary('All', id || ''); }
  document.addEventListener('signal:saved-change', render);
  root.querySelector('#saved-share').addEventListener('click', () => window.SignalShare.open());
  document.addEventListener('click',event=>{
    const trigger = event.target.closest('[data-facet]');
    if (trigger) {if (openFacet===trigger.dataset.facet) closeMenu(true); else showMenu(trigger);}
    const platformButton = event.target.closest('[data-library-platform]');
    if (platformButton) { platform = platformButton.dataset.libraryPlatform; facets.Topic.clear(); render();
      root.querySelector('[data-library-platform="'+platform+'"]').focus({preventScroll:true}); }
    if (event.target.closest('[data-page="saved"]')) openLibrary();
    const resource = event.target.closest('[data-saved-resource]') || (event.target.closest('.source-zoom-thumb') && event.target.closest('.saved-row, .day-update-row')?.querySelector('[data-saved-resource]'));
    if (resource) openResource(resource.dataset.savedResource, event.target.closest('button') || resource);
    const toggle = event.target.closest('[data-saved-toggle]');
    if (toggle) {
      const item = store.getSnapshot().resources.find(value=>value.id===toggle.dataset.savedToggle);
      try { store.updateResource(item.id,{status:item.status==='want'?'tried':'want'}); notice('使用状态已保存。'); } catch(error) { notice(error.message); }
    }
    const delBtn = event.target.closest('[data-saved-delete]');
    if (delBtn) {
      const id = delBtn.dataset.savedDelete;
      const item = store.getSnapshot().resources.find(value => value.id === id);
      const label = item?.title ? `「${item.title}」` : '这条收藏';
      if (!confirm(`确定删除${label}吗？`)) return;
      try {
        store.deleteResource(id);
        if (drawer.open && detailId === id) closeDrawer();
        notice(`已删除${label}。`);
      } catch (error) {
        notice(error.message);
      }
    }
    const collectionDelete = event.target.closest('[data-collection-delete]');
    if (collectionDelete) {
      const id = collectionDelete.dataset.collectionDelete;
      const group = store.getSnapshot().collections.find(value => value.id === id);
      const label = group?.name ? `「${group.name}」` : '这个分组';
      if (!confirm(`确定删除分组${label}吗？分组内的收藏仍会保留在 All resources 中。`)) return;
      try {
        store.deleteCollection(id);
        facets.Collection.delete(id);
        render();
        notice(`已删除分组${label}。`);
      } catch (error) {
        notice(error.message);
      }
      return;
    }
    const collectionFilter = event.target.closest('[data-collection-filter]');
    if (collectionFilter) {
      const id = collectionFilter.dataset.collectionFilter;
      if (!id) facets.Collection.clear();
      else if (facets.Collection.has(id)) facets.Collection.delete(id);
      else facets.Collection.add(id);
      render(); root.querySelector('[data-collection-filter="'+CSS.escape(id)+'"]')?.focus({preventScroll:true});
    }
    if (event.target.closest('[data-collection-example]')) openCollection('frontend');
    if (event.target.closest('[data-saved-reset]')) {openLibrary(); triggerFor('Topic').focus({preventScroll:true});}
    if (event.target.closest('#saved-new-collection, [data-collection-add]')) { collectionDialog.querySelector('form').reset(); collectionDialog.querySelector('.saved-form-error').textContent = ''; collectionDialog.showModal(); }
    if (event.target.closest('[data-collection-close]')) collectionDialog.close();
    if (event.target.closest('[data-saved-close]')) closeDrawer();
  });
  collectionDialog.querySelector('form').addEventListener('submit',event=>{
    event.preventDefault();
    try { const collection=store.createCollection(new FormData(event.target).get('name')); collectionDialog.close(); openCollection(collection.id); }
    catch(error) { collectionDialog.querySelector('.saved-form-error').textContent=error.message; }
  });
  drawer.addEventListener('submit',event=>{
    event.preventDefault(); const form = new FormData(event.target);
    try { store.updateResource(detailId,{status:form.get('status'),note:form.get('note'),tags:store.topicTags(form.get('tags')),collectionIds:form.getAll('collections')}); document.querySelector('#saved-detail-status').textContent='Saved · 已保存'; }
    catch(error) { document.querySelector('#saved-detail-status').textContent=error.message; }
  });
  window.SignalSaved = {showLibrary:openLibrary,currentCollection:()=>facets.Collection.size===1?[...facets.Collection][0]:'',getSnapshot:store.getSnapshot,render,openResource,openCollection,notifyLegacyChange:store.notifyLegacyChange,openImport:sourceId=>window.SignalSavedImport.open(sourceId),esc};
})();
