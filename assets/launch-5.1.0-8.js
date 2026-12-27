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
  $('setupError').textContent='Не удалось открыть карту (5.1.0): '+String(e&&e.message||e).slice(0,180)+'.';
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


window.georgrandLoadedParts.push(8);
// GG_MODULE_END
