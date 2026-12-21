const {chromium,devices}=require('playwright');
const assert=require('node:assert/strict');
const root=process.env.GAME_URL||'http://127.0.0.1:8080/';
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
  const context=await browser.newContext({...devices['iPhone 13']});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(root);
  await page.locator('#quickStart').waitFor();await page.waitForFunction(()=>!document.getElementById('quickStart').disabled);
  assert.ok(await page.locator('#quickStart').isEnabled());
  const manifest=await (await context.request.get(new URL('manifest.webmanifest',root).href)).json();
  assert.equal(manifest.display,'standalone');assert.equal(manifest.scope,'./');assert.equal(manifest.start_url,'./?app=1');
  for(const icon of [...manifest.icons,{src:'assets/app-icon-180.png',sizes:'180x180'}]){
   const response=await context.request.get(new URL(icon.src,root).href);assert.ok(response.ok());
   const body=await response.body();assert.equal(body.readUInt32BE(16),Number(icon.sizes.split('x')[0]));assert.equal(body.readUInt32BE(20),Number(icon.sizes.split('x')[1]));
  }
  assert.equal(await page.locator('link[rel=apple-touch-icon]').getAttribute('href'),'assets/app-icon-180.png');
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await page.locator('#quickStart').tap();await page.locator('#gameScreen.active').waitFor();
  await page.evaluate(()=>saveGame());
  await context.setOffline(true);
  await page.goto(new URL('?app=1',root).href);await page.locator('#resume').tap();await page.locator('#gameScreen.active').waitFor();
  assert.equal(await page.evaluate(()=>state.day),1);assert.deepEqual(errors,[]);
  console.log('PASS manifest, Apple icon, launch, service worker, offline resume');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
