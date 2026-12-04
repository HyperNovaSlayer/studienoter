// Studienoter – offline-kopi. Skift VERSION, når index.html udskiftes (byg-pwa.py gør det).
const VERSION='46ffd72396';
const CACHE='studienoter-'+VERSION;
// Drev-filerne (186 MB) gemmes kun, når brugeren beder om det i fanen Filer. Cachen overlever nye versioner.
const DREV_CACHE='studienoter-drev-v1';
const FILER=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILER)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('studienoter-')&&n!==CACHE&&n!==DREV_CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
const DREV_ROD=new URL('./drev/',self.registration.scope).pathname;
// Samme stavemåde som siden bruger: hver sti-del afkodet og kodet igen med encodeURIComponent
function kanonisk(u){const p=u.pathname.split('/').map(s=>{try{return encodeURIComponent(decodeURIComponent(s))}catch(x){return s}}).join('/');return u.origin+p}
function ikkeGemt(navn){
 const h='<!doctype html><html lang="da"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Filen er ikke gemt</title>'+
  '<style>body{font:17px/1.5 Georgia,serif;max-width:34em;margin:40px auto;padding:0 16px;color:#111;background:#fff}h1{font-size:24px;border-bottom:2px solid #111;padding-bottom:6px}p{font-family:Arial,sans-serif;font-size:15px}code{background:#ffec80;padding:0 3px}@media (prefers-color-scheme:dark){body{background:#161616;color:#e6e6e6}h1{border-color:#e6e6e6}code{background:#6b5a00}}</style></head>'+
  '<body><h1>Filen er ikke gemt til brug uden net</h1><p><code>'+navn.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))+'</code></p>'+
  '<p>Der er ingen forbindelse, og filen er ikke gemt på denne enhed. Gå til fanen Filer, og tryk på «Gem alle filer til brug uden net», næste gang du har net.</p></body></html>';
 return new Response(h,{status:503,statusText:'Ikke gemt',headers:{'Content-Type':'text/html; charset=utf-8'}});
}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 if(u.pathname.startsWith(DREV_ROD)){
  const k=kanonisk(u);
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(h=>h||caches.match(k,{ignoreSearch:true})).then(h=>h||fetch(r).catch(()=>{let n=u.pathname.slice(DREV_ROD.length);try{n=decodeURIComponent(n)}catch(x){}return ikkeGemt(n)})));
  return}
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(h=>h||fetch(r).catch(()=>caches.match('./index.html'))))});
