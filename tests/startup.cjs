const {chromium,devices}=require('playwright');
const assert=require('node:assert/strict');
const root='http://127.0.0.1:8080';
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
  // Reproduce a network where every separate asset request fails. No button
  // should depend on external CSS, JS or images.
  const context=await browser.newContext({...devices['iPhone 13'],viewport:{width:390,height:700},reducedMotion:'reduce'});
  await context.route('**/assets/**',route=>/\.(?:png|webp|jpe?g)(?:\?|$)|illustrations-/.test(route.request().url())?route.abort():route.continue());
  await context.addInitScript(()=>{
   delete Array.prototype.at;delete Object.hasOwn;delete String.prototype.replaceAll;
   const scroll=window.scrollTo.bind(window);
   window.scrollTo=(...args)=>{if(args[0]?.behavior==='instant')throw new TypeError('unsupported scroll behavior');scroll(...args)};
   const dialog=window.HTMLDialogElement?.prototype;if(dialog){delete dialog.showModal;delete dialog.close;}
  });
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.goto(root+'/play-4.7.1.html');
  assert.ok(await page.evaluate(()=>window.georgrandLoadedParts.length===window.georgrandExpectedParts),'all startup modules loaded');
  assert.equal(await page.title(),'Георгранд — По ту сторону короны · 4.7.1');
  assert.ok(await page.locator('#quickStart').isEnabled());
  assert.ok(await page.locator('#quickStart').isEnabled(),'decorative images cannot prevent startup');
  const quick=await page.locator('#quickStart').boundingBox();assert.ok(quick.y>=0&&quick.y+quick.height<700);
  await page.locator('#quickStart').tap();
  await page.locator('#gameScreen.active').waitFor();
  assert.ok(await page.locator('#tutorialPanel').isVisible());assert.equal(await page.evaluate(()=>state.day),1);
  await page.locator('#capitalOpen').tap();assert.ok(await page.locator('#cityModal').isVisible());await page.locator('#closeCity').tap();
  await page.locator('#profileOpen').tap();assert.ok(await page.locator('#profile').isVisible());await page.locator('#profileClose').tap();
  await page.locator('#endDay').tap();assert.equal(await page.evaluate(()=>state.day),2);
  await page.evaluate(()=>saveGame());
  await page.goto(root+'/');
  await page.locator('#resume').tap();await page.locator('#gameScreen.active').waitFor();assert.equal(await page.evaluate(()=>state.day),2);
  assert.deepEqual(errors,[]);
  console.log('PASS offline assets, one-tap tutorial, legacy WebKit APIs, city, profile, end day, same-origin save across URLs');
  await page.goto(root+'/play-4.7.1.html');
  await page.locator('#modeSolo').tap();
  for(let stage=0;stage<3;stage++){
   const id=stage<2?'#setupNext':'#startGame';
   await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));
   let b=await page.locator(id).boundingBox();assert.ok(b&&b.y>=0&&b.y+b.height<=700,'fixed footer visible stage '+stage);
   await page.evaluate(()=>scrollTo(0,0));b=await page.locator(id).boundingBox();
   assert.ok(b&&b.y>=0&&b.y+b.height<=700,'fixed footer visible at top stage '+stage);
   await page.locator(id).tap();
  }
  await page.locator('#gameScreen.active').waitFor();assert.equal(await page.evaluate(()=>state.day),1);
  await page.locator('#kingdomTab').tap();assert.ok(await page.locator('#kingdomDialog').isVisible());assert.ok(await page.locator('.dip-card').count());await page.locator('#territoryToggle').tap();assert.equal(await page.evaluate(()=>state.showTerritory),false);await page.locator('#closeKingdoms').tap();assert.deepEqual(errors,[]);await context.close();
  console.log('PASS three-step setup with fixed footer on narrow Safari-like viewport and blocked assets');
  const frozen=await browser.newPage({...devices['iPhone 13'],viewport:{width:390,height:700}});
  await frozen.route('**/assets/**',route=>/\.(?:png|webp|jpe?g)(?:\?|$)|illustrations-/.test(route.request().url())?route.abort():route.continue());
  await frozen.addInitScript(()=>{window.requestAnimationFrame=()=>0;window.Path2D=undefined;});
  await frozen.goto(root+'/play-4.4.1.html?lite=1');
  assert.equal(await frozen.title(),'Георгранд — По ту сторону короны · 4.7.1');
  await frozen.evaluate(()=>{renderScenarioPreview=()=>{throw new Error('preview blocked')};document.getElementById('quickStart').click()});
  assert.ok(await frozen.locator('#gameScreen.active').count());
  assert.equal(await frozen.evaluate(()=>state.day),1);
  assert.ok(await frozen.evaluate(()=>document.getElementById('atlas').width<=1100));
  assert.equal(await frozen.locator('#launchOverlay').isVisible(),false);
  await frozen.close();
  console.log('PASS old URL, frozen animation frames, missing Path2D, blocked preview and optional graphics');
  const low=await browser.newPage({...devices['iPhone 13'],viewport:{width:390,height:700},reducedMotion:'reduce'});
  await low.route('**/assets/**',route=>/\.(?:png|webp|jpe?g)(?:\?|$)|illustrations-/.test(route.request().url())?route.abort():route.continue());
  await low.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(...args){if(['atlas','fog','miniMap','scenarioPreview'].includes(this.id))return null;return original.apply(this,args);};});
  const lowErrors=[];low.on('pageerror',e=>lowErrors.push(e.message));
  await low.goto(root+'/play-4.7.1.html');
  await low.locator('#quickStart').tap();await low.locator('#gameScreen.active').waitFor();
  assert.ok(await low.locator('#mapWorld.simple-terrain').count());
  await low.locator('#capitalOpen').tap();assert.ok(await low.locator('#cityModal').isVisible());
  assert.deepEqual(lowErrors,[]);
  console.log('PASS no canvas context: simplified map, playable city and no uncaught errors');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
