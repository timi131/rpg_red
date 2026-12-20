// Isometric object atlases and deterministic tiled landscape. No game state is stored in art.
const mapResourceSlots={gold:0,wood:1,crystal:2,chest:3,artifact:4,ruins:5,village:6,tower:7,camp:8};
const mapWorldSlots={portal:0,port:1,quest:2,forest:3,mountain:4,snow:5,swamp:6,road:7,cave:8};
const mapColors={plain:'#8b9b57',road:'#8b9b57',forest:'#42633c',mountain:'#82775f',water:'#397f88',swamp:'#647d50',snow:'#c9d6d4',cave:'#59616e'};
let landscapeAtlas=null;
if(typeof Image!=='undefined'){
 landscapeAtlas=new Image();
 landscapeAtlas.onload=()=>{if(state){$('atlas').dataset.key='';paintMapAtlas()}};
 landscapeAtlas.src='assets/map-world.webp?v=3.5';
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
function paintMapAtlas(){
 const canvas=$('atlas'),ready=!!landscapeAtlas?.complete&&landscapeAtlas.naturalWidth>0;
 const key=[WORLD_W,WORLD_H,mapTerrain.join(','),currentMapName,ready].join('/');
 if(canvas.dataset.key===key)return;canvas.dataset.key=key;
 const w=WORLD_W,h=WORLD_H,scale=Math.max(1,Math.ceil(Math.max(w,h)/3200));
 canvas.width=Math.ceil(w/scale);canvas.height=Math.ceil(h/scale);
 canvas.style.width=w+'px';canvas.style.height=h+'px';
 const ctx=canvas.getContext('2d');ctx.scale(1/scale,1/scale);
 function rand(i,j){const n=Math.sin((i+1)*127.1+(j+1)*311.7)*43758.5453;return n-Math.floor(n)}
 function oval(x,y,a,b,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill()}
 function sprite(slot,x,y,size){
  if(!ready)return false;
  const unit=landscapeAtlas.naturalWidth/3;
  ctx.drawImage(landscapeAtlas,(slot%3)*unit,Math.floor(slot/3)*unit,unit,unit,x,y,size,size);return true;
 }
 function fallback(kind,x,y){
  if(kind==='forest')for(let j=0;j<5;j++){const u=x+15+j*17,v=y+50+(j%2)*18;oval(u,v,16,24,'#315537');oval(u-5,v-9,11,14,'#547c45')}
  if(kind==='mountain'||kind==='snow'){ctx.fillStyle='#958c79';ctx.beginPath();ctx.moveTo(x+7,y+88);ctx.lineTo(x+49,y+12);ctx.lineTo(x+94,y+88);ctx.closePath();ctx.fill()}
  if(kind==='swamp')oval(x+50,y+58,35,19,'#466e67');
  if(kind==='cave')for(let j=0;j<4;j++)oval(x+16+20*j,y+55,8,15,'#758ca4');
 }
 const bridges=[],road=new Path2D();
 const nearby=(x,y,t)=>mapTerrain[cellAt(x,y)]===t;
 // Base cell materials with subtle deterministic variation; all biomes work at every map size.
 mapTerrain.forEach((kind,i)=>{
  const cx=col(i),cy=row(i),x=cx*100,y=cy*100;
  const bridgeH=kind==='road'&&nearby(cx,cy-1,'water')&&nearby(cx,cy+1,'water');
  const bridgeV=kind==='road'&&nearby(cx-1,cy,'water')&&nearby(cx+1,cy,'water');
  const wet=kind==='water'||bridgeH||bridgeV;
  ctx.fillStyle=mapColors[wet?'water':kind]||mapColors.plain;ctx.fillRect(x,y,100,100);
  // Broad terrain variation instead of noisy checkerboard tiles.
  const tint=Math.sin(cx*.29+cy*.19)+Math.cos(cx*.14-cy*.25);
  ctx.fillStyle=tint>0?'rgba(234,216,164,'+(tint*.026)+')':'rgba(24,43,33,'+(-tint*.027)+')';ctx.fillRect(x,y,100,100);
  if(wet){
   for(let j=0;j<(scale>3?3:7);j++)oval(x+9+rand(i,j+1)*82,y+7+rand(i,j+21)*86,4+rand(i,j+41)*8,.9,'#b7e9de57');
   for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){
    const t=mapTerrain[cellAt(cx+dx,cy+dy)];
    if(t&&t!=='water'&&t!=='road'){
     ctx.fillStyle='#a1c8b167';if(dx)ctx.fillRect(x+(dx>0?93:0),y,7,100);else ctx.fillRect(x,y+(dy>0?93:0),100,7);
     ctx.fillStyle='#d2c29279';if(dx)ctx.fillRect(x+(dx>0?97:0),y,3,100);else ctx.fillRect(x,y+(dy>0?97:0),100,3);
    }
   }
   if(bridgeH||bridgeV)bridges.push([x,y,bridgeH]);
  }else{
   const count=scale>3?5:14;
   for(let j=0;j<count;j++){
    const u=x+rand(i,j+2)*96,v=y+rand(i,j+30)*96;
    ctx.fillStyle=rand(i,j+80)>.5?'#efe4b337':'#263a253a';ctx.fillRect(u,v,2+rand(i,j+98)*5,1.3);
    if(kind==='plain'&&j%3===0){ctx.strokeStyle='#4b643c58';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(u,v+4);ctx.lineTo(u-2,v);ctx.moveTo(u,v+4);ctx.lineTo(u+3,v-1);ctx.stroke();}
   }
   // Gradual edge shading softens abrupt transitions between land biomes.
   for(const [dx,dy] of [[1,0],[0,1]]){
    const t=mapTerrain[cellAt(cx+dx,cy+dy)];if(!t||t===kind||t==='water'||kind==='road'||t==='road')continue;
    ctx.globalAlpha=.18;ctx.fillStyle=mapColors[t];if(dx)ctx.fillRect(x+91,y,9,100);else ctx.fillRect(x,y+91,100,9);ctx.globalAlpha=1;
   }
  }
  if(kind==='road'){
   road.moveTo(x+48,y+50);road.lineTo(x+52,y+50);
   for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){
    if(!nearby(cx+dx,cy+dy,'road')||dx&&dy&&(nearby(cx+dx,cy,'road')||nearby(cx,cy+dy,'road')))continue;
    road.moveTo(x+50,y+50);road.quadraticCurveTo(x+50+dx*50,y+50+dy*50,x+50+dx*100,y+50+dy*100);
   }
  }
 });
 // Terrain models placed at the same scale as interactive sites, without changing passability.
 mapTerrain.forEach((kind,i)=>{
  const x=col(i)*100,y=row(i)*100,j=rand(i,17);
  if(kind==='forest'||kind==='mountain'||kind==='swamp'||kind==='cave'){
   const slot=mapWorldSlots[kind],size=(kind==='forest'?116:kind==='mountain'?120:kind==='swamp'?98:94)+(j-.5)*16;
   if(!sprite(slot,x+(100-size)/2+(rand(i,50)-.5)*12,y+(100-size)/2+(rand(i,51)-.5)*12,size))fallback(kind,x,y);
  }else if(kind==='snow'&&j>.72){if(!sprite(5,x+9,y+8,82))fallback(kind,x,y)}
  else if(kind==='plain'&&j>.86)sprite(7,x+24,y+31,52);
 });
 ctx.lineJoin='round';ctx.lineCap='round';
 for(const [width,color] of [[22,'#776643'],[18,'#b19767'],[12,'#d7bc82'],[3,'#e2cb9744']]){ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke(road)}
 for(const [x,y,horizontal] of bridges){
  ctx.save();ctx.translate(x+50,y+50);if(!horizontal)ctx.rotate(Math.PI/2);
  ctx.fillStyle='#4b3b2c';ctx.fillRect(-51,-17,102,34);
  for(let j=-49;j<50;j+=8){ctx.fillStyle=j%3?'#ac8050':'#c69b62';ctx.fillRect(j,-15,6,30)}
  ctx.fillStyle='#6b4c32';ctx.fillRect(-51,-18,102,3);ctx.fillRect(-51,15,102,3);ctx.restore();
 }
}
