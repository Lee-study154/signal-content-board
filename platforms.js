const platformName = value => value === 'Douyin' ? 'TikTok' : value;
const outlineIcon = body => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const favoriteIcon = outlineIcon(favoriteHeartPath);
const websiteIcon = outlineIcon('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9S9.5 5.5 12 3Z"/>');
function platformIcon(platform) {
  if (platform === 'Websites') return websiteIcon;
  const files = {Douyin:'tiktok', TikTok:'tiktok', X:'x', GitHub:'github'};
  return files[platform] ? `<img src="assets/${files[platform]}.svg" alt="${platformName(platform)}">` : websiteIcon;
}
function displaySource(item) {
  return item.source.replace(/^Douyin/, 'TikTok');
}
document.querySelectorAll('[data-brand]').forEach(element => {
  element.innerHTML = platformIcon(element.dataset.brand);
});
