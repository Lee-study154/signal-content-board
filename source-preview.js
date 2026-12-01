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
    ['sakuga-vfx.vercel.app/gallery', {image:'assets/previews/sakuga.jpg', label:'Sakuga VFX · 官方页面截图', alt:'Sakuga VFX 官方交互动效画廊截图', source:'https://sakuga-vfx.vercel.app/gallery/'}]
  ]);
  const currentPreviews = new Map([
  [
    "https://allan.xin/ai-share.html?post=p3542d208a64",
    {
      "image": "assets/previews/pinball-ui.jpg",
      "label": "Pinball Ui · 作者项目封面",
      "alt": "Pinball UI · 把开关和滑块变成弹珠机零件的作者项目封面",
      "source": "https://github.com/finktheartist/pinball-ui"
    }
  ],
  [
    "https://allan.xin/ai-share.html?post=pfd3327e02de",
    {
      "image": "assets/previews/soap-film-ui.jpg",
      "label": "Soap Film Ui · 作者项目封面",
      "alt": "Soap Film UI · 让气泡合并、变形和破裂的界面控件的作者项目封面",
      "source": "https://github.com/finktheartist/soap-film-ui"
    }
  ],
  [
    "https://github.com/withastro/astro/releases/tag/astro%407.4.14",
    {
      "image": "assets/previews/refresh-astro-type.png",
      "label": "Signal 图解 · Astro 7.4.14 修复字体回退与内容集合缓存",
      "alt": "Astro 7.4.14 修复字体回退与内容集合缓存的编辑图解",
      "source": "https://github.com/withastro/astro/releases/tag/astro%407.4.14"
    }
  ],
  [
    "https://css-tricks.com/almanac/functions/a/alpha/",
    {
      "image": "assets/previews/refresh-alpha.png",
      "label": "Signal 图解 · CSS alpha() 给已有颜色加透明度",
      "alt": "CSS alpha() 给已有颜色加透明度的编辑图解",
      "source": "https://css-tricks.com/almanac/functions/a/alpha/"
    }
  ],
  [
    "https://github.com/anthropics/claude-code/releases/tag/v2.1.333",
    {
      "image": "assets/previews/refresh-review-md.png",
      "label": "Signal 图解 · Claude Code 的本地审查支持 REVIEW.md",
      "alt": "Claude Code 的本地审查支持 REVIEW.md的编辑图解",
      "source": "https://github.com/anthropics/claude-code/releases/tag/v2.1.333"
    }
  ],
  [
    "https://css-tricks.com/css-timeline-scope-multiple-carousels/",
    {
      "image": "assets/previews/refresh-scroll-timeline.png",
      "label": "Signal 图解 · 一次滚动，联动多个轮播",
      "alt": "一次滚动，联动多个轮播的编辑图解",
      "source": "https://css-tricks.com/css-timeline-scope-multiple-carousels/"
    }
  ],
  [
    "https://github.com/RSSNext/Folo/commit/7107b7fe1192783a4cdabfa51445d2365895d65d",
    {
      "image": "assets/previews/folo.jpg",
      "label": "Folo · 官方产品展示图",
      "alt": "Folo · 官方产品展示图",
      "source": "https://github.com/RSSNext/Folo#readme"
    }
  ],
  [
    "https://github.com/glanceapp/glance/commit/287788a31b84e2c71996b8b0aa0f3f398b794dd1",
    {
      "image": "assets/previews/glance-readme.jpg",
      "label": "Glance · 项目界面",
      "alt": "Glance · 项目界面",
      "source": "https://github.com/glanceapp/glance#readme"
    }
  ],
  [
    "https://github.com/DIYgod/RSSHub/commit/697320668c88e4f79a4d0e0a344785ed3e479c40",
    {
      "image": "assets/previews/rsshub-readme.jpg",
      "label": "RSSHub · 项目介绍",
      "alt": "RSSHub · 项目介绍",
      "source": "https://github.com/DIYgod/RSSHub#readme"
    }
  ],
  [
    "https://github.com/sansan0/TrendRadar/commit/c58803ce5876909935bc6357178ec2a659224952",
    {
      "image": "assets/previews/trendradar-readme.jpg",
      "label": "TrendRadar · 项目介绍",
      "alt": "TrendRadar · 项目介绍",
      "source": "https://github.com/sansan0/TrendRadar#readme"
    }
  ]
]);
  return (url, thumbnail = false) => {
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
    const entry = shareImageFor(url) || currentPreviews.get(url) || previews.get(key);
    if (!entry) return '';
    const sourceUrl = entry.source.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
    const image = '<img class="source-thumb" src="'+entry.image+'" loading="lazy" alt="'+entry.alt+'">';
    const zoom = '<button type="button" class="source-zoom'+(thumbnail ? ' source-zoom-thumb' : '')+'" data-source-preview="'+entry.image+'" data-source-label="'+entry.label+'" data-source-alt="'+entry.alt+'" data-source-url="'+sourceUrl+'" aria-label="'+(thumbnail ? '查看详情 · ' : '放大 ')+entry.label+'">'+image+'</button>';
    return thumbnail ? zoom : '<figure class="source-figure">'+zoom+'<figcaption><a href="'+sourceUrl+'" target="_blank" rel="noopener noreferrer">'+entry.label+' ↗</a></figcaption></figure>';
  };
})();
