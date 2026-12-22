/* Georgrand 4.7 — small offline shell; API and player data are never cached. */
const VERSION='georgrand-pwa-4.7';
const CACHE_PREFIX='georgrand-pwa-';
const root=new URL('./',self.registration.scope);
const shell=new URL('index.html',root).href;
const maxEntry=45000;
const essential=["assets/style.css?v=4.7","assets/launch-4.7-1.js","assets/launch-4.7-2.js","assets/launch-4.7-3.js","assets/launch-4.7-4.js","assets/launch-4.7-5.js","assets/launch-4.7-6.js","assets/launch-4.7-7.js","assets/launch-4.7-8.js","assets/launch-4.7-9.js","assets/launch-4.7-final.js"];
const staticFiles=['manifest.webmanifest','assets/app-icon-180.png','assets/app-icon-192.png','assets/app-icon-512.png'];
function isEntry(url){
 const path=url.pathname.slice(root.pathname.length);
 return path===''||path==='index.html'||/^play-\d+(?:\.\d+)+\.html$/.test(path);
}
async function completePage(response){
 if(!response||!response.ok||!/(text\/html)/i.test(response.headers.get('Content-Type')||''))return false;
 const s=await response.clone().text();
 return s.length<maxEntry&&s.includes('<!-- GG_COMPLETE -->')&&s.includes('data-gg-required')&&s.trimEnd().endsWith('</html>');
}
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(VERSION);
  const response=await fetch(shell,{cache:'reload'});
  if(!await completePage(response))throw Error('Incomplete game shell');
  await cache.put(shell,response);
  await Promise.all(essential.map(async path=>{const url=new URL(path,root),r=await fetch(url,{cache:'reload'});if(!r.ok||(/\.js$/.test(url.pathname)&&!(await r.clone().text()).trimEnd().endsWith('// GG_MODULE_END')))throw Error('Incomplete startup resource '+path);await cache.put(url.href,r);}));
  await Promise.all(staticFiles.map(async path=>{
   try{const response=await fetch(new URL(path,root),{cache:'reload'});if(response.ok)await cache.put(new URL(path,root).href,response);}catch(e){}
  }));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(CACHE_PREFIX)&&name!==VERSION)await caches.delete(name);
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==root.origin||!url.pathname.startsWith(root.pathname))return;
 if(request.mode==='navigate'&&isEntry(url)){
  event.respondWith((async()=>{
   const cache=await caches.open(VERSION);
   try{
    const network=await fetch(request);
    if(await completePage(network)){try{await cache.put(shell,network.clone());}catch(e){}return network;}
   }catch(e){}
   const offline=await cache.match(shell);
   return offline||new Response('Георгранд: подключитесь к интернету для первой загрузки.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
  })());
  return;
 }
 if(!url.pathname.startsWith(new URL('assets/',root).pathname)&&url.pathname!==new URL('manifest.webmanifest',root).pathname)return;
 event.respondWith((async()=>{
  const cache=await caches.open(VERSION),hit=await cache.match(request);if(hit)return hit;
  const response=await fetch(request);
  if(response.ok&&(!/\/launch-[^/]+\.js$/.test(url.pathname)||(await response.clone().text()).trimEnd().endsWith('// GG_MODULE_END'))){try{await cache.put(request,response.clone());}catch(e){}}
  return response;
 })());
});
