/* Georgrand 5.4.1 — small offline shell; API and player data are never cached. */
const VERSION='georgrand-pwa-5.4.1-map-objects';
const CACHE_PREFIX='georgrand-pwa-';
const root=new URL('./',self.registration.scope);
const shell=new URL('index.html',root).href;
const maxEntry=45000;
const RELEASE='5.4.1';
const essential=["assets/style.css?v=75704599e21a","assets/launch-5.4.0-1.js?v=cfa4e6e10e4a","assets/launch-5.4.0-2.js?v=f37ac6f116cb","assets/launch-5.4.0-3.js?v=379c3b182f59","assets/launch-5.4.0-4.js?v=ec154f25f815","assets/launch-5.4.0-5.js?v=4c793454d33d","assets/launch-5.4.0-6.js?v=ff714f05f806","assets/launch-5.4.0-7.js?v=475f69fc1e79","assets/launch-5.4.0-8.js?v=51234cfa9722","assets/launch-5.4.0-9.js?v=e1e9735f01e7","assets/launch-5.4.0-10.js?v=6d24458aec00","assets/launch-5.4.0-11.js?v=89e38dba1182","assets/launch-5.4.0-final.js?v=933d2afa73c9"];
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
async function matchingPage(response){
 if(!await completePage(response))return false;
 const html=await response.clone().text();
 return html.includes('<meta name="gg-release" content="'+RELEASE+'">')&&essential.every(path=>html.includes('"'+path+'"'));
}
async function validAsset(response,url){
 if(!response?.ok)return false;
 return !/\/launch-[^/]+\.js$/.test(url.pathname)||(await response.clone().text()).trimEnd().endsWith('// GG_MODULE_END');
}
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(VERSION);
  const response=await fetch(shell,{cache:'reload'});
  if(!await matchingPage(response))throw Error('Incomplete or mismatched game shell');
  await Promise.all(essential.map(async path=>{const url=new URL(path,root),r=await fetch(url,{cache:'reload'});if(!await validAsset(r,url))throw Error('Incomplete startup resource '+path);await cache.put(url.href,r);}));
  await Promise.all(staticFiles.map(async path=>{
   try{const response=await fetch(new URL(path,root),{cache:'reload'});if(response.ok)await cache.put(new URL(path,root).href,response);}catch(e){}
  }));
  await cache.put(shell,response);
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
    const network=await fetch(request,{cache:'no-cache'});
    if(await completePage(network)){if(await matchingPage(network))try{await cache.put(shell,network.clone());}catch(e){}return network;}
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
  if(await validAsset(response,url)){try{await cache.put(request,response.clone());}catch(e){}}
  else if(/\/launch-[^/]+\.js$/.test(url.pathname))return new Response('Incomplete game module',{status:503});
  return response;
 })());
});
