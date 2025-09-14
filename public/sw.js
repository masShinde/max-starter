var CACHE_STAIC_NAME = "static-v12";
var CACHE_DYNAMIC_NAME = "dynamic-v12";
const url = "https://httpbin.org/get";
const STATIC_FILES = [
  "/",
  "/index.html",
  "/offline.html",
  "/src/js/app.js",
  "/src/js/feed.js",
  "/src/js/material.min.js",
  "/src/css/app.css",
  "/src/css/feed.css",
  "/src/css/material.indigo-pink.min.css",
  "/src/images/main-image.jpg",
  "https://fonts.googleapis.com/css?family=Roboto:400,700",
  "https://fonts.googleapis.com/icon?family=Material+Icons",
  "https://cdnjs.cloudflare.com/ajax/libs/material-design-lite/1.3.0/material.indigo-pink.min.css",
  "https://cdnjs.cloudflare.com/ajax/libs/material-design-lite/1.3.0/material.min.js",
];

self.addEventListener("install", function (event) {
  console.log("[Service Worker] Installing Service Worker ...", event);
  event.waitUntil(
    caches.open(CACHE_STAIC_NAME).then(function (cache) {
      console.log("[Service Worker] Precaching App Shell");
      cache.addAll(STATIC_FILES);
    })
  );
});

self.addEventListener("activate", function (event) {
  console.log("[Service Worker] Activating Service Worker ....", event);
  event.waitUntil(
    caches.keys().then(function (keyList) {
      return Promise.all(
        keyList.map(function (key) {
          if (key !== CACHE_STAIC_NAME && key !== CACHE_DYNAMIC_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  return self.clients.claim();
});

self.addEventListener("fetch", function (event) {
  // if url matches then go with Network first stratergy

  if (event.request.url.indexOf(url) > -1) {
    event.respondWith(
      caches.open(CACHE_DYNAMIC_NAME).then(function (cache) {
        return fetch(event.request).then(function (res) {
          cache.put(event.request, res.clone());
          return res;
        });
      })
    );
  }
  // Cache only stratergy for static assets
  // check if request url matches if any of the static asset url then return cached resource
//   else if (
//     new RegExp("\\b" + STATIC_FILES.join("\\b|\\b") + "\\b").test(
//       event.request.url
//     )
//   ) {
//     event.respondWith(caches.match(event.request))
//   } 
  else {
    // Cache-first strategy with network fallback
    event.respondWith(
      caches.match(event.request).then(function (response) {
        if (response) {
          // Return cached version if found
          return response;
        } else {
          // Otherwise fetch from network
          return fetch(event.request)
            .then(function (res) {
              return caches.open(CACHE_DYNAMIC_NAME).then(function (cache) {
                // cache the response for future use
                cache.put(event.request.url, res.clone());
                return res;
              });
            })
            .catch(function (err) {
              // Show offline page if network fails
              return caches.open(CACHE_STAIC_NAME).then((cache) => {
                // return offline only for /help navigation path
                if (event.request.url.indexOf("/help") > -1) {
                  return cache.match("/offline.html");
                }
              });
            });
        }
      })
    );
  }
});

/**
 * @Cache with Network Stratergy
 */

// self.addEventListener('fetch', function(event){
//     event.respondWith(
//         caches.match(event.request).then(function(response){
//             if(response) {
//                 return response;
//             } else {
//                 return fetch(event.request)
//                 .then(function(res){
//                     return caches.open(CACHE_DYNAMIC_NAME)
//                     .then(function(cache){
//                         cache.put(event.request.url, res.clone());
//                         return res;
//                     })
//                 })
//                 .catch(function(err){
//                     return caches.open(CACHE_STAIC_NAME)
//                     .then((cache)=> {
//                         return cache.match("/offline.html");
//                     })
//                 });
//             }
//         })
//     );
// });

/**
 * @Cache only Stratergy
 */

// self.addEventListener('fetch', function(event){
//     event.respondWith(caches.match(event.request))
// })

/**
 * @Network only stratergy
 */

// self.addEventListener('fetch', function(event){
//     event.respondWith(fetch(event.request))
// })

/**
 * @Network first with Cache Stratergy
 */

// self.addEventListener("fetch", function (event) {
//   event.respondWith(
//     fetch(event.request)
//     .then(function(res){
//         return caches.open(CACHE_DYNAMIC_NAME)
//         .then(function(cache){
//             cache.put(event.request.url, res.clone())
//             return res;
//         })
//     })
//     .catch(function (err) {
//       return caches.match(event.request);
//     })
//   );
// });
