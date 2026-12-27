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
 if(n.type==='town')return {url:'assets/city-'+townArtRace[nation(n)]+'.webp?v=3.4',slot:0};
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
  const img=document.createElement('img');img.className='start-illustration map-art-sheet';img.alt='';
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
 const canvas=$('atlas'),key='lite/'+WORLD_W+'/'+WORLD_H+'/'+currentMapName+'/'+materials+'/'+relief+'/'+mapTerrain.join(',');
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
  for(let i=0;i<mapTerrain.length;i++){
   const t=mapTerrain[i],r=mapRand(i,17),slot=t==='forest'?Math.floor(r*3):t==='mountain'?3+Number(r>.8):t==='swamp'?6:t==='cave'?8:-1;
   if(slot<0)continue;
   const size=t==='mountain'?142:120,x=col(i)*100+(100-size)/2,y=row(i)*100+(100-size)/2;
   ctx.drawImage(reliefAtlas,(slot%3)*unit,Math.floor(slot/3)*unit,unit,unit,x,y,size,size);
  }
 }
 canvas.dataset.key=key;return true;
}
function paintMapAtlas(){
 loadMapArt();
 const storyTheme=currentStoryMap(),theme=mapVisualTheme(),canvas=$('atlas'),ready=atlasReady(landscapeAtlas),materials=atlasReady(materialAtlas),wilderness=atlasReady(groundAtlas),storyArt=atlasReady(storyLandscapeAtlas),relief=atlasReady(reliefAtlas);
 const key=[WORLD_W,WORLD_H,mapTerrain.join(','),currentMapName,storyTheme?.name,worldSettings.scenario,ready,materials,wilderness,storyArt,relief].join('/');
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
  ctx.save();ctx.translate(x+(flip?size:0),y);if(flip)ctx.scale(-1,1);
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
 plants.sort((a,b)=>a.y+a.size-b.y-b.size);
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
function riderSprite(container,slot,direction='se',fallbackId='raider'){
 const spec=riderSpec(slot,direction);
 let wrap=container.querySelector?.('.rider-art'),img=wrap?.querySelector?.('img.rider-sheet');
 // Some embedded game surfaces provide no querySelector -- create the same markup.
 if(!wrap?.classList?.contains('rider-art')||!img?.classList?.contains('rider-sheet')){
  container.innerHTML='';
  const fallback=document.createElement('span');fallback.className='rider-fallback';fallback.innerHTML=figure(fallbackId);
  wrap=document.createElement('span');wrap.className='rider-art';
  img=document.createElement('img');img.className='start-illustration rider-sheet';img.alt='';
  img.addEventListener('load',()=>{if(img.naturalWidth)img.classList.add('loaded')});
  img.addEventListener('error',()=>img.classList.remove('loaded'));
  wrap.append(img);container.append(fallback,wrap);
 }
 container.classList.add('rider-token');
 container.dataset.direction=direction;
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


window.georgrandLoadedParts.push(7);
// GG_MODULE_END
