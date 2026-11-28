/* A user-supplied screenshot belongs to the exact link, across the library and feed. */
const shareImageKey = url => 'signal-share-image:' + window.SignalSavedStore.normalizeUrl(url);

async function prepareShareImage(file) {
  if (!['image/png','image/jpeg','image/webp'].includes(file.type)) throw new Error('请选择 PNG、JPEG 或 WebP 截图。');
  const bitmap = await createImageBitmap(file).catch(() => { throw new Error('无法读取这张截图，请换一张图片。'); });
  try {
    const ratio = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
    canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
    const context = canvas.getContext('2d');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.84);
  } finally { bitmap.close(); }
}

function shareImageFor(url) {
  try {
    const key = shareImageKey(url);
    const image = localStorage.getItem(key);
    if (!image || !image.startsWith('data:image/jpeg;base64,')) return null;
    return {image, label:'随分享附上的原帖截图', alt:'此条分享的原帖截图', source:window.SignalSavedStore.normalizeUrl(url)};
  } catch { return null; }
}

function saveShareWithImage(input, image) {
  if (!image) return window.SignalSavedStore.saveShared(input);
  const key = shareImageKey(input.url);
  const previous = localStorage.getItem(key);
  try { localStorage.setItem(key, image); }
  catch { throw new Error('截图未能保存到浏览器，试试更小的截图。'); }
  try { return window.SignalSavedStore.saveShared(input); }
  catch (error) {
    if (previous === null) localStorage.removeItem(key);
    else localStorage.setItem(key, previous);
    throw error;
  }
}
