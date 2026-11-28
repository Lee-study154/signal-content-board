/* Import items explicitly shared in chat into this browser's Saved library. */
(() => {
  if (!['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname)) return;
  const key = 'signal-agent-inbox-received';
  let reading = false;
  async function receive() {
    if (reading || document.hidden) return;
    reading = true;
    try {
      const response = await fetch('./agent-inbox.json', {cache:'no-store'});
      if (!response.ok) return;
      const received = new Set(JSON.parse(localStorage.getItem(key) || '[]'));
      for (const entry of await response.json()) {
        if (!entry.id || received.has(entry.id)) continue;
        try {
          window.SignalSavedStore.saveShared(entry.item);
          received.add(entry.id);
          localStorage.setItem(key, JSON.stringify([...received]));
        } catch (error) {
          console.warn('Unable to import a shared item:', error.name);
        }
      }
    } catch (error) {
      console.warn('Local inbox unavailable:', error.name);
    } finally {
      reading = false;
    }
  }
  receive();
  window.addEventListener('focus', receive);
  document.addEventListener('visibilitychange', receive);
  window.setInterval(receive, 15000);
})();
