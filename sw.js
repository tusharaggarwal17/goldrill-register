// Goldrill offline app: keeps the page on the phone so it opens without signal.
const C = 'gd-v3';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './index.html' : e.request;
  const net = fetch(e.request.mode === 'navigate' ? new Request(u.href, { cache: 'no-cache' }) : e.request, e.request.mode === 'navigate' ? undefined : { cache: 'no-cache' }).then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(key, cp)); } return r; });
  const slow = new Promise(res => setTimeout(() => res(null), 4000));
  e.respondWith(Promise.race([net.catch(() => null), slow]).then(r => r || caches.match(key, { ignoreSearch: true }).then(m => m || net)));
});
