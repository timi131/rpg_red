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
function importMapFile(file){
 if(!file)return;const reader=new FileReader();
 reader.onload=()=>{try{
  const data=validateMapData(JSON.parse(reader.result));NODES=JSON.parse(JSON.stringify(data.nodes));NODES.filter(n=>n.type==='town').forEach((n,i)=>{if(!PEOPLES[n.people])n.people=i%6});
  setMapDimensions(data.grid?.columns||14,data.grid?.rows||9);
  mapTerrain=Array.isArray(data.terrain)&&data.terrain.length===GRID_COLS*GRID_ROWS?data.terrain:Array(GRID_COLS*GRID_ROWS).fill('plain');
  worldSettings={...worldSettings,...(data.settings||{})};
  currentMapName=(data.name||'Импортированная карта').slice(0,40);$('mapNameInput').value=currentMapName;
  if(state){state.nodes=Object.fromEntries(NODES.map(n=>[n.id,{owner:null,guard:n.guard||0,garrison:0,found:false}]));state.playerPos=getNode('town')?'town':NODES[0].id;state.enemyPos=getNode('enemycamp')?'enemycamp':NODES[NODES.length-1].id;state.terrain=[...mapTerrain];settleMap();setupKingdoms();state.roster.forEach(r=>r.pos=state.playerCapitalId);state.playerPos=state.playerCapitalId;startJourney(true)}
  selectedEditorNode=null;saveMap();render();fitMap();setEditorStatus(`Карта «${currentMapName}» импортирована и применена.`);
 }catch(err){setEditorStatus('Ошибка импорта: '+err.message)}};
 reader.readAsText(file);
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



window.georgrandLoadedParts.push(1);
// GG_MODULE_END
