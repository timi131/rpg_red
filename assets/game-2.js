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

