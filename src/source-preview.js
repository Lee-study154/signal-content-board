/* Images are tied to exact original resources; an unrelated URL on the same host cannot match. */
const sourcePreview = (() => {
  const folo = {image:'assets/previews/folo.jpg', label:'Folo · 官方产品展示图', alt:'Folo 官方 README 展示的 Mac 和 iPhone 阅读界面', source:'https://github.com/RSSNext/Folo#readme'};
  const previews = new Map([
    ['anthropic.com/engineering', {image:'assets/previews/anthropic-engineering.jpg', label:'Anthropic · Engineering 栏目截图', alt:'Anthropic Engineering 栏目及其文章列表', source:'https://www.anthropic.com/engineering'}],
    ['designeer.xyz/inspiration', {image:'assets/previews/designeer-inspiration.jpg', label:'Designeer · Inspiration 目录截图', alt:'Designeer 的设计灵感网站目录', source:'https://designeer.xyz/inspiration'}],
    ['allan.xin/?library=motion&dict-category=lp&section=dictionary', {image:'assets/previews/allan-dictionary.jpg', label:'Allan · 网页动效词典截图', alt:'Allan 词典的网页效果示例', source:'https://allan.xin/?library=motion&dict-category=lp&section=dictionary'}],
    ['github.com/glanceapp/glance', {image:'assets/previews/glance-readme.jpg', label:'glance · 官方 README 页面截图', alt:'glance 的 GitHub README 页面截图', source:'https://github.com/glanceapp/glance#readme'}],
    ['github.com/diygod/rsshub', {image:'assets/previews/rsshub-readme.jpg', label:'RSSHub · 官方 README 页面截图', alt:'RSSHub 的 GitHub README 页面截图', source:'https://github.com/DIYgod/RSSHub#readme'}],
    ['github.com/sansan0/trendradar', {image:'assets/previews/trendradar-readme.jpg', label:'TrendRadar · 官方 README 页面截图', alt:'TrendRadar 的 GitHub README 页面截图', source:'https://github.com/sansan0/TrendRadar#readme'}],
    ['github.com/rssnext/folo', folo], ['folo.is', folo],
    ['github.com/thysrael/horizon', {image:'assets/previews/horizon.jpg', label:'Horizon · 官方日报截图', alt:'Horizon 官方 README 中的中文日报总览', source:'https://github.com/Thysrael/Horizon/blob/da66986a48b50db28f41e46a935fee19cabe2abd/docs/assets/overview_zh.png'}],
    ['boardui.com/zh-hans', {image:'assets/previews/boardui.jpg', label:'BoardUI · 官方页面截图', alt:'BoardUI 中文官方页面截图', source:'https://www.boardui.com/zh-hans'}],
    ['sakuga-vfx.vercel.app/gallery', {image:'assets/previews/sakuga.jpg', label:'Sakuga VFX · 官方页面截图', alt:'Sakuga VFX 官方交互动效画廊截图', source:'https://sakuga-vfx.vercel.app/gallery/'}],
    ['awwwards.com', {image:'assets/previews/saved-awwwards.jpg', label:'Awwwards · 官网首屏截图', alt:'Awwwards 全球获奖创意网站精选首屏截图', source:'https://www.awwwards.com/'}],
    ['siteinspire.com', {image:'assets/previews/saved-siteinspire.jpg', label:'Siteinspire · 官网首屏截图', alt:'Siteinspire 网页布局参考库首屏截图', source:'https://www.siteinspire.com/'}],
    ['sankoudesign.com', {image:'assets/previews/saved-sankou.jpg', label:'SANKOU! · 官网首屏截图', alt:'SANKOU! 日本网页设计精选站首屏截图', source:'https://sankoudesign.com/'}],
    ['killerportfolio.com', {image:'assets/previews/saved-killer-portfolio.jpg', label:'Killer Portfolio · 官网首屏截图', alt:'Killer Portfolio 设计师作品集案例库首屏截图', source:'https://killerportfolio.com/'}],
    ['ecomm.design', {image:'assets/previews/saved-ecomm-design.jpg', label:'Ecomm Design · 官网首屏截图', alt:'Ecomm Design 电商网站案例库首屏截图', source:'https://ecomm.design/'}],
    ['designbookmark.com', {image:'assets/previews/saved-designbookmark.jpg', label:'DesignBookmark · 官网首屏截图', alt:'DesignBookmark 免费设计工具与灵感索引库首屏截图', source:'https://designbookmark.com/'}],
    ['fontzz.vercel.app', {image:'assets/previews/saved-fontzz.jpg', label:'Fontzz · 官网首屏截图', alt:'Fontzz 免费商用原创字体合集首屏截图', source:'https://fontzz.vercel.app/'}],
    ['mebius.design', {image:'assets/previews/saved-mebius.jpg', label:'Mebius · 官网首屏截图', alt:'Mebius 动态图表与视觉组件库首屏截图', source:'https://mebius.design/'}],
    ['buildwithtaste.com', {image:'assets/previews/saved-taste.jpg', label:'Taste · 官网首屏截图', alt:'Taste 个人设计审美对齐工具首屏截图', source:'https://buildwithtaste.com/'}],
    ['hoverstat.es', {image:'assets/previews/saved-hoverstates.jpg', label:'Hoverstat.es · 官网首屏截图', alt:'Hoverstat.es 网页创意交互案例库首屏截图', source:'https://www.hoverstat.es/'}],
    ['bencho.dev', {image:'assets/previews/saved-bencho.jpg', label:'Bencho · 官网首屏截图', alt:'Bencho React 交互式 UI 组件与微交互库首屏截图', source:'https://bencho.dev/'}],
    ['heroui.com/en/docs/react/getting-started', {image:'assets/previews/saved-heroui-docs.jpg', label:'HeroUI Docs · 官方文档截图', alt:'HeroUI React 设计系统与组件文档截图', source:'https://heroui.com/en/docs/react/getting-started'}],
    ['dashboardblocks.com/docs/blocks/insights', {image:'assets/previews/saved-dashboardblocks.jpg', label:'DashboardBlocks · 官方文档截图', alt:'DashboardBlocks Insights 洞察组件块文档截图', source:'https://www.dashboardblocks.com/docs/blocks/insights'}],
    ['lieflat.work/skills/code-video', {image:'assets/previews/saved-lieflat-code-video.jpg', label:'Lieflat Code Video · 官网首屏截图', alt:'Lieflat Code Video Remotion 代码视频 Skill 首屏截图', source:'https://lieflat.work/skills/code-video/'}],
    ['github.com/voltagent/awesome-design-md', {image:'assets/previews/saved-awesome-design-md.jpg', label:'Awesome DESIGN.md · GitHub 仓库截图', alt:'VoltAgent/awesome-design-md GitHub 仓库页面截图', source:'https://github.com/VoltAgent/awesome-design-md'}]
  ]);
  const currentPreviews = new Map([
  [
    "https://css-tricks.com/almanac/functions/a/alpha/",
    {
      "image": "assets/previews/post-8ad9cc678d9e.jpg",
      "label": "CSS-Tricks · 原文页面截图",
      "alt": "CSS alpha() 给已有颜色加透明度，原文页面截图",
      "source": "https://css-tricks.com/almanac/functions/a/alpha/"
    }
  ],
  [
    "https://github.com/RSSNext/Folo/commit/7107b7fe1192783a4cdabfa51445d2365895d65d",
    {
      "image": "assets/previews/post-5008701dda78.jpg",
      "label": "RSSNext/Folo · 原文页面截图",
      "alt": "Folo 精简桌面引导，保留订阅导入，原文页面截图",
      "source": "https://github.com/RSSNext/Folo/commit/7107b7fe1192783a4cdabfa51445d2365895d65d"
    }
  ],
  [
    "https://github.com/withastro/astro/releases/tag/astro%407.4.14",
    {
      "image": "assets/previews/post-b017cea49eaa.jpg",
      "label": "withastro/astro · 原文页面截图",
      "alt": "Astro 7.4.14 修复字体回退与内容集合缓存，原文页面截图",
      "source": "https://github.com/withastro/astro/releases/tag/astro%407.4.14"
    }
  ],
  [
    "https://allan.xin/ai-share.html?post=p3542d208a64",
    {
      "image": "assets/previews/post-7583efe9dd77.jpg",
      "label": "Pinball UI · 作者演示页截图",
      "alt": "Pinball UI · 把开关和滑块变成弹珠机零件，作者演示页截图",
      "source": "https://pinball-ui.vercel.app/gallery/"
    }
  ],
  [
    "https://github.com/anthropics/claude-code/releases/tag/v2.1.333",
    {
      "image": "assets/previews/post-97174fffe966.jpg",
      "label": "anthropics/claude-code · 原文页面截图",
      "alt": "Claude Code 的本地审查支持 REVIEW.md，原文页面截图",
      "source": "https://github.com/anthropics/claude-code/releases/tag/v2.1.333"
    }
  ],
  [
    "https://css-tricks.com/css-timeline-scope-multiple-carousels/",
    {
      "image": "assets/previews/post-3488bdae6b59.jpg",
      "label": "CSS-Tricks · 原文页面截图",
      "alt": "一次滚动，联动多个轮播，原文页面截图",
      "source": "https://css-tricks.com/css-timeline-scope-multiple-carousels/"
    }
  ],
  [
    "https://github.com/glanceapp/glance/commit/287788a31b84e2c71996b8b0aa0f3f398b794dd1",
    {
      "image": "assets/previews/post-877b70f50a3a.jpg",
      "label": "glanceapp/glance · 原文页面截图",
      "alt": "Glance 天气组件把当前温度取整，原文页面截图",
      "source": "https://github.com/glanceapp/glance/commit/287788a31b84e2c71996b8b0aa0f3f398b794dd1"
    }
  ],
  [
    "https://allan.xin/ai-share.html?post=pfd3327e02de",
    {
      "image": "assets/previews/post-30017be74ba2.jpg",
      "label": "Soap Film UI · 作者演示页截图",
      "alt": "Soap Film UI · 让气泡合并、变形和破裂的界面控件，作者演示页截图",
      "source": "https://soap-film-ui.vercel.app/gallery/"
    }
  ],
  [
    "https://allan.xin/ai-share.html?post=p5afb1314c9b",
    {
      "image": "assets/previews/post-65faa2905e60.jpg",
      "label": "NumberFlow · 作者演示页截图",
      "alt": "NumberFlow · 让网页里的价格和数字丝滑滚动，作者演示页截图",
      "source": "https://number-flow.barvian.me/"
    }
  ],
  [
    "https://github.com/karakeep-app/karakeep/commit/c95ec8a7264289e7fd021a286f4ffb109bf689fd",
    {
      "image": "assets/previews/post-1e37f1b50f5c.jpg",
      "label": "karakeep-app/karakeep · 原文页面截图",
      "alt": "Karakeep 网页端记住书签排序，原文页面截图",
      "source": "https://github.com/karakeep-app/karakeep/commit/c95ec8a7264289e7fd021a286f4ffb109bf689fd"
    }
  ],
  [
    "https://github.com/DIYgod/RSSHub/commit/697320668c88e4f79a4d0e0a344785ed3e479c40",
    {
      "image": "assets/previews/post-7eab3251dbb3.jpg",
      "label": "DIYgod/RSSHub · 原文页面截图",
      "alt": "用 RSS 订阅南山博物馆的展览与新闻，原文页面截图",
      "source": "https://github.com/DIYgod/RSSHub/commit/697320668c88e4f79a4d0e0a344785ed3e479c40"
    }
  ],
  [
    "https://css-tricks.com/using-light-dark-without-getting-caught-out/",
    {
      "image": "assets/previews/post-418af8d5c425.jpg",
      "label": "CSS-Tricks · 原文页面截图",
      "alt": "用 light-dark() 选色时还要留意什么，原文页面截图",
      "source": "https://css-tricks.com/using-light-dark-without-getting-caught-out/"
    }
  ],
  [
    "https://github.com/sansan0/TrendRadar/commit/c58803ce5876909935bc6357178ec2a659224952",
    {
      "image": "assets/previews/post-d725ef22fb82.jpg",
      "label": "sansan0/TrendRadar · 原文页面截图",
      "alt": "TrendRadar 的配置编辑器改为双模式工作台，原文页面截图",
      "source": "https://github.com/sansan0/TrendRadar/commit/c58803ce5876909935bc6357178ec2a659224952"
    }
  ],
  [
    "https://x.com/framer/status/2127429446772859213",
    {
      "image": "assets/previews/post-9967393098b1.jpg",
      "label": "framer · 原视频 00:07",
      "alt": "原帖视频画面：在 Framer 对话里直接调整间距、颜色和字型",
      "source": "https://x.com/framer/status/2127429446772859213"
    }
  ],
  [
    "https://x.com/forum_tokyo/status/2125620541486985640",
    {
      "image": "assets/previews/post-c883eec166fe.jpg",
      "label": "Tokyo Design Forum · 原帖配图",
      "alt": "Tokyo Design Forum 宣布 Paper 赞助活动时发布的配图",
      "source": "https://x.com/forum_tokyo/status/2125620541486985640"
    }
  ],
  [
    "https://x.com/framer/status/2127806697859387649",
    {
      "image": "assets/previews/post-9d4e61ebfea3.jpg",
      "label": "Framer 官方教程 · Slack 操作截图",
      "alt": "Slack 的 enterprise-leads 频道里，Framer Agent 汇总了新的联系表单线索。",
      "source": "https://www.framer.com/blog/automations-and-connectors/"
    }
  ],
  [
    "https://x.com/benjitaylor/status/2126721158783680626",
    {
      "image": "assets/previews/post-4e7bdd2a48c1.jpg",
      "label": "benjitaylor · 原视频 00:09",
      "alt": "原帖视频画面：Benji Taylor 演示 X 的「撤销刷新」探索",
      "source": "https://x.com/benjitaylor/status/2126721158783680626"
    }
  ],
  [
    "https://www.douyin.com/video/7713967569375350035",
    {
      "image": "assets/previews/post-f38649fb4864.jpg",
      "label": "AI懵子 · 原视频 00:08",
      "alt": "作者演示弹珠机风格前端组件的原视频画面",
      "source": "https://www.douyin.com/video/7713967569375350035"
    }
  ],
  [
    "https://x.com/chddaniel/status/2127520602160611524",
    {
      "image": "assets/previews/post-x-2127520602160611524.jpg",
      "label": "chddaniel · 原视频 01:36",
      "alt": "原帖视频画面：Grok Build for Business 多智能体协作编排演示",
      "source": "https://x.com/chddaniel/status/2127520602160611524"
    }
  ],
  [
    "https://x.com/0xink_/status/2127102020486418733",
    {
      "image": "assets/previews/post-x-2127102020486418733.jpg",
      "label": "0xInk_ · 原视频 00:34",
      "alt": "原帖视频画面：INK 与 GAUTIER Pascal 的 Runway 节点系统工作流拆解",
      "source": "https://x.com/0xink_/status/2127102020486418733"
    }
  ],
  [
    "https://x.com/soumyadesign/status/2120230871181721905",
    {
      "image": "assets/previews/post-x-2120230871181721905.jpg",
      "label": "soumyadesign · 原视频 01:03",
      "alt": "原帖视频画面：Antigravity 打造的沉浸式塔罗牌叙事网站",
      "source": "https://x.com/soumyadesign/status/2120230871181721905"
    }
  ],
  [
    "https://x.com/op7418/status/2120085300185833878",
    {
      "image": "assets/previews/post-x-2120085300185833878.jpg",
      "label": "op7418 · 原视频 01:06",
      "alt": "原帖视频画面：Fable 5.2 输入汉字生成实时流体水墨画演示",
      "source": "https://x.com/op7418/status/2120085300185833878"
    }
  ],
  [
    "https://x.com/devinjacoviello/status/2113336314636689907",
    {
      "image": "assets/previews/post-x-2113336314636689907.jpg",
      "label": "devinjacoviello · 原视频 01:19",
      "alt": "原帖视频画面：前 Stripe Press 艺术总监告别回顾作品集锦",
      "source": "https://x.com/devinjacoviello/status/2113336314636689907"
    }
  ],
  [
    "https://x.com/poetengineer__/status/2110911649171505374",
    {
      "image": "assets/previews/post-x-2110911649171505374.jpg",
      "label": "poetengineer__ · 原视频 00:13",
      "alt": "原帖视频画面：言雨 Semantic Rain 汉字雨滴与撑伞剪影交互实验",
      "source": "https://x.com/poetengineer__/status/2110911649171505374"
    }
  ],
  [
    "https://x.com/yanliudreamer/status/2110649301257060368",
    {
      "image": "assets/previews/post-x-2110649301257060368.jpg",
      "label": "yanliudreamer · X 长文封面",
      "alt": "硅谷设计师私藏的 10 个审美提升网站与灵感库长文封面",
      "source": "https://x.com/yanliudreamer/status/2110649301257060368"
    }
  ],
  [
    "https://x.com/jordanarchivess/status/2107536262894915762",
    {
      "image": "assets/previews/post-x-2107536262894915762.jpg",
      "label": "jordanarchivess · 原视频 00:20",
      "alt": "原帖视频画面：手绘逐帧字体动效笔触演示",
      "source": "https://x.com/jordanarchivess/status/2107536262894915762"
    }
  ],
  [
    "https://x.com/insporadesign/status/2092215202397773980",
    {
      "image": "assets/previews/post-x-2092215202397773980.jpg",
      "label": "insporadesign · 原视频 00:12",
      "alt": "原帖视频画面：高质感 236 国选择器微交互演示",
      "source": "https://x.com/insporadesign/status/2092215202397773980"
    }
  ]
]);
  const escAttr = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const isVideoItem = options => Boolean(options && (options.mediaType === 'video' || options.platform === 'Douyin' || options.platform === 'TikTok'));
  return (url, thumbnail = false, options = null) => {
    let href;
    try { href = new URL(url); } catch { return ''; }
    const host = href.hostname.replace(/^www\./,'');
    const path = href.pathname.replace(/\/+$/,'');
    let key = host + (host === 'github.com' ? path.toLowerCase() : path);
    if (host === 'allan.xin' && !path) {
      const dictionaryQuery = new URLSearchParams(href.search);
      if (dictionaryQuery.get('scope') === 'motion') dictionaryQuery.delete('scope');
      dictionaryQuery.sort();
      if (dictionaryQuery.toString() === 'dict-category=lp&library=motion&section=dictionary') {
        key = 'allan.xin/?library=motion&dict-category=lp&section=dictionary';
      }
    }
    const fallbackEntry = options?.image ? {
      image: options.image,
      label: options.source || options.title || '原文配图',
      alt: options.title || '原文配图',
      source: url
    } : null;
    const entry = shareImageFor(url) || currentPreviews.get(url) || previews.get(key) || fallbackEntry;
    if (!entry) return '';
    const sourceUrl = escAttr(entry.source);
    const imageSrc = escAttr(entry.image);
    const label = escAttr(entry.label);
    const alt = escAttr(entry.alt);
    const duration = typeof options?.duration === 'string' ? options.duration.trim() : '';
    const badge = thumbnail && isVideoItem(options)
      ? '<span class="video-badge" aria-hidden="true"><span class="video-badge-icon">▶</span>' + (duration ? '<span class="video-badge-duration">' + escAttr(duration) + '</span>' : '') + '</span>'
      : '';
    const image = '<img class="source-thumb" src="'+imageSrc+'" loading="lazy" alt="'+alt+'">';
    const zoom = '<button type="button" class="source-zoom'+(thumbnail ? ' source-zoom-thumb' : '')+'" data-source-preview="'+imageSrc+'" data-source-label="'+label+'" data-source-alt="'+alt+'" data-source-url="'+sourceUrl+'" aria-label="'+(thumbnail ? '查看详情 · ' : '放大 ')+label+'">'+image+badge+'</button>';
    return thumbnail ? zoom : '<figure class="source-figure">'+zoom+'<figcaption><a href="'+sourceUrl+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a></figcaption></figure>';
  };
})();
