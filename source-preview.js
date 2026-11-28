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
    const entry = shareImageFor(url) || previews.get(key);
    if (!entry) return '';
    const sourceUrl = entry.source.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
    const image = '<img class="source-thumb" src="'+entry.image+'" loading="lazy" alt="'+entry.alt+'">';
    const zoom = '<button type="button" class="source-zoom'+(thumbnail ? ' source-zoom-thumb' : '')+'" data-source-preview="'+entry.image+'" data-source-label="'+entry.label+'" data-source-alt="'+entry.alt+'" data-source-url="'+sourceUrl+'" aria-label="'+(thumbnail ? '查看详情 · ' : '放大 ')+entry.label+'">'+image+'</button>';
    return thumbnail ? zoom : '<figure class="source-figure">'+zoom+'<figcaption><a href="'+sourceUrl+'" target="_blank" rel="noopener noreferrer">'+entry.label+' ↗</a></figcaption></figure>';
  };
})();
