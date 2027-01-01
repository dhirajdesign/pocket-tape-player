// Keeps the app itself on the device so it opens with no internet.
// Songs are not stored here. They live in the browser's IndexedDB.
// Change VERSION whenever any file below changes, so installed copies update.
importScripts('swami/gallery.js');
const VERSION = 'tape-11';
const FILES = ['./','swami/gallery.js',...SWAMI_PHOTOS.map(p=>p.src), 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  'instrument-sans-latin-400-normal.woff2', 'instrument-sans-latin-500-normal.woff2', 'instrument-sans-latin-600-normal.woff2'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('tape-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(VERSION).then(c => c.match(key)).then(r => r || fetch(e.request)));
});
