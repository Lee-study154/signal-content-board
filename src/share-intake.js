(() => {
  const store = window.SignalSavedStore;
  const dialog = document.createElement('dialog');
  dialog.className = 'saved-dialog share-intake';
  dialog.setAttribute('aria-labelledby', 'share-title');
  dialog.innerHTML = '<form><div class="saved-dialog-heading"><h2 id="share-title">Add to Saved<span class="dot">.</span></h2><button type="button" data-share-close aria-label="Close">×</button></div>' +
    '<label class="saved-field">分享内容<textarea name="text" rows="4" placeholder="粘贴链接、平台分享文案，或一段文字" required></textarea></label>' +
    '<label class="saved-field" data-link-field hidden>保存哪个链接<select name="link"></select></label>' +
    '<div class="share-fields"><label class="saved-field">来源平台<select name="platform"><option>TikTok</option><option>X</option><option>GitHub</option><option>Websites</option><option value="Direct">直接分享</option></select></label>' +
    '<label class="saved-field">主题标签<input name="tags" placeholder="例如：信息管理，设计"></label></div>' +
    '<label class="saved-field">备注 <small>可选</small><textarea name="context" rows="2" placeholder="留下它的原因"></textarea></label>' +
    '<label class="saved-field" data-share-screenshot hidden>原帖截图 <small>可选</small><input type="file" name="screenshot" accept="image/png,image/jpeg,image/webp"></label>' +
    '<p class="saved-form-error" role="alert"></p><button class="saved-button primary" type="submit">保存分享 ↗</button></form>';
  document.body.append(dialog);
  const form = dialog.querySelector('form');
  const {text, tags, context, platform, link} = form.elements;
  const error = dialog.querySelector('[role="alert"]');
  let override = false;
  function suggestPlatform() {
    if (!override) platform.value = store.platformFor({url:link.value});
  }
  function updateLinks() {
    const previous = link.value;
    const links = store.sharedLinks(text.value);
    link.replaceChildren(...links.map(url => new Option(url, url)));
    if (links.includes(previous)) link.value = previous;
    dialog.querySelector('[data-link-field]').hidden = links.length < 2;
    dialog.querySelector('[data-share-screenshot]').hidden = !link.value;
    if (!link.value) form.elements.screenshot.value = '';
    suggestPlatform();
  }
  function open(draft = {}) {
    if (dialog.open) return;
    form.reset();
    override = false;
    error.textContent = '';
    text.value = draft.text || draft.url || '';
    tags.value = store.topicTags(draft.tags).join('，');
    context.value = draft.context || '';
    updateLinks();
    if (draft.platform) {platform.value = draft.platform; override = true;}
    dialog.showModal();
    text.focus();
  }
  dialog.querySelector('[data-share-close]').addEventListener('click', () => dialog.close());
  text.addEventListener('input', updateLinks);
  link.addEventListener('change', suggestPlatform);
  platform.addEventListener('change', () => {override = true;});
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const button = form.querySelector('[type="submit"]');
    if (button.disabled) return;
    const input = {text:text.value, url:link.value, platform:platform.value, tags:tags.value, context:context.value};
    const file = form.elements.screenshot.files[0];
    button.disabled = true;
    try {
      const image = file && input.url ? await prepareShareImage(file) : null;
      if (!dialog.open) return;
      const id = saveShareWithImage(input, image);
      dialog.close();
      window.SignalSaved.openResource(id);
    } catch (issue) {error.textContent = issue.message;}
    finally {button.disabled = false;}
  });
  window.SignalShare = {open};
})();
