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
 if(mapArtStarted||window.georgrandLite||typeof Image==='undefined')return;
 mapArtStarted=true;
 for(const [name,path] of [['legacy','assets/map-world.webp?v=3.5'],['materials','assets/terrain-materials.webp?v=3.7'],['ground','assets/terrain-wilderness.webp?v=3.7'],['story','assets/terrain-campaign.webp?v=4.1'],['relief','assets/terrain-relief.webp?v=4.3.1']]){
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
 if(spec&&!window.georgrandLite){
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
 const canvas=$('atlas'),key='lite/'+WORLD_W+'/'+WORLD_H+'/'+currentMapName+'/'+mapTerrain.join(',');
 if(canvas.dataset.key===key)return true;
 const scale=Math.max(1,Math.ceil(Math.max(WORLD_W,WORLD_H)/1100));
 canvas.width=Math.ceil(WORLD_W/scale);canvas.height=Math.ceil(WORLD_H/scale);
 canvas.style.width=WORLD_W+'px';canvas.style.height=WORLD_H+'px';
 const ctx=canvas.getContext('2d');if(!ctx){canvas.dataset.key='';return false}
 ctx.setTransform(1/scale,0,0,1/scale,0,0);
 const palette=currentStoryMap()?.palette||mapVisualTheme().palette||mapColors;
 for(let i=0;i<mapTerrain.length;i++){
  const t=mapTerrain[i],x=col(i)*100,y=row(i)*100;
  ctx.fillStyle=palette[t]||palette.plain||mapColors.plain;ctx.fillRect(x,y,101,101);
  if(t==='forest'||t==='mountain'){
   ctx.fillStyle=t==='forest'?'#172f2550':'#302e3550';
   for(let j=0;j<3;j++){
    const dx=12+mapRand(i,j)*70,dy=12+mapRand(i,j+4)*65;
    ctx.beginPath();ctx.moveTo(x+dx,y+dy-14);ctx.lineTo(x+dx-11,y+dy+12);ctx.lineTo(x+dx+11,y+dy+12);ctx.closePath();ctx.fill();
   }
  }else if(t==='water'){ctx.fillStyle='#d3e8ea22';ctx.fillRect(x+15,y+27,45,3);ctx.fillRect(x+45,y+67,38,3)}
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
 if(window.georgrandLite){img.classList.remove('loaded');return}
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


window.georgrandLoadedParts.push(7);
// GG_MODULE_END
