// assets/journey.js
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
// Dijkstra with diagonal corner checks and terrain-dependent entry costs.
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
   if(d&&((!d.owner&&d.guard>0)||(d.owner&&!isPlayerOwner(d.owner)&&diplomacyCanAttack(state.playerKingdomId,d.owner))))continue;
  }
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   const x=col(i),y=row(i),j=cellAt(x+dx,y+dy);
   if(!Number.isFinite(terrainCost(j,known))||known&&!state.explored[j])continue;
   if(dx&&dy&&(!Number.isFinite(terrainCost(cellAt(x+dx,y),known))||!Number.isFinite(terrainCost(cellAt(x,y+dy),known))))continue;
   const value=dist[i]+terrainCost(j,known)+(dx&&dy?1:0);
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


// assets/town-art.js
// Golden Vale, a layered vector stage. Each site grows independently.
function skyline(city){
 const race=city.race,p=PEOPLES[race];
 let seed=121+race*13;
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
 const group=(x,y,s,markup)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+markup+'</g>';
 const path=(d,color)=>'<path d="'+d+'" fill="'+color+'"/>';
 const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const banner='<path d="M0 0V-46" stroke="#68442e" stroke-width="3"/><path fill="#ae3530" d="M1-45Q17-51 36-41L26-36 37-26Q18-36 1-27Z"/><path fill="#ffdf78" d="M7-37l5-6 6 6-6 5Z"/>';
 function home(roof='#ad4a30',stone='#f4cb8a'){
  return rect(-35,-49,70,50,stone)+path('M-35-49H35V-39L-35-30Z','#c49463')+rect(14,-50,21,51,'#ae7454')+
   path(['M-44-45L-18-78H21L44-45Z','M-43-45Q-8-51 0-100Q13-54 44-45Z','M-46-45Q-34-90 31-89L22-77Q45-70 45-45Z','M-43-45V-62H-30V-74H27V-62H43V-45Z','M-42-45L-39-84 -18-67 0-94 21-68 38-80 43-45Z','M-42-45Q-48-69 1-88Q46-69 42-45Z'][race],roof)+
   rect(-39,-47,78,5,p.color)+rect(-15,-23,12,24,'#5c3734')+
   repeat(3,i=>rect(-29+24*i,-33,7,11,'#604136')+rect(-28+24*i,-31,4,7,'#ffdb72'));
 }
 function spire(h,c,flag=false){
  return rect(-19,-h,38,h,'#f2d3a2')+rect(3,-h,16,h,'#b68b6b')+
   rect(-22,-h,44,7,'#72505a')+rect(-21,-h-4,42,6,'#efbc7b')+
   group(0,-h,1,path(roofStyle(race),c))+
   repeat(Math.floor(h/31),i=>rect(-9,-h+14+i*29,7,14,'#463842')+rect(-8,-h+16+i*29,4,10,'#ffcd67'))+
   (flag?group(0,-h-54,.75,banner):'');
 }
 const tree=()=>'<path fill="#573e2e" d="M-3 0L0-45 4 0Z"/><path fill="#163f38" d="M-24-7L0-78 26-7Z"/><path fill="#326341" d="M-20-26L0-78 20-26Z"/><path fill="#728442" d="M-12-42L0-78 2-43Z"/>';
 let art=`<svg viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#447794"/><stop offset=".32" stop-color="#ffd896"/><stop offset=".52" stop-color="#ffb575"/></linearGradient>
 <linearGradient id="vale" x2=".1" y2="1"><stop stop-color="#c2b865"/><stop offset="1" stop-color="#386449"/></linearGradient>
 <radialGradient id="sun"><stop stop-color="#fffce1"/><stop offset="1" stop-color="#ffdb9100"/></radialGradient>
 </defs><rect width="1000" height="500" fill="url(#sky)"/>
 <circle cx="707" cy="95" r="176" fill="url(#sun)"/><circle cx="707" cy="95" r="41" fill="#fff4cd"/>
 <path d="M0 80Q56 44 85 63Q124 28 179 78L332 96H0ZM795 65Q849 20 910 42L1000 22V75Z" fill="#fff2ce78"/>
 <path fill="#998792" d="M0 91L60 114 175 38 320 141 403 67 549 139 625 110 701 167 825 79 871 105 920 53 1000 128V285H0Z"/>
 <path fill="#ffedce" d="M110 81L175 38 234 80 181 60 159 81 163 60ZM350 114L403 67 480 105 407 89 393 103 396 82ZM886 91L920 53 974 103 922 70Z"/>
 <path fill="#486777" d="M0 104L90 161 203 110 329 194 504 139 715 200 900 120 1000 88V300H0Z"/>
 ${backdrop(race)}
 <path d="M0 148L255 225 476 176 761 239 1000 127V381H0Z" fill="#315952"/>
 <path fill="url(#vale)" d="M0 203Q241 258 491 187Q644 224 1000 187V500H0Z"/>
 <path fill="#4c9093" stroke="#cac27e" stroke-width="7" d="M1000 310C663 352 1047 425 594 500H803C1085 421 817 382 1000 347"/>
 `;
 art+=repeat(85,()=>group(rnd()*1000,205+rnd()*54,.23+rnd()*.6,tree()));
 art+=repeat(39,()=>group(rnd()*950,234+rnd()*74,.28+rnd()*.43,home(rnd()>.5?'#8e3d29':'#486179')));
 art+=repeat(140,()=>rect(rnd()*1000,320+rnd()*179,2+rnd()*8,2,'#e3d87566'));
 for(const d of ['M505 196Q425 302 502 406L450 516','M141 300Q345 350 478 302T826 261','M276 211L329 323 187 429','M765 445L703 327 499 388']){
  art+='<path d="'+d+'" stroke="#91794c" stroke-width="21" fill="none"/><path d="'+d+'" stroke="#d7b376" stroke-width="15" fill="none"/>';
 }
 const teal=p.roof,red=p.color;
 const structures={
  elite:group(0,0,.78,citySilhouette(race))+group(0,0,1,home(teal,p.stone))+group(-42,-134,.84,creature(race*3+2).replace('<svg ','<svg width="100" height="100" ')),
  hall:citySilhouette(race)+group(0,-12,1,spire(105,teal,race===0))+group(-49,0,.86,spire(86,teal))+group(48,0,.89,spire(93,teal))+group(0,0,1.12,home(teal))+
   (city.level.hall>1?group(-81,4,.67,spire(105,teal,true))+group(81,4,.67,spire(105,teal,true)):''),
  inn:group(20,-7,1.12,home())+group(-28,0,.84,home())+rect(-37,-23,15,15,'#ffd672'),
  barracks:group(-16,0,1.25,home(teal))+group(42,0,.73,spire(65,red,true))+group(-59,0,.71,spire(65,red)),
  market:repeat(3,i=>group((i-1)*48,i===1?4:-12,.88,rect(-24,-32,48,32,'#8c492e')+repeat(6,k=>rect(-27+k*9,-48,9,21,k%2?'#eee0a5':'#bc4136'))+rect(-21,-20,42,10,'#efab3c'))),
  archery:group(-30,0,.8,spire(89,'#3a7654',true))+group(12,0,.8,home('#43794c'))+'<circle cx="44" cy="-28" r="21" fill="#fff1c7" stroke="#8d2e26" stroke-width="5"/><circle cx="44" cy="-28" r="9" fill="#bc403a"/>',
  guild:group(0,0,1,spire(113,'#614a87'))+group(-34,0,.68,spire(68,'#765591'))+group(33,0,.68,spire(68,'#765591'))+'<circle cx="0" cy="-169" r="10" fill="#9affff" stroke="#ffe9a4" stroke-width="4"/>',
  forge:rect(-42,-104,21,96,'#744638')+group(6,0,1.13,home('#563e44'))+path('M-16 0V-22Q-2-42 13-22V0Z','#ff8b31'),
  wall:rect(-142,-48,284,48,'#b6977a')+repeat(18,k=>rect(-142+k*16,-60,10,14,'#dac39b'))+group(-51,0,.9,spire(65,teal,true))+group(51,0,.9,spire(65,teal,true))+path('M-22 0V-33Q0-61 22-33V0Z','#392f30')
 };
 for(const [id,b] of Object.entries(SITES).sort((a,b)=>a[1].y-b[1].y)){
  const built=city.level[id];
  const plot='<path d="M-63-19L-25-37 64-28 59 3 -23 8Z" fill="#a78b59" stroke="#f5d791" stroke-width="3" stroke-dasharray="8 5"/>'+rect(-24,-18,51,7,'#654529')+rect(-12,-28,53,7,'#89592c');
  art+=group(b.x,b.y,1,'<ellipse cy="-4" rx="76" ry="15" fill="#172b275a"/>'+(built?structures[id]:plot));
 }
 art+=repeat(34,i=>group(i%2?rnd()*88:1000-rnd()*85,310+rnd()*210,.7+rnd(),tree()));
 return (art+'</svg>').replaceAll('#447794',p.sky).replaceAll('#386449',p.land).replaceAll('#f2d3a2',p.stone).replaceAll('#f4cb8a',p.stone).replaceAll('#c2b865',race?p.land:'#c2b865').replaceAll('#ffd896',race===1?'#855e9f':race===4?'#ec7542':'#ffd896').replaceAll('#ad4a30',p.roof);
}


// Illustrated city stage; art is decorative and never changes the town model.
const townArtRace=['humans','noctari','elves','dwarves','ignars','marids'];
const townArtSites=['hall','inn','barracks','archery','market','guild','forge','wall','elite'];
const townSceneOrder=['archery','hall','guild','barracks','inn','market','forge','wall','elite'];
const townSiteSymbols={hall:'♜',inn:'⚑',barracks:'⚔',archery:'➶',market:'⚖',guild:'✦',forge:'⚒',wall:'▰',elite:'♛'};
function townArtPath(race){return 'assets/city-'+townArtRace[race]+'.webp?v=3.5'}
// City presentation v5.4.0: state-derived scenery; no new game/save fields.
const cityPanoramaFiles=['city-panorama-north-5.4.jpg','city-panorama-wild-5.4.jpg','city-panorama-coast-5.4.jpg'];
const cityScenePositions={
 archery:[13,19,20,37],hall:[37,13,25,43],guild:[64,18,21,38],barracks:[86,20,21,38],
 inn:[10,56,20,39],market:[30,54,20,41],forge:[50,55,20,40],wall:[70,54,20,41],elite:[89,55,20,40]
};
const cityLivingSites={hall:'lantern',inn:'lantern',barracks:'lantern',market:'lantern',forge:'smoke',guild:'arcane',elite:'arcane'};
const cityImageCache=new Map();
let cityViewMode='scene',cityBuildFlash=null;
try{cityViewMode=localStorage.getItem('gg.city.view')==='list'?'list':'scene'}catch(e){}
function cityPanoramaSpec(race){return {file:cityPanoramaFiles[Math.floor(race/2)]||cityPanoramaFiles[0],row:race%2?100:0}}
function townSiteState(city,site,key,day,funds){
 const level=city.level[key]||0;
 const price=site.prices[level-(key==='hall'||key==='barracks'?1:0)];
 const needs=price?site.requires.filter(([id,n])=>(city.level[id]||0)<n):[];
 let status='complete';
 if(price)status=needs.length?'locked':city.built===day?'tomorrow':price.some((n,i)=>n>(funds[i]||0))?'poor':'ready';
 const label=level?'Ур. '+level+(status==='ready'?' · улучшить':''):({ready:'Построить',locked:'Нужны здания',tomorrow:'Завтра',poor:'Нет ресурсов',complete:'Свободно'}[status]);
 return {level,status,label};
}
function requestCityImage(file,view,flag){
 const existing=cityImageCache.get(file);
 if(existing){view.dataset[flag]=String(existing.state==='ready');if(existing.state==='loading')existing.listeners.push({view,flag});return}
 if(typeof Image==='undefined')return;
 const rec={state:'loading',listeners:[{view,flag}]};cityImageCache.set(file,rec);
 function finish(ok){
  rec.state=ok?'ready':'failed';
  for(const entry of rec.listeners){const e=entry.view;if(e.dataset[flag+'File']===file)e.dataset[flag]=String(ok)}
  rec.listeners.length=0;
 }
 try{const img=new Image();img.onload=()=>finish(!!img.naturalWidth&&!!img.naturalHeight);img.onerror=()=>finish(false);img.src='assets/'+file}catch(e){finish(false)}
}
function applyCityViewMode(){
 const view=$('townView'),scroll=$('townScroll');
 if(view)view.dataset.view=cityViewMode;
 if(scroll)scroll.dataset.view=cityViewMode;
 for(const [id,mode] of [['citySceneMode','scene'],['cityListMode','list']]){
  const el=$(id);if(el){el.setAttribute('aria-pressed',String(cityViewMode===mode));el.classList.toggle('active',cityViewMode===mode)}
 }
 if(cityViewMode==='list'&&scroll)scroll.scrollLeft=0;
}
function setCityViewMode(mode){
 if(mode!=='scene'&&mode!=='list')return;
 cityViewMode=mode;try{localStorage.setItem('gg.city.view',mode)}catch(e){}
 applyCityViewMode();
}
function selectCitySite(key){
 chooseSite(key);
 // The action panel is often below the panorama on vertical phone screens.
 if(window.matchMedia?.('(max-width: 720px)').matches)$('townSitePanel')?.scrollIntoView?.({block:'start',behavior:motionReduced()?'auto':'smooth'});
}
function citySiteButton(key,city,sites,selected,flash){
 const race=city.race,site=sites[key],st=townSiteState(city,site,key,state.day,[state.gold,state.wood,state.crystal]);
 const btn=document.createElement('button');btn.type='button';
 btn.className='city-site '+(st.level?'built':'unbuilt')+(key===selected?' selected':'')+(key==='hall'?' city-seat':'')+(flash===key?' new-building':'');
 btn.dataset.site=key;btn.dataset.level=String(st.level);btn.dataset.buildState=st.status;
 btn.setAttribute('aria-label',site.name+(st.level?' · уровень '+st.level:' · не построено')+' · '+st.label);
 btn.setAttribute('aria-pressed',String(key===selected));
 const slot=townArtSites.indexOf(key),[x,y,w,h]=cityScenePositions[key];
 btn.style.setProperty('--sprite-x',-(slot%3)*100+'%');btn.style.setProperty('--sprite-y',-Math.floor(slot/3)*100+'%');
 btn.style.setProperty('--site-x',x+'%');btn.style.setProperty('--site-y',y+'%');btn.style.setProperty('--site-w',w+'%');btn.style.setProperty('--site-h',h+'%');
 btn.style.setProperty('--plot-x',(race%3)*50+'%');btn.style.setProperty('--plot-y',Math.floor(race/3)*100+'%');
 btn.style.setProperty('--structure-scale',String(Math.min(1.15,1+(st.level-1)*.075)));
 const life=st.level&&cityLivingSites[key]?'<span class="city-life life-'+cityLivingSites[key]+'" aria-hidden="true"></span>':'';
 btn.innerHTML='<span class="city-building"><span class="city-building-symbol" aria-hidden="true">'+townSiteSymbols[key]+'</span><span class="city-building-sprite"><img class="start-illustration city-building-art" alt="" src="'+townArtPath(race)+'"></span><span class="city-plot" aria-hidden="true"></span>'+life+'</span><span class="city-site-label"><b>'+site.name+'</b><small>'+st.label+'</small></span>';
 btn.onclick=()=>selectCitySite(key);return btn;
}
function townStage(city,sites,selected){
 const race=city.race,p=PEOPLES[race],view=$('townView'),scroll=$('townScroll');
 // Selection alone does not recreate the picture, restart ambient effects, or lose pan.
 const sceneKey=JSON.stringify([managedCityId,race,state.day,city.built,state.gold,state.wood,state.crystal,townArtSites.map(id=>city.level[id]||0)]);
 if(view.dataset.sceneKey===sceneKey&&view.children[3]){
  for(const btn of view.children[3].children){const active=btn.dataset.site===selected;btn.classList.toggle('selected',active);btn.setAttribute('aria-pressed',String(active))}
  applyCityViewMode();return;
 }
 const oldCity=view.dataset.cityId,oldPan=scroll?.scrollLeft||0;
 view.replaceChildren();view.dataset.sceneKey=sceneKey;view.dataset.cityId=managedCityId||'';view.dataset.race=townArtRace[race];
 view.style.setProperty('--city-accent',p.color);view.style.setProperty('--city-ground',p.land);
 const spec=cityPanoramaSpec(race);
 view.dataset.panoramaReadyFile=spec.file;view.dataset.plotsReadyFile='city-plots-5.4.png';
 view.style.setProperty('--panorama-row',spec.row+'%');
 const background=document.createElement('div');background.className='city-panorama';background.setAttribute('aria-hidden','true');
 const fallback=document.createElement('img');fallback.className='start-illustration city-panorama-fallback';fallback.alt='';
 fallback.src='assets/start-'+townArtRace[race]+'.webp?v=3.3';background.append(fallback);
 const art=document.createElement('div');art.className='city-panorama-art';background.append(art);view.append(background);
 const shade=document.createElement('div');shade.className='city-shade';shade.setAttribute('aria-hidden','true');view.append(shade);
 const skylineInfo=document.createElement('div');skylineInfo.className='city-stage-info';
 const total=townArtSites.filter(id=>city.level[id]>0).length;
 skylineInfo.innerHTML='<span>'+p.theme+'</span><strong>Построено '+total+' из '+townArtSites.length+'</strong>';view.append(skylineInfo);
 const grid=document.createElement('div');grid.className='city-sites';view.append(grid);
 const flash=cityBuildFlash?.city===managedCityId?cityBuildFlash.site:null;
 for(const key of townSceneOrder)grid.append(citySiteButton(key,city,sites,selected,flash));
 if(flash)cityBuildFlash=null;
 const ambient=document.createElement('div');ambient.className='city-ambient';ambient.setAttribute('aria-hidden','true');
 ambient.innerHTML='<span class="city-drift"></span><span class="city-walker walker-near"></span><span class="city-walker walker-far"></span>';
 view.append(ambient);
 requestCityImage(spec.file,view,'panoramaReady');requestCityImage('city-plots-5.4.png',view,'plotsReady');
 applyCityViewMode();
 if(scroll&&cityViewMode==='scene')scroll.scrollLeft=oldCity===managedCityId?oldPan:0;
}
function registerCityViewControls(){
 $('citySceneMode').onclick=()=>setCityViewMode('scene');
 $('cityListMode').onclick=()=>setCityViewMode('list');
 applyCityViewMode();
}

// assets/town.js
// Prices: gold, timber, crystals. Town state belongs to the map object.
const SITES={
 elite:{name:'Святилище',x:145,y:432,prices:[],text:''},
 hall:{name:'Ратуша',x:500,y:211,prices:[[180,2,0],[420,4,2]],text:'Доход города за день по уровням — 50, 100 и 200 золота.'},
 inn:{name:'Таверна',x:155,y:305,prices:[],text:'Найми местного или странствующего героя с четырьмя бойцами. В державе может быть до четырёх героев.'},
 barracks:{name:'Казармы',x:789,y:284,prices:[[150,2,0]],text:'Готовят пехоту. Улучшение увеличивает еженедельный набор с 6 до 10 бойцов.'},
 archery:{name:'Стрельбище',x:304,y:213,prices:[[90,2,0]],needs:['barracks',1],text:'Открывает наём следопытов. Каждую неделю приходят 4 стрелка.'},
 guild:{name:'Башня рун',x:889,y:176,prices:[[230,2,2]],needs:['hall',2],text:'Посетивший башню герой навсегда усиливает своё заклинание на 10 урона. Повторное обучение не складывается.'},
 market:{name:'Рынок',x:314,y:353,prices:[[60,1,0]],text:'Обмен золота на древесину и кристаллы. Лишние материалы можно продать.'},
 forge:{name:'Кузница',x:708,y:418,prices:[[140,2,1]],needs:['market',1],text:'Позволяет выковать оружие для героя. Сила его армии увеличивается на 4 навсегда.'},
 wall:{name:'Бастион',x:484,y:450,prices:[[80,3,0]],needs:['barracks',1],text:'Даёт 5 защитников сразу и ещё 2 каждую неделю. Защитников можно взять в поход.'}
};
let chosenSite='hall',managedCityId=null;
function townData(n){
 const d=state.nodes[n.id];
 if(!d.city){
  const oldWall=state.wall&&state.playerCapitalId===n.id;
  d.city={race:nation(n),level:{hall:1,inn:1,barracks:1,wall:oldWall?1:0},stock:{barracks:PEOPLES[nation(n)].growth[0],archery:0,elite:0},built:0};
  if(oldWall)d.garrison=(d.garrison||0)+5;
 }
 d.city.race=nation(n);d.city.stock.elite??=0;
 d.reserve??=[];while(d.reserve.length<d.garrison)d.reserve.push(nation(n)*3);
 if(d.reserve.length>d.garrison)d.reserve.length=d.garrison;
 for(const id of ['market','wall','guild','forge'])d.city.stock[id]??=growth(d.city,id);
 return d.city;
}
function atTown(){
 const n=getNode(state.playerPos);
 return n?.type==='town'&&isPlayerOwner(state.nodes[n.id]?.owner)?n:null;
}
function ownedTown(id){
 const n=getNode(id);
 return n?.type==='town'&&isPlayerOwner(state.nodes[n.id]?.owner)?n:null;
}
function managedTown(){return managedCityId?ownedTown(managedCityId):null}
function heroInTown(n){return !!n&&state.playerPos===n.id}
function townRecruits(n,code,qty){
 tutorialRecord('hire',qty);
 const d=state.nodes[n.id];
 if(heroInTown(n)){
  const r=state.roster[state.activeIndex];maintainRanks(r).push(...Array(qty).fill(code));state.troops+=qty;
 }else{
  d.reserve.push(...Array(qty).fill(code));d.garrison+=qty;
 }
}
function tax(c){return [0,50,100,200][c.level.hall]}
function growth(c,id){if(!dwellings.includes(id))return c.level[id]?({market:5,wall:4,guild:3,forge:2}[id]||0):0;return c.level[id]?PEOPLES[c.race].growth[dwellings.indexOf(id)]+(id==='barracks'&&c.level.barracks===2?4:0):0}
function weeklyMuster(){
 if((state.day-1)%7)return;
 for(const n of NODES.filter(n=>n.type==='town'&&state.nodes[n.id].owner)){
  const c=townData(n);
  for(const id of [...dwellings,'market','wall','guild','forge'])c.stock[id]+=growth(c,id);
  if(c.level.wall)state.nodes[n.id].garrison+=2;
  if(isPlayerOwner(state.nodes[n.id].owner))log(n.name+' · Неделя '+Math.ceil(state.day/7)+'. Пришли новые бойцы.');
 }
}
function openCity(id){
 if(!state||battle||editorMode||marching||state.lost||state.won||online&&(networkBusy||state.seat!==online.seat))return;
 const n=typeof id==='string'?ownedTown(id):atTown();
 if(!n)return;
 managedCityId=n.id;
 $('townView').dataset.sceneKey='';
 tutorialRecord('city');
 $('gameScreen').inert=true;$('gameTools').inert=true;chosenSite='hall';$('cityModal').classList.add('open');$('townNotice').textContent='';
 showTown();refreshTutorial();
}
function closeCity(){
 managedCityId=null;
 $('gameScreen').inert=false;$('gameTools').inert=false;$('cityModal').classList.remove('open');
 if(online)onlineLock();
}
function routeToManagedCity(){
 const n=managedTown();if(!n)return;
 closeCity();inspectCell(square(n),false);
}
function priceLabel(p){
 return p.map((a,i)=>a?a+' '+['зол.','дер.','кр.'][i]:'').filter(Boolean).join(' · ');
}
function afford([g=0,w=0,k=0]){return state.gold>=g&&state.wood>=w&&state.crystal>=k}
function townTransaction(price,change,message){
 if(!managedTown()||state.lost||state.won||!afford(price))return;
 const [g=0,w=0,k=0]=price;
 state.gold-=g;state.wood-=w;state.crystal-=k;
 change();syncPlayerKingdom();log(message);render();showTown();$('townNotice').textContent=message;
}
function townButton(parent,text,fn,disabled=false,primary=false){
 const b=document.createElement('button');b.textContent=text;b.disabled=disabled;b.onclick=fn;
 if(primary)b.classList.add('primary');parent.append(b);return b;
}
function chooseSite(id){chosenSite=id;$('townNotice').textContent='';showTown()}
function showTown(){
 const n=managedTown();if(!n||state.lost||state.won){closeCity();return}
 const c=townData(n),d=state.nodes[n.id],r=state.roster[state.activeIndex],present=heroInTown(n);
 const sites=cultureSites(c.race),ppl=PEOPLES[c.race];
 const id=chosenSite,b=sites[id],lvl=c.level[id]||0,p=b.prices[lvl-(id==='hall'||id==='barracks'?1:0)];
 $('cityTitle').textContent=n.name+' · '+ppl.name;$('cityTitle').prepend(makeKingdomFlag(d.owner));
 $('cityDesc').textContent='Неделя '+Math.ceil(state.day/7)+' · День '+((state.day-1)%7+1)+' из 7 · Доход +'+tax(c)+' зол. в день';
 $('townFunds').textContent='Золото '+state.gold+'   •   Дерево '+state.wood+'   •   Кристаллы '+state.crystal;
 $('townArmy').textContent=(present?heroById(state.hero).name+' · '+composition(r):'Герой вне города · наём в гарнизон')+' · Гарнизон '+d.garrison;
 $('cityRoute').hidden=present;
 townStage(c,sites,id);
 $('townBuild').textContent=c.built===state.day?'Сегодня уже строили':'Доступна одна постройка';
 $('siteTitle').textContent=b.name+(lvl?' · Ур. '+lvl:'');
 $('siteDesc').textContent=b.text;
 const panel=$('siteActions');panel.replaceChildren();
 $('tavern').hidden=id!=='inn';
 if(p){
  const need=b.requires.filter(([k,l])=>(c.level[k]||0)<l);
  const reason=need.length?'Нужно построить — '+need.map(([k,l])=>sites[k].name+' ур. '+l).join(', '):c.built===state.day?'Строительство доступно завтра':!afford(p)?'Не хватает ресурсов':'';
  townButton(panel,(lvl?'Улучшить':'Построить')+' · '+priceLabel(p),()=>townTransaction(p,()=>{
   c.level[id]=lvl+1;c.built=state.day;cityBuildFlash={city:n.id,site:id};tutorialRecord('build');
   if(!lvl&&id!=='hall')c.stock[id]=growth(c,id);
   if(id==='barracks')c.stock.barracks+=4;
   if(id==='wall')d.garrison+=5;
  },b.name+' · уровень '+(lvl+1)),!!reason,true);
  if(reason){const info=document.createElement('small');info.textContent=reason;panel.append(info)}
 }
 if(dwellings.includes(id)){
  const portrait=document.createElement('span');portrait.className='portraitUnit';portrait.innerHTML=creature(c.race*3+dwellings.indexOf(id));$('siteDesc').prepend(portrait);
 }
 if(!lvl)return;
 const buy=(label,cost,fn)=>townButton(panel,label+' · '+priceLabel(cost),()=>townTransaction(cost,fn,label),!afford(cost));
 if(id==='inn'){updateHireOptions();}
 if(dwellings.includes(id)){
  const tier=dwellings.indexOf(id),each=ppl.fee[tier];
  const stock=document.createElement('strong');
  stock.textContent=ppl.names[tier]+' · доступно '+c.stock[id]+'   (+'+growth(c,id)+' в неделю)';panel.append(stock);
  const max=Math.min(c.stock[id],Math.floor(state.gold/each));
  for(const qty of new Set([1,max]))if(qty)townButton(panel,'Нанять ×'+qty+' · '+qty*each+' зол.',()=>townTransaction([each*qty],()=>{
   c.stock[id]-=qty;townRecruits(n,c.race*3+tier,qty);
  },'Нанято бойцов · '+qty),qty>max);
 }
 if(id==='market'){
  for(const [name,price] of [['Купить 1 дерево',[35,-1,0]],['Купить 1 кристалл',[75,0,-1]],['Продать 1 дерево',[-15,1,0]],['Продать 1 кристалл',[-35,0,1]]]){
   const label=name+' · '+(price[0]>0?'−':'+')+Math.abs(price[0])+' зол.';
   townButton(panel,label,()=>townTransaction(price,()=>{},label),!afford(price));
  }
 }
 if(id==='guild'||id==='forge'){
  const key=id==='guild'?'runes':'tempered';
  if(!present)panel.textContent='Для обучения герой должен прибыть в этот город.';
  else if(r[key])panel.textContent='Герой уже получил улучшение.';
  else buy(id==='guild'?'Изучить руны':'Выковать оружие',id==='guild'?[0,0,1]:[90,1],()=>r[key]=true);
 }
 if(id==='hall'||id==='wall'){
  townButton(panel,'Управление гарнизоном',()=>openExchange('city',n.id),false,true);
 }
}
function archers(r){
 return Math.max(0,Math.min(r.troops-1,r.ranged??Math.floor(r.troops/3)));
}
registerCityViewControls();
$('closeCity').onclick=closeCity;
$('cityRoute').onclick=routeToManagedCity;
$('capitalOpen').onclick=()=>{const n=ownedTown(state.playerCapitalId)||NODES.find(n=>ownedTown(n.id));if(n)openCity(n.id)};
$('cityDay').onclick=()=>{if(!managedTown())return;if(state.seats){closeCity();endDay();return}endDay();if(!battle&&managedTown()&&!state.lost&&!state.won){showTown();$('townNotice').textContent=(state.day-1)%7?'Начался новый день.':'Новая неделя. Запас бойцов пополнен.'}else closeCity()};
$('hireHeroBtn').onclick=hireHero;
$('townSave').onclick=saveGame;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('cityModal').classList.contains('open')&&!$('exchangeDialog').open&&!$('muster').open&&!$('tree').open)closeCity()});


// assets/heritage.js
function basicFigure(code){
 const race=Math.floor(code/3),tier=code%3,p=PEOPLES[race];
 const wings='<path d="M44 52Q8 5 3 17L13 51 5 43Q8 70 43 75M60 51L92 10 97 48 92 41 85 68 58 74Z"/>';
 const elites=[
  wings+'<path fill="#f6d587" d="M26 86Q15 57 48 51L52 22 68 10 77 26 94 32 75 44 68 83 54 87 53 73 41 73 38 88Z"/><path fill="white" d="M43 45L54 17 75 17 81 30 68 44 49 55Z"/><path fill="#f5a736" d="M72 28L96 34 74 40Z"/>',
  '<path d="M9 74Q20 48 32 70Q84 93 46 56Q23 37 59 14L86 20 92 35 60 39Q99 89 53 92Z"/><path fill="#4e3782" d="M43 49L17 18 51 27M63 16L75 3 77 21Z"/>',
  '<path fill="#875332" d="M33 66L5 39 13 27 36 44 31 18 63 21 91 8 76 45 90 68 71 74 62 58 71 91 51 87 46 70 39 89 19 92Z"/><path d="M5 32Q4 8 28 14Q48-7 64 13Q90 2 90 32L65 41 35 36Z"/>',
  '<path fill="#894835" d="M20 46L42 22 74 33 72 76 80 90 52 90 46 73 33 90 9 90 20 68Z"/><path d="M4 37L27 25 36 60 9 72ZM68 33L93 38 97 72 74 68ZM33 35L35 10 68 9 73 35Z"/><circle cx="51" cy="53" r="11" fill="#ffda54"/>',
  wings+'<path fill="#bd3e24" d="M5 90L31 63 54 43 49 10 68 21 78 7 80 25 96 42 68 41 74 80 56 92 48 72Z"/><path fill="#ffc654" d="M32 56L21 10 48 43 61 59Z"/>',
  '<path d="M4 38L28 60Q33 5 68 13L91 31 96 50 76 60Q63 91 27 83L8 93 16 70Z"/><path fill="#256578" d="M23 52L17 18 61 13 46 43ZM60 56L35 73 60 79 75 57Z"/><path fill="#ffefbc" d="M78 45L92 42 79 59Z"/>'
 ];
 if(tier===2)return '<svg class="person" viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="91" rx="42" ry="6" fill="#0005"/><g stroke="#272431" stroke-width="3" fill="'+p.color+'">'+elites[race]+'<circle cx="'+[67,71,55,56,72,72][race]+'" cy="'+[26,26,46,23,30,33][race]+'" r="4" fill="#fff791"/></g></svg>';
 const crowns=[
  'M24 22L32 5 50 13 69 5 75 22 50 17Z','M25 24L14 3 43 14 54 3 75 24 51 18Z',
  'M26 22L9 6 37 16 59 2 48 17 83 8 70 25Z','M21 25L22 9 31 20 36 5 63 5 70 19 78 7 78 26Z',
  'M19 25L32 6 41 18 53 1 59 18 69 6 76 24Z','M25 25L7 11 28 14 45 4 67 10 84 5 72 22Z'
 ];
 const base=figure(tier?'ranger':'soldier').replaceAll(tier?'#318454':'#245ea2',p.roof).replaceAll('#e9b480',['#dfa677','#9983bd','#fec389','#dc996c','#eb7044','#7bd5cf'][race]);
 const weapon=tier?['M70 50H96','M88 18l9 10-9 10-9-10Z','M89 14Q66 8 83 29Z','M67 44H98V54H67Z','M91 7L99 27 83 31Z','M89 12v22m-7-18 7 14 7-14'][race]:['M86 18L93 0 98 18Z','M75 31L71 5Q86 26 96 16Z','M83 27Q69 15 95 3L97 19Z','M67 12H97V29H67Z','M84 28L70 2 99 25Z','M76 9L84 25 96 10 93 33Z'][race];
 return base.replace('</svg>','<g stroke="#302435" stroke-width="2" fill="'+p.color+'"><path d="'+crowns[race]+'"/><path d="'+weapon+'"/></g></svg>');
}
function citySilhouette(race){
 const p=PEOPLES[race],fill=p.roof;
 const towers=[
  'M-87 0V-83H-65V-116H-24V-162H24V-116H65V-83H87V0Z',
  'M-94 0L-77-171 -49-89 -35-149 -13-94 0-191 28-89 52-163 57-61 89-135 95 0Z',
  'M-85 0Q-33-57-78-116L-31-96 -10-171 15-104 92-160Q38-82 96 0Z',
  'M-107 0V-79H-83V-117H-53V-141H53V-117H83V-79H107V0Z',
  'M-99 0L-105-133 -59-61 -34-168 6-131 43-185 69-89 101-115 84 0Z',
  'M-100 0Q-122-107-61-86Q-94-142 0-180Q95-140 61-84Q120-111 100 0Z'
 ];
 return '<path d="'+towers[race]+'" fill="'+fill+'" stroke="'+p.color+'" stroke-width="4"/>';
}
function roofStyle(race){
 return ['M-27 0L0-57 27 0Z','M-27 0Q-5-9 0-77Q6-12 27 0Z','M-33 0Q-8-4 9-51Q33-18 21 0Z','M-29 0V-24H-18V-14H-7V-24H7V-14H18V-24H29V0Z','M-25 0L-30-45 -12-28 0-64 15-26 22-42 26 0Z','M-25 0Q-41-25 0-54Q41-24 25 0Z'][race];
}
function backdrop(race){
 const motifs=['','<circle cx="699" cy="83" r="38" fill="#403360"/><path d="M0 170L70 47 76 139 109 95 157 205ZM857 201L900 59 913 140 958 88 1000 165V225Z" fill="#33274a"/>',
 '<path fill="#204738" d="M0 0H1000V64Q909 102 877 43Q711 96 646 30Q562 85 438 32Q299 80 172 42Q51 119 0 88Z"/><path stroke="#473b26" stroke-width="32" fill="none" d="M26 254Q112 60 42 0M992 280Q871 159 938 0"/>',
 '<path fill="#474457" stroke="#f4b877" stroke-width="4" d="M0 207V33L90 102 174 18 345 186 207 111 120 192ZM680 209L812 20 875 145 961 30 1000 60V214Z"/>',
 '<path fill="#502633" d="M0 220L194 33H256L412 208Z"/><path stroke="#ff9333" stroke-width="10" fill="none" d="M103 126L207 37 244 38 293 105 270 100 341 191"/>',
 '<path fill="#396f88" d="M0 141Q430 104 1000 141V225H0Z"/><path fill="#fff3ca" d="M116 170L155 113V170ZM161 119L191 166H161ZM724 178L749 125V178Z"/>'];
 return motifs[race];
}


window.georgrandLoadedParts.push(4);
// GG_MODULE_END
