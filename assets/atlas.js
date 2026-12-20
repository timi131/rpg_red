// Local map artwork. Seeded details stay fixed between turns.
function paintAtlas(){
 const canvas=$('atlas');
 const key=[WORLD_W,WORLD_H,mapTerrain.join(','),currentMapName].join('/');
 if(canvas.dataset.key===key)return;
 canvas.dataset.key=key;
 const w=canvas.width=WORLD_W,h=canvas.height=WORLD_H;
 const ctx=canvas.getContext('2d');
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
 ctx.fillStyle='#a5ac70';ctx.fillRect(0,0,w,h);
 for(let i=0;i<w*h/4700;i++){
  const x=random()*w,y=random()*h,r=60+random()*160;
  const wash=ctx.createRadialGradient(x,y,0,x,y,r);
  wash.addColorStop(0,random()>.47?'#395f4666':'#f4d99366');wash.addColorStop(1,'transparent');
  ctx.fillStyle=wash;ctx.fillRect(x-r,y-r,2*r,2*r);
 }
 for(let i=0;i<w*h/28;i++){
  ctx.fillStyle=random()>.5?'#fce8b338':'#253b3021';
  ctx.fillRect(random()*w,random()*h,random()*5,1.6);
 }
 const original=currentMapName==='Белый Кряж'&&w===1400&&h===900;
 if(original){
  for(const [x,y] of [[120,135],[510,820],[940,385],[1320,805],[820,65],[35,755],[1250,310]]){
   for(let j=0;j<55;j++)tree(x+(random()-.5)*210,y+j*2,15+random()*28);
  }
  for(const [x,y] of [[360,70],[970,560],[1120,110]]){
   for(let j=0;j<8;j++)peak(x+(random()-.5)*210,y+j*10,32+random()*51);
  }
  for(let i=0;i<4;i++){
   ctx.save();ctx.translate(210+i*40,315-i*8);ctx.rotate(-.23);
   ctx.fillStyle='#caa254';ctx.fillRect(0,0,36,68);
   ctx.fillStyle='#eed388';for(let j=0;j<36;j+=6)ctx.fillRect(j,0,2,68);ctx.restore();
  }
 }
 mapTerrain.forEach((kind,i)=>{
  const x=i%GRID_COLS*100,y=Math.floor(i/GRID_COLS)*100;
  if(kind==='mountain')peak(x+50,y+85,50);
  if(kind==='forest')for(let j=0;j<12;j++)tree(x+10+random()*80,y+30+j*6,28);
 });
}
function drawRoutes(){
 const svg=$('mapLines');svg.replaceChildren();
 svg.setAttribute('viewBox','0 0 '+WORLD_W+' '+WORLD_H);
 function path(cls,d){
  const p=document.createElementNS(svg.namespaceURI,'path');
  p.setAttribute('class',cls);p.setAttribute('d',d);svg.append(p);
 }
 if(currentMapName==='Белый Кряж'&&WORLD_W===1400&&WORLD_H===900){
  const river='M-20 460 C300 320 420 655 690 493 S1050 290 1420 520';
  path('bank',river);path('river',river);path('stream',river);
 }
 const seen=new Set();
 for(const a of NODES)for(const id of a.links||[]){
  const b=getNode(id),key=[a.id,id].sort().join('|');
  if(!b||seen.has(key))continue;
  seen.add(key);
  const x=a.x*WORLD_W/100,y=a.y*WORLD_H/100,u=b.x*WORLD_W/100,v=b.y*WORLD_H/100;
  const d='M'+x+' '+y+' Q'+((x+u)/2+(v-y)*.105)+' '+((y+v)/2-(u-x)*.105)+' '+u+' '+v;
  const near=!editorMode&&state.moves>0&&((a.id===state.playerPos&&canMoveTo(id))||(id===state.playerPos&&canMoveTo(a.id)));
  path('track'+(near?' near':''),d);
  path('trail'+(near?' near':''),d);
 }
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
 mapZoom=Math.max(.87,Math.min($('mapCanvas').clientWidth/WORLD_W,$('mapCanvas').clientHeight/WORLD_H));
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
