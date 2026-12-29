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
function adaptHeroesMap(data){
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
 if(towns.length<2||towns.length>500)throw Error('На поверхности нужно от 2 до 500 городов.');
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
 return {format:'georgrand-map-v1',name:typeof data.name==='string'?data.name.replace(/[<>&]/g,''):'Карта Heroes III',
  grid:{columns:size,rows:size},terrain,nodes,settings:{type:'continent',kingdoms:nodes.filter(n=>!n.free).length,players:1}};
}
function importMapFile(file){
 if(!file)return;const reader=new FileReader();
 reader.onload=()=>{try{
  const input=JSON.parse(reader.result);
  const data=validateMapData(Array.isArray(input?.overworldTiles)?adaptHeroesMap(input):input);NODES=JSON.parse(JSON.stringify(data.nodes));NODES.filter(n=>n.type==='town').forEach((n,i)=>{if(!PEOPLES[n.people])n.people=i%6});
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
 if(at&&n.type==='chest'&&!d.found)add('Открыть сундук',()=>collectChest(id),'primary');
 if(at&&n.type==='artifact'&&d.guard)add('Вступить в бой',()=>startBattle(id),'primary');
 if(at&&n.type==='artifact'&&!d.guard&&!d.found)add('Забрать артефакт',()=>collectArtifact(id),'primary');
 if(at&&['gold','wood','crystal','ruins','village','tower'].includes(n.type)){
  if(!isPlayerOwner(d.owner))add(d.owner?'Отвоевать объект':'Очистить и захватить',()=>startBattle(id),'primary');
  if(isPlayerOwner(d.owner))add('Усилить гарнизон (2 бойца)',()=>reinforce(id));
 }
 if(at&&['forest','mountain'].includes(n.type)&&d.guard)add('Вступить в бой',()=>startBattle(id),'primary');
 if(at&&n.type==='camp'&&!isPlayerOwner(d.owner))add('Атаковать лагерь',()=>startBattle(id),'danger');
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
 const rival=opts.enemyHero&&kingdomById(opts.kingdom);
 const commander=rival&&(opts.commander==='deputy'?rival.deputy:rival);
 const artifactBonus=modifiers(state.roster[state.activeIndex]).power;
 battle={node:id,targetOwner:d.owner,enemyHero:!!opts.enemyHero,enemyKingdom:opts.kingdom,enemyCommander:opts.commander,enemyRanks:commander?.ranks?.slice()||(!opts.enemyHero&&defendingKingdom?.ai?(n.type==='town'?(townData(n),d.reserve):d.reserve)?.slice():null),enemyDoctrine:rival?.doctrine||defendingKingdom?.doctrine,enemyName:opts.enemyHero?(rival?rival.name+' · '+(opts.commander==='deputy'?'Разведчик':'Военачальник'):'Вражеский герой'):defendingKingdom?`Армия королевства «${defendingKingdom.name}»`:n.type==='camp'?'Стража Чёрного Знамени':`Стража: ${n.name}`,enemyMax:power*14,enemyHp:power*14,playerMax:100+state.troops*2,playerHp:state.playerHp,playerPower:h.power+Math.floor(state.troops/2)+artifactBonus+(state.roster[state.activeIndex].tempered?4:0),enemyPower:power,spellUsed:false,round:1,enemyType:n.type,terrain:mapTerrain[square(n)]||"plain",realm:n.type==="town"?nation(n):null};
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


window.georgrandLoadedParts.push(2);
// GG_MODULE_END
