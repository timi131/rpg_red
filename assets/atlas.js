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
 mapTerrain.forEach((kind,i)=>{
  const x=i%GRID_COLS*100,y=Math.floor(i/GRID_COLS)*100;
  if(kind==='mountain'){peak(x+32,y+64,32);peak(x+55,y+84,45)}
  if(kind==='road'){
   ctx.strokeStyle='#eed29a';ctx.lineWidth=17;ctx.lineCap='round';
   ctx.beginPath();ctx.moveTo(x+48,y+50);ctx.lineTo(x+52,y+50);
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const j=cellAt(col(i)+dx,row(i)+dy);
    if(mapTerrain[j]==='road'){ctx.moveTo(x+50,y+50);ctx.lineTo(x+50+dx*50,y+50+dy*50)}
   }
   ctx.stroke();
  }
  if(kind==='plain'&&i%13===1){
   for(let k=0;k<9;k++){ctx.fillStyle=k%2?'#c59242':'#ebc36f';ctx.fillRect(x+14+k*8,y+23,8,54)}
  }
  if(kind==='forest')for(let j=0;j<12;j++)tree(x+10+random()*80,y+30+j*6,28);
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
 mapZoom=Math.max($('mapCanvas').clientWidth<560?.52:.75,Math.min($('mapCanvas').clientWidth/WORLD_W,$('mapCanvas').clientHeight/WORLD_H));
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
