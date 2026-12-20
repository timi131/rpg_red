const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
 const page=await browser.newPage({reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 page.on('dialog',d=>d.accept());
 await page.goto('http://127.0.0.1:8080/');await page.locator('#startGame').click();
 assert.equal(await page.evaluate(()=>state.day),1);
 const ai=await page.evaluate(()=>{let k=state.kingdoms.find(k=>k.ai);let before=enemyCell(k);for(let n=0;n<3&&!battle;n++)endDay();return [before,k.cell]});
 console.log('AI cell',ai);assert.notEqual(ai[0],ai[1]);
 await page.evaluate(()=>{if(battle){battle=null;$('battleModal').classList.remove('open')}const k=state.kingdoms.find(k=>k.ai);townData(getNode(k.capitalId)).level.wall=1;startBattle(k.capitalId);});
 assert.equal(await page.evaluate(()=>battle.siege.walls.length),5);
 await page.evaluate(()=>fireCatapult());assert.equal(await page.evaluate(()=>battle.siege.walls.includes(24)),false);
 await page.reload();await page.locator('#startGame').click();
 await page.evaluate(()=>{toggleEditor();$('worldSize').value='huge';$('worldType').value='continent';generateWorld();});
 assert.equal(await page.evaluate(()=>GRID_COLS*GRID_ROWS),20736);
 console.log('huge map',await page.evaluate(()=>[$('atlas').width,NODES.length]));
 await page.reload();await page.locator('#startGame').click();
 assert.equal(await page.evaluate(()=>setupSeats()),true);await page.evaluate(()=>nextSeat());assert.equal(await page.evaluate(()=>state.seat),1);await page.evaluate(()=>nextSeat());assert.equal(await page.evaluate(()=>state.day),2);
 await page.evaluate(()=>createRoom());assert.equal(await page.evaluate(()=>!!online),true);
 const invite=await page.locator('#roomInvite').inputValue();const other=await browser.newPage();other.on('pageerror',e=>errors.push(e.message));await other.goto(invite);await other.waitForFunction(()=>online?.seat===1);
 await page.evaluate(()=>multiplayerEnd());await other.evaluate(()=>syncRoom());assert.equal(await other.evaluate(()=>state.seat),1);
 await other.evaluate(()=>multiplayerEnd());await page.evaluate(()=>syncRoom());assert.equal(await page.evaluate(()=>state.seat),0);
 assert.deepEqual(errors,[]);console.log('PASS AI, siege, 144x144, hotseat, online room and two turns');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
