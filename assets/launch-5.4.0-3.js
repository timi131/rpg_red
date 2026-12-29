// assets/motion.js
// Optional 2D motion system. Game state and turn resolution do not depend on art.
const motionAssets={
 infantry:{url:'assets/infantry-motion-5.1.png',target:'field',key:'infantryReady',started:false,ready:false},
 rider:{url:'assets/rider-motion-5.1.png',target:'mapWorld',key:'riderReady',started:false,ready:false}
};
let fastMotion=false;
try{fastMotion=localStorage.getItem('gg.motion')==='fast'}catch(e){}
const activeBattleAnimations=new Set();
function motionReduced(){return fastMotion||!!document.hidden||!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches}
function refreshMotionSettings(){
 document.body?.classList?.toggle('gg-fast-motion',fastMotion);
 for(const id of ['motionToggle','battleMotion']){const el=$(id);if(!el)continue;el.textContent=fastMotion?'⚡ Быстрые ходы':'Анимации: вкл.';el.setAttribute('aria-pressed',String(!fastMotion))}
}
function toggleMotion(){
 fastMotion=!fastMotion;try{localStorage.setItem('gg.motion',fastMotion?'fast':'full')}catch(e){}
 if(fastMotion)stopBattleMotion();
 refreshMotionSettings();
}
function stopBattleMotion(){
 for(const animation of activeBattleAnimations){try{animation.cancel()}catch(e){}}
 activeBattleAnimations.clear();
}
function requestMotionAtlas(name){
 const art=motionAssets[name];if(!art||art.started||typeof Image==='undefined')return;
 art.started=true;
 try{
  const img=new Image();
  img.onload=()=>{art.ready=!!img.naturalWidth&&img.naturalWidth*2===img.naturalHeight;const target=$(art.target);if(target)target.dataset[art.key]=String(art.ready);if(name==='infantry'&&$('bestiaryGrid'))$('bestiaryGrid').dataset.infantryReady=String(art.ready)};
  img.onerror=()=>{art.ready=false;const target=$(art.target);if(target)target.dataset[art.key]='false'};
  img.src=art.url;
 }catch(e){art.ready=false}
}
function motionInfantryRace(u){
 if(!u||u.code==null)return null;
 const s=species(u.code);return s.tier===1?s.race:null;
}
function battleMotionArt(cell){return cell?.querySelector?.('.battle-figure')||cell}
function battleStance(cell,stance){if(cell)cell.dataset.pose=stance}
function battleFacing(u,cell,dx){
 if(!u||!cell||!dx)return;
 u.visualFacing=dx<0?-1:1;cell.style.setProperty('--unit-facing',String(u.visualFacing));cell.dataset.facing=String(u.visualFacing);
}
function decorateBattleMotion(cell,u){
 const race=motionInfantryRace(u);
 const facing=u.visualFacing|| (u.enemy?-1:1);
 styleUnitMotion(cell,u);
 cell.dataset.facing=String(facing);cell.dataset.pose=u.guard?'guard':'idle';
 cell.style.setProperty('--unit-facing',String(facing));cell.style.setProperty('--motion-phase',((u.at%7)*-.31)+'s');
 if(race!=null){cell.classList.add('motion-infantry');cell.style.setProperty('--infantry-row',(race*20)+'%');requestMotionAtlas('infantry')}
 if(u.guard)cell.classList.add('unit-guarding');
}
function motionRiderSpec(slot,direction){
 if(slot<0||slot>=6||direction==='n'||direction==='s')return null;
 return {row:slot*20,mirror:['w','sw','nw'].includes(direction)?-1:1};
}
function registerMotionControls(){
 for(const id of ['motionToggle','battleMotion'])if($(id))$(id).onclick=toggleMotion;
 refreshMotionSettings();
 if($('battleGridToggle'))$('battleGridToggle').onclick=toggleBattlefieldGrid;setBattlefieldGrid();
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopBattleMotion()});
}

// assets/unit-motion.js
// Georgrand 5.2 — hand-authored motion profiles, independent of stats and turn rules.
// Race order and tier order follow enlistCode. Each row describes an individual unit.
// [name of action, movement, attack, duration(ms), lift(px), swing(deg), reach, recoil, effect]
const unitMotionTable=[
 [
  ['Копейный выпад','step','thrust',270,3,7,.54,4,'steel'],
  ['Арбалетный выстрел','step','crossbow',235,2,3,.18,5,'bolt'],
  ['Удар паладина','heavy','slash',350,4,-18,.48,3,'gold'],
  ['Соколиный бросок','flight','dive',300,24,16,.68,5,'wind'],
  ['Световой посох','float','cast',365,7,5,.24,3,'gold'],
  ['Львиный удар','rush','maul',390,18,-15,.64,3,'gold'],
  ['Бросок грифона','flight','dive',320,22,12,.62,5,'steel']
 ],
 [
  ['Теневой клинок','step','slash',285,4,-24,.52,5,'shadow'],
  ['Лунное заклятие','float','cast',345,8,7,.24,3,'moon'],
  ['Призрачное касание','float','phase',325,10,5,.65,2,'shadow'],
  ['Вороний бросок','flight','dive',245,28,21,.72,7,'moon'],
  ['Похищение сна','float','cast',385,12,-7,.21,2,'shadow'],
  ['Звёздный обвал','float','cast',420,12,-10,.45,2,'moon'],
  ['Рывок лунной змеи','slither','lunge',255,5,-12,.72,4,'moon']
 ],
 [
  ['Удар лозой','step','whip',285,5,-13,.48,6,'leaf'],
  ['Лесная стрела','step','bow',290,3,6,.22,6,'leaf'],
  ['Кошачий прыжок','pounce','pounce',245,12,17,.75,7,'leaf'],
  ['Пикирование совы','flight','dive',270,32,12,.7,5,'wind'],
  ['Шипы терновника','root','cast',375,4,-4,.23,2,'thorn'],
  ['Дыхание дракона','flight','breath',410,23,9,.48,3,'leaf'],
  ['Удар древня','heavy','slam',440,3,-14,.42,2,'leaf']
 ],
 [
  ['Удар щитом','heavy','bash',315,2,9,.47,2,'steel'],
  ['Громовой выстрел','heavy','crossbow',310,1,3,.14,9,'spark'],
  ['Молотобоец','heavy','slam',395,3,-25,.52,2,'spark'],
  ['Горное пикирование','flight','dive',320,22,18,.59,3,'wind'],
  ['Алхимический сосуд','step','throw',335,4,-19,.28,4,'acid'],
  ['Удар титана','heavy','slam',445,2,-33,.51,1,'stone'],
  ['Медный таран','rush','bash',350,2,10,.73,1,'spark']
 ],
 [
  ['Удар саламандры','slither','whip',260,4,14,.58,6,'ember'],
  ['Огненный залп','step','breath',305,5,4,.27,7,'ember'],
  ['Бешеный размах','rush','slash',240,6,-29,.66,6,'ember'],
  ['Огненное пикирование','flight','dive',280,29,25,.75,4,'ember'],
  ['Жало пепла','flight','thrust',260,18,11,.33,5,'acid'],
  ['Лавовый разлом','heavy','slam',430,5,-28,.50,1,'lava'],
  ['Рывок виверны','flight','maul',350,18,20,.62,3,'ember']
 ],
 [
  ['Удар трезубцем','step','thrust',290,5,13,.58,4,'water'],
  ['Песнь сирены','float','cast',350,11,-4,.22,3,'pearl'],
  ['Скольжение ската','glide','phase',295,17,10,.65,4,'water'],
  ['Рывок крылатки','flight','dive',305,20,-14,.64,5,'water'],
  ['Укус медузы','float','whip',345,12,19,.32,4,'acid'],
  ['Удар щупалец','heavy','maul',435,7,-22,.57,1,'pearl'],
  ['Хвост левиафана','slither','whip',390,5,-26,.6,2,'water']
 ]
];
const motionEffectColors={steel:'#dbcab0',bolt:'#efdbac',gold:'#f9d078',wind:'#c2d5db',shadow:'#a68bbf',moon:'#b6c4f6',leaf:'#b5cf89',thorn:'#8cbd68',spark:'#ffbf78',acid:'#c7df75',stone:'#b5a995',ember:'#f9a35a',lava:'#fb7043',water:'#80cedf',pearl:'#bddce1'};
function unitMotionProfile(u){
 const code=typeof u==='number'?u:u?.code;
 const s=code!=null&&Number.isInteger(code)&&code>=0&&code<84?species(code):species(u?.kind==='hunter'?1:enlistCode(3,3));
 const [label,travel,attack,duration,lift,swing,reach,recoil,effect]=unitMotionTable[s.race][s.tier-1];
 return {label,travel,attack,duration,lift,swing,reach,recoil,effect,color:motionEffectColors[effect],race:s.race,tier:s.tier,veteran:s.veteran};
}
const motionTransform=(x=0,y=0,rot=0,sx=1,sy=sx)=>'translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px) rotate('+rot.toFixed(2)+'deg) scale('+sx.toFixed(3)+','+sy.toFixed(3)+')';
function unitMotionSequence(u,action,dx=0,dy=0){
 const p=unitMotionProfile(u),sign=dx<0?-1:1,lift=p.lift,rot=p.swing*sign;
 const t=(x=0,y=0,r=0,sx=1,sy=sx,extra={})=>({...extra,transform:motionTransform(x,y,r,sx,sy)});
 const neutral=t();
 if(action==='march'){
  const flight=['flight','glide','float'].includes(p.travel),heavy=p.travel==='heavy'||p.travel==='root',bounce=p.travel==='pounce'?Math.max(9,lift):flight?lift:heavy?1:Math.min(7,lift);
  const mid=t(dx*.49,dy*.49-bounce,flight?rot*.22:p.travel==='slither'?rot*.22:rot*.10,heavy?1.025:1.04,heavy?.98:1.02);
  const frames=[neutral,t(dx*.19,dy*.19-(heavy?0:bounce*.43),-rot*.12,1,heavy?.98:1),mid,t(dx*.81,dy*.81-bounce*.34,rot*.08),t(dx,dy)];
  return {frames,duration:Math.min(360,Math.round(p.duration*.60)+(flight?70:heavy?38:0))};
 }
 if(action==='guard')return {frames:[neutral,t(0,Math.max(2,Math.min(lift*.35,5)),-rot*.18,1.04,.91),neutral],duration:Math.round(p.duration*.62)};
 if(action==='hit')return {frames:[neutral,t(sign*p.recoil,Math.min(5,lift*.22),rot*.19,.98,.95),neutral],duration:Math.round(125+p.duration*.32)};
 if(action==='fallen')return {frames:[neutral,t(sign*p.recoil,4,sign*(14+Math.abs(rot)*.6),.96,.97,{opacity:.78}),t(sign*p.recoil*.7,10,sign*24,.80,.72,{opacity:0})],duration:Math.round(180+p.duration*.45)};
 const shot=action==='shoot'||action==='cast',kind=action==='cast'?'cast':p.attack;
 const reach=shot?0:Math.min(.73,p.reach),ax=dx*reach,ay=dy*reach;
 const wind=t(-sign*Math.min(9,3+Math.abs(rot)*.12),Math.min(3,lift*.17),-rot*.55,.95,1.04);
 let frames;
 switch(kind){
  case 'thrust':case 'lunge':frames=[neutral,wind,t(ax,ay-Math.min(4,lift),rot*.55,1.05,.98),t(ax*.50,ay*.5,rot*.25),neutral];break;
  case 'slash':case 'whip':frames=[neutral,t(-sign*4,-Math.min(lift,10),-rot,1.02,1.05),t(ax,ay,rot,1.06,.96),neutral];break;
  case 'slam':case 'bash':frames=[neutral,t(-sign*3,-Math.min(lift+5,16),-rot*.8,.97,1.08),t(ax,ay+3,rot,.99,.88),t(ax*.6,ay,rot*.2,1.06,.97),neutral];break;
  case 'pounce':case 'dive':case 'maul':frames=[neutral,t(-sign*3,3,-rot*.2,1.06,.87),t(ax*.65,ay*.65-Math.min(lift,27),-rot*.45,.98,1.08),t(ax,ay,rot*.53,1.08,.94),neutral];break;
  case 'phase':frames=[neutral,t(0,-lift*.4,rot*.22,.96,1.05,{opacity:.55}),t(ax,ay-lift*.45,-rot*.2,1.08,1.02,{opacity:.86}),neutral];break;
  case 'crossbow':case 'bow':frames=[neutral,t(-sign*3,-1,-rot*.5,.98,1.035),t(-sign*p.recoil,1,rot*.2,.96,.96),neutral];break;
  case 'throw':frames=[neutral,t(-sign*4,-lift,-rot*.7,.95,1.04),t(sign*5,1,rot*.55,1.07,.96),neutral];break;
  case 'breath':frames=[neutral,t(-sign*3,-lift*.35,-rot*.15,.96,1.04),t(shot?sign*4:ax,shot?-2:ay,rot*.2,1.12,.98),neutral];break;
  default:frames=[neutral,t(0,-Math.min(15,lift+5),-rot*.2,1.04,1.08,{filter:'brightness(1.13)'}),t(sign*2,-lift*.35,rot*.4,1.08,1.04,{filter:'brightness(1.23)'}),neutral];break;
 }
 return {frames,duration:shot?Math.round(p.duration*.68):p.duration};
}
function styleUnitMotion(cell,u){
 const p=unitMotionProfile(u);
 cell.dataset.motionKind=p.travel;cell.dataset.motionEffect=p.effect;
 cell.style.setProperty('--motion-color',p.color);
 cell.style.setProperty('--unit-idle-lift',Math.max(1,Math.min(5,p.lift*.2))+'px');
 cell.style.setProperty('--unit-idle-period',(2.15+p.duration/230).toFixed(2)+'s');
 return p;
}
async function animateUnitMotion(el,u,action,dx=0,dy=0,preview=false){
 const seq=unitMotionSequence(u,action,dx,dy);
 await battleAnimation(el,seq.frames,seq.duration,preview);
}
function unitMotionFlash(cell,u,kind='impact'){
 if(!cell||shortMotion())return;
 const p=unitMotionProfile(u),fx=document.createElement('span');
 fx.className='unit-motion-fx fx-'+kind+' fx-'+p.effect;fx.style.setProperty('--fx-color',p.color);
 fx.setAttribute('aria-hidden','true');cell.append(fx);
 const timer=setTimeout(()=>fx.remove?.(),480);
 return {fx,timer};
}
async function previewUnitMotion(card,code,action){
 if(!card||card.dataset.previewBusy==='true')return;
 const stage=card.querySelector('.beast-art'),art=stage?.querySelector('.battle-figure'),button=card.querySelector('.beast-preview');
 if(!art||!button)return;
 card.dataset.previewBusy='true';button.disabled=true;
 try{
  const p=unitMotionProfile(code);const move=action==='march',strike=action==='attack';
  stage.dataset.pose=move?'march':strike?(p.tier===2||p.tier===5?'shoot':'attack'):action;
  if(strike)unitMotionFlash(stage,code,'cast');
  if(move){const seq=unitMotionSequence(code,'march',28,0);await battleAnimation(art,[...seq.frames,...seq.frames.slice(0,-1).reverse()],seq.duration*2,true)}
  else{
   const ranged=strike&&[2,5].includes(p.tier);await animateUnitMotion(art,code,ranged?'shoot':action,strike?46:10,0,true);
   if(ranged&&!document.hidden&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
    const shot=document.createElement('span');shot.className='beast-projectile projectile-'+p.effect;shot.style.setProperty('--shot-color',p.color);stage.append(shot);
    try{await battleAnimation(shot,[{transform:'translateX(0)',opacity:1},{transform:'translateX(64px)',opacity:0}],240,true)}finally{shot.remove?.()}
   }
  }
 }finally{stage.dataset.pose='idle';button.disabled=false;card.dataset.previewBusy='false'}
}

// assets/battlefield.js
// Georgrand 5.3 — battlefield presentation only. The first 45 children always
// remain the original interactive hexes; scenery never becomes a path obstacle.
const battlefieldArt={
 terrain:{url:'assets/battle-terrain-5.3.jpg',key:'terrainArt',status:null},
 siege:{url:'assets/battle-sieges-5.3.jpg',key:'siegeArt',status:null},
 walls:{url:'assets/battle-walls-5.3.png',key:'wallArt',status:null}
};
const battlefieldAtmosphere={
 meadow:'dust',forest:'mist',mountain:'dust',snow:'snow',marsh:'mist',cave:'embers'
};
const siegeHexes=[6,15,24,33,42];
let battlefieldGrid=true;
try{battlefieldGrid=localStorage.getItem('gg.battle.grid')!=='soft'}catch(e){}
function setBattlefieldGrid(){
 const field=$('field'),btn=$('battleGridToggle');
 if(field)field.dataset.grid=battlefieldGrid?'visible':'soft';
 if(btn){btn.textContent=battlefieldGrid?'Сетка: вкл.':'Сетка: мягкая';btn.setAttribute('aria-pressed',String(battlefieldGrid))}
}
function toggleBattlefieldGrid(){
 battlefieldGrid=!battlefieldGrid;
 try{localStorage.setItem('gg.battle.grid',battlefieldGrid?'visible':'soft')}catch(e){}
 setBattlefieldGrid();
}
function requestBattlefieldArt(name,field){
 const a=battlefieldArt[name];if(!a||!field)return;
 if(a.status!==null){field.dataset[a.key]=a.status==='ready'?'true':'false';return}
 if(typeof Image==='undefined')return;
 a.status='loading';field.dataset[a.key]='false';
 try{
  const img=new Image();
  img.onload=()=>{a.status=img.naturalWidth>0&&img.naturalHeight>0?'ready':'failed';const target=$('field');if(target)target.dataset[a.key]=String(a.status==='ready')};
  img.onerror=()=>{a.status='failed';const target=$('field');if(target)target.dataset[a.key]='false'};
  img.src=a.url;
 }catch(e){a.status='failed'}
}
function siegeTileState(s,i){
 if(!s||!siegeHexes.includes(i))return null;
 if(s.ladderAt===i)return 'ladder';
 if(!s.walls.includes(i)||i===24&&s.gateOpen)return 'rubble';
 if(i===24)return 'gate';
 return (s.wallHP?.[i]??2)<2?'damaged':'wall';
}
const siegeSpriteSlot={wall:0,damaged:1,gate:2,rubble:3,tower:4,ladder:5};
function siegeSprite(kind){
 const slot=siegeSpriteSlot[kind],el=document.createElement('span');
 el.className='siege-sprite sprite-'+kind;el.setAttribute('aria-hidden','true');
 el.style.setProperty('--wall-x',(slot%3)*50+'%');
 el.style.setProperty('--wall-y',Math.floor(slot/3)*100+'%');
 return el;
}
function applyBattlefieldPresentation(field,current){
 if(!field||!current)return;
 field.dataset.weather=battlefieldAtmosphere[field.dataset.biome]||'dust';
 field.dataset.fortress=current.siege?'true':'false';
 setBattlefieldGrid();
 if(current.siege){requestBattlefieldArt('siege',field);requestBattlefieldArt('walls',field)}else requestBattlefieldArt('terrain',field);
 const atmosphere=document.createElement('div');atmosphere.className='battle-atmosphere';atmosphere.setAttribute('aria-hidden','true');field.append(atmosphere);
}
function paintSiegeStructures(field,s){
 if(!s)return;
 // Reuse logical cell indices, even if a wall has been breached or ladder added.
 for(const i of siegeHexes){
  const cell=field.children[i],kind=siegeTileState(s,i);if(!cell||!kind)continue;
  cell.dataset.structure=kind;
  const hp=s.wallHP?.[i]??2,closed=kind==='gate'||kind==='wall'||kind==='damaged';
  if(closed){
   cell.classList.add('siege-wall');cell.dataset.wallHp=String(kind==='gate'?(s.gateHP??1):hp);
   if(kind==='damaged')cell.classList.add('wall-damaged');
   cell.title=(kind==='gate'?'Главные ворота':'Стена крепости')+' · прочность '+(kind==='gate'?(s.gateHP??1):hp);
   cell.setAttribute('aria-label',cell.title);
   // An illustration-ready CSS rule hides fallback glyph text, not the whole button.
   const label=document.createElement('span');label.className='siege-fallback';label.textContent=kind==='gate'?'Ворота':'▥';
   cell.textContent='';cell.append(label);
  }else if(kind==='ladder'){
   cell.classList.add('ladder-bridge');
   if(!occupant(i)){cell.title='Штурмовая лестница · проход открыт';cell.setAttribute('aria-label',cell.title);cell.textContent='';const label=document.createElement('span');label.className='siege-fallback';label.textContent='╱╱';cell.append(label)}
  }else{
   cell.classList.add('siege-breach');
   if(!occupant(i)){cell.title='Пролом · проход открыт';cell.setAttribute('aria-label',cell.title)}
  }
  cell.append(siegeSprite(kind));
 }
 const scenery=document.createElement('div');scenery.className='siege-scenery';scenery.setAttribute('aria-hidden','true');
 for(let i=0;i<Math.max(0,Math.min(2,s.tower||0));i++){const tower=siegeSprite('tower');tower.classList.add(i===0?'tower-north':'tower-south');scenery.append(tower)}
 field.append(scenery);
 if(s.ladderMode)s.walls.forEach(i=>field.children[i]?.classList.add('ladder-target'));
}
function battlefieldCenter(field,i){
 const cell=field.children[i];if(!cell)return null;
 // The actual cell positioning is the source of truth for both desktop and mobile.
 const x=(cell.offsetLeft||0)+(cell.offsetWidth||0)*.5,y=(cell.offsetTop||0)+(cell.offsetHeight||0)*.53;
 return {x,y};
}
function battlefieldBurst(field,i,kind){
 const p=battlefieldCenter(field,i);if(!p||shortMotion())return;
 const el=document.createElement('span');el.setAttribute('aria-hidden','true');el.className='battle-burst burst-'+kind;
 el.style.left=p.x+'px';el.style.top=p.y+'px';field.append(el);setTimeout(()=>el.remove?.(),650);
}
async function battlefieldProjectile(field,i,kind){
 if(!field||shortMotion())return;
 const p=battlefieldCenter(field,i);if(!p)return;
 const origin=kind==='tower'?{x:field.clientWidth*.91,y:field.clientHeight*.16}:{x:field.clientWidth*.09,y:field.clientHeight*.86};
 const el=document.createElement('span');el.className='siege-projectile projectile-'+kind;el.setAttribute('aria-hidden','true');
 el.style.left=origin.x+'px';el.style.top=origin.y+'px';field.append(el);
 const dx=p.x-origin.x,dy=p.y-origin.y,arc=kind==='tower'?12:Math.min(64,field.clientHeight*.23);
 try{
  await battleAnimation(el,[{transform:'translate(0,0) scale(.8)'},{transform:'translate('+dx*.52+'px,'+(dy*.52-arc)+'px) scale(1.13)'},{transform:'translate('+dx+'px,'+dy+'px) scale(.85)'}],kind==='tower'?250:390);
  if(el.isConnected&&field.isConnected)battlefieldBurst(field,i,kind);
 }finally{el.remove?.()}
}
function queueBattlefieldEvent(current,i,kind){
 if(!current||shortMotion())return;
 current.visualSiegeEvent={i,kind};
}
function playBattlefieldEvent(field,current){
 const e=current?.visualSiegeEvent;if(!e)return;delete current.visualSiegeEvent;
 if(e.kind==='ram')battlefieldBurst(field,e.i,'ram');
 else void battlefieldProjectile(field,e.i,e.kind);
}

// assets/skirmish.js
// Odd-row hex coordinates and round-based stack initiative.
const boardWidth=9, boardHeight=5;
function neighbours(i){
 const x=i%boardWidth,y=Math.floor(i/boardWidth),d=y%2;
 return [[x-1,y],[x+1,y],[x+d-1,y-1],[x+d,y-1],[x+d-1,y+1],[x+d,y+1]]
  .filter(([a,b])=>a>=0&&a<boardWidth&&b>=0&&b<boardHeight).map(([a,b])=>b*boardWidth+a);
}
const living=()=>battle.units.filter(u=>u.hp>0);
const occupant=i=>living().find(u=>u.at===i);
const actor=()=>battle.units[battle.turn];
const countOf=u=>Math.ceil(u.count*u.hp/u.max);
const stackSpeed=u=>({1:2,2:3,3:2,4:4,5:3,6:3,7:2}[u.tier]||3);
const canShoot=u=>u.ranged&&!neighbours(u.at).some(i=>{
 const v=occupant(i);return v&&v.enemy!==u.enemy;
});
function sortInitiative(){
 battle.units.sort((a,b)=>stackSpeed(b)-stackSpeed(a)||a.deployment-b.deployment);
}
function hexPath(start,goal){
 const queue=[[start]],seen=new Set([start]);
 for(const path of queue){
  for(const j of neighbours(path.at(-1))){
   if(seen.has(j)||wallAt(j))continue;
   if(j===goal)return path.concat(j);
   if(!occupant(j))queue.push(path.concat(j));
   seen.add(j);
  }
 }
 return [];
}
function beginSkirmish(){
 const h=heroById(state.hero);
 const units=[];
 function unit(name,kind,enemy,at,hp,count,ranged=false){
  if(count&&hp>0)units.push({name,kind,enemy,at,hp,max:hp,count,ranged,guard:false});
 }
 const squads=formations(state.roster[state.activeIndex]).slice(0,7);
 const deployed=squads.reduce((sum,g)=>sum+g.size,0);
 const target=getNode(battle.node),town=target.type==='town'&&!battle.enemyHero;
 const defenders=town?nation(target)*3:null;
 const enemyGroups=[];
 if(Array.isArray(battle.enemyRanks)&&battle.enemyRanks.length){
  const counts=new Map();for(const code of battle.enemyRanks)counts.set(code,(counts.get(code)||0)+1);
  enemyGroups.push(...[...counts].sort((a,b)=>b[1]-a[1]||a[0]-b[0]).slice(0,4));
 }
 const foeCount=Math.floor(battle.enemyPower/3);
 const starts=[19,27,1,36,10,28,18,0,9,37,2,11,20,29,38,3,12,21];
 const back=foeCount?Math.floor(battle.enemyHp*.32):0;
 function deploy(name,code,enemy,at,hp,count,leader=false){
  const type=species(code);
  units.push({name,kind:leader?state.hero:'creature',code,enemy,at,hp,max:hp,count,ranged:type.ranged,tier:type.tier,
   guard:false,power:type.power,armor:type.armor});
 }
 squads.forEach(({name,size,code},i)=>{
  const hp=battle.playerHp*size/deployed;
  deploy(i===0?h.name+' · '+name:name,code,false,starts[i],hp,size,i===0);
  if(i===0&&!enemyGroups.length){
   if(town)deploy(PEOPLES[nation(target)].names[0],defenders,true,25,battle.enemyHp-back,battle.enemyPower-foeCount);
   else unit('Чёрная стража','raider',true,25,battle.enemyHp-back,battle.enemyPower-foeCount);
  }
 });
 if(foeCount&&!enemyGroups.length){
  if(town)deploy(PEOPLES[nation(target)].names[1],defenders+1,true,17,back,foeCount);
  else unit('Охотники','hunter',true,17,back,foeCount,true);
 }
 if(enemyGroups.length){
  const total=enemyGroups.reduce((s,[,n])=>s+n,0),positions=[25,17,35,7];
  enemyGroups.forEach(([code,count],i)=>deploy(species(code).name,code,true,positions[i],battle.enemyHp*count/total,count));
 }
 units.forEach((u,i)=>{u.deployment=i});
 Object.assign(battle,{units,turn:0,busy:false});initSiege();sortInitiative();
 $('battleTitle').textContent='Битва · '+getNode(battle.node).name;
 $('battleLog').textContent='Выбери подсвеченную клетку или противника. Соседний враг блокирует стрельбу. Первый удар в ближнем бою может вызвать ответ.';
 paintField();
}
function targetsFor(u){
 return living().filter(v=>v.enemy!==u.enemy).map(v=>({v,path:hexPath(u.at,v.at)}))
 .filter(t=>t.path.length||canShoot(u)).sort((a,b)=>(a.path.length||Infinity)-(b.path.length||Infinity));
}
const battlefieldEnvironments={
 plain:{id:'meadow',name:'Открытая равнина'},forest:{id:'forest',name:'Лесная опушка'},
 mountain:{id:'mountain',name:'Горный перевал'},snow:{id:'snow',name:'Снежная долина'},
 swamp:{id:'marsh',name:'Болотистая низина'},cave:{id:'cave',name:'Подземные земли'}
};
function battleEnvironment(terrain){return battlefieldEnvironments[terrain==='water'?'swamp':terrain]||battlefieldEnvironments.plain}
function paintField(){
 const field=$('field'),u=actor();
 field.replaceChildren();
 const environment=battleEnvironment(battle.terrain);
 field.dataset.biome=environment.id;
 field.dataset.realm=battle.realm==null?'':townArtRace[battle.realm];
 $('battleEnvironment').textContent=environment.name+(battle.siege?' · Осада':'');
 const own=!u.enemy&&!battle.busy;
 const siege=battle.siege;$('catapult').hidden=!siege;$('catapult').disabled=!own||!siege||siege.last===battle.round||(!siege.walls.length&&!siege.tower);
 $('initiative').textContent='Раунд '+battle.round+'   ·   '+(u.enemy?'Ход врага':'Твой ход')+'   ·   '+u.name+'  ×'+countOf(u);
 $('bookOpen').textContent='Книга · '+mana(state.roster[state.activeIndex]);
 $('bookOpen').disabled=!own||battle.magicRound===battle.round;
 $('attackBtn').disabled=$('defendBtn').disabled=$('retreatBtn').disabled=!own;
 $('spellBtn').disabled=!own||battle.spellUsed||u.kind!==state.hero;
 $('waitBtn').disabled=!own||u.waitedRound===battle.round;
 $('attackBtn').textContent=canShoot(u)?'Выстрел':!targetsFor(u).length?'Оборона':targetsFor(u)[0]?.path.length>stackSpeed(u)+2?'Сблизиться':'Атаковать';
 for(let i=0;i<boardWidth*boardHeight;i++){
  const cell=document.createElement('button'),v=occupant(i);
  const y=Math.floor(i/boardWidth);
  cell.className='hex';cell.style.left=(i%boardWidth+y%2*.5)*100/9.5+'%';cell.style.top=(y*18.4+1)+'%';
  cell.setAttribute('aria-label','Клетка '+(i+1));
  if(wallAt(i)){cell.classList.add('siege-wall');cell.textContent=i===24?'Ворота':'▥';cell.title='Крепостная стена'}else if(siege&&i%9===5){cell.classList.add('moat')}
  if(v){
   cell.classList.add(v.enemy?'foe':'ally');
   if(v===u)cell.classList.add('acting');
   cell.id='piece'+battle.units.indexOf(v);
   decorateBattleMotion(cell,v);
   cell.innerHTML='<span class="battle-figure">'+(v.code==null?illustratedGuard(v.kind):creature(v.code))+'<span class="battle-frame" aria-hidden="true"></span></span>'+(v.kind===state.hero?'<i class="captain">♛</i>':'')+'<span class="stack">'+(v.guard?'◆ ':'')+countOf(v)+'</span><span class="vital" style="width:'+v.hp/v.max*72+'%"></span>';
   cell.title=v.name+' · '+Math.ceil(v.hp)+' здоровья · '+(v.ranged?'Стрелки':'Ближний бой')+' · Скорость '+stackSpeed(v);
   cell.setAttribute('aria-label',cell.title);
  }else if(own&&!wallAt(i)){
   const distance=hexPath(u.at,i).length-1;
   if(canFlyTo(u,i)||distance>0&&distance<=stackSpeed(u))cell.classList.add('step');
  }
  cell.onclick=()=>{if(own)orderHex(i)};
  field.append(cell);
 }
 updateBattleBars();
 applyBattlefieldPresentation(field,battle);
}
const delayFight=ms=>new Promise(resolve=>setTimeout(resolve,shortMotion()?12:ms));
function piece(u){return battle&&u?$('piece'+battle.units.indexOf(u)):null}
// Animations are decorative. Hidden tabs, reduced-motion, unsupported WebKit or
// cancellation must never prevent combat from progressing.
async function battleAnimation(el,frames,duration,preview=false){
 if((preview?(!!document.hidden||!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches):shortMotion())||!el||typeof el.animate!=='function')return;
 let timer,animation;
 try{
  animation=el.animate(frames,{duration,easing:'ease-in-out'});
  activeBattleAnimations.add(animation);
  await Promise.race([Promise.resolve(animation.finished).catch(()=>{}),new Promise(done=>{timer=setTimeout(done,duration+150)})]);
 }catch(e){/* optional motion */}
 finally{if(timer!=null)clearTimeout(timer);activeBattleAnimations.delete(animation);try{animation?.cancel?.()}catch(e){}}
}
function canFlyTo(u,i){
 if(u.tier!==4||wallAt(i)||occupant(i))return false;
 let edge=[u.at],seen=new Set(edge);
 for(let step=0;step<stackSpeed(u);step++){
  edge=edge.flatMap(neighbours).filter(j=>!seen.has(j)&&seen.add(j));
  if(edge.includes(i))return true;
 }
 return false;
}
async function marchUnit(u,path){
 for(const at of path){
  const el=piece(u),dest=$('field').children[at];
  const dx=(dest?.offsetLeft||0)-(el?.offsetLeft||0),dy=(dest?.offsetTop||0)-(el?.offsetTop||0);
  battleFacing(u,el,dx);battleStance(el,'march');
  const art=battleMotionArt(el);
  await animateUnitMotion(art,u,'march',dx,dy);
  u.at=at;paintField();
  if(battle.siege&&at%boardWidth===5&&!u.enemy&&u.tier!==4){
   u.hp=Math.max(0,u.hp-4);paintField();break;
  }
 }
}
async function strike(u,v,spell,shot=canShoot(u),reply=false){
 combatSound(spell);
 const el=piece(u),victim=piece(v);
 const dx=(victim?.offsetLeft||0)-(el?.offsetLeft||0),dy=(victim?.offsetTop||0)-(el?.offsetTop||0);
 battleFacing(u,el,dx);battleStance(el,spell?'cast':shot?'shoot':'attack');
 if(!shortMotion()){
  const art=battleMotionArt(el);
  if(spell||shot){
   await animateUnitMotion(art,u,spell?'cast':'shoot',dx,dy);
   const shot=document.createElement('span');shot.className='bolt'+(spell?' magic':'')+' projectile-'+(spell?'moon':unitMotionProfile(u).effect);shot.style.setProperty('--shot-color',spell?'#a6d9fc':unitMotionProfile(u).color);el?.append(shot);
   const angle=Math.atan2(dy,dx)*180/Math.PI,rotate=spell?'':' rotate('+angle+'deg)';
   await battleAnimation(shot,[{transform:'translate(0,0)'+rotate},{transform:'translate('+dx+'px,'+dy+'px)'+rotate}],Math.min(310,Math.max(140,Math.hypot(dx,dy)*.85)));
   shot.remove?.();
  }else{
   await animateUnitMotion(art,u,'attack',dx,dy);
  }
 }
 battleStance(el,u.guard?'guard':'idle');
 const h=heroById(state.hero);
 let amount=spell?h.spellDamage+modifiers(state.roster[state.activeIndex]).magic+(state.roster[state.activeIndex].runes?10:0)+(h.id==='shoroh'?4:0):(u.enemy?battle.enemyPower*1.9:battle.playerPower*1.45)*(shot?.75:u.ranged?.55:1)*(.7+.3*countOf(u)/u.count);
 if(!spell&&u.enemy&&battle.enemyRanks?.length)amount*=Math.min(1,.5+u.count/battle.enemyRanks.length);
 if(!spell)amount*=(u.power||1)*(1-(v.armor||0)/100);
 if(u.enemy)amount*=1-modifiers(state.roster[state.activeIndex]).ward/100;
 if(!spell){
  if(u.tier===5)v.poison=2;
  if(u.tier===6)amount*=1.18;
  if(u.tier===7&&u.hp<u.max*.6)amount*=1.3;
  if(v.tier===1)amount*=.92;
  if(Math.random()<.05)amount*=2;
  else if(Math.random()<.15)amount*=1.2;
 }
 if(reply)amount*=.6;
 if(v.stone)amount*=typeof v.stone==='number'?v.stone:.5;
 if(u.gust)amount*=typeof u.gust==='number'?u.gust:1.4;
 if(v.guard)amount*=.5;
 if(u.enemy&&h.id==='torvald')amount*=.68;
 amount=Math.max(1,Math.round(amount));v.hp=Math.max(0,v.hp-amount);
 if(u.enemy&&h.id==='eivel'&&!battle.healed&&v.hp>0){v.hp=Math.min(v.max,v.hp+25);battle.healed=true}
 const hit=document.createElement('strong');hit.className='hit';hit.textContent='−'+amount;victim?.append(hit);
 $('battleLog').textContent=(reply?'Ответный удар · ':'')+u.name+' → '+v.name+' · −'+amount+' здоровья'+(v.hp?'':' · Отряд разбит');
 unitMotionFlash(victim,u,spell?'cast':'impact');
 await reactToHit(victim,v,dx,dy,spell);
}
async function reactToHit(cell,u,dx=0,dy=0,magic=false){
 if(!cell)return;
 const dead=u.hp<=0,figure=battleMotionArt(cell);battleStance(cell,dead?'fallen':'hit');cell.classList.add(magic?'combat-spell-impact':'combat-impact');
 const bar=cell.querySelector?.('.vital');if(bar)bar.style.width=Math.max(0,u.hp/u.max*72)+'%';
 const count=cell.querySelector?.('.stack');if(count)count.textContent=String(countOf(u));
 const angle=Math.atan2(dy,dx),x=Math.cos(angle)*6,y=Math.sin(angle)*4;
 try{
  await animateUnitMotion(figure,u,dead?'fallen':'hit',x,y);
  if(!dead)battleStance(cell,u.guard?'guard':'idle');
  else if(figure)figure.style.opacity='0';
  if(!shortMotion())await delayFight(100);
 }finally{cell.classList.remove('combat-impact','combat-spell-impact')}
}
async function orderHex(i,command=''){
 if(!battle||battle.busy||!Number.isInteger(i)||i<0||i>=boardWidth*boardHeight||wallAt(i))return;
 const u=actor(),target=occupant(i),spell=command==='spell';
 if(spell&&(battle.spellUsed||u.kind!==state.hero))return;
 const cast=!u.enemy&&battle.chant!=null&&!command;
 if(cast&&(!target||!!schools[battle.chant][4]===target.enemy))return;
 if(!cast&&command!=='guard'&&command!=='wait'&&target?.enemy===u.enemy)return;
 if(!cast)battle.chant=null;
 const stand=command==='guard'||command==='wait';
 const shot=canShoot(u)&&(!target||!neighbours(u.at).includes(target.at));
 const path=stand?[]:hexPath(u.at,i);
 const flight=!stand&&!target&&canFlyTo(u,i);
 if(command==='wait'&&u.waitedRound===battle.round)return;
 if(!cast&&!flight&&!stand&&(!path.length&&!(target&&(shot||spell))||!target&&path.length>stackSpeed(u)+1))return;
 const current=battle;battle.busy=true;
 try{paintField();
 if(cast)await enchant(battle.chant,target);
 else if(command==='wait'){
  u.waitedRound=battle.round;
  battle.units.splice(battle.turn,1);
  const deferred=battle.units.findIndex((v,j)=>j>=battle.turn&&v.waitedRound===battle.round);
  battle.units.splice(deferred<0?battle.units.length:deferred,0,u);
  battle.turn--;
  $('battleLog').textContent=u.name+' ждёт конца раунда.';
 }
 else if(command==='guard'){
  u.guard=true;const el=piece(u);battleStance(el,'guard');el?.classList.add('unit-guarding');
  $('battleLog').textContent=u.name+' держит оборону. Урон снижен вдвое до следующего хода.';
  await animateUnitMotion(battleMotionArt(el),u,'guard');
 }else{
  if(spell)battle.spellUsed=true;
  if(!target||(!spell&&!shot)){
   await marchUnit(u,flight?[i]:path.slice(1,target?Math.min(stackSpeed(u)+1,path.length-1):stackSpeed(u)+1));
   $('battleLog').textContent=u.name+' меняет позицию.';
  }
  if(u.hp>0&&target&&(spell||shot||neighbours(u.at).includes(target.at))){
   await strike(u,target,spell,shot);
   if(!spell&&!shot&&target.hp>0&&target.retaliatedRound!==battle.round){
    target.retaliatedRound=battle.round;
    await strike(target,u,false,false,true);
   }
  }
 }
 await advanceBattleTurn(current);
 }catch(error){recoverBattle(current,error)}
}
function recoverBattle(current,error){
 if(battle!==current)return;
 current.busy=false;current.abilityMode=false;current.chant=null;
 console.warn('Georgrand: combat action recovered',error);
 // If an optional rendering error occurred, still expose the controls.
 try{paintField()}catch(e){console.warn('Georgrand: field redraw',e)}
 showToast('Приказ прерван. Попробуй снова или отступи.');
 // Enemy recovery cannot leave the player stranded on an AI turn.
 if(actor()?.enemy){const next=current.units.findIndex(v=>!v.enemy&&v.hp>0);if(next>=0){current.turn=next;try{paintField()}catch(e){}}else finishBattle(false)}
}
async function advanceBattleTurn(current){
 if(!battle||battle!==current)return;
 if(checkBattleResult())return;
 do{
  battle.turn++;
  if(battle.turn===battle.units.length){
   battle.round++;battle.turn=0;sortInitiative();towerShot();
   if(checkBattleResult())return;
  }
 }while(actor().hp<=0);
 if(actor().poison){actor().hp=Math.max(.1,actor().hp-4);actor().poison--}
 if(actor().tier===3)actor().hp=Math.min(actor().max,actor().hp+4);
 actor().guard=false;battle.busy=false;paintField();
 await runEnemyTurn(current);
}
function checkBattleResult(){
 const sum=enemy=>living().filter(v=>v.enemy===enemy).reduce((s,v)=>s+v.hp,0);
 battle.playerHp=sum(false);battle.enemyHp=sum(true);
 if(battle.playerHp&&battle.enemyHp)return false;
 const won=!!battle.playerHp;
 finishBattle(won);showToast(won?'Победа!':'Отряд отступил в столицу');return true;
}
async function runEnemyTurn(current){
 if(!actor().enemy)return;
 battle.busy=true;
 await delayFight(520);
 if(battle!==current)return;
 battle.busy=false;
 const next=aiTacticalTarget(actor());
 if(next)await orderHex(next.v.at);else await orderHex(actor().at,'guard');
}
$('waitBtn').onclick=()=>{if(battle&&!actor().enemy)orderHex(actor().at,'wait')};
function playerAttack(){if(battle&&!actor().enemy){const t=targetsFor(actor())[0];if(t)orderHex(t.v.at);else defend()}}
function castSpell(){if(battle&&!battle.busy&&!actor().enemy){const target=targetsFor(actor())[0]?.v||living().find(u=>u.enemy);if(target)orderHex(target.at,'spell')}}
function defend(){if(battle&&!actor().enemy)orderHex(actor().at,'guard')}


// Tactical priorities: finish weakened stacks, protect distance and focus ranged
// threats. Easy opponents keep the original nearest-target behaviour.
function aiTacticalTarget(u){
 const list=targetsFor(u);if(campaignDifficulty()<1||!battle.enemyDoctrine)return list[0];
 const weight=battle.enemyDoctrine==='mage'?9:battle.enemyDoctrine==='conqueror'?6:4;
 function score(t){
  const v=t.v,dist=t.path.length||10;
  return (v.ranged?weight:0)+(1-v.hp/v.max)*8+(v.hp<=battle.enemyPower*1.5?6:0)+(v.guard?-5:0)-(canShoot(u)?0:dist*3)+(dist<=4?5:0);
 }
 return list.sort((a,b)=>score(b)-score(a))[0];
}


window.georgrandLoadedParts.push(3);
// GG_MODULE_END
