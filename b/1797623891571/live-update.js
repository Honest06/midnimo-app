// Live updates for the mobile demo.
//
// The APK carries a built-in copy of the app. On start it asks the update source
// (MMIC_UPDATE_URL, or the address saved in Profile → App updates) for version.json.
// If that copy is newer, the app opens it instead. While it runs from the update
// source it checks again every 15 seconds and when it comes back to the foreground,
// and reloads itself when a newer build appears. With no connection the built-in
// copy keeps working.
//
// Demo only: the update source is trusted as it is. A production app needs HTTPS,
// signed bundles and a store-approved update policy.

const SOURCE_KEY = 'mmic:update-source';
const BUILD = globalThis.MMIC_BUILD || {version: 'dev', built: 0};
const bundledDefault = globalThis.MMIC_UPDATE_URL || '';
const POLL_MS = 15000;

// Only private networks and HTTPS hosts, so a typo cannot point the app somewhere odd.
// HTTPS sources may sit in a folder (GitHub Pages: https://name.github.io/repo).
// Returns the address without a trailing slash, '' for none, or null when not allowed.
export function validSource(value) {
  if (!value) return '';
  let url;
  try { url = new URL(value); } catch { return null; }
  if (url.search || url.hash || url.username || url.password) return null;
  const base = url.origin + url.pathname.replace(/\/+$/, '');
  if (url.protocol === 'https:') return /^[\w\-./]*$/.test(url.pathname) ? base : null;
  const privateHost = /^(10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/.test(url.hostname);
  return url.protocol === 'http:' && privateHost && url.pathname === '/' ? url.origin : null;
}

export function updateSource() {
  const saved = localStorage.getItem(SOURCE_KEY);
  return saved === null ? bundledDefault : saved;
}
export function setUpdateSource(value) {
  const origin = validSource(value.trim());
  if (origin === null) throw Error('invalid');
  localStorage.setItem(SOURCE_KEY, origin);
  return origin;
}

export const currentBuild = BUILD;
export const runningLive = () => !!BUILD.live;   // set by the build that the dev server serves
export const runningFrom = () => location.origin;

async function remoteVersion(origin, timeout = 3500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(origin + '/version.json?t=' + Date.now(), {cache: 'no-store', signal: controller.signal});
    if (!res.ok) return null;
    const data = await res.json();
    return Number.isFinite(data.built) ? data : null;
  } catch { return null; } finally { clearTimeout(timer); }
}

export async function checkNow() {
  // A live copy checks the address it was built for (a hosted copy lives in a build folder), else where it came from.
  const origin = BUILD.live ? (bundledDefault || location.origin) : updateSource();
  if (!origin) return {status: 'off'};
  const remote = await remoteVersion(origin);
  if (!remote) return {status: 'unreachable', origin};
  // The built-in copy always defers to a reachable update source: the server rebuilds from the
  // latest files on start, so it is at least as new as the APK. A live copy reloads only for a newer build.
  const newer = BUILD.live ? remote.built > BUILD.built : true;
  return {status: newer ? 'newer' : 'current', origin, remote};
}

// version.json may name a build folder ("path"): each hosted build is stored apart, so no
// file of an old build can be served from a cache together with a new one.
function openLive(origin, remote) {
  const target = new URL(origin + '/' + (remote?.path || '') + 'index.html');
  const lang = new URL(location.href).searchParams.get('lang');
  if (lang) target.searchParams.set('lang', lang);
  target.hash = location.hash;
  location.replace(target.href);
}

// A reload must not throw away a form the customer is filling in.
function busy() {
  const active = document.activeElement;
  return document.querySelector('dialog[open]') || (active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName));
}

function showBanner(message, action, onAction) {
  let bar = document.querySelector('#update-banner');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'update-banner';
    bar.setAttribute('role', 'status');
    document.body.append(bar);
  }
  bar.innerHTML = '<span></span>' + (action ? '<button type="button"></button>' : '');
  bar.firstChild.textContent = message;
  if (action) { bar.lastChild.textContent = action; bar.lastChild.onclick = onAction; }
  return bar;
}

export function startLiveUpdates(text) {
  if (!BUILD.live) {
    // Built-in copy: switch to the update source when it has something newer.
    checkNow().then(result => { if (result.status === 'newer') openLive(result.origin, result.remote); });
    return;
  }
  let pending = false;
  async function poll() {
    if (pending || document.hidden) return;
    const result = await checkNow();
    if (result.status !== 'newer') return;
    pending = true;
    const reload = () => openLive(result.origin, result.remote);
    const tryReload = () => {
      if (busy()) { showBanner(text.ready, text.reload, reload); setTimeout(tryReload, 5000); return; }
      showBanner(text.updating);
      sessionStorage.setItem('mmic:just-updated', String(result.remote.built));
      setTimeout(reload, 1200);
    };
    tryReload();
  }
  setInterval(poll, POLL_MS);
  document.addEventListener('visibilitychange', poll);
  if (sessionStorage.getItem('mmic:just-updated')) {
    sessionStorage.removeItem('mmic:just-updated');
    const bar = showBanner(text.updated, text.whatsNew, () => { location.hash = '#whats-new'; bar.remove(); });
    setTimeout(() => bar.remove(), 8000);
  }
}
