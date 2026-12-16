var V='redpen-v1',SHELL=['./','index.html','shim.js','seed.json','manifest.webmanifest','vendor/d3.min.js','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(SHELL)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET')return;
  var u=new URL(r.url),same=u.origin===location.origin;
  if(!same&&!/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return;
  var fresh=same&&(r.mode==='navigate'||/\/(index\.html|shim\.js|seed\.json)$/.test(u.pathname)||u.pathname.slice(-1)==='/');
  e.respondWith(fresh?
    fetch(r).then(function(res){if(res&&res.ok){var c=res.clone();caches.open(V).then(function(ch){ch.put(r,c)})}return res}).catch(function(){return caches.match(r,{ignoreSearch:true}).then(function(m){return m||caches.match('index.html')})}):
    caches.match(r).then(function(m){return m||fetch(r).then(function(res){if(res&&(res.ok||res.type==='opaque')){var c=res.clone();caches.open(V).then(function(ch){ch.put(r,c)})}return res})})
  );
});
