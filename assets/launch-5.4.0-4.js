// assets/game-4.js
function finishBattle(win){
 const id=battle.node,n=getNode(id),h=heroById(state.hero);$('battleModal').classList.remove('open');
 if(win){
  if(!battle.enemyHero&&!state.nodes[id].awarded){
   state.nodes[id].awarded=true;
   gainXP(60+8*battle.enemyPower);
   const spoils=modifiers(state.roster[state.activeIndex]).spoils;if(spoils){state.gold+=spoils;log('Трофеи героя: +'+spoils+' золота.');}
   if(['ruins','town','tower','mountain','forest'].includes(n.type))findRelic();
  }
  const d=state.nodes[id]||{},oldOwner=battle.targetOwner;state.playerHp=100;const roster=state.roster[state.activeIndex];
  const casualties=battle.units.filter(u=>!u.enemy).flatMap(u=>Array(u.count-countOf(u)).fill(u.code));
  for(const k of casualties){const i=roster.ranks.indexOf(k);if(i>=0&&roster.ranks.length>1)roster.ranks.splice(i,1)}
  state.troops=roster.ranks.length;
  if(battle.enemyHero){gainXP(40+Math.min(160,8*battle.enemyPower));const k=kingdomById(battle.enemyKingdom);if(k){aiInit(k);const h=battle.enemyCommander==='deputy'?k.deputy:k;if(h){aiBattleLosses(h,battle.units,true);aiRetreat(k,h);worldEvent('battle',playerKingdom().name+' разбило армию '+k.name+'.')}}state.enemyStrength=Math.max(5,(state.enemyStrength||9)-2);state.enemyPos='enemycamp';state.gold+=75;log('Вражеский герой разбит и отступает. Найдено 75 золотых.');state.roster[state.activeIndex].troops=state.troops;state.roster[state.activeIndex].hp=state.playerHp;syncPlayerKingdom();battle=null;actionNode=null;render();return}
  d.guard=0;d.owner=state.playerKingdomId;recordConquest(n,oldOwner,d.owner);d.garrison=Math.max(4,h.id==='adelin'?7:5);
  const defeated=kingdomById(oldOwner);
  if(defeated&&defeated.capitalId===id){defeated.alive=false;defeated.army=0;defeated.ranks=[];if(defeated.deputy){defeated.deputy.army=0;defeated.deputy.ranks=[];}recordFall(defeated);for(const q of Object.values(state.nodes))if(q.owner===defeated.id){q.owner=null;q.guard=Math.max(q.guard||0,q.garrison||0);q.garrison=0;q.reserve=[]}log(`Столица пала! Королевство «${defeated.name}» потеряло свою корону.`)}
  if(h.id==='morveina')state.troops+=2;
  syncPlayerKingdom();
  if(n.type==='ruins'){state.crystal+=1;state.gold+=30;log('Древние камни очищены. Найден кристалл и 30 золотых.')}
  else if(n.type==='camp'){log('Вражеский лагерь захвачен. Путь к новым землям открыт.');showToast('Лагерь захвачен!')}
  else log(`Захвачен объект «${n.name}». Теперь он приносит ресурсы.`);
  if(n.type==='gold'||n.type==='wood'||n.type==='crystal')log(`Гарнизон оставлен на объекте: ${d.garrison}.`);
 }else{
  if(battle.enemyHero){const k=kingdomById(battle.enemyKingdom),h=k&&(battle.enemyCommander==='deputy'?k.deputy:k);if(h){aiBattleLosses(h,battle.units,false);h.xp+=35;h.level=1+Math.floor(h.xp/100)}}
  state.playerHp=65;state.troops=Math.max(1,state.troops-2);state.playerPos=state.playerCapitalId||'town';state.moves=0;syncPlayerKingdom();log(`Поражение у объекта «${n.name}». Герой отступает в столицу.`);
 }
 battle=null;actionNode=win?id:null;campaignResult();render();if(!win)followHero();
}
function moveEnemy(){
 if((state.kingdoms||[]).length>1)return;
 const targets=NODES.filter(n=>['gold','wood','crystal'].includes(n.type)&&isPlayerOwner(state.nodes[n.id].owner));
 let target=targets.length?targets.sort((a,b)=>distance(state.enemyPos,a.id)-distance(state.enemyPos,b.id))[0]:getNode(state.nodes[state.playerPos]?state.playerPos:state.playerCapitalId);
 if(state.enemyPos!==target.id){const next=shortestNext(state.enemyPos,target.id);if(next)state.enemyPos=next}
 if(state.enemyPos===state.playerPos){
  log('Вражеский герой настиг твой отряд!');
  setTimeout(()=>startBattle(state.playerPos,{enemyHero:true}),250);
  return;
 }
 if(targets.length&&state.enemyPos===target.id){
  const d=state.nodes[target.id],attackPower=7;
  if(d.garrison>=attackPower){d.garrison-=2;log(`Вражеский герой атаковал ${target.name}, но гарнизон удержал объект.`)}
  else{d.owner='enemy';d.garrison=5;log(`Враг отвоевал объект «${target.name}». Доход от него потерян!`)}
 }
}
function distance(from,to){
 const q=[[from,0]],seen=new Set([from]);while(q.length){const [id,dist]=q.shift();if(id===to)return dist;for(const x of getNode(id).links){if(!seen.has(x)){seen.add(x);q.push([x,dist+1])}}}return 999
}
function shortestNext(from,to){
 const q=[[from,[]]],seen=new Set([from]);while(q.length){const [id,path]=q.shift();if(id===to)return path[0]||null;for(const x of getNode(id).links){if(!seen.has(x)){seen.add(x);q.push([x,[...path,x]])}}}return null
}
function kingdomIncome(k){
 const income={gold:0,wood:0,crystal:0};
 NODES.forEach(n=>{
  if(state.nodes[n.id]?.owner!==k.id)return;
  if(n.type==='town')income.gold+=tax(townData(n));
  if(n.type==='gold')income.gold+=n.rate||40;
  if(n.type==='wood')income.wood+=n.rate||2;
  if(n.type==='crystal')income.crystal+=n.rate||1;
 });
 income.gold+=realmTalentIncome(k)+diplomacyTradeIncome(k);
 k.gold+=income.gold;k.wood+=income.wood;k.crystal+=income.crystal;
 return income;
}
function runKingdomAI(k){runCampaignAI(k)}
function randomEvent(){
 const roll=Math.random();
 if(roll<0.22){const amount=35+Math.floor(Math.random()*46);state.gold+=amount;log(`Случайное событие: путники оставили в лагере ${amount} золотых.`);showToast(`Находка: +${amount} золота`)}
 else if(roll<0.38){const amount=1+Math.floor(Math.random()*2);state.wood+=amount;log(`Случайное событие: найден запас древесины (+${amount}).`);showToast(`Найдено древесины: +${amount}`)}
 else if(roll<0.52){state.crystal+=1;log('Случайное событие: у старого святилища найден кристалл.');showToast('Найден кристалл!')}
 else if(roll<0.66){state.troops=Math.max(1,state.troops-1);state.roster[state.activeIndex].troops=state.troops;syncPlayerKingdom();log('Случайное событие: ночная засада! Потерян один боец.');showToast('Ночная засада: −1 боец')}
 else if(roll<0.78){state.playerHp=Math.min(100,state.playerHp+15);state.roster[state.activeIndex].hp=state.playerHp;log('Случайное событие: странствующий лекарь помог герою (+15 здоровья).');showToast('Лекарь восстановил здоровье')}
 else log('Случайное событие: над Белым Кряжем пронёсся холодный ветер. Ночь прошла спокойно.');
}
function endDay(){
 if(!state||battle||marching)return;
 if(state.seats){multiplayerEnd();return}
 if(state.won||state.lost)return;
 syncPlayerKingdom();diplomacyDay();
 const playerIncome=kingdomIncome(playerKingdom());
 state.gold=playerKingdom().gold;state.wood=playerKingdom().wood;state.crystal=playerKingdom().crystal;
 log(`Начался новый день. Твои владения принесли: +${playerIncome.gold} золота, +${playerIncome.wood} древесины, +${playerIncome.crystal} кристаллов.`);
 (state.kingdoms||[]).filter(k=>k.ai&&k.alive).forEach(k=>{
  const income=kingdomIncome(k);
  if(income.gold+income.wood+income.crystal>0)log(`Королевство «${k.name}» получило доход: +${income.gold} золота, +${income.wood} древесины, +${income.crystal} кристаллов.`);
  if(!tutorialActive()&&!storyGrace())runKingdomAI(k);
 });
 if(!tutorialActive()&&!storyGrace()){randomEvent();adventureDay();}syncPlayerKingdom();state.day++;diplomacyExpireTruces();weeklyMuster();for(const r of state.roster){r.points=daily(r.id);restMana(r)}state.moves=daily(state.hero);state.roster[state.activeIndex].pos=state.playerPos;state.roster[state.activeIndex].troops=state.troops;state.roster[state.activeIndex].hp=state.playerHp;actionNode=null;render();if(storyActive())storyCheckpoint();if(!storyGrace())encounterEnemy(true);
}
// A save is decoded and checked before it can replace a running game.
function decodeGameSave(raw){
 const saved=typeof raw==='string'?JSON.parse(raw):JSON.parse(JSON.stringify(raw));
 const data=saved?.map?validateMapData(saved.map):null;
 const candidate=saved?.state||saved;
 if(!candidate||typeof candidate!=='object'||Array.isArray(candidate)||!candidate.nodes||typeof candidate.nodes!=='object'||Array.isArray(candidate.nodes))throw Error('Некорректная партия');
 const nodes=data?.nodes||NODES,cols=data?.grid.columns||GRID_COLS,rows=data?.grid.rows||GRID_ROWS;
 const ids=new Set(nodes.map(n=>n.id));
 const validPos=id=>typeof id==='string'&&(ids.has(id)||(/^@\d+$/.test(id)&&Number(id.slice(1))<cols*rows));
 if(!HEROES.some(h=>h.id===candidate.hero)||!validPos(candidate.playerPos))throw Error('Неизвестный герой или позиция');
 for(const key of ['day','gold','wood','crystal','troops','playerHp','moves']){
  if(!Number.isFinite(candidate[key])||candidate[key]<0)throw Error('Некорректное поле '+key);
 }
 if(!Number.isInteger(candidate.day)||candidate.day<1||candidate.troops<1)throw Error('Некорректный день или армия');
 if(candidate.roster!=null){
  if(!Array.isArray(candidate.roster)||!candidate.roster.length||candidate.roster.length>HERO_LIMIT||!candidate.roster.every(r=>r&&HEROES.some(h=>h.id===r.id)&&validPos(r.pos)&&Number.isFinite(r.troops)&&r.troops>=1))throw Error('Некорректные герои');
  const i=candidate.activeIndex??0;if(!Number.isInteger(i)||i<0||i>=candidate.roster.length)throw Error('Некорректный активный герой');
 }
 if(candidate.kingdoms!=null&&(!Array.isArray(candidate.kingdoms)||candidate.kingdoms.some(k=>!k||!ids.has(k.capitalId)||typeof k.id!=='string')))throw Error('Некорректные королевства');
 if(candidate.playerCapitalId&&!ids.has(candidate.playerCapitalId))throw Error('Столица отсутствует');
 if(candidate.story&&!storyChapters[candidate.story.chapter])throw Error('Глава кампании отсутствует');
 for(const n of nodes)if(candidate.nodes[n.id]!=null&&(typeof candidate.nodes[n.id]!=='object'||Array.isArray(candidate.nodes[n.id])))throw Error('Некорректное владение');
 return {state:candidate,map:data};
}
function savedGameFor(key){
 for(const slot of [key,key+'.backup']){
  try{const raw=localStorage.getItem(slot);if(raw)return {save:decodeGameSave(raw),backup:slot!==key}}catch(e){}
 }
 return null;
}
function writeGameSave(key){
 if(!state||battle||marching)throw Error('Сначала заверши действие');
 if(state.roster?.[state.activeIndex])Object.assign(state.roster[state.activeIndex],{pos:state.playerPos,troops:state.troops,hp:state.playerHp});
 syncPlayerKingdom();state.terrain=[...mapTerrain];
 const raw=JSON.stringify({state,map:mapData()});
 let prior=null;try{const v=localStorage.getItem(key);if(v){decodeGameSave(v);prior=v}}catch(e){}
 localStorage.setItem(key,raw);
 // setItem is atomic; a full quota must not delete the last primary save.
 if(prior&&prior!==raw)try{localStorage.setItem(key+'.backup',prior)}catch(e){console.warn('Georgrand: backup storage unavailable')}
}
function saveGame(){
 if(battle||marching){showToast('Сначала заверши бой или переход.');return false}
 try{writeGameSave(storyActive()?STORY_SAVE:'georgrand10');showToast('Сохранение записано в этом браузере.');return true}catch(e){showToast('Не удалось записать сохранение.');return false}
}
function loadGame(remoteSave=null,remoteOnly=false){
 if(battle||marching){showToast('Сначала заверши бой или переход.');return false}
 let decoded,backup=false;
 try{
  if(remoteOnly||remoteSave&&typeof remoteSave==='object'&&Object.hasOwn(remoteSave,'state'))decoded=decodeGameSave(remoteSave);
  else{const record=savedGameFor(storyActive()?STORY_SAVE:'georgrand10');if(!record){showToast('Исправное сохранение не найдено.');return false}decoded=record.save;backup=record.backup}
 }catch(e){showToast('Сохранение повреждено. Текущая партия не изменена.');return false}
 const previous={state,NODES,mapTerrain,worldSettings,currentMapName,cols:GRID_COLS,rows:GRID_ROWS,selectedHero,actionNode,plan,editorMode};
 const wasGame=$('gameScreen').classList.contains('active');
 try{
  state=decoded.state;const data=decoded.map;
  if(data){NODES=JSON.parse(JSON.stringify(data.nodes));NODES.filter(n=>n.type==='town').forEach((n,i)=>{if(!PEOPLES[n.people])n.people=i%6});setMapDimensions(data.grid.columns,data.grid.rows);mapTerrain=Array.isArray(data.terrain)&&data.terrain.length===GRID_COLS*GRID_ROWS?data.terrain.map(t=>Object.hasOwn(TERRAIN,t)?t:'plain'):Array(GRID_COLS*GRID_ROWS).fill('plain');worldSettings={...worldSettings,...(data.settings||{})};currentMapName=typeof data.name==='string'?data.name.slice(0,40):'Моя карта'}
  else{NODES=JSON.parse(JSON.stringify(NODES));mapTerrain=[...mapTerrain];currentMapName='Моя карта';if(Array.isArray(state.terrain)&&state.terrain.length===mapTerrain.length)mapTerrain=state.terrain.map(t=>Object.hasOwn(TERRAIN,t)?t:'plain')}
  $('mapNameInput').value=currentMapName;selectedHero=heroById(state.hero);state.roster=state.roster||[{id:state.hero,pos:state.playerPos,troops:state.troops,hp:state.playerHp,artifacts:[]}];state.activeIndex=state.activeIndex||0;
  if(!state.kingdoms?.length){setupKingdoms()}else{state.playerKingdomId=state.playerKingdomId||state.kingdoms[0].id;state.playerCapitalId=state.playerCapitalId||state.kingdoms[0].capitalId;const pk=playerKingdom();if(!pk)throw Error('Королевство игрока отсутствует');state.gold=pk.gold;state.wood=pk.wood;state.crystal=pk.crystal}
  editorMode=false;actionNode=null;settleMap();diplomacyInit();startJourney(false);
  document.body.classList.remove('gg-menu','gg-setup');$('heroSelect').classList.remove('active');$('gameScreen').classList.add('active');$('resources').hidden=false;$('gameTools').hidden=false;
  render();requestAnimationFrame(centerHero);log('Сохранение загружено.');showToast(backup?'Основное сохранение повреждено. Восстановлена резервная копия.':'Партия восстановлена.');return true;
 }catch(e){
  ({state,NODES,mapTerrain,worldSettings,currentMapName,selectedHero,actionNode,plan,editorMode}=previous);
  setMapDimensions(previous.cols,previous.rows);$('mapNameInput').value=currentMapName;
  if(wasGame&&state){try{render();centerHero()}catch(err){console.warn('Georgrand: restoration redraw',err)}}
  else{$('gameScreen').classList.remove('active');$('heroSelect').classList.add('active');$('resources').hidden=true;$('gameTools').hidden=true;mainMenu()}
  console.warn('Georgrand: save rejected',e);showToast('Не удалось загрузить сохранение. Текущая партия не изменена.');return false;
 }
}
function help(){showToast('Перетаскивай карту мышью или пальцем. Используй +/− или колесо для масштаба. У каждого королевства есть своя столица, цвет, казна и армия. Каждый день фракции получают доход, нанимают бойцов и борются за шахты. В редакторе можно создавать собственные карты.')}
$('startGame').onclick=newGame;$('endDay').onclick=endDay;$('saveBtn').onclick=saveGame;$('loadBtn').onclick=loadGame;$('mapHelp').onclick=help;
$('editorToggle').onclick=toggleEditor;$('generateWorld').onclick=generateWorld;$('connectMode').onclick=toggleConnectMode;$('editorPanToggle').onclick=toggleEditorPanMode;$('deleteMapNode').onclick=deleteSelectedMapNode;
$('saveMap').onclick=saveMap;$('exportMap').onclick=exportMap;$('clearMap').onclick=clearMap;
$('importMap').onchange=e=>importMapFile(e.target.files&&e.target.files[0]);
$('mapNameInput').oninput=e=>{currentMapName=e.target.value.slice(0,40)};
$('zoomIn').onclick=()=>zoomAt(1.2,$('mapCanvas').getBoundingClientRect().left+$('mapCanvas').clientWidth/2,$('mapCanvas').getBoundingClientRect().top+$('mapCanvas').clientHeight/2);
$('zoomOut').onclick=()=>zoomAt(1/1.2,$('mapCanvas').getBoundingClientRect().left+$('mapCanvas').clientWidth/2,$('mapCanvas').getBoundingClientRect().top+$('mapCanvas').clientHeight/2);
$('zoomFit').onclick=fitMap;
$('mapPerspective').onclick=setMapPerspective;
$('mapCanvas').addEventListener('wheel',e=>{e.preventDefault();zoomAt(e.deltaY<0?1.12:1/1.12,e.clientX,e.clientY)},{passive:false});
const mapPointers=new Map();
let suppressMapClick=false;
const mapSurface=$('mapCanvas');
const pinchData=()=>{
 const [a,b]=mapPointers.values();return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)};
};
mapSurface.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;
 const node=e.target.closest('.map-node'),drawing=editorMode&&!editorPanMode;
 if(!mapPointers.size)suppressMapClick=false;
 if((drawing&&(node||e.target.closest('.terrain-cell')))||(node&&e.pointerType!=='touch'))return;
 if(drawing&&mapPointers.size)return;
 mapPointers.set(e.pointerId,{x:e.clientX,y:e.clientY,node});
 if(!node)mapSurface.setPointerCapture(e.pointerId);
 if(mapPointers.size===1)panPointer={id:e.pointerId,x:e.clientX,y:e.clientY,px:mapPanX,py:mapPanY,moved:false,node};
 else if(mapPointers.size===2){suppressMapClick=true;if(panPointer)panPointer.moved=true}
});
mapSurface.addEventListener('pointermove',e=>{
 if(!mapPointers.has(e.pointerId))return;
 const old=mapPointers.size===2?pinchData():null;
 const point=mapPointers.get(e.pointerId);point.x=e.clientX;point.y=e.clientY;
 if(old){
  const now=pinchData();
  if(old.d>0&&now.d>0){zoomAt(now.d/old.d,old.x,old.y);mapPanX+=now.x-old.x;mapPanY+=now.y-old.y;applyMapTransform()}
  mapSurface.classList.add('panning');return;
 }
 if(mapPointers.size!==1||!panPointer||panPointer.id!==e.pointerId)return;
 const dx=e.clientX-panPointer.x,dy=e.clientY-panPointer.y;
 if(Math.hypot(dx,dy)>(e.pointerType==='touch'?8:3))panPointer.moved=true;
 if(panPointer.moved){suppressMapClick=true;mapPanX=panPointer.px+dx;mapPanY=panPointer.py+dy;applyMapTransform();mapSurface.classList.add('panning')}
});
function finishMapPointer(e,cancel=false){
 if(!mapPointers.has(e.pointerId))return;
 const single=mapPointers.size===1;
 mapPointers.delete(e.pointerId);
 if(single&&!cancel&&panPointer&&!panPointer.moved&&!panPointer.node&&(!editorMode||!editorPanMode))tapMap(e);
 if(mapPointers.size===1){
  const [id,p]=mapPointers.entries().next().value;
  panPointer={id,x:p.x,y:p.y,px:mapPanX,py:mapPanY,moved:true,node:p.node};
 }else if(!mapPointers.size){panPointer=null;mapSurface.classList.remove('panning')}
}
mapSurface.addEventListener('pointerup',e=>finishMapPointer(e));
mapSurface.addEventListener('pointercancel',e=>finishMapPointer(e,true));
mapSurface.addEventListener('click',e=>{
 if(suppressMapClick&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation();suppressMapClick=false}
},true);
window.addEventListener('resize',()=>{if($('gameScreen').classList.contains('active'))editorMode?fitMap():followHero()});
$('transferBtn').onclick=transferTroops;
$('attackBtn').onclick=playerAttack;$('spellBtn').onclick=castSpell;$('defendBtn').onclick=defend;$('retreatBtn').onclick=()=>{if(!battle||battle.busy||actor().enemy)return;$('battleModal').classList.remove('open');state.playerPos=state.playerCapitalId||'town';state.moves=0;state.playerHp=75;syncPlayerKingdom();log('Герой отступил в столицу, сохранив остатки армии.');battle=null;actionNode=null;render();followHero()};
$('mapNameInput').value=currentMapName;
if(typeof document!=='undefined'){
 document.addEventListener('load',event=>{if((event.target?.classList?.contains('start-illustration')||event.target?.classList?.contains('hero-portrait-image')))event.target.classList.add('loaded')},true);
 document.addEventListener('error',event=>{if((event.target?.classList?.contains('start-illustration')||event.target?.classList?.contains('hero-portrait-image')))event.target.classList.remove('loaded')},true);
}
registerMotionControls();
renderHeroCards();


// assets/atlas.js
// Local map artwork. Seeded details stay fixed between turns.
function paintAtlas(){
 try{
  if(window.georgrandLite||typeof Path2D==='undefined')return paintLiteAtlas();
  if(paintMapAtlas()!==false)return true;
 }catch(e){console.warn('Georgrand: simplified terrain',e)}
 try{return paintLiteAtlas()}
 catch(e){$('atlas').dataset.key='';console.warn('Georgrand: terrain fallback',e);return false}
}
function layoutAtlas(){
 const box=$('mapCanvas');
 const b=mapBounds(),iso=isometricMap(),world=$('mapWorld');
 box.style.aspectRatio=b.w+'/'+b.h;
 box.classList.toggle('isometric',iso);
 world.classList.toggle('mini',mapZoom<.46);
 world.style.setProperty('--pin',Math.min(2.35,Math.max(.68,(mapZoom < .46 ? .78 : 1)/mapZoom)));
 const x=box.clientWidth-b.w*mapZoom,y=box.clientHeight-b.h*mapZoom;
 mapPanX=x>=0?x/2:Math.min(0,Math.max(x,mapPanX));
 mapPanY=y>=0?y/2:Math.min(0,Math.max(y,mapPanY));
 world.style.transform=iso?`matrix(${mapZoom},${mapZoom*.5},${-mapZoom},${mapZoom*.5},${mapPanX+WORLD_H*mapZoom},${mapPanY})`:`translate(${mapPanX}px,${mapPanY}px) scale(${mapZoom})`;
 $('mapZoomLabel').textContent=Math.round(mapZoom*100)+'%';
 $('mapPerspective').textContent=iso?'Вид 3/4':'Вид сверху';
 $('mapPerspective').setAttribute('aria-pressed',String(iso));$('mapPerspective').hidden=editorMode;
}
function centerHero(){
 const p=getNode(state.playerPos);if(!p)return;
 mapZoom=Math.max($('mapCanvas').clientWidth<560?(isometricMap()?.46:.54):(isometricMap()?.74:.645),mapFitScale());
 const focus=mapFocus(p);mapPanX=focus.x;mapPanY=focus.y;
 applyMapTransform();
}
$('locate').onclick=centerHero;
$('kingdomTab').onclick=()=>{renderDiplomacy();$('kingdomDialog').showModal()};
$('closeKingdoms').onclick=()=>$('kingdomDialog').close();
$('resume').onclick=loadGame;
$('mapHelp').onclick=()=>$('guide').showModal();
$('closeGuide').onclick=()=>$('guide').close();
document.addEventListener('click',e=>{
 const menu=$('menu');
 if(!menu.contains(e.target)||e.target.closest('button'))menu.open=false;
});

$('exitEditor').onclick=toggleEditor;


// assets/journey.js
// Adventure map: one logical square is 100 world pixels.
const costs={plain:2,road:1,swamp:4,snow:3,cave:3};
function terrainCost(i,known){const t=mapTerrain[i];return (t==='water'&&known&&state.roster[state.activeIndex].ship?2:costs[t])+(known&&state.weather==='Дождь'&&t==='swamp'?1:0)}
const daily=id=>{
 const r=state?.roster.find(x=>x.id===id);
 return (id==='shoroh'?16:14)+(r?modifiers(r).stride:0);
};
const col=i=>i%GRID_COLS,row=i=>Math.floor(i/GRID_COLS);
const cellAt=(x,y)=>x<0||x>=GRID_COLS||y<0||y>=GRID_ROWS?-1:y*GRID_COLS+x;
const square=n=>cellAt(clamp(Math.floor(n.x*GRID_COLS/100),0,GRID_COLS-1),clamp(Math.floor(n.y*GRID_ROWS/100),0,GRID_ROWS-1));
const center=i=>({x:(col(i)+.5)*100/GRID_COLS,y:(row(i)+.5)*100/GRID_ROWS});
const here=()=>square(getNode(state.playerPos));
const landmark=i=>NODES.find(n=>square(n)===i);
const traversable=i=>i>=0&&Number.isFinite(costs[mapTerrain[i]]);
let plan=null;
function fieldNode(id){
 if(!/^@\d+$/.test(id))return;
 const i=Number(id.slice(1));
 return {...center(i),id,name:TERRAIN[mapTerrain[i]]?.label+' · '+(col(i)+1)+', '+(row(i)+1),type:'field'};
}
function ridgeTerrain(x,y){
 if(x===21&&y>=3&&y<=6||x===5&&y>=12&&y<=15)return 'road';
 if(y===9+Math.round(1.6*Math.sin(x/3))&&![3,8,13,19,24].includes(x))return 'water';
 if((y===12&&x>=3&&x<=13)||(x===3&&y>=6&&y<=12)||(x===8&&y>=7&&y<=12)||(y===4&&x>=9&&x<=23))return 'road';
 if((x+y*3)%17===0||((x-6)**2+(y-15)**2<5)||((x-20)**2+(y-6)**2<7))return 'forest';
 if(y===1&&x<10||x===17&&y>8&&y<15||y===16&&x>19)return 'mountain';
 if(y<=2)return 'snow';
 if((x-11)**2+(y-8)**2<6)return 'swamp';
 return 'plain';
}
function whiteRidge(){
 setMapDimensions(28,18);
 mapTerrain=Array.from({length:504},(_,i)=>ridgeTerrain(col(i),row(i)));
}
function settleMap(connect=false){
 const used=new Set();
 for(const n of NODES){
  let i=square(n);
  if(used.has(i)){
   const origin=i;
   const dist=k=>(col(k)-col(origin))**2+(row(k)-row(origin))**2;
   i=mapTerrain.map((_,j)=>j).filter(j=>!used.has(j)).sort((a,b)=>dist(a)-dist(b))[0];
  }
  if(i===undefined)throw Error('Для всех объектов не хватает клеток.');
  used.add(i);Object.assign(n,center(i));
  if(!traversable(i))mapTerrain[i]='plain';
 }
 // Only generated worlds: bridge isolated islands to their nearest connected neighbour.
 if(connect){
  const linked=[square(NODES[0])];
  for(const n of NODES.slice(1)){
   const i=square(n);
   const dist=j=>Math.abs(col(j)-col(i))+Math.abs(row(j)-row(i));
   let j=linked.slice().sort((a,b)=>dist(a)-dist(b))[0];
   if(!findPath(j,i,false)){
    while(j!==i){
     j+=col(j)!==col(i)?Math.sign(col(i)-col(j)):GRID_COLS*Math.sign(row(i)-row(j));
     if(!traversable(j))mapTerrain[j]='road';
    }
   }
   linked.push(i);
  }
 }
}
function startJourney(fresh){
 plan=null;actionNode=null;
 if(fresh||state.explored?.length!==mapTerrain.length){
  state.explored=mapTerrain.map(()=>false);
  for(const r of state.roster){r.points=daily(r.id);delete r.goal}
  state.moves=daily(state.hero);
 }
}
function uncover(i,r=state.roster[state.activeIndex]){
 const radius=8+modifiers(r).sight;
 for(let y=-radius;y<=radius;y++)for(let x=-radius;x<=radius;x++){
  const j=cellAt(col(i)+x,row(i)+y);
  if(j>=0&&x*x+y*y<=radius*radius)state.explored[j]=true;
 }
}
// A* with diagonal corner checks and terrain-dependent entry costs.
function findPath(from,to,known=true){
 if(!Number.isFinite(terrainCost(to,known)))return null;
 const queue=[[from,0]],dist=mapTerrain.map(()=>Infinity),prev=[];
 const score=(i,d)=>d+Math.max(Math.abs(col(i)-col(to)),Math.abs(row(i)-row(to)));
 function push(v){let i=queue.length;queue.push(v);while(i){const p=(i-1)>>1;if(queue[p][1]<=v[1])break;queue[i]=queue[p];i=p}queue[i]=v}
 function pop(){const a=queue[0],z=queue.pop();if(queue.length){let i=0;while(i*2+1<queue.length){let j=i*2+1;if(j+1<queue.length&&queue[j+1][1]<queue[j][1])j++;if(queue[j][1]>=z[1])break;queue[i]=queue[j];i=j}queue[i]=z}return a}
 queue[0][1]=score(from,0);
 dist[from]=0;
 while(queue.length){
  const [i,priority]=pop();if(priority!==score(i,dist[i]))continue;
  if(i===to){
   const steps=[];
   for(let j=i;j!==from;j=prev[j])steps.push({i:j,total:dist[j]});
   return steps.reverse();
  }
  if(known&&i!==from){
   const n=landmark(i),d=n&&state.nodes[n.id];
   if(hostileCommanderAt(i)||d&&((!d.owner&&d.guard>0)||(d.owner&&!isPlayerOwner(d.owner)&&diplomacyCanAttack(state.playerKingdomId,d.owner))))continue;
  }
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   const x=col(i),y=row(i),j=cellAt(x+dx,y+dy);
   if(!Number.isFinite(terrainCost(j,known))||known&&!state.explored[j])continue;
   if(dx&&dy&&(!Number.isFinite(terrainCost(cellAt(x+dx,y),known))||!Number.isFinite(terrainCost(cellAt(x,y+dy),known))))continue;
   const entry=terrainCost(j,known);
   const onRoad=mapTerrain[i]==='road'&&mapTerrain[j]==='road';
   const value=dist[i]+entry+(dx&&dy&&!onRoad?Math.max(1,Math.floor(entry/2)):0);
   if(value<dist[j]){prev[j]=i;dist[j]=value;push([j,score(j,value)])}
  }
 }
 return null;
}
function routeButton(title,fn,primary=false){
 const b=document.createElement('button');b.textContent=title;b.onclick=fn;
 if(primary)b.className='primary';
 $('actionButtons').append(b);
}
function inspectCell(i,allowTravel=true){
 if(editorMode||i<0||state.won||state.lost)return;
 if(allowTravel&&plan?.goal===i&&plan.steps[0]?.total<=state.moves){travel();return}
 plan=null;actionNode=null;
 const r=state.roster[state.activeIndex];
 delete r.goal;
 if(i===here()){actionNode=landmark(i)?.id||null;render();return}
 const visible=state.explored[i],n=visible&&landmark(i);
 const steps=visible&&findPath(here(),i);
 $('actionButtons').replaceChildren();
 $('actionTitle').textContent=visible?(n?.name||fieldNode('@'+i).name):'Неизведанные земли';
 if(!steps){
  $('actionText').textContent=!visible?'Подойди ближе, чтобы разведать эти земли.':!traversable(i)?'Здесь нельзя пройти. Выбери другую клетку.':'Путь закрыт. Разведай обход или победи охрану.';
 }else{
  plan={goal:i,steps};r.goal=i;
  const total=steps.at(-1).total;
  $('actionText').textContent=(n&&state.nodes[n.id].guard?'Охрана · '+state.nodes[n.id].guard+'   ':'')+'Путь · '+total+' очк.   Осталось · '+state.moves+'. '+(total>state.moves?'Серые метки — на следующие дни.':'');
  if(steps[0].total<=state.moves)routeButton(total<=state.moves?'Идти':'Идти до привала',travel,true);
  else $('actionText').textContent+=' Заверши день для продолжения.';
 }
 if(n?.type==='town'&&isPlayerOwner(state.nodes[n.id]?.owner))routeButton('Открыть город',()=>openCity(n.id));
 routeButton('Отмена',()=>{plan=null;delete r.goal;render()});
 drawRoutes();
}
let marching=false;
const shortMotion=()=>motionReduced();
async function travel(){
 if(!plan||marching||battle||!state)return;
 const {steps,goal}=plan;
 const today=steps.filter(s=>s.total<=state.moves);
 if(!today.length)return;
 let last={i:here(),total:0},n=landmark(last.i);
 const token=$('heroToken'),r=state.roster[state.activeIndex];
 marching=true;
 $('gameScreen').inert=true;$('gameTools').inert=true;
 token.classList.add('traveller','walking');
 $('actionButtons').replaceChildren();
 $('actionTitle').textContent='В пути';
 try{
  let spent=0;
  for(const step of today){
   const a=center(here()),b=center(step.i);
   r.facing=riderDirection(col(step.i)-col(here()),row(step.i)-row(here()),r.facing);
   riderSprite(token,riderRace(),r.facing,state.hero);
   token.classList.toggle('west',b.x<a.x);
   const duration=shortMotion()?0:(a.x!==b.x&&a.y!==b.y?360:270);
   const start=performance.now(),ox=mapPanX,oy=mapPanY;
   const focus=mapFocus(b),tx=focus.x,ty=focus.y;
   await new Promise((done,fail)=>{
    let finished=false,timer;
    function frame(t){
     if(finished)return;
     try{
     const f=duration&&!shortMotion()?Math.min(1,Math.max(0,(t-start)/duration)):1;
     token.style.left=(a.x+(b.x-a.x)*f)+'%';token.style.top=(a.y+(b.y-a.y)*f)+'%';
     mapPanX=ox+(tx-ox)*f;mapPanY=oy+(ty-oy)*f;
     applyMapTransform();
     if(f===1){finished=true;if(timer!=null)clearTimeout(timer);done()}else requestAnimationFrame(frame);
     }catch(error){finished=true;if(timer!=null)clearTimeout(timer);fail(error)}
    }
    if(!duration)frame(start);else{timer=setTimeout(()=>frame(start+duration),duration+500);if(!finished)requestAnimationFrame(frame)}
   });
   state.playerPos=landmark(step.i)?.id||'@'+step.i;
   state.moves-=step.total-spent;spent=step.total;
   r.pos=state.playerPos;r.points=state.moves;last=step;n=landmark(step.i);
   uncover(step.i);
   plan.steps=steps.filter(s=>s.total>spent).map(s=>({i:s.i,total:s.total-spent}));
   $('mapStatus').textContent='Движение · '+state.moves+' / '+daily(state.hero);
   $('actionText').textContent=getNode(state.playerPos).name+' · осталось '+state.moves+' очк.';
   drawRoutes();
   if(hostileCommanderAt(step.i)){last=step;n=landmark(step.i);break}
  }
  if(last.i===goal)delete r.goal;
  actionNode=n?.id||null;
  log('Переход · '+getNode(state.playerPos).name+' (−'+last.total+' очк.)');
 }catch(error){console.warn('Georgrand: travel interrupted',error);showToast('Переход прерван. Выбери путь ещё раз.');plan=null;delete r.goal;actionNode=landmark(here())?.id||null}
 finally{
  token.classList.remove('walking','west');marching=false;
  $('gameScreen').inert=false;$('gameTools').inert=false;
  render();followHero();encounterEnemy();
 }
}
function followHero(){
 const p=getNode(state.playerPos);
 const focus=mapFocus(p);mapPanX=focus.x;mapPanY=focus.y;
 applyMapTransform();
}
function tapMap(e){
 const box=$('mapCanvas').getBoundingClientRect(),p=mapScreenToWorld(e.clientX-box.left,e.clientY-box.top);
 const i=cellAt(Math.floor(p.x/100),Math.floor(p.y/100));if(editorMode&&!editorPanMode&&i>=0)editorCellClick(i);else inspectCell(i);
}
function drawRoutes(){
 const canvas=$('fog');
 const scale=Math.max(1,Math.ceil(Math.max(WORLD_W,WORLD_H)/(window.georgrandLite?1100:2400))),w=Math.ceil(WORLD_W/scale),h=Math.ceil(WORLD_H/scale);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;canvas.style.width=WORLD_W+'px';canvas.style.height=WORLD_H+'px'}
 const ctx=canvas.getContext('2d');if(!ctx){$('mapWorld').classList.add('simple-terrain');return}
 ctx.setTransform(1/scale,0,0,1/scale,0,0);ctx.clearRect(0,0,WORLD_W,WORLD_H);
 if(editorMode)return;
 if(window.georgrandLite||typeof Path2D==='undefined'){
  ctx.fillStyle='#172522';
  for(let i=0;i<mapTerrain.length;i++)if(!state.explored[i])ctx.fillRect(col(i)*100,row(i)*100,101,101);
 }else{
 const hidden=new Path2D();
 for(let i=0;i<mapTerrain.length;i++)if(!state.explored[i])hidden.rect(col(i)*100,row(i)*100,100,100);
 ctx.save();ctx.shadowColor='#172623de';ctx.shadowBlur=15/scale;ctx.fillStyle='#172522';ctx.fill(hidden);ctx.restore();
 // A subtle cloudy texture in the unexplored region, not a chessboard.
 ctx.save();ctx.clip(hidden);
 for(let y=0;y<WORLD_H;y+=460)for(let x=0;x<WORLD_W;x+=460){
  const seed=Math.floor(x/460)+Math.floor(y/460)*91,rx=x+mapRand(seed,16)*460,ry=y+mapRand(seed,17)*460;
  const g=ctx.createRadialGradient(rx,ry,0,rx,ry,280);g.addColorStop(0,'#50645623');g.addColorStop(1,'#50645600');
  ctx.fillStyle=g;ctx.fillRect(rx-280,ry-280,560,560);
 }
 ctx.restore();
 }
 if(plan)for(const {i,total} of plan.steps){
  const x=col(i)*100+50,y=row(i)*100+50;
  ctx.strokeStyle='#302b20';ctx.lineWidth=3;
  ctx.fillStyle=total<=state.moves?'#dbbd71':'#b0b3a5';
  ctx.beginPath();ctx.arc(x,y,i===plan.goal?25:8,0,Math.PI*2);ctx.fill();ctx.stroke();
 }
 miniMap();
}
function miniMap(){
 if(!state?.explored||editorMode)return;
 const m=$('miniMap'),ctx=m.getContext('2d'),w=m.width/GRID_COLS,h=m.height/GRID_ROWS;if(!ctx)return;
 const colors=currentStoryMap()?.palette||{water:'#528fa5',forest:'#255642',mountain:'#806f60',road:'#e7ca82',swamp:'#617448',plain:'#9fa96d',snow:'#dde0d7',cave:'#59606e'};
 const borders=state.showTerritory!==false?territoryOwners():[];
 mapTerrain.forEach((t,i)=>{
  ctx.fillStyle=state.explored[i]?colors[t]:'#081b20';
  ctx.fillRect(col(i)*w,row(i)*h,w+1,h+1);
  if(state.explored[i]&&borders[i]){ctx.globalAlpha=.42;ctx.fillStyle=kingdomColor(borders[i]);ctx.fillRect(col(i)*w,row(i)*h,w+1,h+1);ctx.globalAlpha=1}
 });
 for(const n of NODES)if(state.explored[square(n)]){
  ctx.fillStyle=state.nodes[n.id]?.owner?kingdomColor(state.nodes[n.id].owner):'#766f5d';ctx.fillRect(n.x*m.width/100-3,n.y*m.height/100-3,6,6);
 }
 ctx.lineWidth=2;ctx.strokeStyle='#fff5d8';
 const box=$('mapCanvas');
 ctx.beginPath();
 for(const [x,y,index] of [[0,0,0],[box.clientWidth,0,1],[box.clientWidth,box.clientHeight,2],[0,box.clientHeight,3]]){
  const p=mapScreenToWorld(x,y);if(index===0)ctx.moveTo(p.x*w/100,p.y*h/100);else ctx.lineTo(p.x*w/100,p.y*h/100);
 }
 ctx.closePath();ctx.stroke();
 ctx.fillStyle=kingdomColor(state.playerKingdomId);ctx.fillRect(col(here())*w-2,row(here())*h-2,w+4,h+4);
}
$('miniMap').onclick=e=>{
 const r=e.currentTarget.getBoundingClientRect();
 const focus=mapFocus({x:(e.clientX-r.left)/r.width*100,y:(e.clientY-r.top)/r.height*100});mapPanX=focus.x;mapPanY=focus.y;
 applyMapTransform();
};



window.georgrandLoadedParts.push(4);
// GG_MODULE_END
