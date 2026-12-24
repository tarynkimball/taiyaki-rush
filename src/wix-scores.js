const rushURL = 'https://localkonbini.wixsite.com/localkonbini/_functions/taiyakiRush';
const retryMs = 20 * 60 * 1000;
const pendingKey = 'rush.wix.v1.';
const pending = new Map();
function forget(id) {
  pending.delete(id);
  try { localStorage.removeItem(pendingKey + id); } catch {}
}
try {
  for (const key of Object.keys(localStorage)) {
    if (!key.startsWith(pendingKey)) continue;
    const item = read(key.slice('rush.'.length), null);
    if (item && key === pendingKey + item.id && allowed(item.name) &&
        qualifies([], item.score) && Number.isSafeInteger(item.expires) &&
        item.expires <= Date.now() + retryMs) pending.set(item.id, item);
    else localStorage.removeItem(key);
  }
} catch {}

let rows = [], loading, retry, available = false;
function standings() { return rows; }
function showConnection() {
  if (!$('trophy')) return;
  $('trophy').disabled = !available;
  $('connection').textContent = pending.size ? 'Score pending · Retrying' :
    available ? (online.writable ? '' : 'Global Top 10 · Read only') :
    loading ? 'Checking Top 10…' : 'Top 10 offline · Retrying';
}

async function request(item) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch(rushURL, {
      signal: controller.signal, cache: 'no-store', credentials: 'omit', redirect: 'error',
      ...(item && { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item) }),
    });
    if (item && res.status === 400) forget(item.id);
    if (!res.ok) throw Error();
    const data = await res.json();
    const valid = rank(data.rows);
    if (data.game !== 'taiyaki-rush' || valid.length !== data.rows?.length ||
        typeof data.writesEnabled !== 'boolean') throw Error();
    rows = valid;
    available = true;
    online.writable = data.writesEnabled;
    if (item) forget(item.id);
    return data.selected;
  } finally { clearTimeout(timeout); }
}

async function refreshBoard() {
  for (const item of pending.values()) if (item.expires <= Date.now()) forget(item.id);
  try {
    await request();
    for (const item of pending.values()) {
      if (!online.writable || !$('trophy')) break;
      if (item.expires <= Date.now()) forget(item.id);
      else await request(item);
    }
    return true;
  } catch {
    available = false;
    return false;
  }
}
const online = {
  writable: false,
  refresh() {
    if (!loading) {
      loading = refreshBoard().finally(() => {
        loading = null;
        showConnection();
        if ($('trophy') && (!available || pending.size)) retry = setTimeout(() => online.refresh(), 30000);
      });
      showConnection();
    }
    return loading;
  },
  screen(mode) {
    clearTimeout(retry);
    if (mode === 'home' || mode === 'over') {
      available = false;
      this.refresh();
      showConnection();
    }
  },
};
window.addEventListener('online', () => { if ($('trophy')) online.screen(state); });

async function submitScore(name, score) {
  const item = { id: crypto.randomUUID(), name, score, expires: Date.now() + retryMs };
  pending.set(item.id, item);
  save(pendingKey.slice('rush.'.length) + item.id, item);
  try { return await request(item); }
  catch { return null; }
}
