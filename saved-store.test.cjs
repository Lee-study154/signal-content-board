const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
function boot(values = new Map()) {
  const context = {window:{SIGNAL_DEMO:{items:[{id:'old',title:'旧文章',type:'Article',url:'https://example.com/read',tags:[],source:'Example',summary_zh:'旧摘要',date:'2026-11-20'}]}}, URL, console, structuredClone, CustomEvent:class {constructor(type,options){this.type=type;this.detail=options.detail;}}, localStorage:{getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)}, document:{dispatchEvent(){}}};
  vm.createContext(context);
  if (fs.existsSync(__dirname+'/saved-store.js')) vm.runInContext(fs.readFileSync(__dirname+'/saved-store.js','utf8'),context);
  return {api:context.window.SignalSavedStore,values};
}
test('URL normalization rejects unsafe URLs and keeps distinct paths',()=>{
  const {api}=boot(); assert.ok(api,'Saved store must exist');
  assert.equal(api.normalizeUrl('HTTPS://WWW.Boardui.com/zh-hans/?utm_source=demo#intro'),'https://boardui.com/zh-hans');
  assert.notEqual(api.normalizeUrl('https://example.com/a'),api.normalizeUrl('https://example.com/b'));
  for(const url of ['javascript:alert(1)','ftp://example.com','https://u:p@example.com','not a url','http://localhost','https://127.0.0.1']) assert.throws(()=>api.normalizeUrl(url));
});
test('existing resources retain notes and merge multiple collections and sources across reload',()=>{
  const {api,values}=boot(); const first=api.getSnapshot().resources.find(r=>r.title==='BoardUI');
  const collection=api.createCollection('测试集合');
  api.updateResource(first.id,{note:'保留这条笔记',status:'tried'});
  const source={url:'https://example.com/video',title:'第二条视频',author:'测试作者',position:'待核验',evidence:'手动确认链接'};
  api.saveCandidates([{url:first.url,title:'新标题'},{url:first.url+'?utm_campaign=test',title:'重复'}],[collection.id],source);
  const snapshot=boot(values).api.getSnapshot();
  const matches=snapshot.resources.filter(r=>r.type==='Website'&&r.url===first.url);
  assert.equal(matches.length,1);assert.equal(matches[0].note,'保留这条笔记');assert.equal(matches[0].status,'tried');
  assert.ok(matches[0].collectionIds.includes(collection.id));assert.equal(matches[0].sources.filter(s=>s.url===source.url).length,1);
  const copy=api.getSnapshot();copy.resources[0].title='mutated';assert.notEqual(api.getSnapshot().resources[0].title,'mutated');
});
test('legacy saved remains available without mutating its key',()=>{
  const values=new Map([['signal-prototype-saved','["old"]']]);const {api}=boot(values);
  assert.ok(api.getSnapshot().resources.some(r=>r.id==='legacy:old'));
  api.updateResource('legacy:old',{note:'旧收藏备注',status:'tried'});
  assert.equal(boot(values).api.getSnapshot().resources.find(r=>r.id==='legacy:old').note,'旧收藏备注');
  assert.equal(values.get('signal-prototype-saved'),'["old"]');
});
test('reimporting a seed video reference keeps a single mention', () => {
  const {api} = boot();
  const before = api.getSnapshot().resources.find(item => item.id === 'boardui');
  api.saveCandidates([before], before.collectionIds, before.sources[0]);
  const after = api.getSnapshot().resources.find(item => item.id === before.id);
  assert.equal(after.sources.length, before.sources.length);
});
test('shares merge with liked posts and survive removing the heart', () => {
  const values=new Map([['signal-prototype-saved','["old"]']]);const {api}=boot(values);
  api.updateResource('legacy:old',{note:'Keep this note'});
  const id=api.saveShared({text:'Shared via chat',url:'https://example.com/read?utm_source=chat',tags:'阅读，设计',context:'Revisit next week'});
  assert.equal(api.getSnapshot().resources.filter(r=>r.url==='https://example.com/read').length,1);
  assert.equal(api.getSnapshot().resources.find(r=>r.id===id).legacyId,'old');
  assert.equal(api.saveShared({url:'https://example.com/read',tags:'设计,UI'}),id);
  values.set('signal-prototype-saved','[]');
  const shared=boot(values).api.getSnapshot().resources.find(r=>r.id===id);
  assert.equal(shared.origin,'shared');assert.match(shared.note,/Keep this note/);assert.match(shared.note,/Revisit next week/);
  assert.deepEqual(Array.from(shared.tags),['阅读','设计','UI']);assert.ok(!shared.legacyId);
});
test('text-only shares and inferred platforms are persisted and safe', () => {
  const {api,values}=boot();const id=api.saveShared({text:'借鉴日历中的留白',tags:'视觉'});
  assert.equal(api.saveShared({text:'借鉴日历中的留白',tags:'日历'}),id);
  assert.equal(boot(values).api.getSnapshot().resources.find(r=>r.id===id).platform,'Direct');
  assert.equal(api.platformFor({url:'https://v.douyin.com/example'}),'TikTok');
  assert.equal(api.platformFor({url:'https://github.com.example.org/project'}),'Websites');
  assert.equal(api.platformFor({url:'https://twitter.com/i/status/1'}),'X');
  assert.throws(()=>api.saveShared({url:'javascript:alert(1)'}));
});

test('the first explicit share dates a previously liked item and repeats keep that date', () => {
  const {api} = boot(new Map([['signal-prototype-saved', '["old"]']]));
  const beforeShare = Date.now();
  const id = api.saveShared({url:'https://example.com/read'});
  const firstDate = api.getSnapshot().resources.find(item => item.id === id).createdAt;
  assert.ok(Date.parse(firstDate) >= beforeShare && Date.parse(firstDate) <= Date.now());
  api.saveShared({url:'https://example.com/read', tags:'阅读'});
  assert.equal(api.getSnapshot().resources.find(item => item.id === id).createdAt, firstDate);
});
