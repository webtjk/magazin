const C='shop-v11';
const A=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./zxing.min.js'];
/* при установке берём файлы прямо с сервера, мимо кэша телефона */
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(A.map(u=>fetch(new Request(u,{cache:'reload'})).then(r=>{if(r.ok)return c.put(u,r)}).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
function timeout(ms,p){return new Promise((res,rej)=>{const t=setTimeout(()=>rej(new Error('timeout')),ms);p.then(v=>{clearTimeout(t);res(v)},e=>{clearTimeout(t);rej(e)})})}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
  /* сама страница: сначала интернет (всегда свежая версия), без интернета — сохранённая */
  if(r.mode==='navigate'){e.respondWith(timeout(4000,fetch(r,{cache:'no-cache'})).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put('./index.html',cp))}return res}).catch(()=>caches.match('./index.html').then(x=>x||caches.match('./'))));return}
  /* остальное: из сохранённого, при этом обновляем в фоне */
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>{const net=fetch(r,{cache:'no-cache'}).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>hit);return hit||net}))});
