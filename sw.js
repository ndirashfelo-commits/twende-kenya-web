// Lets the app open without internet and shows notifications. The page always comes from the internet when there is a connection.
const C='twende-1';
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const keep=async(k,r)=>{if(r.ok&&r.type==='basic')try{await(await caches.open(C)).put(k,r.clone())}catch(e){}return r};
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
if(r.mode==='navigate'&&u.pathname==='/'){const net=fetch(r).then(x=>keep('/',x));e.waitUntil(net.catch(()=>{}));
return e.respondWith(Promise.race([net,new Promise((_,no)=>setTimeout(()=>no(new Error('slow')),6000))]).catch(async()=>await caches.match('/')||net))}
if(/^\/(photos|vendor|icons)\//.test(u.pathname))e.respondWith(caches.match(r).then(h=>h||fetch(r).then(x=>keep(r,x))))});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){}
e.waitUntil(self.registration.showNotification(String(d.title||'Twende Kenya').slice(0,80),{body:String(d.body||'').slice(0,160),tag:d.tag||'twende',renotify:true,icon:'/icons/icon-192.png',badge:'/icons/badge-96.png',data:{url:/^\/#[a-z]+$/.test(d.url)?d.url:'/#plans'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=e.notification.data?.url||'/#plans';
e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async w=>{const c=w.find(x=>new URL(x.url).origin===location.origin);if(c){await c.focus();c.postMessage({go:url});return}return self.clients.openWindow(url)}))});
