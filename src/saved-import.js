/* Manual link review: no transcript or automatic extraction is implied. */
(() => {
  const store = window.SignalSavedStore;
  const dialog = document.createElement('dialog');
  dialog.className = 'saved-dialog saved-import-dialog'; dialog.setAttribute('aria-label','Review website links');
  document.body.append(dialog);
  let candidates = [], sourceId = '';
  const esc = value => window.SignalSaved.esc(value);
  const known = () => [...store.getSnapshot().resources, ...window.SIGNAL_DEMO.items.map(item=>({id:item.id,type:item.type,title:item.title,url:item.url,summary:item.summary_zh,sources:[{author:item.source,position:'未提供',evidence:'原型内容 · 未提取字幕'}]}))];
  function sourceFields(id) {
    const resource = known().find(value=>value.id===id);
    const source = resource?.sources?.[0];
    return {title:resource?.title || '',url:resource?.url || '',author:source?.author || '',position:source?.position || '',evidence:source?.evidence || ''};
  }
  function open(id = '') {
    sourceId = id; candidates = [];
    document.querySelectorAll('#saved-drawer[open], #modal[open]').forEach(element=>element.close());
    const fields = sourceFields(id);
    const snapshot = store.getSnapshot();
    const videos = snapshot.resources.filter(resource=>resource.type==='Video');
    dialog.innerHTML = `<form id="saved-import-form"><div class="saved-dialog-heading"><div><h2>Add websites<span class="dot">.</span></h2><p>粘贴链接，检查后再保存。每行一个，可在链接后用 | 补充名称。</p></div><button type="button" data-import-close aria-label="Close link review">×</button></div><label class="saved-field">Links<textarea id="saved-link-input" rows="4" placeholder="https://www.boardui.com/zh-hans | BoardUI&#10;https://www.heroui.pro/ | HeroUI Pro"></textarea></label><button type="button" class="saved-button" id="saved-review-links">Review links ↗</button><div id="saved-candidates"></div><fieldset class="saved-checks"><legend>Collections</legend>${snapshot.collections.map(collection=>`<label><input type="checkbox" name="collection" value="${esc(collection.id)}" ${collection.id===window.SignalSaved.currentCollection()?'checked':''}><span>${esc(collection.name)}</span></label>`).join('')}<label class="saved-inline-new">New collection<input name="newCollection" maxlength="80" placeholder="可选：新集合名称"></label></fieldset><details class="saved-source-form" ${id?'open':''}><summary>Source video <span>可选 · 只记录已知信息</span></summary><label class="saved-field">Saved video<select id="saved-source-picker"><option value="">Manual source</option>${videos.map(video=>`<option value="${esc(video.id)}" ${video.id===id?'selected':''}>${esc(video.title)}</option>`).join('')}</select></label><div class="saved-form-grid">${[['title','Title'],['url','URL'],['author','Author'],['position','Mention position']].map(([key,label])=>`<label class="saved-field">${label}<input name="source-${key}" value="${esc(fields[key])}" placeholder="${key==='position'?'未核验时间请留空':'可选'}" ${key==='url'?'type="url"':''}></label>`).join('')}</div><label class="saved-field">Evidence<textarea name="source-evidence" rows="2" placeholder="仅填写已确认的信息，不自动生成字幕或时间。">${esc(fields.evidence)}</textarea></label></details><p class="saved-form-error" id="saved-import-error" role="alert"></p><div class="saved-import-footer"><span id="saved-review-count">尚未检查链接</span><button class="saved-button primary" id="saved-confirm-links" disabled>Confirm & save ↗</button></div></form>`;
    if (id) {
      const related = snapshot.resources.filter(resource => resource.type === 'Website' && resource.sources.some(source => source.id === id));
      if (related.length) {
        candidates = related.map(resource => ({url:resource.url,title:resource.title,selected:true}));
        dialog.querySelector('#saved-link-input').value = related.map(resource => [resource.url,resource.title].join(' | ')).join('\n');
        renderCandidates();
      }
    }
    dialog.showModal();
    dialog.querySelector('#saved-link-input').focus();
  }
  function renderCandidates() {
    const snapshot = store.getSnapshot();
    const seen = new Set();
    dialog.querySelector('#saved-candidates').innerHTML = candidates.map((candidate,index)=>{
      let normalized='',error=''; try { normalized=store.normalizeUrl(candidate.url); } catch(issue) {error=issue.message;}
      const existing=snapshot.resources.find(resource=>resource.type==='Website' && resource.url===normalized);
      const duplicate=normalized && seen.has(normalized); seen.add(normalized);
      candidate.valid=!!normalized;
      if (!normalized) candidate.selected=false;
      return `<div class="saved-candidate ${error?'invalid':''}" data-candidate-index="${index}"><label class="saved-candidate-check"><input type="checkbox" data-candidate-select ${candidate.selected?'checked':''} ${error?'disabled':''}><span class="sr-only">Select website ${index+1}</span></label><div><input data-candidate-name value="${esc(candidate.title)}" aria-label="Website name ${index+1}"><input data-candidate-url value="${esc(candidate.url)}" aria-label="Website URL ${index+1}"><small>${esc(error || (existing?'Already saved · 将关联已有网站，保留备注':duplicate?'Duplicate · 合并为同一网站':'New website'))}</small></div></div>`;
    }).join('');
    updateCount();
  }
  function updateCount() {
    const selected=candidates.filter(candidate=>candidate.selected && candidate.valid).length;
    dialog.querySelector('#saved-review-count').textContent=`${selected} selected · ${candidates.length} reviewed`;
    dialog.querySelector('#saved-confirm-links').disabled=!selected;
  }
  dialog.addEventListener('click',event=>{
    if (event.target.closest('[data-import-close]')) dialog.close();
    if (event.target.closest('#saved-review-links')) {
      const lines=dialog.querySelector('#saved-link-input').value.split(/\n/).map(line=>line.trim()).filter(Boolean);
      if (!lines.length) { dialog.querySelector('#saved-import-error').textContent='先粘贴至少一个网站链接。'; return; }
      candidates=lines.map(line=>{ const [url,...name]=line.split('|'); let title=name.join('|').trim();try {title ||= new URL(url.trim()).hostname;} catch {title ||= '未命名网站';} return {url:url.trim(),title,selected:true}; });
      dialog.querySelector('#saved-import-error').textContent=''; renderCandidates();
    }
  });
  dialog.addEventListener('change',event=>{
    if (event.target.id==='saved-source-picker') {
      sourceId=event.target.value;
      const fields=sourceFields(sourceId);
      for (const [key,value] of Object.entries(fields)) dialog.querySelector(`[name="source-${key}"]`).value=value;
    }
    const row=event.target.closest('[data-candidate-index]');
    if (!row) return;
    const candidate=candidates[Number(row.dataset.candidateIndex)];
    if (event.target.matches('[data-candidate-select]')) {candidate.selected=event.target.checked;updateCount();}
    if (event.target.matches('[data-candidate-name]')) candidate.title=event.target.value.trim();
    if (event.target.matches('[data-candidate-url]')) {candidate.url=event.target.value.trim();candidate.selected=true;renderCandidates();}
  });
  dialog.addEventListener('input',event=>{
    if (event.target.id==='saved-link-input') {candidates=[];dialog.querySelector('#saved-candidates').innerHTML='';updateCount();}
  });
  dialog.addEventListener('submit',event=>{
    event.preventDefault();
    const error=dialog.querySelector('#saved-import-error');
    try {
      const selected=candidates.filter(candidate=>candidate.selected && candidate.valid);
      if (!selected.length) throw new Error('请先检查并选择要保存的链接。');
      const form=new FormData(event.target);
      const source={}; for(const key of ['title','url','author','position','evidence']) source[key]=String(form.get(`source-${key}`)||'').trim();
      if (source.url) store.normalizeUrl(source.url);
      else if (source.title || source.author || source.position || source.evidence) throw new Error('填写来源信息时，请同时填写来源视频 URL。');
      selected.forEach(candidate=>store.normalizeUrl(candidate.url));
      const collections=form.getAll('collection'); const name=String(form.get('newCollection')||'').trim();
      if (name) collections.push(store.createCollection(name).id);
      const ids=store.saveCandidates(selected,collections,source.url?{...source,id:sourceId || undefined,author:source.author||'未提供',position:source.position||'未提供',evidence:source.evidence||'手动关联来源；未提取字幕。'}:null);
      dialog.close(); window.SignalSaved.openCollection(collections[0] || '');
      document.querySelector('#saved-notice').textContent=`已保存 ${ids.length} 个网站，重复链接已合并。`;
    } catch(issue) {error.textContent=issue.message;}
  });
  document.addEventListener('click',event=>{const button=event.target.closest('[data-saved-import]');if(button)open(button.dataset.savedImport || '');});
  window.SignalSavedImport={open};
})();
