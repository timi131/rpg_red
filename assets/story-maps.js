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
