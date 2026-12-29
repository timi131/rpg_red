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
  d.guard=0;
  if(n.type==='neutral'||n.type==='resource'){
   if(n.type==='neutral')d.found=true;
   state.roster[state.activeIndex].troops=state.troops;
   state.roster[state.activeIndex].hp=state.playerHp;
   syncPlayerKingdom();log('Охрана разбита.');battle=null;actionNode=id;render();return;
  }
  d.owner=state.playerKingdomId;recordConquest(n,oldOwner,d.owner);d.garrison=Math.max(4,h.id==='adelin'?7:5);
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
$('importMap').onchange=async e=>{
 const picker=e.currentTarget;
 picker.disabled=true;
 try{await importMapFile(picker.files?.[0])}
 finally{picker.value='';picker.disabled=false}
};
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

