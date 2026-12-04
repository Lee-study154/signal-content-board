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
  const curatedSources = {
    direct: {title:'Rhein 个人收藏清单',url:'https://github.com/Lee-study154/signal-content-board',author:'Rhein',position:'手动整理',evidence:'用户直接提供的精选网站与 Skill 清单。'},
    laoha: {title:'设计灵感｜4个网站让设计高级感×10',url:'https://v.douyin.com/QrP-yJHfJbM/',author:'老哈Javier',position:'抖音视频推荐',evidence:'老哈Javier 推荐的 4 个设计灵感与工具网站。'},
    liuzuoyi: {title:'灵感风暴！网站审美设计大汇总',url:'https://v.douyin.com/vHYtJAiRaYs/',author:'刘佐伊AI版',position:'抖音视频推荐',evidence:'刘佐伊AI版 汇总的 7 个网页审美与交互参考网站。'},
    slashz: {title:'一键获得大厂design.md',url:'https://v.douyin.com/fP-5PApt7o8/',author:'SlashZ',position:'抖音视频推荐',evidence:'SlashZ 推荐的大厂 DESIGN.md 集合仓库。'},
    sansanye: {title:'女明星落地迈阿密实况Ai电影短片教程',url:'https://v.douyin.com/93wu-SWa96E/',author:'SansanYe',position:'抖音视频推荐',evidence:'SansanYe 推荐的 AI 电影短片制作平台 Flova。'}
  };
  const curatedCollections = [
    {id:'inspiration',name:'设计灵感',description:'网页审美、网格排版、字体与精选设计工具库。'},
    {id:'skills',name:'Agent Skills',description:'DESIGN.md、代码视频等 AI 设计与开发 Skill。'},
    {id:'ai-visual',name:'AI 视觉创作',description:'AI 短片、视频工作流与视觉生成平台。'}
  ];
  const curatedItems = [
    // 设计灵感（11）
    ['curated-designeer','Designeer','https://designeer.xyz/inspiration','面向数字产品构建者的手工精选设计灵感与视觉目录。','inspiration',['设计灵感','UI'],'direct'],
    ['curated-awwwards','Awwwards','https://www.awwwards.com/','全球获奖创意网站精选，适合看首屏创意与滚动特效。','inspiration',['设计灵感','网页审美'],'liuzuoyi'],
    ['curated-siteinspire','Siteinspire','https://www.siteinspire.com/','网页布局参考库，重点看网格排版与图文留白。','inspiration',['设计灵感','排版'],'liuzuoyi'],
    ['curated-sankou','SANKOU!','https://sankoudesign.com/','日本网页设计精选站，适合参考配色与移动端布局。','inspiration',['设计灵感','配色'],'liuzuoyi'],
    ['curated-lapa-ninja','Lapa Ninja','https://www.lapa.ninja/','产品落地页案例库，适合参考首屏卖点与功能展示。','inspiration',['设计灵感','落地页'],'liuzuoyi'],
    ['curated-killer-portfolio','Killer Portfolio','https://killerportfolio.com/','设计师个人作品集与主页项目展示案例库。','inspiration',['设计灵感','作品集'],'liuzuoyi'],
    ['curated-ecomm-design','Ecomm Design','https://ecomm.design/','电商网站案例库，参考商品陈列与详情页布局。','inspiration',['设计灵感','电商'],'liuzuoyi'],
    ['curated-designbookmark','DesignBookmark','https://designbookmark.com/','2600+ 免费设计工具与灵感网站索引库。','inspiration',['设计灵感','工具库'],'laoha'],
    ['curated-fontzz','Fontzz','https://fontzz.vercel.app/','36 套免费商用原创字体合集。','inspiration',['字体','设计灵感'],'laoha'],
    ['curated-mebius','Mebius','https://mebius.design/','62 个免费动态图表与数据可视化视觉组件。','inspiration',['动态图表','设计灵感'],'laoha'],
    ['curated-taste','Taste','https://buildwithtaste.com/','让 AI 学会并对齐你的个人设计审美工具。','inspiration',['AI 审美','设计灵感'],'laoha'],
    // 界面动效（4）
    ['curated-motionface','MotionFace','https://motionface.cc/?view=plaza&tag=interface','AI 原生动效设计与界面交互片段灵感广场（关联 Remotion）。','motion',['动效','界面交互'],'direct'],
    ['curated-allan-motion','Allan Motion Dictionary','https://allan.xin/?library=motion&dict-category=lp&section=dictionary','落地页动效词典与交互动作参考库。','motion',['动效','词典'],'direct'],
    ['curated-hoverstates','Hoverstat.es','https://www.hoverstat.es/','网页创意交互案例库，重点看悬停效果与动态导航。','motion',['动效','交互'],'liuzuoyi'],
    ['curated-fred-fu','Fred Fu Resources','https://www.fred-fu.com/resources','FredTalk 视觉/动效资源与 AI 口播视频组件库。','motion',['动效','视频组件'],'direct'],
    // 前端组件（3）
    ['curated-bencho','Bencho','https://bencho.dev/','React 交互式 UI 组件、微交互与界面音效库（含 MCP）。','frontend',['前端组件','微交互'],'direct'],
    ['curated-heroui-docs','HeroUI Docs','https://heroui.com/en/docs/react/getting-started','HeroUI（原 NextUI）现代 React 设计系统与组件文档。','frontend',['前端组件','React'],'direct'],
    ['curated-dashboardblocks','DashboardBlocks','https://www.dashboardblocks.com/docs/blocks/insights','基于 shadcn/ui 的仪表盘与 Insights 洞察组件块。','frontend',['前端组件','仪表盘'],'direct'],
    // Agent Skills（2）
    ['curated-lieflat-code-video','Lieflat Code Video Skill','https://lieflat.work/skills/code-video/','基于 Remotion + React 用代码生成产品宣传片的 Agent Skill。','skills',['Agent Skill','Remotion'],'direct'],
    ['curated-awesome-design-md','Awesome DESIGN.md (VoltAgent)','https://github.com/VoltAgent/awesome-design-md','一键获取大厂与标杆产品 DESIGN.md 的开源集合仓库。','skills',['Agent Skill','DESIGN.md'],'slashz'],
    // AI 视觉创作（1）
    ['curated-flova','Flova AI','https://www.flova.ai/','AI 电影短片与超真实氛围感视频制作平台。','ai-visual',['AI 视觉','AI 视频'],'sansanye']
  ];
  function ensureCuratedPack(target, createdAt = now()) {
    let changed = false;
    const dismissed = new Set(Array.isArray(target.dismissedCurated) ? target.dismissedCurated : []);
    const dismissedCollections = new Set(Array.isArray(target.dismissedCollections) ? target.dismissedCollections : []);
    for (const def of curatedCollections) {
      if (dismissedCollections.has(def.id)) continue;
      if (!target.collections.some(c => c.id === def.id)) {
        target.collections.push({...def, createdAt});
        changed = true;
      }
    }
    for (const [id, title, rawUrl, summary, collectionId, tags, sourceKey] of curatedItems) {
      if (dismissed.has(id)) continue;
      const url = normalizeUrl(rawUrl);
      const existing = target.resources.find(r => r.id === id || (r.url && r.url === url));
      const allowedCollectionIds = dismissedCollections.has(collectionId) ? [] : [collectionId];
      if (!existing) {
        target.resources.push({
          id,
          type: 'Website',
          title,
          url,
          summary,
          tags,
          status: 'want',
          note: '',
          collectionIds: allowedCollectionIds,
          sources: [curatedSources[sourceKey]],
          createdAt
        });
        changed = true;
      } else if (!dismissedCollections.has(collectionId) && !existing.collectionIds.includes(collectionId)) {
        existing.collectionIds.push(collectionId);
        changed = true;
      }
    }
    return changed;
  }
  function seed() {
    const createdAt = now();
    const collections = [{id:'frontend',name:'前端组件',description:'从用户提供的组件资源视频整理。',createdAt},{id:'motion',name:'界面动效',description:'收集可用于界面交互的动效资源。',createdAt}];
    const resources = videoSources.map((source, index) => ({id:source.id,type:'Video',title:source.title,url:source.url,summary:source.evidence,status:'want',note:'',collectionIds:[index ? 'motion' : 'frontend'],sources:[source],createdAt}));
    [['boardui','BoardUI','https://www.boardui.com/zh-hans','前端界面与看板组件参考。','frontend',0],['heroui','HeroUI Pro','https://www.heroui.pro/','面向产品界面的组件资源。','frontend',0],['sakuga','Sakuga VFX','https://sakuga-vfx.vercel.app/gallery','界面弹性与手绘冲击反馈参考。','motion',1]].forEach(([id,title,url,summary,collection,index])=>resources.push({id,type:'Website',title,url:normalizeUrl(url),summary,status:'want',note:'',collectionIds:[collection],sources:[videoSources[index]],createdAt}));
    const seeded = {version:1,resources,collections,legacyMeta:{}};
    ensureCuratedPack(seeded, createdAt);
    return seeded;
  }
  let state = read(KEY, null);
  if (!state || state.version !== 1 || !Array.isArray(state.resources) || !Array.isArray(state.collections)) {
    state = seed();
  } else {
    state.legacyMeta ||= {};
    if (ensureCuratedPack(state)) {
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
    }
  }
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
  function deleteResource(id) {
    refreshState();
    const next = clone(state);
    next.dismissedCurated = Array.isArray(next.dismissedCurated) ? next.dismissedCurated : [];
    const removeLegacy = legacyId => {
      const ids = read('signal-prototype-saved', []);
      if (Array.isArray(ids) && ids.includes(legacyId)) {
        try { localStorage.setItem('signal-prototype-saved', JSON.stringify(ids.filter(item => item !== legacyId))); } catch {}
      }
      delete next.legacyMeta[legacyId];
    };
    const index = next.resources.findIndex(value => value.id === id);
    if (index >= 0) {
      const [removed] = next.resources.splice(index, 1);
      if (curatedItems.some(([curatedId]) => curatedId === removed.id) && !next.dismissedCurated.includes(removed.id)) {
        next.dismissedCurated.push(removed.id);
      }
      const snapshotItem = getSnapshot().resources.find(value => value.id === id);
      if (snapshotItem?.legacyId) removeLegacy(snapshotItem.legacyId);
      commit(next);
      return true;
    }
    if (String(id).startsWith('legacy:')) {
      const legacyId = String(id).slice(7);
      if (legacyResources().some(value => value.id === id)) {
        removeLegacy(legacyId);
        commit(next);
        return true;
      }
    }
    throw new Error('找不到这条资源，可能已被删除。');
  }
  function deleteCollection(id) {
    refreshState();
    const next = clone(state);
    const index = next.collections.findIndex(collection => collection.id === id);
    if (index < 0) throw new Error('找不到这个分组，可能已被删除。');
    const [removed] = next.collections.splice(index, 1);
    next.dismissedCollections = Array.isArray(next.dismissedCollections) ? next.dismissedCollections : [];
    if (!next.dismissedCollections.includes(removed.id)) next.dismissedCollections.push(removed.id);
    for (const resource of next.resources) {
      if (Array.isArray(resource.collectionIds)) {
        resource.collectionIds = resource.collectionIds.filter(cid => cid !== removed.id);
      }
    }
    for (const meta of Object.values(next.legacyMeta || {})) {
      if (Array.isArray(meta?.collectionIds)) {
        meta.collectionIds = meta.collectionIds.filter(cid => cid !== removed.id);
      }
    }
    commit(next);
    return clone(removed);
  }
  window.addEventListener?.('storage', event => {
    if (event.key === KEY || event.key === 'signal-prototype-saved') notify();
  });
  window.SignalSavedStore = {getSnapshot,normalizeUrl,platformFor,topicTags,sharedLinks,saveShared,createCollection,deleteCollection,updateResource,deleteResource,saveCandidates,notifyLegacyChange:notify};
})();
