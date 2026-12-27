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
