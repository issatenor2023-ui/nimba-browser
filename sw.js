var CACHE = "nimba-browser-v2";
var FILES = ["./", "./index.html", "./manifest.json", "./icon.svg"];
self.addEventListener("install", function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
var NET_TIMEOUT = 3500;
self.addEventListener("fetch", function(e){
  if(e.request.method !== "GET") return;
  var isPage = e.request.mode === "navigate" || /\.html$/.test(e.request.url);
  if(isPage){
    e.respondWith(
      Promise.race([
        fetch(e.request).then(function(res){
          var copy = res.clone();
          caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
          return res;
        }),
        new Promise(function(_, reject){ setTimeout(reject, NET_TIMEOUT); })
      ]).catch(function(){ return caches.match(e.request).then(function(hit){ return hit || caches.match("./index.html"); }); })
    );
    return;
  }
  e.respondWith(caches.match(e.request).then(function(hit){
    return hit || fetch(e.request).then(function(res){
      var copy = res.clone();
      caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
      return res;
    }).catch(function(){ return caches.match("./index.html"); });
  }));
});
