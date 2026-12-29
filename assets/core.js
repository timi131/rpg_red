// assets/game-1.js

const HEROES=[
 {id:'shoroh',role:'Следопыт',name:'Шорох',title:'Хранитель подземных троп',face:'🐈',skill:'Тайные тропы: +3 к силе в бою и 2 дополнительных очка движения в день.',power:13,spell:'Сумеречный выпад',spellDamage:34},
 {id:'eivel',role:'Хранительница',name:'Эйвель',title:'Последняя весна',face:'🏹',skill:'Дыхание весны: восстанавливает 25 здоровья после первого удара.',power:12,spell:'Корни земли',spellDamage:29},
 {id:'adelin',role:'Властительница',name:'Аделин Вейр',title:'Железная корона',face:'👑',skill:'Королевский приказ: +4 к силе армии и усиленный гарнизон.',power:15,spell:'Королевский гром',spellDamage:32},
 {id:'morveina',role:'Ведьма сумерек',name:'Морвейна',title:'Мать безмолвных',face:'🦇',skill:'Последний зов: после победы возвращает часть потерянных сил.',power:11,spell:'Прах и тени',spellDamage:38},
 {id:'torvald',role:'Рунный кузнец',name:'Торвальд',title:'Кузнец последнего солнца',face:'🔨',skill:'Рунная броня: получает меньше урона от ответных атак.',power:14,spell:'Рунная лавина',spellDamage:30},
 {id:'raimund',race:0,role:'Маршал',name:'Раймунд Крей',title:'Страж Западных Врат',face:'⚔',skill:'Военная выучка: развивает мощь войска и стойкость.',power:14,spell:'Стальной натиск',spellDamage:32},
 {id:'thael',race:2,role:'Лесной дозорный',name:'Таэль',title:'Голос древних троп',face:'🏹',skill:'Исследователь: особые таланты разведки и логистики.',power:12,spell:'Стрела рощи',spellDamage:31},
 {id:'brunna',race:3,role:'Инженер',name:'Брунна',title:'Хозяйка рунных кузниц',face:'⚒',skill:'Мастер укреплений: таланты защиты и экономики.',power:13,spell:'Рунный разлом',spellDamage:31},
 {id:'saira',race:4,role:'Огненный маршал',name:'Сайра',title:'Клинок Алой Горы',face:'🔥',skill:'Школа пламени: таланты силы армии и магии.',power:14,spell:'Удар вулкана',spellDamage:35},
 {id:'varrak',race:4,role:'Пепельный маг',name:'Варрак',title:'Хранитель раскалённых печатей',face:'✦',skill:'Чародей пепла: усиливает магию и пополняет ману.',power:10,spell:'Пожар бездны',spellDamage:39},
 {id:'nereia',race:5,role:'Навигатор',name:'Нерея',title:'Проводница Серебряного моря',face:'☾',skill:'Морская разведка: развивает запас хода и обзор.',power:12,spell:'Серебряная волна',spellDamage:30},
 {id:'maren',race:5,role:'Страж прилива',name:'Марен',title:'Щит Серебряной Гавани',face:'♆',skill:'Защитник: таланты стойкости и восстановления маны.',power:14,spell:'Гнев прилива',spellDamage:32}
];
const nativeHeroRace=h=>h.race??({adelin:0,shoroh:1,morveina:1,eivel:2,torvald:3}[h.id]??0);
const heroPortrait=id=>globalThis.GEORGRAND_PORTRAITS?.[id]||'assets/portrait-'+id+'.jpg?v=4.5.1';

let NODES=[
 {id:'town',name:'Львиный Престол',icon:'🏰',x:12,y:68,type:'town',links:['gold','wood','ruins'],desc:'Твоя столица. Здесь можно пополнить армию.'},
 {id:'gold',name:'Золотая шахта',icon:'⛏️',x:30,y:40,type:'gold',links:['town','ruins','chest','crystal'],guard:5,rate:40,desc:'После захвата приносит 40 золота каждое утро.'},
 {id:'wood',name:'Лесопилка',icon:'🪓',x:48,y:76,type:'wood',links:['town','ruins','enemyroad'],guard:4,rate:2,desc:'После захвата приносит 2 древесины каждое утро.'},
 {id:'crystal',name:'Кристальная шахта',icon:'💎',x:76,y:35,type:'crystal',links:['gold','ruins','enemycamp'],guard:7,rate:1,desc:'После захвата приносит 1 кристалл каждое утро.'},
 {id:'ruins',name:'Камни печати',icon:'🗿',x:50,y:50,type:'ruins',links:['gold','wood','crystal','chest'],guard:5,desc:'Среди древних камней хранится часть истории расколотой короны.'},
 {id:'chest',name:'Старый сундук',icon:'📦',x:35,y:17,type:'chest',links:['gold','ruins'],found:false,desc:'Одноразовая находка. Внутри могут быть золото и кристаллы.'},
 {id:'artifact',name:'Алтарь забытых королей',icon:'🧿',x:60,y:17,type:'artifact',links:['ruins','crystal'],found:false,desc:'На алтаре лежит древний артефакт, усиливающий героя.'},
 {id:'enemyroad',name:'Старая дорога',icon:'🛤️',x:72,y:78,type:'road',links:['wood','enemycamp'],desc:'Дорога к вражескому лагерю.'},
 {id:'enemycamp',name:'Лагерь Чёрного Знамени',icon:'⛺',x:90,y:68,type:'camp',links:['crystal','enemyroad','shrine','crossroads'],desc:'Здесь собираются отряды противника.'},
 {id:'village',name:'Посёлок Серых Холмов',icon:'🏘️',x:8,y:35,type:'village',links:['town','gold','forest'],guard:3,desc:'Небольшое поселение на краю королевства.'},
 {id:'forest',name:'Дремучая чаща',icon:'🌲',x:18,y:88,type:'forest',links:['town','wood','village'],guard:3,desc:'Старая чаща скрывает забытые тропы.'},
 {id:'watchtower',name:'Сторожевая башня',icon:'🗼',x:43,y:8,type:'tower',links:['chest','gold','ruins'],guard:3,desc:'С башни видны дальние дороги Белого Кряжа.'},
 {id:'mountain',name:'Седой перевал',icon:'⛰️',x:66,y:58,type:'mountain',links:['crystal','enemyroad','crossroads'],guard:4,desc:'Узкий горный проход между двумя долинами.'},
 {id:'shrine',name:'Святилище сумерек',icon:'🕯️',x:88,y:18,type:'artifact',links:['artifact','enemycamp'],guard:4,desc:'Здесь можно найти следы древней магии.'},
 {id:'crossroads',name:'Перекрёсток трёх дорог',icon:'🛤️',x:84,y:88,type:'road',links:['enemyroad','enemycamp','mountain'],desc:'Дороги сходятся у восточных холмов.'}
];
const BASE_NODES=JSON.parse(JSON.stringify(NODES));
let GRID_COLS=14,GRID_ROWS=9,WORLD_W=1400,WORLD_H=900,worldSettings={size:'medium',type:'continent',kingdoms:3,players:2};
let mapTerrain=Array(GRID_COLS*GRID_ROWS).fill('plain'),currentMapName='Белый Кряж';
let state=null,selectedHero=HEROES[0],battle=null,actionNode=null,defending=false;
const $=id=>document.getElementById(id);
function showToast(t){$('toast').textContent=t;$('toast').style.display='block';setTimeout(()=>$('toast').style.display='none',2400)}
function log(t){const el=document.createElement('div');el.className='logline';el.textContent=`День ${state.day}: ${t}`;$('log').prepend(el)}
function heroById(id){return HEROES.find(h=>h.id===id)||HEROES[0]}
function renderHeroCards(){
 const container=$('heroCards');container.innerHTML='';
 const buttons=[];
 function refresh(){
  for(const [button,h] of buttons){
   button.classList.toggle('selected',h.id===selectedHero.id);
   button.setAttribute('aria-pressed',String(h.id===selectedHero.id));
  }
  $('heroChoiceSummary').textContent=selectedHero.role+' · '+selectedHero.skill;
 }
 HEROES.forEach(h=>{
  const b=document.createElement('button');b.type='button';b.className='hero-card';
  b.innerHTML='<span class="hero-visual">'+figure(h.id)+'<img alt="" loading="lazy" decoding="async" src="'+heroPortrait(h.id)+'" class="hero-portrait-image"></span><span class="hero-card-copy"><b>'+h.name+'</b><small>'+h.role+' · '+['Люди','Ноктари','Эльфы','Гномы','Игнары','Мариды'][nativeHeroRace(h)]+'</small></span>';
  b.title=['Люди','Ноктари','Эльфы','Гномы','Игнары','Мариды'][nativeHeroRace(h)]+' · '+h.skill;
  b.onclick=()=>{selectedHero=h;refresh()};
  buttons.push([b,h]);container.append(b);
 });
 refresh();
}
const KINGDOM_TEMPLATES=[
 {name:'Львиная Корона',capital:'Львиный Престол',color:'#d9a441'},
 {name:'Сумеречный Союз',capital:'Сумеречная Цитадель',color:'#75a9d8'},
 {name:'Лесные Пределы',capital:'Эйрвуд',color:'#75ad70'},
 {name:'Железные Кланы',capital:'Крепь Камнеград',color:'#a6a9b1'},
 {name:'Багряный Дом',capital:'Багряный Оплот',color:'#d47762'},
 {name:'Серебряные Острова',capital:'Серебряная Гавань',color:'#7dc5c2'}
];
function kingdomById(id){return (state?.kingdoms||[]).find(k=>k.id===id)||null}
function playerKingdom(){return kingdomById(state?.playerKingdomId)}
function isPlayerOwner(owner){return !!owner&&(owner===state?.playerKingdomId||owner==='player')}
function kingdomLabel(owner){const k=kingdomById(owner);return k?k.name:(owner==='player'?'Твоё королевство':owner==='enemy'?'Вражеское королевство':'Нейтральная земля')}
function kingdomColor(owner){return kingdomFlagSpec(owner).accent}
function syncPlayerKingdom(){
 const k=playerKingdom();if(!k)return;
 if(state.roster?.[state.activeIndex]){
  const active=state.roster[state.activeIndex];
  Object.assign(active,{troops:state.troops,hp:state.playerHp,pos:state.playerPos,points:state.moves});maintainRanks(active);
 }
 k.gold=state.gold;k.wood=state.wood;k.crystal=state.crystal;
 k.army=state.roster?.length?state.roster.reduce((sum,r)=>sum+(r.troops||0),0):state.troops;
}
function setupKingdoms(){
 const capitals=NODES.filter(n=>n.type==='town'&&!n.free);
 const capitalList=capitals.length?capitals.slice():[];
 if(capitalList.length<2){
  const fort=getNode('enemycamp');
  if(fort&&!capitalList.some(n=>n.id===fort.id))capitalList.push(fort);
 }
 if(!capitalList.length&&NODES.length)capitalList.push(NODES[0]);
 const factions=capitalList.map((node,index)=>{
  const template=KINGDOM_TEMPLATES[index%KINGDOM_TEMPLATES.length];
  const id=node.kingdomId|| (node.id==='town'?'kingdom_1':`kingdom_${index+1}`);
  node.kingdomId=id;node.kingdomColor=node.kingdomColor||template.color;
  node.kingdomName=node.kingdomName||template.name;
  if(index===0&&!node.kingdomName)node.kingdomName=template.name;
  return {id,name:node.kingdomName,color:node.kingdomColor,capitalId:node.id,ai:index!==0,alive:true,
   gold:index===0?state.gold:180,wood:index===0?state.wood:5,crystal:index===0?state.crystal:2,
   army:index===0?state.troops:10+index*2};
 });
 state.kingdoms=factions;
 state.playerKingdomId=factions[0]?.id||'kingdom_1';
 state.playerCapitalId=factions[0]?.capitalId||'town';
 NODES.forEach(n=>{
  const d=state.nodes[n.id]||(state.nodes[n.id]={owner:null,guard:n.guard||0,garrison:0,found:false});
  const faction=factions.find(k=>k.capitalId===n.id);
  if(n.type==='town'&&n.id!=='town'&&!d.city){
   const c=townData(n);c.level.archery=1;c.stock.archery=growth(c,'archery');
  }
  if(faction){d.owner=faction.id;d.guard=0;d.garrison=faction.ai?6:0}
 });
 syncPlayerKingdom();diplomacyInit();
}
function renderKingdomPanel(){
 const panel=$('kingdomPanel');if(!panel||!state)return;
 panel.innerHTML='';
 (state.kingdoms||[]).forEach(k=>{
  const capital=getNode(k.capitalId);
  const card=document.createElement('div');
  card.className='kingdom-card'+(k.id===state.playerKingdomId?' player':'')+(!k.alive?' fallen':'');
  card.style.setProperty('--kingdom-color',kingdomFlagSpec(k).accent);
  const title=document.createElement('h3');title.textContent=k.name;title.prepend(makeKingdomFlag(k));
  const meta=document.createElement('div');meta.className='kingdom-meta';
  meta.textContent=`${capital?.name||'Столица утрачена'} · ${PEOPLES[nation(capital)].name} · ${k.ai?aiDoctrine(k).name:k.id===state.playerKingdomId?'Твоя фракция':'Другой игрок'}${k.alive?'':' · пало'}`;
  const stats=document.createElement('div');stats.className='kingdom-stats';
  stats.innerHTML=`<span>🪙 ${k.gold}</span><span>🪵 ${k.wood}</span><span>💎 ${k.crystal}</span>`;
  const army=document.createElement('div');army.className='kingdom-army';army.textContent=`⚔️ Армия: ${k.ai?aiTotal(k):k.army} бойцов`;
  card.append(title,meta,stats,army);
  if(k.ai&&k.alive){const intel=document.createElement('div');intel.className='kingdom-doctrine';intel.textContent=aiDoctrine(k).desc;card.append(intel);
   const report=document.createElement('small');report.className='kingdom-report';report.textContent='Героев: '+aiCommanders(k).length+' · '+(k.mission||'Подготовка')+' · Ур. '+(k.level||1);card.append(report)}
  panel.append(card);
 });
 if($('kingdomDialog').open)renderDiplomacy();
}
function newGame(options={}){
 if(typeof online!=='undefined'&&online||marching)return;
 battle=null;$('battleModal').classList.remove('open');
 if(options.story)loadStoryMap(storyChapters[options.story.chapter].map);else loadSavedMapTemplate();assignPeoples();settleMap();
 const startNode=getNode('town')||NODES[0],enemyNode=getNode('enemycamp')||NODES[NODES.length-1];
 state={hero:selectedHero.id,day:1,gold:150,wood:3,crystal:2,troops:8,playerPos:startNode.id,enemyPos:enemyNode.id,enemyStrength:9,moves:2,enemyMoves:1,wall:false,won:false,lost:false,spellUsed:false,enemyTarget:null,activeIndex:0,
  roster:[{id:selectedHero.id,pos:startNode.id,troops:8,hp:100,artifacts:[]}],
  nodes:Object.fromEntries(NODES.map(n=>[n.id,{owner:null,guard:n.guard||0,garrison:0,found:false}])),playerHp:100,terrain:[...mapTerrain]};
 setupKingdoms();state.difficulty=Number($('difficulty').value)||1;startJourney(true);if(options.tutorial)initTutorial();if(options.story)storyInit(options.story);
 document.body.classList.remove('gg-menu','gg-setup');$('heroSelect').classList.remove('active');$('gameScreen').classList.add('active');$('resources').hidden=false;$('gameTools').hidden=false;
 $('log').innerHTML='';log(`${heroById(state.hero).name} начинает путь через ${currentMapName}.`);
 render();setMapDimensions(GRID_COLS,GRID_ROWS);centerHero();
}
function getNode(id){return NODES.find(n=>n.id===id)||fieldNode(id)}
let editorMode=false,editorPanMode=false,selectedEditorNode=null,connectMode=false,pendingLinkNode=null;
let mapZoom=0.72,mapPanX=0,mapPanY=0,panPointer=null;
let mapPerspective=true;
try{mapPerspective=localStorage.getItem('gg.mapPerspective')!=='flat'}catch(e){}
const isometricMap=()=>mapPerspective&&!editorMode;
function projectMap(x,y,iso=isometricMap()){
 return iso?{x:x-y+WORLD_H,y:(x+y)*.5}:{x,y};
}
function unprojectMap(x,y,iso=isometricMap()){
 return iso?{x:y+(x-WORLD_H)*.5,y:y-(x-WORLD_H)*.5}:{x,y};
}
function mapBounds(iso=isometricMap()){
 return iso?{w:WORLD_W+WORLD_H,h:(WORLD_W+WORLD_H)*.5}:{w:WORLD_W,h:WORLD_H};
}
function mapFitScale(){
 const b=mapBounds(),box=$('mapCanvas');
 return Math.max(.001,Math.min(box.clientWidth/b.w,box.clientHeight/b.h));
}
function mapScreenToWorld(x,y){
 return unprojectMap((x-mapPanX)/mapZoom,(y-mapPanY)/mapZoom);
}
function mapFocus(n){
 const p=projectMap(n.x*WORLD_W/100,n.y*WORLD_H/100),box=$('mapCanvas');
 return {x:box.clientWidth/2-p.x*mapZoom,y:box.clientHeight/2-p.y*mapZoom};
}
function setMapPerspective(){
 if(editorMode||marching)return;
 const box=$('mapCanvas'),focus=mapScreenToWorld(box.clientWidth/2,box.clientHeight/2);
 mapPerspective=!mapPerspective;try{localStorage.setItem('gg.mapPerspective',mapPerspective?'iso':'flat')}catch(e){}
 mapZoom=Math.max(mapFitScale(),mapZoom);
 const p=projectMap(focus.x,focus.y);
 mapPanX=box.clientWidth/2-p.x*mapZoom;mapPanY=box.clientHeight/2-p.y*mapZoom;
 render();applyMapTransform();
}
const TERRAIN={cave:{icon:'',label:'Подземные земли'},plain:{icon:'',label:'Равнина'},forest:{icon:'🌲',label:'Лес'},mountain:{icon:'⛰️',label:'Горы'},water:{icon:'🌊',label:'Вода'},road:{icon:'🛤️',label:'Дорога'},swamp:{icon:'☘️',label:'Болото'},snow:{icon:'❄️',label:'Снег'}};
const OBJECTS={
 gold:{name:'Золотая шахта',icon:'⛏️',guard:5,rate:40,desc:'После захвата приносит 40 золота каждое утро.'},
 wood:{name:'Лесопилка',icon:'🪓',guard:4,rate:2,desc:'После захвата приносит 2 древесины каждое утро.'},
 crystal:{name:'Кристальная шахта',icon:'💎',guard:7,rate:1,desc:'После захвата приносит 1 кристалл каждое утро.'},
 chest:{name:'Старый сундук',icon:'📦',guard:0,desc:'Одноразовая находка с ресурсами.'},
 artifact:{name:'Алтарь артефактов',icon:'🧿',guard:4,desc:'Здесь можно найти древний артефакт.'},
 ruins:{name:'Древние руины',icon:'🗿',guard:5,desc:'Забытое место, хранящее тайны.'},
 village:{name:'Посёлок',icon:'🏘️',guard:3,desc:'Небольшое поселение.'},
 tower:{name:'Сторожевая башня',icon:'🗼',guard:3,desc:'Башня наблюдения.'},
 camp:{name:'Лагерь стражи',icon:'⛺',guard:8,desc:'Опасный лагерь вражеских отрядов.'},
 town:{name:'Город',icon:'🏰',guard:0,desc:'Город с таверной и казармами.'},
 port:{name:'Пристань',icon:'⛵',guard:0,desc:'Здесь можно снарядить корабль.'},
 quest:{name:'Лагерь картографов',icon:'📜',guard:0,desc:'Исследователи предлагают награду за разведку.'},
 portal:{name:'Магические врата',icon:'🌀',guard:0,desc:'Парный магический портал.'}
};
function loadSavedMapTemplate(){
 const choice=$('scenarioChoice').value||'auto';
 if(choice!=='auto'&&choice!=='ridge'&&loadScenario(choice))return;
 if(choice==='auto')try{
  const raw=localStorage.getItem('georgrandCustomMap');
  if(raw){const data=JSON.parse(raw);if(Array.isArray(data.nodes)&&data.nodes.length>=2){NODES=JSON.parse(JSON.stringify(data.nodes));const cols=data.grid?.columns||14,rows=data.grid?.rows||9;setMapDimensions(cols,rows);mapTerrain=Array.isArray(data.terrain)&&data.terrain.length===GRID_COLS*GRID_ROWS?data.terrain.slice():Array(GRID_COLS*GRID_ROWS).fill('plain');worldSettings={...worldSettings,...(data.settings||{})};currentMapName=(data.name||'Моя карта').slice(0,40);$('mapNameInput').value=currentMapName;return}}
 }catch(e){}
 NODES=JSON.parse(JSON.stringify(BASE_NODES));whiteRidge();addFreeTowns();addAdventureSites(NODES);worldSettings={size:'medium',type:'continent',kingdoms:3,players:2};currentMapName='Белый Кряж';
 $('mapNameInput').value=currentMapName;
}
function setMapDimensions(cols,rows){
 GRID_COLS=Math.max(10,Math.min(144,Math.round(cols)));
 GRID_ROWS=Math.max(7,Math.min(144,Math.round(rows)));
 WORLD_W=GRID_COLS*100;WORLD_H=GRID_ROWS*100;
 $('mapCanvas').style.aspectRatio=WORLD_W+'/'+WORLD_H;
 $('mapWorld').style.width=WORLD_W+'px';$('mapWorld').style.height=WORLD_H+'px';
 $('terrainLayer').style.gridTemplateColumns=`repeat(${GRID_COLS},100px)`;
 $('terrainLayer').style.gridTemplateRows=`repeat(${GRID_ROWS},100px)`;
}
function renderTerrain(){
 const painted=paintAtlas();
 $('mapWorld').classList.toggle('simple-terrain',painted===false);
 const layer=$('terrainLayer');layer.inert=!editorMode;layer.innerHTML='';
 if(mapTerrain.length>1000)return;
 for(let i=0;i<GRID_COLS*GRID_ROWS;i++){
  const cell=document.createElement('button');cell.type='button';cell.className='terrain-cell '+(mapTerrain[i]||'plain')+(!editorMode&&state.explored&&!state.explored[i]?' unexplored-cell':'');
  const t=TERRAIN[mapTerrain[i]]||TERRAIN.plain;cell.innerHTML=`<span aria-hidden="true">${t.icon}</span>`;
  cell.setAttribute('aria-label',`Клетка ${i+1}: ${t.label}`);
  cell.onclick=()=>editorCellClick(i);layer.append(cell);
 }
}
function applyMapTransform(){
 layoutAtlas();miniMap();
}
function fitMap(){
 const box=$('mapCanvas');if(!box)return;
 const b=mapBounds();
 mapZoom=Math.min(1.6,mapFitScale());
 mapPanX=(box.clientWidth-b.w*mapZoom)/2;mapPanY=(box.clientHeight-b.h*mapZoom)/2;
 applyMapTransform();
}
function zoomAt(factor,cx,cy){
 const box=$('mapCanvas').getBoundingClientRect(),x=cx-box.left,y=cy-box.top;
 const wx=(x-mapPanX)/mapZoom,wy=(y-mapPanY)/mapZoom;
 const next=Math.max(mapFitScale(),Math.min(2.2,mapZoom*factor));
 mapZoom=next;mapPanX=x-wx*mapZoom;mapPanY=y-wy*mapZoom;applyMapTransform();
}
function setEditorStatus(message){$('editorStatus').textContent=message}
function toggleEditor(){
 if(storyActive()){showToast('Редактор недоступен в сюжетной кампании.');return}
 if(state.seats){showToast('Редактор доступен в одиночной игре.');return}
 editorMode=!editorMode;$('editorPanel').hidden=!editorMode;
 if(editorMode){$('worldSize').value=worldSettings.size||'medium';$('worldType').value=worldSettings.type||'continent';$('kingdomCount').value=String(worldSettings.kingdoms||3);$('playerCount').value=String(worldSettings.players||2)}
 if(editorMode){for(const r of state.roster)delete r.goal;actionNode=null}
 $('editorToggle').textContent=editorMode?'Закрыть редактор':'Редактор карты';
 document.body.classList.toggle('editing',editorMode);
 $('exitEditor').hidden=!editorMode;
 if(editorMode)fitMap();else centerHero();
 if(!editorMode){connectMode=false;editorPanMode=false;pendingLinkNode=null;$('connectMode').classList.remove('primary');$('editorPanToggle').classList.remove('primary');$('editorPanToggle').textContent='Перемещать карту'}
 setEditorStatus(editorMode?'Режим рисования: выбери кисть и нажимай на клетки карты.':'Редактор закрыт.');
 render();
}


// assets/h3m.js
// Official Heroes III formats, terrain and adventure object records.
// Format reference: HeroWO-js/h3m2json and VCMI's MapFormatH3M.
const h3mTerrainNames=['dirt','desert','grass','snow','swamp','rough','subterranean','lava','water','rock'];
const h3mByteLimit=16*1024*1024;

class H3mReader{
 constructor(bytes){
  this.bytes=bytes;
  this.view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  this.offset=0;
 }
 skip(length){
  if(this.offset+length>this.bytes.length)throw Error('Файл .h3m обрывается.');
  const start=this.offset;
  this.offset+=length;
  return start;
 }
 u8(){return this.view.getUint8(this.skip(1))}
 u16(){return this.view.getUint16(this.skip(2),true)}
 u32(){return this.view.getUint32(this.skip(4),true)}
 string(){
  const length=this.u32(),start=this.skip(length);
  return this.bytes.subarray(start,start+length);
 }
 count(minimumRecordSize){
  const value=this.u32();
  if(value>Math.floor((this.bytes.length-this.offset)/minimumRecordSize))throw Error('Некорректное число записей в .h3m.');
  return value;
 }
}

function readH3mPlayer(reader,ab,sod){
 const canBeHuman=!!reader.u8(),canBeComputer=!!reader.u8();
 reader.skip(1+Number(sod)+(ab?2:1)+1); // Tactics, faction flags and random faction.
 let startingTown=null;
 if(reader.u8()){
  if(ab)reader.skip(2);
  // Match the anchor coordinates used by the JSON importer.
  startingTown={x:reader.u8()+2,y:reader.u8(),z:reader.u8()};
 }
 reader.skip(1); // Random hero flag.
 if(reader.u8()!==255){reader.skip(1);reader.string()}
 if(ab){
  reader.skip(1);
  const count=reader.count(5);
  for(let j=0;j<count;j++){reader.skip(1);reader.string()}
 }
 return canBeHuman||canBeComputer?{canBeHuman,startingTown}:null;
}

function skipH3mConditions(reader,ab){
 const victory=reader.u8(),identifierLength=ab?2:1;
 const victoryBytes=[identifierLength,identifierLength+4,5,5,3,3,3,3,0,0,4];
 if(victory!==255){
  if(victory>=victoryBytes.length)throw Error('Неизвестное условие победы в .h3m.');
  reader.skip(2+victoryBytes[victory]); // Normal victory and AI flags.
 }
 const loss=reader.u8();
 if(loss!==255){
  if(loss>2)throw Error('Неизвестное условие поражения в .h3m.');
  reader.skip(loss===2?2:3);
 }
 if(reader.u8())reader.skip(8); // Team assignments.
}

function skipH3mHeroOverrides(reader){
 if(reader.u8())reader.skip(4); // Experience.
 if(reader.u8())reader.skip(reader.count(2)*2); // Secondary skills.
 if(reader.u8()){
  reader.skip(19*2); // Equipped artifact slots.
  reader.skip(reader.u16()*2); // Backpack.
 }
 if(reader.u8())reader.string();
 reader.skip(1); // Gender.
 if(reader.u8())reader.skip(9); // Known spells.
 if(reader.u8())reader.skip(4); // Primary skills.
}

// Official object classes with no per-instance data after their coordinates.
const h3mEmptyObjects=new Set([
 0,1,2,3,4,7,8,9,10,11,12,13,14,15,21,22,23,27,28,29,30,31,32,
 35,37,38,39,40,41,43,44,45,46,47,48,49,50,51,52,55,56,57,58,60,
 61,63,64,78,80,82,86,94,95,96,97,99,100,101,102,103,104,105,106,107,
 108,109,110,111,112,212,213,221,222,223,224,225,226,227,228,229,230,231
]);
const h3mMonsters=[54,71,72,73,74,75,162,163,164];

function readH3mArmy(reader,ab){
 let count=0;
 for(let i=0;i<7;i++){
  const creature=ab?reader.u16():reader.u8(),quantity=reader.u16();
  if(creature!==(ab?65535:255))count+=quantity;
 }
 return count;
}
function readH3mGuards(reader,ab){
 if(!reader.u8())return 0;
 reader.string();
 const count=reader.u8()?readH3mArmy(reader,ab):0;
 reader.skip(4);
 return count;
}
function skipH3mTown(reader,ab,sod){
 if(ab)reader.skip(4);
 reader.skip(1);
 if(reader.u8())reader.string();
 if(reader.u8())readH3mArmy(reader,ab);
 reader.skip(1);
 reader.skip(reader.u8()?12:1);
 reader.skip(ab?18:9);
 const events=reader.count(82);
 for(let i=0;i<events;i++){reader.string();reader.string();reader.skip(sod?75:74)}
 reader.skip(sod?4:3);
}
function skipH3mHero(reader,ab,sod){
 reader.skip(ab?6:2);
 if(reader.u8())reader.string();
 if(!sod||reader.u8())reader.skip(4);
 if(reader.u8())reader.skip(1);
 if(reader.u8())reader.skip(reader.count(2)*2);
 if(reader.u8())readH3mArmy(reader,ab);
 reader.skip(1);
 if(reader.u8()){
  const length=ab?2:1;
  reader.skip((sod?19:18)*length);
  reader.skip(reader.u16()*length);
 }
 reader.skip(1);
 if(ab){
  if(reader.u8())reader.string();
  reader.skip(1);
  if(!sod)reader.skip(1);
  else{
   if(reader.u8())reader.skip(9);
   if(reader.u8())reader.skip(4);
  }
 }
 reader.skip(16);
}
function skipH3mQuest(reader){
 const type=reader.u8();
 if(!type)return true;
 if(type>9)return false;
 if(type===5||type===6)reader.skip(reader.u8()*(type===5?2:4));
 else reader.skip([0,4,4,4,4,0,0,28,1,1][type]);
 reader.skip(4);
 for(let i=0;i<3;i++)reader.string();
 return true;
}
function readH3mObjectData(reader,kind,subclass,ab,sod){
 if(h3mMonsters.includes(kind)){
  if(ab)reader.skip(4);
  const guard=reader.u16()||12;
  reader.skip(1);
  if(reader.u8()){reader.string();reader.skip(28+(ab?2:1))}
  reader.skip(4);
  return {guard,category:'neutral'};
 }
 if(kind===79||kind===76){
  const guard=readH3mGuards(reader,ab),quantity=reader.u32();
  reader.skip(4);
  return {guard,quantity,category:'resource'};
 }
 if(kind===53||kind===220){
  const ownership=reader.u32();
  if(kind===220||subclass===7){
   const resource=Array.from({length:7},(_,i)=>i).find(i=>ownership&(1<<i))??6;
   return {category:'mine',resource,guard:12};
  }
  return {category:'mine',resource:subclass,owner:ownership};
 }
 if(kind===33||kind===219){
  const owner=reader.u32(),guard=readH3mArmy(reader,ab);
  reader.skip(ab?9:8);
  return owner>=8&&guard?{guard,category:'neutral'}:null;
 }
 if(kind===98||kind===77){skipH3mTown(reader,ab,sod);return {}}
 if([34,62,70].includes(kind)){skipH3mHero(reader,ab,sod);return null}
 if([5,65,66,67,68,69,93].includes(kind)){
  readH3mGuards(reader,ab);
  if(kind===93)reader.skip(4);
  return null;
 }
 if(kind===6||kind===26){
  readH3mGuards(reader,ab);
  reader.skip(42);
  reader.skip(reader.u8()*2);
  reader.skip(reader.u8()*(ab?2:1));
  reader.skip(reader.u8());
  reader.skip(reader.u8()*(ab?4:3));
  reader.skip(kind===26?15:8);
  return null;
 }
 if(kind===215)return skipH3mQuest(reader)?null:undefined;
 if(kind===83){
  if(ab){if(!skipH3mQuest(reader))return undefined}
  else reader.skip(1);
  const reward=reader.u8();
  const bytes=[0,4,4,1,1,5,2,2,ab?2:1,1,ab?4:3][reward];
  if(bytes===undefined)return undefined;
  reader.skip(bytes+2);
  return null;
 }
 if(kind===214){reader.skip(1);if(reader.u8()===255)reader.skip(1);return null}
 if([216,217,218].includes(kind)){
  reader.skip(4);
  if(kind!==218&&!reader.u32())reader.skip(2);
  if(kind!==217)reader.skip(2);
  return null;
 }
 if(kind===59||kind===91){reader.string();reader.skip(4);return null}
 if([17,18,19,20,36,42,87,88,89,90].includes(kind)){reader.skip(4);return null}
 if(kind===81){reader.skip(8);return null}
 if(kind===113){if(ab)reader.skip(4);return null}
 if(h3mEmptyObjects.has(kind)||kind>=114&&kind<=211)return null;
 // Instance records have no length field. Stop instead of guessing the next offset.
 return undefined;
}
function readH3mObjects(reader,ab,sod){
 const templates=[];
 const templateCount=reader.count(46);
 for(let i=0;i<templateCount;i++){
  reader.string();
  reader.skip(6);
  const action=reader.bytes.subarray(reader.offset,reader.offset+6);
  reader.skip(10);
  const kind=reader.u32(),subclass=reader.u32();
  reader.skip(18);
  // Mask rows and bits are reversed relative to the bottom-right anchor.
  let dx=0,dy=0;
  findEntrance: for(let y=0;y<6;y++)for(let x=0;x<8;x++){
   if(action[5-y]&(1<<x)){dx=x;dy=y;break findEntrance}
  }
  templates.push({kind,subclass,dx,dy});
 }
 const objects=[],count=reader.count(12);
 for(let i=0;i<count;i++){
  const x=reader.u8(),y=reader.u8(),z=reader.u8(),template=templates[reader.u32()];
  if(!template)throw Error('Некорректный шаблон объекта в .h3m.');
  reader.skip(5);
  const {kind,subclass,dx,dy}=template;
  const details=readH3mObjectData(reader,kind,subclass,ab,sod);
  if(details===undefined)return {objects,incomplete:true};
  if(details&&z===0)objects.push({class:kind,subclass,x,y,z,index:i,dx,dy,...details});
 }
 return {objects,incomplete:false};
}

function readH3mSurface(bytes){
 const reader=new H3mReader(bytes);
 const format={14:'RoE',21:'AB',28:'SoD'}[reader.u32()];
 if(!format)throw Error('Поддерживаются карты Heroes III RoE, AB и SoD.');
 const ab=format!=='RoE',sod=format==='SoD';
 reader.skip(1); // Playable flag.
 const size=reader.u32(),twoLevels=!!reader.u8();
 if(![36,72,108,144].includes(size))throw Error('Неподдерживаемый размер карты .h3m.');
 const nameBytes=reader.string();
 let name;
 try{name=new TextDecoder('utf-8',{fatal:true}).decode(nameBytes)}
 catch{name=new TextDecoder('windows-1251').decode(nameBytes)}
 reader.string(); // Description.
 reader.skip(ab?2:1); // Difficulty and maximum hero level.
 const players=Array.from({length:8},()=>readH3mPlayer(reader,ab,sod)).filter(Boolean);
 skipH3mConditions(reader,ab);
 reader.skip(ab?20:16); // Allowed hero bitmask.
 if(ab)reader.skip(reader.count(1)); // Reserved campaign heroes.
 if(sod){
  const disposed=reader.u8();
  for(let i=0;i<disposed;i++){reader.skip(2);reader.string();reader.skip(1)}
 }
 reader.skip(31); // Reserved map options.
 if(ab)reader.skip(sod?18:17); // Banned artifacts.
 if(sod)reader.skip(13); // Banned spells and secondary skills.
 const rumors=reader.count(8);
 for(let i=0;i<rumors;i++){reader.string();reader.string()}
 if(sod)for(let i=0;i<156;i++)if(reader.u8())skipH3mHeroOverrides(reader);

 const cells=size*size,start=reader.skip(cells*7*(twoLevels?2:1));
 const overworldTiles=Array.from({length:cells},(_,i)=>{
  const at=start+i*7,terrain=h3mTerrainNames[bytes[at]],road=bytes[at+4];
  if(!terrain||road>3)throw Error('Некорректная клетка местности в .h3m.');
  return {terrain,road};
 });
 const {objects,incomplete}=readH3mObjects(reader,ab,sod);
 for(const {startingTown} of players){
  if(startingTown?.z===0&&!objects.some(obj=>[77,98].includes(obj.class)&&obj.x===startingTown.x&&obj.y===startingTown.y)){
   objects.push({class:98,...startingTown});
  }
 }
 return {_version:2,name,size,format,overworldTiles,players,objects,incomplete};
}

async function readH3mFile(file){
 if(file.size>h3mByteLimit)throw Error('Файл .h3m превышает 16 МБ.');
 const bytes=new Uint8Array(await file.arrayBuffer());
 if(bytes[0]!==31||bytes[1]!==139)return readH3mSurface(bytes);
 if(typeof DecompressionStream!=='function')throw Error('Для открытия сжатых карт .h3m нужен браузер с поддержкой gzip.');
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
 const chunks=[];
 let size=0;
 try{
  while(true){
   const {done,value}=await stream.read();
   if(done)break;
   size+=value.length;
   if(size>h3mByteLimit){
    await stream.cancel();
    throw Error('Распакованная карта превышает 16 МБ.');
   }
   chunks.push(value);
  }
 }finally{stream.releaseLock()}
 const unpacked=new Uint8Array(size);
 let offset=0;
 for(const chunk of chunks){unpacked.set(chunk,offset);offset+=chunk.length}
 return readH3mSurface(unpacked);
}

// assets/game-2.js
function editorCellClick(index){
 if(!editorMode||editorPanMode)return;
 const brush=$('objectBrush').value;
 if(brush!=='none'){
  const col=index%GRID_COLS,row=Math.floor(index/GRID_COLS),x=(col+.5)/GRID_COLS*100,y=(row+.5)/GRID_ROWS*100;
  const occupied=NODES.some(n=>square(n)===index);
  if(occupied||state.roster.some(r=>square(getNode(r.pos))===index)){setEditorStatus('В этой клетке уже есть объект. Выбери свободную клетку.');return}
  const obj=OBJECTS[brush],id='custom_'+Date.now()+'_'+Math.floor(Math.random()*10000);
  const node={id,name:obj.name,icon:obj.icon,x,y,type:brush,links:[],guard:obj.guard||0,rate:obj.rate||0,desc:obj.desc};
  if(brush==='chest'||brush==='artifact')node.found=false;
  if(brush==='town'){node.people=Number($('townRace').value)||0;node.name=KINGDOM_TEMPLATES[node.people].capital;node.free=true;node.guard=6}
  if(NODES.length){const nearest=NODES.reduce((best,n)=>Math.hypot((n.x-x)*14,(n.y-y)*9)<Math.hypot((best.x-x)*14,(best.y-y)*9)?n:best,NODES[0]);node.links.push(nearest.id);nearest.links=nearest.links||[];if(!nearest.links.includes(id))nearest.links.push(id)}
  NODES.push(node);if(!traversable(index))mapTerrain[index]='plain';if(state)state.nodes[id]={owner:null,guard:node.guard,garrison:0,found:false};
  selectedEditorNode=id;setEditorStatus(`Добавлен объект «${obj.name}».`);
 }else{
  const terrain=$('terrainBrush').value;
  if(!costs[terrain]&&(landmark(index)||state.roster.some(r=>square(getNode(r.pos))===index))){
   setEditorStatus('Под героем или объектом нужна проходимая клетка.');return;
  }
  mapTerrain[index]=terrain;
  setEditorStatus(`Клетка ${index+1}: ${TERRAIN[terrain].label}.`);
 }
 if(state)state.terrain=[...mapTerrain];
 render();
}
function editorNodeClick(id){
 if(connectMode){
  if(!pendingLinkNode){pendingLinkNode=id;selectedEditorNode=id;setEditorStatus(`Первая точка: ${getNode(id).name}. Теперь выбери вторую.`);render();return}
  if(pendingLinkNode===id){pendingLinkNode=null;setEditorStatus('Связь отменена. Выбери первую точку снова.');render();return}
  const a=getNode(pendingLinkNode),b=getNode(id);a.links=a.links||[];b.links=b.links||[];
  if(!a.links.includes(id))a.links.push(id);if(!b.links.includes(a.id))b.links.push(a.id);
  setEditorStatus(`Создана дорога: ${a.name} ↔ ${b.name}.`);pendingLinkNode=null;selectedEditorNode=id;render();return;
 }
 selectedEditorNode=id;setEditorStatus(`Выбрана точка «${getNode(id).name}». Для удаления используй кнопку ниже.`);render();
}
function toggleEditorPanMode(){
 editorPanMode=!editorPanMode;$('editorPanToggle').classList.toggle('primary',editorPanMode);
 $('editorPanToggle').textContent=editorPanMode?'Рисовать карту':'Перемещать карту';
 setEditorStatus(editorPanMode?'Режим перемещения: перетаскивай карту мышью или пальцем.':'Режим рисования: нажимай на клетки, чтобы менять местность или ставить объекты.');
}
function toggleConnectMode(){
 connectMode=!connectMode;pendingLinkNode=null;$('connectMode').classList.toggle('primary',connectMode);
 setEditorStatus(connectMode?'Нажми на две точки по очереди, чтобы проложить дорогу между ними.':'Режим соединения выключен.');
}
function deleteSelectedMapNode(){
 if(!selectedEditorNode){setEditorStatus('Сначала выбери точку на карте.');return}
 if(selectedEditorNode==='town'||selectedEditorNode==='enemycamp'){setEditorStatus('Стартовую столицу и вражеский лагерь удалить нельзя.');return}
 const id=selectedEditorNode;
 NODES=NODES.filter(n=>n.id!==id);NODES.forEach(n=>n.links=(n.links||[]).filter(x=>x!==id));
 if(state){delete state.nodes[id];if(state.playerPos===id)state.playerPos='town';if(state.enemyPos===id)state.enemyPos='enemycamp';state.roster.forEach(r=>{if(r.pos===id)r.pos='town'})}
 selectedEditorNode=null;setEditorStatus('Точка удалена.');render();
}
function rand(min,max){return min+Math.random()*(max-min)}
function clamp(v,min,max){return Math.max(min,Math.min(max,v))}
function generateTerrain(cols,rows,type){
 const cells=[];
 const islands=[];
 const count=type==='islands'?Math.min(150,Math.max(4,Math.round(cols*rows/22))):type==='archipelago'?Math.min(200,Math.max(8,Math.round(cols*rows/15))):0;
 for(let i=0;i<count;i++)islands.push({x:rand(1,cols-2),y:rand(1,rows-2),rx:rand(type==='islands'?1.5:0.8,type==='islands'?3.2:2.0),ry:rand(type==='islands'?1.2:0.7,type==='islands'?2.5:1.7)});
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  let land=true;
  if(type==='continent'){
   const nx=(x-(cols-1)/2)/(cols*.48),ny=(y-(rows-1)/2)/(rows*.48);
   land=(nx*nx+ny*ny<1.12)&&Math.random()>.06;
  }else{
   land=islands.some(is=>((x-is.x)/is.rx)**2+((y-is.y)/is.ry)**2<1.15);
  }
  if(!land){cells.push('water');continue}
  const r=Math.random();
  if(type==='continent'&&r<.12)cells.push('mountain');
  else if(r<.25)cells.push('forest');
  else if(r<.31)cells.push('swamp');
  else if(r<.36)cells.push('snow');
  else if(r<.39)cells.push('mountain');
  else cells.push('plain');
 }
 return cells;
}
function connectGeneratedNodes(nodes){
 nodes.forEach(n=>n.links=[]);
 const link=(a,b)=>{if(a.id===b.id)return;if(!a.links.includes(b.id))a.links.push(b.id);if(!b.links.includes(a.id))b.links.push(a.id)};
 const sorted=[...nodes].sort((a,b)=>a.x-b.x);
 for(let i=1;i<sorted.length;i++)link(sorted[i-1],sorted[i]);
 nodes.forEach(n=>{
  const near=nodes.filter(o=>o.id!==n.id).sort((a,b)=>Math.hypot(a.x-n.x,a.y-n.y)-Math.hypot(b.x-n.x,b.y-n.y)).slice(0,2);
  near.forEach(o=>link(n,o));
 });
}
function generateWorld(){
 if(online)return;
 if(state&&!confirm('Создать новый мир? Текущая партия будет перезапущена, а её прогресс сброшен.'))return;
 const size=$('worldSize').value,type=$('worldType').value,kingdoms=clamp(Number($('kingdomCount').value)||3,2,6),players=clamp(Number($('playerCount').value)||2,1,Math.min(4,kingdoms));
 const dims={small:[10,7],medium:[14,9],large:[18,12],huge:[144,144]}[size]||[14,9];
 setMapDimensions(dims[0],dims[1]);worldSettings={size,type,kingdoms,players};
 mapTerrain=generateTerrain(GRID_COLS,GRID_ROWS,type);
 const towns=[],nodes=[];
 const positions=[];
 for(let k=0;k<kingdoms;k++){
  let x,y;
  if(k===0){x=12;y=50}
  else if(k===1){x=88;y=50}
  else {const angle=(-Math.PI/2)+(k-1)*2*Math.PI/(kingdoms-1);x=clamp(50+38*Math.cos(angle),10,90);y=clamp(50+36*Math.sin(angle),12,88)}
  positions.push({x,y});
  const id=k===0?'town':`kingdom_${k+1}`,template=KINGDOM_TEMPLATES[k%KINGDOM_TEMPLATES.length];
  const town={id,kingdomId:`kingdom_${k+1}`,kingdomName:template.name,kingdomColor:template.color,name:template.capital,icon:'🏰',x,y,type:'town',links:[],guard:0,desc:k===0?'Твоя стартовая столица. Здесь можно нанимать героев и войска.':`Столица королевства «${template.name}». Здесь правит самостоятельная фракция.`};
  towns.push(town);nodes.push(town);
 }
 const enemyPos=positions[1]||{x:88,y:50};
 nodes.push({id:'enemycamp',name:'Лагерь Чёрного Знамени',icon:'⛺',x:clamp(enemyPos.x-7,8,92),y:clamp(enemyPos.y+11,8,92),type:'camp',links:[],guard:8,desc:'Лагерь вражеского командира.'});
 let serial=0;
 const addNear=(center,typeKey,offsetX,offsetY)=>{
  const obj=OBJECTS[typeKey];const x=clamp(center.x+offsetX,5,95),y=clamp(center.y+offsetY,7,93);
  nodes.push({id:`gen_${typeKey}_${++serial}`,name:obj.name,icon:obj.icon,x,y,type:typeKey,links:[],guard:obj.guard||0,rate:obj.rate||0,desc:obj.desc,found:false});
 };
 towns.forEach((town,index)=>{
  addNear(town,['gold','wood','crystal'][index%3],-8,12);
  addNear(town,['wood','crystal','gold'][index%3],9,-10);
  if(index>0)addNear(town,'camp',-13,-7);
 });
 const center={x:50,y:50};
 addNear(center,'ruins',-2,2);addNear(center,'artifact',2,-15);addNear(center,'chest',-18,-14);
 addNear({x:50,y:78},'village',-5,0);addNear({x:52,y:20},'tower',5,0);
 // Add a few neutral locations to make exploration worthwhile.
 for(let i=0;i<Math.min(4,kingdoms);i++){
  const a=2*Math.PI*i/Math.min(4,kingdoms);
  addNear({x:50+25*Math.cos(a),y:50+25*Math.sin(a)},i%2?'chest':'ruins',rand(-4,4),rand(-4,4));
 }
 // Столицы и объекты не должны оказаться на водной клетке.
 nodes.forEach(n=>{
  const col=clamp(Math.floor(n.x/100*GRID_COLS),0,GRID_COLS-1);
  const row=clamp(Math.floor(n.y/100*GRID_ROWS),0,GRID_ROWS-1);
  const index=row*GRID_COLS+col;
  if(mapTerrain[index]==='water')mapTerrain[index]='plain';
 });
 if(size==='huge')for(let i=0;i<120;i++)addNear({x:rand(4,96),y:rand(4,96)},['gold','wood','crystal','chest','ruins','village'][i%6],0,0);
 addAdventureSites(nodes);connectGeneratedNodes(nodes);
 NODES=nodes;assignPeoples();settleMap(true);if(size==='huge')createCavern();
 currentMapName=({continent:'Земли Георганда',islands:'Острова Георганда',archipelago:'Архипелаг Георганда'})[type]+' — '+({small:'малый мир',medium:'средний мир',large:'большой мир',huge:'огромный мир'})[size];
 $('mapNameInput').value=currentMapName;
 if(state){
  state={hero:selectedHero.id,day:1,gold:150,wood:3,crystal:2,troops:8,playerPos:'town',enemyPos:'enemycamp',enemyStrength:9,moves:2,enemyMoves:1,wall:false,won:false,lost:false,spellUsed:false,enemyTarget:null,activeIndex:0,roster:[{id:selectedHero.id,pos:'town',troops:8,hp:100,artifacts:[]}],nodes:Object.fromEntries(NODES.map(n=>[n.id,{owner:null,guard:n.guard||0,garrison:0,found:false}])),playerHp:100,terrain:[...mapTerrain]};
  setupKingdoms();startJourney(true);
  $('log').innerHTML='';log(`Создан новый мир: ${currentMapName}. На карте действуют ${state.kingdoms.length} самостоятельных королевств.`);
 }
 selectedEditorNode=null;pendingLinkNode=null;connectMode=false;
 render();fitMap();
 const label={continent:'материк',islands:'острова',archipelago:'архипелаг'}[type];
 $('generatorStatus').textContent=`Готово: ${currentMapName}. ${kingdoms} королевства, ${players} игроков в настройке сценария, ${NODES.length} объектов. Теперь можно редактировать карту вручную.`;
 setEditorStatus(`Сгенерирован мир: ${label}, ${GRID_COLS}×${GRID_ROWS} клеток, ${kingdoms} королевства.`);
}
function mapData(){return {format:'georgrand-map-v1',name:($('mapNameInput').value||'Моя карта').trim().slice(0,40)||'Моя карта',width:WORLD_W,height:WORLD_H,grid:{columns:GRID_COLS,rows:GRID_ROWS},settings:{...worldSettings},terrain:[...mapTerrain],nodes:JSON.parse(JSON.stringify(NODES))}}
function saveMap(){
 currentMapName=mapData().name;localStorage.setItem('georgrandCustomMap',JSON.stringify(mapData()));
 setEditorStatus(`Карта «${currentMapName}» сохранена в этом браузере. Новая партия будет использовать её.`);
}
function exportMap(){
 const data=JSON.stringify(mapData(),null,2),blob=new Blob([data],{type:'application/json'}),url=URL.createObjectURL(blob);
 const a=document.createElement('a');a.href=url;a.download=(mapData().name.replace(/[^а-яА-ЯёЁa-zA-Z0-9_-]+/g,'_')||'georgrand-map')+'.json';a.click();URL.revokeObjectURL(url);
 setEditorStatus('Файл карты экспортирован. Его можно отправить другому игроку.');
}
function validateMapData(data){
 if(!data||!Array.isArray(data.nodes)||data.nodes.length<2||data.nodes.length>500)throw new Error('В карте должно быть от 2 до 500 точек.');
 const cols=Math.max(10,Math.min(144,Math.round(data.grid?.columns||14))),rows=Math.max(7,Math.min(144,Math.round(data.grid?.rows||9)));
 if(data.nodes.length>cols*rows)throw Error('Клеток меньше, чем объектов.');
 data.grid={columns:cols,rows};
 const ids=new Set();
 data.nodes.forEach(n=>{if(!n.id||/^@/.test(n.id)||!n.name||!Number.isFinite(n.x)||!Number.isFinite(n.y)||n.x<0||n.x>100||n.y<0||n.y>100)throw new Error('Некорректные данные одной из точек.');if(ids.has(n.id))throw new Error('В карте повторяются ID точек.');ids.add(n.id)});
 if(!ids.has('town')||!ids.has('enemycamp'))throw new Error('На карте должны быть стартовая столица (ID town) и вражеский лагерь (ID enemycamp).');
 data.nodes.forEach(n=>{n.links=(Array.isArray(n.links)?n.links:[]).filter(id=>ids.has(id))});
 return data;
}
// Read the documented h3m2json v2 export. Imported towns use Georgrand rules.
function adaptHeroesMap(data,addMissingCapitals=false){
 const {size,overworldTiles,objects}=data;
 if(data._version!==2||!['RoE','AB','SoD'].includes(data.format)){
  throw Error('Нужен экспорт h3m2json v2 для RoE, AB или SoD.');
 }
 if(![36,72,108,144].includes(size)||!Array.isArray(overworldTiles)||overworldTiles.length!==size*size||!Array.isArray(objects)){
  throw Error('В файле отсутствует полная карта поверхности.');
 }
 const terrains={dirt:'plain',desert:'plain',grass:'plain',snow:'snow',swamp:'swamp',rough:'plain',
  subterranean:'cave',lava:'plain',water:'water',rock:'mountain'};
 const terrain=overworldTiles.map(tile=>{
  const kind=tile&&Object.hasOwn(terrains,tile.terrain)&&terrains[tile.terrain];
  if(!kind)throw Error('Неизвестная местность в файле Heroes III.');
  return tile.road&&kind!=='water'&&kind!=='mountain'?'road':kind;
 });
 const starts=Object.values(data.players||{}).filter(p=>p?.startingTown?.z===0);
 const preferred=starts.find(p=>p.canBeHuman)||starts[0];
 const towns=[];
 const used=new Set();
 for(const obj of objects){
  if(!obj||![77,98].includes(obj.class)&&obj.group!=='town'||obj.z!==0||!Number.isInteger(obj.x)||!Number.isInteger(obj.y))continue;
  // The exported object anchor is two columns to the right of the town entrance.
  const x=obj.x-2,y=obj.y;
  if(x<0||x>=size||y<0||y>=size)continue;
  const i=y*size+x;
  if(used.has(i)||!Number.isFinite(costs[terrain[i]]))continue;
  used.add(i);
  towns.push({x,y,index:obj.index});
 }
 if(addMissingCapitals&&towns.length<2){
  // Put substitute capitals on the same landmass without modifying the imported cells.
  const land=i=>Number.isFinite(costs[terrain[i]]);
  function region(start,visited){
   const cells=[start];visited.add(start);
   for(const i of cells){
    const x=i%size,y=Math.floor(i/size);
    const near=[x>0?i-1:-1,x<size-1?i+1:-1,y>0?i-size:-1,y<size-1?i+size:-1];
    for(const j of near)if(land(j)&&!visited.has(j)){visited.add(j);cells.push(j)}
   }
   return cells;
  }
  const existing=towns[0];
  let sites=[];
  if(existing)sites=region(existing.y*size+existing.x,new Set());
  else{
   const visited=new Set();
   for(let i=0;i<terrain.length;i++)if(land(i)&&!visited.has(i)){
    const cells=region(i,visited);
    if(cells.length>sites.length)sites=cells;
   }
  }
  if(sites.length>=2){
   const add=i=>towns.push({x:i%size,y:Math.floor(i/size)});
   if(!existing)add(sites[Math.floor(sites.length/4)]);
   const distance=i=>Math.abs(i%size-towns[0].x)+Math.abs(Math.floor(i/size)-towns[0].y);
   let rival=sites[0];
   for(const i of sites)if(distance(i)>distance(rival))rival=i;
   add(rival);
  }
 }
 if(towns.length<2||towns.length>500)throw Error('Не удалось разместить на поверхности от 2 до 500 городов.');
 function isStart(t,p){
  const start=p?.startingTown;
  // h3m2json adjusts startingTown.x to the object anchor.
  return start&&(start.object!=null&&start.object===t.index||start.x===t.x+2&&start.y===t.y);
 }
 const first=towns.findIndex(t=>isStart(t,preferred));
 if(first>0)towns.unshift(...towns.splice(first,1));
 const rival=towns.findIndex((t,i)=>i>0&&starts.some(p=>p!==preferred&&isStart(t,p)));
 if(rival>1)towns.splice(1,0,...towns.splice(rival,1));
 const nodes=towns.map((t,i)=>({
  id:i===0?'town':i===1?'enemycamp':'importtown_'+i,
  name:i===0?'Стартовая столица':i===1?'Вражеская столица':'Город '+(i+1),
  type:'town',icon:'🏰',people:i%6,free:i>1&&!starts.some(p=>isStart(t,p)),
  x:(t.x+.5)*100/size,y:(t.y+.5)*100/size,links:[],desc:'Город на импортированной карте.'
 }));
 if(addMissingCapitals){
  const occupied=new Set(towns.map(t=>t.y*size+t.x));
  const resourceTypes=['wood','crystal','wood','crystal','crystal','crystal','gold'];
  const resourceNames={wood:'древесина',crystal:'кристаллы',gold:'золото'};
  for(const obj of objects){
   if(!obj.category||nodes.length>=500)continue;
   const x=obj.x-obj.dx,y=obj.y-obj.dy,i=y*size+x;
   if(x<0||x>=size||y<0||y>=size||occupied.has(i)||!Number.isFinite(costs[terrain[i]]))continue;
   const material=resourceTypes[obj.resource??obj.subclass]||'gold';
   const type=obj.category==='mine'?material:obj.category;
   const guard=obj.guard||0;
   const amount=obj.quantity?(material==='gold'?obj.quantity*100:obj.quantity):(material==='gold'?500:5);
   const info=type==='resource'?{name:'Ресурсы · '+resourceNames[material],icon:'📦',desc:'Можно забрать: '+amount+'.',loot:{material,amount}}:
    type==='neutral'?{name:'Нейтральный отряд',icon:'⚔️',desc:'Отряд охраняет проход.'}:OBJECTS[type];
   if(!info)continue;
   occupied.add(i);
   nodes.push({...info,id:'h3m_site_'+obj.index,type,guard,importedGuard:true,
    x:(x+.5)*100/size,y:(y+.5)*100/size,links:[]});
  }
 }
 return {format:'georgrand-map-v1',name:typeof data.name==='string'?data.name.replace(/[<>&]/g,''):'Карта Heroes III',
  grid:{columns:size,rows:size},terrain,nodes,settings:{type:'continent',kingdoms:nodes.filter(n=>!n.free).length,players:1}};
}
async function importMapFile(file){
 if(!file)return;
 try{
  const h3m=/\.h3m$/i.test(file.name);
  const input=h3m?await readH3mFile(file):JSON.parse(await file.text());
  const data=validateMapData(Array.isArray(input?.overworldTiles)?adaptHeroesMap(input,h3m):input);NODES=JSON.parse(JSON.stringify(data.nodes));NODES.filter(n=>n.type==='town').forEach((n,i)=>{if(!PEOPLES[n.people])n.people=i%6});
  setMapDimensions(data.grid?.columns||14,data.grid?.rows||9);
  mapTerrain=Array.isArray(data.terrain)&&data.terrain.length===GRID_COLS*GRID_ROWS?data.terrain:Array(GRID_COLS*GRID_ROWS).fill('plain');
  worldSettings={...worldSettings,...(data.settings||{})};
  currentMapName=(data.name||'Импортированная карта').slice(0,40);$('mapNameInput').value=currentMapName;
  if(state){state.nodes=Object.fromEntries(NODES.map(n=>[n.id,{owner:null,guard:n.guard||0,garrison:0,found:false}]));state.playerPos=getNode('town')?'town':NODES[0].id;state.enemyPos=getNode('enemycamp')?'enemycamp':NODES[NODES.length-1].id;state.terrain=[...mapTerrain];settleMap();setupKingdoms();state.roster.forEach(r=>r.pos=state.playerCapitalId);state.playerPos=state.playerCapitalId;startJourney(true)}
  selectedEditorNode=null;saveMap();render();fitMap();setEditorStatus(`Карта «${currentMapName}» импортирована и применена.`+
   (input.incomplete?' Часть объектов пропущена после записи неизвестного типа.':''));
 }catch(err){setEditorStatus('Ошибка импорта: '+err.message)}
}
function clearMap(){
 if(!confirm('Создать чистую карту? Текущая карта останется в сохранениях только если ты уже экспортировал её.'))return;
 NODES=[{id:'town',name:'Стартовый город',icon:'🏰',x:12,y:50,type:'town',links:[],desc:'Стартовая столица.'},{id:'enemycamp',name:'Вражеский лагерь',icon:'⛺',x:88,y:50,type:'camp',links:[],guard:8,desc:'Вражеский лагерь.'}];
 setMapDimensions(14,9);mapTerrain=Array(GRID_COLS*GRID_ROWS).fill('plain');worldSettings={size:'medium',type:'continent',kingdoms:2,players:1};currentMapName='Новая карта';$('mapNameInput').value=currentMapName;
 if(state){state.nodes=Object.fromEntries(NODES.map(n=>[n.id,{owner:null,guard:n.guard||0,garrison:0,found:false}]));state.playerPos='town';state.enemyPos='enemycamp';settleMap();setupKingdoms();state.roster.forEach(r=>r.pos=state.playerCapitalId);state.playerPos=state.playerCapitalId;startJourney(true)}
 requestAnimationFrame(fitMap);selectedEditorNode=null;setEditorStatus('Создана чистая карта. Нарисуй местность и добавь объекты.');render();
}
function render(){
 storyCheck();
 plan=null;
 const active=state.roster[state.activeIndex];
 active.pos=state.playerPos;active.points=state.moves;
 if(!editorMode){for(const r of state.roster)uncover(square(getNode(r.pos)),r);diplomacyVision();}

 const h=heroById(state.hero);if($('heroFace').dataset.hero!==h.id){$('heroFace').dataset.hero=h.id;$('heroFace').innerHTML=figure(h.id)+'<img alt="" class="hero-portrait-image" src="'+heroPortrait(h.id)+'">';}$('heroName').textContent=h.name;$('heroSkill').textContent=h.skill;
 $('gold').textContent=state.gold;$('wood').textContent=state.wood;$('crystal').textContent=state.crystal;$('troops').textContent=state.troops;$('day').textContent=state.day;
 renderRoster();renderKingdomPanel();profileSummary();
 $('landName').textContent=editorMode?'Редактор карты':currentMapName;
 $('mapStatus').textContent=editorMode?NODES.length+' объектов':'Движение · '+state.moves+' / '+daily(state.hero);
 $('mapCanvas').classList.toggle('editor',editorMode);
 $('mapCanvas').dataset.biome=battleEnvironment(mapTerrain[square(getNode(state.playerPos))]).id;
 if(!Number.isInteger(active.goal))plan=null;
 renderTerrain();paintTerritory();drawRoutes();
 $('nodes').replaceChildren();
 NODES.forEach(n=>{
  if(!editorMode&&!state.explored[square(n)])return;
  const d=state.nodes[n.id]||(state.nodes[n.id]={owner:null,guard:n.guard||0,garrison:0,found:false}),b=document.createElement('button');b.className='map-node';b.dataset.nodeId=n.id;b.style.left=n.x+'%';b.style.top=n.y+'%';
  if(state.playerPos===n.id)b.classList.add('player');
  if(state.enemyPos===n.id)b.classList.add('enemy');
  if(isPlayerOwner(d.owner))b.classList.add('owned');else if(d.owner)b.classList.add('enemyOwned');
  if(d.owner)b.style.setProperty('--kingdom-color',kingdomColor(d.owner));
  if(d.guard>0)b.classList.add('guarded');
  b.style.setProperty('--depth',String(Math.round(n.x+n.y)+1));
  b.title=n.name+(n.type==='town'?' · '+PEOPLES[nation(n)].name:'')+(d.owner?' · '+kingdomLabel(d.owner):'');
  b.setAttribute('aria-label',b.title);
  const icon=document.createElement('span'),label=document.createElement('span');
  icon.className='icon';if(renderMapObject(n,icon))b.classList.add('building-pin','map-object');
  if(n.type==='town')b.classList.add('map-town');if(d.found)b.classList.add('map-cleared');
  label.className='place';label.textContent=n.name;
  b.append(icon,label);guardSprite(b,n,d);if(d.owner||n.type==='town')b.append(makeKingdomFlag(d.owner));
  if(editorMode&&selectedEditorNode===n.id)b.style.outline='3px solid #ffe7ad';
  b.onclick=()=>editorMode?editorNodeClick(n.id):ownedTown(n.id)?openCity(n.id):inspectCell(square(n));$('nodes').append(b);
 });
 const p=getNode(state.playerPos)||getNode('town')||NODES[0];$('heroToken').style.left=p.x+'%';$('heroToken').style.top=p.y+'%';riderSprite($('heroToken'),riderRace(),active.facing||'se',h.id);placeKingdomFlag($('heroToken'),playerKingdom());
 const e=getNode(state.enemyPos)||getNode('enemycamp')||NODES[NODES.length-1];$('enemyToken').style.left=e.x+'%';$('enemyToken').style.top=e.y+'%';
 drawEnemyHeroes();drawAlliedHeroes();
 $('heroToken').classList.toggle('traveller',!landmark(here()));
 layoutAtlas();
 $('endDay').disabled=state.won||state.lost;
 $('capitalOpen').disabled=state.won||state.lost||!NODES.some(n=>ownedTown(n.id));
 if(!editorMode&&Number.isInteger(active.goal))inspectCell(active.goal,false);
 else if(actionNode&&getNode(actionNode)&&actionNode===state.playerPos)showNodeAction(actionNode);
 else defaultAction();
 refreshTutorial();refreshStory();statusOnline();if(online)onlineLock();
}


// assets/game-3.js
function defaultAction(){
 $('actionTitle').textContent=getNode(state.playerPos).name;
 $('actionText').textContent=state.moves?'Выбери разведанную клетку. Нажми ещё раз для перехода.':'Заверши день, чтобы восстановить движение.';
 $('actionButtons').replaceChildren();
 if(atTown())routeButton('Открыть город',openCity,true);
 else if(landmark(here()))routeButton('Осмотреть место',()=>inspectCell(here()));
}
function showNodeAction(id){
 const n=getNode(id),d=state.nodes[id],at=state.playerPos===id;
 $('actionTitle').textContent=n.name;
 $('actionText').textContent=n.desc+(isPlayerOwner(d.owner)?` Сейчас под твоим контролем. Гарнизон: ${d.garrison}.`:d.owner?` Территория королевства «${kingdomLabel(d.owner)}». Гарнизон: ${d.garrison}.` :d.guard>0?` Охрана: ${d.guard} отрядов.`:'');
 const box=$('actionButtons');box.innerHTML='';
 const add=(txt,fn,cls='')=>{const b=document.createElement('button');b.textContent=txt;if(cls)b.className=cls;b.onclick=fn;box.append(b)};
 if(at&&d.owner&&!isPlayerOwner(d.owner)&&!diplomacyCanAttack(state.playerKingdomId,d.owner)){ $('actionText').textContent+=' · '+DIP_LABEL[dipRelation(state.playerKingdomId,d.owner).status];add('Дипломатия',()=>$('kingdomTab').onclick(),'primary');return; }
 if(at)adventureActions(n,d,add);
 if(n.type==='town'&&isPlayerOwner(d.owner))add('Открыть город',()=>openCity(n.id),'primary');
 if(at&&n.type==='town'&&!isPlayerOwner(d.owner))add(n.free?'Атаковать город':'Атаковать столицу',()=>startBattle(id),'primary');
 if(at&&n.type==='neutral'&&d.guard)add('Атаковать отряд',()=>startBattle(id),'danger');
 if(at&&n.type==='resource'&&!d.found){
  if(d.guard)add('Победить охрану',()=>startBattle(id),'primary');
  else add('Забрать ресурсы',()=>collectMapResource(n,d),'primary');
 }
 if(at&&n.type==='chest'&&!d.found)add('Открыть сундук',()=>collectChest(id),'primary');
 if(at&&n.type==='artifact'&&d.guard)add('Вступить в бой',()=>startBattle(id),'primary');
 if(at&&n.type==='artifact'&&!d.guard&&!d.found)add('Забрать артефакт',()=>collectArtifact(id),'primary');
 if(at&&['gold','wood','crystal','ruins','village','tower'].includes(n.type)){
  if(!isPlayerOwner(d.owner))add(d.owner?'Отвоевать объект':'Очистить и захватить',()=>{if(n.importedGuard&&!d.owner&&!d.guard){d.owner=state.playerKingdomId;render()}else startBattle(id)},'primary');
  if(isPlayerOwner(d.owner))add('Усилить гарнизон (2 бойца)',()=>reinforce(id));
 }
 if(at&&['forest','mountain'].includes(n.type)&&d.guard)add('Вступить в бой',()=>startBattle(id),'primary');
 if(at&&n.type==='camp'&&!isPlayerOwner(d.owner))add('Атаковать лагерь',()=>startBattle(id),'danger');
}
function collectMapResource(n,d){
 const loot=n.loot;
 if(d.found||d.guard||state.playerPos!==n.id||!loot||!['gold','wood','crystal'].includes(loot.material)||!Number.isSafeInteger(loot.amount)||loot.amount<1)return;
 d.found=true;
 state[loot.material]+=loot.amount;
 syncPlayerKingdom();log(n.name+' · +'+loot.amount);render();
}
function collectChest(id){
 const d=state.nodes[id];if(d.found)return;d.found=true;findRelic();gainXP(40);state.gold+=80;state.crystal+=1;state.wood+=2;log('В сундуке найдены 80 золотых, 2 древесины и кристалл.');actionNode=null;render();showToast('Находка собрана!');
}
function collectArtifact(id){
 const d=state.nodes[id];if(d.found)return;d.found=true;
 const item=findRelic();gainXP(60);actionNode=null;render();showToast('Получено · '+item);
}
const HERO_LIMIT=4,HERO_HIRE_COST=250;
function heroControlAllowed(){
 return !!state&&!battle&&!marching&&!editorMode&&!state.won&&!state.lost&&(!online||(!networkBusy&&state.seat===online.seat));
}
function rosterPosition(r,i){return getNode(i===state.activeIndex?state.playerPos:r.pos)}
function heroMoves(r,i){return i===state.activeIndex?state.moves:(r.points??daily(r.id))}
function rosterButton(r,i,compact=false){
 const h=heroById(r.id),b=document.createElement('button'),p=adventurer(r),active=i===state.activeIndex,moves=heroMoves(r,i);
 b.type='button';b.className='roster-item'+(active?' active':'')+(compact?' compact-roster':'');
 b.setAttribute('aria-pressed',String(active));b.setAttribute('aria-label',h.name+' · уровень '+p.level+' · движение '+moves+' · '+rosterPosition(r,i).name);
 b.title=rosterPosition(r,i).name+' · '+composition(r);
 b.innerHTML='<span class="roster-avatar">'+figure(h.id)+'<img alt="" class="hero-portrait-image" src="'+heroPortrait(h.id)+'"></span><span class="roster-info"><strong>'+h.name+'</strong><small>Ур. '+p.level+' · '+r.troops+' ⚔ · '+moves+' ↗'+(p.points?' · ✦':'')+'</small>'+(compact?'':'<small>'+rosterPosition(r,i).name+'</small>')+'</span>';
 b.disabled=!heroControlAllowed();
 b.onclick=()=>{if(active){centerHero();return}switchHero(i);if(compact)$('mapPanel').scrollIntoView?.({block:'start',behavior:'auto'})};
 return b;
}
function renderRoster(){
 if(!state.roster)return;
 document.querySelector('.roster-tools').hidden=state.roster.length<2;
 const list=$('rosterList'),mobile=$('mobileRoster');list.replaceChildren();mobile.replaceChildren();
 $('rosterCount').textContent=state.roster.length+'/'+HERO_LIMIT;
 mobile.hidden=state.roster.length<2;
 state.roster.forEach((r,i)=>{list.append(rosterButton(r,i));if(state.roster.length>1)mobile.append(rosterButton(r,i,true))});
 const select=$('transferTarget');select.innerHTML='';
 const same=state.roster.map((r,i)=>({r,i})).filter(({r,i})=>i!==state.activeIndex&&square(getNode(r.pos))===here());
 for(const {r,i} of same){const o=document.createElement('option');o.value=i;o.textContent=heroById(r.id).name;select.append(o)}
 const canTransfer=same.length>0&&heroControlAllowed();
 $('transferBtn').disabled=!canTransfer;select.disabled=!canTransfer;
 $('rosterHint').textContent=state.roster.length<2?'Найми ещё героя в таверне.':canTransfer?'Герои встретились: обменяй войска и артефакты.':'Для обмена приведи героев в одну клетку.';
}
function switchHero(index,options={}){
 if(!heroControlAllowed()||!Number.isInteger(index)||index===state.activeIndex)return false;
 const target=state.roster[index];if(!target)return false;
 const previous=state.roster[state.activeIndex];
 Object.assign(previous,{pos:state.playerPos,troops:state.troops,hp:state.playerHp,points:state.moves});
 syncPlayerKingdom();
 if(managedTown())closeCity();
 state.moves=target.points??daily(target.id);state.activeIndex=index;state.hero=target.id;state.playerPos=target.pos;state.troops=target.troops;state.playerHp=target.hp;
 actionNode=null;plan=null;if(!options.quiet)log('Теперь под управлением герой '+heroById(state.hero).name+'.');
 render();centerHero();if(options.encounter!==false)encounterEnemy();return true;
}
function drawAlliedHeroes(){
 if(editorMode)return;
 state.roster.forEach((r,i)=>{
  if(i===state.activeIndex)return;
  const n=getNode(r.pos),cell=square(n),p=center(cell),h=heroById(r.id),overlap=cell===here()||state.roster.some((q,j)=>j<i&&square(getNode(q.pos))===cell);
  const marker=document.createElement('button');marker.type='button';marker.className='map-node allied-hero'+(overlap?' stacked-hero':'');
  marker.style.left=p.x+'%';marker.style.top=p.y+'%';marker.style.setProperty('--hero-offset',((i%3)*24+24)+'px');
  riderSprite(marker,r.originRace??riderRace(),r.facing||'se',r.id);placeKingdomFlag(marker,playerKingdom());
  const label=document.createElement('span');label.className='allied-label';label.textContent=h.name+' · '+heroMoves(r,i);marker.append(label);
  marker.title=h.name+' · '+r.troops+' бойцов · '+heroMoves(r,i)+' движения';marker.setAttribute('aria-label','Переключиться: '+marker.title);
  marker.onclick=()=>switchHero(i);$('nodes').append(marker);
 });
}
function transferTroops(){
 const idx=Number($('transferTarget').value),target=state.roster[idx];
 if(!target||target===state.roster[state.activeIndex]||square(getNode(target.pos))!==here()){showToast('Герои должны находиться в одной клетке.');return}
 openExchange('hero',target.id);
}
function hireHeroCandidates(n){
 if(!n)return [];
 const hired=new Set(state.roster.map(r=>r.id));
 for(const seat of state.seats||[])for(const r of seat.roster||[])if(seat.playerKingdomId!==state.playerKingdomId)hired.add(r.id);
 const free=HEROES.filter(h=>!hired.has(h.id)),race=nation(n),local=free.filter(h=>nativeHeroRace(h)===race);
 const visitors=free.filter(h=>nativeHeroRace(h)!==race);
 const offset=(Math.floor((state.day-1)/7)+NODES.indexOf(n)+visitors.length)%Math.max(1,visitors.length);
 return [...local,...visitors.slice(offset),...visitors.slice(0,offset)].slice(0,4);
}
function hireHeroAllowed(n,id){
 return heroControlAllowed()&&!!n&&!!ownedTown(n.id)&&!!townData(n).level.inn&&state.roster.length<HERO_LIMIT&&state.gold>=HERO_HIRE_COST&&hireHeroCandidates(n).some(h=>h.id===id);
}
function hireHeroById(n,id){
 if(!hireHeroAllowed(n,id))return false;
 const h=heroById(id),race=nativeHeroRace(h),k=nation(n)*3;
 state.gold-=HERO_HIRE_COST;
 const r={id,originRace:race,ranks:[k,k,k,k+1],pos:n.id,troops:4,hp:100,artifacts:[]};
 state.roster.push(r);r.points=daily(id);syncPlayerKingdom();
 log('В таверне города «'+n.name+'» нанят герой '+h.name+' с четырьмя бойцами.');
 return true;
}
function updateHireDetail(){
 const n=managedTown(),id=$('hireHeroSelect').value,h=HEROES.find(h=>h.id===id);
 $('hireDetail').textContent=h?h.title+' · '+heroClass[id].desc+' '+h.skill:'';
 for(const b of $('tavernCards').children)b.setAttribute('aria-pressed',String(b.dataset.hero===id));
 $('hireHeroBtn').textContent='Нанять · '+HERO_HIRE_COST+' зол.';
 $('hireHeroBtn').disabled=!hireHeroAllowed(n,id);
}
function updateHireOptions(){
 const n=managedTown(),select=$('hireHeroSelect'),cards=$('tavernCards'),previous=select.value,candidates=hireHeroCandidates(n);
 select.replaceChildren();cards.replaceChildren();
 $('tavernHeader').textContent='Героев '+state.roster.length+'/'+HERO_LIMIT+' · Местные и странствующие герои · Состав гостей меняется каждую неделю';
 for(const h of candidates){
  const o=document.createElement('option');o.value=h.id;o.textContent=h.name+' — '+h.role;select.append(o);
  const b=document.createElement('button');b.type='button';b.className='tavern-card';b.dataset.hero=h.id;
  b.innerHTML='<span class="tavern-avatar">'+figure(h.id)+'<img alt="" class="hero-portrait-image" src="'+heroPortrait(h.id)+'"></span><span><strong>'+h.name+'</strong><small>'+h.role+' · '+PEOPLES[nativeHeroRace(h)].name+'</small><small>'+h.title+'</small></span>';
  b.onclick=()=>{select.value=h.id;updateHireDetail()};cards.append(b);
 }
 select.value=candidates.some(h=>h.id===previous)?previous:(candidates[0]?.id||'');
 if(state.roster.length>=HERO_LIMIT)$('tavernHeader').textContent='Достигнут предел: '+HERO_LIMIT+' героя.';
 else if(state.gold<HERO_HIRE_COST)$('tavernHeader').textContent+=' · Не хватает '+(HERO_HIRE_COST-state.gold)+' золота.';
 updateHireDetail();
}
$('hireHeroSelect').onchange=updateHireDetail;
function hireHero(){
 const id=$('hireHeroSelect').value,n=managedTown();if(!hireHeroById(n,id)){showToast('Найм недоступен: проверь золото, свободные места и героя.');return}
 render();showTown();$('townNotice').textContent=heroById(id).name+' ожидает в городе. Выбери героя на карте или в панели героев.';
 showToast('Новый герой присоединился к походу.');
}
function reinforce(id){
 if(state.troops<3){showToast('Оставь хотя бы одного бойца в отряде.');return}
 state.troops-=2;state.nodes[id].garrison+=3;syncPlayerKingdom();log(`Гарнизон объекта «${getNode(id).name}» усилен.`);render();
}
function startBattle(id,opts={}){
 if(!state||battle||marching)return false;
 const n=getNode(id),d=state.nodes[id]||{},h=heroById(state.hero);
 if(!n)return false;
 if(!diplomacyCanAttack(state.playerKingdomId,opts.enemyHero?opts.kingdom:d.owner)){showToast('Действует договор. Объяви войну в дипломатии.');return false}
 const defendingKingdom=kingdomById(d.owner);
 let power=opts.enemyHero?(state.enemyStrength||9):(defendingKingdom?Math.max(d.guard||0,Math.ceil((d.garrison||0)/2),defendingKingdom.ai?0:Math.ceil((defendingKingdom.army||0)/5),defendingKingdom.ai?3:6):(d.guard||6));
 if(n.type==='camp'&&!opts.enemyHero)power=10;
 if(n.importedGuard&&!opts.enemyHero&&d.guard&&!d.owner)power=Math.min(35,Math.max(2,Math.ceil(d.guard/2)));
 const rival=opts.enemyHero&&kingdomById(opts.kingdom);
 const commander=rival&&(opts.commander==='deputy'?rival.deputy:rival);
 const artifactBonus=modifiers(state.roster[state.activeIndex]).power;
 battle={node:id,targetOwner:d.owner,enemyHero:!!opts.enemyHero,enemyKingdom:opts.kingdom,enemyCommander:opts.commander,enemyRanks:commander?.ranks?.slice()||(!opts.enemyHero&&defendingKingdom?.ai?(n.type==='town'?(townData(n),d.reserve):d.reserve)?.slice():null),enemyDoctrine:rival?.doctrine||defendingKingdom?.doctrine,enemyName:opts.enemyHero?(rival?rival.name+' · '+(opts.commander==='deputy'?'Разведчик':'Военачальник'):'Вражеский герой'):defendingKingdom?`Армия королевства «${defendingKingdom.name}»`:n.type==='camp'?'Стража Чёрного Знамени':`Стража: ${n.name}`,enemyMax:power*14,enemyHp:power*14,playerMax:100+state.troops*2,playerHp:state.playerHp,playerPower:h.power+Math.floor(state.troops/2)+artifactBonus+(state.roster[state.activeIndex].tempered?4:0),enemyPower:power,neutralCount:n.importedGuard&&!opts.enemyHero&&!d.owner?d.guard:0,spellUsed:false,round:1,enemyType:n.type,terrain:mapTerrain[square(n)]||"plain",realm:n.type==="town"?nation(n):null};
 defending=false;
 $('battleTitle').textContent=`Сражение за ${n.name}`;$('battleIntro').textContent=`${h.name} ведёт отряд против ${battle.enemyName}. Победа позволит захватить объект.`;
 $('playerBattleName').textContent=h.name;$('enemyBattleName').textContent=battle.enemyName;
 $('playerUnitText').textContent=`Бойцы: ${state.troops} · Сила армии: ${battle.playerPower}`;$('enemyUnitText').textContent=opts.enemyHero?`Сила вражеского героя: ${power}`:`Сила охраны: ${power}`;
 $('battleLog').textContent='Выбери приказ для своего отряда.';$('spellBtn').textContent='✨ '+h.spell;$('spellBtn').disabled=false;
 beginSkirmish();$('battleModal').classList.add('open');runEnemyTurn(battle);
}
function updateBattleBars(){
 $('playerHpBar').style.width=Math.max(0,battle.playerHp/battle.playerMax*100)+'%';$('enemyHpBar').style.width=Math.max(0,battle.enemyHp/battle.enemyMax*100)+'%';
 $('playerHpText').textContent=`Здоровье: ${Math.max(0,Math.ceil(battle.playerHp))}/${battle.playerMax}`;$('enemyHpText').textContent=`Здоровье: ${Math.max(0,Math.ceil(battle.enemyHp))}/${battle.enemyMax}`;
}


// assets/figures.js
// Cut-paper figures, all coordinates in a 100 × 100 local frame.
function figure(kind){
 const enemy=kind==='raider'||kind==='hunter';
 const bow=kind==='hunter'||kind==='ranger';
 const cape=({shoroh:'#198580',eivel:'#65932e',adelin:'#18569f',torvald:'#ad632a',morveina:'#843e94',ranger:'#318454',soldier:'#245ea2',hunter:'#873b22',raider:'#be3530'})[kind]||'#287879';
 const trim=enemy?'#f6a36d':'#ffe69b';
 const head=kind==='shoroh'?
 '<path fill="#da954f" d="M29 39L25 7 42 19Q50 16 58 20L74 8 69 38Q54 58 29 39Z"/><path fill="#ffedc2" d="M33 36L46 40 52 35 57 40 66 36Q53 55 33 36Z"/><path d="M42 29v5m18-5v5m-11 4h5"/>':
 enemy?'<path fill="#849657" d="M30 23L17 19 30 36Q51 59 70 38L82 18 68 23Z"/><path fill="ivory" d="M43 44l-2-11 8 10m12 1 5-11 1 9"/><path fill="#575469" d="M27 27Q30 0 54 10Q69 10 72 27L49 24Z"/><path stroke="#ffbc52" d="M42 28l6 2m12-1 6-2"/>':
 '<path fill="#e9b480" d="M32 21H68V34Q54 55 36 40Z"/><path fill="'+(kind==='adelin'?'#df9a44':cape)+'" d="M25 43Q16 18 47 6Q71 9 73 29L50 18Q34 22 36 45Z"/><path d="M47 29v3m14-3v3"/>'+
 (kind==='adelin'?'<path fill="#ffdb68" d="M29 19L26 4 40 13 50 1 58 12 72 4 69 19Z"/>':kind==='torvald'?'<path fill="#a34926" d="M34 33L51 38 68 34 61 51 46 56Z"/>':'');
 const weapon=bow||kind==='eivel'?'<path fill="none" stroke="#ffd280" stroke-width="4" d="M74 18Q107 48 77 78"/><path stroke="#fff1ce" stroke-width="1.5" d="M74 18L64 50 77 78M64 50H99"/>':
 kind==='torvald'||enemy?'<path stroke="#7c4927" stroke-width="6" d="M69 75L84 23"/><path fill="#b6cbd4" d="M71 12L99 19 94 36 67 29Z"/>':
 '<path fill="#deedec" d="M73 56L84 18 92 9 92 23 79 57Z"/><path stroke="#ffc24d" stroke-width="5" d="M66 53L85 59"/>';
 return `<svg class="person" viewBox="0 0 100 100" aria-hidden="true">
 <ellipse cx="50" cy="91" rx="34" ry="7" fill="#0a191e70"/>
 <g stroke="#20202a" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
 <g fill="#493737"><path class="foot" d="M33 64H47L45 91H24L24 85 33 82Z"/><path class="foot back" d="M54 64H66V82L75 86V91H55Z"/></g>
 <g class="torso"><path fill="${cape}" d="M48 39Q13 39 6 81L39 74Z"/>
 <path fill="${cape}" d="M34 39L63 39 77 57 64 60 68 74 27 74Z"/>
 <path fill="${trim}" d="M33 56L64 60V67L32 63Z"/>
 <path fill="#cd9564" d="M65 54Q82 43 81 61L70 63Z"/>
 ${weapon}${head}
 <path fill="${cape}" stroke="${trim}" stroke-width="3" d="M14 51L31 44 45 51Q44 73 30 79Q17 73 14 51Z"/>
 <path fill="${trim}" stroke="none" d="M30 50L36 59 30 71 24 59Z"/></g></g></svg>`;
}
function siteArt(kind){
 let art='';
 if(kind==='town'||kind==='tower'){
  for(const [x,y] of [[37,12],[12,32],[62,32]])art+='<g transform="translate('+x+' '+y+')"><path fill="#e9d3a7" d="M0 54V13H25V54Z"/><path fill="#ac8566" d="M16 54V13H25V54Z"/><path fill="#256681" d="M-5 14L12 -8 30 14Z"/><path stroke="#342c29" stroke-width="4" d="M12 22v10"/></g>';
  art+='<path fill="#b89b73" d="M31 87V51L39 55 50 51 60 55 69 51V87Z"/><path fill="#352c29" d="M41 87V72Q50 57 59 72V87Z"/>';
 }else if(['gold','crystal','ruins','mountain'].includes(kind)){
  art='<path fill="#796a5c" d="M4 80L10 44 32 32 47 13 77 33 95 77Z"/><path fill="#c2b9a6" d="M10 44L32 32 47 13 77 33 54 28 40 47Z"/><path fill="#1d2426" stroke="#b57c43" stroke-width="7" d="M30 80V47H67V80"/><path fill="'+(kind==='crystal'?'#82e6ff':'#ffd05a')+'" d="M62 82L72 60 78 71 92 63 86 83Z"/>';
 }else if(['village','wood','camp'].includes(kind)){
  art='<path fill="#f0ca8e" d="M14 43H84V83H14Z"/><path fill="#923f28" d="M6 47L31 14H72L94 47Z"/><path fill="#6f4029" d="M27 84V60H44V84M56 56H72V69H56Z"/>';
 }else return '';
 return '<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="84" rx="46" ry="10" fill="#13292166"/><g stroke="#3c3229" stroke-width="2.5" stroke-linejoin="round">'+art+'</g></svg>';
}

// assets/motion.js
// Optional 2D motion system. Game state and turn resolution do not depend on art.
const motionAssets={
 infantry:{url:'assets/infantry-motion-5.1.png',target:'field',key:'infantryReady',started:false,ready:false},
 rider:{url:'assets/rider-motion-5.1.png',target:'mapWorld',key:'riderReady',started:false,ready:false}
};
let fastMotion=false;
try{fastMotion=localStorage.getItem('gg.motion')==='fast'}catch(e){}
const activeBattleAnimations=new Set();
function motionReduced(){return fastMotion||!!document.hidden||!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches}
function refreshMotionSettings(){
 document.body?.classList?.toggle('gg-fast-motion',fastMotion);
 for(const id of ['motionToggle','battleMotion']){const el=$(id);if(!el)continue;el.textContent=fastMotion?'⚡ Быстрые ходы':'Анимации: вкл.';el.setAttribute('aria-pressed',String(!fastMotion))}
}
function toggleMotion(){
 fastMotion=!fastMotion;try{localStorage.setItem('gg.motion',fastMotion?'fast':'full')}catch(e){}
 if(fastMotion)stopBattleMotion();
 refreshMotionSettings();
}
function stopBattleMotion(){
 for(const animation of activeBattleAnimations){try{animation.cancel()}catch(e){}}
 activeBattleAnimations.clear();
}
function requestMotionAtlas(name){
 const art=motionAssets[name];if(!art||art.started||typeof Image==='undefined')return;
 art.started=true;
 try{
  const img=new Image();
  img.onload=()=>{art.ready=!!img.naturalWidth&&img.naturalWidth*2===img.naturalHeight;const target=$(art.target);if(target)target.dataset[art.key]=String(art.ready);if(name==='infantry'&&$('bestiaryGrid'))$('bestiaryGrid').dataset.infantryReady=String(art.ready)};
  img.onerror=()=>{art.ready=false;const target=$(art.target);if(target)target.dataset[art.key]='false'};
  img.src=art.url;
 }catch(e){art.ready=false}
}
function motionInfantryRace(u){
 if(!u||u.code==null)return null;
 const s=species(u.code);return s.tier===1?s.race:null;
}
function battleMotionArt(cell){return cell?.querySelector?.('.battle-figure')||cell}
function battleStance(cell,stance){if(cell)cell.dataset.pose=stance}
function battleFacing(u,cell,dx){
 if(!u||!cell||!dx)return;
 u.visualFacing=dx<0?-1:1;cell.style.setProperty('--unit-facing',String(u.visualFacing));cell.dataset.facing=String(u.visualFacing);
}
function decorateBattleMotion(cell,u){
 const race=motionInfantryRace(u);
 const facing=u.visualFacing|| (u.enemy?-1:1);
 styleUnitMotion(cell,u);
 cell.dataset.facing=String(facing);cell.dataset.pose=u.guard?'guard':'idle';
 cell.style.setProperty('--unit-facing',String(facing));cell.style.setProperty('--motion-phase',((u.at%7)*-.31)+'s');
 if(race!=null){cell.classList.add('motion-infantry');cell.style.setProperty('--infantry-row',(race*20)+'%');requestMotionAtlas('infantry')}
 if(u.guard)cell.classList.add('unit-guarding');
}
function motionRiderSpec(slot,direction){
 if(slot<0||slot>=6||direction==='n'||direction==='s')return null;
 return {row:slot*20,mirror:['w','sw','nw'].includes(direction)?-1:1};
}
function registerMotionControls(){
 for(const id of ['motionToggle','battleMotion'])if($(id))$(id).onclick=toggleMotion;
 refreshMotionSettings();
 if($('battleGridToggle'))$('battleGridToggle').onclick=toggleBattlefieldGrid;setBattlefieldGrid();
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopBattleMotion()});
}

// assets/unit-motion.js
// Georgrand 5.2 — hand-authored motion profiles, independent of stats and turn rules.
// Race order and tier order follow enlistCode. Each row describes an individual unit.
// [name of action, movement, attack, duration(ms), lift(px), swing(deg), reach, recoil, effect]
const unitMotionTable=[
 [
  ['Копейный выпад','step','thrust',270,3,7,.54,4,'steel'],
  ['Арбалетный выстрел','step','crossbow',235,2,3,.18,5,'bolt'],
  ['Удар паладина','heavy','slash',350,4,-18,.48,3,'gold'],
  ['Соколиный бросок','flight','dive',300,24,16,.68,5,'wind'],
  ['Световой посох','float','cast',365,7,5,.24,3,'gold'],
  ['Львиный удар','rush','maul',390,18,-15,.64,3,'gold'],
  ['Бросок грифона','flight','dive',320,22,12,.62,5,'steel']
 ],
 [
  ['Теневой клинок','step','slash',285,4,-24,.52,5,'shadow'],
  ['Лунное заклятие','float','cast',345,8,7,.24,3,'moon'],
  ['Призрачное касание','float','phase',325,10,5,.65,2,'shadow'],
  ['Вороний бросок','flight','dive',245,28,21,.72,7,'moon'],
  ['Похищение сна','float','cast',385,12,-7,.21,2,'shadow'],
  ['Звёздный обвал','float','cast',420,12,-10,.45,2,'moon'],
  ['Рывок лунной змеи','slither','lunge',255,5,-12,.72,4,'moon']
 ],
 [
  ['Удар лозой','step','whip',285,5,-13,.48,6,'leaf'],
  ['Лесная стрела','step','bow',290,3,6,.22,6,'leaf'],
  ['Кошачий прыжок','pounce','pounce',245,12,17,.75,7,'leaf'],
  ['Пикирование совы','flight','dive',270,32,12,.7,5,'wind'],
  ['Шипы терновника','root','cast',375,4,-4,.23,2,'thorn'],
  ['Дыхание дракона','flight','breath',410,23,9,.48,3,'leaf'],
  ['Удар древня','heavy','slam',440,3,-14,.42,2,'leaf']
 ],
 [
  ['Удар щитом','heavy','bash',315,2,9,.47,2,'steel'],
  ['Громовой выстрел','heavy','crossbow',310,1,3,.14,9,'spark'],
  ['Молотобоец','heavy','slam',395,3,-25,.52,2,'spark'],
  ['Горное пикирование','flight','dive',320,22,18,.59,3,'wind'],
  ['Алхимический сосуд','step','throw',335,4,-19,.28,4,'acid'],
  ['Удар титана','heavy','slam',445,2,-33,.51,1,'stone'],
  ['Медный таран','rush','bash',350,2,10,.73,1,'spark']
 ],
 [
  ['Удар саламандры','slither','whip',260,4,14,.58,6,'ember'],
  ['Огненный залп','step','breath',305,5,4,.27,7,'ember'],
  ['Бешеный размах','rush','slash',240,6,-29,.66,6,'ember'],
  ['Огненное пикирование','flight','dive',280,29,25,.75,4,'ember'],
  ['Жало пепла','flight','thrust',260,18,11,.33,5,'acid'],
  ['Лавовый разлом','heavy','slam',430,5,-28,.50,1,'lava'],
  ['Рывок виверны','flight','maul',350,18,20,.62,3,'ember']
 ],
 [
  ['Удар трезубцем','step','thrust',290,5,13,.58,4,'water'],
  ['Песнь сирены','float','cast',350,11,-4,.22,3,'pearl'],
  ['Скольжение ската','glide','phase',295,17,10,.65,4,'water'],
  ['Рывок крылатки','flight','dive',305,20,-14,.64,5,'water'],
  ['Укус медузы','float','whip',345,12,19,.32,4,'acid'],
  ['Удар щупалец','heavy','maul',435,7,-22,.57,1,'pearl'],
  ['Хвост левиафана','slither','whip',390,5,-26,.6,2,'water']
 ]
];
const motionEffectColors={steel:'#dbcab0',bolt:'#efdbac',gold:'#f9d078',wind:'#c2d5db',shadow:'#a68bbf',moon:'#b6c4f6',leaf:'#b5cf89',thorn:'#8cbd68',spark:'#ffbf78',acid:'#c7df75',stone:'#b5a995',ember:'#f9a35a',lava:'#fb7043',water:'#80cedf',pearl:'#bddce1'};
function unitMotionProfile(u){
 const code=typeof u==='number'?u:u?.code;
 const s=code!=null&&Number.isInteger(code)&&code>=0&&code<84?species(code):species(u?.kind==='hunter'?1:enlistCode(3,3));
 const [label,travel,attack,duration,lift,swing,reach,recoil,effect]=unitMotionTable[s.race][s.tier-1];
 return {label,travel,attack,duration,lift,swing,reach,recoil,effect,color:motionEffectColors[effect],race:s.race,tier:s.tier,veteran:s.veteran};
}
const motionTransform=(x=0,y=0,rot=0,sx=1,sy=sx)=>'translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px) rotate('+rot.toFixed(2)+'deg) scale('+sx.toFixed(3)+','+sy.toFixed(3)+')';
function unitMotionSequence(u,action,dx=0,dy=0){
 const p=unitMotionProfile(u),sign=dx<0?-1:1,lift=p.lift,rot=p.swing*sign;
 const t=(x=0,y=0,r=0,sx=1,sy=sx,extra={})=>({...extra,transform:motionTransform(x,y,r,sx,sy)});
 const neutral=t();
 if(action==='march'){
  const flight=['flight','glide','float'].includes(p.travel),heavy=p.travel==='heavy'||p.travel==='root',bounce=p.travel==='pounce'?Math.max(9,lift):flight?lift:heavy?1:Math.min(7,lift);
  const mid=t(dx*.49,dy*.49-bounce,flight?rot*.22:p.travel==='slither'?rot*.22:rot*.10,heavy?1.025:1.04,heavy?.98:1.02);
  const frames=[neutral,t(dx*.19,dy*.19-(heavy?0:bounce*.43),-rot*.12,1,heavy?.98:1),mid,t(dx*.81,dy*.81-bounce*.34,rot*.08),t(dx,dy)];
  return {frames,duration:Math.min(360,Math.round(p.duration*.60)+(flight?70:heavy?38:0))};
 }
 if(action==='guard')return {frames:[neutral,t(0,Math.max(2,Math.min(lift*.35,5)),-rot*.18,1.04,.91),neutral],duration:Math.round(p.duration*.62)};
 if(action==='hit')return {frames:[neutral,t(sign*p.recoil,Math.min(5,lift*.22),rot*.19,.98,.95),neutral],duration:Math.round(125+p.duration*.32)};
 if(action==='fallen')return {frames:[neutral,t(sign*p.recoil,4,sign*(14+Math.abs(rot)*.6),.96,.97,{opacity:.78}),t(sign*p.recoil*.7,10,sign*24,.80,.72,{opacity:0})],duration:Math.round(180+p.duration*.45)};
 const shot=action==='shoot'||action==='cast',kind=action==='cast'?'cast':p.attack;
 const reach=shot?0:Math.min(.73,p.reach),ax=dx*reach,ay=dy*reach;
 const wind=t(-sign*Math.min(9,3+Math.abs(rot)*.12),Math.min(3,lift*.17),-rot*.55,.95,1.04);
 let frames;
 switch(kind){
  case 'thrust':case 'lunge':frames=[neutral,wind,t(ax,ay-Math.min(4,lift),rot*.55,1.05,.98),t(ax*.50,ay*.5,rot*.25),neutral];break;
  case 'slash':case 'whip':frames=[neutral,t(-sign*4,-Math.min(lift,10),-rot,1.02,1.05),t(ax,ay,rot,1.06,.96),neutral];break;
  case 'slam':case 'bash':frames=[neutral,t(-sign*3,-Math.min(lift+5,16),-rot*.8,.97,1.08),t(ax,ay+3,rot,.99,.88),t(ax*.6,ay,rot*.2,1.06,.97),neutral];break;
  case 'pounce':case 'dive':case 'maul':frames=[neutral,t(-sign*3,3,-rot*.2,1.06,.87),t(ax*.65,ay*.65-Math.min(lift,27),-rot*.45,.98,1.08),t(ax,ay,rot*.53,1.08,.94),neutral];break;
  case 'phase':frames=[neutral,t(0,-lift*.4,rot*.22,.96,1.05,{opacity:.55}),t(ax,ay-lift*.45,-rot*.2,1.08,1.02,{opacity:.86}),neutral];break;
  case 'crossbow':case 'bow':frames=[neutral,t(-sign*3,-1,-rot*.5,.98,1.035),t(-sign*p.recoil,1,rot*.2,.96,.96),neutral];break;
  case 'throw':frames=[neutral,t(-sign*4,-lift,-rot*.7,.95,1.04),t(sign*5,1,rot*.55,1.07,.96),neutral];break;
  case 'breath':frames=[neutral,t(-sign*3,-lift*.35,-rot*.15,.96,1.04),t(shot?sign*4:ax,shot?-2:ay,rot*.2,1.12,.98),neutral];break;
  default:frames=[neutral,t(0,-Math.min(15,lift+5),-rot*.2,1.04,1.08,{filter:'brightness(1.13)'}),t(sign*2,-lift*.35,rot*.4,1.08,1.04,{filter:'brightness(1.23)'}),neutral];break;
 }
 return {frames,duration:shot?Math.round(p.duration*.68):p.duration};
}
function styleUnitMotion(cell,u){
 const p=unitMotionProfile(u);
 cell.dataset.motionKind=p.travel;cell.dataset.motionEffect=p.effect;
 cell.style.setProperty('--motion-color',p.color);
 cell.style.setProperty('--unit-idle-lift',Math.max(1,Math.min(5,p.lift*.2))+'px');
 cell.style.setProperty('--unit-idle-period',(2.15+p.duration/230).toFixed(2)+'s');
 return p;
}
async function animateUnitMotion(el,u,action,dx=0,dy=0,preview=false){
 const seq=unitMotionSequence(u,action,dx,dy);
 await battleAnimation(el,seq.frames,seq.duration,preview);
}
function unitMotionFlash(cell,u,kind='impact'){
 if(!cell||shortMotion())return;
 const p=unitMotionProfile(u),fx=document.createElement('span');
 fx.className='unit-motion-fx fx-'+kind+' fx-'+p.effect;fx.style.setProperty('--fx-color',p.color);
 fx.setAttribute('aria-hidden','true');cell.append(fx);
 const timer=setTimeout(()=>fx.remove?.(),480);
 return {fx,timer};
}
async function previewUnitMotion(card,code,action){
 if(!card||card.dataset.previewBusy==='true')return;
 const stage=card.querySelector('.beast-art'),art=stage?.querySelector('.battle-figure'),button=card.querySelector('.beast-preview');
 if(!art||!button)return;
 card.dataset.previewBusy='true';button.disabled=true;
 try{
  const p=unitMotionProfile(code);const move=action==='march',strike=action==='attack';
  stage.dataset.pose=move?'march':strike?(p.tier===2||p.tier===5?'shoot':'attack'):action;
  if(strike)unitMotionFlash(stage,code,'cast');
  if(move){const seq=unitMotionSequence(code,'march',28,0);await battleAnimation(art,[...seq.frames,...seq.frames.slice(0,-1).reverse()],seq.duration*2,true)}
  else{
   const ranged=strike&&[2,5].includes(p.tier);await animateUnitMotion(art,code,ranged?'shoot':action,strike?46:10,0,true);
   if(ranged&&!document.hidden&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
    const shot=document.createElement('span');shot.className='beast-projectile projectile-'+p.effect;shot.style.setProperty('--shot-color',p.color);stage.append(shot);
    try{await battleAnimation(shot,[{transform:'translateX(0)',opacity:1},{transform:'translateX(64px)',opacity:0}],240,true)}finally{shot.remove?.()}
   }
  }
 }finally{stage.dataset.pose='idle';button.disabled=false;card.dataset.previewBusy='false'}
}

// assets/battlefield.js
// Georgrand 5.3 — battlefield presentation only. The first 45 children always
// remain the original interactive hexes; scenery never becomes a path obstacle.
const battlefieldArt={
 terrain:{url:'assets/battle-terrain-5.3.jpg',key:'terrainArt',status:null},
 siege:{url:'assets/battle-sieges-5.3.jpg',key:'siegeArt',status:null},
 walls:{url:'assets/battle-walls-5.3.png',key:'wallArt',status:null}
};
const battlefieldAtmosphere={
 meadow:'dust',forest:'mist',mountain:'dust',snow:'snow',marsh:'mist',cave:'embers'
};
const siegeHexes=[6,15,24,33,42];
let battlefieldGrid=true;
try{battlefieldGrid=localStorage.getItem('gg.battle.grid')!=='soft'}catch(e){}
function setBattlefieldGrid(){
 const field=$('field'),btn=$('battleGridToggle');
 if(field)field.dataset.grid=battlefieldGrid?'visible':'soft';
 if(btn){btn.textContent=battlefieldGrid?'Сетка: вкл.':'Сетка: мягкая';btn.setAttribute('aria-pressed',String(battlefieldGrid))}
}
function toggleBattlefieldGrid(){
 battlefieldGrid=!battlefieldGrid;
 try{localStorage.setItem('gg.battle.grid',battlefieldGrid?'visible':'soft')}catch(e){}
 setBattlefieldGrid();
}
function requestBattlefieldArt(name,field){
 const a=battlefieldArt[name];if(!a||!field)return;
 if(a.status!==null){field.dataset[a.key]=a.status==='ready'?'true':'false';return}
 if(typeof Image==='undefined')return;
 a.status='loading';field.dataset[a.key]='false';
 try{
  const img=new Image();
  img.onload=()=>{a.status=img.naturalWidth>0&&img.naturalHeight>0?'ready':'failed';const target=$('field');if(target)target.dataset[a.key]=String(a.status==='ready')};
  img.onerror=()=>{a.status='failed';const target=$('field');if(target)target.dataset[a.key]='false'};
  img.src=a.url;
 }catch(e){a.status='failed'}
}
function siegeTileState(s,i){
 if(!s||!siegeHexes.includes(i))return null;
 if(s.ladderAt===i)return 'ladder';
 if(!s.walls.includes(i)||i===24&&s.gateOpen)return 'rubble';
 if(i===24)return 'gate';
 return (s.wallHP?.[i]??2)<2?'damaged':'wall';
}
const siegeSpriteSlot={wall:0,damaged:1,gate:2,rubble:3,tower:4,ladder:5};
function siegeSprite(kind){
 const slot=siegeSpriteSlot[kind],el=document.createElement('span');
 el.className='siege-sprite sprite-'+kind;el.setAttribute('aria-hidden','true');
 el.style.setProperty('--wall-x',(slot%3)*50+'%');
 el.style.setProperty('--wall-y',Math.floor(slot/3)*100+'%');
 return el;
}
function applyBattlefieldPresentation(field,current){
 if(!field||!current)return;
 field.dataset.weather=battlefieldAtmosphere[field.dataset.biome]||'dust';
 field.dataset.fortress=current.siege?'true':'false';
 setBattlefieldGrid();
 if(current.siege){requestBattlefieldArt('siege',field);requestBattlefieldArt('walls',field)}else requestBattlefieldArt('terrain',field);
 const atmosphere=document.createElement('div');atmosphere.className='battle-atmosphere';atmosphere.setAttribute('aria-hidden','true');field.append(atmosphere);
}
function paintSiegeStructures(field,s){
 if(!s)return;
 // Reuse logical cell indices, even if a wall has been breached or ladder added.
 for(const i of siegeHexes){
  const cell=field.children[i],kind=siegeTileState(s,i);if(!cell||!kind)continue;
  cell.dataset.structure=kind;
  const hp=s.wallHP?.[i]??2,closed=kind==='gate'||kind==='wall'||kind==='damaged';
  if(closed){
   cell.classList.add('siege-wall');cell.dataset.wallHp=String(kind==='gate'?(s.gateHP??1):hp);
   if(kind==='damaged')cell.classList.add('wall-damaged');
   cell.title=(kind==='gate'?'Главные ворота':'Стена крепости')+' · прочность '+(kind==='gate'?(s.gateHP??1):hp);
   cell.setAttribute('aria-label',cell.title);
   // An illustration-ready CSS rule hides fallback glyph text, not the whole button.
   const label=document.createElement('span');label.className='siege-fallback';label.textContent=kind==='gate'?'Ворота':'▥';
   cell.textContent='';cell.append(label);
  }else if(kind==='ladder'){
   cell.classList.add('ladder-bridge');
   if(!occupant(i)){cell.title='Штурмовая лестница · проход открыт';cell.setAttribute('aria-label',cell.title);cell.textContent='';const label=document.createElement('span');label.className='siege-fallback';label.textContent='╱╱';cell.append(label)}
  }else{
   cell.classList.add('siege-breach');
   if(!occupant(i)){cell.title='Пролом · проход открыт';cell.setAttribute('aria-label',cell.title)}
  }
  cell.append(siegeSprite(kind));
 }
 const scenery=document.createElement('div');scenery.className='siege-scenery';scenery.setAttribute('aria-hidden','true');
 for(let i=0;i<Math.max(0,Math.min(2,s.tower||0));i++){const tower=siegeSprite('tower');tower.classList.add(i===0?'tower-north':'tower-south');scenery.append(tower)}
 field.append(scenery);
 if(s.ladderMode)s.walls.forEach(i=>field.children[i]?.classList.add('ladder-target'));
}
function battlefieldCenter(field,i){
 const cell=field.children[i];if(!cell)return null;
 // The actual cell positioning is the source of truth for both desktop and mobile.
 const x=(cell.offsetLeft||0)+(cell.offsetWidth||0)*.5,y=(cell.offsetTop||0)+(cell.offsetHeight||0)*.53;
 return {x,y};
}
function battlefieldBurst(field,i,kind){
 const p=battlefieldCenter(field,i);if(!p||shortMotion())return;
 const el=document.createElement('span');el.setAttribute('aria-hidden','true');el.className='battle-burst burst-'+kind;
 el.style.left=p.x+'px';el.style.top=p.y+'px';field.append(el);setTimeout(()=>el.remove?.(),650);
}
async function battlefieldProjectile(field,i,kind){
 if(!field||shortMotion())return;
 const p=battlefieldCenter(field,i);if(!p)return;
 const origin=kind==='tower'?{x:field.clientWidth*.91,y:field.clientHeight*.16}:{x:field.clientWidth*.09,y:field.clientHeight*.86};
 const el=document.createElement('span');el.className='siege-projectile projectile-'+kind;el.setAttribute('aria-hidden','true');
 el.style.left=origin.x+'px';el.style.top=origin.y+'px';field.append(el);
 const dx=p.x-origin.x,dy=p.y-origin.y,arc=kind==='tower'?12:Math.min(64,field.clientHeight*.23);
 try{
  await battleAnimation(el,[{transform:'translate(0,0) scale(.8)'},{transform:'translate('+dx*.52+'px,'+(dy*.52-arc)+'px) scale(1.13)'},{transform:'translate('+dx+'px,'+dy+'px) scale(.85)'}],kind==='tower'?250:390);
  if(el.isConnected&&field.isConnected)battlefieldBurst(field,i,kind);
 }finally{el.remove?.()}
}
function queueBattlefieldEvent(current,i,kind){
 if(!current||shortMotion())return;
 current.visualSiegeEvent={i,kind};
}
function playBattlefieldEvent(field,current){
 const e=current?.visualSiegeEvent;if(!e)return;delete current.visualSiegeEvent;
 if(e.kind==='ram')battlefieldBurst(field,e.i,'ram');
 else void battlefieldProjectile(field,e.i,e.kind);
}

// assets/skirmish.js
// Odd-row hex coordinates and round-based stack initiative.
const boardWidth=9, boardHeight=5;
function neighbours(i){
 const x=i%boardWidth,y=Math.floor(i/boardWidth),d=y%2;
 return [[x-1,y],[x+1,y],[x+d-1,y-1],[x+d,y-1],[x+d-1,y+1],[x+d,y+1]]
  .filter(([a,b])=>a>=0&&a<boardWidth&&b>=0&&b<boardHeight).map(([a,b])=>b*boardWidth+a);
}
const living=()=>battle.units.filter(u=>u.hp>0);
const occupant=i=>living().find(u=>u.at===i);
const actor=()=>battle.units[battle.turn];
const countOf=u=>Math.ceil(u.count*u.hp/u.max);
const stackSpeed=u=>({1:2,2:3,3:2,4:4,5:3,6:3,7:2}[u.tier]||3);
const canShoot=u=>u.ranged&&!neighbours(u.at).some(i=>{
 const v=occupant(i);return v&&v.enemy!==u.enemy;
});
function sortInitiative(){
 battle.units.sort((a,b)=>stackSpeed(b)-stackSpeed(a)||a.deployment-b.deployment);
}
function hexPath(start,goal){
 const queue=[[start]],seen=new Set([start]);
 for(const path of queue){
  for(const j of neighbours(path.at(-1))){
   if(seen.has(j)||wallAt(j))continue;
   if(j===goal)return path.concat(j);
   if(!occupant(j))queue.push(path.concat(j));
   seen.add(j);
  }
 }
 return [];
}
function beginSkirmish(){
 const h=heroById(state.hero);
 const units=[];
 function unit(name,kind,enemy,at,hp,count,ranged=false){
  if(count&&hp>0)units.push({name,kind,enemy,at,hp,max:hp,count,ranged,guard:false});
 }
 const squads=formations(state.roster[state.activeIndex]).slice(0,7);
 const deployed=squads.reduce((sum,g)=>sum+g.size,0);
 const target=getNode(battle.node),town=target.type==='town'&&!battle.enemyHero;
 const defenders=town?nation(target)*3:null;
 const enemyGroups=[];
 if(Array.isArray(battle.enemyRanks)&&battle.enemyRanks.length){
  const counts=new Map();for(const code of battle.enemyRanks)counts.set(code,(counts.get(code)||0)+1);
  enemyGroups.push(...[...counts].sort((a,b)=>b[1]-a[1]||a[0]-b[0]).slice(0,4));
 }
 const foeCount=Math.floor(battle.enemyPower/3);
 const starts=[19,27,1,36,10,28,18,0,9,37,2,11,20,29,38,3,12,21];
 const back=foeCount?Math.floor(battle.enemyHp*.32):0;
 function deploy(name,code,enemy,at,hp,count,leader=false){
  const type=species(code);
  units.push({name,kind:leader?state.hero:'creature',code,enemy,at,hp,max:hp,count,ranged:type.ranged,tier:type.tier,
   guard:false,power:type.power,armor:type.armor});
 }
 squads.forEach(({name,size,code},i)=>{
  const hp=battle.playerHp*size/deployed;
  deploy(i===0?h.name+' · '+name:name,code,false,starts[i],hp,size,i===0);
  if(i===0&&!enemyGroups.length){
   if(town)deploy(PEOPLES[nation(target)].names[0],defenders,true,25,battle.enemyHp-back,battle.enemyPower-foeCount);
   else if(battle.neutralCount)unit('Нейтральный отряд','raider',true,25,battle.enemyHp,battle.neutralCount);
   else unit('Чёрная стража','raider',true,25,battle.enemyHp-back,battle.enemyPower-foeCount);
  }
 });
 if(foeCount&&!enemyGroups.length&&!battle.neutralCount){
  if(town)deploy(PEOPLES[nation(target)].names[1],defenders+1,true,17,back,foeCount);
  else unit('Охотники','hunter',true,17,back,foeCount,true);
 }
 if(enemyGroups.length){
  const total=enemyGroups.reduce((s,[,n])=>s+n,0),positions=[25,17,35,7];
  enemyGroups.forEach(([code,count],i)=>deploy(species(code).name,code,true,positions[i],battle.enemyHp*count/total,count));
 }
 units.forEach((u,i)=>{u.deployment=i});
 Object.assign(battle,{units,turn:0,busy:false});initSiege();sortInitiative();
 $('battleTitle').textContent='Битва · '+getNode(battle.node).name;
 $('battleLog').textContent='Выбери подсвеченную клетку или противника. Соседний враг блокирует стрельбу. Первый удар в ближнем бою может вызвать ответ.';
 paintField();
}
function targetsFor(u){
 return living().filter(v=>v.enemy!==u.enemy).map(v=>({v,path:hexPath(u.at,v.at)}))
 .filter(t=>t.path.length||canShoot(u)).sort((a,b)=>(a.path.length||Infinity)-(b.path.length||Infinity));
}
const battlefieldEnvironments={
 plain:{id:'meadow',name:'Открытая равнина'},forest:{id:'forest',name:'Лесная опушка'},
 mountain:{id:'mountain',name:'Горный перевал'},snow:{id:'snow',name:'Снежная долина'},
 swamp:{id:'marsh',name:'Болотистая низина'},cave:{id:'cave',name:'Подземные земли'}
};
function battleEnvironment(terrain){return battlefieldEnvironments[terrain==='water'?'swamp':terrain]||battlefieldEnvironments.plain}
function paintField(){
 const field=$('field'),u=actor();
 field.replaceChildren();
 const environment=battleEnvironment(battle.terrain);
 field.dataset.biome=environment.id;
 field.dataset.realm=battle.realm==null?'':townArtRace[battle.realm];
 $('battleEnvironment').textContent=environment.name+(battle.siege?' · Осада':'');
 const own=!u.enemy&&!battle.busy;
 const forecast=$('attackForecast');
 paintInitiative();
 forecast.textContent=own?'Наведи курсор на врага или коснись цели для прогноза.':'';
 forecast.hidden=!own;
 let touchTarget=null;
 const siege=battle.siege;$('catapult').hidden=!siege;$('catapult').disabled=!own||!siege||siege.last===battle.round||(!siege.walls.length&&!siege.tower);
 $('initiative').textContent='Раунд '+battle.round+'   ·   '+(u.enemy?'Ход врага':'Твой ход')+'   ·   '+u.name+'  ×'+countOf(u);
 $('bookOpen').textContent='Книга · '+mana(state.roster[state.activeIndex]);
 $('bookOpen').disabled=!own||battle.magicRound===battle.round;
 $('attackBtn').disabled=$('defendBtn').disabled=$('retreatBtn').disabled=!own;
 $('spellBtn').disabled=!own||battle.spellUsed||u.kind!==state.hero;
 $('waitBtn').disabled=!own||u.waitedRound===battle.round;
 $('attackBtn').textContent=canShoot(u)?'Выстрел':!targetsFor(u).length?'Оборона':targetsFor(u)[0]?.path.length>stackSpeed(u)+2?'Сблизиться':'Атаковать';
 for(let i=0;i<boardWidth*boardHeight;i++){
  const cell=document.createElement('button'),v=occupant(i);
  const y=Math.floor(i/boardWidth);
  cell.className='hex';cell.style.left=(i%boardWidth+y%2*.5)*100/9.5+'%';cell.style.top=(y*18.4+1)+'%';
  cell.setAttribute('aria-label','Клетка '+(i+1));
  if(wallAt(i)){cell.classList.add('siege-wall');cell.textContent=i===24?'Ворота':'▥';cell.title='Крепостная стена'}else if(siege&&i%9===5){cell.classList.add('moat')}
  if(v){
   cell.classList.add(v.enemy?'foe':'ally');
   if(v===u)cell.classList.add('acting');
   cell.id='piece'+battle.units.indexOf(v);
   decorateBattleMotion(cell,v);
   cell.innerHTML='<span class="battle-figure">'+(v.code==null?illustratedGuard(v.kind):creature(v.code))+'<span class="battle-frame" aria-hidden="true"></span></span>'+(v.kind===state.hero?'<i class="captain">♛</i>':'')+'<span class="stack">'+(v.guard?'◆ ':'')+countOf(v)+'</span><span class="vital" style="width:'+v.hp/v.max*72+'%"></span>';
   cell.title=v.name+' · '+Math.ceil(v.hp)+' здоровья · '+(v.ranged?'Стрелки':'Ближний бой')+' · Скорость '+stackSpeed(v);
   cell.setAttribute('aria-label',cell.title);
  }else if(own&&!wallAt(i)){
   const distance=hexPath(u.at,i).length-1;
   if(canFlyTo(u,i)||distance>0&&distance<=stackSpeed(u))cell.classList.add('step');
  }
  const preview=own&&v&&v.enemy!==u.enemy&&battle.chant==null&&!battle.abilityMode&&!siege?.catapultMode&&!siege?.ladderMode;
  const describe=()=>{forecast.textContent=forecastText(v,attackForecast(u,v))};
  if(preview){cell.onpointerenter=describe;cell.onfocus=describe}
  cell.onclick=e=>{
   if(!own)return;
   if(preview&&e?.pointerType==='touch'&&touchTarget!==i){touchTarget=i;describe();return}
   orderHex(i);
  };
  field.append(cell);
 }
 updateBattleBars();
 applyBattlefieldPresentation(field,battle);
}
const delayFight=ms=>new Promise(resolve=>setTimeout(resolve,shortMotion()?12:ms));
function piece(u){return battle&&u?$('piece'+battle.units.indexOf(u)):null}
// Animations are decorative. Hidden tabs, reduced-motion, unsupported WebKit or
// cancellation must never prevent combat from progressing.
async function battleAnimation(el,frames,duration,preview=false){
 if((preview?(!!document.hidden||!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches):shortMotion())||!el||typeof el.animate!=='function')return;
 let timer,animation;
 try{
  animation=el.animate(frames,{duration,easing:'ease-in-out'});
  activeBattleAnimations.add(animation);
  await Promise.race([Promise.resolve(animation.finished).catch(()=>{}),new Promise(done=>{timer=setTimeout(done,duration+150)})]);
 }catch(e){/* optional motion */}
 finally{if(timer!=null)clearTimeout(timer);activeBattleAnimations.delete(animation);try{animation?.cancel?.()}catch(e){}}
}
function canFlyTo(u,i){
 if(u.tier!==4||wallAt(i)||occupant(i))return false;
 let edge=[u.at],seen=new Set(edge);
 for(let step=0;step<stackSpeed(u);step++){
  edge=edge.flatMap(neighbours).filter(j=>!seen.has(j)&&seen.add(j));
  if(edge.includes(i))return true;
 }
 return false;
}
async function marchUnit(u,path){
 for(const at of path){
  const el=piece(u),dest=$('field').children[at];
  const dx=(dest?.offsetLeft||0)-(el?.offsetLeft||0),dy=(dest?.offsetTop||0)-(el?.offsetTop||0);
  battleFacing(u,el,dx);battleStance(el,'march');
  const art=battleMotionArt(el);
  await animateUnitMotion(art,u,'march',dx,dy);
  u.at=at;paintField();
  if(stopsInMoat(u,at)){
   u.hp=Math.max(0,u.hp-4);paintField();break;
  }
 }
}
function strikeDamage(u,v,spell,shot,reply,roll){
 const h=heroById(state.hero);
 let amount=spell?h.spellDamage+modifiers(state.roster[state.activeIndex]).magic+(state.roster[state.activeIndex].runes?10:0)+(h.id==='shoroh'?4:0):(u.enemy?battle.enemyPower*1.9:battle.playerPower*1.45)*(shot?.75:u.ranged?.55:1)*(.7+.3*countOf(u)/u.count);
 if(!spell&&u.enemy&&battle.enemyRanks?.length)amount*=Math.min(1,.5+u.count/battle.enemyRanks.length);
 if(!spell)amount*=(u.power||1)*(1-(v.armor||0)/100);
 if(u.enemy)amount*=1-modifiers(state.roster[state.activeIndex]).ward/100;
 if(!spell){
  if(u.tier===6)amount*=1.18;
  if(u.tier===7&&u.hp<u.max*.6)amount*=1.3;
  if(v.tier===1)amount*=.92;
  amount*=roll;
 }
 if(reply)amount*=.6;
 if(v.stone)amount*=typeof v.stone==='number'?v.stone:.5;
 if(u.gust)amount*=typeof u.gust==='number'?u.gust:1.4;
 if(v.guard)amount*=.5;
 if(u.enemy&&h.id==='torvald')amount*=.68;
 return Math.max(1,Math.round(amount));
}
function hpAfterStrike(u,v,amount){
 const hp=Math.max(0,v.hp-amount);
 return u.enemy&&state.hero==='eivel'&&!battle.healed&&hp>0?Math.min(v.max,hp+25):hp;
}
function attackRoute(u,v){
 const shot=canShoot(u)&&!neighbours(u.at).includes(v.at);
 const path=shot?[]:hexPath(u.at,v.at).slice(1,-1).slice(0,stackSpeed(u));
 return {shot,path};
}
function stopsInMoat(u,at){return battle.siege&&at%boardWidth===5&&!u.enemy&&u.tier!==4}
function attackForecast(u,v){
 const {shot,path}=attackRoute(u,v);
 const moat=path.findIndex(at=>stopsInMoat(u,at));
 const at=moat>=0?path[moat]:path.at(-1)??u.at;
 const from=moat>=0?{...u,hp:Math.max(0,u.hp-4)}:u;
 if(!from.hp||!shot&&!neighbours(at).includes(v.at))return null;
 const rolls=[1,1.2,2];
 const damage=rolls.map(roll=>strikeDamage(from,v,false,shot,false,roll));
 const targetHp=damage.map(amount=>hpAfterStrike(from,v,amount));
 const fallen=(target,hp)=>Math.max(0,countOf(target)-countOf({...target,hp}));
 const losses=targetHp.map(hp=>fallen(v,hp));
 const reply=[];
 if(!shot&&v.retaliatedRound!==battle.round){
  for(const hp of targetHp){
   if(!hp){reply.push(0);continue}
   const defender={...v,hp};
   for(const roll of rolls){
    const amount=strikeDamage(defender,from,false,false,true,roll);
    reply.push(fallen(u,hpAfterStrike(defender,from,amount)));
   }
  }
 }
 return {damage,losses,reply,shot,moatLoss:fallen(u,from.hp)};
}
function forecastText(v,result){
 if(!result)return v.name+' · атака недоступна с текущей позиции.';
 const range=values=>{
  const low=Math.min(...values),high=Math.max(...values);
  return low===high?String(low):low+'–'+high;
 };
 const {damage,losses,reply,shot,moatLoss}=result;
 return v.name+' · '+(shot?'выстрел':'ближний бой')+' · урон '+range(damage)+' · потери врага '+range(losses)+
  (reply.length?' · потери от ответа '+range(reply.map(loss=>Math.max(0,loss-moatLoss))):'')+
  (moatLoss?' · потери во рву '+moatLoss:'');
}
function paintInitiative(){
 const queue=$('turnQueue');queue.replaceChildren();
 for(const u of battle.units.slice(battle.turn).filter(u=>u.hp>0)){
  const item=document.createElement('li');
  item.className=u.enemy?'queue-enemy':'queue-ally';
  if(u===actor())item.setAttribute('aria-current','step');
  item.textContent=u.name+' ×'+countOf(u);
  if(u.waitedRound===battle.round)item.textContent+=' · ждёт';
  item.setAttribute('aria-label',(u.enemy?'Враг. ':'Союзник. ')+item.textContent);
  queue.append(item);
 }
}
async function strike(u,v,spell,shot=canShoot(u),reply=false){
 combatSound(spell);
 const el=piece(u),victim=piece(v);
 const dx=(victim?.offsetLeft||0)-(el?.offsetLeft||0),dy=(victim?.offsetTop||0)-(el?.offsetTop||0);
 battleFacing(u,el,dx);battleStance(el,spell?'cast':shot?'shoot':'attack');
 if(!shortMotion()){
  const art=battleMotionArt(el);
  if(spell||shot){
   await animateUnitMotion(art,u,spell?'cast':'shoot',dx,dy);
   const shot=document.createElement('span');shot.className='bolt'+(spell?' magic':'')+' projectile-'+(spell?'moon':unitMotionProfile(u).effect);shot.style.setProperty('--shot-color',spell?'#a6d9fc':unitMotionProfile(u).color);el?.append(shot);
   const angle=Math.atan2(dy,dx)*180/Math.PI,rotate=spell?'':' rotate('+angle+'deg)';
   await battleAnimation(shot,[{transform:'translate(0,0)'+rotate},{transform:'translate('+dx+'px,'+dy+'px)'+rotate}],Math.min(310,Math.max(140,Math.hypot(dx,dy)*.85)));
   shot.remove?.();
  }else{
   await animateUnitMotion(art,u,'attack',dx,dy);
  }
 }
 battleStance(el,u.guard?'guard':'idle');
 const roll=spell?1:Math.random()<.05?2:Math.random()<.15?1.2:1;
 const amount=strikeDamage(u,v,spell,shot,reply,roll);
 if(!spell&&u.tier===5)v.poison=2;
 v.hp=hpAfterStrike(u,v,amount);
 if(u.enemy&&state.hero==='eivel'&&!battle.healed&&v.hp>0)battle.healed=true;
 const hit=document.createElement('strong');hit.className='hit';hit.textContent='−'+amount;victim?.append(hit);
 $('battleLog').textContent=(reply?'Ответный удар · ':'')+u.name+' → '+v.name+' · −'+amount+' здоровья'+(v.hp?'':' · Отряд разбит');
 unitMotionFlash(victim,u,spell?'cast':'impact');
 await reactToHit(victim,v,dx,dy,spell);
}
async function reactToHit(cell,u,dx=0,dy=0,magic=false){
 if(!cell)return;
 const dead=u.hp<=0,figure=battleMotionArt(cell);battleStance(cell,dead?'fallen':'hit');cell.classList.add(magic?'combat-spell-impact':'combat-impact');
 const bar=cell.querySelector?.('.vital');if(bar)bar.style.width=Math.max(0,u.hp/u.max*72)+'%';
 const count=cell.querySelector?.('.stack');if(count)count.textContent=String(countOf(u));
 const angle=Math.atan2(dy,dx),x=Math.cos(angle)*6,y=Math.sin(angle)*4;
 try{
  await animateUnitMotion(figure,u,dead?'fallen':'hit',x,y);
  if(!dead)battleStance(cell,u.guard?'guard':'idle');
  else if(figure)figure.style.opacity='0';
  if(!shortMotion())await delayFight(100);
 }finally{cell.classList.remove('combat-impact','combat-spell-impact')}
}
async function orderHex(i,command=''){
 if(!battle||battle.busy||!Number.isInteger(i)||i<0||i>=boardWidth*boardHeight||wallAt(i))return;
 const u=actor(),target=occupant(i),spell=command==='spell';
 if(spell&&(battle.spellUsed||u.kind!==state.hero))return;
 const cast=!u.enemy&&battle.chant!=null&&!command;
 if(cast&&(!target||!!schools[battle.chant][4]===target.enemy))return;
 if(!cast&&command!=='guard'&&command!=='wait'&&target?.enemy===u.enemy)return;
 if(!cast)battle.chant=null;
 const stand=command==='guard'||command==='wait';
 const attack=target&&!stand?attackRoute(u,target):null;
 const shot=attack?.shot||false;
 const path=stand?[]:hexPath(u.at,i);
 const flight=!stand&&!target&&canFlyTo(u,i);
 if(command==='wait'&&u.waitedRound===battle.round)return;
 if(!cast&&!flight&&!stand&&(!path.length&&!(target&&(shot||spell))||!target&&path.length>stackSpeed(u)+1))return;
 const current=battle;battle.busy=true;
 try{paintField();
 if(cast)await enchant(battle.chant,target);
 else if(command==='wait'){
  u.waitedRound=battle.round;
  battle.units.splice(battle.turn,1);
  const deferred=battle.units.findIndex((v,j)=>j>=battle.turn&&v.waitedRound===battle.round);
  battle.units.splice(deferred<0?battle.units.length:deferred,0,u);
  battle.turn--;
  $('battleLog').textContent=u.name+' ждёт конца раунда.';
 }
 else if(command==='guard'){
  u.guard=true;const el=piece(u);battleStance(el,'guard');el?.classList.add('unit-guarding');
  $('battleLog').textContent=u.name+' держит оборону. Урон снижен вдвое до следующего хода.';
  await animateUnitMotion(battleMotionArt(el),u,'guard');
 }else{
  if(spell)battle.spellUsed=true;
  if(!target||(!spell&&!shot)){
   await marchUnit(u,flight?[i]:attack?attack.path:path.slice(1,stackSpeed(u)+1));
   $('battleLog').textContent=u.name+' меняет позицию.';
  }
  if(u.hp>0&&target&&(spell||shot||neighbours(u.at).includes(target.at))){
   await strike(u,target,spell,shot);
   if(!spell&&!shot&&target.hp>0&&target.retaliatedRound!==battle.round){
    target.retaliatedRound=battle.round;
    await strike(target,u,false,false,true);
   }
  }
 }
 await advanceBattleTurn(current);
 }catch(error){recoverBattle(current,error)}
}
function recoverBattle(current,error){
 if(battle!==current)return;
 current.busy=false;current.abilityMode=false;current.chant=null;
 console.warn('Georgrand: combat action recovered',error);
 // If an optional rendering error occurred, still expose the controls.
 try{paintField()}catch(e){console.warn('Georgrand: field redraw',e)}
 showToast('Приказ прерван. Попробуй снова или отступи.');
 // Enemy recovery cannot leave the player stranded on an AI turn.
 if(actor()?.enemy){const next=current.units.findIndex(v=>!v.enemy&&v.hp>0);if(next>=0){current.turn=next;try{paintField()}catch(e){}}else finishBattle(false)}
}
async function advanceBattleTurn(current){
 if(!battle||battle!==current)return;
 if(checkBattleResult())return;
 do{
  battle.turn++;
  if(battle.turn===battle.units.length){
   battle.round++;battle.turn=0;sortInitiative();towerShot();
   if(checkBattleResult())return;
  }
 }while(actor().hp<=0);
 if(actor().poison){actor().hp=Math.max(.1,actor().hp-4);actor().poison--}
 if(actor().tier===3)actor().hp=Math.min(actor().max,actor().hp+4);
 actor().guard=false;battle.busy=false;paintField();
 await runEnemyTurn(current);
}
function checkBattleResult(){
 const sum=enemy=>living().filter(v=>v.enemy===enemy).reduce((s,v)=>s+v.hp,0);
 battle.playerHp=sum(false);battle.enemyHp=sum(true);
 if(battle.playerHp&&battle.enemyHp)return false;
 const won=!!battle.playerHp;
 finishBattle(won);showToast(won?'Победа!':'Отряд отступил в столицу');return true;
}
async function runEnemyTurn(current){
 if(!actor().enemy)return;
 battle.busy=true;
 await delayFight(520);
 if(battle!==current)return;
 battle.busy=false;
 const next=aiTacticalTarget(actor());
 if(next)await orderHex(next.v.at);else await orderHex(actor().at,'guard');
}
$('waitBtn').onclick=()=>{if(battle&&!actor().enemy)orderHex(actor().at,'wait')};
function playerAttack(){if(battle&&!actor().enemy){const t=targetsFor(actor())[0];if(t)orderHex(t.v.at);else defend()}}
function castSpell(){if(battle&&!battle.busy&&!actor().enemy){const target=targetsFor(actor())[0]?.v||living().find(u=>u.enemy);if(target)orderHex(target.at,'spell')}}
function defend(){if(battle&&!actor().enemy)orderHex(actor().at,'guard')}


// Tactical priorities: finish weakened stacks, protect distance and focus ranged
// threats. Easy opponents keep the original nearest-target behaviour.
function aiTacticalTarget(u){
 const list=targetsFor(u);if(campaignDifficulty()<1||!battle.enemyDoctrine)return list[0];
 const weight=battle.enemyDoctrine==='mage'?9:battle.enemyDoctrine==='conqueror'?6:4;
 function score(t){
  const v=t.v,dist=t.path.length||10;
  return (v.ranged?weight:0)+(1-v.hp/v.max)*8+(v.hp<=battle.enemyPower*1.5?6:0)+(v.guard?-5:0)-(canShoot(u)?0:dist*3)+(dist<=4?5:0);
 }
 return list.sort((a,b)=>score(b)-score(a))[0];
}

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


// assets/town-art.js
// Golden Vale, a layered vector stage. Each site grows independently.
function skyline(city){
 const race=city.race,p=PEOPLES[race];
 let seed=121+race*13;
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
 const group=(x,y,s,markup)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+markup+'</g>';
 const path=(d,color)=>'<path d="'+d+'" fill="'+color+'"/>';
 const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const banner='<path d="M0 0V-46" stroke="#68442e" stroke-width="3"/><path fill="#ae3530" d="M1-45Q17-51 36-41L26-36 37-26Q18-36 1-27Z"/><path fill="#ffdf78" d="M7-37l5-6 6 6-6 5Z"/>';
 function home(roof='#ad4a30',stone='#f4cb8a'){
  return rect(-35,-49,70,50,stone)+path('M-35-49H35V-39L-35-30Z','#c49463')+rect(14,-50,21,51,'#ae7454')+
   path(['M-44-45L-18-78H21L44-45Z','M-43-45Q-8-51 0-100Q13-54 44-45Z','M-46-45Q-34-90 31-89L22-77Q45-70 45-45Z','M-43-45V-62H-30V-74H27V-62H43V-45Z','M-42-45L-39-84 -18-67 0-94 21-68 38-80 43-45Z','M-42-45Q-48-69 1-88Q46-69 42-45Z'][race],roof)+
   rect(-39,-47,78,5,p.color)+rect(-15,-23,12,24,'#5c3734')+
   repeat(3,i=>rect(-29+24*i,-33,7,11,'#604136')+rect(-28+24*i,-31,4,7,'#ffdb72'));
 }
 function spire(h,c,flag=false){
  return rect(-19,-h,38,h,'#f2d3a2')+rect(3,-h,16,h,'#b68b6b')+
   rect(-22,-h,44,7,'#72505a')+rect(-21,-h-4,42,6,'#efbc7b')+
   group(0,-h,1,path(roofStyle(race),c))+
   repeat(Math.floor(h/31),i=>rect(-9,-h+14+i*29,7,14,'#463842')+rect(-8,-h+16+i*29,4,10,'#ffcd67'))+
   (flag?group(0,-h-54,.75,banner):'');
 }
 const tree=()=>'<path fill="#573e2e" d="M-3 0L0-45 4 0Z"/><path fill="#163f38" d="M-24-7L0-78 26-7Z"/><path fill="#326341" d="M-20-26L0-78 20-26Z"/><path fill="#728442" d="M-12-42L0-78 2-43Z"/>';
 let art=`<svg viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#447794"/><stop offset=".32" stop-color="#ffd896"/><stop offset=".52" stop-color="#ffb575"/></linearGradient>
 <linearGradient id="vale" x2=".1" y2="1"><stop stop-color="#c2b865"/><stop offset="1" stop-color="#386449"/></linearGradient>
 <radialGradient id="sun"><stop stop-color="#fffce1"/><stop offset="1" stop-color="#ffdb9100"/></radialGradient>
 </defs><rect width="1000" height="500" fill="url(#sky)"/>
 <circle cx="707" cy="95" r="176" fill="url(#sun)"/><circle cx="707" cy="95" r="41" fill="#fff4cd"/>
 <path d="M0 80Q56 44 85 63Q124 28 179 78L332 96H0ZM795 65Q849 20 910 42L1000 22V75Z" fill="#fff2ce78"/>
 <path fill="#998792" d="M0 91L60 114 175 38 320 141 403 67 549 139 625 110 701 167 825 79 871 105 920 53 1000 128V285H0Z"/>
 <path fill="#ffedce" d="M110 81L175 38 234 80 181 60 159 81 163 60ZM350 114L403 67 480 105 407 89 393 103 396 82ZM886 91L920 53 974 103 922 70Z"/>
 <path fill="#486777" d="M0 104L90 161 203 110 329 194 504 139 715 200 900 120 1000 88V300H0Z"/>
 ${backdrop(race)}
 <path d="M0 148L255 225 476 176 761 239 1000 127V381H0Z" fill="#315952"/>
 <path fill="url(#vale)" d="M0 203Q241 258 491 187Q644 224 1000 187V500H0Z"/>
 <path fill="#4c9093" stroke="#cac27e" stroke-width="7" d="M1000 310C663 352 1047 425 594 500H803C1085 421 817 382 1000 347"/>
 `;
 art+=repeat(85,()=>group(rnd()*1000,205+rnd()*54,.23+rnd()*.6,tree()));
 art+=repeat(39,()=>group(rnd()*950,234+rnd()*74,.28+rnd()*.43,home(rnd()>.5?'#8e3d29':'#486179')));
 art+=repeat(140,()=>rect(rnd()*1000,320+rnd()*179,2+rnd()*8,2,'#e3d87566'));
 for(const d of ['M505 196Q425 302 502 406L450 516','M141 300Q345 350 478 302T826 261','M276 211L329 323 187 429','M765 445L703 327 499 388']){
  art+='<path d="'+d+'" stroke="#91794c" stroke-width="21" fill="none"/><path d="'+d+'" stroke="#d7b376" stroke-width="15" fill="none"/>';
 }
 const teal=p.roof,red=p.color;
 const structures={
  elite:group(0,0,.78,citySilhouette(race))+group(0,0,1,home(teal,p.stone))+group(-42,-134,.84,creature(race*3+2).replace('<svg ','<svg width="100" height="100" ')),
  hall:citySilhouette(race)+group(0,-12,1,spire(105,teal,race===0))+group(-49,0,.86,spire(86,teal))+group(48,0,.89,spire(93,teal))+group(0,0,1.12,home(teal))+
   (city.level.hall>1?group(-81,4,.67,spire(105,teal,true))+group(81,4,.67,spire(105,teal,true)):''),
  inn:group(20,-7,1.12,home())+group(-28,0,.84,home())+rect(-37,-23,15,15,'#ffd672'),
  barracks:group(-16,0,1.25,home(teal))+group(42,0,.73,spire(65,red,true))+group(-59,0,.71,spire(65,red)),
  market:repeat(3,i=>group((i-1)*48,i===1?4:-12,.88,rect(-24,-32,48,32,'#8c492e')+repeat(6,k=>rect(-27+k*9,-48,9,21,k%2?'#eee0a5':'#bc4136'))+rect(-21,-20,42,10,'#efab3c'))),
  archery:group(-30,0,.8,spire(89,'#3a7654',true))+group(12,0,.8,home('#43794c'))+'<circle cx="44" cy="-28" r="21" fill="#fff1c7" stroke="#8d2e26" stroke-width="5"/><circle cx="44" cy="-28" r="9" fill="#bc403a"/>',
  guild:group(0,0,1,spire(113,'#614a87'))+group(-34,0,.68,spire(68,'#765591'))+group(33,0,.68,spire(68,'#765591'))+'<circle cx="0" cy="-169" r="10" fill="#9affff" stroke="#ffe9a4" stroke-width="4"/>',
  forge:rect(-42,-104,21,96,'#744638')+group(6,0,1.13,home('#563e44'))+path('M-16 0V-22Q-2-42 13-22V0Z','#ff8b31'),
  wall:rect(-142,-48,284,48,'#b6977a')+repeat(18,k=>rect(-142+k*16,-60,10,14,'#dac39b'))+group(-51,0,.9,spire(65,teal,true))+group(51,0,.9,spire(65,teal,true))+path('M-22 0V-33Q0-61 22-33V0Z','#392f30')
 };
 for(const [id,b] of Object.entries(SITES).sort((a,b)=>a[1].y-b[1].y)){
  const built=city.level[id];
  const plot='<path d="M-63-19L-25-37 64-28 59 3 -23 8Z" fill="#a78b59" stroke="#f5d791" stroke-width="3" stroke-dasharray="8 5"/>'+rect(-24,-18,51,7,'#654529')+rect(-12,-28,53,7,'#89592c');
  art+=group(b.x,b.y,1,'<ellipse cy="-4" rx="76" ry="15" fill="#172b275a"/>'+(built?structures[id]:plot));
 }
 art+=repeat(34,i=>group(i%2?rnd()*88:1000-rnd()*85,310+rnd()*210,.7+rnd(),tree()));
 return (art+'</svg>').replaceAll('#447794',p.sky).replaceAll('#386449',p.land).replaceAll('#f2d3a2',p.stone).replaceAll('#f4cb8a',p.stone).replaceAll('#c2b865',race?p.land:'#c2b865').replaceAll('#ffd896',race===1?'#855e9f':race===4?'#ec7542':'#ffd896').replaceAll('#ad4a30',p.roof);
}


// Illustrated city stage; art is decorative and never changes the town model.
const townArtRace=['humans','noctari','elves','dwarves','ignars','marids'];
const townArtSites=['hall','inn','barracks','archery','market','guild','forge','wall','elite'];
const townSceneOrder=['archery','hall','guild','barracks','inn','market','forge','wall','elite'];
const townSiteSymbols={hall:'♜',inn:'⚑',barracks:'⚔',archery:'➶',market:'⚖',guild:'✦',forge:'⚒',wall:'▰',elite:'♛'};
function townArtPath(race){return 'assets/city-'+townArtRace[race]+'.webp?v=3.5'}
// City presentation v5.4.0: state-derived scenery; no new game/save fields.
const cityPanoramaFiles=['city-panorama-north-5.4.jpg','city-panorama-wild-5.4.jpg','city-panorama-coast-5.4.jpg'];
const cityScenePositions={
 archery:[13,19,20,37],hall:[37,13,25,43],guild:[64,18,21,38],barracks:[86,20,21,38],
 inn:[10,56,20,39],market:[30,54,20,41],forge:[50,55,20,40],wall:[70,54,20,41],elite:[89,55,20,40]
};
const cityLivingSites={hall:'lantern',inn:'lantern',barracks:'lantern',market:'lantern',forge:'smoke',guild:'arcane',elite:'arcane'};
const cityImageCache=new Map();
let cityViewMode='scene',cityBuildFlash=null;
try{cityViewMode=localStorage.getItem('gg.city.view')==='list'?'list':'scene'}catch(e){}
function cityPanoramaSpec(race){return {file:cityPanoramaFiles[Math.floor(race/2)]||cityPanoramaFiles[0],row:race%2?100:0}}
function townSiteState(city,site,key,day,funds){
 const level=city.level[key]||0;
 const price=site.prices[level-(key==='hall'||key==='barracks'?1:0)];
 const needs=price?site.requires.filter(([id,n])=>(city.level[id]||0)<n):[];
 let status='complete';
 if(price)status=needs.length?'locked':city.built===day?'tomorrow':price.some((n,i)=>n>(funds[i]||0))?'poor':'ready';
 const label=level?'Ур. '+level+(status==='ready'?' · улучшить':''):({ready:'Построить',locked:'Нужны здания',tomorrow:'Завтра',poor:'Нет ресурсов',complete:'Свободно'}[status]);
 return {level,status,label};
}
function requestCityImage(file,view,flag){
 const existing=cityImageCache.get(file);
 if(existing){view.dataset[flag]=String(existing.state==='ready');if(existing.state==='loading')existing.listeners.push({view,flag});return}
 if(typeof Image==='undefined')return;
 const rec={state:'loading',listeners:[{view,flag}]};cityImageCache.set(file,rec);
 function finish(ok){
  rec.state=ok?'ready':'failed';
  for(const entry of rec.listeners){const e=entry.view;if(e.dataset[flag+'File']===file)e.dataset[flag]=String(ok)}
  rec.listeners.length=0;
 }
 try{const img=new Image();img.onload=()=>finish(!!img.naturalWidth&&!!img.naturalHeight);img.onerror=()=>finish(false);img.src='assets/'+file}catch(e){finish(false)}
}
function applyCityViewMode(){
 const view=$('townView'),scroll=$('townScroll');
 if(view)view.dataset.view=cityViewMode;
 if(scroll)scroll.dataset.view=cityViewMode;
 for(const [id,mode] of [['citySceneMode','scene'],['cityListMode','list']]){
  const el=$(id);if(el){el.setAttribute('aria-pressed',String(cityViewMode===mode));el.classList.toggle('active',cityViewMode===mode)}
 }
 if(cityViewMode==='list'&&scroll)scroll.scrollLeft=0;
}
function setCityViewMode(mode){
 if(mode!=='scene'&&mode!=='list')return;
 cityViewMode=mode;try{localStorage.setItem('gg.city.view',mode)}catch(e){}
 applyCityViewMode();
}
function selectCitySite(key){
 chooseSite(key);
 // The action panel is often below the panorama on vertical phone screens.
 if(window.matchMedia?.('(max-width: 720px)').matches)$('townSitePanel')?.scrollIntoView?.({block:'start',behavior:motionReduced()?'auto':'smooth'});
}
function citySiteButton(key,city,sites,selected,flash){
 const race=city.race,site=sites[key],st=townSiteState(city,site,key,state.day,[state.gold,state.wood,state.crystal]);
 const btn=document.createElement('button');btn.type='button';
 btn.className='city-site '+(st.level?'built':'unbuilt')+(key===selected?' selected':'')+(key==='hall'?' city-seat':'')+(flash===key?' new-building':'');
 btn.dataset.site=key;btn.dataset.level=String(st.level);btn.dataset.buildState=st.status;
 btn.setAttribute('aria-label',site.name+(st.level?' · уровень '+st.level:' · не построено')+' · '+st.label);
 btn.setAttribute('aria-pressed',String(key===selected));
 const slot=townArtSites.indexOf(key),[x,y,w,h]=cityScenePositions[key];
 btn.style.setProperty('--sprite-x',-(slot%3)*100+'%');btn.style.setProperty('--sprite-y',-Math.floor(slot/3)*100+'%');
 btn.style.setProperty('--site-x',x+'%');btn.style.setProperty('--site-y',y+'%');btn.style.setProperty('--site-w',w+'%');btn.style.setProperty('--site-h',h+'%');
 btn.style.setProperty('--plot-x',(race%3)*50+'%');btn.style.setProperty('--plot-y',Math.floor(race/3)*100+'%');
 btn.style.setProperty('--structure-scale',String(Math.min(1.15,1+(st.level-1)*.075)));
 const life=st.level&&cityLivingSites[key]?'<span class="city-life life-'+cityLivingSites[key]+'" aria-hidden="true"></span>':'';
 btn.innerHTML='<span class="city-building"><span class="city-building-symbol" aria-hidden="true">'+townSiteSymbols[key]+'</span><span class="city-building-sprite"><img class="start-illustration city-building-art" alt="" src="'+townArtPath(race)+'"></span><span class="city-plot" aria-hidden="true"></span>'+life+'</span><span class="city-site-label"><b>'+site.name+'</b><small>'+st.label+'</small></span>';
 btn.onclick=()=>selectCitySite(key);return btn;
}
function townStage(city,sites,selected){
 const race=city.race,p=PEOPLES[race],view=$('townView'),scroll=$('townScroll');
 // Selection alone does not recreate the picture, restart ambient effects, or lose pan.
 const sceneKey=JSON.stringify([managedCityId,race,state.day,city.built,state.gold,state.wood,state.crystal,townArtSites.map(id=>city.level[id]||0)]);
 if(view.dataset.sceneKey===sceneKey&&view.children[3]){
  for(const btn of view.children[3].children){const active=btn.dataset.site===selected;btn.classList.toggle('selected',active);btn.setAttribute('aria-pressed',String(active))}
  applyCityViewMode();return;
 }
 const oldCity=view.dataset.cityId,oldPan=scroll?.scrollLeft||0;
 view.replaceChildren();view.dataset.sceneKey=sceneKey;view.dataset.cityId=managedCityId||'';view.dataset.race=townArtRace[race];
 view.style.setProperty('--city-accent',p.color);view.style.setProperty('--city-ground',p.land);
 const spec=cityPanoramaSpec(race);
 view.dataset.panoramaReadyFile=spec.file;view.dataset.plotsReadyFile='city-plots-5.4.png';
 view.style.setProperty('--panorama-row',spec.row+'%');
 const background=document.createElement('div');background.className='city-panorama';background.setAttribute('aria-hidden','true');
 const fallback=document.createElement('img');fallback.className='start-illustration city-panorama-fallback';fallback.alt='';
 fallback.src='assets/start-'+townArtRace[race]+'.webp?v=3.3';background.append(fallback);
 const art=document.createElement('div');art.className='city-panorama-art';background.append(art);view.append(background);
 const shade=document.createElement('div');shade.className='city-shade';shade.setAttribute('aria-hidden','true');view.append(shade);
 const skylineInfo=document.createElement('div');skylineInfo.className='city-stage-info';
 const total=townArtSites.filter(id=>city.level[id]>0).length;
 skylineInfo.innerHTML='<span>'+p.theme+'</span><strong>Построено '+total+' из '+townArtSites.length+'</strong>';view.append(skylineInfo);
 const grid=document.createElement('div');grid.className='city-sites';view.append(grid);
 const flash=cityBuildFlash?.city===managedCityId?cityBuildFlash.site:null;
 for(const key of townSceneOrder)grid.append(citySiteButton(key,city,sites,selected,flash));
 if(flash)cityBuildFlash=null;
 const ambient=document.createElement('div');ambient.className='city-ambient';ambient.setAttribute('aria-hidden','true');
 ambient.innerHTML='<span class="city-drift"></span><span class="city-walker walker-near"></span><span class="city-walker walker-far"></span>';
 view.append(ambient);
 requestCityImage(spec.file,view,'panoramaReady');requestCityImage('city-plots-5.4.png',view,'plotsReady');
 applyCityViewMode();
 if(scroll&&cityViewMode==='scene')scroll.scrollLeft=oldCity===managedCityId?oldPan:0;
}
function registerCityViewControls(){
 $('citySceneMode').onclick=()=>setCityViewMode('scene');
 $('cityListMode').onclick=()=>setCityViewMode('list');
 applyCityViewMode();
}

// assets/town.js
// Prices: gold, timber, crystals. Town state belongs to the map object.
const SITES={
 elite:{name:'Святилище',x:145,y:432,prices:[],text:''},
 hall:{name:'Ратуша',x:500,y:211,prices:[[180,2,0],[420,4,2]],text:'Доход города за день по уровням — 50, 100 и 200 золота.'},
 inn:{name:'Таверна',x:155,y:305,prices:[],text:'Найми местного или странствующего героя с четырьмя бойцами. В державе может быть до четырёх героев.'},
 barracks:{name:'Казармы',x:789,y:284,prices:[[150,2,0]],text:'Готовят пехоту. Улучшение увеличивает еженедельный набор с 6 до 10 бойцов.'},
 archery:{name:'Стрельбище',x:304,y:213,prices:[[90,2,0]],needs:['barracks',1],text:'Открывает наём следопытов. Каждую неделю приходят 4 стрелка.'},
 guild:{name:'Башня рун',x:889,y:176,prices:[[230,2,2]],needs:['hall',2],text:'Посетивший башню герой навсегда усиливает своё заклинание на 10 урона. Повторное обучение не складывается.'},
 market:{name:'Рынок',x:314,y:353,prices:[[60,1,0]],text:'Обмен золота на древесину и кристаллы. Лишние материалы можно продать.'},
 forge:{name:'Кузница',x:708,y:418,prices:[[140,2,1]],needs:['market',1],text:'Позволяет выковать оружие для героя. Сила его армии увеличивается на 4 навсегда.'},
 wall:{name:'Бастион',x:484,y:450,prices:[[80,3,0]],needs:['barracks',1],text:'Даёт 5 защитников сразу и ещё 2 каждую неделю. Защитников можно взять в поход.'}
};
let chosenSite='hall',managedCityId=null;
function townData(n){
 const d=state.nodes[n.id];
 if(!d.city){
  const oldWall=state.wall&&state.playerCapitalId===n.id;
  d.city={race:nation(n),level:{hall:1,inn:1,barracks:1,wall:oldWall?1:0},stock:{barracks:PEOPLES[nation(n)].growth[0],archery:0,elite:0},built:0};
  if(oldWall)d.garrison=(d.garrison||0)+5;
 }
 d.city.race=nation(n);d.city.stock.elite??=0;
 d.reserve??=[];while(d.reserve.length<d.garrison)d.reserve.push(nation(n)*3);
 if(d.reserve.length>d.garrison)d.reserve.length=d.garrison;
 for(const id of ['market','wall','guild','forge'])d.city.stock[id]??=growth(d.city,id);
 return d.city;
}
function atTown(){
 const n=getNode(state.playerPos);
 return n?.type==='town'&&isPlayerOwner(state.nodes[n.id]?.owner)?n:null;
}
function ownedTown(id){
 const n=getNode(id);
 return n?.type==='town'&&isPlayerOwner(state.nodes[n.id]?.owner)?n:null;
}
function managedTown(){return managedCityId?ownedTown(managedCityId):null}
function heroInTown(n){return !!n&&state.playerPos===n.id}
function townRecruits(n,code,qty){
 tutorialRecord('hire',qty);
 const d=state.nodes[n.id];
 if(heroInTown(n)){
  const r=state.roster[state.activeIndex];maintainRanks(r).push(...Array(qty).fill(code));state.troops+=qty;
 }else{
  d.reserve.push(...Array(qty).fill(code));d.garrison+=qty;
 }
}
function tax(c){return [0,50,100,200][c.level.hall]}
function growth(c,id){if(!dwellings.includes(id))return c.level[id]?({market:5,wall:4,guild:3,forge:2}[id]||0):0;return c.level[id]?PEOPLES[c.race].growth[dwellings.indexOf(id)]+(id==='barracks'&&c.level.barracks===2?4:0):0}
function weeklyMuster(){
 if((state.day-1)%7)return;
 for(const n of NODES.filter(n=>n.type==='town'&&state.nodes[n.id].owner)){
  const c=townData(n);
  for(const id of [...dwellings,'market','wall','guild','forge'])c.stock[id]+=growth(c,id);
  if(c.level.wall)state.nodes[n.id].garrison+=2;
  if(isPlayerOwner(state.nodes[n.id].owner))log(n.name+' · Неделя '+Math.ceil(state.day/7)+'. Пришли новые бойцы.');
 }
}
function openCity(id){
 if(!state||battle||editorMode||marching||state.lost||state.won||online&&(networkBusy||state.seat!==online.seat))return;
 const n=typeof id==='string'?ownedTown(id):atTown();
 if(!n)return;
 managedCityId=n.id;
 $('townView').dataset.sceneKey='';
 tutorialRecord('city');
 $('gameScreen').inert=true;$('gameTools').inert=true;chosenSite='hall';$('cityModal').classList.add('open');$('townNotice').textContent='';
 showTown();refreshTutorial();
}
function closeCity(){
 managedCityId=null;
 $('gameScreen').inert=false;$('gameTools').inert=false;$('cityModal').classList.remove('open');
 if(online)onlineLock();
}
function routeToManagedCity(){
 const n=managedTown();if(!n)return;
 closeCity();inspectCell(square(n),false);
}
function priceLabel(p){
 return p.map((a,i)=>a?a+' '+['зол.','дер.','кр.'][i]:'').filter(Boolean).join(' · ');
}
function afford([g=0,w=0,k=0]){return state.gold>=g&&state.wood>=w&&state.crystal>=k}
function townTransaction(price,change,message){
 if(!managedTown()||state.lost||state.won||!afford(price))return;
 const [g=0,w=0,k=0]=price;
 state.gold-=g;state.wood-=w;state.crystal-=k;
 change();syncPlayerKingdom();log(message);render();showTown();$('townNotice').textContent=message;
}
function townButton(parent,text,fn,disabled=false,primary=false){
 const b=document.createElement('button');b.textContent=text;b.disabled=disabled;b.onclick=fn;
 if(primary)b.classList.add('primary');parent.append(b);return b;
}
function chooseSite(id){chosenSite=id;$('townNotice').textContent='';showTown()}
function showTown(){
 const n=managedTown();if(!n||state.lost||state.won){closeCity();return}
 const c=townData(n),d=state.nodes[n.id],r=state.roster[state.activeIndex],present=heroInTown(n);
 const sites=cultureSites(c.race),ppl=PEOPLES[c.race];
 const id=chosenSite,b=sites[id],lvl=c.level[id]||0,p=b.prices[lvl-(id==='hall'||id==='barracks'?1:0)];
 $('cityTitle').textContent=n.name+' · '+ppl.name;$('cityTitle').prepend(makeKingdomFlag(d.owner));
 $('cityDesc').textContent='Неделя '+Math.ceil(state.day/7)+' · День '+((state.day-1)%7+1)+' из 7 · Доход +'+tax(c)+' зол. в день';
 $('townFunds').textContent='Золото '+state.gold+'   •   Дерево '+state.wood+'   •   Кристаллы '+state.crystal;
 $('townArmy').textContent=(present?heroById(state.hero).name+' · '+composition(r):'Герой вне города · наём в гарнизон')+' · Гарнизон '+d.garrison;
 $('cityRoute').hidden=present;
 townStage(c,sites,id);
 $('townBuild').textContent=c.built===state.day?'Сегодня уже строили':'Доступна одна постройка';
 $('siteTitle').textContent=b.name+(lvl?' · Ур. '+lvl:'');
 $('siteDesc').textContent=b.text;
 const panel=$('siteActions');panel.replaceChildren();
 $('tavern').hidden=id!=='inn';
 if(p){
  const need=b.requires.filter(([k,l])=>(c.level[k]||0)<l);
  const reason=need.length?'Нужно построить — '+need.map(([k,l])=>sites[k].name+' ур. '+l).join(', '):c.built===state.day?'Строительство доступно завтра':!afford(p)?'Не хватает ресурсов':'';
  townButton(panel,(lvl?'Улучшить':'Построить')+' · '+priceLabel(p),()=>townTransaction(p,()=>{
   c.level[id]=lvl+1;c.built=state.day;cityBuildFlash={city:n.id,site:id};tutorialRecord('build');
   if(!lvl&&id!=='hall')c.stock[id]=growth(c,id);
   if(id==='barracks')c.stock.barracks+=4;
   if(id==='wall')d.garrison+=5;
  },b.name+' · уровень '+(lvl+1)),!!reason,true);
  if(reason){const info=document.createElement('small');info.textContent=reason;panel.append(info)}
 }
 if(dwellings.includes(id)){
  const portrait=document.createElement('span');portrait.className='portraitUnit';portrait.innerHTML=creature(c.race*3+dwellings.indexOf(id));$('siteDesc').prepend(portrait);
 }
 if(!lvl)return;
 const buy=(label,cost,fn)=>townButton(panel,label+' · '+priceLabel(cost),()=>townTransaction(cost,fn,label),!afford(cost));
 if(id==='inn'){updateHireOptions();}
 if(dwellings.includes(id)){
  const tier=dwellings.indexOf(id),each=ppl.fee[tier];
  const stock=document.createElement('strong');
  stock.textContent=ppl.names[tier]+' · доступно '+c.stock[id]+'   (+'+growth(c,id)+' в неделю)';panel.append(stock);
  const max=Math.min(c.stock[id],Math.floor(state.gold/each));
  for(const qty of new Set([1,max]))if(qty)townButton(panel,'Нанять ×'+qty+' · '+qty*each+' зол.',()=>townTransaction([each*qty],()=>{
   c.stock[id]-=qty;townRecruits(n,c.race*3+tier,qty);
  },'Нанято бойцов · '+qty),qty>max);
 }
 if(id==='market'){
  for(const [name,price] of [['Купить 1 дерево',[35,-1,0]],['Купить 1 кристалл',[75,0,-1]],['Продать 1 дерево',[-15,1,0]],['Продать 1 кристалл',[-35,0,1]]]){
   const label=name+' · '+(price[0]>0?'−':'+')+Math.abs(price[0])+' зол.';
   townButton(panel,label,()=>townTransaction(price,()=>{},label),!afford(price));
  }
 }
 if(id==='guild'||id==='forge'){
  const key=id==='guild'?'runes':'tempered';
  if(!present)panel.textContent='Для обучения герой должен прибыть в этот город.';
  else if(r[key])panel.textContent='Герой уже получил улучшение.';
  else buy(id==='guild'?'Изучить руны':'Выковать оружие',id==='guild'?[0,0,1]:[90,1],()=>r[key]=true);
 }
 if(id==='hall'||id==='wall'){
  townButton(panel,'Управление гарнизоном',()=>openExchange('city',n.id),false,true);
 }
}
function archers(r){
 return Math.max(0,Math.min(r.troops-1,r.ranged??Math.floor(r.troops/3)));
}
registerCityViewControls();
$('closeCity').onclick=closeCity;
$('cityRoute').onclick=routeToManagedCity;
$('capitalOpen').onclick=()=>{const n=ownedTown(state.playerCapitalId)||NODES.find(n=>ownedTown(n.id));if(n)openCity(n.id)};
$('cityDay').onclick=()=>{if(!managedTown())return;if(state.seats){closeCity();endDay();return}endDay();if(!battle&&managedTown()&&!state.lost&&!state.won){showTown();$('townNotice').textContent=(state.day-1)%7?'Начался новый день.':'Новая неделя. Запас бойцов пополнен.'}else closeCity()};
$('hireHeroBtn').onclick=hireHero;
$('townSave').onclick=saveGame;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('cityModal').classList.contains('open')&&!$('exchangeDialog').open&&!$('muster').open&&!$('tree').open)closeCity()});


// assets/heritage.js
function basicFigure(code){
 const race=Math.floor(code/3),tier=code%3,p=PEOPLES[race];
 const wings='<path d="M44 52Q8 5 3 17L13 51 5 43Q8 70 43 75M60 51L92 10 97 48 92 41 85 68 58 74Z"/>';
 const elites=[
  wings+'<path fill="#f6d587" d="M26 86Q15 57 48 51L52 22 68 10 77 26 94 32 75 44 68 83 54 87 53 73 41 73 38 88Z"/><path fill="white" d="M43 45L54 17 75 17 81 30 68 44 49 55Z"/><path fill="#f5a736" d="M72 28L96 34 74 40Z"/>',
  '<path d="M9 74Q20 48 32 70Q84 93 46 56Q23 37 59 14L86 20 92 35 60 39Q99 89 53 92Z"/><path fill="#4e3782" d="M43 49L17 18 51 27M63 16L75 3 77 21Z"/>',
  '<path fill="#875332" d="M33 66L5 39 13 27 36 44 31 18 63 21 91 8 76 45 90 68 71 74 62 58 71 91 51 87 46 70 39 89 19 92Z"/><path d="M5 32Q4 8 28 14Q48-7 64 13Q90 2 90 32L65 41 35 36Z"/>',
  '<path fill="#894835" d="M20 46L42 22 74 33 72 76 80 90 52 90 46 73 33 90 9 90 20 68Z"/><path d="M4 37L27 25 36 60 9 72ZM68 33L93 38 97 72 74 68ZM33 35L35 10 68 9 73 35Z"/><circle cx="51" cy="53" r="11" fill="#ffda54"/>',
  wings+'<path fill="#bd3e24" d="M5 90L31 63 54 43 49 10 68 21 78 7 80 25 96 42 68 41 74 80 56 92 48 72Z"/><path fill="#ffc654" d="M32 56L21 10 48 43 61 59Z"/>',
  '<path d="M4 38L28 60Q33 5 68 13L91 31 96 50 76 60Q63 91 27 83L8 93 16 70Z"/><path fill="#256578" d="M23 52L17 18 61 13 46 43ZM60 56L35 73 60 79 75 57Z"/><path fill="#ffefbc" d="M78 45L92 42 79 59Z"/>'
 ];
 if(tier===2)return '<svg class="person" viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="91" rx="42" ry="6" fill="#0005"/><g stroke="#272431" stroke-width="3" fill="'+p.color+'">'+elites[race]+'<circle cx="'+[67,71,55,56,72,72][race]+'" cy="'+[26,26,46,23,30,33][race]+'" r="4" fill="#fff791"/></g></svg>';
 const crowns=[
  'M24 22L32 5 50 13 69 5 75 22 50 17Z','M25 24L14 3 43 14 54 3 75 24 51 18Z',
  'M26 22L9 6 37 16 59 2 48 17 83 8 70 25Z','M21 25L22 9 31 20 36 5 63 5 70 19 78 7 78 26Z',
  'M19 25L32 6 41 18 53 1 59 18 69 6 76 24Z','M25 25L7 11 28 14 45 4 67 10 84 5 72 22Z'
 ];
 const base=figure(tier?'ranger':'soldier').replaceAll(tier?'#318454':'#245ea2',p.roof).replaceAll('#e9b480',['#dfa677','#9983bd','#fec389','#dc996c','#eb7044','#7bd5cf'][race]);
 const weapon=tier?['M70 50H96','M88 18l9 10-9 10-9-10Z','M89 14Q66 8 83 29Z','M67 44H98V54H67Z','M91 7L99 27 83 31Z','M89 12v22m-7-18 7 14 7-14'][race]:['M86 18L93 0 98 18Z','M75 31L71 5Q86 26 96 16Z','M83 27Q69 15 95 3L97 19Z','M67 12H97V29H67Z','M84 28L70 2 99 25Z','M76 9L84 25 96 10 93 33Z'][race];
 return base.replace('</svg>','<g stroke="#302435" stroke-width="2" fill="'+p.color+'"><path d="'+crowns[race]+'"/><path d="'+weapon+'"/></g></svg>');
}
function citySilhouette(race){
 const p=PEOPLES[race],fill=p.roof;
 const towers=[
  'M-87 0V-83H-65V-116H-24V-162H24V-116H65V-83H87V0Z',
  'M-94 0L-77-171 -49-89 -35-149 -13-94 0-191 28-89 52-163 57-61 89-135 95 0Z',
  'M-85 0Q-33-57-78-116L-31-96 -10-171 15-104 92-160Q38-82 96 0Z',
  'M-107 0V-79H-83V-117H-53V-141H53V-117H83V-79H107V0Z',
  'M-99 0L-105-133 -59-61 -34-168 6-131 43-185 69-89 101-115 84 0Z',
  'M-100 0Q-122-107-61-86Q-94-142 0-180Q95-140 61-84Q120-111 100 0Z'
 ];
 return '<path d="'+towers[race]+'" fill="'+fill+'" stroke="'+p.color+'" stroke-width="4"/>';
}
function roofStyle(race){
 return ['M-27 0L0-57 27 0Z','M-27 0Q-5-9 0-77Q6-12 27 0Z','M-33 0Q-8-4 9-51Q33-18 21 0Z','M-29 0V-24H-18V-14H-7V-24H7V-14H18V-24H29V0Z','M-25 0L-30-45 -12-28 0-64 15-26 22-42 26 0Z','M-25 0Q-41-25 0-54Q41-24 25 0Z'][race];
}
function backdrop(race){
 const motifs=['','<circle cx="699" cy="83" r="38" fill="#403360"/><path d="M0 170L70 47 76 139 109 95 157 205ZM857 201L900 59 913 140 958 88 1000 165V225Z" fill="#33274a"/>',
 '<path fill="#204738" d="M0 0H1000V64Q909 102 877 43Q711 96 646 30Q562 85 438 32Q299 80 172 42Q51 119 0 88Z"/><path stroke="#473b26" stroke-width="32" fill="none" d="M26 254Q112 60 42 0M992 280Q871 159 938 0"/>',
 '<path fill="#474457" stroke="#f4b877" stroke-width="4" d="M0 207V33L90 102 174 18 345 186 207 111 120 192ZM680 209L812 20 875 145 961 30 1000 60V214Z"/>',
 '<path fill="#502633" d="M0 220L194 33H256L412 208Z"/><path stroke="#ff9333" stroke-width="10" fill="none" d="M103 126L207 37 244 38 293 105 270 100 341 191"/>',
 '<path fill="#396f88" d="M0 141Q430 104 1000 141V225H0Z"/><path fill="#fff3ca" d="M116 170L155 113V170ZM161 119L191 166H161ZM724 178L749 125V178Z"/>'];
 return motifs[race];
}

// assets/progress.js
// Hero progression: stable talent IDs preserve existing saves.
const relics=[
 ['Знамя караула','Рука','power',2,'Караул'],
 ['Плащ заставы','Плечи','ward',6,'Караул'],
 ['Сапоги дозора','Ноги','stride',2,'Караул'],
 ['Венец рассвета','Голова','magic',6,'Рассвет'],
 ['Посох зари','Рука','magic',8,'Рассвет'],
 ['Мантия солнца','Плечи','ward',8,'Рассвет'],
 ['Кольцо каменной воли','Кольцо','power',2,''],
 ['Печать следопыта','Кольцо','power',1,''],
 ['Осколок короны','Голова','power',3,'']
];
// [name, stat, bonus/rank, prerequisite ID, required rank, max rank, hero ID, min level]
const traits=[
 ['Тактика','power',2,null,0,3],['Стойкость','ward',6,null,0,3],['Чародейство','magic',5,null,0,3],['Поход','stride',1,null,0,3],
 ['Военное дело','power',4,0,2,1],['Стальная воля','ward',10,1,2,1],['Рунопись','magic',10,2,2,1],['Лёгкий шаг','stride',2,3,2,1],
 ['Управление','income',15,null,0,3],['Разведка','sight',1,null,0,3],
 ['Полководец','power',6,4,1,1,null,5],['Несокрушимый строй','ward',14,5,1,1,null,5],['Источник маны','mana',15,6,1,1,null,5],['Дальний марш','stride',3,7,1,1,null,5],
 ['Казначей','income',30,8,2,1],['Хранитель державы','income',50,14,1,1,null,5],['Знаток троп','sight',2,9,2,1],['Глаз сокола','sight',2,16,1,1,null,5],
 ['Тени подземелий','sight',2,null,0,1,'shoroh'],['Невидимый маршрут','stride',3,18,1,1,'shoroh',3],
 ['Живое дыхание','regen',4,null,0,1,'eivel'],['Щит древней рощи','ward',12,20,1,1,'eivel',3],
 ['Королевский сбор','income',25,null,0,1,'adelin'],['Клятва короны','power',5,22,1,1,'adelin',3],
 ['Сбор трофеев','spoils',40,null,0,1,'morveina'],['Прах и пламя','magic',12,24,1,1,'morveina',3],
 ['Рунная сталь','ward',9,null,0,1,'torvald'],['Молот Солнца','power',5,26,1,1,'torvald',3],
 ['Стальной порядок','power',3,null,0,1,'raimund'],['Клятва рубежа','ward',12,28,1,1,'raimund',3],
 ['Лесные знаки','sight',2,null,0,1,'thael'],['Путь сквозь чащу','stride',3,30,1,1,'thael',3],
 ['Чертежи крепостей','ward',8,null,0,1,'brunna'],['Кузнечная гильдия','income',40,32,1,1,'brunna',3],
 ['Клинок жара','power',3,null,0,1,'saira'],['Сердце вулкана','magic',12,34,1,1,'saira',3],
 ['Пепельные знаки','magic',7,null,0,1,'varrak'],['Вечный уголь','regen',6,36,1,1,'varrak',3],
 ['Чуткость к ветру','stride',2,null,0,1,'nereia'],['Звёздный курс','sight',3,38,1,1,'nereia',3],
 ['Стенка прилива','ward',9,null,0,1,'maren'],['Благословение воды','regen',6,40,1,1,'maren',3]
];
const talentBranches=[
 {name:'Война',desc:'Командование отрядами',ids:[0,4,10]},
 {name:'Защита',desc:'Защита до 60%',ids:[1,5,11]},
 {name:'Магия',desc:'Сила заклинаний и запас маны',ids:[2,6,12]},
 {name:'Логистика',desc:'Дальние переходы',ids:[3,7,13]},
 {name:'Управление',desc:'Лучший управляющий даёт доход',ids:[8,14,15]},
 {name:'Разведка',desc:'Раскрытие тумана войны',ids:[9,16,17]}
];
const heroClass={
 shoroh:{name:'Следопыт',desc:'Разведчик дальних земель и тайных дорог.',ids:[18,19]},
 eivel:{name:'Хранительница',desc:'Поддержка войск и восстановление магии.',ids:[20,21]},
 adelin:{name:'Властительница',desc:'Развитие экономики и командование армией.',ids:[22,23]},
 morveina:{name:'Ведьма сумерек',desc:'Трофеи с побеждённых стражей и разрушительная магия.',ids:[24,25]},
 torvald:{name:'Рунный кузнец',desc:'Крепкая оборона и мощные удары.',ids:[26,27]},
 raimund:{name:'Маршал',desc:'Защищал западные врата в годы междоусобиц. Ведёт войска в решающие атаки.',ids:[28,29]},
 thael:{name:'Лесной дозорный',desc:'Составляет карты древних чащ и открывает безопасные маршруты.',ids:[30,31]},
 brunna:{name:'Инженер',desc:'Восстанавливает укрепления кланов и налаживает работу мастерских.',ids:[32,33]},
 saira:{name:'Огненный маршал',desc:'Завоевала уважение огненных кланов в сражениях за Алую гору.',ids:[34,35]},
 varrak:{name:'Пепельный маг',desc:'Изучает рунные печати в жерлах потухших вулканов.',ids:[36,37]},
 nereia:{name:'Навигатор',desc:'Провела флот через штормовое море; ищет новые торговые пути.',ids:[38,39]},
 maren:{name:'Страж прилива',desc:'Защищает серебряные острова и восстанавливает силы союзников.',ids:[40,41]}
};
const heroHeritage=[
 ['Торговые гильдии','income',10],['Лунная кровь','mana',5],['Зрение леса','sight',1],
 ['Каменная выучка','ward',4],['Пламя крови','magic',3],['Попутный ветер','stride',1]
];
const bonusLabel={power:'к силе армии',ward:'п.п. защиты',magic:'к силе заклинаний',stride:'очк. движения в следующий день',income:'золота в день',sight:'кл. радиуса разведки',mana:'к запасу маны',regen:'маны при смене дня',spoils:'золота за первую победу над стражей объекта'};
const xpGoal=l=>100+50*(l-1);
function adventurer(r=state.roster[state.activeIndex]){
 if(!r.progress){
  const p=r.progress={level:1,xp:0,points:0,skills:[],bag:[],gear:{}};
  for(const item of r.artifacts||[]){
   const id=relics.findIndex(x=>x[0]===item.name);
   if(id>=0){p.bag.push(id);p.gear[relics[id][1]]=id}
  }
 }
 const p=r.progress;
 if(!Number.isInteger(r.originRace))r.originRace=homeRace();
 p.skills??=[];p.bag??=[];p.gear??={};p.level??=1;p.xp??=0;p.points??=0;
 if(p.talentVersion!==2){p.points++;p.talentVersion=2;}
 p.schools??={};
 return p;
}
function modifiers(r){
 const p=adventurer(r),a={power:p.level-1,ward:0,magic:0,stride:0,income:0,sight:0,mana:0,regen:0,spoils:0};
 const heritage=heroHeritage[r.originRace];if(heritage)a[heritage[1]]+=heritage[2];
 for(const [i,rank] of p.skills.entries()){
  const t=traits[i];if(rank&&t&&(!t[6]||t[6]===r.id))a[t[1]]+=t[2]*Math.min(rank,t[5]);
 }
 const sets={};
 for(const code of Object.values(p.gear)){
  if(!relics[code]||!p.bag.includes(code))continue;
  const [,,stat,bonus,set]=relics[code];a[stat]+=bonus;if(set)sets[set]=(sets[set]||0)+1;
 }
 if(sets['Караул']===3)a.power+=5;
 if(sets['Рассвет']===3)a.magic+=14;
 a.ward=Math.min(60,a.ward);a.sight=Math.min(10,a.sight);a.sets=sets;return a;
}
function realmTalentIncome(k){
 if(!k||k.ai||!state)return 0;
 const roster=state.seats?state.seats.find(s=>s.playerKingdomId===k.id)?.roster:k.id===state.playerKingdomId?state.roster:null;
 return Math.max(0,...(roster||[]).map(r=>{if(!Number.isInteger(r.originRace))r.originRace=nation(getNode(k.capitalId));return modifiers(r).income})); // best steward; no stacking
}
function gainXP(amount){
 const p=adventurer();p.xp+=amount;
 log('Получено опыта · +'+amount);
 while(p.xp>=xpGoal(p.level)){
  p.xp-=xpGoal(p.level);p.level++;p.points++;
  log(heroById(state.hero).name+' · уровень '+p.level+'. Доступно очко навыков.');
 }
}
function findRelic(){
 const p=adventurer(),id=relics.findIndex((x,i)=>!p.bag.includes(i));
 if(id<0){state.gold+=70;log('Все реликвии собраны. Получено 70 золота.');return '70 золота'}
 p.bag.push(id);const [name,slot]=relics[id];p.gear[slot]??=id;
 log('Найден предмет «'+name+'».');return name;
}
function skillAllowed(i,p,r=state.roster[state.activeIndex]){
 const t=traits[i];if(!t)return false;
 const [,,,parent,required,max,hero,minLevel]=t;
 return (!hero||hero===r.id)&&p.level>=(minLevel||1)&&(p.skills[i]||0)<max&&(parent==null||(p.skills[parent]||0)>=required);
}
function profileEditable(){return !!state&&!battle&&!marching&&!editorMode&&!state.won&&!state.lost&&(!online||!networkBusy&&state.seat===online.seat)}
function progressChanged(){
 render();drawProfile();
 if(storyActive())storyCheckpoint();
}
function learn(i){
 const p=adventurer();
 if(!profileEditable()||p.points<=0||!skillAllowed(i,p))return false;
 p.points--;p.skills[i]=(p.skills[i]||0)+1;
 log('Изучен талант «'+traits[i][0]+'».');progressChanged();return true;
}
function spellMasteryAllowed(kind,r=state.roster[state.activeIndex]){
 const p=adventurer(r);
 return ['Огонь','Вода','Земля','Воздух'].includes(kind)&&!!p.skills[2]&&(!p.masterSchool||p.masterSchool===kind)&&(p.schools[kind]||0)<3;
}
function learnSchool(kind){
 const r=state.roster[state.activeIndex],p=adventurer(r);
 if(!profileEditable()||!p.points||!spellMasteryAllowed(kind,r))return false;
 p.points--;p.masterSchool=kind;p.schools[kind]=(p.schools[kind]||0)+1;
 log('Мастерство школы «'+kind+'» · '+p.schools[kind]+'/3');progressChanged();return true;
}
function profileSummary(){
 const p=adventurer();
 $('profileOpen').textContent='Герой · Ур. '+p.level+(p.points?'  ✦ '+p.points+' очк.':'  ·  '+p.xp+' / '+xpGoal(p.level)+' опыта');
 $('profileOpen').classList.toggle('primary',p.points>0);
}
let profileTab='talents';
function selectProfileTab(tab){
 profileTab=tab;
 for(const [key,id] of [['talents','profileTalents'],['gear','profileGear'],['magic','profileMagic']]){
  $(id).hidden=key!==tab;$('tab'+key[0].toUpperCase()+key.slice(1)).setAttribute('aria-pressed',String(key===tab));
 }
}
function talentCard(i,r,p){
 const [name,key,amt,parent,required,max,,minLevel]=traits[i],rank=p.skills[i]||0;
 const box=document.createElement('div');box.className='talent-node'+(rank?' invested':'')+(!skillAllowed(i,p,r)&&rank<max?' locked':'');
 const title=document.createElement('strong');title.textContent=name;box.append(title);
 const detail=document.createElement('small');detail.textContent='+'+amt+' '+bonusLabel[key]+' за ранг';box.append(detail);
 const ranks=document.createElement('div');ranks.className='talent-ranks';
 for(let j=0;j<max;j++){const mark=document.createElement('span');mark.className=j<rank?'filled':'';ranks.append(mark)}box.append(ranks);
 const note=document.createElement('small');note.className='talent-requirement';
 const blocks=[];
 if(parent!=null&&(p.skills[parent]||0)<required)blocks.push(traits[parent][0]+' '+required+' ур.');
 if(p.level<(minLevel||1))blocks.push('Герой '+minLevel+' ур.');
 note.textContent=rank>=max?'Изучено':blocks.length?'Нужно: '+blocks.join(' · '):'Ранг '+rank+'/'+max;box.append(note);
 const button=townButton(box,rank>=max?'Освоено':'Изучить · 1 очко',()=>learn(i),!profileEditable()||!p.points||!skillAllowed(i,p,r),!rank&&skillAllowed(i,p,r)&&p.points>0);
 button.setAttribute('aria-label',name+' · '+button.textContent);
 return box;
}
function drawProfile(){
 const r=state.roster[state.activeIndex],p=adventurer(r),a=modifiers(r),hero=heroById(r.id),cls=heroClass[r.id];
 $('profileTitle').textContent=hero.name+' · Уровень '+p.level;
 $('profileFace').innerHTML=figure(r.id)+'<img alt="" class="hero-portrait-image" src="'+heroPortrait(r.id)+'">';
 $('profileClass').textContent=cls.name+' · '+hero.skill;
 const heritage=heroHeritage[r.originRace];$('profileHeritage').textContent=heritage?PEOPLES[r.originRace].name+' · '+heritage[0]+': +'+heritage[2]+' '+bonusLabel[heritage[1]]:'';
 $('profileXP').textContent='Опыт '+p.xp+' / '+xpGoal(p.level)+' · Очки навыков: '+p.points;
 $('xpMeter').max=xpGoal(p.level);$('xpMeter').value=p.xp;
 $('bonuses').replaceChildren();
 for(const [label,value] of [['Сила армии','+'+a.power],['Защита',a.ward+'%'],['Магия','+'+a.magic],['Ход за день',daily(r.id)],['Разведка',8+a.sight+' кл.'],['Мана',mana(r)+'/'+maxMana(r)],['Доход','+'+a.income],['Трофеи','+'+a.spoils]]){
  const box=document.createElement('div'),b=document.createElement('strong'),small=document.createElement('small');b.textContent=value;small.textContent=label;box.append(b);box.append(small);$('bonuses').append(box);
 }
 $('heroSpecialty').replaceChildren();
 const specialTitle=document.createElement('h3');specialTitle.textContent=cls.name;const desc=document.createElement('p');desc.textContent=cls.desc;
 $('heroSpecialty').append(specialTitle);$('heroSpecialty').append(desc);
 const unique=document.createElement('div');unique.className='specialty-nodes';for(const id of cls.ids)unique.append(talentCard(id,r,p));$('heroSpecialty').append(unique);
 const skills=$('skillGrid');skills.replaceChildren();
 for(const branch of talentBranches){
  const section=document.createElement('section'),title=document.createElement('h4'),sub=document.createElement('small');
  title.textContent=branch.name;sub.textContent=branch.desc;section.append(title);section.append(sub);
  for(const id of branch.ids)section.append(talentCard(id,r,p));skills.append(section);
 }
 const inv=$('inventory');inv.replaceChildren();$('gearSlots').replaceChildren();
 for(const slot of ['Голова','Плечи','Рука','Кольцо','Ноги']){
  const box=document.createElement('div'),title=document.createElement('small'),name=document.createElement('strong');title.textContent=slot;name.textContent=relics[p.gear[slot]]?.[0]||'Пусто';box.append(title);box.append(name);$('gearSlots').append(box);
 }
 if(!p.bag.length)inv.textContent='Пока пусто. Ищи сундуки, алтари и охраняемые руины.';
 for(const id of p.bag){
  if(!relics[id])continue;
  const [name,slot,key,amt,set]=relics[id],on=p.gear[slot]===id,row=document.createElement('div'),desc=document.createElement('span');
  desc.textContent=name+' · '+slot+' · +'+amt+' '+bonusLabel[key]+(set?' · '+set:'');row.append(desc);
  townButton(row,on?'Снять':'Надеть',()=>{
   if(!profileEditable())return;
   if(on)delete p.gear[slot];else p.gear[slot]=id;progressChanged();
  },!profileEditable(),on);inv.append(row);
 }
 $('setBonus').textContent='Караул '+(a.sets['Караул']||0)+'/3 · +5 силы за комплект. Рассвет '+(a.sets['Рассвет']||0)+'/3 · +14 к магии.';
 const schoolGrid=$('schoolGrid');schoolGrid.replaceChildren();
 const descriptions={'Огонь':'Дополнительный урон огнём.','Вода':'Дополнительное лечение.','Земля':'Сильнее гранитный щит и ядовитые шипы.','Воздух':'Сильнее шквал и благословение атаки.'};
 for(const kind of Object.keys(descriptions)){
  const box=document.createElement('section'),title=document.createElement('h4'),detail=document.createElement('p'),rank=p.schools[kind]||0;
  title.textContent=kind+' · '+rank+'/3';detail.textContent=descriptions[kind]+' За ранг: −1 маны; '+(kind==='Земля'?'+4 урона шипами и +7,5 п.п. защиты щита.':kind==='Воздух'?'+4 урона шквалом и +10 п.п. атаки от благословения.':'+4 к эффекту заклинания.');box.append(title);box.append(detail);
  const note=document.createElement('small');note.textContent=!p.skills[2]?'Нужен талант «Чародейство»':p.masterSchool&&p.masterSchool!==kind?'Выбрана школа '+p.masterSchool:rank===3?'Мастерство достигнуто':'Можно выбрать специализацию';box.append(note);
  townButton(box,rank?'Усилить · 1 очко':'Выбрать · 1 очко',()=>learnSchool(kind),!profileEditable()||!p.points||!spellMasteryAllowed(kind,r));schoolGrid.append(box);
 }
 $('schoolStatus').textContent=p.masterSchool?'Твоя школа: '+p.masterSchool:'Можно выбрать одну школу после первого ранга «Чародейства».';
 selectProfileTab(profileTab);
}
$('profileOpen').onclick=()=>{profileTab='talents';drawProfile();$('profile').showModal()};
$('profileClose').onclick=()=>$('profile').close();
$('tabTalents').onclick=()=>selectProfileTab('talents');$('tabGear').onclick=()=>selectProfileTab('gear');$('tabMagic').onclick=()=>selectProfileTab('magic');

// assets/army.js
// Legacy slots 0–17 keep their meaning. 18–41 extend each culture. 42–83 are veterans.
const extraUnits=[
 ['Паладины','Сокольники','Монахи','Небесные львы'],
 ['Призраки','Вороны ночи','Пожиратели снов','Звёздные личи'],
 ['Лесные коты','Белые совы','Терновники','Драконы рощи'],
 ['Молотобойцы','Горные грифы','Алхимики','Титаны недр'],
 ['Берсерки','Огнептицы','Пепельные осы','Владыки лавы'],
 ['Скаты','Крылатки','Медузы','Кракены']
];
function species(code){
 const basic=code%42,veteran=code>=42,legacy=basic<18;
 const race=legacy?Math.floor(basic/3):Math.floor((basic-18)/4);
 const tier=legacy?[1,2,7][basic%3]:3+(basic-18)%4;
 const p=PEOPLES[race],index=basic%3;
 const name=legacy?p.names[index]:extraUnits[race][tier-3];
 return {name:(veteran?'★ ':'')+name,race,tier,veteran,ranged:tier===2||tier===5,
 power:(legacy?p.power[index]:.96+.104*tier+race*.019)*(veteran?1.24:1),
 armor:(legacy?p.armor[index]:5+tier+race)+(veteran?6:0),
 fee:legacy?p.fee[index]:tier*15+race,ability:['','Щит','Стрельба','Регенерация','Полёт','Яд','Натиск','Ярость'][tier]};
}
function enlistCode(race,tier){return tier===7?race*3+2:tier<=2?race*3+tier-1:18+race*4+tier-3}
// Each culture has seven original illustrated sprites in a 4×2 texture atlas.
const creatureAtlases=['humans','noctari','elves','dwarves','ignars','marids'];
// Preload through an HTML Image: SVG load events are not reliable in every browser.
if(typeof document!=='undefined'&&typeof Image!=='undefined'){
 const artCache=new Map(),registered=new WeakSet();
 function watchArt(node){
  if(registered.has(node))return;
  registered.add(node);
  const url=node.getAttribute('href');
  if(!url)return;
  if(!artCache.has(url)){
   artCache.set(url,new Promise(resolve=>{
    const img=new Image();
    img.onload=()=>resolve(true);
    img.onerror=()=>resolve(false);
    img.src=url;
   }));
  }
  artCache.get(url).then(ok=>{
   if(ok&&node.isConnected)node.closest('.unit-sprite')?.classList.add('unit-ready');
  });
 }
 function scanArt(root){
  if(root.nodeType!==1)return;
  if(root.matches('image.unit-art'))watchArt(root);
  root.querySelectorAll('image.unit-art').forEach(watchArt);
 }
 new MutationObserver(records=>{
  for(const record of records)for(const node of record.addedNodes)scanArt(node);
 }).observe(document.documentElement,{childList:true,subtree:true});
 scanArt(document.documentElement);
 document.addEventListener('error',event=>{
  const target=event.target;
  if(target?.classList?.contains('unit-art'))target.closest('.unit-sprite')?.classList.remove('unit-ready');
 },true);
}
const pendingCreaturePacks=new Set();
function requestCreaturePack(name){
 if(window.georgrandLite||pendingCreaturePacks.has(name)||!document.head?.appendChild)return;
 pendingCreaturePacks.add(name);
 const script=document.createElement('script');script.async=true;script.src='assets/illustrations-'+name+'.js?v=3.5';
 document.head.appendChild(script);
}
function creature(code){
 const s=species(code),slot=s.tier-1,col=slot%4,row=Math.floor(slot/4);
 const cls='person unit-sprite'+(s.veteran?' veteran':'')+(s.tier===4?' winged':'')+(s.tier===7?' elite-unit':'');
 const insignia=s.veteran?'<g class="veteran-insignia" stroke-linejoin="round"><path d="M75 5L88 8 96 5 94 18 86 23 77 18Z" fill="#222b32" stroke="#f6ce77" stroke-width="1.5"/><path d="M79 12L86 8 93 12M79 17L86 13 93 17" fill="none" stroke="#fce2a4" stroke-width="2"/></g>':'';
 const name=creatureAtlases[s.race],embedded=!window.georgrandLite&&globalThis.GEORGRAND_ART?.[name]?.[slot];if(!embedded&&typeof document!=='undefined')requestCreaturePack(name);
 const fallback=basicFigure(s.race*3+([1,3,6].includes(s.tier)?0:s.ranged?1:2)).replace('class="person"','class="unit-fallback" width="100" height="100"');
 // Single, self-contained sprite eliminates a separate image request and SVG viewport clipping.
 // If an illustration script was unavailable, use the public atlas and the same vector fallback.
 const art=embedded?'<image href="'+embedded+'" x="0" y="0" width="100" height="100" class="unit-art" preserveAspectRatio="xMidYMid meet"/>':
  '<svg x="0" y="0" width="100" height="100" viewBox="'+(col*256)+' '+(row*256)+' 256 256" overflow="hidden"><image href="assets/units-'+name+'.webp?v=3.5" width="1024" height="512" class="unit-art"/></svg>';
 return '<svg class="'+cls+'" viewBox="0 0 100 100" aria-hidden="true" focusable="false">'+
 '<ellipse class="unit-shadow" cx="50" cy="93" rx="33" ry="5.3" fill="#081914" opacity=".55"/>'+
 (s.veteran?'<ellipse cx="50" cy="93" rx="36" ry="6.8" fill="none" stroke="#f1cc6b" opacity=".85" stroke-width="1.7"/>':'')+
 '<g class="unit-pose">'+fallback+art+'</g>'+insignia+'</svg>';
}
function illustratedGuard(kind){
 // Neutral defenders get their own visual identity while preserving combat stats.
 return creature(kind==='hunter'?1:enlistCode(3,3));
}
function drawBestiary(){
 const race=Number($('bestiaryRace').value)||0,vet=$('bestiaryVeteran').checked,box=$('bestiaryGrid');
 box.replaceChildren();$('bestiaryTheme').textContent=PEOPLES[race].theme;
 for(let tier=1;tier<=7;tier++){
  const code=enlistCode(race,tier)+(vet?42:0),s=species(code),card=document.createElement('article');
  card.className='beast-card';card.style.setProperty('--race-accent',PEOPLES[race].color);
  card.innerHTML='<div class="beast-art" data-pose="idle"><span class="battle-figure">'+creature(code)+'<span class="battle-frame" aria-hidden="true"></span></span></div><div class="beast-copy"><small>Уровень '+tier+'</small><h3>'+s.name+'</h3><span>'+s.ability+' · '+(s.ranged?'Стрелок':'Ближний бой')+'</span><div class="beast-stats"><span>Урон ×'+s.power.toFixed(2)+'</span><span>Броня '+s.armor+'%</span></div><button type="button" class="beast-preview">Показать</button></div>';
  const stage=card.querySelector('.beast-art'),button=card.querySelector('.beast-preview');
  styleUnitMotion(stage,code);if(tier===1){stage.classList.add('motion-infantry');stage.style.setProperty('--infantry-row',(race*20)+'%');requestMotionAtlas('infantry')}
  button.setAttribute('aria-label','Показать анимацию: '+s.name);
  button.onclick=()=>previewUnitMotion(card,code,$('bestiaryMotionMode').value||'attack');
  box.append(card);
 }
}
function openBestiary(){
 const select=$('bestiaryRace');if(!select.options.length)PEOPLES.forEach((p,i)=>{const o=document.createElement('option');o.value=i;o.textContent=p.name;select.append(o)});
 select.value=String(state?homeRace():racePick());drawBestiary();$('bestiaryDialog').showModal();
}
$('bestiaryStart').onclick=openBestiary;$('bestiaryArmy').onclick=openBestiary;
$('bestiaryRace').onchange=drawBestiary;$('bestiaryVeteran').onchange=drawBestiary;
$('bestiaryClose').onclick=()=>$('bestiaryDialog').close();
function formations(r){
 const all=groups(r),out=[];
 for(const g of all){
  const n=Math.min(g.size-1,r.split?.[g.code]||0);
  out.push({...g,size:g.size-n});
  if(n)out.push({...g,size:n});
 }
 const order=r.order||[];
 return out.sort((a,b)=>(order.includes(a.code)?order.indexOf(a.code):99)-(order.includes(b.code)?order.indexOf(b.code):99));
}
function armyPanel(){
 const r=state.roster[state.activeIndex],list=$('formations');list.replaceChildren();
 const a=formations(r);
 $('unitCount').textContent='В бой выходят первые семь отрядов. Остальные ждут в резерве. Удача даёт двойной удар, высокий дух усиливает атаку.';
 for(const g of groups(r)){
  const s=species(g.code),row=document.createElement('div');
  row.innerHTML='<span class="unitIcon">'+creature(g.code)+'</span><span>'+g.name+' ×'+g.size+' · Ур. '+s.tier+' · '+s.ability+'<br>Урон ×'+s.power.toFixed(2)+' · броня '+s.armor+'% · '+(a.findIndex(x=>x.code===g.code)<7?'В строю':'Резерв')+'</span>';
  const split=r.split?.[g.code]&&g.size>1;
  townButton(row,split?'Объединить':'Разделить',()=>{r.split??={};r.split[g.code]=split?0:Math.floor(g.size/2);armyPanel()},g.size<2);
  townButton(row,'В начало',()=>{r.order=[g.code,...(r.order||[]).filter(x=>x!==g.code)];armyPanel()});
  list.append(row);
 }
 $('armyDialog').showModal();
}
function musterPanel(){
 const n=managedTown();if(!n)return;
 const c=townData(n),r=state.roster[state.activeIndex],present=heroInTown(n),roster=present?maintainRanks(r):state.nodes[n.id].reserve,box=$('musterList');
 box.replaceChildren();
 const keys=['barracks','archery','market','wall','guild','forge','elite'];
 for(let tier=1;tier<=7;tier++){
  const id=keys[tier-1],code=enlistCode(c.race,tier),s=species(code),site=cultureSites(c.race)[id];
  const row=document.createElement('div'),ready=c.level[id],qty=c.stock[id]||0;
  const count=roster.filter(k=>k===code).length;
  row.innerHTML='<span class="unitIcon">'+creature(code)+'</span><span>'+tier+' · '+s.name+' · '+s.ability+'<br>'+site.name+' · '+(ready?'доступно '+qty+' (+'+growth(c,id)+' в неделю)':'не построено')+'</span>';
  if(!ready)townButton(row,'К зданию',()=>{$('muster').close();chooseSite(id)});
  else{
   townButton(row,'Нанять · '+s.fee,()=>{townTransaction([s.fee],()=>{c.stock[id]--;townRecruits(n,code,1)},s.name+' · +1');musterPanel()},qty<1||state.gold<s.fee);
   const fee=Math.ceil(s.fee*.6);
   townButton(row,'★ Улучшить · '+fee,()=>{townTransaction([fee],()=>{roster[roster.indexOf(code)]=code+42},'Улучшен боец · '+s.name);musterPanel()},!count||!c.level.forge||state.gold<fee);
  }
  box.append(row);
 }
 $('musterFunds').textContent='Золото · '+state.gold+'. '+(present?'Наём в отряд героя.':'Наём в гарнизон города.')+' Для улучшения нужен обычный боец и кузница. Ветеран получает +24% урона и 6% брони.';
 $('muster').showModal();
}
$('armyOpen').onclick=armyPanel;$('armyClose').onclick=()=>$('armyDialog').close();
$('musterOpen').onclick=musterPanel;$('musterClose').onclick=()=>$('muster').close();


// assets/peoples.js
// Town culture is a property of the site, independent of its current owner.
const PEOPLES=[
 {name:'Люди',theme:'Крепости золотой долины',color:'#e0b65d',sky:'#497da2',land:'#55834b',roof:'#25628b',stone:'#eec78a',
 sites:['Двор короны','Караульный двор','Стрелковая школа','Орлиная скала'],needs:['barracks','barracks','market','hall','wall archery'],
 names:['Копейщики','Арбалетчики','Грифоны'],power:[1,1.1,1.55],armor:[12,0,12],fee:[20,38,105],growth:[7,4,2]},
 {name:'Ноктари',theme:'Шпили вечных сумерек',color:'#cfa9f8',sky:'#241e58',land:'#353358',roof:'#634884',stone:'#a79aba',
 sites:['Лунный чертог','Склеп клятв','Зал эха','Разлом ночи'],needs:['guild','barracks','archery','market','guild archery'],
 names:['Теневые рыцари','Заклинатели','Лунные змеи'],power:[1.15,1.23,1.85],armor:[0,0,0],fee:[22,42,115],growth:[6,4,2]},
 {name:'Эльфы',theme:'Живые кроны леса',color:'#9fe58e',sky:'#287869',land:'#2b693f',roof:'#488349',stone:'#e6c182',
 sites:['Сердце рощи','Дубовый круг','Дозор крон','Чаща снов'],needs:['hall','archery','market','archery','guild wall'],
 names:['Дриады','Листострелы','Древни'],power:[.92,1.35,1.32],armor:[5,0,34],fee:[16,36,100],growth:[9,5,2]},
 {name:'Гномы',theme:'Цитадели под хребтом',color:'#efad73',sky:'#536273',land:'#655047',roof:'#943e27',stone:'#b0a394',
 sites:['Горный трон','Каменный зал','Цех грома','Сердце горы'],needs:['forge','forge','barracks','wall','forge wall'],
 names:['Щитоносцы','Громобои','Медные големы'],power:[.95,1.12,1.43],armor:[25,12,38],fee:[25,43,130],growth:[6,3,2]},
 {name:'Игнары',theme:'Крепости вулканов',color:'#ff9270',sky:'#52273c',land:'#59312c',roof:'#b33f21',stone:'#a75a42',
 sites:['Алый дворец','Круг пепла','Жаровни','Гнездо жара'],needs:['market','guild','archery','barracks','forge guild'],
 names:['Саламандры','Огнемёты','Огненные виверны'],power:[1.25,1.3,2],armor:[0,0,0],fee:[24,45,145],growth:[6,4,1]},
 {name:'Мариды',theme:'Порт на серебряных волнах',color:'#8be2ed',sky:'#308aa4',land:'#45949b',roof:'#207496',stone:'#f2e4c0',
 sites:['Жемчужный двор','Портовая стража','Маяк прилива','Храм глубин'],needs:['market','archery','wall','market','guild forge'],
 names:['Тритоны','Сирены','Левиафаны'],power:[1.04,1.15,1.74],armor:[8,8,20],fee:[18,39,130],growth:[8,4,2]}
];
const dwellings=['barracks','archery','elite'];
const nation=n=>Number.isInteger(n?.people)&&PEOPLES[n.people]?n.people:0;
const homeRace=()=>nation(getNode(state.playerCapitalId||'town'));
let chosenPeople=0;
const racePick=()=>chosenPeople;
function choosePeople(i){chosenPeople=PEOPLES[Number(i)]?Number(i):0;$('peopleChoice').value=String(chosenPeople);previewPeople();}
function assignPeoples(){
 const towns=NODES.filter(n=>n.type==='town');
 const pick=racePick();
 towns.forEach((n,i)=>{
  const people=n.standard||i===0||!PEOPLES[n.people]?(pick+i)%6:n.people,template=KINGDOM_TEMPLATES[people];
  n.people=people;n.kingdomName=template.name;n.kingdomColor=PEOPLES[people].color;
  if(n.standard||KINGDOM_TEMPLATES.some(t=>t.capital===n.name))n.name=template.capital;
 });
}
function addFreeTowns(){
 const camp=getNode('enemycamp');
 Object.assign(camp,{type:'town',standard:true,icon:'🏰',desc:'Цитадель соперника. Захвати её, чтобы нанять местных бойцов.'});
 [[21,23],[31,84],[61,70],[79,10]].forEach(([x,y],i)=>{
  const id='haven'+i,near=['village','wood','mountain','shrine'][i];
  NODES.push({id,name:'Вольный город',standard:true,free:true,guard:6+i,links:[near],type:'town',x,y,icon:'🏰',desc:'Вольный город. Победи защитников, чтобы управлять городом.'});
  getNode(near).links.push(id);
 });
}
function cultureSites(race){
 const p=PEOPLES[race],sites={};
 for(const [id,s] of Object.entries(SITES))sites[id]={...s,requires:[]};
 sites.hall.name=p.sites[0];
 for(const [i,id] of dwellings.entries()){
  const s=sites[id];s.name=p.sites[i+1];
  s.text=p.names[i]+' · '+(i===1?'стрелки':i===2?'элита':'ближний бой')+' · урон ×'+p.power[i]+' · броня '+p.armor[i]+'%. Прирост +'+p.growth[i]+' в неделю.'+(i===0?' Улучшение даёт ещё 4.':'');
 }
 ['archery','wall','forge','guild','elite'].forEach((id,i)=>{
  sites[id].requires=p.needs[i].split(' ').map(key=>[key,key==='hall'&&id==='guild'?2:1]);
 });
 sites.elite.requires.push(['hall',2]);
 sites.elite.prices=[[250+race*10,3,2]];
 return sites;
}
function treeView(){
 const n=managedTown();if(!n)return;
 const c=townData(n),sites=cultureSites(c.race),box=$('treeList');
 box.replaceChildren();
 $('treeName').textContent=PEOPLES[c.race].name+' · развитие города';
 const chain=(key,level=1)=>{
  const s=sites[key],done=(c.level[key]||0)>=level;
  const el=document.createElement('div');el.className='branch';
  const btn=townButton(el,(done?'✓ ':'')+s.name+(level>1?' II':''),()=>{$('tree').close();chooseSite(key)},false,done);
  btn.title=done?'Построено':'Перейти к стройке';
  if(!done&&s.requires.length){
   const list=document.createElement('div');
   for(const [k,l] of s.requires)list.append(chain(k,l));
   el.append(list);
  }
  return el;
 };
 for(const id of ['elite','archery','wall','forge','guild','market','barracks','hall'])box.append(chain(id,['hall','barracks'].includes(id)?2:1));
 $('tree').showModal();
}
// Numeric unit ids use three consecutive slots per culture.
function maintainRanks(r){
 if(!Array.isArray(r.ranks)){
  const arrows=archers(r);
  r.ranks=Array.from({length:r.troops},(_,i)=>homeRace()*3+Number(i>=r.troops-arrows));
 }
 while(r.ranks.length<r.troops)r.ranks.push(homeRace()*3);
 while(r.ranks.length>r.troops){
  const idx=r.ranks.findIndex((k,i)=>i>0&&k%3===0);
  r.ranks.splice(idx<0?-1:idx,1);
 }
 r.ranged=r.ranks.filter(k=>species(k).ranged).length;
 return r.ranks;
}
function groups(r){
 const count=new Map();
 for(const code of maintainRanks(r))count.set(code,(count.get(code)||0)+1);
 return [...count].map(([code,size])=>({code,size,name:species(code).name}));
}
function composition(r){return groups(r).map(g=>g.name+' ×'+g.size).join(' · ')}
const raceTraits=['Защитники с крепкой бронёй и доступной пехотой.','Сильная магия и мощная элита.','Многочисленная армия и меткие стрелки.','Тяжёлая броня и стойкие защитники.','Высокий урон и дорогие элитные существа.','Морские народы с гибкой армией и мощными левиафанами.'];
const raceArt=['humans','noctari','elves','dwarves','ignars','marids'];
const raceButtons=[];
function renderRaceCards(){
 const box=$('raceCards');box.replaceChildren();raceButtons.length=0;
 PEOPLES.forEach((p,i)=>{
  const b=document.createElement('button');b.className='race-card';b.type='button';
  b.style.setProperty('--race-accent',p.color);
  b.innerHTML='<span class="race-visual"><span class="race-symbol">♜</span><img alt="" loading="lazy" decoding="async" class="hero-portrait-image" src="'+heroPortrait(raceArt[i])+'"></span><span class="race-copy"><b>'+p.name+'</b><small>'+KINGDOM_TEMPLATES[i].capital+'</small></span>';
  b.onclick=()=>choosePeople(i);
  raceButtons.push(b);box.append(b);
 });
}
function previewPeople(){
 const pick=racePick(),p=PEOPLES[pick];if(!raceButtons.length)renderRaceCards();
 raceButtons.forEach((b,i)=>{b.classList.toggle('selected',i===pick);b.setAttribute('aria-pressed',String(i===pick))});
 $('lineage').style.setProperty('--race-accent',p.color);
 $('lineage').innerHTML='<div class="race-description"><strong>'+p.theme+'</strong><span>'+raceTraits[pick]+'</span><span class="race-heritage">'+heroHeritage[pick][0]+': +'+heroHeritage[pick][2]+' '+bonusLabel[heroHeritage[pick][1]]+'</span></div><div class="race-units">'+p.names.map((name,i)=>'<span>'+creature(pick*3+i)+'<span>'+name+'</span></span>').join('')+'</div>';
}
PEOPLES.forEach((p,i)=>{
 const o=document.createElement('option');o.value=i;o.textContent=p.name+' · '+KINGDOM_TEMPLATES[i].capital;$('peopleChoice').append(o);const t=document.createElement('option');t.textContent=p.name;t.value=i;$('townRace').append(t);
});
$('peopleChoice').onchange=()=>choosePeople($('peopleChoice').value);choosePeople(0);
$('treeOpen').onclick=treeView;
$('treeClose').onclick=()=>$('tree').close();


// assets/magic.js
function maxMana(r){return 20+5*adventurer(r).level+(r.runes?10:0)+modifiers(r).mana}
function mana(r){return r.mana??=maxMana(r)}
function restMana(r){r.mana=Math.min(maxMana(r),mana(r)+6+modifiers(r).regen)}
const schools=[
 ['Огонь','Угольная стрела',6,'18 урона одной цели'],
 ['Вода','Живой источник',5,'Восстанавливает 18 здоровья союзнику',true],
 ['Земля','Гранит',5,'Союзник получает половину урона до конца боя',true],
 ['Воздух','Шквал',8,'12 урона всем врагам'],
 ['Огонь','Пепельный вихрь',11,'30 урона цели и 12 соседним врагам'],
 ['Вода','Прилив',10,'Восстанавливает 16 здоровья всем союзникам',true],
 ['Земля','Ядовитые шипы',8,'14 урона и яд на три хода'],
 ['Воздух','Ветер победы',9,'Усиливает атаку отряда на 40% до конца боя',true]
];
const schoolRank=(r,id)=>adventurer(r).schools[schools[id][0]]||0;
const spellCost=(r,id)=>Math.max(1,schools[id][2]-schoolRank(r,id));
function openBook(){
 if(battle&&(battle.busy||actor().enemy))return;
 const r=state.roster[state.activeIndex];
 $('bookTitle').textContent='Книга заклинаний · '+mana(r)+' / '+maxMana(r);
 const box=$('spells');box.replaceChildren();
 schools.forEach(([kind,title,baseCost,desc,ally],id)=>{
  const cost=spellCost(r,id),rank=schoolRank(r,id);
  const locked=id>=4&&!r.runes;
  const row=document.createElement('div');
  row.textContent=kind+' · '+desc+(rank?' · Мастерство '+rank+'/3':'');
  townButton(row,title+' · '+cost+(locked?' · Башня рун':''),()=>{
   battle.chant=id;$('book').close();
   $('battleLog').textContent=title+' · Выбери '+(ally?'союзника':'врага')+'. Повторно открой книгу для отмены.';
  },locked||cost>mana(r)||!battle||battle.magicRound===battle.round);
  box.append(row);
 });
 if(battle)battle.chant=null;
 $('book').showModal();
}
async function enchant(id,target){
 combatSound(true);
 const r=state.roster[state.activeIndex],rank=schoolRank(r,id),bonus=modifiers(r).magic+rank*4;
 const [kind,title]=schools[id],cost=spellCost(r,id);
 if(mana(r)<cost||id>=4&&!r.runes)return;
 r.mana=mana(r)-cost;battle.magicRound=battle.round;battle.chant=null;
 const heal=(v,value)=>v.hp=Math.min(v.max,v.hp+value+bonus);
 for(const v of living()){
  if(id===3&&v.enemy)v.hp=Math.max(0,v.hp-12-bonus);
  if(id===5&&!v.enemy)heal(v,16);
  if(id===4&&v.enemy&&neighbours(target.at).includes(v.at))v.hp=Math.max(0,v.hp-12-rank*4);
 }
 if(id===1)heal(target,18);
 if(id===2)target.stone=.5-rank*.075;
 if(id===7)target.gust=1.4+rank*.1;
 if(id===6)target.poison=3;
 if([0,4,6].includes(id))target.hp=Math.max(0,target.hp-([18,0,0,0,30,0,14][id]+bonus));
 $('battleLog').textContent=kind+' · '+title+' → '+target.name;
 const el=piece(target);
 if(target.hp<=0||[0,4,6].includes(id))await reactToHit(el,target,0,-1,true);
 else await battleAnimation(battleMotionArt(el),[{filter:'brightness(1)'},{filter:'brightness(1.65)'},{filter:'brightness(1)'}],280);
}
$('bookClose').onclick=()=>$('book').close();
$('bookOpen').onclick=openBook;$('bookInfo').onclick=openBook;


// assets/diplomacy.js
// Relations and territorial control are derived from the same authoritative world state.
const DIP_LABEL={war:'Война',truce:'Перемирие',peace:'Мир',alliance:'Союз'};
const DIP_COST={truce:75,peace:100,gift:60,trade:40,alliance:80,war:0,untrade:0};
function dipKey(a,b){return 'r:'+ [a,b].map(x=>encodeURIComponent(String(x)).replace(/~/g,'%7E').replace(/'/g,'%27')).sort().join('~')}
function diplomacyInit(){
 if(!state)return;
 if(!state.diplomacy||typeof state.diplomacy!=='object'||Array.isArray(state.diplomacy))state.diplomacy={};
 if(!Array.isArray(state.worldJournal))state.worldJournal=[];
 for(let i=0;i<state.kingdoms.length;i++)for(let j=i+1;j<state.kingdoms.length;j++){
  const a=state.kingdoms[i],b=state.kingdoms[j],key=dipKey(a.id,b.id);let r=state.diplomacy[key];
  if(!r||!Object.hasOwn(DIP_LABEL,r.status))r=state.diplomacy[key]={status:'war',trust:-25,trade:false,until:0,changed:1};
  r.trust=Math.max(-100,Math.min(100,Number(r.trust)||0));r.trade=!!r.trade&&['peace','alliance'].includes(r.status);
 }
}
function dipRelation(a,b){return state?.diplomacy?.[dipKey(a,b)]||{status:'war',trust:-25,trade:false,until:0,changed:1}}
function diplomacyCanAttack(a,b){return !b||a!==b&&dipRelation(a,b).status==='war'}
function diplomacyEnabled(){return !tutorialActive()&&!storyActive()}
function worldEvent(kind,message){
 if(!state)return;
 if(!Array.isArray(state.worldJournal))state.worldJournal=[];
 state.worldJournal.unshift({day:state.day,kind:String(kind).slice(0,20),text:String(message).replace(/[<>&"'\x00]/g,'').slice(0,240)});
 state.worldJournal.length=Math.min(80,state.worldJournal.length);
}
function changeRelation(a,b,status,reason){
 const r=dipRelation(a.id,b.id);if(r.status===status)return;
 state.diplomacy[dipKey(a.id,b.id)]=r;
 r.status=status;r.changed=state.day;r.until=status==='truce'?state.day+5:0;
 if(status==='war'){r.trade=false;r.trust=Math.max(-100,r.trust-35)}
 if(status==='truce'){r.trade=false;r.trust=Math.min(100,r.trust+10)}
 if(status==='peace')r.trust=Math.max(0,r.trust);
 if(status==='alliance')r.trust=Math.max(35,r.trust);
 worldEvent('treaty',a.name+' и '+b.name+': '+DIP_LABEL[status]+'. '+reason);
}
function diplomacyTradeIncome(k){
 if(!k?.alive)return 0;
 return (state.kingdoms||[]).filter(b=>b.alive&&b!==k&&dipRelation(k.id,b.id).trade).length*18;
}
function diplomacyActionReason(a,b,action){
 if(!diplomacyEnabled())return 'Договоры доступны в свободной игре.';
 if(!a?.alive||!b?.alive||a===b||!b.ai)return 'Переговоры доступны только с живой державой ИИ.';
 if(state.won||state.lost||battle||marching||(typeof online!=='undefined'&&online&&(networkBusy||state.seat!==online.seat)))return 'Сейчас нельзя вести переговоры.';
 const r=dipRelation(a.id,b.id);
 if(action==='truce'&&r.status!=='war')return 'Только во время войны.';
 if(action==='peace'&&!['war','truce'].includes(r.status))return 'Мир уже заключён.';
 if(action==='peace'&&r.trust<-15)return 'Нужно доверие от −15 (отправь дар или заключи перемирие).';
 if(action==='gift'&&r.trust>=100)return 'Доверие максимальное.';
 if(action==='trade'&&(!['peace','alliance'].includes(r.status)||r.trade||r.trust<0))return 'Нужны мир или союз и доверие от 0.';
 if(action==='alliance'&&(r.status!=='peace'||r.trust<35))return 'Нужны мир и доверие от 35.';
 if(action==='war'&&r.status==='war')return 'Война уже идёт.';
 if(action==='untrade'&&!r.trade)return 'Нет торгового договора.';
 if(state.gold<DIP_COST[action])return 'Недостаточно золота.';
 return '';
}
function diplomacyAction(id,action){
 diplomacyInit();const a=playerKingdom(),b=kingdomById(id);
 if(!Object.hasOwn(DIP_COST,action))return false;
 const why=diplomacyActionReason(a,b,action);if(why){showToast(why);return false}
 if(action==='war'&&!confirm('Объявить войну? Договоры будут расторгнуты.'))return false;
 const r=dipRelation(a.id,b.id);state.gold-=DIP_COST[action];syncPlayerKingdom();
 if(action==='gift'){r.trust=Math.min(100,r.trust+25);worldEvent('treaty',a.name+' отправило дар державе '+b.name+'.')}
 else if(action==='trade'||action==='untrade'){r.trade=action==='trade';worldEvent('trade',a.name+' и '+b.name+': '+(r.trade?'торговый договор (+18 золота каждой стороне в день).':'торговля прекращена.'))}
 else changeRelation(a,b,action,action==='war'?'Прежние договоры расторгнуты.':'Договор заключён по инициативе игрока.');
 log('Дипломатия · '+b.name+' · '+DIP_LABEL[r.status]);render();return true;
}
function diplomacyExpireTruces(){if(!diplomacyEnabled())return;const live=state.kingdoms.filter(k=>k.alive);for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){const a=live[i],b=live[j],r=dipRelation(a.id,b.id);if(r.status==='truce'&&state.day>=r.until){if(a.ai&&b.ai&&r.trust>=0)changeRelation(a,b,'peace','Перемирие переросло в мир.');else changeRelation(a,b,'war','Истёк срок перемирия.');}}}
function diplomacyDay(){
 diplomacyInit();if(!diplomacyEnabled())return;
 const live=state.kingdoms.filter(k=>k.alive);
 for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){
  const a=live[i],b=live[j],r=dipRelation(a.id,b.id),age=state.day-r.changed;
  if(r.status==='truce'&&state.day>=r.until){
   if(a.ai&&b.ai&&r.trust>=0)changeRelation(a,b,'peace','Перемирие переросло в мир.');
   else changeRelation(a,b,'war','Истёк срок перемирия.');
   continue;
  }
  if(['peace','alliance'].includes(r.status))r.trust=Math.min(100,r.trust+(r.trade?2:1));
  if(!a.ai||!b.ai){const ai=a.ai?a:b.ai?b:null,human=ai===a?b:a;if(ai&&r.status==='peace'&&age>=12&&r.trust<35&&aiDoctrine(ai)===AI_DOCTRINES.conqueror&&aiTotal(ai)>Math.max(1,human.army)*2&&(state.day+i+j)%7===0){changeRelation(ai,human,'war','Завоеватель нарушил договор.');log(ai.name+' объявило войну!')}continue;}
  aiDoctrine(a);aiDoctrine(b);const powerA=aiTotal(a),powerB=aiTotal(b);
  const merchant=a.doctrine==='merchant'||b.doctrine==='merchant',cautious=a.doctrine==='guardian'||b.doctrine==='guardian';
  const strong=powerA>=powerB?a:b,weak=strong===a?b:a,advantage=aiTotal(strong)>Math.max(1,aiTotal(weak))*1.65;
  if(r.status==='war'&&state.day>=5&&age>=4&&(merchant||cautious||advantage)&&((state.day+i+j)%4===0)){
   r.trust=Math.max(-5,r.trust);changeRelation(a,b,'truce','Державы решили восстановить силы.');
  }else if(r.status==='peace'&&age>=4&&!r.trade&&merchant){r.trade=true;worldEvent('trade',a.name+' и '+b.name+' открыли торговые пути.')}
  else if(r.status==='peace'&&age>=8&&r.trust>=35&&!advantage)changeRelation(a,b,'alliance','Общие интересы и доверие.');
  else if(['peace','alliance'].includes(r.status)&&age>=10&&advantage&&strong.doctrine==='conqueror'&&r.trust<75&&(state.day+i+j)%5===0)changeRelation(a,b,'war',strong.name+' разорвало договор ради экспансии.');
 }
}
function diplomacyVision(){if(!state.explored)return;for(const k of state.kingdoms)if(k.ai&&k.alive&&dipRelation(state.playerKingdomId,k.id).status==='alliance'&&Array.isArray(k.scouted))for(let i=0;i<state.explored.length;i++)if(k.scouted[i])state.explored[i]=true;}
function hostileCommanderAt(i,owner=state.playerKingdomId){
 for(const k of state.kingdoms)if(k.ai&&k.alive&&diplomacyCanAttack(owner,k.id))
  for(const h of aiCommanders(k))if(h.army>0&&enemyCell(h)===i)return {k,h};
 return null;
}
function recordConquest(n,oldOwner,newOwner){
 if(oldOwner===newOwner||!['town','camp','tower','gold','wood','crystal','village'].includes(n.type))return;
 worldEvent('conquest',kingdomLabel(newOwner)+' захватило «'+n.name+'»'+(oldOwner?' у державы '+kingdomLabel(oldOwner):'')+'.');
}
function recordFall(k){worldEvent('fall','Пала столица державы «'+k.name+'».')}
function resolveRivalBattle(k,h,rival){
 if(!rival||!diplomacyCanAttack(k.id,rival.k.id)||!h.army||!rival.h.army)return false;
 const p=aiStrength(h),q=aiStrength(rival.h),attackerWins=p>=q;
 const win=attackerWins?h:rival.h,lose=attackerWins?rival.h:h,wk=attackerWins?k:rival.k,lk=attackerWins?rival.k:k;
 const before=lose.army,loss=Math.max(1,Math.ceil(before*.65));
 aiLose(win,Math.min(Math.max(0,win.army-1),Math.max(1,Math.ceil(win.army*Math.min(.45,Math.min(p,q)/Math.max(p,q)*.4)))));
 aiLose(lose,loss);aiRetreat(lk,lose);win.xp=(win.xp||0)+40;win.level=1+Math.floor(win.xp/100);
 worldEvent('battle',wk.name+' разгромило полевую армию '+lk.name+'. Потери отступивших: '+(before-lose.army)+'.');
 return attackerWins;
}
let territoryCache=null;
function territoryOwners(){
 const sites=NODES.filter(n=>state.nodes[n.id]?.owner&&['town','camp','tower','gold','wood','crystal','village'].includes(n.type));
 const key=GRID_COLS+'x'+GRID_ROWS+'|'+sites.map(n=>n.id+':'+square(n)+':'+state.nodes[n.id].owner).join('|');
 if(territoryCache?.key===key&&territoryCache.terrain===mapTerrain)return territoryCache.owners;
 const owners=Array(mapTerrain.length).fill(null),scores=Array(mapTerrain.length).fill(-Infinity);
 for(const n of sites){
  const origin=square(n),owner=state.nodes[n.id].owner,r=n.type==='town'?7:n.type==='tower'||n.type==='camp'?4:2;
  for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
   const i=cellAt(col(origin)+dx,row(origin)+dy),d=Math.hypot(dx,dy);
   if(i<0||d>r||mapTerrain[i]==='water')continue;
   const score=dx===0&&dy===0?100:1-d/(r+.25);
   if(score>scores[i]){scores[i]=score;owners[i]=owner}
  }
 }
 territoryCache={key,terrain:mapTerrain,owners};return owners;
}
function paintTerritory(){
 const c=$('territoryCanvas');if(!c)return;
 const scale=Math.max(1,Math.ceil(Math.max(WORLD_W,WORLD_H)/(window.georgrandLite?900:1600))),w=Math.ceil(WORLD_W/scale),h=Math.ceil(WORLD_H/scale);
 if(c.width!==w||c.height!==h){c.width=w;c.height=h;c.style.width=WORLD_W+'px';c.style.height=WORLD_H+'px'}
 const ctx=c.getContext('2d');if(!ctx)return;
 ctx.setTransform(1/scale,0,0,1/scale,0,0);ctx.clearRect(0,0,WORLD_W,WORLD_H);
 if(editorMode||state.showTerritory===false)return;
 const owners=territoryOwners(),colors=new Map();
 for(let i=0;i<owners.length;i++){
  const o=owners[i];if(!o||!state.explored?.[i])continue;
  if(!colors.has(o))colors.set(o,kingdomColor(o));
  const x=col(i),y=row(i);ctx.fillStyle=colors.get(o);ctx.globalAlpha=.22;ctx.fillRect(x*100,y*100,100,100);
  ctx.globalAlpha=.86;
  if(owners[cellAt(x-1,y)]!==o)ctx.fillRect(x*100,y*100,5,100);
  if(owners[cellAt(x+1,y)]!==o)ctx.fillRect(x*100+95,y*100,5,100);
  if(owners[cellAt(x,y-1)]!==o)ctx.fillRect(x*100,y*100,100,5);
  if(owners[cellAt(x,y+1)]!==o)ctx.fillRect(x*100,y*100+95,100,5);
 }
 ctx.globalAlpha=1;
}
function renderDiplomacy(){
 diplomacyInit();const panel=$('diplomacyPanel'),journal=$('worldJournal'),a=playerKingdom();if(!panel||!journal||!a)return;
 panel.replaceChildren();journal.replaceChildren();
 const note=document.createElement('p');note.className='dip-note';note.textContent=diplomacyEnabled()?'Перемирие — 5 дней. Торговля — +18 золота в день каждой державе. Союз открывает разведанные союзником земли.':'В обучении и сюжете отношения определяются сценарием.';panel.append(note);
 for(const b of state.kingdoms.filter(b=>b!==a)){
  const r=dipRelation(a.id,b.id),card=document.createElement('article');card.className='dip-card';
  const head=document.createElement('div');head.className='dip-heading';
  const pic=document.createElement('img');pic.className='dip-portrait';pic.alt='';pic.loading='lazy';const heroes=HEROES.filter(h=>h.race===nation(getNode(b.capitalId)));pic.src=heroPortrait((heroes[0]||HEROES[nation(getNode(b.capitalId))%HEROES.length]).id);pic.onerror=()=>{pic.hidden=true};
  const desc=document.createElement('div'),title=document.createElement('h3'),status=document.createElement('p');
  title.textContent=b.name;title.prepend(makeKingdomFlag(b));status.className='dip-status '+r.status;status.textContent=b.alive?DIP_LABEL[r.status]+' · доверие '+r.trust+(r.status==='truce'?' · до дня '+r.until:'')+(r.trade?' · торговля':''):'Держава пала';
  desc.append(title,status);head.append(pic,desc);card.append(head);
  if(b.ai&&b.alive&&diplomacyEnabled()){
   const controls=document.createElement('div');controls.className='dip-actions';
   const actions=r.status==='war'?[['truce','Перемирие'],['peace','Мир'],['gift','Дар']]:[['gift','Дар'],...(r.status==='truce'?[['peace','Мир']]:[r.trade?['untrade','Прекратить торговлю']:['trade','Торговля'],...(r.status==='peace'?[['alliance','Союз']]:[])]),['war','Объявить войну']];
   for(const [id,label] of actions){
    const button=document.createElement('button'),why=diplomacyActionReason(a,b,id);button.textContent=label+(DIP_COST[id]?' · '+DIP_COST[id]+' 🪙':'');button.disabled=!!why;button.title=why;
    button.onclick=()=>diplomacyAction(b.id,id);controls.append(button);
    if(why&&['peace','alliance','trade'].includes(id)){const hint=document.createElement('small');hint.className='dip-hint';hint.textContent=why;controls.append(hint)}
   }
   card.append(controls);
  }
  panel.append(card);
 }
 const foreign=state.kingdoms.filter(k=>k!==a&&k.alive);
 if(foreign.length>1){const others=document.createElement('div');others.className='dip-others';const heading=document.createElement('h3');heading.textContent='Отношения между другими державами';others.append(heading);for(let i=0;i<foreign.length;i++)for(let j=i+1;j<foreign.length;j++){const row=document.createElement('p'),r=dipRelation(foreign[i].id,foreign[j].id);row.textContent=foreign[i].name+' / '+foreign[j].name+' — '+DIP_LABEL[r.status]+(r.trade?' · торговля':'');others.append(row)}panel.append(others)}
 if(!state.worldJournal.length){const empty=document.createElement('p');empty.textContent='В мире пока не произошло крупных событий.';journal.append(empty)}
 for(const e of state.worldJournal){const line=document.createElement('p');line.className='world-event '+e.kind;line.textContent='День '+e.day+' · '+e.text;journal.append(line)}
 $('territoryToggle').setAttribute('aria-pressed',String(state.showTerritory!==false));
}
$('territoryToggle').onclick=()=>{if(!state)return;state.showTerritory=state.showTerritory===false;paintTerritory();miniMap();$('territoryToggle').setAttribute('aria-pressed',String(state.showTerritory));};

// assets/campaign.js
// Strategic AI: each kingdom has a persistent doctrine, fog and commanders.
const AI_DOCTRINES={
 conqueror:{name:'Завоеватель',desc:'Сильная армия, захват городов и вражеских владений.',risk:1.55,city:17,mine:6,raid:10,scout:3,build:['barracks','archery','hall','forge','elite','wall','guild','market'],hire:[7,6,2,1,5,4,3]},
 merchant:{name:'Экономист',desc:'Шахты, прибыль, торговля и постепенное укрепление державы.',risk:1.9,city:10,mine:18,raid:2,scout:5,build:['hall','market','barracks','archery','wall','forge','guild','elite'],hire:[1,2,3,7,5,4,6]},
 guardian:{name:'Защитник',desc:'Сильный гарнизон, перехват угроз и осторожная экспансия.',risk:2.1,city:8,mine:12,raid:3,scout:3,build:['wall','barracks','hall','archery','forge','market','guild','elite'],hire:[2,1,4,7,5,3,6]},
 mage:{name:'Архимаг',desc:'Руны, кристаллы, дальняя разведка и элитные создания.',risk:1.75,city:12,mine:10,raid:4,scout:9,build:['guild','hall','market','elite','archery','forge','barracks','wall'],hire:[5,7,2,6,1,3,4]}
};
const AI_BUILDINGS=['barracks','archery','market','wall','guild','forge','elite'];
const AI_STYLES=['conqueror','merchant','guardian','mage'];
const aiDistance=(a,b)=>Math.max(Math.abs(col(a)-col(b)),Math.abs(row(a)-row(b)));
function enemyCell(k){
 const n=getNode(k.capitalId);
 if(!Number.isInteger(k.cell)||k.cell<0||k.cell>=mapTerrain.length||!traversable(k.cell))k.cell=square(n);
 return k.cell;
}
function campaignDifficulty(){return Number(state.difficulty)||1}
function aiDoctrine(k){
 if(!AI_DOCTRINES[k.doctrine]){
  const index=Math.max(0,state.kingdoms.filter(x=>x.ai).indexOf(k));
  const offset=[...currentMapName].reduce((sum,ch)=>sum+ch.charCodeAt(0),0)%4;
  k.doctrine=AI_STYLES[(index+offset)%4];
 }
 return AI_DOCTRINES[k.doctrine];
}
function aiCommanders(k){return k.deputy?[k,k.deputy]:[k]}
function aiTotal(k){return aiCommanders(k).reduce((s,h)=>s+(h.army||0),0)}
function aiCommanderAt(i,except=null){
 for(const k of state.kingdoms.filter(x=>x.ai&&x.alive&&x!==except)){
  for(const h of aiCommanders(k))if(h.army>0&&enemyCell(h)===i)return {k,h};
 }
 return null;
}
function aiInit(k){
 const doc=aiDoctrine(k);
 if(!Array.isArray(k.scouted)||k.scouted.length!==mapTerrain.length)k.scouted=Array(mapTerrain.length).fill(false);
 for(const h of aiCommanders(k)){
  h.capitalId=k.capitalId;
  h.xp=Math.max(0,h.xp||0);h.level=1+Math.floor(h.xp/100);
  if(!Array.isArray(h.ranks))h.ranks=Array.from({length:Math.max(0,h.army||0)},(_,i)=>enlistCode(nation(getNode(k.capitalId)),i%3===2?2:1));
  h.army=h.ranks.length;enemyCell(h);aiReveal(k,h);
 }
 return doc;
}
function aiReveal(k,h){
 const i=enemyCell(h),r=6+(k.doctrine==='mage'?1:0)+Math.min(3,Math.floor((h.level||1)/3));
 for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const j=cellAt(col(i)+x,row(i)+y);if(j>=0&&x*x+y*y<=r*r)k.scouted[j]=true}
}
function aiStrength(h){return (h.ranks||[]).reduce((s,c)=>{const u=species(c);return s+u.power*(1+u.armor/200)},0)*(1+Math.min(.4,((h.level||1)-1)*.04)+(h.runes?.12:0))||h.army||0}
function aiHumanAt(i){
 const active=here()===i?{power:state.troops+3,active:true,owner:state.playerKingdomId}:null;
 if(active)return active;
 for(const r of state.roster||[])if(square(getNode(r.pos))===i)return {power:r.troops+3,active:false,owner:state.playerKingdomId};
 for(const seat of state.seats||[])if(seat.playerKingdomId!==state.playerKingdomId)
  for(const r of seat.roster||[])if(square(getNode(r.pos))===i)return {power:r.troops+3,active:false,owner:seat.playerKingdomId};
 return null;
}
function aiGuard(k,n){
 const d=state.nodes[n.id],enemy=d.owner&&diplomacyCanAttack(k.id,d.owner);
 const wall=n.type==='town'&&enemy?(townData(n).level.wall||0)*6:0;
 const hero=hostileCommanderAt(square(n),k.id),human=aiHumanAt(square(n));
 return Math.max(0,(d.guard||0)+(enemy?(d.garrison||0)+wall:0))+(hero?aiStrength(hero.h):0)+(human&&diplomacyCanAttack(k.id,human.owner)?human.power:0);
}
function aiPay(k,p){if(!p||k.gold<(p[0]||0)||k.wood<(p[1]||0)||k.crystal<(p[2]||0))return false;k.gold-=p[0]||0;k.wood-=p[1]||0;k.crystal-=p[2]||0;return true}
function aiOwnedTowns(k){return NODES.filter(n=>n.type==='town'&&state.nodes[n.id]?.owner===k.id)}
function aiBuild(k,n,doc){
 const c=townData(n),sites=cultureSites(c.race),d=state.nodes[n.id];
 if(c.built===state.day)return;
 // Resolve cultural prerequisites recursively; cycles are skipped.
 function build(id,want=1,seen=new Set()){
  if(seen.has(id)||(c.level[id]||0)>=want)return false;
  seen.add(id);
  const s=sites[id];if(!s)return false;
  for(const [dep,lvl] of s.requires)if((c.level[dep]||0)<lvl)return build(dep,lvl,seen);
  const lvl=c.level[id]||0,p=s.prices[lvl-(['hall','barracks'].includes(id)?1:0)];
  if(!p||!aiPay(k,p))return false;
  c.level[id]=lvl+1;c.built=state.day;
  if(!lvl&&id!=='hall')c.stock[id]=growth(c,id);
  if(id==='barracks')c.stock[id]+=4;
  if(id==='wall'){d.garrison+=5;townData(n)}
  return true;
 }
 // Keep a useful cash reserve while recruiting early on.
 const order=doc.build;
 for(const id of order){const want=id==='hall'?(state.day>=12?3:2):id==='barracks'?2:1;if(build(id,want))return}
 // Market makes resources attainable even when the map has no local mines.
 if(c.level.market&&k.gold>=160){if(k.wood<3){k.gold-=35;k.wood++}else if(k.crystal<2){k.gold-=75;k.crystal++}}
}
function aiRecruit(k,n,doc){
 const c=townData(n),d=state.nodes[n.id],present=aiCommanders(k).filter(h=>enemyCell(h)===square(n));
 const floor=k.doctrine==='guardian'?10:5;
 const cap=Math.min(9,3+Math.floor(state.day/7));
 let bought=0;
 for(const tier of doc.hire){
  const key=AI_BUILDINGS[tier-1],code=enlistCode(c.race,tier),u=species(code);
  if(!c.level[key])continue;
  while(bought<cap&&(c.stock[key]||0)>0&&k.gold>=u.fee){
   const h=present.slice().sort((a,b)=>a.army-b.army)[0];
   if(!h&&d.garrison>=floor+9)break;
   k.gold-=u.fee;c.stock[key]--;bought++;
   if(!h||d.garrison<floor&&h.army>=4){d.reserve.push(code);d.garrison++}
   else{h.ranks.push(code);h.army=h.ranks.length}
  }
 }
 for(const h of present){
  // Reinforcements move physically from the local garrison.
  const amount=Math.min(Math.max(0,d.garrison-floor),Math.max(0,20+h.level*5-h.army));
  if(amount){h.ranks.push(...d.reserve.splice(-amount));d.garrison=d.reserve.length;h.army=h.ranks.length}
  if(c.level.guild&&!h.runes&&k.crystal>=1){k.crystal--;h.runes=true}
 }
 if(!k.deputy&&n.id===k.capitalId&&state.day>=9&&k.gold>=400&&d.garrison>=floor+4&&k.army>=15){
  k.gold-=250;const ranks=d.reserve.splice(-4);d.garrison=d.reserve.length;
  k.deputy={capitalId:k.capitalId,cell:square(n),army:ranks.length,ranks,xp:0,level:1,mission:'Разведка'};
  if(state.explored[square(n)])log(k.name+' наняло второго героя.');
 }
}
// Dijkstra only through scouted terrain; occupied hostile cells can be targets,
// but cannot be traversed. One route search per commander, bounded by fog.
function aiRoutes(k,h){
 const from=enemyCell(h),dist=new Map([[from,0]]),prev=new Map(),heap=[[from,0]];
 const blocked=new Set(NODES.filter(n=>{const d=state.nodes[n.id];return d.guard>0||d.owner&&d.owner!==k.id}).map(square));
 for(const rival of state.kingdoms)if(rival.ai&&rival.alive&&rival!==k)for(const x of aiCommanders(rival))blocked.add(enemyCell(x));
 for(const r of state.roster||[])blocked.add(square(getNode(r.pos)));
 if(state.seats)for(const s of state.seats)if(s.playerKingdomId!==state.playerKingdomId)for(const r of s.roster)blocked.add(square(getNode(r.pos)));
 function push(v){let i=heap.length;heap.push(v);while(i){const p=(i-1)>>1;if(heap[p][1]<=v[1])break;heap[i]=heap[p];i=p}heap[i]=v}
 function pop(){const a=heap[0],z=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let j=i*2+1;if(j+1<heap.length&&heap[j+1][1]<heap[j][1])j++;if(heap[j][1]>=z[1])break;heap[i]=heap[j];i=j}heap[i]=z}return a}
 while(heap.length){
  const [i,d]=pop();if(d!==dist.get(i)||i!==from&&blocked.has(i))continue;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   if(!dx&&!dy)continue;
   const x=col(i),y=row(i),j=cellAt(x+dx,y+dy);
   if(j<0||!k.scouted[j]||!traversable(j))continue;
   if(dx&&dy&&(!traversable(cellAt(x+dx,y))||!traversable(cellAt(x,y+dy))))continue;
   const next=d+costs[mapTerrain[j]]+Number(!!(dx&&dy));if(next>100||next>=(dist.get(j)??Infinity))continue;
   dist.set(j,next);prev.set(j,i);push([j,next]);
  }
 }
 return {dist,blocked,path(to){if(!dist.has(to))return [];const p=[];for(let i=to;i!==from;i=prev.get(i))p.push({i,total:dist.get(i)});return p.reverse()}};
}
function aiRisk(doc){return doc.risk*(campaignDifficulty()<1?1.18:campaignDifficulty()>1?.9:1)}
function aiTargetScore(k,h,n,doc,dist){
 const d=state.nodes[n.id],from=enemyCell(h),i=square(n);
 if(d.owner===k.id||d.owner&&!diplomacyCanAttack(k.id,d.owner)||!k.scouted[i]||!Number.isFinite(dist))return -Infinity;
 const occupant=aiCommanderAt(i,k),human=aiHumanAt(i);if(occupant&&!diplomacyCanAttack(k.id,occupant.k.id)||human&&!diplomacyCanAttack(k.id,human.owner))return -Infinity;
 if(storyActive()&&Object.values(state.story.targets).includes(n.id)&&n.type==='artifact')return -Infinity;
 let value=0;
 if(['gold','wood','crystal'].includes(n.type))value=doc.mine+(n.type==='gold'?5:n.type==='wood'&&k.wood<4?5:n.type==='crystal'&&(k.doctrine==='mage'||k.crystal<2)?8:0);
 else if(n.type==='town')value=doc.city+(n.free?5:0);
 else if(['tower','village','ruins'].includes(n.type))value=doc.scout+3;
 else if(n.type==='chest'&&!d.found)value=doc.scout+5;
 else return -Infinity;
 const defense=aiGuard(k,n),risk=aiRisk(doc);
 if(aiStrength(h)<Math.max(3,defense*risk))return -Infinity;
 return value+(d.owner?doc.raid:0)-dist*.38-defense*.40+(h.goal===i?3:0)-(i===from?0:0);
}
function aiChoose(k,h,doc,routes){
 const from=enemyCell(h),{dist,blocked}=routes,capital=getNode(k.capitalId),home=square(capital),strength=aiStrength(h);
 const towns=aiOwnedTowns(k).filter(n=>dist.has(square(n))).sort((a,b)=>dist.get(square(a))-dist.get(square(b)));
 const closest=towns[0],weak=h.army<5||strength<7;
 const humans=diplomacyCanAttack(k.id,state.playerKingdomId)?state.roster.map((r,i)=>({i:square(rosterPosition(r,i)),power:r.troops+3})):[];
 for(const seat of state.seats||[])if(seat.playerKingdomId!==state.playerKingdomId&&diplomacyCanAttack(k.id,seat.playerKingdomId))for(const r of seat.roster||[])humans.push({i:square(getNode(r.pos)),power:r.troops+3});
 const rivals=state.kingdoms.filter(x=>x.ai&&x.alive&&x!==k&&diplomacyCanAttack(k.id,x.id)).flatMap(x=>aiCommanders(x).filter(r=>r.army>0).map(r=>({i:enemyCell(r),power:aiStrength(r)})));
 const threats=[...humans,...rivals].filter(t=>k.scouted[t.i]&&aiDistance(t.i,from)<=4&&t.power>strength*1.25);
 if(threats.length&&closest&&from!==square(closest)&&aiDistance(square(closest),threats[0].i)>aiDistance(from,threats[0].i))return {i:square(closest),mission:'Отход от превосходящей армии'};
 if(threats.length&&from!==home){
  const threat=threats[0],safe=[...dist].filter(([i,d])=>d>0&&d<=8&&!blocked.has(i)&&aiDistance(i,threat.i)>aiDistance(from,threat.i)).sort((a,b)=>aiDistance(b[0],threat.i)-aiDistance(a[0],threat.i)||a[1]-b[1])[0];
  if(safe)return {i:safe[0],mission:'Отход от превосходящей армии'};
 }
 if(closest&&(weak||h.army<25&&state.day%4===0&&dist.get(square(closest))<=14&&state.nodes[closest.id].garrison>=(k.doctrine==='guardian'?14:9)))return {i:square(closest),mission:'Пополнение армии'};
 if(k.scouted[home]&&dist.has(home)&&aiDistance(from,home)>2){
  const threat=[...rivals.map(r=>r.i),...humans.map(h=>h.i)].some(i=>k.scouted[i]&&aiDistance(i,home)<=3);
  if(threat&&k.doctrine==='guardian')return {i:home,mission:'Защита столицы'};
 }
 const targets=NODES.map(n=>({n,i:square(n),score:aiTargetScore(k,h,n,doc,dist.get(square(n)))})).filter(t=>Number.isFinite(t.score)).sort((a,b)=>b.score-a.score||a.i-b.i);
 let best=targets[0];
 for(const {i:player,power} of humans){
  const pdist=dist.get(player);
  if(k.scouted[player]&&Number.isFinite(pdist)&&player!==from&&strength>=power*doc.risk){
   const score=(k.doctrine==='conqueror'?23:k.doctrine==='guardian'&&aiDistance(player,home)<=5?26:9)-pdist*.45;
   if(!best||score>best.score)best={i:player,score,attack:true};
  }
 }
 for(const rival of rivals){const d=dist.get(rival.i);if(k.scouted[rival.i]&&Number.isFinite(d)&&rival.i!==from&&!aiHumanAt(rival.i)&&strength>=rival.power*aiRisk(doc)){const score=(k.doctrine==='conqueror'?28:k.doctrine==='guardian'?18:12)-d*.35;if(!best||score>best.score)best={i:rival.i,score,attack:'rival'}}}
 // Frontier is a known safe cell adjacent to unrevealed ground, not a
 // preselected destination in unexplored territory.
 let frontier=null;
 for(const [i,d] of dist){
  if(i===from||blocked.has(i)||d===0)continue;
  let unseen=0;
  for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){const j=cellAt(col(i)+x,row(i)+y);if(j>=0&&!k.scouted[j])unseen++}
  if(!unseen)continue;
  const score=doc.scout+unseen*.6-d*.27+(h===k.deputy?5:0);
  if(!frontier||score>frontier.score)frontier={i,score};
 }
 if(best&&(!frontier||best.score>=frontier.score))return {i:best.i,mission:best.attack==='rival'?'Перехват армии':best.attack?'Перехват героя':best.n.type==='town'?'Захват города':best.n.type==='chest'?'Поиск сокровищ':'Захват владений'};
 if(frontier)return {i:frontier.i,mission:'Разведка'};
 if(closest&&from!==square(closest))return {i:square(closest),mission:'Возвращение в город'};
 return {i:from,mission:'Оборона'};
}
function aiLose(h,count){
 h.ranks.splice(0,Math.min(h.ranks.length,Math.max(0,count)));h.army=h.ranks.length;
}
function aiBattleLosses(h,units,win){
 if(!h?.ranks)return;
 for(const u of units.filter(u=>u.enemy&&u.code!=null)){
  const losses=win?u.count:Math.max(0,u.count-countOf(u));
  for(let i=0;i<losses;i++){const j=h.ranks.indexOf(u.code);if(j>=0)h.ranks.splice(j,1)}
 }
 h.army=h.ranks.length;
}
function aiRetreat(k,h){
 const towns=aiOwnedTowns(k).sort((a,b)=>aiDistance(square(a),enemyCell(h))-aiDistance(square(b),enemyCell(h)));
 h.cell=square(towns[0]||getNode(k.capitalId));h.goal=null;h.mission='Восстановление армии';
}
function aiResolve(k,h,n){
 const d=state.nodes[n.id],old=kingdomById(d.owner);
 if(d.owner===k.id||d.owner&&!diplomacyCanAttack(k.id,d.owner))return;
 const defense=aiGuard(k,n);
 if(aiStrength(h)<defense*aiRisk(aiDoctrine(k)))return;
 const human=aiHumanAt(square(n));if(human)return;
 const rival=aiCommanderAt(square(n),k);
 if(rival){if(!diplomacyCanAttack(k.id,rival.k.id)||!resolveRivalBattle(k,h,rival))return}
 if(n.type==='chest'){
  if(!d.found){d.found=true;k.gold+=60;h.xp+=25}
  return;
 }
 aiLose(h,Math.min(Math.max(0,h.army-1),Math.ceil(defense*.30)));
 const leave=Math.min(n.type==='town'?5:2,Math.max(0,h.army-3));
 recordConquest(n,d.owner,k.id);d.owner=k.id;d.guard=0;d.reserve=h.ranks.splice(0,leave);d.garrison=leave;h.army=h.ranks.length;
 h.xp+=25+Math.ceil(defense*3);
 if(old?.capitalId===n.id){
  old.alive=false;old.army=0;if(old.ranks)old.ranks=[];if(old.deputy){old.deputy.army=0;old.deputy.ranks=[]}
  if(isPlayerOwner(old.id)){state.lost=true;showToast('Столица захвачена. Поход окончен.')}
  // Remaining holdings become neutral rather than generating income for a fallen realm.
  for(const q of Object.values(state.nodes))if(q.owner===old.id){q.owner=null;q.guard=Math.max(q.guard||0,q.garrison||0);q.garrison=0;q.reserve=[]}
  recordFall(old);log('Столица королевства «'+old.name+'» пала.');
 }
 if(state.explored[square(n)]||isPlayerOwner(old?.id))log(k.name+' заняло '+n.name);
}
function runCampaignAI(k){
 if(!k.ai||!k.alive||state.lost)return;
 const doc=aiInit(k);
 const towns=aiOwnedTowns(k);
 for(const n of towns){aiBuild(k,n,doc);aiRecruit(k,n,doc)}
 for(const h of aiCommanders(k)){
  if(!h.army){aiRetreat(k,h);continue}
  aiReveal(k,h);
  // An enemy already on the active hero waits for the tactical encounter.
  if(enemyCell(h)===here())continue;
  const routes=aiRoutes(k,h),choice=aiChoose(k,h,doc,routes);
  h.goal=choice.i;h.mission=choice.mission;
  const budget=10+Math.min(3,Math.floor((h.level-1)/2))+(campaignDifficulty()>1?2:campaignDifficulty()<1?-2:0);
  const from=enemyCell(h),step=routes.path(choice.i).filter(s=>s.total<=budget).at(-1);
  if(step){h.facing=riderDirection(col(step.i)-col(from),row(step.i)-row(from),h.facing);h.cell=step.i}
  aiReveal(k,h);
  if(h.cell===choice.i){
   if(choice.mission==='Перехват армии')resolveRivalBattle(k,h,hostileCommanderAt(h.cell,k.id));
   const n=landmark(h.cell);if(n&&['Захват города','Захват владений','Поиск сокровищ'].includes(choice.mission))aiResolve(k,h,n);
   if(h.mission==='Разведка'&&h.cell!==from)h.xp+=8;
   h.goal=null;
  }
  h.level=1+Math.floor(h.xp/100);
 }
}
function drawEnemyHeroes(){
 $('enemyToken').hidden=true;if(editorMode)return;
 for(const k of state.kingdoms.filter(k=>k.ai&&k.alive)){
  aiInit(k);
  for(const h of aiCommanders(k)){
   const i=enemyCell(h);if(!state.explored[i]||!h.army)continue;
   const b=document.createElement('button'),p=center(i);
   b.className='map-node rival-hero';b.style.left=p.x+'%';b.style.top=p.y+'%';b.style.setProperty('--kingdom-color',kingdomFlagSpec(k).accent);
   riderSprite(b,riderRace(k),h.facing||'sw');placeKingdomFlag(b,k);b.title=k.name+' · '+(h===k?'Военачальник':'Разведчик')+' · Ур. '+h.level+' · '+h.army+' бойцов';b.setAttribute('aria-label',b.title);
   b.onclick=()=>i===here()?encounterEnemy():inspectCell(i);$('nodes').append(b);
  }
 }
}
function encounterEnemy(all=false){
 if(battle||editorMode||state.lost||state.won||storyGrace()||tutorialActive())return false;
 let e=hostileCommanderAt(here());
 if(!e&&all){
  const index=state.roster.findIndex((r,i)=>i!==state.activeIndex&&hostileCommanderAt(square(getNode(r.pos))));
  if(index>=0){switchHero(index,{quiet:true,encounter:false});e=hostileCommanderAt(here());}
 }
 if(!e)return false;
 if($('cityModal').classList.contains('open'))closeCity();
 state.enemyStrength=Math.max(3,Math.ceil(aiStrength(e.h)*.50));
 startBattle(state.playerPos,{enemyHero:true,kingdom:e.k.id,commander:e.h===e.k?'main':'deputy'});return true;
}
function campaignResult(){
 if(storyActive()){storyCheck();return;}
 if(state.seats){const rivals=state.seats.filter(s=>s.playerKingdomId!==state.playerKingdomId);if(rivals.every(s=>!kingdomById(s.playerKingdomId)?.alive)){state.won=true;showToast('Победа над соперником!')}return;}
 if(state.kingdoms.every(k=>!k.ai||!k.alive)){state.won=true;showToast('Победа! Все вражеские столицы взяты.')}
}

// assets/siege.js
function initSiege(){
 const n=getNode(battle.node);
 battle.siege=n.type==='town'&&!battle.enemyHero&&townData(n).level.wall?{walls:[6,15,24,33,42],tower:2,last:0,shot:0}:null;
 if(battle.siege){const foes=battle.units.filter(u=>u.enemy);foes.forEach((u,i)=>u.at=[25,17,35,7][i])}
}
function wallAt(i){return battle.siege?.walls.includes(i)}
function fireCatapult(){
 const s=battle?.siege;if(!s||battle.busy||actor().enemy||s.last===battle.round)return;
 s.last=battle.round;
 if(s.walls.length){let i=s.walls.includes(24)?24:s.walls[0];s.walls=s.walls.filter(j=>j!==i);$('battleLog').textContent='Катапульта пробила укрепление!'}
 else if(s.tower){s.tower--;$('battleLog').textContent='Катапульта разрушила башню.'}
 paintField();
}
function towerShot(){
 const s=battle.siege;if(!s||!s.tower||s.shot===battle.round)return;
 s.shot=battle.round;
 const victims=living().filter(u=>!u.enemy).sort((a,b)=>b.hp-a.hp);
 if(victims.length){const v=victims[0];v.hp=Math.max(0,v.hp-s.tower*5);$('battleLog').textContent='Башни обстреляли '+v.name}
}
$('catapult').onclick=fireCatapult;

// assets/adventure.js
function addAdventureSites(nodes){
 for(const [id,name,type,x,y,icon] of [['portal_a','Врата Кряжа','portal',39,28,'🌀'],['portal_b','Дальний свод','portal',68,75,'🌀'],['port','Пристань Тихого моря','port',20,26,'⛵'],['quest','Лагерь картографов','quest',32,55,'📜']]){
  nodes.push({id,name,type,x,y,icon,links:[],guard:0,desc:type==='portal'?'Древние врата переносят к парному порталу.':type==='port'?'Здесь можно снарядить корабль.':'Исследователи предлагают награду за разведку.'});
 }
}
function adventureActions(n,d,add){
 const r=state.roster[state.activeIndex];
 if(n.type==='portal')add('Пройти через врата',()=>{
  const dest=getNode(n.id==='portal_a'?'portal_b':'portal_a');if(!dest||state.moves<2){showToast('Нужно 2 очка движения.');return}
  state.playerPos=dest.id;r.pos=dest.id;state.moves-=2;delete r.goal;actionNode=dest.id;render();followHero();encounterEnemy()
 });
 if(n.type==='port'&&!r.ship)add('Снарядить корабль · 180 зол.',()=>{
  if(state.gold<180){showToast('Недостаточно золота');return}
  state.gold-=180;r.ship=true;syncPlayerKingdom();render();actionNode=n.id;showNodeAction(n.id);
 });
 if(n.type==='quest'){
  const base=r.quest;
  if(base==null)add('Принять задание',()=>{r.quest=state.explored.filter(Boolean).length;showToast('Открой ещё 20 клеток и возвращайся.');render();showNodeAction(n.id)});
  else if(base>0&&state.explored.filter(Boolean).length>=base+20)add('Получить 250 золота',()=>{state.gold+=250;r.quest=-1;gainXP(120);syncPlayerKingdom();render()});
 }
}
function adventureDay(){
 state.weather=['Ясно','Дождь','Туман','Ясно'][Math.floor(Math.random()*4)];log('Погода · '+state.weather);
 if(state.day%3===0){
  const n=NODES.find(n=>n.type==='camp'&&!state.nodes[n.id]?.owner);
  if(n){const from=square(n),options=[[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>cellAt(col(from)+x,row(from)+y)).filter(i=>traversable(i)&&!landmark(i)&&i!==here());if(options.length)Object.assign(n,center(options[Math.floor(Math.random()*options.length)]))}
 }
}

function createCavern(){
 const gate=getNode('portal_b');if(!gate)return;
 const side=18;
 for(const n of NODES){if(n!==gate&&col(square(n))<=side&&row(square(n))<=side)Object.assign(n,center(cellAt(side+2+col(square(n)),row(square(n)))))}
 settleMap(true);
 for(let y=0;y<=side;y++)for(let x=0;x<=side;x++)mapTerrain[cellAt(x,y)]=x===side||y===side?'mountain':'cave';
 Object.assign(gate,center(cellAt(7,8)));
 NODES.push({id:'cave_treasure',name:'Клад Подземного свода',type:'chest',icon:'📦',x:center(cellAt(13,13)).x,y:center(cellAt(13,13)).y,links:[],guard:0,desc:'Сокровища из глубин.'});
}

// assets/multiplayer.js
// Local seats share the world, but each has its own heroes and exploration.
let online=null,networkBusy=false;
const seatFields=['hero','roster','activeIndex','playerPos','playerHp','moves','troops','explored','playerKingdomId','playerCapitalId'];
const copyData=x=>JSON.parse(JSON.stringify(x));
function saveSeat(){
 syncPlayerKingdom();const r=state.roster[state.activeIndex];Object.assign(r,{pos:state.playerPos,hp:state.playerHp,points:state.moves});
 state.seats[state.seat]=copyData(Object.fromEntries(seatFields.map(k=>[k,state[k]])));
}
function activateSeat(i){
 state.seat=i;Object.assign(state,copyData(state.seats[i]));
 const k=playerKingdom();for(const key of ['gold','wood','crystal'])state[key]=k[key];
 state.lost=!k.alive;state.won=false;
}
function setupSeats(){
 if(storyActive()){showToast('Сюжетная кампания рассчитана на одного игрока.');return false}
 const factions=state.kingdoms.filter(k=>getNode(k.capitalId)?.type==='town');
 if(factions.length<2){showToast('Нужны две столицы.');return false}
 state.seat=0;state.seats=[{},{}];saveSeat();
 const k=factions[1],h=HEROES.find(h=>h.id!==state.hero);k.ai=false;k.army=8;k.gold=150;k.wood=3;k.crystal=2;
 state.seats[1]={hero:h.id,roster:[{id:h.id,originRace:nation(getNode(k.capitalId)),pos:k.capitalId,troops:8,hp:100,artifacts:[]}],activeIndex:0,playerPos:k.capitalId,playerHp:100,moves:14,troops:8,explored:mapTerrain.map(()=>false),playerKingdomId:k.id,playerCapitalId:k.capitalId};
 state.kingdoms[0].ai=false;
 return true;
}
function nextSeat(){
 if(!state.seats||battle||marching)return;
 closeCity();saveSeat();
 const next=1-state.seat;
 if(next===0){
  state.day++;adventureDay();diplomacyDay();
  for(const k of state.kingdoms.filter(k=>k.alive)){kingdomIncome(k);if(k.ai)runCampaignAI(k)}
  for(const n of NODES.filter(n=>n.type==='town'))if((state.day-1)%7===0){const c=townData(n);for(const id of [...dwellings,'market','wall','guild','forge'])c.stock[id]+=growth(c,id)}
  for(const s of state.seats)for(const r of s.roster){restMana(r);r.points=14+modifiers(r).stride+(r.id==='shoroh'?2:0)}
  for(const s of state.seats)s.moves=s.roster[s.activeIndex].points;
 }
 activateSeat(next);actionNode=null;for(const r of state.roster)delete r.goal;
 render();centerHero();
 log('Ход игрока '+(next+1)+' · '+playerKingdom().name);
}
function snapshot(){
 if(state.seats)saveSeat();else syncPlayerKingdom();
 return {state:copyData(state),map:mapData()};
}
async function requestRoom(path,body,token){
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
 try{
 const res=await fetch('api/'+path,{method:body===undefined?'GET':'POST',headers:{...(body===undefined?{}:{'Content-Type':'application/json'}),...(token?{Authorization:'Bearer '+token}:{})},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',signal:controller.signal});
 if(!res.ok)throw Error('Сервер: '+res.status);
 return await res.json();
 }finally{clearTimeout(timeout)}
}
function statusOnline(){
 const info=$('onlineStatus');if(!online){info.textContent=state?.seats?'Игрок '+(state.seat+1):'';return}
 info.textContent='Комната '+online.room+' · '+(state.seat===online.seat?'Твой ход':'Ожидание хода соперника');
}
function onlineLock(){
 if(!online)return;
 const wait=networkBusy||state.seat!==online.seat;
 $('gameScreen').inert=wait||$('cityModal').classList.contains('open');
 $('endDay').disabled=wait||state.lost;
 $('editorToggle').disabled=true;$('loadBtn').disabled=true;
 statusOnline();
}
function applyRemote(data){
 if(!loadGame(data.save,true))throw Error('Некорректная партия комнаты');
 online.rev=data.rev;onlineLock();
}
async function createRoom(){
 if(!state||battle||marching||online)return;
 if(state.seats&&state.seat!==0){showToast('Создавать комнату может первый игрок.');return}
 if(!state.seats&&!setupSeats())return;
 networkBusy=true;
 try{
 const data=await requestRoom('rooms',{save:snapshot()});
 online={room:data.room,token:data.token,seat:0,rev:0};sessionStorage.setItem('georgrand-room',JSON.stringify(online));
 const link=new URL(location.href);link.hash='room='+data.room+'&token='+data.invite;
 $('roomInvite').value=link.href;$('roomInvite').hidden=false;
 }catch(e){showToast('Онлайн-сервер недоступен. Локальная партия сохранена.')}
 finally{networkBusy=false;render();onlineLock()}
}
async function joinRoom(room,token){
 if(!room||!token)return;
 try{
 const data=await requestRoom('rooms/'+room,undefined,token);
 online={room,token,seat:data.seat,rev:data.rev};sessionStorage.setItem('georgrand-room',JSON.stringify(online));applyRemote(data);
 history.replaceState(null,'',location.pathname+location.search);
 }catch(e){showToast('Не удалось подключиться к комнате.')}
}
async function syncRoom(){
 if(!online||networkBusy)return;
 try{const data=await requestRoom('rooms/'+online.room,undefined,online.token);if(data.rev!==online.rev)applyRemote(data);else statusOnline()}
 catch(e){showToast('Нет связи с сервером.')}
}
async function multiplayerEnd(){
 if(!state.seats||networkBusy||battle||marching||state.lost)return;
 if(!online){nextSeat();return}
 if(state.seat!==online.seat)return;
 const before=snapshot();networkBusy=true;onlineLock();
 try{
 nextSeat();const data=await requestRoom('rooms/'+online.room,{rev:online.rev,save:snapshot()},online.token);online.rev=data.rev;sessionStorage.setItem('georgrand-room',JSON.stringify(online));
 }catch(e){loadGame(before);showToast('Ход не отправлен. Проверь связь и обнови комнату.')}
 finally{networkBusy=false;onlineLock()}
}
$('hotseat').onclick=()=>{if(!state){newGame()}if(!state.seats&&setupSeats()){render();statusOnline();showToast('Игра вдвоём за одним компьютером.')}};
$('onlineCreate').onclick=createRoom;
$('onlineRefresh').onclick=syncRoom;
$('onlineJoin').onclick=()=>{const p=prompt('Вставь ссылку-приглашение');if(p)try{const u=new URL(p,location.href);const h=new URLSearchParams(u.hash.slice(1));joinRoom(h.get('room'),h.get('token'))}catch(e){showToast('Неверная ссылка')}};
$('roomInvite').onclick=()=>{$('roomInvite').select()};
function restoreRoom(){
 const h=new URLSearchParams(location.hash.slice(1));
 if(h.has('room'))joinRoom(h.get('room'),h.get('token'));
 else try{const r=JSON.parse(sessionStorage.getItem('georgrand-room'));if(r)joinRoom(r.room,r.token)}catch(e){}
}
if(typeof location!=='undefined'){restoreRoom();setInterval(()=>{if(online&&!networkBusy&&state?.seat!==online.seat)syncRoom()},15000)}

// assets/sound.js
let soundContext=null,score=null,musicGain=null,soundOn=false;
function soundPreference(key,fallback){
 try{const raw=localStorage.getItem('gg.audio.'+key);if(raw==null)return fallback;const n=Number(raw);return Number.isFinite(n)?Math.max(0,Math.min(100,n)):fallback}catch(e){return fallback}
}
let musicVolume=soundPreference('music',35),effectsVolume=soundPreference('effects',60);
function setSoundVolume(key,value){
 let n=Number(value);if(!Number.isFinite(n))return;n=Math.max(0,Math.min(100,n));
 if(key==='music'){musicVolume=n;if(musicGain)musicGain.gain.value=n/100;else if(score)score.volume=n/100}else effectsVolume=n;
 try{localStorage.setItem('gg.audio.'+key,String(n))}catch(e){}
}
function updateSoundControls(){
 for(const id of ['soundToggle','menuSound']){const b=$(id);if(!b)continue;b.textContent='Звук: '+(soundOn?'вкл.':'выкл.');b.setAttribute('aria-pressed',String(soundOn))}
}
function tone(freq,duration,volume=.05,kind='sine',offset=0){
 if(!soundOn||!soundContext||soundContext.state!=='running'||!effectsVolume)return;
 try{
 const osc=soundContext.createOscillator(),gain=soundContext.createGain(),t=soundContext.currentTime+offset;
 osc.type=kind;osc.frequency.value=freq;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(Math.max(.0002,volume*effectsVolume/100),t+.03);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);osc.connect(gain);gain.connect(soundContext.destination);osc.start(t);osc.stop(t+duration+.01);
 }catch(e){}
}
function toggleGameSound(){
 if(soundOn){soundOn=false;score?.pause();soundContext?.suspend()?.catch(()=>{});updateSoundControls();return}
 try{
 const Context=window.AudioContext||window.webkitAudioContext;
 if(Context&&!soundContext)soundContext=new Context();
 soundContext?.resume()?.catch(()=>{});
 if(!score){
  score=new Audio('assets/score-crown.wav?v=4.9.0');score.loop=true;score.preload='none';
  if(soundContext){try{const source=soundContext.createMediaElementSource(score);musicGain=soundContext.createGain();source.connect(musicGain);musicGain.connect(soundContext.destination)}catch(e){musicGain=null}}
 }
 if(musicGain)musicGain.gain.value=musicVolume/100;else score.volume=musicVolume/100;
 soundOn=true;updateSoundControls();
 score.play().catch(()=>{if(soundOn){soundOn=false;updateSoundControls();showToast('Не удалось включить музыку. Попробуйте ещё раз.')}});
 }catch(e){soundOn=false;updateSoundControls();showToast('Звук недоступен')}
}
for(const id of ['soundToggle','menuSound'])if($(id))$(id).onclick=toggleGameSound;
for(const [id,key,value] of [['musicVolume','music',musicVolume],['effectsVolume','effects',effectsVolume]])if($(id)){$(id).value=value;$(id).oninput=e=>setSoundVolume(key,e.target.value)}
document.addEventListener('visibilitychange',()=>{
 if(!soundOn)return;
 if(document.hidden){score?.pause();soundContext?.suspend()?.catch(()=>{})}
 else{soundContext?.resume()?.catch(()=>{});score?.play()?.catch(()=>{})}
});
function combatSound(spell=false){tone(spell?523:110,.3,.06,spell?'sine':'triangle');tone(spell?784:82,.24,.035,'triangle',.08)}

// assets/exchange.js
// The exchange UI is a view of existing ranks and town reserves, not a second army store.
let exchangeSession=null,exchangeSelection=null;
function exchangeContext(mode,id){
 if(!state||battle||marching||editorMode||state.lost||state.won||online&&(networkBusy||state.seat!==online.seat))return null;
 const hero=state.roster[state.activeIndex];
 const left={kind:'hero',holder:hero,ranks:maintainRanks(hero),name:heroById(hero.id).name,minimum:1};
 if(mode==='city'){
  const n=ownedTown(id);
  if(!n)return null;
  townData(n);const d=state.nodes[n.id];
  return {left,right:{kind:'city',holder:d,ranks:d.reserve,name:n.name,minimum:0},allowed:heroInTown(n),city:n};
 }
 const other=state.roster.find(r=>r.id===id&&r!==hero&&square(getNode(r.pos))===here());
 if(!other)return null;
 return {left,right:{kind:'hero',holder:other,ranks:maintainRanks(other),name:heroById(other.id).name,minimum:1},allowed:true};
}
function exchangeStacks(side){
 const types=new Map();
 for(const code of side.ranks)types.set(code,(types.get(code)||0)+1);
 const result=[];
 for(const [code,size] of types){
  const split=Math.min(size-1,Math.max(0,Number(side.holder.split?.[code])||0));
  result.push({code,count:size-split,part:0,total:size,split});
  if(split)result.push({code,count:split,part:1,total:size,split});
 }
 const order=side.holder.order||[];
 return result.sort((a,b)=>(order.includes(a.code)?order.indexOf(a.code):99)-(order.includes(b.code)?order.indexOf(b.code):99));
}
function exchangeMax(side,stack){return Math.max(0,Math.min(stack.count,side.ranks.length-side.minimum))}
function exchangeUpdateCount(side){
 if(side.kind==='city')side.holder.garrison=side.ranks.length;
 else{
  side.holder.troops=side.ranks.length;
  side.holder.ranged=side.ranks.filter(code=>species(code).ranged).length;
  if(side.holder===state.roster[state.activeIndex])state.troops=side.ranks.length;
 }
}
function exchangeTransfer(mode,id,from,code,part,qty){
 const ctx=exchangeContext(mode,id);
 if(!ctx?.allowed||!['left','right'].includes(from)||!Number.isInteger(qty)||qty<1)return false;
 const source=ctx[from],dest=ctx[from==='left'?'right':'left'];
 const stack=exchangeStacks(source).find(s=>s.code===code&&s.part===part);
 if(!stack||qty>exchangeMax(source,stack))return false;
 // Move precisely the chosen unit code. Veteran IDs and mixed cultures survive unchanged.
 let remaining=qty;
 for(let i=source.ranks.length-1;i>=0&&remaining;i--)if(source.ranks[i]===code){source.ranks.splice(i,1);remaining--}
 for(let i=0;i<qty;i++)dest.ranks.push(code);
 if(source.holder.split){
  const left=stack.total-qty,split=stack.split-(part===1?qty:0);
  source.holder.split[code]=split>0&&split<left?split:0;
 }
 exchangeUpdateCount(source);exchangeUpdateCount(dest);syncPlayerKingdom();if(mode==='city')tutorialRecord('transfer');return true;
}
function exchangeSplit(mode,id,sideKey,code,qty){
 const ctx=exchangeContext(mode,id);
 if(!ctx?.allowed||!['left','right'].includes(sideKey))return false;
 const side=ctx[sideKey],stack=exchangeStacks(side).find(s=>s.code===code);
 if(!stack||!Number.isInteger(qty)||qty<0||qty>=stack.total)return false;
 side.holder.split??={};side.holder.split[code]=qty;return true;
}
function openExchange(mode,id){
 if(!exchangeContext(mode,id))return;
 exchangeSession={mode,id};exchangeSelection=null;
 $('exchangeStatus').textContent='';
 renderExchange();if(!$('exchangeDialog').open)$('exchangeDialog').showModal();
}
function currentExchange(){return exchangeSession&&exchangeContext(exchangeSession.mode,exchangeSession.id)}
function selectedExchange(ctx){
 if(!ctx||!exchangeSelection)return null;
 const side=ctx[exchangeSelection.side],stack=exchangeStacks(side).find(s=>s.code===exchangeSelection.code&&s.part===exchangeSelection.part);
 return stack?{side,stack}:null;
}
function selectExchange(side,stack){
 exchangeSelection={side,code:stack.code,part:stack.part};
 const ctx=currentExchange(),max=ctx?.allowed?exchangeMax(ctx[side],stack):0;
 $('exchangeQty').value=String(max||1);$('exchangeStatus').textContent='';renderExchange();
}
function applyExchange(qty){
 const ctx=currentExchange(),selected=selectedExchange(ctx);
 if(!selected)return;
 const {mode,id}=exchangeSession,{side,code,part}=exchangeSelection;
 if(!exchangeTransfer(mode,id,side,code,part,qty)){
  $('exchangeStatus').textContent='Нельзя передать столько бойцов. У каждого героя должен остаться хотя бы один.';return;
 }
 const message=species(code).name+' ×'+qty+' — '+ctx[side==='left'?'right':'left'].name;
 log('Передача войск · '+message);exchangeSelection=null;
 render();if(mode==='city')showTown();renderExchange();$('exchangeStatus').textContent=message;
}
function updateExchangeControls(ctx){
 const chosen=selectedExchange(ctx),max=chosen&&ctx.allowed?exchangeMax(chosen.side,chosen.stack):0;
 const input=$('exchangeQty'),qty=Number(input.value);
 const valid=Number.isInteger(qty)&&qty>=1&&qty<=max;
 input.max=String(Math.max(1,max));input.disabled=!ctx.allowed||!chosen;
 $('exchangeSend').disabled=!valid;
 $('exchangeSend').textContent=exchangeSelection?.side==='right'?'← Передать герою':'Передать →';
 $('exchangeAll').disabled=max<1;
 $('exchangeSplit').disabled=!ctx.allowed||!chosen||chosen.stack.split>0||!Number.isInteger(qty)||qty<1||qty>=chosen.stack.total;
 $('exchangeMerge').disabled=!ctx.allowed||!chosen||!chosen.stack.split;
 $('exchangeChoice').textContent=chosen?species(chosen.stack.code).name+' ×'+chosen.stack.count:'Выбери отряд';
 $('exchangeHint').textContent=!ctx.allowed?'Герой вне города. Гарнизон доступен для просмотра.':chosen?'Можно передать до '+max+' бойцов.':'Выбери отряд и количество или перетащи отряд в другую армию.';
}
// Treasures move between co-located heroes; equipped items are removed
// from the source slot and never duplicated. Funds are realm-wide.
function exchangeRelic(id,from,code){
 const ctx=exchangeContext('hero',id);
 if(!ctx?.allowed||!['left','right'].includes(from)||!Number.isInteger(code)||!relics[code])return false;
 const a=adventurer(ctx[from].holder),b=adventurer(ctx[from==='left'?'right':'left'].holder);
 const index=a.bag.indexOf(code);if(index<0||b.bag.includes(code))return false;
 a.bag.splice(index,1);
 for(const slot of Object.keys(a.gear))if(a.gear[slot]===code)delete a.gear[slot];
 b.bag.push(code);return true;
}
function renderRelicExchange(ctx){
 const section=$('relicExchange'),list=$('relicExchangeList');
 section.hidden=exchangeSession.mode!=='hero';list.replaceChildren();if(section.hidden)return;
 for(const from of ['left','right']){
  const side=ctx[from],other=ctx[from==='left'?'right':'left'],p=adventurer(side.holder),q=adventurer(other.holder),col=document.createElement('div'),heading=document.createElement('strong');
  heading.textContent=side.name;col.append(heading);
  if(!p.bag.length){const empty=document.createElement('small');empty.textContent='Нет артефактов';col.append(empty)}
  for(const code of p.bag){
   if(!relics[code])continue;
   const equipped=Object.values(p.gear).includes(code),duplicate=q.bag.includes(code);
   townButton(col,relics[code][0]+(equipped?' · надет':'')+(duplicate?' · уже есть':from==='left'?' →':' ←'),()=>{
    if(!exchangeRelic(exchangeSession.id,from,code))return;
    log('Артефакт передан: '+relics[code][0]+' → '+other.name);
    render();renderExchange();$('exchangeStatus').textContent='Передано: '+relics[code][0];
   },duplicate||!ctx.allowed);
  }
  list.append(col);
 }
}
function renderExchange(){
 const ctx=currentExchange();if(!ctx){$('exchangeDialog').close();return}
 $('exchangeTitle').textContent=exchangeSession.mode==='city'?'Армия и гарнизон':'Обмен между героями';
 for(const key of ['left','right']){
  const side=ctx[key],stacks=exchangeStacks(side),box=$(key==='left'?'exchangeHero':'exchangeOther');
  box.replaceChildren();
  $(key==='left'?'exchangeHeroTitle':'exchangeOtherTitle').textContent=(key==='right'&&side.kind==='city'?'Гарнизон · ':'')+side.name+' · '+side.ranks.length;
  const drawSlot=(stack)=>{
   if(!stack){const empty=document.createElement('div');empty.className='exchange-slot empty';empty.setAttribute('aria-hidden','true');empty.textContent='—';return empty}
   const b=document.createElement('button'),s=species(stack.code);
   b.type='button';b.className='exchange-slot';b.draggable=ctx.allowed;
   b.setAttribute('aria-label',side.name+': '+s.name+', '+stack.count+' бойцов');
   b.setAttribute('aria-pressed',String(exchangeSelection?.side===key&&exchangeSelection.code===stack.code&&exchangeSelection.part===stack.part));
   b.innerHTML='<span class="exchange-art">'+creature(stack.code)+'</span><span class="exchange-name">'+s.name+'</span><strong>×'+stack.count+'</strong>';
   b.onclick=()=>selectExchange(key,stack);
   b.ondragstart=e=>{
    if(!ctx.allowed)return e.preventDefault();
    // Do not redraw the dragged DOM node before dragend.
    const same=exchangeSelection?.side===key&&exchangeSelection.code===stack.code&&exchangeSelection.part===stack.part;
    exchangeSelection={side:key,code:stack.code,part:stack.part};
    if(!same)$('exchangeQty').value=String(exchangeMax(side,stack)||1);
    e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','georgrand-troops');
   };
   b.ondragend=()=>{if(currentExchange()&&exchangeSelection)renderExchange()};
   return b;
  };
  for(let i=0;i<7;i++)box.append(drawSlot(stacks[i]));
  const reserve=$(key==='left'?'exchangeHeroReserve':'exchangeOtherReserve');
  reserve.replaceChildren();reserve.hidden=stacks.length<=7;
  for(const stack of stacks.slice(7))reserve.append(drawSlot(stack));
 }
 updateExchangeControls(ctx);renderRelicExchange(ctx);
}
function exchangeDrop(key,e){
 if(!exchangeSelection||key===exchangeSelection.side||!currentExchange()?.allowed)return;
 e.preventDefault();applyExchange(Number($('exchangeQty').value));
}
for(const [id,key] of [['exchangeHeroPanel','left'],['exchangeOtherPanel','right']]){
 const panel=$(id);
 panel.ondragover=e=>{if(exchangeSelection&&exchangeSelection.side!==key&&currentExchange()?.allowed){e.preventDefault();e.dataTransfer.dropEffect='move'}};
 panel.ondrop=e=>exchangeDrop(key,e);
}
$('exchangeQty').oninput=()=>{const ctx=currentExchange();if(ctx)updateExchangeControls(ctx)};
$('exchangeSend').onclick=()=>applyExchange(Number($('exchangeQty').value));
$('exchangeAll').onclick=()=>{const ctx=currentExchange(),s=selectedExchange(ctx);if(s){$('exchangeQty').value=String(exchangeMax(s.side,s.stack));updateExchangeControls(ctx)}};
function changeExchangeSplit(merge){
 const ctx=currentExchange(),s=selectedExchange(ctx);if(!s)return;
 if(exchangeSplit(exchangeSession.mode,exchangeSession.id,exchangeSelection.side,s.stack.code,merge?0:Number($('exchangeQty').value))){
  exchangeSelection=null;renderExchange();$('exchangeStatus').textContent=merge?'Отряды объединены.':'Отряд разделён.';
 }
}
$('exchangeSplit').onclick=()=>changeExchangeSplit(false);
$('exchangeMerge').onclick=()=>changeExchangeSplit(true);
$('exchangeClose').onclick=()=>$('exchangeDialog').close();
$('exchangeDialog').onclose=()=>{exchangeSession=null;exchangeSelection=null};
$('garrisonOpen').onclick=()=>{const n=managedTown();if(n)openExchange('city',n.id)};

// assets/scenarios.js
// Fixed, replayable worlds built from the same cells, objects and rules as custom maps.
const scenarios={
 forest:{name:'Изумрудный рубеж',cols:36,rows:24,type:'continent',kingdoms:4,description:'Четыре державы, густые леса, река и богатые нейтральные земли.',capitals:[[5,18],[30,5],[29,18],[6,5]]},
 frost:{name:'Морозные вершины',cols:34,rows:22,type:'continent',kingdoms:3,description:'Три державы, заснеженные долины, горные перевалы и ледяная река.',capitals:[[4,16],[29,5],[28,17]]},
 marsh:{name:'Туманные топи',cols:32,rows:24,type:'continent',kingdoms:3,description:'Три державы, затопленные леса, болота и древние руины.',capitals:[[5,18],[27,5],[26,18]]},
 depths:{name:'Кристальные глубины',cols:34,rows:24,type:'continent',kingdoms:4,description:'Четыре подземные державы, каменные лабиринты и кристальные рудники.',capitals:[[5,18],[29,5],[28,18],[6,5]]},
 islands:{name:'Серебряный архипелаг',cols:38,rows:24,type:'archipelago',kingdoms:4,description:'Четыре островных королевства, мосты, гавани и морские маршруты.',capitals:[[6,18],[31,5],[30,18],[7,5]]}
};
function scenarioTerrain(id,x,y,cols,rows,centers){
 const noise=Math.sin(x*.71+y*.38)+Math.cos(x*.31-y*.83)+.45*Math.sin(x*1.76+y*.97);
 if(id==='forest'){
  const river=Math.round(cols*.5+3*Math.sin(y*.35));
  if(x===river||x===river+1&&y%4<2)return 'water';
  if(x<3||x>cols-4||y<2||y>rows-3)return noise>.2?'mountain':'forest';
  if((x-25)**2+(y-12)**2<12)return 'swamp';
  return noise>.42?'forest':noise< -1.4?'swamp':'plain';
 }
 if(id==='frost'){
  if(y===Math.round(rows*.48+2*Math.cos(x*.36)))return 'water';
  if(y<3||x>cols-3||Math.abs(x-cols*.5-2*Math.sin(y*.65))<2&&y>4&&y<rows-4)return 'mountain';
  return noise>.9?'forest':noise< -1.3?'plain':'snow';
 }
 if(id==='marsh'){
  if(Math.abs(x-cols*.5-3*Math.sin(y*.55))<1.6||((x-8)/4)**2+((y-10)/3)**2<1)return 'water';
  if(x===0||x===cols-1||y===0||y===rows-1)return 'forest';
  return noise>.85?'forest':noise<-.85?'plain':'swamp';
 }
 if(id==='depths'){
  if(Math.abs(y-rows*.5-2*Math.cos(x*.43))<.8)return 'water';
  if(x<2||y<2||x>cols-3||y>rows-3||noise>1.1)return 'mountain';
  return noise<-.85?'plain':'cave';
 }
 const onLand=centers.some(([cx,cy])=>((x-cx)/8.5)**2+((y-cy)/6.7)**2<1.05);
 if(!onLand)return 'water';
 return noise>.8?'forest':noise< -1.4?'mountain':'plain';
}
function scenarioRoad(a,b){
 if(a===b){mapTerrain[a]='road';return}
 // Keep the road network sparse: choose a one- or two-bend route with lower terrain cost.
 const ax=col(a),ay=row(a),bx=col(b),by=row(b);
 function line(points){
  const cells=[a];let x=ax,y=ay;
  for(const [tx,ty] of points){
   while(x!==tx||y!==ty){
    if(x!==tx)x+=Math.sign(tx-x);else y+=Math.sign(ty-y);
    cells.push(cellAt(x,y));
   }
  }
  return cells;
 }
 const candidates=[line([[bx,ay],[bx,by]]),line([[ax,by],[bx,by]])];
 for(const d of [.3,.5,.7]){
  const mx=Math.round(ax+(bx-ax)*d),my=Math.round(ay+(by-ay)*d);
  candidates.push(line([[mx,ay],[mx,by],[bx,by]]),line([[ax,my],[bx,my],[bx,by]]));
 }
 const score=cells=>cells.reduce((v,i)=>v+({road:.15,plain:1,snow:1.2,cave:1.3,forest:1.6,swamp:2,mountain:4,water:5}[mapTerrain[i]]||1),0);
 candidates.sort((a,b)=>score(a)-score(b));
 for(const i of candidates[0])mapTerrain[i]='road';
}
function connectToScenarioRoad(n){
 const goal=square(n),x=col(goal),y=row(goal);
 if(mapTerrain[goal]==='road')return;
 let nearest=-1,cost=Infinity;
 for(let i=0;i<mapTerrain.length;i++)if(mapTerrain[i]==='road'){
  const d=Math.abs(col(i)-x)+Math.abs(row(i)-y);
  if(d<cost){nearest=i;cost=d;}
 }
 if(nearest>=0)scenarioRoad(goal,nearest);
}
function loadScenario(id){
 const cfg=scenarios[id];if(!cfg)return false;
 setMapDimensions(cfg.cols,cfg.rows);mapTerrain=Array.from({length:GRID_COLS*GRID_ROWS},(_,i)=>scenarioTerrain(id,col(i),row(i),GRID_COLS,GRID_ROWS,cfg.capitals));
 NODES=[];let serial=0;
 function add(type,x,y,extra={}){
  const cell=cellAt(clamp(x,1,GRID_COLS-2),clamp(y,1,GRID_ROWS-2));
  const obj=OBJECTS[type]||{name:type,icon:'✦',guard:0,desc:''};
  const n={id:'scenario_'+(++serial),...center(cell),type,name:obj.name,icon:obj.icon,guard:obj.guard||0,rate:obj.rate||0,desc:obj.desc,links:[],...extra};NODES.push(n);return n;
 }
 const towns=cfg.capitals.map(([x,y],i)=>add('town',x,y,{id:i===0?'town':i===1?'enemycamp':'kingdom_'+(i+1),standard:true,name:KINGDOM_TEMPLATES[i].capital,guard:0,desc:i===0?'Стартовая столица.':'Столица соперника.'}));
 for(let i=0;i<towns.length;i++){
  const [x,y]=cfg.capitals[i],dx=x<GRID_COLS/2?1:-1,dy=y<GRID_ROWS/2?1:-1;
  add('gold',x+dx*3,y,{guard:4});
  add('wood',x,y+dy*3,{guard:3});
  add('crystal',x+dx*4,y+dy*3,{guard:6});
  add('chest',x+dx*2,y+dy*2,{guard:0});
  add('tower',x-dx*2,y+dy*4);
  add('village',x+dx*5,y-dy*2);
  if(id==='islands')add('port',x+dx*6,y,{name:'Гавань '+(i+1),icon:'⛵',desc:'Здесь можно снарядить корабль.'});
  else add('camp',x+dx*6,y+dy*3,{guard:6});
 }
 const midx=Math.floor(GRID_COLS/2),midy=Math.floor(GRID_ROWS/2);
 add('ruins',midx-3,midy-2,{name:'Руины древнего союза'});
 add('artifact',midx+3,midy+2,{name:'Алтарь расколотой короны'});
 add('town',midx-5,midy+4,{name:'Вольный город',standard:true,free:true,guard:7});
 add('town',midx+5,midy-4,{name:'Вольный город',standard:true,free:true,guard:8});
 add('quest',midx+2,midy-4,{id:'quest',name:'Лагерь картографов',icon:'📜',desc:'Исследователи предлагают награду за разведку.'});
 add('portal',3,midy,{id:'portal_a',name:'Врата Запада',icon:'🌀',desc:'Парный магический портал.'});
 add('portal',GRID_COLS-4,midy,{id:'portal_b',name:'Врата Востока',icon:'🌀',desc:'Парный магический портал.'});
 settleMap();
 // Main routes form a ring through the capitals; local routes lead toward resources.
 for(let i=0;i<towns.length;i++)scenarioRoad(square(towns[i]),square(towns[(i+1)%towns.length]));
 for(const n of NODES.filter(n=>!towns.includes(n))){
  connectToScenarioRoad(n);
 }
 connectGeneratedNodes(NODES);settleMap(true);
 worldSettings={size:'large',type:cfg.type,kingdoms:cfg.kingdoms,players:2,scenario:id};currentMapName=cfg.name;$('mapNameInput').value=currentMapName;
 return true;
}
function previewScenario(){
 const id=$('scenarioChoice').value,cfg=scenarios[id];
 $('scenarioInfo').textContent=cfg?cfg.cols+'×'+cfg.rows+' · '+cfg.description:id==='ridge'?'Классическая карта · 28×18 клеток.':'Используется сохранённая карта, если она есть, иначе Белый Кряж.';
}
$('scenarioChoice').onchange=previewScenario;
previewScenario();

// assets/map-art.js
// Isometric object atlases and deterministic tiled landscape. No game state is stored in art.
const mapResourceSlots={gold:0,wood:1,crystal:2,chest:3,artifact:4,ruins:5,village:6,tower:7,camp:8};
const mapWorldSlots={portal:0,port:1,quest:2,forest:3,mountain:4,snow:5,swamp:6,road:7,cave:8};
const mapColors={plain:'#68764b',road:'#68764b',forest:'#344c35',mountain:'#70685c',water:'#305963',swamp:'#4b5943',snow:'#b5bfc0',cave:'#464b51'};
const terrainMaterialSlots={plain:0,forest:1,mountain:2,water:3,swamp:4,snow:5,road:6,cave:7,shore:8};
let landscapeAtlas=null,materialAtlas=null,groundAtlas=null,storyLandscapeAtlas=null,reliefAtlas=null;
let artRefreshQueued=false;
function refreshMapArt(){
 if(!state||artRefreshQueued)return;
 artRefreshQueued=true;requestAnimationFrame(()=>{artRefreshQueued=false;if(!state)return;$('atlas').dataset.key='';const ok=paintAtlas();$('mapWorld').classList.toggle('simple-terrain',!ok);});
}
let mapArtStarted=false;
function loadMapArt(){
 if(mapArtStarted||typeof Image==='undefined')return;
 mapArtStarted=true;
 for(const [name,path] of [['legacy','assets/map-world.webp?v=3.5'],['materials','assets/terrain-materials.webp?v=3.7'],['ground','assets/terrain-wilderness.webp?v=3.7'],['story','assets/terrain-campaign.webp?v=4.1'],['relief','assets/terrain-relief.webp?v=4.3.1']]){
  if(window.georgrandLite&&!['materials','relief'].includes(name))continue;
  const art=new Image();art.onload=refreshMapArt;art.src=path;
  if(name==='legacy')landscapeAtlas=art;else if(name==='materials')materialAtlas=art;else if(name==='ground')groundAtlas=art;else if(name==='story')storyLandscapeAtlas=art;else reliefAtlas=art;
 }
}
// Load optional texture atlases only once a game has actually started.
const atlasReady=art=>!!art?.complete&&art.naturalWidth>0;
function mapRand(i,j){const n=Math.sin((i+1)*127.1+(j+1)*311.7)*43758.5453;return n-Math.floor(n)}
// Shared jagged edges, independent of the material on either side. Logical cell positions do not move.
function landscapeEdge(x,y,vertical){
 const seed=(y+1)*1999+x+1,outer=vertical?(x===0||x===GRID_COLS):(y===0||y===GRID_ROWS);
 return [0,1,2,3,4].map(t=>{
  const d=t===0||t===4||outer?0:(mapRand(seed,t+(vertical?10:0))-.5)*23;
  return vertical?[x*100+d,y*100+t*25]:[x*100+t*25,y*100+d];
 });
}
function terrainPolygon(x,y){
 return [...landscapeEdge(x,y,false),...landscapeEdge(x+1,y,true).slice(1),...landscapeEdge(x,y+1,false).reverse().slice(1),...landscapeEdge(x,y,true).reverse().slice(1)];
}
function appendTerrainPolygon(path,x,y){
 const points=terrainPolygon(x,y);path.moveTo(...points[0]);for(const p of points.slice(1))path.lineTo(...p);path.closePath();
}
const materialPatterns=new Map();
function materialPattern(ctx,kind){
 if(!atlasReady(materialAtlas))return null;
 const slot=terrainMaterialSlots[kind],cache=materialPatterns.get(kind);
 if(cache)return ctx.createPattern(cache,'repeat');
 // Mirrored repeat removes the seams of non-tileable hand-painted samples.
 const tile=document.createElement('canvas');tile.width=640;tile.height=640;
 const t=tile.getContext('2d'),size=320,unit=materialAtlas.naturalWidth/3;if(!t)return null;
 for(let y=0;y<2;y++)for(let x=0;x<2;x++){
  t.save();t.translate(x*size+(x?size:0),y*size+(y?size:0));t.scale(x?-1:1,y?-1:1);
  t.drawImage(materialAtlas,(slot%3)*unit+2,Math.floor(slot/3)*unit+2,unit-4,unit-4,0,0,size,size);t.restore();
 }
 materialPatterns.set(kind,tile);return ctx.createPattern(tile,'repeat');
}
function mapArtSpec(n){
 if(n.type==='town')return {url:'assets/capitals-5.0.png',slot:nation(n),rows:2};
 if(Object.hasOwn(mapResourceSlots,n.type))return {url:'assets/map-resources.webp?v=3.5',slot:mapResourceSlots[n.type]};
 if(Object.hasOwn(mapWorldSlots,n.type))return {url:'assets/map-world.webp?v=3.5',slot:mapWorldSlots[n.type]};
 return null;
}
function renderMapObject(n,icon){
 const spec=mapArtSpec(n),fallback=document.createElement('span');fallback.className='map-art-fallback';
 const art=n.type==='town'?siteArt(n.type).replaceAll('#256681',PEOPLES[nation(n)].roof):siteArt(n.type);
 if(art)fallback.innerHTML=art;else fallback.textContent=n.icon||'✦';
 icon.append(fallback);
 if(spec){
  const sprite=document.createElement('span');sprite.className='map-art-sprite';
  const img=document.createElement('img');img.className='start-illustration map-art-sheet'+(spec.rows===2?' map-capital-sheet':'');img.alt='';
  if(spec.rows===2)img.addEventListener('error',()=>{if(!img.classList.contains('map-capital-sheet'))return;img.classList.remove('map-capital-sheet');img.style.setProperty('--map-sx','0%');img.style.setProperty('--map-sy','0%');img.src='assets/city-'+townArtRace[nation(n)]+'.webp?v=3.4'});
  img.style.setProperty('--map-sx',-(spec.slot%3)*100+'%');img.style.setProperty('--map-sy',-Math.floor(spec.slot/3)*100+'%');
  sprite.append(img);icon.append(sprite);img.src=spec.url;
 }
 return !!spec||!!art;
}
// The geographical palette changes with the scenario; terrain costs and cells stay intact.
const mapThemes={
 forest:{palette:{plain:'#849052',forest:'#324a31',mountain:'#898574',water:'#305d69',swamp:'#506747',road:'#bca47a',snow:'#dce3db',cave:'#55576b'},grade:'#243d2110',water:'#b2d8d1',trees:[0,1,2]},
 frost:{palette:{plain:'#929a98',forest:'#4c6669',mountain:'#6c8190',water:'#426076',swamp:'#6d8481',road:'#bbad98',snow:'#dce8e7',cave:'#687888'},grade:'#658aab11',water:'#d0edf3',trees:[1,5,1]},
 islands:{palette:{plain:'#8f9b59',forest:'#426443',mountain:'#91826b',water:'#225b70',swamp:'#668d65',road:'#dcbb87',snow:'#d9e8e2',cave:'#616b6c'},grade:'#467f8a11',water:'#c2e8e4',trees:[0,2,0]},
 marsh:{palette:{plain:'#8f9165',forest:'#45594a',mountain:'#74776b',water:'#384f50',swamp:'#54634c',road:'#b4aa7e',snow:'#c9cebf',cave:'#555e63'},grade:'#77958a12',water:'#bacfc0',trees:[6,0,6]},
 depths:{palette:{plain:'#796e6b',forest:'#4f6154',mountain:'#635e76',water:'#3b4168',swamp:'#5d6669',road:'#b1977c',snow:'#b5bfc9',cave:'#484765'},grade:'#48374e16',water:'#d5b3e8',trees:[1,0,1]},
 ridge:{palette:{plain:'#879154',forest:'#435938',mountain:'#837b6b',water:'#365f70',swamp:'#526147',road:'#bd9d71',snow:'#d3e2e0',cave:'#515467'},grade:'#273b2910',water:'#b9d1cc',trees:[0,1,2]}
};
function mapVisualTheme(){return currentStoryMap()||mapThemes[worldSettings.scenario]||mapThemes.ridge}
function paintLiteAtlas(){
 loadMapArt();const materials=atlasReady(materialAtlas),relief=atlasReady(reliefAtlas);
 const canvas=$('atlas'),key='lite/'+WORLD_W+'/'+WORLD_H+'/'+currentMapName+'/'+materials+'/'+relief+'/'+isometricMap()+'/'+mapTerrain.join(',');
 if(canvas.dataset.key===key)return true;
 const scale=Math.max(1,Math.ceil(Math.max(WORLD_W,WORLD_H)/1100));
 canvas.width=Math.ceil(WORLD_W/scale);canvas.height=Math.ceil(WORLD_H/scale);
 canvas.style.width=WORLD_W+'px';canvas.style.height=WORLD_H+'px';
 const ctx=canvas.getContext('2d');if(!ctx){canvas.dataset.key='';return false}
 ctx.setTransform(1/scale,0,0,1/scale,0,0);
 const palette=currentStoryMap()?.palette||mapVisualTheme().palette||mapColors;
 for(let i=0;i<mapTerrain.length;i++){
  const t=mapTerrain[i],base=t==='road'?'plain':t,x=col(i)*100,y=row(i)*100;
  ctx.fillStyle=palette[base]||palette.plain||mapColors.plain;ctx.fillRect(x,y,101,101);
  const slot=terrainMaterialSlots[base];
  if(materials&&slot!=null&&mapTerrain.length<=4096){const unit=materialAtlas.naturalWidth/3;ctx.globalAlpha=.68;ctx.drawImage(materialAtlas,(slot%3)*unit+2,Math.floor(slot/3)*unit+2,unit-4,unit-4,x,y,101,101);ctx.globalAlpha=1;}
  if((t==='forest'||t==='mountain')&&(!relief||mapTerrain.length>4096)){
   ctx.fillStyle=t==='forest'?'#172f2550':'#302e3550';
   for(let j=0;j<3;j++){
    const dx=12+mapRand(i,j)*70,dy=12+mapRand(i,j+4)*65;
    ctx.beginPath();ctx.moveTo(x+dx,y+dy-14);ctx.lineTo(x+dx-11,y+dy+12);ctx.lineTo(x+dx+11,y+dy+12);ctx.closePath();ctx.fill();
   }
  }else if(t==='water'){ctx.fillStyle='#d3e8ea22';ctx.fillRect(x+15,y+27,45,3);ctx.fillRect(x+45,y+67,38,3)}
 }
 // Roads remain narrow connected trails rather than beige square tiles.
 ctx.beginPath();ctx.lineCap='round';ctx.lineJoin='round';
 for(let i=0;i<mapTerrain.length;i++)if(mapTerrain[i]==='road'){
  const cx=col(i),cy=row(i),x=cx*100+50,y=cy*100+50;
  let links=0;
  for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){
   const nx=cx+dx,ny=cy+dy;
   if(nx>=0&&nx<GRID_COLS&&ny>=0&&ny<GRID_ROWS&&mapTerrain[cellAt(nx,ny)]==='road'){
    ctx.moveTo(x,y);ctx.lineTo(x+dx*50.5,y+dy*50.5);links++;
   }
  }
  if(!links){ctx.moveTo(x-7,y);ctx.lineTo(x+7,y)}
 }
 for(const [width,color] of [[18,'#5e533b'],[12,palette.road||'#ad986d'],[3,'#d0bc8866']]){
  ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
 }
 // Reuse the painted terrain atlas on phones without the full renderer's paths,
 // large material-pattern buffers or thousands of overlapping decorations.
 if(relief&&mapTerrain.length<=4096){
  const unit=reliefAtlas.naturalWidth/3;
  const order=Array.from({length:mapTerrain.length},(_,i)=>i);
  if(isometricMap())order.sort((a,b)=>col(a)+row(a)-col(b)-row(b));
  for(const i of order){
   const t=mapTerrain[i],r=mapRand(i,17),slot=t==='forest'?Math.floor(r*3):t==='mountain'?3+Number(r>.8):t==='swamp'?6:t==='cave'?8:-1;
   if(slot<0)continue;
   const size=t==='mountain'?142:120,x=col(i)*100+(100-size)/2,y=row(i)*100+(100-size)/2;
   ctx.save();if(isometricMap()){ctx.translate(x+size/2,y+size*.7);ctx.transform(.5,-.5,1,1,0,0);ctx.translate(-size/2,-size*.7)}else ctx.translate(x,y);
   ctx.drawImage(reliefAtlas,(slot%3)*unit,Math.floor(slot/3)*unit,unit,unit,0,0,size,size);ctx.restore();
  }
 }
 canvas.dataset.key=key;return true;
}
function paintMapAtlas(){
 loadMapArt();
 const storyTheme=currentStoryMap(),theme=mapVisualTheme(),canvas=$('atlas'),ready=atlasReady(landscapeAtlas),materials=atlasReady(materialAtlas),wilderness=atlasReady(groundAtlas),storyArt=atlasReady(storyLandscapeAtlas),relief=atlasReady(reliefAtlas);
 const key=[WORLD_W,WORLD_H,mapTerrain.join(','),currentMapName,storyTheme?.name,worldSettings.scenario,ready,materials,wilderness,storyArt,relief,isometricMap()].join('/');
 if(canvas.dataset.key===key)return;canvas.dataset.key=key;
 const w=WORLD_W,h=WORLD_H,limit=window.matchMedia?.('(pointer: coarse)').matches?2100:3200,scale=Math.max(1,Math.ceil(Math.max(w,h)/limit));
 canvas.width=Math.ceil(w/scale);canvas.height=Math.ceil(h/scale);
 canvas.style.width=w+'px';canvas.style.height=h+'px';
 const ctx=canvas.getContext('2d');if(!ctx){canvas.dataset.key='';return false}ctx.scale(1/scale,1/scale);
 const rand=mapRand;
 function oval(x,y,a,b,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill()}
 function sprite(slot,old,x,y,size,flip=false,storySlot=-1){
  const special=storyTheme&&storyArt&&storySlot>=0;
  const art=special?storyLandscapeAtlas:relief?reliefAtlas:wilderness?groundAtlas:ready?landscapeAtlas:null;
  if(!art)return false;
  const i=special?storySlot:relief||wilderness?slot:old,unit=art.naturalWidth/3;
  ctx.save();
  if(isometricMap()){ctx.translate(x+size/2,y+size*.7);ctx.transform(.5,-.5,1,1,0,0);ctx.translate(-size/2,-size*.7)}else ctx.translate(x,y);
  if(flip){ctx.translate(size,0);ctx.scale(-1,1)}
  ctx.drawImage(art,(i%3)*unit,Math.floor(i/3)*unit,unit,unit,0,0,size,size);ctx.restore();return true;
 }
 function fallback(kind,x,y){
  if(kind==='forest')for(let j=0;j<5;j++){const u=x+15+j*17,v=y+50+(j%2)*18;oval(u,v,16,24,'#315537');oval(u-5,v-9,11,14,'#547c45')}
  if(kind==='mountain'||kind==='snow'){ctx.fillStyle='#958c79';ctx.beginPath();ctx.moveTo(x+7,y+88);ctx.lineTo(x+49,y+12);ctx.lineTo(x+94,y+88);ctx.closePath();ctx.fill()}
  if(kind==='swamp')oval(x+50,y+58,35,19,'#466e67');
  if(kind==='cave')for(let j=0;j<4;j++)oval(x+16+20*j,y+55,8,15,'#758ca4');
 }
 const bridges=[],road=new Path2D(),shore=new Path2D(),biomes={};
 const nearby=(x,y,t)=>mapTerrain[cellAt(x,y)]===t;
 const wet=mapTerrain.map((kind,i)=>{
  const cx=col(i),cy=row(i);
  const bridgeH=kind==='road'&&nearby(cx,cy-1,'water')&&nearby(cx,cy+1,'water');
  const bridgeV=kind==='road'&&nearby(cx-1,cy,'water')&&nearby(cx+1,cy,'water');
  if(bridgeH||bridgeV)bridges.push([cx*100,cy*100,bridgeH]);
  return kind==='water'||bridgeH||bridgeV;
 });
 ctx.fillStyle=materialPattern(ctx,'plain')||mapColors.plain;ctx.fillRect(0,0,w,h);
 // One continuous texture per biome, with irregular shared borders and soft land transitions.
 for(let i=0;i<mapTerrain.length;i++){
  const kind=wet[i]?'water':mapTerrain[i]==='road'?'plain':mapTerrain[i],x=col(i),y=row(i);
  if(kind!=='plain'||theme){
   const path=biomes[kind]||(biomes[kind]=new Path2D());appendTerrainPolygon(path,x,y);
  }
  if(wet[i]){
   for(const [dx,dy,ex,ey,vertical] of [[-1,0,x,y,true],[1,0,x+1,y,true],[0,-1,x,y,false],[0,1,x,y+1,false]]){
    const j=cellAt(x+dx,y+dy);if(j<0||wet[j])continue;
    const points=landscapeEdge(ex,ey,vertical);shore.moveTo(...points[0]);for(const p of points.slice(1))shore.lineTo(...p);
   }
  }
 }
 let layer=null;
 if(materials){layer=document.createElement('canvas');layer.width=canvas.width;layer.height=canvas.height;}
 function paintBiome(kind,path){
  const pattern=materialPattern(ctx,kind);
  if(!layer||!pattern){ctx.fillStyle=mapColors[kind]||mapColors.plain;ctx.fill(path);return;}
  const m=layer.getContext('2d');if(!m){ctx.fillStyle=mapColors[kind]||mapColors.plain;ctx.fill(path);return}m.setTransform(1,0,0,1,0,0);m.globalCompositeOperation='source-over';m.clearRect(0,0,layer.width,layer.height);
  m.scale(1/scale,1/scale);m.filter='blur('+Math.max(1,(kind==='water'?2:12)/scale)+'px)';m.fillStyle='#fff';m.fill(path);m.filter='none';
  m.globalCompositeOperation='source-in';m.fillStyle=pattern;m.fillRect(0,0,w,h);m.globalCompositeOperation='source-over';
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(layer,0,0);ctx.restore();
 }
 for(const kind of ['forest','mountain','swamp','snow','cave'])if(biomes[kind])paintBiome(kind,biomes[kind]);
 if(biomes.water)paintBiome('water',biomes.water);
 if(layer){layer.width=1;layer.height=1;layer=null;}
 if(theme){
  // Colorize the actual biome polygons without covering the painted materials.
  // Broad physical features remain identical to the movement grid.
  ctx.save();ctx.globalCompositeOperation='color';ctx.globalAlpha=.62;
  for(const [kind,path] of Object.entries(biomes)){ctx.fillStyle=theme.palette[kind]||mapColors[kind];ctx.fill(path);}
  ctx.restore();
  if(biomes.water){
   ctx.save();ctx.clip(biomes.water);ctx.lineCap='round';
   for(let y=28;y<h;y+=58)for(let x=28;x<w;x+=105){
    const i=Math.floor(x/105)+Math.floor(y/58)*89,r=rand(i,181),u=x+(r-.5)*68,v=y+(rand(i,182)-.5)*35;
    ctx.strokeStyle=theme.water;ctx.globalAlpha=.05+r*.14;ctx.lineWidth=1.6+r*1.6;
    ctx.beginPath();ctx.moveTo(u-13-r*20,v);ctx.quadraticCurveTo(u,v-5,u+19+r*30,v);ctx.stroke();
   }
   ctx.restore();
  }
 }
 ctx.lineCap='round';ctx.lineJoin='round';
 if(biomes.water){
  for(const [width,color] of [[30,'#102d3455'],[18,'#81aeb044'],[9,'#817957'],[4,theme?.palette.road||'#a69b73'],[1.4,theme?.water||'#8ba69d']]){ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke(shore);}
 }
 // Low-frequency tonal changes give broad hills and valleys rather than individual tinted squares.
 for(let y=0;y<h;y+=380)for(let x=0;x<w;x+=380){
  const seed=Math.floor(x/380)+Math.floor(y/380)*91,rx=x+rand(seed,4)*380,ry=y+rand(seed,5)*380;
  const g=ctx.createRadialGradient(rx,ry,0,rx,ry,240+rand(seed,6)*140);
  g.addColorStop(0,rand(seed,7)>.5?'#e6d3a616':'#0d231f20');g.addColorStop(1,'#00000000');
  ctx.fillStyle=g;ctx.fillRect(rx-380,ry-380,760,760);
 }
 const objects=new Set(NODES.map(square));
 // Subtle contour marks and small ground details add scale without changing movement.
 ctx.save();ctx.lineCap='round';
 for(let i=0;i<mapTerrain.length;i++){
  const kind=mapTerrain[i];if(objects.has(i)||!['plain','snow','cave','swamp'].includes(kind))continue;
  const x=col(i)*100,y=row(i)*100;
  for(let j=0;j<3;j++){
   const u=x+10+rand(i,210+j)*80,v=y+10+rand(i,220+j)*80;
   const shade=rand(i,230+j);ctx.lineWidth=1+shade*1.1;
   ctx.strokeStyle=kind==='snow'?'#6a85912e':kind==='cave'?'#b8a2cc25':kind==='swamp'?'#b6b98c35':'#d8c89635';
   ctx.beginPath();ctx.moveTo(u-5-shade*10,v);ctx.quadraticCurveTo(u,v-3-shade*3,u+9+shade*12,v-1);ctx.stroke();
  }
 }
 ctx.restore();
 const roadPoint=i=>{
  const x=col(i)*100+50,y=row(i)*100+50;
  if(objects.has(i)||wet[i])return [x,y];
  return [x+(rand(i,77)-.5)*25,y+(rand(i,87)-.5)*25];
 };
 for(let i=0;i<mapTerrain.length;i++)if(mapTerrain[i]==='road'){
  const [x,y]=roadPoint(i);road.moveTo(x-1,y);road.lineTo(x+1,y);
  for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){
   const j=cellAt(col(i)+dx,row(i)+dy);
   if(j<0||mapTerrain[j]!=='road'||dx&&dy&&(nearby(col(i)+dx,row(i),'road')||nearby(col(i),row(i)+dy,'road')))continue;
   const [u,v]=roadPoint(j),bend=(rand(i+j,31)-.5)*28;
   road.moveTo(x,y);road.quadraticCurveTo((x+u)/2-dy*bend,(y+v)/2+dx*bend,u,v);
  }
 }
 // Narrow winding dirt roads with a soft shoulder and material texture.
 for(const [width,color] of [[20,'#514b3d60'],[15,theme?.palette.road||'#827458'],[10,materialPattern(ctx,'road')||theme?.palette.road||'#a58e63'],[2,'#c4ac7440']]){ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke(road);}
 for(const [x,y,horizontal] of bridges){
  ctx.save();ctx.translate(x+50,y+50);if(!horizontal)ctx.rotate(Math.PI/2);
  ctx.fillStyle='#443a30';ctx.fillRect(-51,-14,102,28);
  for(let j=-49;j<50;j+=7){ctx.fillStyle=j%3?'#897657':'#a48b63';ctx.fillRect(j,-12,5,24)}
  ctx.fillStyle='#4b4033';ctx.fillRect(-51,-13,102,3);ctx.fillRect(-51,10,102,3);ctx.restore();
 }
 // Place naturally overlapping wilderness clusters, varying species, size, offset and facing.
 const plants=[];
 for(let i=0;i<mapTerrain.length;i++){
  const kind=mapTerrain[i],x=col(i)*100,y=row(i)*100,r=rand(i,17);
  let slot=-1,old=-1,size=0;
  if(kind==='forest'){slot=theme.trees?.[Math.floor(r*3)]??Math.floor(r*3);old=3;size=(relief?148:113)+rand(i,12)*43;}
  else if(kind==='mountain'){slot=worldSettings.scenario==='frost'?4:3+Number(r>.8);old=4;size=(relief?161:125)+rand(i,12)*45;}
  else if(kind==='snow'&&r>.86){slot=5;old=5;size=100+rand(i,12)*30;}
  else if(kind==='swamp'){slot=6;old=6;size=104+rand(i,12)*24;}
  else if(kind==='cave'){slot=8;old=8;size=98+rand(i,12)*24;}
  else if(kind==='plain'&&!objects.has(i)&&r>.9){slot=7;old=7;size=55+rand(i,12)*30;}
  if(slot<0)continue;
  const px=x+(100-size)/2+(rand(i,50)-.5)*26,py=y+(100-size)/2+(rand(i,51)-.5)*23;
  let storySlot=-1;
  if(storyTheme&&storyArt){
   const id=worldSettings.storyMap;
   if(id==='valley')storySlot=kind==='forest'?0:kind==='mountain'?1:kind==='plain'?2:-1;
   else if(id==='pass')storySlot=kind==='forest'?3:kind==='mountain'?4:kind==='snow'?5:-1;
   else if(id==='delta')storySlot=kind==='forest'||kind==='swamp'?6:kind==='mountain'?1:-1;
   else if(id==='caldera')storySlot=kind==='mountain'?7:kind==='cave'?8:kind==='forest'?6:-1;
   if(storySlot>=0){size*=kind==='plain'?1.1:1.13;}
  }
  plants.push({slot,old,x:px,y:py,size,flip:rand(i,61)>.5,kind,cx:x,cy:y,storySlot});
  if(kind==='forest'&&(relief||wilderness)&&scale<=2&&rand(i,93)>.72){
   const s=55+rand(i,94)*22;plants.push({slot:(slot+1)%3,old:3,x:x+rand(i,95)*43-7,y:y+rand(i,96)*38+16,size:s,flip:rand(i,97)>.5,kind,cx:x,cy:y,storySlot});
  }
 }
 plants.sort((a,b)=>isometricMap()?(a.x+a.y+a.size)-(b.x+b.y+b.size):a.y+a.size-b.y-b.size);
 for(const p of plants)if(!sprite(p.slot,p.old,p.x,p.y,p.size,p.flip,p.storySlot))fallback(p.kind,p.cx,p.cy);
 // Atmospheric color grade unifies ground, roads and sprites.
 ctx.fillStyle=theme?.grade||'#1b281b13';ctx.fillRect(0,0,w,h);
 if(theme){
  // Restrained geographic names help the player navigate rather than repeat
  // decorative UI labels; they sit below the fog and interactive pins.
  for(const [name,x,y,angle] of theme.labels||[]){
   ctx.save();ctx.translate((x+.5)*100,(y+.5)*100);ctx.rotate(angle);
   ctx.font='italic 600 42px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.lineJoin='round';ctx.lineWidth=5;ctx.strokeStyle='#17211eb0';ctx.strokeText(name,0,0);
   ctx.fillStyle='#e2d9bdc9';ctx.fillText(name,0,0);ctx.restore();
  }
 }
}

// assets/riders.js
// Directional map miniatures, independent of combat and hero portraits.
const riderDirections=['e','se','s','sw','w','nw','n','ne'];
const riderPoses={e:['east',false,0],se:['south',false,0],s:['south',false,12],sw:['south',true,0],w:['east',true,0],nw:['north',true,0],n:['north',false,-12],ne:['north',false,0]};
const riderPath=pose=>'assets/riders-'+pose+'.webp?v=3.6.1';
function riderDirection(dx,dy,previous='se'){
 if(!dx&&!dy)return previous;
 return riderDirections[(Math.round(Math.atan2(dy,dx)/(Math.PI/4))+8)%8];
}
function riderRace(k=playerKingdom()){
 const cap=getNode(k?.capitalId||state?.playerCapitalId||'town');
 return nation(cap);
}
function riderSpec(race,direction='se'){
 const [pose,flip,tilt]=riderPoses[direction]||riderPoses.se;
 return {pose,flip,tilt,slot:clamp(Number(race)||0,0,8),url:riderPath(pose)};
}
function mapRiderDirection(direction){
 if(!isometricMap())return direction;
 const directions={e:[1,0],se:[1,1],s:[0,1],sw:[-1,1],w:[-1,0],nw:[-1,-1],n:[0,-1],ne:[1,-1]};
 const [dx,dy]=directions[direction]||directions.se;
 return riderDirection(dx-dy,(dx+dy)*.5,direction);
}
function riderSprite(container,slot,direction='se',fallbackId='raider'){
 const spec=riderSpec(slot,mapRiderDirection(direction));
 let wrap=container.querySelector?.('.rider-art'),img=wrap?.querySelector?.('img.rider-sheet');
 // Some embedded game surfaces provide no querySelector -- create the same markup.
 if(!wrap?.classList?.contains('rider-art')||!img?.classList?.contains('rider-sheet')){
  container.innerHTML='';
  const fallback=document.createElement('span');fallback.className='rider-fallback';fallback.innerHTML=figure(fallbackId);
  wrap=document.createElement('span');wrap.className='rider-art';
  img=document.createElement('img');img.className='start-illustration rider-sheet';img.alt='';
  img.addEventListener('load',()=>{if(img.naturalWidth)img.classList.add('loaded')});
  img.addEventListener('error',()=>img.classList.remove('loaded'));
  const walkingFrame=document.createElement('span');walkingFrame.className='rider-motion';walkingFrame.setAttribute('aria-hidden','true');
  wrap.append(img,walkingFrame);container.append(fallback,wrap);
 }
 container.classList.add('rider-token');
 container.dataset.direction=direction;
 const motion=motionRiderSpec(spec.slot,mapRiderDirection(direction));
 container.dataset.motionSide=String(!!motion);
 if(motion){wrap.style.setProperty('--rider-motion-row',motion.row+'%');wrap.style.setProperty('--rider-motion-mirror',String(motion.mirror))}
 if(container.id==='heroToken')requestMotionAtlas('rider');
 wrap.style.setProperty('--rider-flip',spec.flip?-1:1);
 wrap.style.setProperty('--rider-tilt',spec.tilt+'deg');
 img.style.setProperty('--rider-x',-(spec.slot%3)*100+'%');
 img.style.setProperty('--rider-y',-Math.floor(spec.slot/3)*100+'%');
 if(img.getAttribute?.('src')!==spec.url){img.classList.remove('loaded');img.src=spec.url;}
 if(img.complete&&img.naturalWidth)img.classList.add('loaded');
}
function neutralSlot(n){
 return ['forest','wood','swamp','village'].includes(n.type)?7:['crystal','artifact','ruins','mountain','cave'].includes(n.type)?8:6;
}
function guardSprite(node,n,d){
 if(editorMode||!d.guard||d.owner)return;
 const marker=document.createElement('span');marker.className='neutral-guard';marker.setAttribute('aria-hidden','true');
 const army=document.createElement('span');army.className='neutral-figure';
 riderSprite(army,neutralSlot(n),'se');
 const count=document.createElement('span');count.className='neutral-count';count.textContent=d.guard;
 marker.append(army,count);node.append(marker);
}
if(!window.georgrandLite&&typeof Image!=='undefined')for(const pose of ['east','south','north']){const image=new Image();image.src=riderPath(pose);}

// assets/heraldry.js
// One heraldic identity per people. Ownership is independent of town architecture.
const HERALDRY=[
 {symbol:'♜',field:'#81581e',accent:'#f2ce75',name:'Золотая корона'},
 {symbol:'☾',field:'#4a3075',accent:'#e1baff',name:'Лунное знамя'},
 {symbol:'❧',field:'#285d37',accent:'#b5e693',name:'Лесной лист'},
 {symbol:'ᛟ',field:'#394c69',accent:'#c9d8e8',name:'Каменная руна'},
 {symbol:'✦',field:'#932e24',accent:'#ffb56c',name:'Огненная звезда'},
 {symbol:'≈',field:'#196b75',accent:'#a6e9e9',name:'Морские волны'}
];
const NEUTRAL_HERALDRY={symbol:'◇',field:'#565752',accent:'#ccc4a8',name:'Независимые земли'};
function heraldryKingdom(owner){
 if(owner&&typeof owner==='object')return owner;
 return kingdomById(owner)||(owner==='player'?playerKingdom():owner==='enemy'?state?.kingdoms?.find(k=>k.ai):null);
}
function kingdomFlagSpec(owner){
 const k=heraldryKingdom(owner);
 if(!k)return NEUTRAL_HERALDRY;
 return HERALDRY[riderRace(k)]||NEUTRAL_HERALDRY;
}
function makeHeraldicFlag(spec,name){
 const flag=document.createElement('span');flag.className='kingdom-flag';
 flag.dataset.emblem=spec.symbol;flag.style.setProperty('--flag-field',spec.field);flag.style.setProperty('--flag-accent',spec.accent);
 flag.title=(name||spec.name)+' · '+spec.name;
 const cloth=document.createElement('span');cloth.className='flag-cloth';cloth.textContent=spec.symbol;
 flag.append(cloth);flag.setAttribute('aria-hidden','true');return flag;
}
function makeKingdomFlag(owner){return makeHeraldicFlag(kingdomFlagSpec(owner),heraldryKingdom(owner)?.name)}
function placeKingdomFlag(container,owner){
 for(const child of [...(container.children||[])])if(child.classList?.contains('kingdom-flag'))child.remove();
 container.append(makeKingdomFlag(owner));
}

// The same standards are shown when selecting a people, before the world is created.
raceButtons.forEach((b,i)=>b.append(makeHeraldicFlag(HERALDRY[i],PEOPLES[i].name)));

// assets/story-maps.js
// Authored campaign geography. Coordinates, landmarks and road networks are
// independent of the reusable free-play scenarios.
const storyMaps={
 valley:{
  name:'Долина Медной реки',cols:32,rows:22,type:'continent',
  description:'Небольшое пограничье: извилистая река, осенние дубравы, поля и один укреплённый мост.',
  palette:{plain:'#a99b62',forest:'#59613a',mountain:'#81715b',water:'#325d60',swamp:'#777f53',road:'#d2b37e',snow:'#c9c4a4',cave:'#585047'},
  grade:'#ac7b3b14',water:'#b2d8ca',labels:[['Медная река',20,13,-.65],['Янтарная дубрава',9,7,-.12],['Тракт караванов',13,17,0],['Северные уступы',23,2,0]],
  towns:[['town','Оплот караванов',6,17],['enemycamp','Крепость на переправе',26,5],['valley_haven','Прибрежная слобода',15,12,true]],
  nodes:[
   ['valley_gold','gold','Рудник Медного берега',9,15,2],['valley_wood','wood','Янтарная лесопилка',5,13,2],['valley_chest','chest','Брошенный обоз',10,18,0],
   ['valley_tower','tower','Дозор Медной реки',15,9,3],['valley_village','village','Мельничный хутор',10,10,3],['valley_crystal','crystal','Жила у старого моста',24,10,4],
   ['valley_ruins','ruins','Сгоревшая таможня',22,7,5],['valley_camp','camp','Лагерь наёмников',27,15,6],['valley_othergold','gold','Рудник Семи ключей',27,8,4],
   ['valley_otherwood','wood','Северный лесной двор',29,4,3],['valley_quest','quest','Станция землемеров',13,19,0],['valley_artifact','artifact','Камень хранителя',3,8,4]
  ],
  roads:[[[6,17],[6,15],[9,15]],[[6,17],[10,18],[13,19]],[[6,15],[5,13]],[[6,15],[9,12],[10,10],[13,9],[15,9],[19,9],[22,7],[26,5],[29,4]],[[10,10],[8,8],[3,8]],[[13,9],[15,12],[13,19]],[[22,7],[24,10],[27,8],[26,5]],[[24,10],[27,15]]],
  targets:{gold:'valley_gold',wood:'valley_wood'}
 },
 pass:{
  name:'Перевал Белого Ветра',cols:30,rows:26,type:'continent',
  description:'Высокогорное ущелье с узким заснеженным серпантином, ледниковым озером и крепостями на отдельных плато.',
  palette:{plain:'#857e72',forest:'#4c6460',mountain:'#687b88',water:'#335766',swamp:'#597779',road:'#b6ad98',snow:'#dce4e1',cave:'#68707d'},
  grade:'#648cbb21',water:'#c5e8f1',labels:[['Хребет Белого Ветра',10,5,-.4],['Ледяное зеркало',21,15,0],['Змеиный подъём',12,13,-.55],['Долина дозорных',5,24,0]],
  towns:[['town','Нижние Ворота',5,22],['enemycamp','Северная застава',25,5],['pass_east','Форт над ледником',24,21]],
  nodes:[
   ['pass_tower','tower','Башня ледяного дозора',8,18,4],['pass_ruins','ruins','Руины древнего союза',16,8,7],
   ['pass_gold','gold','Старая серебряная штольня',4,19,3],['pass_wood','wood','Лесной приют',3,23,3],['pass_chest','chest','Сани пропавшей партии',10,15,0],
   ['pass_crystal','crystal','Ледяные самоцветы',19,6,6],['pass_camp','camp','Пограничный лагерь',22,8,6],['pass_artifact','artifact','Обелиск Севера',12,4,5],
   ['pass_village','village','Посёлок у ледника',21,23,3],['pass_gold_e','gold','Штольня ледника',26,19,5],['pass_wood_e','wood','Лес на склоне',26,7,3],
   ['pass_quest','quest','Приют следопытов',13,11,0],['pass_port','port','Ледниковая пристань',17,17,0]
  ],
  roads:[[[5,22],[6,20],[8,18],[8,16],[10,15],[13,11],[16,8],[19,6],[22,8],[25,5],[26,7]],[[5,22],[3,23]],[[6,20],[4,19]],[[16,8],[14,6],[12,4]],[[13,11],[15,14],[17,17],[17,21],[21,23],[24,21],[26,19]],[[22,8],[27,11],[27,16],[26,19]]],
  targets:{tower:'pass_tower',ruins:'pass_ruins'}
 },
 delta:{
  name:'Острова Утонувшего города',cols:36,rows:24,type:'archipelago',
  description:'Затопленная дельта: острова, тростниковые лагуны, каменные дамбы и древний город посреди воды.',
  palette:{plain:'#8b9870',forest:'#3c6950',mountain:'#707d6f',water:'#214b59',swamp:'#536e53',road:'#aa9b78',snow:'#b1c5ba',cave:'#485d58'},
  grade:'#3b837b1d',water:'#a7cbb9',labels:[['Тростниковый залив',8,7,-.2],['Затопленные площади',17,10,0],['Серебряные протоки',27,12,0],['Остров святого огня',23,3,0]],
  towns:[['town','Южная гавань',5,17],['enemycamp','Мыс Седых волн',30,5],['delta_east','Тростниковый бастион',30,19],['delta_city','Утонувший город',17,12,true]],
  nodes:[
   ['delta_artifact','artifact','Алтарь расколотой короны',23,5,7],['delta_gold','gold','Монетный двор на отмели',8,18,4],['delta_wood','wood','Тростниковая верфь',4,13,3],
   ['delta_chest','chest','Груз затонувшей баржи',11,14,0],['delta_port','port','Причал Зелёной воды',7,14,0],['delta_ruins','ruins','Затопленный акведук',15,8,6],
   ['delta_tower','tower','Маяк Семи проток',20,15,4],['delta_crystal','crystal','Жемчужный грот',26,17,6],['delta_camp','camp','Стан речных разбойников',31,15,7],
   ['delta_gold_n','gold','Северный монетный двор',32,7,5],['delta_wood_e','wood','Восточная верфь',33,20,3],['delta_village','village','Рыбацкий остров',11,5,3],['delta_quest','quest','Картографы дельты',14,17,0]
  ],
  roads:[[[5,17],[7,14],[11,14],[14,14],[14,12],[17,12],[20,12],[20,15],[23,15],[26,17],[30,19],[33,20]],[[5,17],[8,18]],[[7,14],[4,13]],[[14,14],[14,17]],[[17,12],[17,8],[15,8],[11,8],[11,5]],[[17,8],[20,8],[20,5],[23,5],[26,5],[30,5],[32,7]],[[26,17],[29,17],[31,15],[30,19]],[[30,5],[30,9],[30,12],[30,15],[31,15]]],
  targets:{free:'delta_city',artifact:'delta_artifact'}
 },
 caldera:{
  name:'Котловина Пепельной короны',cols:38,rows:26,type:'continent',
  description:'Кольцо чёрных гор вокруг тёмного озера, расколотые каменные ворота, кристаллические поля и пять держав.',
  palette:{plain:'#786f5f',forest:'#4c574b',mountain:'#5e5861',water:'#272f49',swamp:'#5d5765',road:'#b8a47f',snow:'#b9b1b2',cave:'#4d495b'},
  grade:'#7d536822',water:'#b8a2d0',labels:[['Внутреннее море',19,13,0],['Кольцо обсидиана',19,3,0],['Пепельные гряды',9,12,-.7],['Кристальные поля',28,14,.2],['Южный коронный тракт',18,23,0]],
  towns:[['town','Последняя цитадель',6,21],['enemycamp','Башни Обсидиана',5,5],['caldera_n','Корона Севера',18,4],['caldera_e','Кристальный бастион',31,6],['caldera_s','Пепельная твердыня',30,22]],
  nodes:[
   ['caldera_gold','gold','Южная золотая жила',9,22,4],['caldera_wood','wood','Мёртвая роща',4,18,3],['caldera_chest','chest','Казна старого гарнизона',9,18,0],
   ['caldera_tower','tower','Ворота Пепельного кольца',12,18,5],['caldera_ruins','ruins','Обломки Великой Короны',18,20,8],
   ['caldera_crystal','crystal','Кристаллы Внутреннего моря',25,17,7],['caldera_artifact','artifact','Пьедестал последней печати',26,9,9],
   ['caldera_camp','camp','Стражи разлома',12,8,8],['caldera_free','town','Вольная крепь Искр',26,21,8,true],
   ['caldera_gold_n','gold','Северная шахта',17,7,5],['caldera_gold_e','gold','Жила Кристальных башен',33,9,6],['caldera_wood_n','wood','Роща у северных ворот',7,3,4],
   ['caldera_crystal_n','crystal','Сердце обсидиана',11,3,7],['caldera_tower_e','tower','Башня Разлома',29,12,5],['caldera_cave','cave','Вход в древний свод',22,6,0],['caldera_quest','quest','Последний архив',15,23,0]
  ],
  roads:[[[6,21],[9,22],[15,23],[18,23],[18,20],[22,22],[26,21],[30,22]],[[6,21],[4,18],[4,13],[5,8],[5,5],[7,3],[11,3],[18,4],[22,6],[26,5],[31,6],[33,9],[34,15],[30,22]],[[9,22],[9,18],[12,18],[18,20]],[[5,8],[9,8],[12,8],[14,7],[17,7],[18,4]],[[22,6],[26,9],[29,12],[29,15],[25,17],[26,21]],[[29,12],[33,9]],[[12,18],[10,15],[10,12],[12,8]]],
  targets:{}
 }
};
function storyNoise(x,y){return Math.sin(x*.61+y*.28)+.7*Math.cos(x*.27-y*.71)+.3*Math.sin(x*1.67+y*1.33)}
function ellipseAt(x,y,cx,cy,rx,ry){return ((x-cx)/rx)**2+((y-cy)/ry)**2}
function routeDistance(x,y,points){
 let d=Infinity;
 for(let i=1;i<points.length;i++){
  const [ax,ay]=points[i-1],[bx,by]=points[i],dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));
  d=Math.min(d,Math.hypot(x-ax-t*dx,y-ay-t*dy));
 }return d;
}
function storyTerrainAt(id,x,y){
 const noise=storyNoise(x,y),c=storyMaps[id];
 if(id==='valley'){
  const river=routeDistance(x,y,[[19,-2],[16,5],[19,12],[23,18],[23,24]]);
  if(river<.85+.22*Math.sin(y*.6))return 'water';
  if(y<3&&x>12||ellipseAt(x,y,1,7,4.2,9)<1||ellipseAt(x,y,31,20,3.8,5)<1)return 'mountain';
  if(ellipseAt(x,y,9,6,6,4.5)<1+noise*.18||ellipseAt(x,y,27,17,4.5,4)<1+noise*.2||x<6&&y>9&&y<15&&noise>-.3)return 'forest';
  return river<2&&noise<-.4?'swamp':'plain';
 }
 if(id==='pass'){
  const route=routeDistance(x,y,[[5,23],[8,18],[9,15],[13,11],[16,8],[25,5]]),branch=routeDistance(x,y,[[13,11],[17,18],[21,23],[25,21]]);
  if(ellipseAt(x,y,21,15,4.2,5.4)<1+noise*.08)return 'water';
  if(Math.min(route,branch)>3.1+noise*.45&&ellipseAt(x,y,25,5,5.5,4.5)>1&&ellipseAt(x,y,26,21,5,4)>1)return 'mountain';
  if(y>18&&noise>.6||y<8&&x>21&&noise>1)return 'forest';
  return noise<-.9?'plain':'snow';
 }
 if(id==='delta'){
  const islands=[[5,17,6,6.3],[11,5,4.6,3.8],[17,12,5.1,5.2],[23,5,4.2,3.9],[30,5,5.5,4.4],[30,19,6.2,5.5],[26,17,3.7,3.4],[14,17,3,3]];
  const land=Math.min(...islands.map(p=>ellipseAt(x,y,...p)));
  if(land>1+noise*.12)return 'water';
  if(land>.64||noise<-.4)return 'swamp';
  return noise>1.3?'mountain':noise>.65?'forest':'plain';
 }
 const radius=Math.sqrt(ellipseAt(x,y,19,13,9,6));
 if(radius<.79+noise*.045)return 'water';
 if(radius<1.17)return 'cave';
 const outer=Math.sqrt(ellipseAt(x,y,19,13,17,11.8));
 if(outer>1.04||routeDistance(x,y,[[10,5],[12,8],[11,13],[9,17]])<1.4||routeDistance(x,y,[[29,7],[27,11],[30,15]])<1.35)return 'mountain';
 if(noise>.83&&outer<.95)return 'cave';
 return noise<-.85?'forest':'plain';
}
function storyMapTerrain(id){
 const c=storyMaps[id],terrain=Array.from({length:c.cols*c.rows},(_,i)=>storyTerrainAt(id,i%c.cols,Math.floor(i/c.cols)));
 const mark=(x,y)=>{if(x>=0&&y>=0&&x<c.cols&&y<c.rows)terrain[y*c.cols+x]='road'};
 // A cardinal rasterization produces connected, winding roads; crossings are
 // deliberately placed through geographic bottlenecks in the authored routes.
 for(const route of c.roads)for(let i=1;i<route.length;i++){
  let [x,y]=route[i-1];const [tx,ty]=route[i],ax=Math.abs(tx-x),ay=Math.abs(ty-y);let sx=0,sy=0;mark(x,y);
  while(x!==tx||y!==ty){
   if(x!==tx&&(y===ty||(sx+.5)/ax<=(sy+.5)/ay)){x+=Math.sign(tx-x);sx++}
   else{y+=Math.sign(ty-y);sy++}
   mark(x,y);
  }
 }
 for(const t of c.towns)mark(t[2],t[3]);
 for(const n of c.nodes)mark(n[3],n[4]);
 return terrain;
}
function loadStoryMap(id){
 const c=storyMaps[id];if(!c)return false;
 setMapDimensions(c.cols,c.rows);mapTerrain=storyMapTerrain(id);
 NODES=[];
 const add=(id,type,name,x,y,extra={})=>{
  const obj=OBJECTS[type]||{icon:'✦',guard:0,desc:''};
  NODES.push({id,type,name,...center(cellAt(x,y)),icon:obj.icon,guard:obj.guard||0,rate:obj.rate||0,desc:obj.desc,links:[],...extra});
 };
 for(const [key,name,x,y,free] of c.towns)add(key,'town',name,x,y,{guard:free?7:0,free:!!free,desc:free?'Независимый город. Победи его стражу, чтобы освободить поселение.':key==='town'?'Твоя стартовая столица.':'Укреплённая столица соперника.'});
 for(const [key,type,name,x,y,guard,free] of c.nodes)add(key,type,name,x,y,{guard,free:!!free});
 connectGeneratedNodes(NODES);settleMap();
 worldSettings={size:'large',type:c.type,kingdoms:c.towns.filter(t=>!t[4]).length,players:1,storyMap:id};currentMapName=c.name;$('mapNameInput').value=c.name;
 return true;
}
function currentStoryMap(){
 const c=storyMaps[worldSettings.storyMap];return c&&c.name===currentMapName?c:null;
}
function drawStoryPreview(canvas,id){
 const c=storyMaps[id],ctx=canvas.getContext('2d'),terrain=storyMapTerrain(id),w=canvas.width,h=canvas.height,dx=w/c.cols,dy=h/c.rows;if(!ctx)return;
 ctx.clearRect(0,0,w,h);
 for(let i=0;i<terrain.length;i++){
  const t=terrain[i],x=i%c.cols*dx,y=Math.floor(i/c.cols)*dy;ctx.fillStyle=c.palette[t];ctx.fillRect(x,y,dx+1,dy+1);
  if(t==='mountain'){ctx.fillStyle='#242b3148';ctx.beginPath();ctx.moveTo(x,y+dy);ctx.lineTo(x+dx*.61,y+dy*.1);ctx.lineTo(x+dx,y+dy);ctx.closePath();ctx.fill()}
  if(t==='forest'){ctx.fillStyle='#1f3a2955';ctx.beginPath();ctx.arc(x+dx*.55,y+dy*.55,Math.min(dx,dy)*.26,0,Math.PI*2);ctx.fill()}
 }
 for(const [i,t] of c.towns.entries()){
  const x=(t[2]+.5)*dx,y=(t[3]+.5)*dy,r=Math.max(3,Math.min(dx,dy)*.45);
  ctx.fillStyle=i===0?'#ffe0a2':t[4]?'#d8d1b3':'#c97663';ctx.strokeStyle='#211c16';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();ctx.stroke();
 }
}

// assets/story.js
// Story campaign: objectives are evaluated against the actual game state.
const STORY_SAVE='georgrandStory1';
const storyChapters=[
 {name:'Последний оплот',map:'valley',art:'humans',intro:'После падения Великой Короны уцелевшая столица осталась без снабжения. Верни караванам безопасные дороги и восстанови казну.',outro:'Караваны снова идут по дорогам. В старых путевых книгах обнаружена запись о пропавшей печати Короны.',gold:420,wood:8,crystal:3,troops:12,grace:3,goals:['market','gold','wood']},
 {name:'Следы под снегом',map:'pass',art:'dwarves',intro:'След печати ведёт через перевал Белого Ветра. Займи сторожевую башню и исследуй руины древнего союза, пока соперники не добрались до них.',outro:'Под снегом найдена карта древнего пути. Он ведёт к затопленному городу, где хранится второй ключ.',gold:450,wood:8,crystal:3,troops:17,grace:2,goals:['tower','ruins']},
 {name:'Город в тумане',map:'delta',art:'elves',intro:'В туманном краю нейтральный город ждёт избавления от стражи. Освободи его и забери реликвию с алтаря расколотой короны.',outro:'Хранители города раскрыли тайну реликвии. Последняя часть Короны скрывается в Котловине Пепельной короны.',gold:500,wood:9,crystal:4,troops:22,grace:2,goals:['free','artifact']},
 {name:'Расколотая корона',map:'caldera',art:'noctari',intro:'Державы Пепельного кольца объявили себя наследниками Короны. Объедини их земли под своим знаменем и удержи родную столицу.',outro:'Расколотая Корона собрана. Шесть народов получили шанс начать новую эпоху — твоё королевство стало её основой.',gold:600,wood:12,crystal:6,troops:27,grace:1,goals:['capitals']}
];
const storyGoalNames={market:'Построить рынок в столице',gold:'Захватить ближайшую золотую шахту',wood:'Захватить ближайшую лесопилку',tower:'Захватить ближайшую сторожевую башню',ruins:'Очистить руины древнего союза',free:'Захватить вольный город',artifact:'Забрать реликвию с алтаря',capitals:'Подчинить все вражеские столицы'};
function storySaveData(){
 try{const x=savedGameFor(STORY_SAVE)?.save;return x?.state?.story&&storyChapters[x.state.story.chapter]&&x.map?x:null}catch(e){return null}
}
function storyChapter(){return storyChapters[state?.story?.chapter]}
function storyActive(){return !!storyChapter()&&!!state.story&&!state.seats}
function storyGrace(){return storyActive()&&!state.story.result&&state.day<=storyChapter().grace}
function storyOwned(id){return !!id&&isPlayerOwner(state.nodes[id]?.owner)}
function storyInit(opts){
 const c=storyChapters[opts.chapter],home=getNode(state.playerCapitalId),from=square(home);
 const nearest=filter=>NODES.filter(filter).map(n=>({n,p:findPath(from,square(n),false)})).filter(x=>x.p).sort((a,b)=>(a.p.at(-1)?.total||0)-(b.p.at(-1)?.total||0))[0]?.n;
 const targets={};
 for(const goal of c.goals){
  if(goal==='market'||goal==='capitals')continue;
  const n=getNode(storyMaps[c.map].targets[goal]||'missing')||nearest(n=>goal==='free'?n.type==='town'&&n.free:n.type===goal);
  if(n)targets[goal]=n.id;
 }
 state.story={chapter:opts.chapter,hero:opts.hero,race:opts.race,difficulty:opts.difficulty,targets,cleared:[...(opts.cleared||[])],result:null,entryHero:opts.entryHero?copyData(opts.entryHero):null};
 state.gold=c.gold;state.wood=c.wood;state.crystal=c.crystal;state.troops=c.troops;
 const r=state.roster[0];r.troops=c.troops;delete r.ranks;
 if(opts.entryHero){r.progress=copyData(opts.entryHero.progress);r.originRace=opts.entryHero.originRace??opts.race;r.runes=!!opts.entryHero.runes;r.tempered=!!opts.entryHero.tempered;r.mana=maxMana(r);r.points=state.moves=daily(r.id);}
 state.story.entryHero=heroLegacy(r);
 const d=state.nodes[home.id];d.garrison=4;d.reserve=Array(4).fill(nation(home)*3);
 if(opts.chapter===0)for(const id of Object.values(targets))state.nodes[id].guard=2;
 syncPlayerKingdom();
}
function storyGoals(){
 const c=storyChapter(),s=state.story;
 if(!c)return [];
 return c.goals.map(key=>{
  const id=s.targets[key];
  let done=false,detail='',target=id;
  if(key==='market'){target=state.playerCapitalId;done=!!state.nodes[target]?.city?.level?.market;}
  else if(key==='artifact')done=!!state.nodes[id]?.found;
  else if(key==='capitals'){
   const rivals=state.kingdoms.filter(k=>k.id!==state.playerKingdomId);
   const captured=rivals.filter(k=>storyOwned(k.capitalId)).length;done=rivals.length>0&&captured===rivals.length;
   detail=' · '+captured+'/'+rivals.length;target=rivals.find(k=>!storyOwned(k.capitalId))?.capitalId;
  }else done=storyOwned(id);
  return {key,title:storyGoalNames[key],done,detail,target};
 });
}
function storyCheck(){
 if(!storyActive()||state.story.result)return;
 const s=state.story;
 if(state.lost||!storyOwned(state.playerCapitalId)){s.result='lost';state.lost=true;state.won=false;}
 else if(storyGoals().every(g=>g.done)){
  s.result='won';state.won=true;
  if(!s.cleared.includes(s.chapter))s.cleared.push(s.chapter);
  log('Глава завершена: '+storyChapter().name);showToast('Глава пройдена!');
 }
 if(s.result)storyCheckpoint();
}
function storyCheckpoint(){
 if(!storyActive())return false;
 try{writeGameSave(STORY_SAVE);return true}catch(e){showToast('Не удалось записать кампанию. Проверь свободное место в браузере.');return false}
}
function heroLegacy(r){return {progress:copyData(adventurer(r)),originRace:r.originRace,runes:!!r.runes,tempered:!!r.tempered}}
function storyStart(chapter,config){
 if(!storyChapters[chapter]||online||battle||marching)return;
 closeCity();
 const entryHero=storyActive()&&chapter>state.story.chapter?heroLegacy(state.roster.find(r=>r.id===state.story.hero)||state.roster[0]):config.chapter===chapter?config.entryHero:null;
 const opts={chapter,hero:config.hero,race:config.race,difficulty:config.difficulty,cleared:config.cleared||[],entryHero};
 selectedHero=heroById(opts.hero);renderHeroCards();choosePeople(opts.race);
 $('difficulty').value=String(opts.difficulty);
 newGame({story:opts});storyCheckpoint();
}
function storyAdvance(){
 if(!storyActive()||state.story.result!=='won'||state.story.chapter>=storyChapters.length-1)return;
 const s=state.story;storyStart(s.chapter+1,s);
}
function storyRetry(){
 if(!storyActive()||state.story.result!=='lost')return;
 const s=state.story;storyStart(s.chapter,s);
}
function storyOverview(){
 $('storyOverview').hidden=setupMode!=='story';
 if(setupMode!=='story')return;
 $('storyChapters').replaceChildren();
 for(const [i,c] of storyChapters.entries()){
  const li=document.createElement('li'),canvas=document.createElement('canvas'),copy=document.createElement('div'),title=document.createElement('strong'),name=document.createElement('small');canvas.width=240;canvas.height=148;canvas.setAttribute('aria-label',storyMaps[c.map].name);drawStoryPreview(canvas,c.map);title.textContent=c.name;name.textContent=storyMaps[c.map].name;copy.append(title);copy.append(name);li.append(canvas);li.append(copy);$('storyChapters').append(li);
 }
}
function refreshStoryMenu(){
 const saved=storySaveData();$('resumeStory').hidden=!saved;
 if(saved){const s=saved.state.story,c=storyChapters[s.chapter];$('resumeStory').textContent=s.result==='won'&&s.chapter===storyChapters.length-1?'Итоги кампании':'Продолжить кампанию · '+c.name;}
}
function refreshStory(){
 const active=storyActive(),panel=$('storyPanel');panel.hidden=!active;
 for(const id of ['editorToggle','hotseat','onlineCreate'])$(id).disabled=active;
 if(!active)return;
 const s=state.story,c=storyChapter(),goals=storyGoals(),count=goals.filter(g=>g.done).length;
 $('campaignObjective').hidden=true;
 $('storyNumber').textContent='Глава '+(s.chapter+1)+' / '+storyChapters.length;
 $('storyTitle').textContent=c.name;$('storyProgress').max=goals.length;$('storyProgress').value=count;
 $('storyText').textContent=s.result==='lost'?'Столица потеряна. Начни главу заново.':s.result==='won'?c.outro:c.intro;
 $('storyStatus').textContent=s.result==='lost'?'Поражение':s.result==='won'?(s.chapter===storyChapters.length-1?'Кампания завершена!':'Глава пройдена!'):(storyGrace()?'Передышка до дня '+(c.grace+1)+' · '+count+'/'+goals.length+' целей':count+'/'+goals.length+' целей');
 $('storyList').replaceChildren();
 for(const g of goals){
  const li=document.createElement('li');li.className=g.done?'completed':'current';li.textContent=(g.done?'✓ ':'○ ')+g.title+g.detail;$('storyList').append(li);
 }
 const next=goals.find(g=>!g.done),target=next?.target,n=target&&getNode(target);
 const unknown=!!n&&!state.explored[square(n)];
 $('storyHint').hidden=!!s.result||!unknown;
 if(unknown){const from=here(),to=square(n),dx=col(to)-col(from),dy=row(to)-row(from),ns=dy<0?'север':dy>0?'юг':'',ew=dx<0?'запад':dx>0?'восток':'';$('storyHint').textContent='Разведка: '+n.name+' · '+[ns,ew].filter(Boolean).join('о-')+' · '+Math.max(Math.abs(dx),Math.abs(dy))+' кл. по прямой.';}
 $('storyLocate').hidden=!!s.result||!n||unknown;
 $('storyLocate').textContent=n?.type==='town'&&storyOwned(n.id)?'Открыть столицу':'Показать цель';
 for(const b of [...$('nodes').children])b.classList.toggle('story-target',!s.result&&!!target&&b.dataset.nodeId===target);
 $('storyContinue').hidden=s.result!=='won'||s.chapter===storyChapters.length-1;
 $('storyUpgrade').hidden=!!s.result||!!currentStoryMap();$('storyRetry').hidden=s.result!=='lost';$('storyFinish').hidden=!(s.result==='won'&&s.chapter===storyChapters.length-1);
}
$('storyLocate').onclick=()=>{
 if(!storyActive()||state.story.result)return;
 const g=storyGoals().find(g=>!g.done),n=g?.target&&getNode(g.target);if(!n)return;
 if(g.key==='market'){tutorialCity('market');return}
 if(!state.explored[square(n)]){showToast('Цель ещё скрыта туманом. Исследуй дороги: '+n.name+'.');return}
 tutorialRoute(n.id);
};
$('storyUpgrade').onclick=()=>{if(storyActive()&&!state.story.result&&confirm('Начать текущую главу на новой карте? Прогресс этой главы сбросится, пройденные главы останутся.')){const s=state.story;storyStart(s.chapter,s)}};
$('storyContinue').onclick=storyAdvance;$('storyRetry').onclick=storyRetry;
$('storyFinish').onclick=()=>{$('returnMenu').onclick()};
$('resumeStory').onclick=()=>{const saved=storySaveData();if(saved)loadGame(saved)};

// assets/onboarding.js
// The main menu keeps modes separate from the actual saved campaign.
let setupMode='solo',setupStage=0;
const setupNames={story:'Кампания · Расколотая корона',tutorial:'Первый поход · обучение',solo:'Одиночная игра',hotseat:'Игра вдвоём',online:'Новая онлайн-комната',editor:'Редактор карт'};
function mainMenu(){
 document.body.classList.add('gg-menu');document.body.classList.remove('gg-setup');
 $('startMenu').hidden=false;$('startSetup').hidden=true;
 refreshStoryMenu();
 let saved=false;try{saved=!!(localStorage.getItem('georgrand10')||localStorage.getItem('georgrand10.backup'))}catch(e){}
 $('resume').disabled=!saved;$('saveAvailability').textContent=saved?'Есть сохранённая партия.':'Сохранений пока нет.';
}
function setupDefaults(mode){
 setupMode=mode;setupStage=0;
 $('scenarioChoice').disabled=mode==='tutorial'||mode==='story';
 $('difficulty').disabled=mode==='tutorial';
 $('scenarioChoice').value=mode==='editor'?'auto':'forest';
 $('difficulty').value=mode==='tutorial'?'0.75':'1';
}
function showSetupPanel(){
 document.body.classList.add('gg-menu','gg-setup');$('setupError').hidden=true;$('setupRetry').hidden=true;
 $('startMenu').hidden=true;$('startSetup').hidden=false;
}
function openSetup(mode){
 setupDefaults(mode);showSetupPanel();showSetupStage();
 try{previewPeople();renderHeroCards()}catch(e){console.warn('Georgrand: optional setup art',e)}
}
function showSetupStage(){
 $('setupModeTitle').textContent=setupNames[setupMode];
 $('setupStep').textContent=(setupStage+1)+' из 3 · '+['Народ','Герой','Карта'][setupStage];
 $('setupProgress').style.width=((setupStage+1)/3*100)+'%';
 $('setupPeople').hidden=setupStage!==0;$('setupHero').hidden=setupStage!==1;$('setupMap').hidden=setupStage!==2;
 $('setupDifficulty').hidden=setupStage!==2;$('setupNext').hidden=setupStage===2;$('startGame').hidden=setupStage!==2;
 $('setupNext').textContent=setupStage===0?'Выбрать героя →':'Выбрать карту →';
 $('startGame').textContent=setupMode==='story'?'Начать кампанию':setupMode==='tutorial'?'Начать обучение':setupMode==='editor'?'Открыть редактор':setupMode==='online'?'Создать комнату':'Начать поход';
 if(setupStage===2){
  try{renderScenarioPreview();storyOverview()}catch(e){console.warn('Georgrand: optional map preview',e);$('scenarioPreviewTitle').textContent='Карта готова к запуску';}
 }
 try{window.scrollTo(0,0)}catch(e){}
}
function renderScenarioPreview(){
 previewScenario();
 const id=$('scenarioChoice').value,cfg=scenarios[id],canvas=$('scenarioPreview'),ctx=canvas.getContext('2d');
 $('scenarioSelector').hidden=setupMode==='story';
 if(setupMode==='story'){const map=storyChapters[0].map,c=storyMaps[map];drawStoryPreview(canvas,map);$('scenarioPreviewTitle').textContent=c.name;$('scenarioPreviewDetails').textContent=c.cols+' × '+c.rows+' клеток · '+c.towns.filter(t=>!t[4]).length+' королевства';$('scenarioGoal').textContent=c.description;$('setupSummary').textContent='Народ: '+PEOPLES[racePick()].name+' · Герой: '+selectedHero.name+' · Армия: '+storyChapters[0].troops+' бойцов';return;}
 let cols=cfg?.cols,rows=cfg?.rows,terrain,capitals=cfg?.capitals,name=cfg?.name||'Белый Кряж',count=cfg?.kingdoms||3;
 if(cfg)terrain=Array.from({length:cols*rows},(_,i)=>scenarioTerrain(id,i%cols,Math.floor(i/cols),cols,rows,capitals));
 else if(id==='auto')try{
  const c=JSON.parse(localStorage.getItem('georgrandCustomMap')||'null');
  if(c&&c.grid?.columns>0&&c.grid?.rows>0&&Array.isArray(c.terrain)&&c.terrain.length===c.grid.columns*c.grid.rows){
   cols=c.grid.columns;rows=c.grid.rows;terrain=c.terrain;name=c.name||'Моя карта';
   capitals=(c.nodes||[]).filter(n=>n.type==='town'&&!n.free).map(n=>[Math.floor(n.x*cols/100),Math.floor(n.y*rows/100)]);count=capitals.length;
  }
 }catch(e){}
 if(!terrain){cols=28;rows=18;capitals=BASE_NODES.filter(n=>n.id==='town'||n.id==='enemycamp').map(n=>[Math.floor(n.x*cols/100),Math.floor(n.y*rows/100)]);count=capitals.length;terrain=Array.from({length:cols*rows},(_,i)=>ridgeTerrain(i%cols,Math.floor(i/cols)));}
 if(ctx){const w=canvas.width||420,h=canvas.height||250,dx=w/cols,dy=h/rows;
 for(let i=0;i<terrain.length;i++){ctx.fillStyle=mapColors[terrain[i]]||mapColors.plain;ctx.fillRect(i%cols*dx,Math.floor(i/cols)*dy,dx+1,dy+1)}
 for(const [i,p] of (capitals||[]).entries()){ctx.fillStyle=i===0?'#f4d18c':'#d7c8b3';ctx.beginPath();ctx.arc((p[0]+.5)*dx,(p[1]+.5)*dy,5,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#282921';ctx.lineWidth=1.5;ctx.stroke()}
 }
 $('scenarioPreviewTitle').textContent=name;
 $('scenarioPreviewDetails').textContent=cols+' × '+rows+' клеток · '+count+' королевств';
 $('scenarioGoal').textContent=setupMode==='story'?'Глава 1: восстанови экономику и захвати ресурсы.':setupMode==='tutorial'?'Восемь учебных заданий, затем обычный поход.':setupMode==='editor'?'Измени местность и объекты, затем сохрани карту.':'Цель: захватить столицы остальных королевств.';
 $('setupSummary').textContent='Народ: '+PEOPLES[racePick()].name+' · Герой: '+selectedHero.name+' · Армия: '+(setupMode==='story'?storyChapters[0].troops:8)+' бойцов';
}
function startSelectedMode(){
 const mode=setupMode;
 if(mode==='story'){if(storySaveData()&&!confirm('Начать новую кампанию? Предыдущее сохранение кампании будет заменено.'))return;storyStart(0,{hero:selectedHero.id,race:racePick(),difficulty:Number($('difficulty').value)||1,cleared:[]});return;}
 newGame({tutorial:mode==='tutorial'});
 if(!state)return;
 if(mode==='editor')toggleEditor();
 if(mode==='hotseat'&&setupSeats())render();
 if(mode==='online')createRoom();
}
$('modeStory').onclick=()=>openSetup('story');$('modeTutorial').onclick=()=>openSetup('tutorial');$('modeSolo').onclick=()=>openSetup('solo');
$('modeHotseat').onclick=()=>openSetup('hotseat');$('modeOnline').onclick=()=>openSetup('online');$('modeEditor').onclick=()=>openSetup('editor');
$('setupNext').onclick=()=>{setupStage=Math.min(2,setupStage+1);showSetupStage()};
$('setupBack').onclick=()=>{if(setupStage===0)mainMenu();else{setupStage--;showSetupStage()}};
$('scenarioChoice').onchange=()=>{try{renderScenarioPreview()}catch(e){console.warn('Georgrand: optional map preview',e)}};
let launchPending=false;
function launchMode(quick=false){
 if(launchPending)return;
 launchPending=true;
 const previousState=state;
 $('setupError').hidden=true;$('launchOverlay').hidden=false;
 try{
  // Do not wait for animation frames or previews; WebKit may throttle them.
  if(quick===true){setupDefaults('tutorial');setupStage=2;}
  startSelectedMode();
 }catch(e){
  console.error('Georgrand launch failed',e);
  state=previousState;plan=null;
  $('heroSelect').classList.add('active');$('gameScreen').classList.remove('active');$('resources').hidden=true;$('gameTools').hidden=true;
  showSetupPanel();setupStage=2;showSetupStage();
  $('setupError').textContent='Не удалось открыть карту (5.4.0): '+String(e&&e.message||e).slice(0,180)+'.';
  $('setupError').hidden=false;$('setupRetry').hidden=false;
 }finally{launchPending=false;$('launchOverlay').hidden=true;}
}
$('startGame').onclick=()=>launchMode();
$('quickStart').onclick=()=>launchMode(true);
$('returnMenu').onclick=()=>{
 if(online||battle||marching)return showToast('Сначала заверши текущее действие.');
 if(!confirm(storyActive()?'Сохранить кампанию и вернуться в главное меню?':'Вернуться в главное меню? Несохранённые изменения будут потеряны.'))return;
 if(storyActive()&&!storyCheckpoint())return;
 if(editorMode)toggleEditor();
 closeCity();state=null;plan=null;
 $('gameScreen').classList.remove('active');$('heroSelect').classList.add('active');
 $('resources').hidden=true;$('gameTools').hidden=true;mainMenu();
};

// Tutorial state is stored inside the campaign save. No synthetic advancement.
const tutorialLessons=[
 {key:'city',title:'Открой свою столицу',text:'Здесь строят здания, получают доход и нанимают войска. Нажми «Мой город».',action:'Открыть столицу'},
 {key:'hire',title:'Найми 3 бойцов',text:'В столице открой казармы (здание начального найма). Нажми «Нанять» три раза или найми сразу несколько.',action:'К казармам'},
 {key:'build',title:'Построй новое здание',text:'Выбери рынок или другую доступную постройку. Посмотри цену и нажми «Построить».',action:'К рынку'},
 {key:'transfer',title:'Познакомься с гарнизоном',text:'В городе нажми «Гарнизон», выбери отряд, укажи 1 бойца и передай его герою или в город.',action:'Открыть гарнизон'},
 {key:'travel',title:'Дойди до старого сундука',text:'Нажми на сундук, чтобы увидеть маршрут. Нажми «Идти» — герой потратит очки движения.',action:'Показать маршрут'},
 {key:'chest',title:'Открой сундук',text:'Оказавшись у сундука, нажми «Открыть сундук» в панели действий — получишь ресурсы.',action:'Осмотреть сундук'},
 {key:'mine',title:'Захвати золотую шахту',text:'Построй маршрут к шахте, доберись до неё и выбери «Очистить и захватить». Победи стражу.',action:'Показать шахту'},
 {key:'day',title:'Заверши день',text:'Каждый новый день приносит доход с городов и шахт, восстанавливает движение. Нажми «Завершить день».',action:'Завершить день'}
];
function tutorialActive(){return !!state?.tutorial&&!state.tutorial.skipped&&!state.tutorial.complete&&!state.seats}
function initTutorial(){
 const n=getNode(state.playerCapitalId),from=square(n);
 const nearest=type=>NODES.filter(q=>q.type===type).map(q=>({q,p:findPath(from,square(q),false)})).filter(q=>q.p).sort((a,b)=>(a.p.at(-1)?.total||0)-(b.p.at(-1)?.total||0))[0]?.q;
 const chest=nearest('chest'),mine=nearest('gold');
 if(!chest||!mine)return;
 state.tutorial={done:{},recruited:0,chest:chest.id,mine:mine.id};
 state.gold=420;state.wood=7;state.crystal=3;
 state.nodes[mine.id].guard=2;
 const d=state.nodes[n.id];d.garrison=2;d.reserve=[nation(n)*3,nation(n)*3];
 syncPlayerKingdom();
}
function tutorialRecord(key,qty=1){
 if(!tutorialActive())return;
 const t=state.tutorial;
 if(key==='hire'){t.recruited=(t.recruited||0)+qty;if(t.recruited>=3)t.done.hire=true;}
 else t.done[key]=true;
}
function currentLesson(){
 if(!tutorialActive())return null;
 return tutorialLessons.find(l=>!state.tutorial.done[l.key])||null;
}
function tutorialCheck(){
 if(!tutorialActive())return;
 const t=state.tutorial;if(state.playerPos===t.chest)t.done.travel=true;
 if(state.nodes[t.chest]?.found){t.done.chest=true;t.done.travel=true;}
 if(isPlayerOwner(state.nodes[t.mine]?.owner)&&!t.done.mine){t.done.mine=true;t.capturedDay=state.day;}
 if(t.done.mine&&state.day>(t.capturedDay??state.day))t.done.day=true;
 if(tutorialLessons.every(l=>t.done[l.key])){t.complete=true;log('Обучение завершено! Королевства теперь развиваются и могут атаковать.');showToast('Первый поход завершён. Ты готов к свободной игре!');}
}
function tutorialRoute(id){
 const n=getNode(id);if(!n)return;
 if(managedTown())closeCity();
 if(state.playerPos!==n.id){
  if(!state.explored[square(n)]){showToast('Цель ещё не разведана. Исследуй карту и приблизься к ней.');return}
  inspectCell(square(n),false);
 }else{actionNode=n.id;showNodeAction(n.id);}
}
function tutorialCity(site){
 const n=ownedTown(state.playerCapitalId);if(!n)return showToast('Столица недоступна.');
 if(!managedTown()||managedTown().id!==n.id)openCity(n.id);
 if(site==='exchange'){if(!heroInTown(n)){showToast('Верни героя в столицу для передачи войск.');return}openExchange('city',n.id);}
 else if(site)chooseSite(site);
}
function tutorialAct(){
 const l=currentLesson(),t=state?.tutorial;if(!l)return;
 switch(l.key){
  case 'city':tutorialCity();break;
  case 'hire':tutorialCity('barracks');break;
  case 'build':tutorialCity('market');break;
  case 'transfer':tutorialCity('exchange');break;
  case 'travel':case 'chest':tutorialRoute(t.chest);break;
  case 'mine':tutorialRoute(t.mine);break;
  case 'day':endDay();break;
 }
}
function refreshTutorial(){
 if(!state)return;
 tutorialCheck();
 const t=state.tutorial,l=currentLesson(),visible=!!l&&!editorMode;
 const target=visible?(['city','hire','build','transfer'].includes(l.key)?state.playerCapitalId:['travel','chest'].includes(l.key)?t.chest:l.key==='mine'?t.mine:null):null;
 for(const b of [...$('nodes').children])b.classList.toggle('tutorial-target',!!target&&b.dataset.nodeId===target);
 $('tutorialPanel').hidden=!visible;
 $('campaignObjective').hidden=visible||editorMode||storyActive();
 const alive=state.kingdoms.filter(k=>k.alive&&!isPlayerOwner(k.id)).length;
 $('objectiveText').textContent=state.won?'Победа! Все столицы соперников захвачены.':state.lost?'Поход завершён.':('Захвати столицы соперников. Осталось: '+alive+'.');
 if(visible){
  const done=tutorialLessons.filter(q=>t.done[q.key]).length;
  $('tutorialCount').textContent=done+' / '+tutorialLessons.length;$('tutorialProgress').value=done;
  $('tutorialTitle').textContent=l.title;$('tutorialText').textContent=l.text+(l.key==='hire'?' ('+Math.min(3,t.recruited||0)+'/3)':'');
  $('tutorialAction').textContent=l.action;$('tutorialList').replaceChildren();
  for(const q of tutorialLessons){const li=document.createElement('li');li.textContent=(t.done[q.key]?'✓ ':q===l?'→ ':'')+q.title;li.className=t.done[q.key]?'completed':q===l?'current':'';$('tutorialList').append(li);}
 }
 $('cityTutorial').hidden=!visible;$('exchangeTutorial').hidden=!visible||l?.key!=='transfer';$('battleTutorial').hidden=!visible;
 if(visible){
  const city=$('cityTutorialText'),button=$('cityTutorialAction');
  city.textContent=l.text;
  const inCity=['hire','build','transfer'].includes(l.key);
  button.textContent=inCity?l.action:'К карте';
  button.onclick=inCity?tutorialAct:closeCity;
  $('battleTutorial').textContent='Твой ход: выбери светлую клетку для движения или вражеский отряд для атаки. Стрелки атакуют с расстояния. Можно использовать особую способность героя.';
 }
}
$('tutorialAction').onclick=tutorialAct;
$('tutorialSkip').onclick=()=>{
 if(!tutorialActive()||!confirm('Закончить обучение? Соперники начнут действовать, текущая партия сохранится.'))return;
 state.tutorial.skipped=true;refreshTutorial();showToast('Обучение пропущено. Продолжай свободный поход.');
};
mainMenu();

// assets/warfare.js
// Георгранд 4.7 — battlefield presentation, siege engineering and active troop tactics.
(function(){
 const root=typeof globalThis!=='undefined'?globalThis:window;
 if(root.georgrandWarfareInstalled)return;
 root.georgrandWarfareInstalled=true;
 const baseCreature=root.creature,baseBeginSkirmish=root.beginSkirmish,basePaintField=root.paintField;
 const baseStrike=root.strike,baseEnchant=root.enchant,baseMarchUnit=root.marchUnit,baseOrderHex=root.orderHex;
 const baseInitSiege=root.initSiege,baseTowerShot=root.towerShot;
 const $=root.$||function(id){return document.getElementById(id)},palette=['#e6bf72','#9a80c7','#83b77a','#a8b6bd','#e17b50','#75c9cf'];
 const abilityNames={1:'Стена щитов',2:'Боевой залп',3:'Живительный круг',4:'Крылатый рывок',5:'Ядовитый залп',6:'Таранный натиск',7:'Ярость титана'};
 const abilityHints={
  1:'Укрепляет этот отряд и соседних союзников до их следующего хода.',
  2:'Поражает цель и ближайшие вражеские отряды в том же секторе.',
  3:'Выбери союзный отряд: восстановит здоровье и снимет яд.',
  4:'Выбери свободную клетку в пределах четырёх шагов. Полёт преодолевает стены.',
  5:'Выбери врага: отравленный удар наносит урон ещё три хода.',
  6:'Выбери врага на пути: стремительный натиск наносит повышенный урон и отбрасывает.',
  7:'Выбери врага: сокрушительный удар сильнее, если отряд ранен.'
 };
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,shortMotion()?12:ms));
 const rowOf=i=>Math.floor(i/boardWidth),colOf=i=>i%boardWidth;
 function hexDistance(a,b){
  const ay=rowOf(a),by=rowOf(b),aq=colOf(a)-((ay-(ay&1))/2),bq=colOf(b)-((by-(by&1))/2);
  return (Math.abs(aq-bq)+Math.abs(ay-by)+Math.abs(aq+ay-bq-by))/2;
 }
 function modelDetails(code){
  const s=species(code),c=palette[s.race]||palette[0],tier=s.tier,r=s.race;
  const rune=r===1?'<path d="M37 53l5-6 5 6-5 6zM58 53l5-6 5 6-5 6z" fill="none" stroke="#d8c4ff" stroke-width="2"/>':
   r===2?'<path d="M28 45q-12-14-14-2 8 1 14 9m44-7q12-14 14-2-8 1-14 9" fill="#82b87b" stroke="#d8e7a5" stroke-width="1.5"/>':
   r===3?'<path d="M29 45l-9-9 15 2m36 7 9-9-15 2" fill="#9aa7ad" stroke="#e1d6bd" stroke-width="2"/>':
   r===4?'<path d="M34 24l-9-13 17 7m24 6 9-13-17 7" fill="#d66d43" stroke="#ffcf83" stroke-width="2"/>':
   r===5?'<path d="M28 47q-13-11-17 1 10 8 18 5m43-6q13-11 17 1-10 8-18 5" fill="#68b7c4" stroke="#c0f4ee" stroke-width="2"/>':
   '<path d="M34 45l-6-8 13 3m25 5 6-8-13 3" fill="#b8c8d2" stroke="#f8e6bd" stroke-width="2"/>';
  const wings=tier===4?'<path d="M31 52Q2 22 9 61L29 73M69 52Q98 22 91 61L71 73" fill="#d7e6d2" fill-opacity=".22" stroke="'+c+'" stroke-width="3"/><path d="M13 58l13 6m61-6L74 64" stroke="#fff0c2" stroke-width="1.5"/>':'';
  const elite=tier===7?'<path d="M34 20L39 7 50 17 61 7 66 20" fill="none" stroke="#ffe7a0" stroke-width="3"/><path d="M50 29l4 7-4 7-4-7z" fill="#fff0a9" stroke="#7e4c2a" stroke-width="1.5"/>':'';
  const ranged=s.ranged?'<path d="M78 39q18 15 0 34M78 39l-7 17 7 17" fill="none" stroke="#f2d69a" stroke-width="2.5"/><path d="M75 56h17" stroke="#fff0c2" stroke-width="1.5"/>':'';
  const venom=tier===5?'<path d="M67 65l12 5-7 5-8-5z" fill="#a5d56a" stroke="#304d30" stroke-width="1.5"/>':'';
  const armor=tier===1||tier===6||tier===7?'<path d="M30 46l13 5 7-3 7 3 13-5-4 24H34z" fill="#263b47" fill-opacity=".32" stroke="'+c+'" stroke-width="2.4"/><path d="M42 53l8 5 8-5M50 58v10" fill="none" stroke="#ffe3a0" stroke-width="1.6"/>':'<path d="M34 53l9 4 7-3 7 3 9-4M39 65h22" fill="none" stroke="'+c+'" stroke-width="2.4"/>';
  const shoulder='<path d="M28 46l-8 5 6 9 10-5m36-9 8 5-6 9-10-5" fill="'+c+'" fill-opacity=".72" stroke="#f1d7a3" stroke-width="1.6"/>';
  const gem='<circle cx="50" cy="58" r="'+(tier>=6?4:3)+'" fill="'+(tier===5?'#9bdb71':tier===4?'#a8e9ff':c)+'" stroke="#fff0c0" stroke-width="1.3"/>';
  return '<g class="model-details" pointer-events="none">'+wings+shoulder+armor+rune+gem+venom+ranged+elite+'</g>';
 }
 root.creature=function(code){return baseCreature(code).replace(/<\/svg>$/,modelDetails(code)+'</svg>')};

 root.initSiege=function(){
  baseInitSiege();
  if(battle?.siege){
   const s=battle.siege;s.wallHP=Object.fromEntries(s.walls.map(i=>[i,i===24?1:2]));
   s.gateHP=1;s.gateOpen=false;s.ladderAt=null;s.ladderReady=true;s.ladderMode=false;s.ramRound=0;
  }
 };
 root.wallAt=function(i){
  const s=battle?.siege;
  if(!s||s.ladderAt===i||i===24&&s.gateOpen)return false;
  return s.walls.includes(i);
 };
 function effect(kind,at,extra){
  const field=$('field');if(!field||at==null)return;
  const el=document.createElement('span');el.className='warfare-effect '+kind+(extra?' '+extra:'');
  el.style.left=((colOf(at)+.5)*100/9.5)+'%';el.style.top=(rowOf(at)*18.4+10.2)+'%';field.append(el);
  if(el.animate&&!shortMotion()){
   try{const animation=el.animate([{opacity:0,transform:'translate(-50%,-50%) scale(.35)'},{opacity:1,transform:'translate(-50%,-50%) scale(1.2)'},{opacity:0,transform:'translate(-50%,-50%) scale(1.7)'}],{duration:720,easing:'ease-out'});
   Promise.resolve(animation.finished).then(()=>el.remove?.()).catch(()=>el.remove?.());}catch(e){setTimeout(()=>el.remove?.(),760)}
  }else setTimeout(()=>el.remove?.(),760);
  return el;
 }
 function hitNumber(u,amount,kind){
  const el=piece(u);if(!el)return;
  const hit=document.createElement('strong');hit.className='hit warfare-hit'+(kind?' '+kind:'');
  hit.textContent=(kind==='heal'?'+':'−')+amount;el.append(hit);
 }
 function damageBy(u,v,factor){
  const force=u.enemy?battle.enemyPower:battle.playerPower;
  let amount=force*factor*(u.power||1)*(1-(v.armor||0)/100);
  if(v.guard)amount*=.5;if(v.stone)amount*=typeof v.stone==='number'?v.stone:.5;
  amount=Math.max(1,Math.round(amount));v.hp=Math.max(0,v.hp-amount);hitNumber(v,amount,'');return amount;
 }
 function alliesOf(u){return living().filter(v=>v.enemy===u.enemy)}
 function enemiesOf(u){return living().filter(v=>v.enemy!==u.enemy)}
 function abilityReady(u){return !!u&&u.code!=null&&(u.abilityReadyRound||1)<=battle.round}
 function validAbilityTarget(u,i){
  if(!battle||!u||!Number.isInteger(i)||i<0||i>=boardWidth*boardHeight||u.code==null)return false;
  const tier=species(u.code).tier,v=occupant(i);
  if(tier===3)return !!v&&v.enemy===u.enemy;
  if(tier===4)return !wallAt(i)&&(!v||v===u)&&hexDistance(u.at,i)<=4;
  if(tier===6){const path=hexPath(u.at,i);return !!v&&v.enemy!==u.enemy&&path.length>0&&path.length<=6}
  return !!v&&v.enemy!==u.enemy;
 }
 function setCooldown(u,tier){u.abilityReadyRound=battle.round+(tier===7?3:2);u.abilityUsed=(u.abilityUsed||0)+1}
 async function animateAbility(u,target,tier){
  const a=piece(u),b=target&&piece(target);a?.classList.add('combat-ability');battleStance(a,tier===1?'guard':tier===3?'cast':'attack');if(b&&b!==a){b.classList.add('combat-impact');battleStance(b,tier===3?'idle':'hit')}
  effect(tier===5?'effect-venom':tier===7?'effect-rage':tier===4?'effect-wind':'effect-gold',target?target.at:u.at);
  if(!shortMotion()&&a){const art=battleMotionArt(a),dx=(b?.offsetLeft||0)-(a?.offsetLeft||0),dy=(b?.offsetTop||0)-(a?.offsetTop||0);unitMotionFlash(b||a,u,tier===3?'cast':'impact');await animateUnitMotion(art,u,tier===1?'guard':tier===3?'cast':tier===2||tier===5?'shoot':'attack',dx||14,dy)}
  setTimeout(()=>{a?.classList.remove('combat-ability');b?.classList.remove('combat-impact')},520);
 }
 async function performAbility(u,index,automatic){
  if(!battle||battle.busy||actor()!==u||!abilityReady(u))return false;
  const tier=species(u.code).tier;let target=index==null?null:occupant(index);
  if(tier!==1&&!validAbilityTarget(u,index))return false;
  if(tier===4&&occupant(index))return false;
  const current=battle;current.busy=true;
  try{paintField();
  if(tier===1){
   const protectedUnits=alliesOf(u).filter(v=>v===u||neighbours(u.at).includes(v.at));
   protectedUnits.forEach(v=>{v.guard=true});
   setCooldown(u,tier);await animateAbility(u,u,tier);
   $('battleLog').textContent=u.name+' формирует стену щитов. Соседние отряды укреплены.';
  }else if(tier===2){
   const row=rowOf(target.at),victims=enemiesOf(u).filter(v=>rowOf(v.at)===row||hexDistance(v.at,target.at)===1);
   victims.forEach(v=>damageBy(u,v,v===target?1.18:.48));
   setCooldown(u,tier);await animateAbility(u,target,tier);await Promise.all(victims.map(v=>reactToHit(piece(v),v,1,0)));
   $('battleLog').textContent=u.name+' выпускает боевой залп по '+victims.length+' вражеским отрядам.';
  }else if(tier===3){
   const amount=Math.max(18,Math.round(target.max*.27)),before=target.hp;
   target.hp=Math.min(target.max,target.hp+amount);target.poison=0;target.guard=true;
   hitNumber(target,Math.round(target.hp-before),'heal');
   setCooldown(u,tier);await animateAbility(u,target,tier);
   $('battleLog').textContent=u.name+' восстанавливает здоровье отряда «'+target.name+'» и снимает яд.';
  }else if(tier===4){
   let landing=index;
   if(target&&target!==u){const options=neighbours(target.at).filter(i=>!occupant(i)&&!wallAt(i)&&hexDistance(u.at,i)<=4);landing=options.sort((a,b)=>hexDistance(u.at,a)-hexDistance(u.at,b))[0]}
   if(landing==null||occupant(landing)||wallAt(landing)){current.busy=false;paintField();return false}
   const from=u.at,fromEl=piece(u),dest=$('field').children[landing];
   const dx=(dest?.offsetLeft||0)-(fromEl?.offsetLeft||0),dy=(dest?.offsetTop||0)-(fromEl?.offsetTop||0);
   battleFacing(u,fromEl,dx);battleStance(fromEl,'march');
   await battleAnimation(battleMotionArt(fromEl),[{transform:'none'},{transform:'translate('+dx*.5+'px,'+(dy*.5-24)+'px) scale(1.08)'},{transform:'translate('+dx+'px,'+dy+'px)'}],340);
   u.at=landing;u.gust=1.3;u.guard=true;paintField();
   setCooldown(u,tier);effect('effect-wind',from);await animateAbility(u,u,tier);
   $('battleLog').textContent=u.name+' перелетает через поле и занимает новую позицию.';
  }else if(tier===5){
   target.poison=3;target.poisonDamage=6;const amount=damageBy(u,target,.72);
   setCooldown(u,tier);await animateAbility(u,target,tier);await reactToHit(piece(target),target,1,0);
   $('battleLog').textContent=u.name+' отравляет отряд «'+target.name+'» · −'+amount+' здоровья и яд на три хода.';
  }else if(tier===6){
   const path=hexPath(u.at,target.at);
   if(path.length>1){const landing=path.length>2?path[path.length-2]:u.at;if(landing!==u.at){effect('effect-dust',u.at);const a=piece(u),d=$('field').children[landing],dx=(d?.offsetLeft||0)-(a?.offsetLeft||0),dy=(d?.offsetTop||0)-(a?.offsetTop||0);battleFacing(u,a,dx);battleStance(a,'march');await animateUnitMotion(battleMotionArt(a),u,'march',dx,dy);u.at=landing;paintField()}}
   const amount=damageBy(u,target,1.62);
   const retreat=neighbours(target.at).filter(i=>!occupant(i)&&!wallAt(i)).sort((a,b)=>hexDistance(u.at,b)-hexDistance(u.at,a))[0];
   if(retreat!=null)target.at=retreat;
   setCooldown(u,tier);await animateAbility(u,target,tier);await reactToHit(piece(target),target,1,0);
   $('battleLog').textContent=u.name+' прорывается тараном · −'+amount+' здоровья.';
  }else{
   const amount=damageBy(u,target,u.hp/u.max<.62?2.2:1.72);
   u.gust=1.18;setCooldown(u,tier);await animateAbility(u,target,tier);await reactToHit(piece(target),target,1,0);
   $('battleLog').textContent=u.name+' впадает в ярость · сокрушительный удар −'+amount+'.';
  }
  current.abilityMode=false;await wait(260);if(battle!==current)return true;
  await advanceBattleTurn(current);return true;
  }catch(error){recoverBattle(current,error);return false}
 }
 function aiAbility(u){
  if(!u||u.code==null||!abilityReady(u))return null;
  const tier=species(u.code).tier,foes=enemiesOf(u),friends=alliesOf(u);
  if(tier===1)return friends.some(v=>v.hp/v.max<.66)?{index:null}:null;
  if(tier===3){const weak=friends.filter(v=>v.hp/v.max<.72).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];return weak?{index:weak.at}:null}
  const target=targetsFor(u).map(t=>t.v).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
  if(tier===2&&target&&foes.filter(v=>rowOf(v.at)===rowOf(target.at)||hexDistance(v.at,target.at)===1).length>1)return {index:target.at};
  if(tier===5&&target&&!target.poison)return {index:target.at};
  if(tier===6&&target&&hexPath(u.at,target.at).length>0&&hexPath(u.at,target.at).length<=4)return {index:target.at};
  if(tier===7&&target&&u.hp/u.max<.72)return {index:target.at};
  if(tier===4&&target&&hexDistance(u.at,target.at)>2){
   const landing=Array.from({length:boardWidth*boardHeight},(_,i)=>i).filter(i=>!occupant(i)&&!wallAt(i)&&hexDistance(u.at,i)<=4)
    .sort((a,b)=>hexDistance(a,target.at)-hexDistance(b,target.at))[0];
   if(landing!=null)return {index:landing};
  }
  return null;
 }
 function updateWarfareControls(){
  const tactic=$('tacticBtn'),siege=$('siegePanel'),info=$('siegeInfo'),ladder=$('siegeLadder'),ram=$('ramGate');
  if(!battle){tactic.hidden=true;siege.hidden=true;return}
  const u=actor(),own=!!u&&!u.enemy&&!battle.busy;
  tactic.hidden=!u||u.enemy||u.code==null;
  if(!tactic.hidden){
   const tier=species(u.code).tier,ready=abilityReady(u);
   tactic.textContent=(battle.abilityMode?'Выбери цель · ':'✦ ')+abilityNames[tier]+(ready?'':' · перезарядка');
   tactic.title=abilityHints[tier];tactic.disabled=!own||!ready;
  }
  siege.hidden=!battle.siege;
  if(battle.siege){
   const s=battle.siege;info.textContent='Ворота: '+(s.gateOpen?'пролом открыт':'закрыты')+' · Стены: '+s.walls.length+'/5 · Башни: '+s.tower;
   $('catapult').textContent=s.catapultMode?'Отменить выбор цели':'Катапульта';
   if(s.catapultMode)for(const i of s.walls)$('field').children[i]?.classList.add('ability-target');
   ladder.disabled=!own||!s.ladderReady;ladder.textContent=s.ladderMode?'Выбери стену…':'Штурмовая лестница';
   ram.disabled=!own||s.gateOpen||!s.walls.includes(24)||!neighbours(24).includes(u.at);
  }
 }
 root.paintField=function(){
  basePaintField();if(!battle){updateWarfareControls();return}
  const field=$('field');
  field.classList.toggle('siege-field',!!battle.siege);
  (battle.units||[]).forEach(u=>{
   const el=piece(u);if(!el)return;
   if(u.code!=null){const tier=species(u.code).tier;el.classList.add('unit-tier-'+tier);if(species(u.code).ranged)el.classList.add('unit-ranged');if(u.marching)el.classList.add('unit-marching')}
  });
  if(battle.abilityMode)for(let i=0;i<boardWidth*boardHeight;i++){const cell=field.children[i];if(validAbilityTarget(actor(),i))cell.classList.add('ability-target');cell.classList.add('ability-mode')}
  if(battle.siege){
   paintSiegeStructures(field,battle.siege);
   playBattlefieldEvent(field,battle);
  }
  updateWarfareControls();
 };
 root.beginSkirmish=function(){baseBeginSkirmish();if(battle)battle.units.forEach(u=>{u.abilityReadyRound=1;u.abilityUsed=0});updateWarfareControls()};
 root.strike=async function(u,v,spell,shot=canShoot(u),reply=false){
  const attacker=piece(u),victim=piece(v);attacker?.classList.add(spell?'combat-cast':shot?'combat-ranged':'combat-melee');
  try{return await baseStrike(u,v,spell,shot,reply)}
  finally{attacker?.classList.remove('combat-cast','combat-ranged','combat-melee');victim?.classList.remove('combat-impact')}
 };
 root.enchant=async function(id,target){
  if(battle){battle.lastSpell=id;effect(id===0||id===4?'effect-fire':id===1||id===5?'effect-water':id===2||id===6?'effect-earth':'effect-arcane',target.at)}
  const cell=piece(target);cell?.classList.add('combat-spell-impact');
  try{return await baseEnchant(id,target)}finally{cell?.classList.remove('combat-spell-impact')}
 };
 root.marchUnit=async function(u,path){u.marching=true;try{return await baseMarchUnit(u,path)}finally{u.marching=false;if(battle)paintField()}};
 root.orderHex=async function(i,command){
  if(!battle||battle.busy||!Number.isInteger(i)||i<0||i>=boardWidth*boardHeight)return;
  const u=actor();
  if(battle.siege?.catapultMode&&!u.enemy&&!command){
   if(battle.siege.walls.includes(i))fireCatapult(i);
   return;
  }
  if(battle.siege?.ladderMode&&!u.enemy&&wallAt(i)){
   const s=battle.siege;s.ladderAt=i;s.ladderReady=false;s.ladderMode=false;
   $('battleLog').textContent='Штурмовая лестница установлена. По этой клетке можно пройти через стену.';
   paintField();await baseOrderHex(u.at,'guard');return;
  }
  if(battle.abilityMode&&!u.enemy){await performAbility(u,i,false);return}
  if(u.enemy){const plan=aiAbility(u);if(plan){await performAbility(u,plan.index,true);return}}
  if(command&&battle.siege)battle.siege.catapultMode=false;
  return baseOrderHex(i,command);
 };
 root.fireCatapult=function(target){
  const s=battle?.siege;if(!s||battle.busy||actor().enemy||s.last===battle.round)return;
  if(!s.walls.length&&!s.tower)return;
  s.catapultMode=false;s.last=battle.round;const i=s.walls.includes(target)?target:s.walls.includes(24)?24:s.walls[0];if(i==null){s.tower--;queueBattlefieldEvent(battle,25,'catapult');$('battleLog').textContent='Катапульта разрушила башню.';paintField();return}queueBattlefieldEvent(battle,i,'catapult');
  if(i===24){s.gateHP=0;s.gateOpen=true;s.walls=s.walls.filter(j=>j!==24);$('battleLog').textContent='Каменное ядро разбивает главные ворота!'}
  else{s.wallHP[i]=Math.max(0,(s.wallHP[i]||2)-1);if(!s.wallHP[i])s.walls=s.walls.filter(j=>j!==i);$('battleLog').textContent='Каменное ядро повреждает крепостную стену.'}
  paintField();
 };
 root.towerShot=function(){
  const s=battle?.siege;if(!s||!s.tower||s.shot===battle.round)return;
  const target=living().filter(u=>!u.enemy).sort((a,b)=>b.hp-a.hp)[0];if(target)queueBattlefieldEvent(battle,target.at,'tower');baseTowerShot();
 };
 root.ramGate=async function(){
  const s=battle?.siege,u=battle&&actor();
  if(!s||!u||u.enemy||battle.busy||s.gateOpen||!s.walls.includes(24))return false;
  if(!neighbours(24).includes(u.at)){showToast('Подведи отряд к главным воротам.');return false}
  const power=u.tier===6?2:1;s.gateHP=Math.max(0,(s.gateHP??1)-power);
  if(!s.gateHP){s.gateOpen=true;s.walls=s.walls.filter(i=>i!==24)}
  $('battleLog').textContent=s.gateOpen?'Таран проломил ворота!':'Таран расшатывает ворота. Прочность: '+s.gateHP;
  paintField();queueBattlefieldEvent(battle,24,'ram');await baseOrderHex(u.at,'guard');return true;
 };
 root.performWarfareAbility=performAbility;root.warfareAbilityNames=abilityNames;
 $('catapult').onclick=()=>{
  const s=battle?.siege;if(!s||battle.busy||actor().enemy||s.last===battle.round)return;
  if(!s.walls.length){fireCatapult();return}
  s.catapultMode=!s.catapultMode;s.ladderMode=false;battle.abilityMode=false;battle.chant=null;
  $('battleLog').textContent=s.catapultMode?'Выбери ворота или участок стены.':'Выбор цели отменён.';
  paintField();
 };
 $('ramGate').onclick=()=>root.ramGate();
 $('siegeLadder').onclick=()=>{
  if(!battle?.siege||!battle.siege.ladderReady||actor().enemy||battle.busy)return;
  battle.siege.catapultMode=false;battle.siege.ladderMode=true;$('battleLog').textContent='Выбери подсвеченный участок стены для установки лестницы.';paintField();
 };
 $('tacticBtn').onclick=()=>{
  if(!battle||battle.busy||actor().enemy)return;
  const u=actor();if(u.code==null||!abilityReady(u))return;
  const tier=species(u.code).tier;
  if(tier===1){performAbility(u,null,false);return}
  if(battle.siege){battle.siege.catapultMode=false;battle.siege.ladderMode=false}
  battle.abilityMode=!battle.abilityMode;battle.chant=null;
  $('battleLog').textContent=battle.abilityMode?abilityHints[tier]:'Выбор тактической способности отменён.';paintField();
 };
 $('tacticBtn').hidden=true;$('siegePanel').hidden=true;
})();
