const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');

function loadDataSnapshot() {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'data.js'), 'utf8'), ctx);
  return JSON.parse(JSON.stringify(ctx.window.SIGNAL_DEMO));
}

function loadPlatformsAndPreview() {
  const ctx = {
    URL,
    URLSearchParams,
    favoriteHeartPath: '',
    shareImageFor: () => null,
    document: { querySelectorAll: () => [] },
    window: {}
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'platforms.js'), 'utf8'), ctx);
  ctx.sourcePreview = vm.runInNewContext(
    fs.readFileSync(path.join(__dirname, 'source-preview.js'), 'utf8') + '\nsourcePreview;',
    ctx
  );
  return ctx;
}

test('data/signals.json matches the inline SIGNAL_DEMO snapshot', () => {
  const inline = loadDataSnapshot();
  const external = JSON.parse(fs.readFileSync(path.join(root, 'data/signals.json'), 'utf8'));
  assert.equal(external.asOf, inline.asOf);
  assert.equal(external.items.length, 27);
  assert.deepEqual(external, inline);
});

test('timelineSourceLabel removes duplicated platform prefixes and formatItemCount handles singular/plural', () => {
  const ctx = loadPlatformsAndPreview();
  const appCode = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
  const helperBlock = appCode.slice(0, appCode.indexOf('function load('));
  ctx.window.SIGNAL_DEMO = { asOf: '2026-12-02', items: [] };
  vm.runInNewContext(helperBlock, ctx);
  const { timelineSourceLabel, formatItemCount, normalizeSignalSnapshot } = ctx.window.SignalBoardHelpers;

  assert.equal(timelineSourceLabel({ platform: 'X', source: 'X · @framer' }), 'X · @framer');
  assert.equal(timelineSourceLabel({ platform: 'Douyin', source: 'Douyin · AI懵子' }), 'TikTok · AI懵子');
  assert.equal(timelineSourceLabel({ platform: 'GitHub', source: 'withastro/astro' }), 'GitHub · withastro/astro');
  assert.equal(timelineSourceLabel({ platform: 'Websites', source: 'CSS-Tricks' }), 'Websites · CSS-Tricks');

  assert.equal(formatItemCount(0), '0 ITEMS');
  assert.equal(formatItemCount(1), '1 ITEM');
  assert.equal(formatItemCount(18), '18 ITEMS');

  const normalized = normalizeSignalSnapshot({
    asOf: '2026-12-04T09:00:00+08:00',
    items: [
      { id: 'm1', platform: 'TikTok', type: 'Video', title: 'Test', source: 'TikTok · @demo', url: 'https://example.com/v', date: '2026-12-04', summary_zh: '测试', mediaType: 'video', duration: '01:24', intent: 'AI 视觉' }
    ]
  });
  assert.deepEqual([...normalized.items[0].tags], []);
  assert.equal(normalized.items[0].mediaType, 'video');
  assert.equal(normalized.items[0].duration, '01:24');
  assert.equal(normalized.items[0].intent, 'AI 视觉');
});

test('sourcePreview overlays a video badge on Douyin/TikTok or mediaType=video thumbnails only', () => {
  const ctx = loadPlatformsAndPreview();
  const douyinUrl = 'https://www.douyin.com/video/7713967569375350035';
  const articleUrl = 'https://css-tricks.com/almanac/functions/a/alpha/';

  const douyinThumb = ctx.sourcePreview(douyinUrl, true, { platform: 'Douyin' });
  assert.match(douyinThumb, /class="video-badge"/);
  assert.match(douyinThumb, /▶/);

  const videoWithDuration = ctx.sourcePreview(articleUrl, true, { platform: 'Websites', mediaType: 'video', duration: '01:24' });
  assert.match(videoWithDuration, /class="video-badge"/);
  assert.match(videoWithDuration, /01:24/);

  const plainArticle = ctx.sourcePreview(articleUrl, true, { platform: 'Websites', mediaType: 'article' });
  assert.doesNotMatch(plainArticle, /video-badge/);

  const nonThumb = ctx.sourcePreview(douyinUrl, false, { platform: 'Douyin' });
  assert.doesNotMatch(nonThumb, /video-badge/);
});
