/* Local prototype archive. Original feed favourites remain in their existing key. */
(() => {
  const KEY = 'signal-prototype-resources-v1';
  const clone = value => JSON.parse(JSON.stringify(value));
  const now = () => new Date().toISOString();
  const uid = prefix => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  }
  function normalizeUrl(value) {
    let url;
    try { url = new URL(String(value).trim()); } catch { throw new Error('请输入完整的 http:// 或 https:// 网站链接。'); }
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || !url.hostname.includes('.') || /^(localhost|127\.|0\.|10\.|192\.168\.|169\.254\.)/i.test(url.hostname)) throw new Error('请使用公开网站的 HTTP / HTTPS 链接，不含账号或密码。');
    url.hostname = url.hostname.toLowerCase().replace(/^www\./, '');
    url.hash = '';
    [...url.searchParams.keys()].filter(key => /^utm_|^(fbclid|gclid)$/i.test(key)).forEach(key => url.searchParams.delete(key));
    url.searchParams.sort();
    return url.href.replace(/\/(?=\?|$)/, '');
  }
  const platforms = ['TikTok', 'X', 'GitHub', 'Websites', 'Direct'];
  function platformFor(resource) {
    if (resource.platform === 'Douyin') return 'TikTok';
    if (platforms.includes(resource.platform)) return resource.platform;
    if (!resource.url) return 'Direct';
    let host;
    try { host = new URL(resource.url).hostname.toLowerCase(); } catch { return 'Websites'; }
    const matches = domain => host === domain || host.endsWith('.' + domain);
    if (['tiktok.com','douyin.com','iesdouyin.com'].some(matches)) return 'TikTok';
    if (['x.com','twitter.com','t.co'].some(matches)) return 'X';
    if (matches('github.com')) return 'GitHub';
    return 'Websites';
  }
  function topicTags(value) {
    const entries = Array.isArray(value) ? value : String(value || '').split(/[,，、;；\n]/);
    const tags = new Map();
    for (const entry of entries) {
      const tag = String(entry).trim().replace(/^#+/, '').trim();
      if (tag && !tags.has(tag.toLowerCase())) tags.set(tag.toLowerCase(), tag);
    }
    return [...tags.values()];
  }
  function sharedLinks(text) {
    return [...new Set((String(text).match(/https?:\/\/[^\s<>"'，。；、！？【】「」]+/gi) || [])
      .map(link => link.replace(/[.,;!?:]+$/, '').replace(/\)+$/, ending => link.includes('(') ? ending : '')))];
  }
  const videoSources = [
    {id:'video-components',title:'组件资源视频 · 用户提供',url:'https://v.douyin.com/mVTezEHNl5Q/',author:'未提供',position:'未核验',evidence:'用户提供视频及组件清单；未提取字幕。'},
    {id:'video-motion',title:'动效资源视频 · 用户提供',url:'https://v.douyin.com/-Qr15tWL18s/',author:'未提供',position:'第 2 项 · 非字幕时间',evidence:'用户指定第二项为 Sakuga VFX；未提取字幕。'}
  ];
  function seed() {
    const createdAt = now();
    const collections = [{id:'frontend',name:'前端组件',description:'从用户提供的组件资源视频整理。',createdAt},{id:'motion',name:'界面动效',description:'收集可用于界面交互的动效资源。',createdAt}];
    const resources = videoSources.map((source, index) => ({id:source.id,type:'Video',title:source.title,url:source.url,summary:source.evidence,status:'want',note:'',collectionIds:[index ? 'motion' : 'frontend'],sources:[source],createdAt}));
    [['boardui','BoardUI','https://www.boardui.com/zh-hans','前端界面与看板组件参考。','frontend',0],['heroui','HeroUI Pro','https://www.heroui.pro/','面向产品界面的组件资源。','frontend',0],['sakuga','Sakuga VFX','https://sakuga-vfx.vercel.app/gallery','界面弹性与手绘冲击反馈参考。','motion',1]].forEach(([id,title,url,summary,collection,index])=>resources.push({id,type:'Website',title,url:normalizeUrl(url),summary,status:'want',note:'',collectionIds:[collection],sources:[videoSources[index]],createdAt}));
    return {version:1,resources,collections,legacyMeta:{}};
  }
  let state = read(KEY, null);
  if (!state || state.version !== 1 || !Array.isArray(state.resources) || !Array.isArray(state.collections)) state = seed();
  state.legacyMeta ||= {};
  function refreshState() {
    const persisted = read(KEY, null);
    if (persisted?.version === 1 && Array.isArray(persisted.resources) && Array.isArray(persisted.collections)) {
      state = persisted;
      state.legacyMeta ||= {};
    }
  }
  function legacyResources() {
    const ids = read('signal-prototype-saved', []);
    const feed = new Map([...(window.signalSavedArchive || []), ...(window.SIGNAL_DEMO?.items || [])].map(item => [item.id, item]));
    const recent = Array.isArray(ids) ? [...ids].reverse().map(id => feed.get(id)).filter(Boolean) : [];
    return recent.map(item => ({id:`legacy:${item.id}`,legacyId:item.id,type:item.type,tags:item.tags || [],platform:item.platform,title:item.title,url:item.url,summary:item.summary_zh,note:'',status:'want',collectionIds:[],sources:[{title:item.title,url:item.url,author:item.source,position:'未提供',evidence:'原内容收藏'}],createdAt:item.date,...state.legacyMeta[item.id]}));
  }
  function getSnapshot() {
    refreshState();
    const liked = legacyResources();
    const combined = new Set();
    const primary = state.resources.map(resource => {
      if (resource.origin !== 'shared' || !resource.url) return resource;
      const matches = liked.filter(item => normalizeUrl(item.url) === resource.url);
      const match = matches.find(item => item.id === resource.id || item.title === resource.title) || matches[0];
      if (!match || combined.has(match.id)) return resource;
      combined.add(match.id);
      return {...resource, legacyId:match.legacyId};
    });
    const resources = [...primary, ...liked.filter(resource => !combined.has(resource.id))];
    const collections = state.collections.map(collection => ({...collection,count:resources.filter(resource => resource.collectionIds.includes(collection.id)).length}));
    return clone({resources,collections,latestCollection:collections.at(-1) || null,wantToTry:resources.filter(resource => resource.type === 'Website' && resource.status === 'want'),total:resources.length});
  }
  function notify() { document.dispatchEvent(new CustomEvent('signal:saved-change',{detail:getSnapshot()})); }
  function commit(next) {
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { throw new Error('浏览器存储失败，请检查可用空间或隐私设置后重试。'); }
    state = next;
    notify();
  }
  function createCollection(name) {
    refreshState();
    const trimmed = String(name).trim();
    if (!trimmed) throw new Error('请填写集合名称。');
    const existing = state.collections.find(collection => collection.name.toLowerCase() === trimmed.toLowerCase());
    if (existing) return clone(existing);
    const collection = {id:uid('collection'),name:trimmed.slice(0,80),description:'你整理的资源集合。',createdAt:now()};
    const next = clone(state); next.collections.push(collection); commit(next); return clone(collection);
  }
  function updateResource(id, patch) {
    refreshState();
    const next = clone(state);
    const resource = next.resources.find(value => value.id === id);
    const clean = {};
    if ('tags' in patch) clean.tags = topicTags(patch.tags);
    if ('note' in patch) clean.note = String(patch.note);
    if (['want','tried'].includes(patch.status)) clean.status = patch.status;
    if (Array.isArray(patch.collectionIds)) clean.collectionIds = [...new Set(patch.collectionIds)].filter(value => next.collections.some(collection => collection.id === value));
    if (resource) Object.assign(resource,clean);
    else if (legacyResources().some(value => value.id === id)) next.legacyMeta[id.slice(7)] = {...next.legacyMeta[id.slice(7)],...clean};
    else throw new Error('找不到这条资源，请刷新后重试。');
    commit(next);
  }
  function saveShared(input) {
    refreshState();
    const text = String(input.text || '').trim();
    const links = sharedLinks(text);
    if (!input.url && links.length > 1) throw new Error('一次保存一条内容，请指定要保留的链接。');
    const link = String(input.url || links[0] || '').trim();
    const url = link ? normalizeUrl(link) : '';
    if (!text && !url) throw new Error('请先填入分享文字或链接。');
    const platform = platformFor({url, platform:input.platform});
    const descriptive = text.replace(link, '').trim();
    const next = clone(state);
    const sameUrl = resource => Boolean(url && resource.url && normalizeUrl(resource.url) === url);
    let resource = next.resources.find(item => sameUrl(item) || (!url && item.origin === 'shared' && item.summary === text && !item.url));
    if (!resource) {
      const matches = legacyResources().filter(sameUrl);
      const liked = matches.find(item => item.title === input.title || item.title === descriptive) || matches[0];
      if (liked) {
        resource = {...liked, url};
        delete resource.legacyId;
      } else {
        const title = String(input.title || descriptive || new URL(url).hostname).trim();
        resource = {id:uid('shared'), title:title.slice(0,160), url, type:!url?'Note':({TikTok:'Video', X:'Post', GitHub:'Repo'}[platform] || 'Website'),
          summary:descriptive, sources:[], collectionIds:[], status:'want', note:''};
      }
      next.resources.push(resource);
    }
    resource.url = url;
    if (resource.origin !== 'shared') resource.createdAt = now();
    resource.origin = 'shared';
    resource.platform = platform;
    resource.tags = topicTags([...(resource.tags || []), ...topicTags(input.tags)]);
    const additions = [descriptive !== resource.title && descriptive !== resource.summary ? descriptive : '', String(input.context || '').trim()];
    for (const addition of additions) {
      if (addition && !(resource.note || '').split('\n\n').includes(addition)) resource.note = [resource.note, addition].filter(Boolean).join('\n\n');
    }
    commit(next);
    return resource.id;
  }
  function saveCandidates(candidates, collectionIds, source) {
    refreshState();
    const valid = candidates.map(candidate=>({...candidate,url:normalizeUrl(candidate.url)}));
    const sourceRecord = source?.url ? {...source,url:normalizeUrl(source.url)} : null;
    const next = clone(state);
    const ids = [...new Set(collectionIds)].filter(id => next.collections.some(collection => collection.id === id));
    const savedIds = [];
    for (const candidate of valid) {
      let resource = next.resources.find(value => value.type === 'Website' && normalizeUrl(value.url) === candidate.url);
      if (!resource) {
        resource = {id:uid('website'),type:'Website',title:String(candidate.title || new URL(candidate.url).hostname).slice(0,160),url:candidate.url,summary:String(candidate.summary || '手动保存的网站资源。'),note:'',status:'want',collectionIds:[],sources:[],createdAt:now()};
        next.resources.push(resource);
      }
      resource.collectionIds = [...new Set([...resource.collectionIds,...ids])];
      if (sourceRecord && !resource.sources.some(value => normalizeUrl(value.url) === sourceRecord.url && (!value.id || !sourceRecord.id || value.id === sourceRecord.id) && value.position === sourceRecord.position && value.evidence === sourceRecord.evidence)) resource.sources.push(sourceRecord);
      savedIds.push(resource.id);
    }
    commit(next); return [...new Set(savedIds)];
  }
  window.addEventListener?.('storage', event => {
    if (event.key === KEY || event.key === 'signal-prototype-saved') notify();
  });
  window.SignalSavedStore = {getSnapshot,normalizeUrl,platformFor,topicTags,sharedLinks,saveShared,createCollection,updateResource,saveCandidates,notifyLegacyChange:notify};
})();
