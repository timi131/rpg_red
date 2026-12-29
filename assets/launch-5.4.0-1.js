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


window.georgrandLoadedParts.push(1);
// GG_MODULE_END
