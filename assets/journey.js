// Adventure map: one logical square is 100 world pixels.
const costs={plain:2,road:1,swamp:4,snow:3,cave:3};
function terrainCost(i,known){const t=mapTerrain[i];return (t==='water'&&known&&state.roster[state.activeIndex].ship?2:costs[t])+(known&&state.weather==='Дождь'&&t==='swamp'?1:0)}
const daily=id=>{
 const r=state?.roster.find(x=>x.id===id);
 return (id==='shoroh'?16:14)+(r?modifiers(r).stride:0);
};
const col=i=>i%GRID_COLS,row=i=>Math.floor(i/GRID_COLS);
const cellAt=(x,y)=>x<0||x>=GRID_COLS||y<0||y>=GRID_ROWS?-1:y*GRID_COLS+x;
const square=n=>cellAt(clamp(Math.floor(n.x*GRID_COLS/100),0,GRID_COLS-1),clamp(Math.floor(n.y*GRID_ROWS/100),0,GRID_ROWS-1));
const center=i=>({x:(col(i)+.5)*100/GRID_COLS,y:(row(i)+.5)*100/GRID_ROWS});
const here=()=>square(getNode(state.playerPos));
const landmark=i=>NODES.find(n=>square(n)===i);
const traversable=i=>i>=0&&Number.isFinite(costs[mapTerrain[i]]);
let plan=null;
function fieldNode(id){
 if(!/^@\d+$/.test(id))return;
 const i=Number(id.slice(1));
 return {...center(i),id,name:TERRAIN[mapTerrain[i]]?.label+' · '+(col(i)+1)+', '+(row(i)+1),type:'field'};
}
function ridgeTerrain(x,y){
 if(x===21&&y>=3&&y<=6||x===5&&y>=12&&y<=15)return 'road';
 if(y===9+Math.round(1.6*Math.sin(x/3))&&![3,8,13,19,24].includes(x))return 'water';
 if((y===12&&x>=3&&x<=13)||(x===3&&y>=6&&y<=12)||(x===8&&y>=7&&y<=12)||(y===4&&x>=9&&x<=23))return 'road';
 if((x+y*3)%17===0||((x-6)**2+(y-15)**2<5)||((x-20)**2+(y-6)**2<7))return 'forest';
 if(y===1&&x<10||x===17&&y>8&&y<15||y===16&&x>19)return 'mountain';
 if(y<=2)return 'snow';
 if((x-11)**2+(y-8)**2<6)return 'swamp';
 return 'plain';
}
function whiteRidge(){
 setMapDimensions(28,18);
 mapTerrain=Array.from({length:504},(_,i)=>ridgeTerrain(col(i),row(i)));
}
function settleMap(connect=false){
 const used=new Set();
 for(const n of NODES){
  let i=square(n);
  if(used.has(i)){
   const origin=i;
   const dist=k=>(col(k)-col(origin))**2+(row(k)-row(origin))**2;
   i=mapTerrain.map((_,j)=>j).filter(j=>!used.has(j)).sort((a,b)=>dist(a)-dist(b))[0];
  }
  if(i===undefined)throw Error('Для всех объектов не хватает клеток.');
  used.add(i);Object.assign(n,center(i));
  if(!traversable(i))mapTerrain[i]='plain';
 }
 // Only generated worlds: bridge isolated islands to their nearest connected neighbour.
 if(connect){
  const linked=[square(NODES[0])];
  for(const n of NODES.slice(1)){
   const i=square(n);
   const dist=j=>Math.abs(col(j)-col(i))+Math.abs(row(j)-row(i));
   let j=linked.slice().sort((a,b)=>dist(a)-dist(b))[0];
   if(!findPath(j,i,false)){
    while(j!==i){
     j+=col(j)!==col(i)?Math.sign(col(i)-col(j)):GRID_COLS*Math.sign(row(i)-row(j));
     if(!traversable(j))mapTerrain[j]='road';
    }
   }
   linked.push(i);
  }
 }
}
function startJourney(fresh){
 plan=null;actionNode=null;
 if(fresh||state.explored?.length!==mapTerrain.length){
  state.explored=mapTerrain.map(()=>false);
  for(const r of state.roster){r.points=daily(r.id);delete r.goal}
  state.moves=daily(state.hero);
 }
}
function uncover(i,r=state.roster[state.activeIndex]){
 const radius=8+modifiers(r).sight;
 for(let y=-radius;y<=radius;y++)for(let x=-radius;x<=radius;x++){
  const j=cellAt(col(i)+x,row(i)+y);
  if(j>=0&&x*x+y*y<=radius*radius)state.explored[j]=true;
 }
}
// A* with diagonal corner checks and terrain-dependent entry costs.
function findPath(from,to,known=true){
 if(!Number.isFinite(terrainCost(to,known)))return null;
 const queue=[[from,0]],dist=mapTerrain.map(()=>Infinity),prev=[];
 const score=(i,d)=>d+Math.max(Math.abs(col(i)-col(to)),Math.abs(row(i)-row(to)));
 function push(v){let i=queue.length;queue.push(v);while(i){const p=(i-1)>>1;if(queue[p][1]<=v[1])break;queue[i]=queue[p];i=p}queue[i]=v}
 function pop(){const a=queue[0],z=queue.pop();if(queue.length){let i=0;while(i*2+1<queue.length){let j=i*2+1;if(j+1<queue.length&&queue[j+1][1]<queue[j][1])j++;if(queue[j][1]>=z[1])break;queue[i]=queue[j];i=j}queue[i]=z}return a}
 queue[0][1]=score(from,0);
 dist[from]=0;
 while(queue.length){
  const [i,priority]=pop();if(priority!==score(i,dist[i]))continue;
  if(i===to){
   const steps=[];
   for(let j=i;j!==from;j=prev[j])steps.push({i:j,total:dist[j]});
   return steps.reverse();
  }
  if(known&&i!==from){
   const n=landmark(i),d=n&&state.nodes[n.id];
   if(hostileCommanderAt(i)||d&&((!d.owner&&d.guard>0)||(d.owner&&!isPlayerOwner(d.owner)&&diplomacyCanAttack(state.playerKingdomId,d.owner))))continue;
  }
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   const x=col(i),y=row(i),j=cellAt(x+dx,y+dy);
   if(!Number.isFinite(terrainCost(j,known))||known&&!state.explored[j])continue;
   if(dx&&dy&&(!Number.isFinite(terrainCost(cellAt(x+dx,y),known))||!Number.isFinite(terrainCost(cellAt(x,y+dy),known))))continue;
   const entry=terrainCost(j,known);
   const onRoad=mapTerrain[i]==='road'&&mapTerrain[j]==='road';
   const value=dist[i]+entry+(dx&&dy&&!onRoad?Math.max(1,Math.floor(entry/2)):0);
   if(value<dist[j]){prev[j]=i;dist[j]=value;push([j,score(j,value)])}
  }
 }
 return null;
}
function routeButton(title,fn,primary=false){
 const b=document.createElement('button');b.textContent=title;b.onclick=fn;
 if(primary)b.className='primary';
 $('actionButtons').append(b);
}
function inspectCell(i,allowTravel=true){
 if(editorMode||i<0||state.won||state.lost)return;
 if(allowTravel&&plan?.goal===i&&plan.steps[0]?.total<=state.moves){travel();return}
 plan=null;actionNode=null;
 const r=state.roster[state.activeIndex];
 delete r.goal;
 if(i===here()){actionNode=landmark(i)?.id||null;render();return}
 const visible=state.explored[i],n=visible&&landmark(i);
 const steps=visible&&findPath(here(),i);
 $('actionButtons').replaceChildren();
 $('actionTitle').textContent=visible?(n?.name||fieldNode('@'+i).name):'Неизведанные земли';
 if(!steps){
  $('actionText').textContent=!visible?'Подойди ближе, чтобы разведать эти земли.':!traversable(i)?'Здесь нельзя пройти. Выбери другую клетку.':'Путь закрыт. Разведай обход или победи охрану.';
 }else{
  plan={goal:i,steps};r.goal=i;
  const total=steps.at(-1).total;
  $('actionText').textContent=(n&&state.nodes[n.id].guard?'Охрана · '+state.nodes[n.id].guard+'   ':'')+'Путь · '+total+' очк.   Осталось · '+state.moves+'. '+(total>state.moves?'Серые метки — на следующие дни.':'');
  if(steps[0].total<=state.moves)routeButton(total<=state.moves?'Идти':'Идти до привала',travel,true);
  else $('actionText').textContent+=' Заверши день для продолжения.';
 }
 if(n?.type==='town'&&isPlayerOwner(state.nodes[n.id]?.owner))routeButton('Открыть город',()=>openCity(n.id));
 routeButton('Отмена',()=>{plan=null;delete r.goal;render()});
 drawRoutes();
}
let marching=false;
const shortMotion=()=>motionReduced();
async function travel(){
 if(!plan||marching||battle||!state)return;
 const {steps,goal}=plan;
 const today=steps.filter(s=>s.total<=state.moves);
 if(!today.length)return;
 let last={i:here(),total:0},n=landmark(last.i);
 const token=$('heroToken'),r=state.roster[state.activeIndex];
 marching=true;
 $('gameScreen').inert=true;$('gameTools').inert=true;
 token.classList.add('traveller','walking');
 $('actionButtons').replaceChildren();
 $('actionTitle').textContent='В пути';
 try{
  let spent=0;
  for(const step of today){
   const a=center(here()),b=center(step.i);
   r.facing=riderDirection(col(step.i)-col(here()),row(step.i)-row(here()),r.facing);
   riderSprite(token,riderRace(),r.facing,state.hero);
   token.classList.toggle('west',b.x<a.x);
   const duration=shortMotion()?0:(a.x!==b.x&&a.y!==b.y?360:270);
   const start=performance.now(),ox=mapPanX,oy=mapPanY;
   const focus=mapFocus(b),tx=focus.x,ty=focus.y;
   await new Promise((done,fail)=>{
    let finished=false,timer;
    function frame(t){
     if(finished)return;
     try{
     const f=duration&&!shortMotion()?Math.min(1,Math.max(0,(t-start)/duration)):1;
     token.style.left=(a.x+(b.x-a.x)*f)+'%';token.style.top=(a.y+(b.y-a.y)*f)+'%';
     mapPanX=ox+(tx-ox)*f;mapPanY=oy+(ty-oy)*f;
     applyMapTransform();
     if(f===1){finished=true;if(timer!=null)clearTimeout(timer);done()}else requestAnimationFrame(frame);
     }catch(error){finished=true;if(timer!=null)clearTimeout(timer);fail(error)}
    }
    if(!duration)frame(start);else{timer=setTimeout(()=>frame(start+duration),duration+500);if(!finished)requestAnimationFrame(frame)}
   });
   state.playerPos=landmark(step.i)?.id||'@'+step.i;
   state.moves-=step.total-spent;spent=step.total;
   r.pos=state.playerPos;r.points=state.moves;last=step;n=landmark(step.i);
   uncover(step.i);
   plan.steps=steps.filter(s=>s.total>spent).map(s=>({i:s.i,total:s.total-spent}));
   $('mapStatus').textContent='Движение · '+state.moves+' / '+daily(state.hero);
   $('actionText').textContent=getNode(state.playerPos).name+' · осталось '+state.moves+' очк.';
   drawRoutes();
   if(hostileCommanderAt(step.i)){last=step;n=landmark(step.i);break}
  }
  if(last.i===goal)delete r.goal;
  actionNode=n?.id||null;
  log('Переход · '+getNode(state.playerPos).name+' (−'+last.total+' очк.)');
 }catch(error){console.warn('Georgrand: travel interrupted',error);showToast('Переход прерван. Выбери путь ещё раз.');plan=null;delete r.goal;actionNode=landmark(here())?.id||null}
 finally{
  token.classList.remove('walking','west');marching=false;
  $('gameScreen').inert=false;$('gameTools').inert=false;
  render();followHero();encounterEnemy();
 }
}
function followHero(){
 const p=getNode(state.playerPos);
 const focus=mapFocus(p);mapPanX=focus.x;mapPanY=focus.y;
 applyMapTransform();
}
function tapMap(e){
 const box=$('mapCanvas').getBoundingClientRect(),p=mapScreenToWorld(e.clientX-box.left,e.clientY-box.top);
 const i=cellAt(Math.floor(p.x/100),Math.floor(p.y/100));if(editorMode&&!editorPanMode&&i>=0)editorCellClick(i);else inspectCell(i);
}
function drawRoutes(){
 const canvas=$('fog');
 const scale=Math.max(1,Math.ceil(Math.max(WORLD_W,WORLD_H)/(window.georgrandLite?1100:2400))),w=Math.ceil(WORLD_W/scale),h=Math.ceil(WORLD_H/scale);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;canvas.style.width=WORLD_W+'px';canvas.style.height=WORLD_H+'px'}
 const ctx=canvas.getContext('2d');if(!ctx){$('mapWorld').classList.add('simple-terrain');return}
 ctx.setTransform(1/scale,0,0,1/scale,0,0);ctx.clearRect(0,0,WORLD_W,WORLD_H);
 if(editorMode)return;
 if(window.georgrandLite||typeof Path2D==='undefined'){
  ctx.fillStyle='#172522';
  for(let i=0;i<mapTerrain.length;i++)if(!state.explored[i])ctx.fillRect(col(i)*100,row(i)*100,101,101);
 }else{
 const hidden=new Path2D();
 for(let i=0;i<mapTerrain.length;i++)if(!state.explored[i])hidden.rect(col(i)*100,row(i)*100,100,100);
 ctx.save();ctx.shadowColor='#172623de';ctx.shadowBlur=15/scale;ctx.fillStyle='#172522';ctx.fill(hidden);ctx.restore();
 // A subtle cloudy texture in the unexplored region, not a chessboard.
 ctx.save();ctx.clip(hidden);
 for(let y=0;y<WORLD_H;y+=460)for(let x=0;x<WORLD_W;x+=460){
  const seed=Math.floor(x/460)+Math.floor(y/460)*91,rx=x+mapRand(seed,16)*460,ry=y+mapRand(seed,17)*460;
  const g=ctx.createRadialGradient(rx,ry,0,rx,ry,280);g.addColorStop(0,'#50645623');g.addColorStop(1,'#50645600');
  ctx.fillStyle=g;ctx.fillRect(rx-280,ry-280,560,560);
 }
 ctx.restore();
 }
 if(plan)for(const {i,total} of plan.steps){
  const x=col(i)*100+50,y=row(i)*100+50;
  ctx.strokeStyle='#302b20';ctx.lineWidth=3;
  ctx.fillStyle=total<=state.moves?'#dbbd71':'#b0b3a5';
  ctx.beginPath();ctx.arc(x,y,i===plan.goal?25:8,0,Math.PI*2);ctx.fill();ctx.stroke();
 }
 miniMap();
}
function miniMap(){
 if(!state?.explored||editorMode)return;
 const m=$('miniMap'),ctx=m.getContext('2d'),w=m.width/GRID_COLS,h=m.height/GRID_ROWS;if(!ctx)return;
 const colors=currentStoryMap()?.palette||{water:'#528fa5',forest:'#255642',mountain:'#806f60',road:'#e7ca82',swamp:'#617448',plain:'#9fa96d',snow:'#dde0d7',cave:'#59606e'};
 const borders=state.showTerritory!==false?territoryOwners():[];
 mapTerrain.forEach((t,i)=>{
  ctx.fillStyle=state.explored[i]?colors[t]:'#081b20';
  ctx.fillRect(col(i)*w,row(i)*h,w+1,h+1);
  if(state.explored[i]&&borders[i]){ctx.globalAlpha=.42;ctx.fillStyle=kingdomColor(borders[i]);ctx.fillRect(col(i)*w,row(i)*h,w+1,h+1);ctx.globalAlpha=1}
 });
 for(const n of NODES)if(state.explored[square(n)]){
  ctx.fillStyle=state.nodes[n.id]?.owner?kingdomColor(state.nodes[n.id].owner):'#766f5d';ctx.fillRect(n.x*m.width/100-3,n.y*m.height/100-3,6,6);
 }
 ctx.lineWidth=2;ctx.strokeStyle='#fff5d8';
 const box=$('mapCanvas');
 ctx.beginPath();
 for(const [x,y,index] of [[0,0,0],[box.clientWidth,0,1],[box.clientWidth,box.clientHeight,2],[0,box.clientHeight,3]]){
  const p=mapScreenToWorld(x,y);if(index===0)ctx.moveTo(p.x*w/100,p.y*h/100);else ctx.lineTo(p.x*w/100,p.y*h/100);
 }
 ctx.closePath();ctx.stroke();
 ctx.fillStyle=kingdomColor(state.playerKingdomId);ctx.fillRect(col(here())*w-2,row(here())*h-2,w+4,h+4);
}
$('miniMap').onclick=e=>{
 const r=e.currentTarget.getBoundingClientRect();
 const focus=mapFocus({x:(e.clientX-r.left)/r.width*100,y:(e.clientY-r.top)/r.height*100});mapPanX=focus.x;mapPanY=focus.y;
 applyMapTransform();
};

