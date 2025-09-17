const CACHE_NAME = 'weighing-calc-cache-v11';
// This list MUST only contain files that are guaranteed to exist on your server.
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon.svg'
];

self.addEventListener('install', event => {
  // Force the waiting service worker to become the active service worker.
  self.skipWaiting();
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache and caching app shell');
        return cache.addAll(urlsToCache);
      })
      .catch(error => {
        console.error('Failed to cache app shell. Make sure all files in urlsToCache exist on the server.', error);
      })
  );
});

self.addEventListener('fetch', event => {
  // Use a network-first, falling back to cache strategy.
  // This is ideal for PWAs that need to be up-to-date but also work offline.
  event.respondWith(
    caches.open(CACHE_NAME).then(cache => {
      return fetch(event.request)
        .then(response => {
          // If we get a valid response from the network, update the cache
          // for this URL and return the response.
          if (response && response.status === 200) {
            cache.put(event.request.url, response.clone());
          }
          return response;
        })
        .catch(err => {
          // If the network request fails (e.g., user is offline),
          // serve the response from the cache instead.
          console.log(`Serving ${event.request.url} from cache.`);
          return cache.match(event.request);
        });
    })
  );
});

self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          // Delete all caches that are not the current one.
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});