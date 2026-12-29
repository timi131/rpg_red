// assets/figures.js
// Cut-paper figures, all coordinates in a 100 × 100 local frame.
function figure(kind){
 const enemy=kind==='raider'||kind==='hunter';
 const bow=kind==='hunter'||kind==='ranger';
 const cape=({shoroh:'#198580',eivel:'#65932e',adelin:'#18569f',torvald:'#ad632a',morveina:'#843e94',ranger:'#318454',soldier:'#245ea2',hunter:'#873b22',raider:'#be3530'})[kind]||'#287879';
 const trim=enemy?'#f6a36d':'#ffe69b';
 const head=kind==='shoroh'?
 '<path fill="#da954f" d="M29 39L25 7 42 19Q50 16 58 20L74 8 69 38Q54 58 29 39Z"/><path fill="#ffedc2" d="M33 36L46 40 52 35 57 40 66 36Q53 55 33 36Z"/><path d="M42 29v5m18-5v5m-11 4h5"/>':
 enemy?'<path fill="#849657" d="M30 23L17 19 30 36Q51 59 70 38L82 18 68 23Z"/><path fill="ivory" d="M43 44l-2-11 8 10m12 1 5-11 1 9"/><path fill="#575469" d="M27 27Q30 0 54 10Q69 10 72 27L49 24Z"/><path stroke="#ffbc52" d="M42 28l6 2m12-1 6-2"/>':
 '<path fill="#e9b480" d="M32 21H68V34Q54 55 36 40Z"/><path fill="'+(kind==='adelin'?'#df9a44':cape)+'" d="M25 43Q16 18 47 6Q71 9 73 29L50 18Q34 22 36 45Z"/><path d="M47 29v3m14-3v3"/>'+
 (kind==='adelin'?'<path fill="#ffdb68" d="M29 19L26 4 40 13 50 1 58 12 72 4 69 19Z"/>':kind==='torvald'?'<path fill="#a34926" d="M34 33L51 38 68 34 61 51 46 56Z"/>':'');
 const weapon=bow||kind==='eivel'?'<path fill="none" stroke="#ffd280" stroke-width="4" d="M74 18Q107 48 77 78"/><path stroke="#fff1ce" stroke-width="1.5" d="M74 18L64 50 77 78M64 50H99"/>':
 kind==='torvald'||enemy?'<path stroke="#7c4927" stroke-width="6" d="M69 75L84 23"/><path fill="#b6cbd4" d="M71 12L99 19 94 36 67 29Z"/>':
 '<path fill="#deedec" d="M73 56L84 18 92 9 92 23 79 57Z"/><path stroke="#ffc24d" stroke-width="5" d="M66 53L85 59"/>';
 return `<svg class="person" viewBox="0 0 100 100" aria-hidden="true">
 <ellipse cx="50" cy="91" rx="34" ry="7" fill="#0a191e70"/>
 <g stroke="#20202a" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
 <g fill="#493737"><path class="foot" d="M33 64H47L45 91H24L24 85 33 82Z"/><path class="foot back" d="M54 64H66V82L75 86V91H55Z"/></g>
 <g class="torso"><path fill="${cape}" d="M48 39Q13 39 6 81L39 74Z"/>
 <path fill="${cape}" d="M34 39L63 39 77 57 64 60 68 74 27 74Z"/>
 <path fill="${trim}" d="M33 56L64 60V67L32 63Z"/>
 <path fill="#cd9564" d="M65 54Q82 43 81 61L70 63Z"/>
 ${weapon}${head}
 <path fill="${cape}" stroke="${trim}" stroke-width="3" d="M14 51L31 44 45 51Q44 73 30 79Q17 73 14 51Z"/>
 <path fill="${trim}" stroke="none" d="M30 50L36 59 30 71 24 59Z"/></g></g></svg>`;
}
function siteArt(kind){
 let art='';
 if(kind==='town'||kind==='tower'){
  for(const [x,y] of [[37,12],[12,32],[62,32]])art+='<g transform="translate('+x+' '+y+')"><path fill="#e9d3a7" d="M0 54V13H25V54Z"/><path fill="#ac8566" d="M16 54V13H25V54Z"/><path fill="#256681" d="M-5 14L12 -8 30 14Z"/><path stroke="#342c29" stroke-width="4" d="M12 22v10"/></g>';
  art+='<path fill="#b89b73" d="M31 87V51L39 55 50 51 60 55 69 51V87Z"/><path fill="#352c29" d="M41 87V72Q50 57 59 72V87Z"/>';
 }else if(['gold','crystal','ruins','mountain'].includes(kind)){
  art='<path fill="#796a5c" d="M4 80L10 44 32 32 47 13 77 33 95 77Z"/><path fill="#c2b9a6" d="M10 44L32 32 47 13 77 33 54 28 40 47Z"/><path fill="#1d2426" stroke="#b57c43" stroke-width="7" d="M30 80V47H67V80"/><path fill="'+(kind==='crystal'?'#82e6ff':'#ffd05a')+'" d="M62 82L72 60 78 71 92 63 86 83Z"/>';
 }else if(['village','wood','camp'].includes(kind)){
  art='<path fill="#f0ca8e" d="M14 43H84V83H14Z"/><path fill="#923f28" d="M6 47L31 14H72L94 47Z"/><path fill="#6f4029" d="M27 84V60H44V84M56 56H72V69H56Z"/>';
 }else return '';
 return '<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="84" rx="46" ry="10" fill="#13292166"/><g stroke="#3c3229" stroke-width="2.5" stroke-linejoin="round">'+art+'</g></svg>';
}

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


window.georgrandLoadedParts.push(3);
// GG_MODULE_END
