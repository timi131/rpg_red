const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const handlers={},stored=new Map(),scope='https://example.test/rpg_red/',shell=scope+'index.html';
const cache={put:async(k,v)=>stored.set(typeof k==='string'?k:k.url,v.clone()),match:async(k)=>stored.get(typeof k==='string'?k:k.url)?.clone()};
let network=async url=>{
 const path=new URL(typeof url==='string'?url:url.href||url.url).pathname.slice('/rpg_red/'.length);
 try{return new Response(fs.readFileSync(path||'index.html'),{headers:{'Content-Type':path.endsWith('.html')?'text/html':'application/javascript'}})}
 catch{return new Response('',{status:404})}
};
const ctx=vm.createContext({URL,Response,self:{registration:{scope},addEventListener:(name,fn)=>handlers[name]=fn,skipWaiting:async()=>{},clients:{claim:async()=>{}}},caches:{open:async()=>cache},fetch:(...args)=>network(...args)});
vm.runInContext(fs.readFileSync('service-worker.js','utf8'),ctx);
const html=fs.readFileSync('index.html','utf8'),page=s=>new Response(s,{headers:{'Content-Type':'text/html'}});
async function install(){let task;handlers.install({waitUntil:p=>task=p});await task}
async function request(url,mode='cors'){let task;handlers.fetch({request:{url,method:'GET',mode},respondWith:p=>task=p});return await task}
(async()=>{
 assert.equal(await vm.runInContext('matchingPage',ctx)(page(html)),true);
 assert.equal(vm.runInContext('isEntry',ctx)(new URL(scope+'launch-5.4.0.html')),false);
 assert.equal(await vm.runInContext('matchingPage',ctx)(page(html.replace(/(name="gg-release" content=")[^"]+/, (_match,prefix)=>prefix+'4.8'))),false);
 const original=network;
 network=async url=>String(url).includes('launch-5.4.0-1.js')?new Response('truncated'):original(url);
 await assert.rejects(install());assert.equal(stored.has(shell),false);
 network=original;await install();assert.ok(stored.has(shell));
 const next=html.replace(/(name="gg-release" content=")[^"]+/, (_match,prefix)=>prefix+'4.8');network=async()=>page(next);
 assert.equal(await (await request(scope,'navigate')).text(),next);
 assert.equal(await stored.get(shell).clone().text(),html);
 network=async()=>{throw Error('offline')};assert.equal(await (await request(scope,'navigate')).text(),html);
 network=async()=>new Response('truncated');assert.equal((await request(scope+'assets/launch-4.8-1.js')).status,503);
 console.log('PASS PWA: complete offline shell, failed installation, version isolation, offline fallback and truncated modules');
})().catch(e=>{console.error(e);process.exitCode=1});
