const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:850},reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.goto(process.env.GAME_URL||'http://127.0.0.1:8080/');
  await page.locator('#modeStory').click();
  await page.getByRole('button',{name:/Игнары Багряный Оплот/}).click();
  assert.equal(await page.getByRole('button',{name:/Игнары Багряный Оплот/}).getAttribute('aria-pressed'),'true');
  await page.locator('#setupNext').click();
  await page.getByRole('button',{name:/Аделин Вейр/}).click();
  await page.locator('#setupNext').click();
  assert.match(await page.locator('#setupSummary').innerText(),/Игнары.*Аделин.*12 бойцов/);
  assert.equal(await page.locator('#storyChapters li').count(),4);
  await page.locator('#startGame').click();await page.locator('#gameScreen.active').waitFor();
  assert.equal(await page.locator('#storyTitle').innerText(),'Последний оплот');
  assert.match(await page.locator('#storyStatus').innerText(),/0\/3/);
  await page.locator('#storyLocate').click();
  assert.match(await page.locator('#cityTitle').innerText(),/Игнары/);
  await page.getByRole('button',{name:/Построить · 60 зол/}).click();
  await page.getByRole('button',{name:'К карте ×'}).click();
  assert.match(await page.locator('#storyStatus').innerText(),/1\/3/);
  await page.locator('#endDay').click();
  await page.reload();
  await page.locator('#resumeStory').click();
  assert.match(await page.locator('#storyStatus').innerText(),/1\/3/);
  assert.equal(await page.locator('#day').innerText(),'2');
  await page.locator('#menu summary').click();await page.locator('#returnMenu').click();
  await page.locator('#modeSolo').click();await page.locator('#setupNext').click();await page.locator('#setupNext').click();await page.locator('#startGame').click();await page.locator('#gameScreen.active').waitFor();
  assert.equal(await page.locator('#storyPanel').isVisible(),false);
  assert.deepEqual(errors,[]);
  console.log('PASS browser: campaign menu, explicit race/hero choice, city market construction, autosave/resume, normal mode, no JS errors');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
