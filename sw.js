const CACHE="tikrar-app-v3",MUSHAF="tikrar-mushaf-v1";
const CORE=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
/* saved mushaf pages are kept when the app updates */
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.indexOf("tikrar-")===0&&k!==CACHE&&k!==MUSHAF).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
/* use the saved copy if there is one; only ever save good answers */
function saved(name,r){return caches.open(name).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==="opaque")c.put(r,res.clone()).catch(()=>{});return res})))}
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
  if(u.hostname==="fonts.googleapis.com"||u.hostname==="fonts.gstatic.com"){e.respondWith(saved(CACHE,r));return}
  if(((u.hostname==="verses.quran.foundation"||u.hostname==="static.qurancdn.com")&&u.pathname.indexOf("/fonts/")===0)||(u.hostname==="api.quran.com"&&u.pathname.indexOf("/verses/by_page/")>0)){e.respondWith(saved(MUSHAF,r));return}
  if(u.origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match("./index.html"))))});
