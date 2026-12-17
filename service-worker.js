// ÓNIX: no offline cache on purpose. This worker only removes the caches left by earlier versions,
// so every visit loads the current files from the network.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== 'onix-voice-v1').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
