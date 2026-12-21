const {chromium,devices}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
 for(const size of [{width:320,height:568},{width:390,height:844},{width:844,height:390}]){
 const page=await browser.newPage({...devices['iPhone 13'],viewport:size,screen:size,reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.goto('http://127.0.0.1:8080/');
 assert.ok(await page.evaluate(()=>[...document.querySelectorAll('.mode-art')].every(x=>x.complete&&x.naturalWidth>0)),'mobile menu images');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'menu overflows');
 await page.locator('#modeSolo').tap();await page.locator('#setupNext').tap();await page.locator('#setupNext').tap();await page.locator('#startGame').tap();
 await page.locator('#mobileDock').waitFor();
 assert.equal(await page.locator('#mobileDock > button').count(),6);
 for(const id of ['locate','capitalOpen','profileOpen','armyOpen','mobileTasks','endDay']){
  const b=await page.locator('#'+id).boundingBox();
  assert.ok(b&&b.x>=0&&b.x+b.width<=size.width+1&&b.y>=0&&b.y+b.height<=size.height+1&&b.height>=44,id+JSON.stringify(b));
 }
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflows');
 await page.locator('#profileOpen').tap();assert.ok(await page.locator('#profile').isVisible());await page.locator('#profileClose').tap();
 await page.locator('#armyOpen').tap();assert.ok(await page.locator('#armyDialog').isVisible());await page.locator('#armyClose').tap();
 await page.locator('#capitalOpen').tap();assert.ok(await page.locator('#cityModal').isVisible());
 await page.evaluate(()=>{state.gold=1000;syncPlayerKingdom();});
 await page.locator('[data-site="inn"]').tap();
 assert.ok(await page.locator('.tavern-card img').first().evaluate(img=>img.complete&&img.naturalWidth>0));
 await page.locator('#hireHeroBtn').tap();
 assert.equal(await page.evaluate(()=>state.roster.length),2);
 await page.locator('#closeCity').tap();
 await page.locator('#mobileRoster button').nth(1).tap();assert.equal(await page.evaluate(()=>state.activeIndex),1);
 await page.locator('#mobileRoster button').first().tap();assert.equal(await page.evaluate(()=>state.activeIndex),0);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'party overflows');
 await page.locator('#mobileTasks').tap();await page.locator('#locate').tap();
 assert.equal(await page.locator('#mapPanel #actionBox').count(),1);
 const map=await page.locator('#mapCanvas').boundingBox();
 const cdp=await page.context().newCDPSession(page);
 const dock=await page.locator('#mobileDock').boundingBox();
 const top=Math.max(0,map.y),bottom=Math.min(map.y+map.height,dock.y);
 const x=Math.round(map.x+map.width/2),y=Math.round((top+bottom)/2);
 assert.ok(bottom-top>=70,'visible map height '+(bottom-top));
 assert.ok(await page.evaluate(({x,y})=>!!document.elementFromPoint(x,y)?.closest('#mapCanvas'),{x,y}),'map unobstructed');
 if(bottom-top>=70){
  const touch=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map((p,i)=>({x:p[0],y:p[1],id:i}))});
  const z=await page.evaluate(()=>mapZoom);
  await touch('touchStart',[[x-22,y],[x+22,y]]);
  await touch('touchMove',[[x-45,y],[x+45,y]]);
  await touch('touchEnd',[]);
  assert.ok(await page.evaluate(()=>mapZoom)>z,'pinch did not zoom');
 }
 await page.evaluate(()=>{for(const k of state.kingdoms)k.ai=false});
 const day=await page.evaluate(()=>state.day);await page.locator('#endDay').tap();assert.equal(await page.evaluate(()=>state.day),day+1);
 if(size.width===390){
  await page.locator('#locate').tap();await page.screenshot({path:'/tmp/georgrand-mobile.png'});
  await page.evaluate(()=>{const k=state.kingdoms.find(k=>!isPlayerOwner(k.id));startBattle(k.capitalId)});
  assert.ok(await page.locator('#battleModal').isVisible());
  const attack=await page.locator('#attackBtn').boundingBox();assert.ok(attack&&attack.y+attack.height<=size.height+1&&attack.height>=44);
  await page.screenshot({path:'/tmp/georgrand-battle-mobile.png'});
 }
 assert.deepEqual(errors,[]);console.log('PASS phone',size);await page.close();
 }
 const desktop=await browser.newPage({viewport:{width:1280,height:800}});
 await desktop.goto('http://127.0.0.1:8080/');await desktop.locator('#modeSolo').click();await desktop.locator('#setupNext').click();await desktop.locator('#setupNext').click();await desktop.locator('#startGame').click();await desktop.locator('#gameScreen.active').waitFor();
 assert.ok(await desktop.locator('#gameTools #endDay').isVisible());assert.ok(await desktop.locator('#side #profileOpen').isVisible());assert.equal(await desktop.locator('#mobileDock').isVisible(),false);
 await desktop.setViewportSize({width:390,height:844});assert.ok(await desktop.locator('#mobileDock #endDay').isVisible());
 await desktop.setViewportSize({width:1280,height:800});assert.ok(await desktop.locator('#gameTools #endDay').isVisible());assert.equal(await desktop.locator('#side #actionBox').count(),1);
 console.log('PASS desktop and responsive restoration');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
