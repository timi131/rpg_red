// Local map artwork. Seeded details stay fixed between turns.
function paintAtlas(){
 const canvas=$('atlas');
 const key=[WORLD_W,WORLD_H,mapTerrain.join(','),currentMapName].join('/');
 if(canvas.dataset.key===key)return;
 canvas.dataset.key=key;
 const w=WORLD_W,h=WORLD_H,scale=Math.max(1,Math.ceil(Math.max(w,h)/2400));canvas.width=Math.ceil(w/scale);canvas.height=Math.ceil(h/scale);canvas.style.width=w+'px';canvas.style.height=h+'px';
 const ctx=canvas.getContext('2d');ctx.scale(1/scale,1/scale);
 if(scale>2){const colors={plain:'#91aa60',road:'#c6a575',forest:'#315c44',mountain:'#82775e',water:'#438ca0',swamp:'#677e4c',snow:'#dae0dc',cave:'#655b68'};mapTerrain.forEach((t,i)=>{const x=col(i)*100,y=row(i)*100;ctx.fillStyle=colors[t]||colors.plain;ctx.fillRect(x,y,100,100);ctx.fillStyle='#192e281a';ctx.fillRect(x+6,y+6,88,88)});return}
 let seed=781;
 const random=()=> (seed=seed*16807%2147483647)/2147483647;
 function shape(color,...points){
  ctx.fillStyle=color;ctx.beginPath();
  for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
  ctx.closePath();ctx.fill();
 }
 function oval(x,y,a,b,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();
 }
 function tree(x,y,s){
  oval(x+3,y,s*.45,s*.14,'#213d3077');
  shape('#403e29',x-2,y,x,y-s,x+2,y);
  for(const k of [.1,.32,.5]){
   const r=s*(.4-k*.36),v=y-s*k;
   shape('#214b3d',x-r,v,x,v-s*.55,x+r,v);
   shape('#527448',x-r,v,x,v-s*.55,x-1,v-s*.1);
  }
 }
 function peak(x,y,s){
  shape('#807857',x-s,y,x,y-s,x+s,y);
  shape('#525b4e',x,y-s,x+s,y,x+s*.2,y-s*.12);
  shape('#c8b78a',x-s,y,x,y-s,x-s*.32,y-s*.3);
  shape('#f4e8c9',x-s*.45,y-s*.55,x,y-s,x+s*.37,y-s*.63,x+s*.09,y-s*.74,x,y-s*.55,x-s*.13,y-s*.71);
 }
 ctx.fillStyle='#92aa5b';ctx.fillRect(0,0,w,h);
 for(let i=0;i<Math.min(2000,w*h/4700);i++){
  const x=random()*w,y=random()*h,r=60+random()*160;
  const wash=ctx.createRadialGradient(x,y,0,x,y,r);
  wash.addColorStop(0,random()>.47?'#395f4666':'#f4d99366');wash.addColorStop(1,'#83994f00');
  ctx.fillStyle=wash;ctx.fillRect(x-r,y-r,2*r,2*r);
 }
 for(let i=0;i<Math.min(100000,w*h/28);i++){
  ctx.fillStyle=random()>.5?'#fce8b338':'#253b3021';
  ctx.fillRect(random()*w,random()*h,random()*5,1.6);
 }

 // Shared edges on adjoining cells keep the banks and track continuous.
 const water=new Path2D(),road=new Path2D();
 const bridges=[];
 mapTerrain.forEach((kind,i)=>{
  const cx=col(i),cy=row(i),x=cx*100+50,y=cy*100+50;
  const same=(dx,dy,t)=>mapTerrain[cellAt(cx+dx,cy+dy)]===t;
  if(kind==='plain'||kind==='road'){
   for(let k=0;k<13;k++){
    const u=x+random()*94-47,v=y+random()*94-47;
    shape('#577c39aa',u,v,u-4,v-7,u+1,v-2,u+4,v-9,u+3,v);
    if(k%5===0)oval(u+3,v-6,2,1.6,'#ffe599');
   }
  }
  if(kind!=='water'&&kind!=='road')return;
  const line=kind==='water'?water:road;
  line.moveTo(x-2,y);line.lineTo(x+2,y);
  for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){
   if(!same(dx,dy,kind)||dy&&dx&&(kind==='road'||same(dx,0,kind)||same(0,dy,kind)))continue;
   line.moveTo(x,y);
   const k=(random()-.5)*(kind==='water'?44:26);
   line.quadraticCurveTo(x+dx*50+dy*k,y+dy*50+dx*k,x+dx*100,y+dy*100);
  }
  if(kind==='road'&&same(-1,0,'water')&&(same(1,0,'water')||same(1,1,'water')||same(1,-1,'water'))){
   water.moveTo(x-100,y);water.lineTo(x+100,y+(same(1,0,'water')?0:same(1,1,'water')?100:-100));bridges.push([x,y]);
  }
 });
 ctx.lineCap='round';ctx.lineJoin='round';
 for(const [path,layers] of [[road,[[30,'#846135'],[26,'#ba9458'],[17,'#e1bc79'],[5,'#c39e61']]], [water,[[99,'#608546'],[90,'#c6bd80'],[78,'#91d8c8'],[69,'#449aa8'],[49,'#307c94'],[27,'#327695']]]]){
  for(const [width,color] of layers){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(path)}
 }
 for(const [x,y] of bridges){
  for(let i=-48;i<=48;i+=8){
   ctx.fillStyle='#553b27';ctx.fillRect(x-23,y+i,46,8);
   ctx.fillStyle='#c88d51';ctx.fillRect(x-21,y+i,42,6);
  }
  ctx.fillStyle='#735235';for(const d of [-18,16])ctx.fillRect(x+d,y-50,4,106);
 }
 mapTerrain.forEach((kind,i)=>{
  const x=col(i)*100,y=row(i)*100;
  if(kind==='water')for(let k=0;k<12;k++)oval(x+25+random()*50,y+27+random()*46,random()*10,1.4,'#e0f8e986');
  if(kind==='mountain'){peak(x+30,y+65,39);peak(x+64,y+91,56)}
  if(kind==='plain'&&i%13===1){
   ctx.save();ctx.translate(x+50,y+50);ctx.rotate(-.18);
   for(let k=0;k<9;k++){ctx.fillStyle=k%2?'#c59242':'#ebc36f';ctx.fillRect(-35+k*8,-26,8,54)}
   ctx.restore();
  }
  if(kind==='forest'){
   oval(x+50,y+50,58,49,'#31533399');
   for(let j=0;j<20;j++){
    const u=x+random()*91+4,v=y+26+j*3.7;
    if(j%3)tree(u,v,32+random()*30);
    else{
     ctx.fillStyle='#604929';ctx.fillRect(u-3,v-33,6,33);
     oval(u,v-25,21,20,'#234e37');oval(u-4,v-31,18,16,'#427437');oval(u-8,v-36,12,10,'#719b42');
    }
   }
  }
 });
}
function layoutAtlas(){
 const box=$('mapCanvas');
 box.style.aspectRatio=WORLD_W+'/'+WORLD_H;
 $('mapWorld').classList.toggle('mini',mapZoom<.58);
 $('mapWorld').style.setProperty('--pin',Math.min(2.35,Math.max(.68,(mapZoom < .58 ? .78 : 1)/mapZoom)));
 const x=box.clientWidth-WORLD_W*mapZoom,y=box.clientHeight-WORLD_H*mapZoom;
 mapPanX=x>=0?x/2:Math.min(0,Math.max(x,mapPanX));
 mapPanY=y>=0?y/2:Math.min(0,Math.max(y,mapPanY));
}
function centerHero(){
 const p=getNode(state.playerPos);if(!p)return;
 mapZoom=Math.max($('mapCanvas').clientWidth<560?.54:.645,Math.min($('mapCanvas').clientWidth/WORLD_W,$('mapCanvas').clientHeight/WORLD_H));
 mapPanX=$('mapCanvas').clientWidth/2-p.x*WORLD_W/100*mapZoom;
 mapPanY=$('mapCanvas').clientHeight/2-p.y*WORLD_H/100*mapZoom;
 applyMapTransform();
}
$('locate').onclick=centerHero;
$('kingdomTab').onclick=()=>$('kingdomDialog').showModal();
$('closeKingdoms').onclick=()=>$('kingdomDialog').close();
$('resume').onclick=loadGame;
$('mapHelp').onclick=()=>$('guide').showModal();
$('closeGuide').onclick=()=>$('guide').close();
document.addEventListener('click',e=>{
 const menu=$('menu');
 if(!menu.contains(e.target)||e.target.closest('button'))menu.open=false;
});

$('exitEditor').onclick=toggleEditor;

