/* Optional. Put this file next to index.html and VolleySimPro also opens without
   internet. It never needs changing when index.html does: while there's a
   connection the newest page is always used, and the saved copy is only for when
   there isn't one. */
var KEEP = 'volleysimpro';
var COURT = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
var LETTERS = 'https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@500;600&display=swap';
var OUTSIDE = /^https:\/\/(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;

function home(){ return new URL('./', self.registration.scope).href; }
function save(url, answer){
  var copy = answer.clone();
  return caches.open(KEEP).then(function(c){ return c.put(url, copy); }).catch(function(){});       // a full disk mustn't break the page
}

self.addEventListener('install', function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(KEEP).then(function(c){
    function keep(url){ return c.add(new Request(url, { mode: 'cors' })).catch(function(){}); }       // can't be reached now: kept the first time it's used
    return c.add(new Request(home(), { cache: 'reload' })).then(function(){
      // The 3D court, and the lettering: a style sheet that names the font files.
      return Promise.all([keep(COURT), keep(LETTERS).then(function(){ return c.match(LETTERS); }).then(function(a){ return a ? a.text() : ''; }).then(function(css){
        var files = [];
        css.replace(/\/\* latin \*\/[^}]*url\(([^)]+)\)/g, function(all, url){ files.push(url); });
        return Promise.all(files.map(keep));
      })]);
    });
  }));
});
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });

// The page: from the internet if it answers within a few seconds, otherwise the saved copy.
function page(request){
  var saved = caches.open(KEEP).then(function(c){ return c.match(home()); });
  var fresh = fetch(request).then(function(answer){
    if(answer.ok) save(home(), answer);
    return answer;
  });
  var slow = new Promise(function(done){ setTimeout(done, 4000); }).then(function(){ return saved; }).then(function(copy){ return copy || fresh; });
  return Promise.race([fresh, slow]).catch(function(){ return saved.then(function(copy){ return copy || Response.error(); }); });
}
// Fonts and the 3D library never change at the same address: use the saved copy first.
function extra(request){
  return caches.open(KEEP).then(function(c){ return c.match(request.url, { ignoreVary: true }); }).then(function(copy){
    return copy || fetch(request).then(function(answer){
      if(answer.ok || answer.type==='opaque') save(request.url, answer);
      return answer;
    });
  });
}
self.addEventListener('fetch', function(e){
  var r = e.request;
  if(r.method!=='GET') return;
  if(r.mode==='navigate' && new URL(r.url).pathname.replace(/index\.html$/, '')===new URL(home()).pathname) e.respondWith(page(r));
  else if(OUTSIDE.test(r.url)) e.respondWith(extra(r));
});
