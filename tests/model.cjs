const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const nodes={},mem={};
function mock(){return {style:{setProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false}},clientWidth:640,clientHeight:412,dataset:{},getContext(){return new Proxy({createRadialGradient(){return {addColorStop(){}}}},{get:(o,k)=>o[k]||(()=>{})})},options:[],children:[],append(x){this.children.push(x)},prepend(){},setAttribute(){},listeners:{},addEventListener(type,fn){(this.listeners[type]??=[]).push(fn)},setPointerCapture(){},replaceChildren(){this.children=[]},getBoundingClientRect(){return {left:0,top:0}},querySelector(){return mock()},showModal(){},close(){}}}
const document={getElementById:id=>nodes[id]??=mock(),createElement:mock,createElementNS:mock,querySelector:mock,body:mock(),addEventListener(){}};
const paths=[...fs.readdirSync('assets').filter(x=>x.startsWith('illustrations-')).map(x=>'assets/'+x),'assets/hero-portraits.js','assets/core.js','assets/mobile.js'];
const ctx=vm.createContext({Blob,TextDecoder,DecompressionStream,document,window:Object.assign(mock(),{matchMedia:()=>({matches:true})}),localStorage:{getItem:k=>mem[k],setItem:(k,v)=>mem[k]=v},Path2D:class{moveTo(){}lineTo(){}quadraticCurveTo(){}closePath(){}rect(){}},performance:{now:()=>0},requestAnimationFrame:f=>f(999),setTimeout:f=>f(),clearTimeout:()=>{},confirm:()=>true,console,assert});
vm.runInContext(paths.map(p=>fs.readFileSync(p,'utf8')).join('\n'),ctx);
vm.runInContext(`
newGame();assert.equal(state.day,1);
const k=state.kingdoms.find(k=>k.ai);const before=enemyCell(k);for(let n=0;n<3&&!battle;n++)endDay();console.log('AI:',before,k.cell);assert.notEqual(before,k.cell);
battle=null;townData(getNode(k.capitalId)).level.wall=1;startBattle(k.capitalId);assert.equal(battle.siege.walls.length,5);fireCatapult();assert.equal(battle.siege.walls.includes(24),false);battle=null;
newGame();assert.equal(setupSeats(),true);nextSeat();assert.equal(state.seat,1);nextSeat();assert.equal(state.day,2);
newGame();$('worldSize').value='huge';$('worldType').value='continent';generateWorld();assert.equal(GRID_COLS*GRID_ROWS,20736);assert.equal(mapTerrain[square(getNode('portal_b'))],'cave');console.log('map:',NODES.length);
newGame();
const city=getNode(state.playerCapitalId),cityCell=square(city);
const field=mapTerrain.findIndex((t,i)=>state.explored[i]&&!landmark(i)&&i!==cityCell&&findPath(cityCell,i)?.at(-1)?.total<=state.moves);
assert.ok(field>=0);state.playerPos='@'+field;render();
for(const k of state.kingdoms)k.ai=false;
for(let i=0;i<3;i++)endDay();
assert.equal(state.day,4);assert.equal(atTown(),null);
openCity(city.id);assert.equal(managedTown().id,city.id);assert.equal(heroInTown(city),false);
const oldTroops=state.troops,oldGarrison=state.nodes[city.id].garrison;
townTransaction([species(0).fee],()=>townRecruits(city,0,1),'remote hire');
assert.equal(state.troops,oldTroops);assert.equal(state.nodes[city.id].garrison,oldGarrison+1);
treeView();$('cityDay').onclick();assert.equal(state.day,5);assert.equal(managedTown().id,city.id);
routeToManagedCity();assert.equal(managedTown(),null);assert.equal(plan.goal,cityCell);
const previousPos=state.playerPos;endDay();assert.equal(state.playerPos,previousPos);assert.equal(marching,false);
openCity(city.id);assert.equal(managedTown().id,city.id);closeCity();
console.log('PASS remote city ownership, remote hire, city day, no auto travel');
newGame();
const xCity=getNode(state.playerCapitalId),xHero=state.roster[state.activeIndex],xData=state.nodes[xCity.id];
xHero.ranks=[0,0,1,1,1,42,42,2];xHero.troops=state.troops=8;syncPlayerKingdom();
townData(xCity);assert.equal(xData.garrison,0);
assert.equal(exchangeSplit('city',xCity.id,'left',1,1),true);
assert.equal(formations(xHero).filter(s=>s.code===1).length,2);
assert.equal(exchangeTransfer('city',xCity.id,'left',1,1,1),true);
assert.equal(xData.reserve[0],1);assert.equal(xHero.split[1],0);
assert.equal(exchangeTransfer('city',xCity.id,'left',42,0,2),true);
assert.equal(xData.garrison,3);assert.equal(state.troops,5);
assert.equal(exchangeTransfer('city',xCity.id,'right',42,0,1),true);
assert.equal(xData.garrison,2);assert.equal(state.troops,6);assert.ok(xHero.ranks.includes(42));
assert.equal(exchangeTransfer('city',xCity.id,'left',42,0,99),false);
assert.equal(exchangeSplit('city',xCity.id,'left',1,1),true);
assert.equal(exchangeSplit('city',xCity.id,'left',1,0),true);
assert.equal(formations(xHero).filter(s=>s.code===1).length,1);
xHero.ranks=[42];xHero.troops=state.troops=1;
assert.equal(exchangeTransfer('city',xCity.id,'left',42,0,1),false);
assert.equal(state.troops,1);
state.playerPos='@'+field;assert.equal(exchangeTransfer('city',xCity.id,'right',42,0,1),false);
assert.equal(exchangeSplit('city',xCity.id,'right',42,0),false);
state.playerPos=xCity.id;const otherHero=HEROES.find(h=>h.id!==state.hero);
state.roster.push({id:otherHero.id,pos:xCity.id,troops:3,hp:100,ranks:[1,42,2],artifacts:[]});
assert.equal(exchangeTransfer('hero',otherHero.id,'right',42,0,1),true);
assert.equal(state.troops,2);assert.equal(state.roster[1].troops,2);
assert.equal(exchangeTransfer('hero',otherHero.id,'left',42,0,1),true);
assert.equal(state.troops,1);assert.equal(state.roster[1].troops,3);
state.roster[1].pos='@'+field;assert.equal(exchangeTransfer('hero',otherHero.id,'right',42,0,1),false);
saveGame();loadGame();assert.equal(state.nodes[xCity.id].reserve.includes(42),true);
console.log('PASS exact unit exchange, veteran, split/merge, last soldier, remote protection, co-located hero exchange, save/load');
raceButtons[3].onclick();assert.equal(racePick(),3);assert.ok($('lineage').innerHTML.includes('Цитадели под хребтом'));
$('heroCards').children[2].onclick();assert.equal(selectedHero.id,'adelin');
newGame();assert.equal(state.hero,'adelin');assert.equal(homeRace(),3);
console.log('PASS illustrated start selection keeps selected hero and culture');
for(let race=0;race<6;race++){
 raceButtons[race].onclick();newGame();openCity(state.playerCapitalId);
 const stage=$('townView'),grid=stage.children[3],town=managedTown();
 assert.equal(grid.children.length,9);assert.equal(townData(town).race,race);
 assert.ok(grid.children.every(b=>b.innerHTML.includes(townArtPath(race))));
 const market=grid.children.find(b=>b.dataset.site==='market');
 assert.ok(market.className.includes('unbuilt'));assert.equal(market.dataset.buildState,'ready');market.onclick();assert.equal(stage.children[3],grid,'selecting does not reconstruct the scene');
 const buy=$('siteActions').children.find(b=>b.textContent?.startsWith('Построить'));
 assert.ok(buy&&!buy.disabled);buy.onclick();
 assert.equal(townData(town).level.market,1);
 assert.ok(stage.children[3].children.find(b=>b.dataset.site==='market').className.split(' ').includes('built'));
 assert.equal(stage.children[3].children.find(b=>b.dataset.site==='market').dataset.level,'1');
 assert.ok(stage.children[3].children.find(b=>b.dataset.site==='market').className.includes('new-building'));
 assert.equal(state.gold,90);closeCity();
}
console.log('PASS six illustrated cities and real construction transactions');
for(const id of ['forest','frost','islands','marsh','depths']){
 $('scenarioChoice').value=id;newGame();
 const cfg=scenarios[id];assert.equal(currentMapName,cfg.name);assert.equal(GRID_COLS,cfg.cols);assert.equal(GRID_ROWS,cfg.rows);
 assert.equal(state.kingdoms.length,cfg.kingdoms);assert.equal(new Set(NODES.map(square)).size,NODES.length);
 assert.ok(NODES.every(n=>traversable(square(n))&&findPath(here(),square(n),false)!==null),'each landmark connected '+id);
 assert.ok(mapTerrain.includes('water')&&mapTerrain.includes('road'));
 assert.ok(NODES.every(n=>mapArtSpec(n)!==null),'all scenario objects have map art');
 const first=mapTerrain.join(',');newGame();assert.equal(mapTerrain.join(','),first,'deterministic scenario');
 saveGame();loadGame();assert.equal(currentMapName,cfg.name);assert.equal(GRID_COLS,cfg.cols);
}
console.log('PASS five deterministic playable scenarios, connected landmarks and save/load');
const headings=[[1,0,'e'],[1,1,'se'],[0,1,'s'],[-1,1,'sw'],[-1,0,'w'],[-1,-1,'nw'],[0,-1,'n'],[1,-1,'ne']];
for(const [dx,dy,dir] of headings){assert.equal(riderDirection(dx,dy),dir);for(let race=0;race<6;race++){const spec=riderSpec(race,dir);assert.equal(spec.slot,race);assert.ok(['east','south','north'].includes(spec.pose));assert.equal(spec.flip,dx<0)}}
assert.equal(riderDirection(0,0,'nw'),'nw');assert.equal(neutralSlot({type:'wood'}),7);assert.equal(neutralSlot({type:'crystal'}),8);assert.equal(neutralSlot({type:'gold'}),6);
state.roster[state.activeIndex].facing='nw';saveGame();loadGame();assert.equal(state.roster[state.activeIndex].facing,'nw');
console.log('PASS 8 directional headings, six faction riders, three guard types, facing persistence');
assert.equal(new Set(HERALDRY.map(f=>f.symbol)).size,6);
assert.equal(new Set(HERALDRY.map(f=>f.field)).size,6);
for(const k of state.kingdoms){
 assert.equal(kingdomFlagSpec(k.id),HERALDRY[riderRace(k)]);
 assert.equal(kingdomColor(k.id),kingdomFlagSpec(k.id).accent);
}
const foreign=state.kingdoms.find(k=>k.id!==state.playerKingdomId),foreignCity=getNode(foreign.capitalId),local=playerKingdom();
const foreignRace=nation(foreignCity),originalOwner=state.nodes[foreignCity.id].owner;
state.nodes[foreignCity.id].owner=local.id;
assert.equal(kingdomFlagSpec(state.nodes[foreignCity.id].owner),kingdomFlagSpec(local));
assert.equal(nation(foreignCity),foreignRace);
state.nodes[foreignCity.id].owner=originalOwner;
assert.equal(kingdomFlagSpec(null),NEUTRAL_HERALDRY);
console.log('PASS stable heraldry, conquered city uses owner flag, unchanged culture');
const edge=landscapeEdge(2,2,true),left=terrainPolygon(1,2),right=terrainPolygon(2,2);
assert.ok(edge.every(p=>left.some(q=>String(p)===String(q))&&right.some(q=>String(p)===String(q))));
assert.deepEqual(landscapeEdge(0,2,true).map(p=>p[0]),[0,0,0,0,0]);
const artTerrain=mapTerrain.join(','),artNodes=JSON.stringify(NODES);$('atlas').dataset.key='';paintMapAtlas();assert.equal(mapTerrain.join(','),artTerrain);assert.equal(JSON.stringify(NODES),artNodes);
console.log('PASS deterministic shared terrain edges, renderer leaves gameplay map intact');
mainMenu();assert.equal($('startMenu').hidden,false);assert.equal($('startSetup').hidden,true);
openSetup('tutorial');assert.equal($('setupPeople').hidden,false);assert.equal($('setupHero').hidden,true);
$('setupNext').onclick();assert.equal($('setupHero').hidden,false);$('setupNext').onclick();assert.equal($('setupMap').hidden,false);
assert.equal($('scenarioChoice').disabled,true);assert.equal($('scenarioChoice').value,'forest');assert.equal($('scenarioPreviewTitle').textContent,'Изумрудный рубеж');
startSelectedMode();assert.equal(tutorialActive(),true);assert.equal(currentLesson().key,'city');assert.equal(state.gold,420);
const t=state.tutorial,cap=getNode(state.playerCapitalId),mine=getNode(t.mine),chest=getNode(t.chest);
assert.ok(state.explored[square(chest)]&&state.explored[square(mine)]);
assert.ok(findPath(here(),square(chest),true)?.at(-1).total<=state.moves);
openCity(cap.id);assert.equal(currentLesson().key,'hire');chooseSite('barracks');
const price=PEOPLES[nation(cap)].fee[0];townTransaction([price*3],()=>townRecruits(cap,nation(cap)*3,3),'Test recruits');
assert.equal(currentLesson().key,'build');chooseSite('market');
const build=$('siteActions').children.find(b=>b.textContent?.startsWith('Построить'));assert.ok(build&&!build.disabled);build.onclick();assert.equal(currentLesson().key,'transfer');
assert.equal(exchangeTransfer('city',cap.id,'right',nation(cap)*3,0,1),true);render();assert.equal(currentLesson().key,'travel');closeCity();
saveGame();loadGame();assert.equal(currentLesson().key,'travel');
const t2=state.tutorial;state.playerPos=t2.chest;render();assert.equal(currentLesson().key,'chest');collectChest(t2.chest);assert.equal(currentLesson().key,'mine');
state.playerPos=t2.mine;render();startBattle(t2.mine);finishBattle(true);assert.equal(currentLesson().key,'day');
const enemyPositions=state.kingdoms.filter(k=>k.ai).map(enemyCell);endDay();assert.equal(state.tutorial.complete,true);assert.equal(tutorialActive(),false);
assert.deepEqual(state.kingdoms.filter(k=>k.ai).map(enemyCell),enemyPositions);
saveGame();loadGame();assert.equal(state.tutorial.complete,true);
openSetup('solo');assert.equal($('scenarioChoice').disabled,false);newGame();assert.equal(tutorialActive(),false);
console.log('PASS menu wizard, eight tutorial milestones based on real mechanics, safe AI, saved progress, normal game');
// Expanded talents: existing progress, dependency gates, culture, real modifiers.
raceButtons[0].onclick();$('heroCards').children[2].onclick();openSetup('solo');newGame();
const tr=state.roster[0],tp=adventurer(tr);assert.equal(tp.points,1);assert.equal(modifiers(tr).income,10);
const startIncome=realmTalentIncome(playerKingdom());assert.equal(learn(22),true);assert.equal(tp.points,0);assert.equal(realmTalentIncome(playerKingdom()),startIncome+25);
const beforeIncome=kingdomIncome(playerKingdom());assert.equal(beforeIncome.gold,85);
assert.equal(learn(0),false);gainXP(100);assert.equal(tp.level,2);assert.equal(skillAllowed(23,tp,tr),false);assert.equal(skillAllowed(18,tp,tr),false);
assert.equal(learn(2),true);gainXP(150);assert.equal(tp.level,3);assert.equal(learnSchool('Огонь'),true);assert.equal(spellCost(tr,0),5);assert.equal(spellMasteryAllowed('Вода',tr),false);
assert.equal(learnSchool('Огонь'),false);
const fireTarget=NODES.find(n=>n.type==='gold');startBattle(fireTarget.id);
const foe=battle.units.find(u=>u.enemy),hpBefore=foe.hp,manaBefore=mana(tr);
enchant(0,foe);assert.equal(mana(tr),manaBefore-5);assert.equal(foe.hp,Math.max(0,hpBefore-18-modifiers(tr).magic-4));battle=null;
gainXP(200);assert.equal(learn(23),true);assert.equal(modifiers(tr).power,tp.level-1+5);
const oldProgress={level:3,xp:20,points:2,skills:[2,0,1],bag:[0],gear:{'Рука':0}};tr.progress=oldProgress;
assert.equal(adventurer(tr).points,3);assert.equal(adventurer(tr).points,3);assert.equal(modifiers(tr).power,2+4+2);
assert.equal(learn(4),true);assert.equal(skillAllowed(10,oldProgress,tr),false);
const oldSight=state.explored.filter(Boolean).length;assert.equal(learn(9),true);assert.ok(state.explored.filter(Boolean).length>oldSight);
saveGame();loadGame();assert.equal(adventurer().skills[4],1);assert.equal(adventurer().skills[9],1);
const rt=state.roster[0];assert.equal(rt.originRace,0);assert.equal(adventurer().talentVersion,2);
console.log('PASS talent migration, real income, skill prerequisites and hero restrictions, spell cost, sight and persistence');
// Story progression and independent saves.
saveGame();const ordinary=localStorage.getItem('georgrand10');
openSetup('story');raceButtons[4].onclick();$('setupNext').onclick();$('heroCards').children[2].onclick();$('setupNext').onclick();
assert.equal(racePick(),4);assert.ok($('setupSummary').textContent.includes('Игнары'));assert.ok($('setupSummary').textContent.includes('12 бойцов'));
startSelectedMode();assert.equal(storyActive(),true);assert.equal(homeRace(),4);assert.equal(state.hero,'adelin');assert.equal(state.troops,12);
assert.equal(storyGoals().length,3);assert.equal(state.story.result,null);assert.equal(storySaveData().state.story.chapter,0);assert.equal(localStorage.getItem('georgrand10'),ordinary);
assert.equal(setupSeats(),false);toggleEditor();assert.equal(editorMode,false);
const storyRivals=state.kingdoms.filter(k=>k.ai).map(enemyCell);endDay();assert.deepEqual(state.kingdoms.filter(k=>k.ai).map(enemyCell),storyRivals);
assert.equal(storySaveData().state.day,2);
openCity(state.playerCapitalId);assert.equal($('campaignObjective').hidden,true);chooseSite('market');$('siteActions').children.find(b=>b.textContent?.startsWith('Построить')).onclick();closeCity();
assert.equal(storyGoals()[0].done,true);
assert.equal(state.won,false);saveGame();loadGame();assert.equal(storyGoals()[0].done,true);
function winStoryNode(id){state.playerPos=id;render();startBattle(id);finishBattle(true);}
for(let i=0;i<storyChapters.length;i++){
 assert.equal(state.story.chapter,i);assert.equal(currentMapName,storyMaps[storyChapters[i].map].name);
 const cfg=storyMaps[storyChapters[i].map];assert.equal(GRID_COLS,cfg.cols);assert.equal(GRID_ROWS,cfg.rows);
 assert.equal(state.kingdoms.length,cfg.towns.filter(t=>!t[4]).length);
 assert.equal(new Set(NODES.map(square)).size,NODES.length);
 assert.ok(NODES.every(n=>traversable(square(n))&&findPath(here(),square(n),false)!==null),'all campaign landmarks reachable '+cfg.name);
 assert.ok(NODES.every(n=>mapArtSpec(n)!==null),'all landmarks illustrated');
 assert.deepEqual(mapTerrain,storyMapTerrain(storyChapters[i].map));
 assert.equal(homeRace(),4);assert.equal(state.hero,'adelin');assert.equal(state.story.result,null);
 for(const g of storyGoals()){
  if(g.key==='market'||g.done)continue;
  if(g.key==='capitals'){for(const k of state.kingdoms.filter(k=>k.id!==state.playerKingdomId))winStoryNode(k.capitalId);}
  else{assert.ok(findPath(here(),square(getNode(g.target)),false));winStoryNode(g.target);if(g.key==='artifact')collectArtifact(g.target);}
 }
 assert.equal(state.story.result,'won');assert.equal(state.won,true);assert.equal(storySaveData().state.story.result,'won');assert.equal(state.story.cleared.length,i+1);
 loadGame();assert.equal(state.story.result,'won');
 if(i<storyChapters.length-1){const heroBefore=JSON.stringify(adventurer(state.roster.find(r=>r.id===state.story.hero)));storyAdvance();assert.equal(JSON.stringify(adventurer()),heroBefore);assert.equal(state.won,false);assert.equal(currentMapName,storyMaps[storyChapters[i+1].map].name);}
}
assert.equal($('storyFinish').hidden,false);assert.equal(localStorage.getItem('georgrand10'),ordinary);
storyStart(1,{hero:'adelin',race:4,difficulty:1,cleared:[0]});const entryLevel=adventurer().level;gainXP(100);assert.equal(adventurer().level,entryLevel+1);state.lost=true;render();assert.equal(state.story.result,'lost');storyRetry();assert.equal(state.story.result,null);assert.equal(state.story.chapter,1);assert.equal(state.lost,false);assert.equal(adventurer().level,entryLevel);assert.deepEqual(state.story.cleared,[0]);
assert.equal(new Set(Object.values(storyMaps).map(c=>c.name)).size,4);
assert.ok(Object.keys(storyMaps).every(k=>!scenarios[k]));
assert.equal($('storyUpgrade').hidden,true);
const mapBefore=mapTerrain.join(',');saveGame();loadGame();assert.equal(mapTerrain.join(','),mapBefore);assert.ok(currentStoryMap());
console.log('PASS four story chapters, real construction/battle/collection objectives, independent saves, grace, advance, retry, race continuity');
// An in-progress 4.0 campaign keeps its old world until the player requests the new map.
$('scenarioChoice').value='frost';newGame();storyInit({chapter:1,hero:'adelin',race:4,difficulty:1,cleared:[0]});render();
assert.equal(currentStoryMap(),null);assert.equal($('storyUpgrade').hidden,false);saveGame();loadGame();
assert.equal(currentMapName,scenarios.frost.name);assert.equal($('storyUpgrade').hidden,false);
$('storyUpgrade').onclick();assert.equal(currentMapName,storyMaps.pass.name);assert.equal(state.story.chapter,1);assert.deepEqual(state.story.cleared,[0]);assert.equal($('storyUpgrade').hidden,true);
console.log('PASS old campaign can opt into new geography without losing completed chapter list');
state=null;loadGame();assert.equal(storyActive(),false);assert.equal($('storyPanel').hidden,true);
$('scenarioChoice').value='auto';newGame();setupSeats();console.log('SNAPSHOT_READY');`,ctx);
fs.writeFileSync('/tmp/georgrand-snapshot.json',vm.runInContext('JSON.stringify(snapshot())',ctx));
console.log('PASS model checks');

vm.runInContext(`
newGame();
mapZoom=.65;
const surface=$('mapCanvas');
function gesture(type,id,x,y,node=null){for(const fn of surface.listeners[type]||[])fn({pointerId:id,button:0,pointerType:'touch',clientX:x,clientY:y,target:{closest:()=>node},detail:1,preventDefault(){},stopImmediatePropagation(){}})}
gesture('pointerdown',1,150,100);
gesture('pointerdown',2,200,100);
gesture('pointermove',2,250,100);
assert.ok(mapZoom>.65);
gesture('pointerup',2,250,100);gesture('pointerup',1,150,100);
assert.equal(mapPointers.size,0);assert.equal(panPointer,null);assert.equal(suppressMapClick,true);
gesture('pointerdown',3,100,100,{});gesture('pointermove',3,116,120,{});gesture('pointerup',3,116,120,{});
assert.equal(suppressMapClick,true);
gesture('pointerdown',4,100,100,{});gesture('pointerup',4,100,100,{});
assert.equal(suppressMapClick,false);assert.equal(mapPointers.size,0);
console.log('PASS touch pinch, drag on object, pointer release and subsequent tap');
`,ctx);
vm.runInContext(`
const simulationResults=[];
for(const scenario of ['forest','frost','islands','marsh','depths']){
 $('scenarioChoice').value=scenario;newGame();
 const ais=state.kingdoms.filter(q=>q.ai),starts=ais.map(enemyCell);
 assert.ok(ais.every(q=>q.scouted.some(Boolean)&&q.scouted.some(v=>!v)));
 assert.equal(new Set(ais.slice(0,4).map(q=>q.doctrine)).size,Math.min(4,ais.length));
 // Simulate 28 days without artificial funds; player is stationary and safe
 // in a well-defended capital, so strategic behavior can be observed.
 const capital=getNode(state.playerCapitalId);state.nodes[capital.id].garrison=1000;
 for(let day=1;day<=28;day++){
  state.day=day;if(day>1)weeklyMuster();
  for(const q of ais.filter(x=>x.alive)){
   kingdomIncome(q);runCampaignAI(q);
   assert.ok(q.gold>=0&&q.wood>=0&&q.crystal>=0);
   for(const h of aiCommanders(q)){
    assert.equal(h.army,h.ranks.length);assert.ok(traversable(enemyCell(h)));assert.ok(q.scouted[h.cell]);
   }
  }
 }
 const claims=NODES.filter(n=>state.nodes[n.id].owner&&ais.some(q=>q.id===state.nodes[n.id].owner)&&!ais.some(q=>q.capitalId===n.id)).length;
 const explored=ais.reduce((s,q)=>s+q.scouted.filter(Boolean).length,0);
 assert.ok(ais.some((q,i)=>q.cell!==starts[i])||claims>0,scenario+' AI mobile');
 assert.ok(claims>0,scenario+' AI territory');
 simulationResults.push({scenario,claims,explored,deputies:ais.filter(q=>q.deputy).length,armies:ais.map(q=>aiTotal(q)),styles:ais.map(q=>q.doctrine)});
}
console.log('PASS 28-day AI simulations',JSON.stringify(simulationResults));
$('scenarioChoice').value='forest';newGame();
const rivalAI=state.kingdoms.find(q=>q.ai);aiInit(rivalAI);
const unknownNode=NODES.find(n=>!rivalAI.scouted[square(n)]&&n.type==='gold')||NODES.find(n=>!rivalAI.scouted[square(n)]);
assert.ok(unknownNode);assert.equal(aiTargetScore(rivalAI,rivalAI,unknownNode,aiDoctrine(rivalAI),2),-Infinity);
const knownMine=NODES.find(n=>n.type==='gold'&&state.nodes[n.id].owner!==rivalAI.id);rivalAI.scouted[square(knownMine)]=true;state.nodes[knownMine.id].guard=1000;
assert.equal(aiTargetScore(rivalAI,rivalAI,knownMine,aiDoctrine(rivalAI),1),-Infinity);
state.nodes[knownMine.id].guard=0;rivalAI.doctrine='merchant';
const merchantScore=aiTargetScore(rivalAI,rivalAI,knownMine,aiDoctrine(rivalAI),1);rivalAI.doctrine='conqueror';
assert.ok(merchantScore>aiTargetScore(rivalAI,rivalAI,knownMine,aiDoctrine(rivalAI),1));
const homeAI=getNode(rivalAI.capitalId),cityAI=townData(homeAI);
rivalAI.gold=2000;rivalAI.wood=30;rivalAI.crystal=30;rivalAI.doctrine='guardian';state.day=12;
rivalAI.cell=square(homeAI);rivalAI.ranks=Array(20).fill(enlistCode(nation(homeAI),1));rivalAI.army=20;
state.nodes[homeAI.id].garrison=20;townData(homeAI);aiRecruit(rivalAI,homeAI,aiDoctrine(rivalAI));
assert.ok(rivalAI.deputy);assert.equal(rivalAI.deputy.army,4);
const deputy=rivalAI.deputy;deputy.cell=here();deputy.ranks=[enlistCode(nation(homeAI),1),enlistCode(nation(homeAI),2),enlistCode(nation(homeAI),7),enlistCode(nation(homeAI),7)];deputy.army=4;
assert.equal(encounterEnemy(),true);assert.equal(battle.enemyCommander,'deputy');assert.equal(battle.units.filter(u=>u.enemy).reduce((s,u)=>s+u.count,0),4);
const mainArmy=rivalAI.army;finishBattle(true);assert.equal(rivalAI.army,mainArmy);assert.ok(rivalAI.deputy.army<4);assert.equal(rivalAI.deputy.cell,square(homeAI));
saveGame();loadGame();const restored=kingdomById(rivalAI.id);assert.equal(restored.doctrine,'guardian');assert.ok(restored.deputy);assert.equal(restored.scouted.length,mapTerrain.length);
console.log('PASS fog, risk, distinct strategy scores, deputy recruitment, faction battle, commander defeat, persistence');
`,ctx);
vm.runInContext(`
$('scenarioChoice').value='forest';newGame();
assert.equal(HEROES.length,12);
for(let race=0;race<6;race++)assert.equal(HEROES.filter(h=>nativeHeroRace(h)===race).length,2);
assert.ok(HEROES.every(h=>heroClass[h.id].ids.length===2&&heroClass[h.id].ids.every(i=>traits[i][6]===h.id)));
const home=getNode(state.playerCapitalId),original=state.roster[0];
state.gold=1000;syncPlayerKingdom();openCity(home.id);chooseSite('inn');
const guests=hireHeroCandidates(home),first=guests[0];
assert.ok(guests.length===4&&guests.some(h=>nativeHeroRace(h)===nation(home)));
assert.equal($('tavernCards').children.length,4);
const oldGold=state.gold;
assert.equal(hireHeroById(home,first.id),true);assert.equal(state.gold,oldGold-HERO_HIRE_COST);
assert.equal(hireHeroById(home,first.id),false);assert.equal(state.roster[1].troops,4);
assert.equal(state.roster[1].originRace,nativeHeroRace(first));
assert.equal(state.roster[1].points,daily(first.id));
const firstId=first.id;const next=hireHeroCandidates(home)[0];assert.equal(hireHeroById(home,next.id),true);
assert.equal(hireHeroById(home,hireHeroCandidates(home)[0].id),true);
assert.equal(state.roster.length,HERO_LIMIT);
assert.equal(hireHeroById(home,hireHeroCandidates(home)[0].id),false);
assert.equal(state.gold,oldGold-3*HERO_HIRE_COST);
closeCity();render();
assert.equal($('nodes').children.filter(b=>b.className?.includes('allied-hero')).length,3);
assert.equal($('mobileRoster').children.length,4);
const firstMoves=daily(firstId);state.moves=3;state.playerHp=72;
assert.equal(switchHero(1,{encounter:false}),true);assert.equal(state.moves,firstMoves);
state.moves=1;state.playerHp=85;assert.equal(switchHero(0,{encounter:false}),true);
assert.equal(state.moves,3);assert.equal(state.playerHp,72);assert.equal(state.roster[1].points,1);assert.equal(state.roster[1].hp,85);
const source=adventurer(),target=adventurer(state.roster[1]);source.bag=[0];source.gear={'Рука':0};target.bag=[];
assert.equal(exchangeRelic(firstId,'left',0),true);assert.equal(source.bag.length,0);assert.equal(source.gear['Рука'],undefined);assert.deepEqual(target.bag,[0]);
assert.equal(exchangeRelic(firstId,'left',0),false);
const away=mapTerrain.findIndex((t,i)=>traversable(i)&&!landmark(i));
state.roster[1].pos='@'+away;assert.equal(exchangeRelic(firstId,'right',0),false);
saveGame();loadGame();
assert.equal(state.roster.length,HERO_LIMIT);assert.equal(state.roster[0].points,3);assert.equal(state.roster[1].points,1);assert.equal(state.roster[1].pos,'@'+away);assert.deepEqual(adventurer(state.roster[1]).bag,[0]);
assert.equal(switchHero(1,{encounter:false}),true);assert.equal(state.moves,1);assert.equal(state.playerHp,85);
editorMode=true;assert.equal(switchHero(0),false);editorMode=false;
for(const k of state.kingdoms)k.ai=false;endDay();
assert.ok(state.roster.every(r=>r.points===daily(r.id)));
console.log('PASS 12 native heroes, weekly tavern, hire cap/cost, 4 map markers, independent turns, relic transfer, save migration');
newGame();
const city2=getNode(state.playerCapitalId),foreign2=state.kingdoms.find(k=>k.ai);state.gold=500;syncPlayerKingdom();
assert.equal(hireHeroById(city2,hireHeroCandidates(city2)[0].id),true);
const idle=state.roster[1],idleCell=mapTerrain.findIndex((t,i)=>traversable(i)&&!landmark(i)&&i!==here());
idle.pos='@'+idleCell;aiInit(foreign2);foreign2.cell=idleCell;
assert.equal(encounterEnemy(true),true);assert.equal(state.activeIndex,1);assert.ok(battle?.enemyHero);
battle=null;console.log('PASS rival encounter switches to threatened inactive hero');
`,ctx);

vm.runInContext(`

window.georgrandLite=true;requestAnimationFrame=()=>0;
const originalPreview=renderScenarioPreview;renderScenarioPreview=()=>{throw Error('preview unavailable')};
$('quickStart').onclick();
assert.equal(state.day,1);assert.equal(tutorialActive(),true);assert.equal(currentMapName,'Изумрудный рубеж');
assert.equal($('launchOverlay').hidden,true);assert.equal($('atlas').dataset.key.startsWith('lite/'),true);
assert.ok($('atlas').width<=1100);assert.ok($('fog').width<=1100);
openCity(state.playerCapitalId);assert.ok(managedTown());closeCity();endDay();assert.equal(state.day,2);saveGame();
openSetup('solo');$('setupNext').onclick();$('setupNext').onclick();$('startGame').onclick();assert.equal(state.day,1);assert.equal(tutorialActive(),false);
openSetup('story');$('setupNext').onclick();$('setupNext').onclick();$('startGame').onclick();assert.equal(state.story.chapter,0);assert.equal(state.day,1);
const originalStart=startSelectedMode;startSelectedMode=()=>{throw Error('diagnostic test')};$('quickStart').onclick();
assert.ok($('setupError').textContent.includes('diagnostic test'));assert.equal($('setupError').hidden,false);assert.equal($('setupRetry').hidden,false);assert.equal($('launchOverlay').hidden,true);
startSelectedMode=originalStart;renderScenarioPreview=originalPreview;
$('quickStart').onclick();assert.equal(state.day,1);
$('atlas').getContext=()=>null;$('fog').getContext=()=>null;$('miniMap').getContext=()=>null;$('scenarioPreview').getContext=()=>null;
$('quickStart').onclick();assert.equal(state.day,1);assert.equal($('launchOverlay').hidden,true);
assert.equal($('setupError').hidden,true);
console.log('PASS synchronous startup with paused RAF, failing preview, lite canvas, campaign, failure/retry, absent canvas');
`,ctx);

vm.runInContext(`

battle=null;editorMode=false;newGame();const dA=playerKingdom(),dB=state.kingdoms.find(k=>k.ai);state.gold=1000;syncPlayerKingdom();const dR=dipRelation(dA.id,dB.id);
assert.equal(dR.status,'war');assert.equal(diplomacyAction(dB.id,'peace'),false);assert.equal(diplomacyAction(dB.id,'truce'),true);assert.equal(state.gold,925);assert.equal(dR.status,'truce');assert.equal(diplomacyCanAttack(dA.id,dB.id),false);
assert.equal(startBattle(dB.capitalId),false);assert.equal(battle,null);assert.equal(diplomacyAction(dB.id,'peace'),true);assert.equal(dR.status,'peace');assert.equal(diplomacyAction(dB.id,'trade'),true);assert.equal(diplomacyTradeIncome(dA),18);assert.equal(diplomacyTradeIncome(dB),18);assert.equal(diplomacyAction(dB.id,'alliance'),false);
assert.equal(diplomacyAction(dB.id,'gift'),true);assert.equal(diplomacyAction(dB.id,'gift'),true);assert.equal(diplomacyAction(dB.id,'alliance'),true);assert.equal(dR.status,'alliance');
aiInit(dB);dB.cell=here();assert.equal(encounterEnemy(),false);assert.equal(aiTargetScore(dB,dB,getNode(dA.capitalId),aiDoctrine(dB),0),-Infinity);
const dCity=getNode(dB.capitalId);assert.equal(territoryOwners()[square(dCity)],dB.id);state.nodes[dCity.id].owner=dA.id;assert.equal(territoryOwners()[square(dCity)],dA.id);state.nodes[dCity.id].owner=dB.id;
saveGame();loadGame();assert.equal(dipRelation(dA.id,dB.id).status,'alliance');assert.equal(diplomacyTradeIncome(playerKingdom()),18);assert.ok(state.worldJournal.length>=5);assert.equal(diplomacyAction(dB.id,'war'),true);assert.equal(dipRelation(dA.id,dB.id).trade,false);assert.equal(diplomacyCanAttack(dA.id,dB.id),true);
assert.equal(diplomacyAction(dB.id,'truce'),true);state.day=dipRelation(dA.id,dB.id).until;diplomacyExpireTruces();assert.equal(dipRelation(dA.id,dB.id).status,'war');
delete state.diplomacy;delete state.worldJournal;diplomacyInit();assert.equal(dipRelation(dA.id,dB.id).status,'war');assert.deepEqual(state.worldJournal,[]);renderDiplomacy();assert.ok($('diplomacyPanel').children.length>=2);
const foes=state.kingdoms.filter(k=>k.ai);if(foes.length>=2){const [f1,f2]=foes;aiInit(f1);aiInit(f2);f1.ranks=Array(40).fill(enlistCode(nation(getNode(f1.capitalId)),1));f1.army=40;f2.ranks=Array(4).fill(enlistCode(nation(getNode(f2.capitalId)),1));f2.army=4;assert.equal(resolveRivalBattle(f1,f1,{k:f2,h:f2}),true);assert.ok(f2.army<4);assert.ok(state.worldJournal.some(e=>e.kind==='battle'));changeRelation(f1,f2,'peace','test');const count=f2.army;assert.equal(resolveRivalBattle(f1,f1,{k:f2,h:f2}),false);assert.equal(f2.army,count);}
for(const key of Object.keys(state.diplomacy))assert.ok(!/["'<>&]/.test(key));
console.log('PASS diplomacy cost/trust/trade, treaty attack restrictions, AI field battles, territory changes, truce expiry, save migration, server-safe keys');

`,ctx);


// 4.7: detailed sprites, active troop abilities and real siege interactions.
const warfareTests=vm.runInContext(`(async()=>{
 newGame();
 const race=homeRace(),roster=state.roster[0];
 roster.ranks=Array.from({length:7},(_,i)=>enlistCode(race,i+1));roster.troops=7;state.troops=7;
 startBattle('enemycamp');
 assert.ok(battle&&battle.units.some(u=>!u.enemy&&u.tier===7));
 assert.ok(creature(enlistCode(race,4)).includes('model-details'));
 const friendly=battle.units.filter(u=>!u.enemy),foes=battle.units.filter(u=>u.enemy);
 assert.ok(friendly.length>=7&&foes.length);
 friendly.forEach((u,i)=>u.at=9+i);foes.forEach((u,i)=>{u.at=30+i;u.hp=u.max=10000});
 function selectActor(u,round){
  battle.units=[u,...friendly.filter(v=>v!==u),...foes];
  battle.turn=0;battle.round=round;battle.busy=false;battle.abilityMode=false;
 }
 const shield=friendly.find(u=>u.tier===1),near=friendly.filter(u=>u!==shield).slice(-1)[0];
 shield.at=9;near.at=10;near.hp=near.max;selectActor(shield,1);
 await performWarfareAbility(shield,null,false);
 assert.equal(shield.abilityUsed,1);assert.equal(near.guard,true);
 const archer=friendly.find(u=>u.tier===2),enemy=foes[0];
 archer.at=11;enemy.at=30;enemy.hp=enemy.max;selectActor(archer,3);
 const volleyBefore=enemy.hp;await performWarfareAbility(archer,enemy.at,false);
 assert.ok(enemy.hp<volleyBefore);assert.equal(archer.abilityUsed,1);
 const healer=friendly.find(u=>u.tier===3),wounded=friendly.find(u=>u!==healer);
 healer.at=12;wounded.at=13;wounded.hp=Math.max(1,wounded.max*.35);wounded.poison=2;selectActor(healer,5);
 const healBefore=wounded.hp;await performWarfareAbility(healer,wounded.at,false);
 assert.ok(wounded.hp>healBefore);assert.equal(wounded.poison,0);
 const flyer=friendly.find(u=>u.tier===4);flyer.at=14;selectActor(flyer,7);
 await performWarfareAbility(flyer,16,false);assert.equal(flyer.at,16);
 const poison=friendly.find(u=>u.tier===5);poison.at=15;enemy.at=30;enemy.hp=enemy.max;selectActor(poison,9);
 await performWarfareAbility(poison,enemy.at,false);assert.equal(enemy.poison,3);
 const charger=friendly.find(u=>u.tier===6);charger.at=20;enemy.at=21;enemy.hp=enemy.max;selectActor(charger,11);
 const chargeBefore=enemy.hp;await performWarfareAbility(charger,enemy.at,false);assert.ok(enemy.hp<chargeBefore);
 const berserker=friendly.find(u=>u.tier===7);berserker.at=19;berserker.hp=berserker.max*.5;enemy.at=30;enemy.hp=enemy.max;selectActor(berserker,14);
 const furyBefore=enemy.hp;await performWarfareAbility(berserker,enemy.at,false);assert.ok(enemy.hp<furyBefore);
 console.log('PASS 4.7: seven troop abilities, cooldowns, targeting and creature detail overlays');

 newGame();
 const rival=state.kingdoms.find(k=>k.ai),city=getNode(rival.capitalId);
 townData(city).level.wall=1;startBattle(city.id);
 assert.ok(battle.siege&&battle.siege.walls.length===5);
 const rammer=battle.units.find(u=>!u.enemy);rammer.at=23;battle.turn=battle.units.indexOf(rammer);battle.busy=false;
 await ramGate();assert.equal(battle.siege.gateOpen,true);assert.equal(wallAt(24),false);
 battle=null;

 newGame();
 const rival2=state.kingdoms.find(k=>k.ai),city2=getNode(rival2.capitalId);
 townData(city2).level.wall=1;startBattle(city2.id);
 fireCatapult();assert.equal(battle.siege.walls.includes(24),false);
 battle.siege.ladderMode=true;const wall=6;assert.equal(wallAt(wall),true);
 const attacker=battle.units.find(u=>!u.enemy);battle.turn=battle.units.indexOf(attacker);
 await orderHex(wall);assert.equal(battle.siege.ladderAt,wall);assert.equal(wallAt(wall),false);
 assert.equal($('siegePanel').hidden,false);
 battle=null;
 console.log('PASS 4.7: city siege, gate ram, catapult breach, assault ladder and siege UI');
 newGame();state.gold=1111;assert.equal(saveGame(),true);
 state.gold=2222;assert.equal(saveGame(),true);
 const primary=localStorage.getItem('georgrand10'),backup=localStorage.getItem('georgrand10.backup');
 localStorage.setItem('georgrand10','{broken');
 assert.equal(loadGame(),true);assert.equal(state.gold,1111);
 localStorage.setItem('georgrand10.backup','{}');
 const intact=state,oldDay=state.day;
 assert.equal(loadGame(),false);assert.equal(state,intact);assert.equal(state.day,oldDay);
 assert.equal(loadGame({state:{}},true),false);assert.equal(state,intact);
 localStorage.setItem('georgrand10',primary);localStorage.setItem('georgrand10.backup',backup);
 assert.equal(loadGame(),true);assert.equal(state.gold,2222);
 console.log('PASS 4.7.1: damaged save fallback and rejection without replacing current game');
 // Stack initiative, wait, blocked shooting and retaliation share the normal order handler.
 newGame();startBattle('enemycamp');
 const stack=battle.units.find(u=>!u.enemy&&u.tier===2),ally=battle.units.find(u=>!u.enemy&&u!==stack);
 const defender=battle.units.find(u=>u.enemy);
 assert.equal(actor(),stack);
 await orderHex(stack.at,'wait');
 assert.equal(stack.waitedRound,battle.round);assert.equal(actor(),ally);
 battle.units=[stack,ally,defender];battle.turn=0;
 stack.at=9;ally.at=0;defender.at=10;defender.hp=defender.max=10000;
 stack.hp=stack.max=10000;
 assert.equal(canShoot(stack),false);
 const hp=stack.hp;
 await orderHex(defender.at);
 assert.ok(stack.hp<hp);assert.equal(defender.retaliatedRound,battle.round);
 battle=null;
 newGame();startBattle('enemycamp');
 battle.turn=battle.units.findIndex(u=>!u.enemy&&u.tier===1);
 const unit=actor(),day=state.day,combat=battle;
 assert.equal(unit.tier,1);
 const ability=performWarfareAbility(unit,null,false);
 assert.equal(battle.busy,true);const extra=orderHex(unit.at,'guard');
 assert.equal(unit.abilityUsed,1);endDay();assert.equal(state.day,day);
 assert.equal(saveGame(),false);assert.equal(loadGame(),false);
 startBattle('enemycamp');assert.equal(battle,combat);
 await ability;await extra;assert.equal(unit.abilityUsed,1);assert.equal(battle.busy,false);
 battle=null;
 window.matchMedia=()=>({matches:false});
 await battleAnimation({animate(){throw Error('unsupported animation')}},[],1);
 await battleAnimation({animate(){return {finished:Promise.reject(Error('cancelled'))}}},[],1);
 let cancelled=false;
 let release;const done=new Promise(resolve=>release=resolve);
 const animated=battleAnimation({animate(){return {finished:done,cancel(){cancelled=true;release()}}}},[],500);
 assert.equal(activeBattleAnimations.size,1);stopBattleMotion();await animated;
 assert.equal(cancelled,true);assert.equal(activeBattleAnimations.size,0);
 window.matchMedia=()=>({matches:true});
 console.log('PASS 5.1: active battle animations can be cancelled');
 console.log('PASS 4.7.1: repeated battle input, save/day locks, cancelled animation');
 
})()`,ctx).then(()=>console.log('PASS all warfare regression tests')).catch(e=>{console.error(e);process.exitCode=1});
vm.runInContext(`
assert.deepEqual(['plain','forest','mountain','snow','swamp','cave','water','road'].map(t=>battleEnvironment(t).id),['meadow','forest','mountain','snow','marsh','cave','marsh','meadow']);
assert.equal(soundOn,false);setSoundVolume('music',150);assert.equal(musicVolume,100);setSoundVolume('effects',-30);assert.equal(effectsVolume,0);setSoundVolume('music',35);setSoundVolume('effects',60);
console.log('PASS biome selection and safe, persisted audio volumes');
`,ctx);
vm.runInContext(`
for(const iso of [false,true])for(const x of [0,123,599,WORLD_W])for(const y of [0,234,701,WORLD_H]){
 const p=projectMap(x,y,iso),q=unprojectMap(p.x,p.y,iso);
 assert.ok(Math.abs(q.x-x)<1e-8&&Math.abs(q.y-y)<1e-8);
}
mapPerspective=true;editorMode=false;
assert.equal(isometricMap(),true);assert.equal(mapBounds().w,WORLD_W+WORLD_H);
assert.equal(mapRiderDirection('se'),'s');assert.equal(mapRiderDirection('ne'),'e');
mapZoom=.65;mapPanX=-400;mapPanY=-200;
const testPoint=projectMap(350,550),point=mapScreenToWorld(testPoint.x*mapZoom+mapPanX,testPoint.y*mapZoom+mapPanY);
assert.equal(point.x,350);assert.equal(point.y,550);
editorMode=true;assert.equal(isometricMap(),false);assert.equal(mapBounds().w,WORLD_W);editorMode=false;
for(let race=0;race<6;race++)assert.equal(mapArtSpec({type:'town',race}).rows,2);
assert.equal(mapArtSpec({type:'town',race:0}).url,'assets/capitals-5.0.png');
console.log('PASS reversible map projection, direction, editor and six capital sprites');
`,ctx);

vm.runInContext(`
for(let race=0;race<6;race++){
 assert.equal(motionInfantryRace({code:enlistCode(race,1)}),race);
 assert.equal(motionInfantryRace({code:enlistCode(race,2)}),null);
 assert.equal(motionRiderSpec(race,'e').row,race*20);
 assert.equal(motionRiderSpec(race,'w').mirror,-1);
}
assert.equal(motionRiderSpec(6,'e'),null);assert.equal(motionRiderSpec(0,'n'),null);
const originalFast=fastMotion;toggleMotion();assert.equal(fastMotion,!originalFast);
assert.equal(localStorage.getItem('gg.motion'),fastMotion?'fast':'full');toggleMotion();
assert.equal(fastMotion,originalFast);
console.log('PASS 5.1: six race animation rows, directional riding and persisted preference');
`,ctx);
vm.runInContext(`
const unitProfileSignatures=new Set(),motionSequences=new Set();
for(let code=0;code<42;code++){
 const p=unitMotionProfile(code),v=unitMotionProfile(code+42),s=species(code);
 assert.equal(p.race,s.race);assert.equal(p.tier,s.tier);
 assert.equal(p.veteran,false);assert.equal(v.veteran,true);
 assert.equal(v.label,p.label);assert.ok(p.color.startsWith('#'));
 unitProfileSignatures.add(JSON.stringify(p));
 const seq=unitMotionSequence(code,s.ranged?'shoot':'attack',42,-8);motionSequences.add(JSON.stringify(seq));
 for(const action of ['march','attack','shoot','cast','guard','hit','fallen']){
  const a=unitMotionSequence(code,action,-42,16);
  assert.ok(a.duration>0&&a.duration<=460);assert.ok(a.frames.length>=3);
  assert.ok(a.frames.every(f=>!f.transform.includes('NaN')&&!f.transform.includes('Infinity')));
  assert.deepEqual(a,unitMotionSequence(code+42,action,-42,16));
 }
 const march=unitMotionSequence(code,'march',-42,16);
 assert.equal(march.frames.at(-1).transform,motionTransform(-42,16));
}
assert.equal(unitProfileSignatures.size,42);assert.equal(motionSequences.size,42);
assert.equal(unitMotionProfile({kind:'hunter'}).effect,'bolt');
assert.equal(unitMotionSequence(0,'fallen').frames.at(-1).opacity,0);
console.log('PASS 5.2: 42 unique attack sequences, 84 troop variants, all movement/defence/hit states');
`,ctx);
vm.runInContext(`
const demoSiege={walls:[6,15,24,33,42],wallHP:{6:2,15:1,24:1,33:2,42:2},gateOpen:false,ladderAt:null,tower:2};
assert.equal(siegeTileState(demoSiege,6),'wall');assert.equal(siegeTileState(demoSiege,15),'damaged');
assert.equal(siegeTileState(demoSiege,24),'gate');assert.equal(siegeTileState(demoSiege,7),null);
demoSiege.gateOpen=true;demoSiege.walls=demoSiege.walls.filter(i=>i!==24);
assert.equal(siegeTileState(demoSiege,24),'rubble');demoSiege.ladderAt=6;assert.equal(siegeTileState(demoSiege,6),'ladder');
const wasGrid=battlefieldGrid;toggleBattlefieldGrid();assert.equal(battlefieldGrid,!wasGrid);assert.equal(localStorage.getItem('gg.battle.grid'),battlefieldGrid?'visible':'soft');toggleBattlefieldGrid();assert.equal(battlefieldGrid,wasGrid);
assert.equal(Object.keys(battlefieldAtmosphere).length,6);
assert.equal(new Set(Object.values(siegeSpriteSlot)).size,6);
console.log('PASS 5.3: intact/damaged/gate/breach/ladder states, unique sprite slots and persisted grid setting');
`,ctx);

vm.runInContext(`
const h3mFixture={_version:2,format:'SoD',size:36,name:'Карта проверки',
 overworldTiles:Array.from({length:36*36},()=>({terrain:'grass',road:null})),
 players:{red:{canBeHuman:true,startingTown:{object:1,x:17,y:8,z:0}}},
 objects:[{index:0,class:98,x:8,y:8,z:0},{index:1,class:98,x:17,y:8,z:0}]};
h3mFixture.overworldTiles[0]={terrain:'swamp',road:'dirt'};
h3mFixture.overworldTiles[1]={terrain:'rock'};
const importedHeroesMap=validateMapData(adaptHeroesMap(h3mFixture));
assert.equal(importedHeroesMap.nodes[0].x,15.5*100/36);
assert.equal(importedHeroesMap.nodes[1].id,'enemycamp');
assert.equal(importedHeroesMap.terrain[0],'road');
assert.equal(importedHeroesMap.terrain[1],'mountain');
assert.throws(()=>adaptHeroesMap({...h3mFixture,overworldTiles:[]}));
console.log('PASS Heroes III map conversion: terrain, roads, capital selection and truncated input');
`,ctx);


// Build small independent binary fixtures without using game assets.
function h3mFixtureBytes(version,oneTown=false,unknownObject=false){
 const ab=version!==14,sod=version===28;
 const fields=[];
 const block=(...bytes)=>fields.push(Buffer.from(bytes));
 const zeros=n=>fields.push(Buffer.alloc(n));
 const integer=n=>{const b=Buffer.alloc(4);b.writeUInt32LE(n);fields.push(b)};
 const string=value=>{const b=Buffer.from(value);integer(b.length);fields.push(b)};
 integer(version);block(1);integer(36);block(Number(sod));
 string('Test map');string('Surface fixture');zeros(ab?2:1);
 for(let i=0;i<8;i++){
  block(Number(i===1),Number(i===0));
  zeros(1+Number(sod)+(ab?2:1)+1);
  const hasTown=i<2&&(!oneTown||i===1);
  block(Number(hasTown));
  if(hasTown){if(ab)block(1,255);block(i===0?8:17,9,0)}
  block(0,255);
  if(ab){block(0);integer(0)}
 }
 block(3,1,0,17,9,0,1,1); // Upgrade town objective.
 block(2,100,0); // Time limit.
 block(2,0,1,0,0,0,0,0,0); // Team assignments.
 zeros(ab?20:16);
 if(ab){integer(1);block(2)}
 if(sod){block(1,7,255);string('Hero');block(255)}
 zeros(31);
 if(ab)zeros(sod?18:17);
 if(sod)zeros(13);
 integer(1);string('Rumor');string('Text');
 if(sod){
  block(1,1);integer(100);block(1);integer(1);block(2,1);
  block(1);zeros(38);block(1,0,7,0);
  block(1);string('Biography');block(255,1);zeros(9);block(1,1,2,3,4);
  zeros(155);
 }
 const tiles=Buffer.alloc(36*36*7*(sod?2:1));
 tiles[0]=4;tiles[4]=3;tiles[7]=8;tiles[14]=9;
 fields.push(tiles);
 const types=[[53,0],[79,6],[54,12],[unknownObject?250:91,0],[79,4]];
 integer(types.length);
 for(const [kind,subclass] of types){
  string('fixture.def');zeros(6);zeros(5);block(1);zeros(4);
  integer(kind);integer(subclass);zeros(18);
 }
 integer(types.length);
 for(let i=0;i<types.length;i++){
  block(20+i,12,0);integer(i);zeros(5);
  if(i===0)integer(255);
  if(i===1||i===4){block(0);integer(i===1?7:4);zeros(4)}
  if(i===2){if(ab)integer(1);block(18,0,2,0);zeros(4)}
  if(i===3){string('Sign');zeros(4)}
 }
 return Buffer.concat(fields);
}

warfareTests.then(async()=>{
 const {gzipSync}=require('node:zlib');
 const parse=vm.runInContext('readH3mSurface',ctx);
 for(const [version,format] of [[14,'RoE'],[21,'AB'],[28,'SoD']]){
  const bytes=h3mFixtureBytes(version);
  const map=parse(bytes);
  assert.equal(map.format,format);
  assert.equal(map.overworldTiles[0].road,3);
  assert.equal(map.overworldTiles[1].terrain,'water');
  assert.equal(map.objects.find(o=>o.class===98&&o.x===19)?.x,19);
  assert.equal(map.objects.find(o=>o.category==='neutral').guard,18);
  assert.equal(map.objects.filter(o=>o.category==='resource').length,2);
  assert.equal(map.incomplete,false);
  assert.throws(()=>parse(bytes.subarray(0,-1)),/обрывается/);
 }
 const partial=parse(h3mFixtureBytes(28,false,true));
 assert.equal(partial.incomplete,true);
 assert.equal(partial.objects.filter(o=>o.category==='resource').length,1);
 assert.ok(partial.objects.some(o=>o.category==='neutral'));
 assert.throws(()=>parse(Buffer.from([32,0,0,0])),/RoE/);
 const importFile=vm.runInContext('importMapFile',ctx);
 const packed=gzipSync(h3mFixtureBytes(28,true));
 const input=new Blob([packed]);input.name='map.H3M';
 await importFile(input);
 const saved=JSON.parse(mem.georgrandCustomMap);
 assert.equal(saved.name,'Test map');
 assert.equal(saved.terrain[0],'road');
 assert.equal(saved.terrain[1],'water');
 assert.equal(saved.nodes[0].x,17.5*100/36);
 assert.equal(saved.nodes[1].id,'enemycamp');
 assert.ok(saved.nodes.some(n=>n.type==='wood'&&n.rate===2&&n.guard===0));
 assert.ok(saved.nodes.some(n=>n.type==='neutral'&&n.guard===18));
 const goldPile=saved.nodes.find(n=>n.loot?.material==='gold');
 assert.equal(goldPile.loot.amount,700);
 const broken=new Blob([packed.subarray(0,-4)]);broken.name='broken.h3m';
 await importFile(broken);
 assert.equal(JSON.parse(mem.georgrandCustomMap).name,'Test map');
 vm.runInContext("document.getElementById('scenarioChoice').value='auto';newGame();assert.equal(GRID_COLS,36);assert.equal(col(here()),17);assert.ok(findPath(here(),square(getNode('enemycamp')),false));",ctx);
 vm.runInContext(`
 const deposit=NODES.find(n=>n.loot?.material==='gold');
 const goldBeforeImportPickup=state.gold;
 state.playerPos=deposit.id;
 collectMapResource(deposit,state.nodes[deposit.id]);
 collectMapResource(deposit,state.nodes[deposit.id]);
 assert.equal(state.gold,goldBeforeImportPickup+700);
 const importedArmy=NODES.find(n=>n.type==='neutral');
 state.playerPos=importedArmy.id;startBattle(importedArmy.id);
 assert.equal(living().find(u=>u.enemy).count,18);
 assert.equal($('turnQueue').children.length,battle.units.length);
 const activeStack=living().find(u=>!u.enemy),targetStack=living().find(u=>u.enemy);
 activeStack.at=9;targetStack.at=10;
 const targetHp=targetStack.hp;
 const prediction=attackForecast(activeStack,targetStack);
 assert.ok(prediction.damage.length&&prediction.losses.length);
 assert.ok(prediction.reply.length);
 assert.equal(prediction.damage[0],strikeDamage(activeStack,targetStack,false,false,false,1));
 assert.equal(targetStack.hp,targetHp);
 finishBattle(true);
 assert.equal(state.nodes[importedArmy.id].guard,0);
 assert.equal(state.nodes[importedArmy.id].found,true);
 `,ctx);
 const native=new Blob([JSON.stringify({...saved,name:'Native JSON'})]);native.name='map.json';
 await importFile(native);
 assert.equal(JSON.parse(mem.georgrandCustomMap).name,'Native JSON');
 console.log('PASS direct H3M import, partial object block, resource pickup, neutral combat, queue, forecast and JSON');
}).catch(error=>{console.error(error);process.exitCode=1});
