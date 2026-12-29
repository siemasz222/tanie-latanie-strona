// Najpierw sieć, a gdy jej brak, ostatnia zapisana wersja. Dzięki temu nowe wydania widać od razu.
const PAMIEC = 'tanie-latanie-1.19';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('tanie-latanie-') && x !== PAMIEC).map((x) => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // no-cache: zawsze pytamy serwer o zmiany, bo GitHub Pages pozwala trzymać stare pliki 10 minut.
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => {
    if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(PAMIEC).then((c) => c.put(e.request, k))); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) ?? Response.error()));
});
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data.json(); } catch { /* pusta wiadomość */ }
  e.waitUntil(self.registration.showNotification(d.tytul ?? 'Tanie latanie', { body: d.tekst ?? 'Mamy coś taniego!', icon: 'icons/192.png', data: d.url }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(clients.openWindow(`${self.registration.scope}#alerty`));
});
