var CACHE="nimba-browser-v3";
var FILES=["./manifest.json","./icon.svg"];
self.addEventListener("install",function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILES);}).then(function(){return self.skipWaiting();}));
});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==CACHE;}).map(function(x){return caches.delete(x);}));}).then(function(){return self.clients.claim();}));
});
self.addEventListener("fetch",function(e){
  if(e.request.method!=="GET")return;
  var isPage=e.request.mode==="navigate"||/\.html$/.test(e.request.url);
  if(isPage){
    e.respondWith(fetch(e.request,{cache:"no-store"}).catch(function(){return caches.match("./index.html");}));
    return;
  }
  e.respondWith(fetch(e.request).catch(function(){return caches.match(e.request);}));
});
