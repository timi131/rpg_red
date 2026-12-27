// assets/game-3.js
function defaultAction(){
 $('actionTitle').textContent=getNode(state.playerPos).name;
 $('actionText').textContent=state.moves?'Выбери разведанную клетку. Нажми ещё раз для перехода.':'Заверши день, чтобы восстановить движение.';
 $('actionButtons').replaceChildren();
 if(atTown())routeButton('Открыть город',openCity,true);
 else if(landmark(here()))routeButton('Осмотреть место',()=>inspectCell(here()));
}
function showNodeAction(id){
 const n=getNode(id),d=state.nodes[id],at=state.playerPos===id;
 $('actionTitle').textContent=n.name;
 $('actionText').textContent=n.desc+(isPlayerOwner(d.owner)?` Сейчас под твоим контролем. Гарнизон: ${d.garrison}.`:d.owner?` Территория королевства «${kingdomLabel(d.owner)}». Гарнизон: ${d.garrison}.` :d.guard>0?` Охрана: ${d.guard} отрядов.`:'');
 const box=$('actionButtons');box.innerHTML='';
 const add=(txt,fn,cls='')=>{const b=document.createElement('button');b.textContent=txt;if(cls)b.className=cls;b.onclick=fn;box.append(b)};
 if(at&&d.owner&&!isPlayerOwner(d.owner)&&!diplomacyCanAttack(state.playerKingdomId,d.owner)){ $('actionText').textContent+=' · '+DIP_LABEL[dipRelation(state.playerKingdomId,d.owner).status];add('Дипломатия',()=>$('kingdomTab').onclick(),'primary');return; }
 if(at)adventureActions(n,d,add);
 if(n.type==='town'&&isPlayerOwner(d.owner))add('Открыть город',()=>openCity(n.id),'primary');
 if(at&&n.type==='town'&&!isPlayerOwner(d.owner))add(n.free?'Атаковать город':'Атаковать столицу',()=>startBattle(id),'primary');
 if(at&&n.type==='chest'&&!d.found)add('Открыть сундук',()=>collectChest(id),'primary');
 if(at&&n.type==='artifact'&&d.guard)add('Вступить в бой',()=>startBattle(id),'primary');
 if(at&&n.type==='artifact'&&!d.guard&&!d.found)add('Забрать артефакт',()=>collectArtifact(id),'primary');
 if(at&&['gold','wood','crystal','ruins','village','tower'].includes(n.type)){
  if(!isPlayerOwner(d.owner))add(d.owner?'Отвоевать объект':'Очистить и захватить',()=>startBattle(id),'primary');
  if(isPlayerOwner(d.owner))add('Усилить гарнизон (2 бойца)',()=>reinforce(id));
 }
 if(at&&['forest','mountain'].includes(n.type)&&d.guard)add('Вступить в бой',()=>startBattle(id),'primary');
 if(at&&n.type==='camp'&&!isPlayerOwner(d.owner))add('Атаковать лагерь',()=>startBattle(id),'danger');
}
function collectChest(id){
 const d=state.nodes[id];if(d.found)return;d.found=true;findRelic();gainXP(40);state.gold+=80;state.crystal+=1;state.wood+=2;log('В сундуке найдены 80 золотых, 2 древесины и кристалл.');actionNode=null;render();showToast('Находка собрана!');
}
function collectArtifact(id){
 const d=state.nodes[id];if(d.found)return;d.found=true;
 const item=findRelic();gainXP(60);actionNode=null;render();showToast('Получено · '+item);
}
const HERO_LIMIT=4,HERO_HIRE_COST=250;
function heroControlAllowed(){
 return !!state&&!battle&&!marching&&!editorMode&&!state.won&&!state.lost&&(!online||(!networkBusy&&state.seat===online.seat));
}
function rosterPosition(r,i){return getNode(i===state.activeIndex?state.playerPos:r.pos)}
function heroMoves(r,i){return i===state.activeIndex?state.moves:(r.points??daily(r.id))}
function rosterButton(r,i,compact=false){
 const h=heroById(r.id),b=document.createElement('button'),p=adventurer(r),active=i===state.activeIndex,moves=heroMoves(r,i);
 b.type='button';b.className='roster-item'+(active?' active':'')+(compact?' compact-roster':'');
 b.setAttribute('aria-pressed',String(active));b.setAttribute('aria-label',h.name+' · уровень '+p.level+' · движение '+moves+' · '+rosterPosition(r,i).name);
 b.title=rosterPosition(r,i).name+' · '+composition(r);
 b.innerHTML='<span class="roster-avatar">'+figure(h.id)+'<img alt="" class="hero-portrait-image" src="'+heroPortrait(h.id)+'"></span><span class="roster-info"><strong>'+h.name+'</strong><small>Ур. '+p.level+' · '+r.troops+' ⚔ · '+moves+' ↗'+(p.points?' · ✦':'')+'</small>'+(compact?'':'<small>'+rosterPosition(r,i).name+'</small>')+'</span>';
 b.disabled=!heroControlAllowed();
 b.onclick=()=>{if(active){centerHero();return}switchHero(i);if(compact)$('mapPanel').scrollIntoView?.({block:'start',behavior:'auto'})};
 return b;
}
function renderRoster(){
 if(!state.roster)return;
 document.querySelector('.roster-tools').hidden=state.roster.length<2;
 const list=$('rosterList'),mobile=$('mobileRoster');list.replaceChildren();mobile.replaceChildren();
 $('rosterCount').textContent=state.roster.length+'/'+HERO_LIMIT;
 mobile.hidden=state.roster.length<2;
 state.roster.forEach((r,i)=>{list.append(rosterButton(r,i));if(state.roster.length>1)mobile.append(rosterButton(r,i,true))});
 const select=$('transferTarget');select.innerHTML='';
 const same=state.roster.map((r,i)=>({r,i})).filter(({r,i})=>i!==state.activeIndex&&square(getNode(r.pos))===here());
 for(const {r,i} of same){const o=document.createElement('option');o.value=i;o.textContent=heroById(r.id).name;select.append(o)}
 const canTransfer=same.length>0&&heroControlAllowed();
 $('transferBtn').disabled=!canTransfer;select.disabled=!canTransfer;
 $('rosterHint').textContent=state.roster.length<2?'Найми ещё героя в таверне.':canTransfer?'Герои встретились: обменяй войска и артефакты.':'Для обмена приведи героев в одну клетку.';
}
function switchHero(index,options={}){
 if(!heroControlAllowed()||!Number.isInteger(index)||index===state.activeIndex)return false;
 const target=state.roster[index];if(!target)return false;
 const previous=state.roster[state.activeIndex];
 Object.assign(previous,{pos:state.playerPos,troops:state.troops,hp:state.playerHp,points:state.moves});
 syncPlayerKingdom();
 if(managedTown())closeCity();
 state.moves=target.points??daily(target.id);state.activeIndex=index;state.hero=target.id;state.playerPos=target.pos;state.troops=target.troops;state.playerHp=target.hp;
 actionNode=null;plan=null;if(!options.quiet)log('Теперь под управлением герой '+heroById(state.hero).name+'.');
 render();centerHero();if(options.encounter!==false)encounterEnemy();return true;
}
function drawAlliedHeroes(){
 if(editorMode)return;
 state.roster.forEach((r,i)=>{
  if(i===state.activeIndex)return;
  const n=getNode(r.pos),cell=square(n),p=center(cell),h=heroById(r.id),overlap=cell===here()||state.roster.some((q,j)=>j<i&&square(getNode(q.pos))===cell);
  const marker=document.createElement('button');marker.type='button';marker.className='map-node allied-hero'+(overlap?' stacked-hero':'');
  marker.style.left=p.x+'%';marker.style.top=p.y+'%';marker.style.setProperty('--hero-offset',((i%3)*24+24)+'px');
  riderSprite(marker,r.originRace??riderRace(),r.facing||'se',r.id);placeKingdomFlag(marker,playerKingdom());
  const label=document.createElement('span');label.className='allied-label';label.textContent=h.name+' · '+heroMoves(r,i);marker.append(label);
  marker.title=h.name+' · '+r.troops+' бойцов · '+heroMoves(r,i)+' движения';marker.setAttribute('aria-label','Переключиться: '+marker.title);
  marker.onclick=()=>switchHero(i);$('nodes').append(marker);
 });
}
function transferTroops(){
 const idx=Number($('transferTarget').value),target=state.roster[idx];
 if(!target||target===state.roster[state.activeIndex]||square(getNode(target.pos))!==here()){showToast('Герои должны находиться в одной клетке.');return}
 openExchange('hero',target.id);
}
function hireHeroCandidates(n){
 if(!n)return [];
 const hired=new Set(state.roster.map(r=>r.id));
 for(const seat of state.seats||[])for(const r of seat.roster||[])if(seat.playerKingdomId!==state.playerKingdomId)hired.add(r.id);
 const free=HEROES.filter(h=>!hired.has(h.id)),race=nation(n),local=free.filter(h=>nativeHeroRace(h)===race);
 const visitors=free.filter(h=>nativeHeroRace(h)!==race);
 const offset=(Math.floor((state.day-1)/7)+NODES.indexOf(n)+visitors.length)%Math.max(1,visitors.length);
 return [...local,...visitors.slice(offset),...visitors.slice(0,offset)].slice(0,4);
}
function hireHeroAllowed(n,id){
 return heroControlAllowed()&&!!n&&!!ownedTown(n.id)&&!!townData(n).level.inn&&state.roster.length<HERO_LIMIT&&state.gold>=HERO_HIRE_COST&&hireHeroCandidates(n).some(h=>h.id===id);
}
function hireHeroById(n,id){
 if(!hireHeroAllowed(n,id))return false;
 const h=heroById(id),race=nativeHeroRace(h),k=nation(n)*3;
 state.gold-=HERO_HIRE_COST;
 const r={id,originRace:race,ranks:[k,k,k,k+1],pos:n.id,troops:4,hp:100,artifacts:[]};
 state.roster.push(r);r.points=daily(id);syncPlayerKingdom();
 log('В таверне города «'+n.name+'» нанят герой '+h.name+' с четырьмя бойцами.');
 return true;
}
function updateHireDetail(){
 const n=managedTown(),id=$('hireHeroSelect').value,h=HEROES.find(h=>h.id===id);
 $('hireDetail').textContent=h?h.title+' · '+heroClass[id].desc+' '+h.skill:'';
 for(const b of $('tavernCards').children)b.setAttribute('aria-pressed',String(b.dataset.hero===id));
 $('hireHeroBtn').textContent='Нанять · '+HERO_HIRE_COST+' зол.';
 $('hireHeroBtn').disabled=!hireHeroAllowed(n,id);
}
function updateHireOptions(){
 const n=managedTown(),select=$('hireHeroSelect'),cards=$('tavernCards'),previous=select.value,candidates=hireHeroCandidates(n);
 select.replaceChildren();cards.replaceChildren();
 $('tavernHeader').textContent='Героев '+state.roster.length+'/'+HERO_LIMIT+' · Местные и странствующие герои · Состав гостей меняется каждую неделю';
 for(const h of candidates){
  const o=document.createElement('option');o.value=h.id;o.textContent=h.name+' — '+h.role;select.append(o);
  const b=document.createElement('button');b.type='button';b.className='tavern-card';b.dataset.hero=h.id;
  b.innerHTML='<span class="tavern-avatar">'+figure(h.id)+'<img alt="" class="hero-portrait-image" src="'+heroPortrait(h.id)+'"></span><span><strong>'+h.name+'</strong><small>'+h.role+' · '+PEOPLES[nativeHeroRace(h)].name+'</small><small>'+h.title+'</small></span>';
  b.onclick=()=>{select.value=h.id;updateHireDetail()};cards.append(b);
 }
 select.value=candidates.some(h=>h.id===previous)?previous:(candidates[0]?.id||'');
 if(state.roster.length>=HERO_LIMIT)$('tavernHeader').textContent='Достигнут предел: '+HERO_LIMIT+' героя.';
 else if(state.gold<HERO_HIRE_COST)$('tavernHeader').textContent+=' · Не хватает '+(HERO_HIRE_COST-state.gold)+' золота.';
 updateHireDetail();
}
$('hireHeroSelect').onchange=updateHireDetail;
function hireHero(){
 const id=$('hireHeroSelect').value,n=managedTown();if(!hireHeroById(n,id)){showToast('Найм недоступен: проверь золото, свободные места и героя.');return}
 render();showTown();$('townNotice').textContent=heroById(id).name+' ожидает в городе. Выбери героя на карте или в панели героев.';
 showToast('Новый герой присоединился к походу.');
}
function reinforce(id){
 if(state.troops<3){showToast('Оставь хотя бы одного бойца в отряде.');return}
 state.troops-=2;state.nodes[id].garrison+=3;syncPlayerKingdom();log(`Гарнизон объекта «${getNode(id).name}» усилен.`);render();
}
function startBattle(id,opts={}){
 if(!state||battle||marching)return false;
 const n=getNode(id),d=state.nodes[id]||{},h=heroById(state.hero);
 if(!n)return false;
 if(!diplomacyCanAttack(state.playerKingdomId,opts.enemyHero?opts.kingdom:d.owner)){showToast('Действует договор. Объяви войну в дипломатии.');return false}
 const defendingKingdom=kingdomById(d.owner);
 let power=opts.enemyHero?(state.enemyStrength||9):(defendingKingdom?Math.max(d.guard||0,Math.ceil((d.garrison||0)/2),defendingKingdom.ai?0:Math.ceil((defendingKingdom.army||0)/5),defendingKingdom.ai?3:6):(d.guard||6));
 if(n.type==='camp'&&!opts.enemyHero)power=10;
 const rival=opts.enemyHero&&kingdomById(opts.kingdom);
 const commander=rival&&(opts.commander==='deputy'?rival.deputy:rival);
 const artifactBonus=modifiers(state.roster[state.activeIndex]).power;
 battle={node:id,targetOwner:d.owner,enemyHero:!!opts.enemyHero,enemyKingdom:opts.kingdom,enemyCommander:opts.commander,enemyRanks:commander?.ranks?.slice()||(!opts.enemyHero&&defendingKingdom?.ai?(n.type==='town'?(townData(n),d.reserve):d.reserve)?.slice():null),enemyDoctrine:rival?.doctrine||defendingKingdom?.doctrine,enemyName:opts.enemyHero?(rival?rival.name+' · '+(opts.commander==='deputy'?'Разведчик':'Военачальник'):'Вражеский герой'):defendingKingdom?`Армия королевства «${defendingKingdom.name}»`:n.type==='camp'?'Стража Чёрного Знамени':`Стража: ${n.name}`,enemyMax:power*14,enemyHp:power*14,playerMax:100+state.troops*2,playerHp:state.playerHp,playerPower:h.power+Math.floor(state.troops/2)+artifactBonus+(state.roster[state.activeIndex].tempered?4:0),enemyPower:power,spellUsed:false,round:1,enemyType:n.type,terrain:mapTerrain[square(n)]||"plain",realm:n.type==="town"?nation(n):null};
 defending=false;
 $('battleTitle').textContent=`Сражение за ${n.name}`;$('battleIntro').textContent=`${h.name} ведёт отряд против ${battle.enemyName}. Победа позволит захватить объект.`;
 $('playerBattleName').textContent=h.name;$('enemyBattleName').textContent=battle.enemyName;
 $('playerUnitText').textContent=`Бойцы: ${state.troops} · Сила армии: ${battle.playerPower}`;$('enemyUnitText').textContent=opts.enemyHero?`Сила вражеского героя: ${power}`:`Сила охраны: ${power}`;
 $('battleLog').textContent='Выбери приказ для своего отряда.';$('spellBtn').textContent='✨ '+h.spell;$('spellBtn').disabled=false;
 beginSkirmish();$('battleModal').classList.add('open');
}
function updateBattleBars(){
 $('playerHpBar').style.width=Math.max(0,battle.playerHp/battle.playerMax*100)+'%';$('enemyHpBar').style.width=Math.max(0,battle.enemyHp/battle.enemyMax*100)+'%';
 $('playerHpText').textContent=`Здоровье: ${Math.max(0,Math.ceil(battle.playerHp))}/${battle.playerMax}`;$('enemyHpText').textContent=`Здоровье: ${Math.max(0,Math.ceil(battle.enemyHp))}/${battle.enemyMax}`;
}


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
  img.onload=()=>{art.ready=!!img.naturalWidth&&img.naturalWidth*2===img.naturalHeight;const target=$(art.target);if(target)target.dataset[art.key]=String(art.ready)};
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
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopBattleMotion()});
}

// assets/skirmish.js
// Odd-row hex coordinates. Units alternate, skipping fallen stacks.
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
  // Interleave enemy and friendly stacks rather than taking every friendly turn first.
  const a=units.filter(u=>!u.enemy),b=units.filter(u=>u.enemy);units.length=0;
  for(let i=0;i<Math.max(a.length,b.length);i++){if(a[i])units.push(a[i]);if(b[i])units.push(b[i])}
 }
 Object.assign(battle,{units,turn:0,busy:false});initSiege();
 $('battleTitle').textContent='Битва · '+getNode(battle.node).name;
 $('battleLog').textContent='Выбери подсвеченную клетку или противника. Лучники стреляют через всё поле.';
 paintField();
}
function targetsFor(u){
 return living().filter(v=>v.enemy!==u.enemy).map(v=>({v,path:hexPath(u.at,v.at)}))
 .filter(t=>t.path.length||u.ranged).sort((a,b)=>a.path.length-b.path.length);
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
 $('attackBtn').textContent=u.ranged?'Выстрел':!targetsFor(u).length?'Оборона':targetsFor(u)[0]?.path.length>4?'Сблизиться':'Атаковать';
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
   cell.title=v.name+' · '+Math.ceil(v.hp)+' здоровья · '+(v.ranged?'Стрелки':'Ближний бой');
   cell.setAttribute('aria-label',cell.title);
  }else if(own&&((u.tier===4&&Math.abs(y-Math.floor(u.at/9))+Math.abs(i%9-u.at%9)<=4)||hexPath(u.at,i).length===2))cell.classList.add('step');
  else if(own&&hexPath(u.at,i).length===3)cell.classList.add('step');
  cell.onclick=()=>{if(own)orderHex(i)};
  field.append(cell);
 }
 updateBattleBars();
}
const delayFight=ms=>new Promise(resolve=>setTimeout(resolve,shortMotion()?12:ms));
function piece(u){return battle&&u?$('piece'+battle.units.indexOf(u)):null}
// Animations are decorative. Hidden tabs, reduced-motion, unsupported WebKit or
// cancellation must never prevent combat from progressing.
async function battleAnimation(el,frames,duration){
 if(shortMotion()||!el||typeof el.animate!=='function')return;
 let timer,animation;
 try{
  animation=el.animate(frames,{duration,easing:'ease-in-out'});
  activeBattleAnimations.add(animation);
  await Promise.race([Promise.resolve(animation.finished).catch(()=>{}),new Promise(done=>{timer=setTimeout(done,duration+150)})]);
 }catch(e){/* optional motion */}
 finally{if(timer!=null)clearTimeout(timer);activeBattleAnimations.delete(animation);try{animation?.cancel?.()}catch(e){}}
}
async function marchUnit(u,path){
 for(const at of path){
  const el=piece(u),dest=$('field').children[at];
  const dx=(dest?.offsetLeft||0)-(el?.offsetLeft||0),dy=(dest?.offsetTop||0)-(el?.offsetTop||0);
  battleFacing(u,el,dx);battleStance(el,'march');
  const art=battleMotionArt(el);
  await battleAnimation(art,[{transform:'none'},{transform:'translate('+dx*.52+'px,'+(dy*.52-(u.tier===4?15:3))+'px)'},{transform:'translate('+dx+'px,'+dy+'px)'}],u.tier===4?270:170);
  u.at=at;if(battle.siege&&at%9===5&&!u.enemy)u.hp=Math.max(.1,u.hp-4);paintField();
 }
}
async function strike(u,v,spell){
 combatSound(spell);
 const el=piece(u),victim=piece(v);
 const dx=(victim?.offsetLeft||0)-(el?.offsetLeft||0),dy=(victim?.offsetTop||0)-(el?.offsetTop||0);
 battleFacing(u,el,dx);battleStance(el,spell?'cast':u.ranged?'shoot':'attack');
 if(!shortMotion()){
  const art=battleMotionArt(el);
  if(spell||u.ranged){
   await battleAnimation(art,[{transform:'none'},{transform:spell?'translateY(-5px) scale(1.05)':'translateX('+(-Math.sign(dx)*4)+'px) scale(.98)'},{transform:'none'}],150);
   const shot=document.createElement('span');shot.className='bolt'+(spell?' magic':'');el?.append(shot);
   const angle=Math.atan2(dy,dx)*180/Math.PI,rotate=spell?'':' rotate('+angle+'deg)';
   await battleAnimation(shot,[{transform:'translate(0,0)'+rotate},{transform:'translate('+dx+'px,'+dy+'px)'+rotate}],Math.min(310,Math.max(140,Math.hypot(dx,dy)*.85)));
   shot.remove?.();
  }else{
   await battleAnimation(art,[{transform:'none'},{transform:'translate('+(-dx*.15)+'px,'+(-dy*.12)+'px) scale(.98)'},{transform:'translate('+dx*.50+'px,'+dy*.50+'px)'},{transform:'none'}],300);
  }
 }
 battleStance(el,u.guard?'guard':'idle');
 const h=heroById(state.hero);
 let amount=spell?h.spellDamage+modifiers(state.roster[state.activeIndex]).magic+(state.roster[state.activeIndex].runes?10:0)+(h.id==='shoroh'?4:0):(u.enemy?battle.enemyPower*1.9:battle.playerPower*1.45)*(u.ranged?.75:1)*(.7+.3*countOf(u)/u.count);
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
 if(v.stone)amount*=typeof v.stone==='number'?v.stone:.5;
 if(u.gust)amount*=typeof u.gust==='number'?u.gust:1.4;
 if(v.guard)amount*=.5;
 if(u.enemy&&h.id==='torvald')amount*=.68;
 amount=Math.max(1,Math.round(amount));v.hp=Math.max(0,v.hp-amount);
 if(u.enemy&&h.id==='eivel'&&!battle.healed&&v.hp>0){v.hp=Math.min(v.max,v.hp+25);battle.healed=true}
 const hit=document.createElement('strong');hit.className='hit';hit.textContent='−'+amount;victim?.append(hit);
 $('battleLog').textContent=u.name+' → '+v.name+' · −'+amount+' здоровья'+(v.hp?'':' · Отряд разбит');
 await reactToHit(victim,v,dx,dy,spell);
}
async function reactToHit(cell,u,dx=0,dy=0,magic=false){
 if(!cell)return;
 const dead=u.hp<=0,figure=battleMotionArt(cell);battleStance(cell,dead?'fallen':'hit');cell.classList.add(magic?'combat-spell-impact':'combat-impact');
 const bar=cell.querySelector?.('.vital');if(bar)bar.style.width=Math.max(0,u.hp/u.max*72)+'%';
 const count=cell.querySelector?.('.stack');if(count)count.textContent=String(countOf(u));
 const angle=Math.atan2(dy,dx),x=Math.cos(angle)*6,y=Math.sin(angle)*4;
 try{
  await battleAnimation(figure,dead?[{transform:'none',opacity:1},{transform:'translate('+x+'px,'+y+'px) rotate('+Math.sign(x)*15+'deg)',opacity:.85},{transform:'translateY(12px) scale(.85)',opacity:0}]:[{transform:'none'},{transform:'translate('+x+'px,'+y+'px) scale(.96)'},{transform:'none'}],dead?360:240);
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
 if(!cast&&command!=='guard'&&target?.enemy===u.enemy)return;
 if(!cast)battle.chant=null;
 const path=command==='guard'?[]:hexPath(u.at,i);
 const flight=u.tier===4&&!target&&Math.abs(Math.floor(i/9)-Math.floor(u.at/9))+Math.abs(i%9-u.at%9)<=4;
 if(!cast&&!flight&&command!=='guard'&&(!path.length&&!(target&&(u.ranged||spell))||!target&&path.length>3))return;
 const current=battle;battle.busy=true;
 try{paintField();
 if(cast)await enchant(battle.chant,target);
 else if(command==='guard'){
  u.guard=true;const el=piece(u);battleStance(el,'guard');el?.classList.add('unit-guarding');
  $('battleLog').textContent=u.name+' держит оборону. Урон снижен вдвое до следующего хода.';
  await battleAnimation(battleMotionArt(el),[{transform:'none'},{transform:'scale(.96) translateY(3px)'},{transform:'none'}],180);
 }else{
  if(spell)battle.spellUsed=true;
  if(!target||(!spell&&!u.ranged)){
   await marchUnit(u,flight?[i]:path.slice(1,target?Math.min(3,path.length-1):3));
   $('battleLog').textContent=u.name+' меняет позицию.';
  }
  if(target&&(spell||u.ranged||neighbours(u.at).includes(target.at)))await strike(u,target,spell);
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
 const sum=enemy=>living().filter(v=>v.enemy===enemy).reduce((s,v)=>s+v.hp,0);
 battle.playerHp=sum(false);battle.enemyHp=sum(true);
 if(!battle.playerHp||!battle.enemyHp){
  const won=!!battle.playerHp;
  finishBattle(won);showToast(won?'Победа!':'Отряд отступил в столицу');return;
 }
 do{battle.turn=(battle.turn+1)%battle.units.length;if(!battle.turn){battle.round++;towerShot()}}while(actor().hp<=0);
 if(actor().poison){actor().hp=Math.max(.1,actor().hp-4);actor().poison--}
 if(actor().tier===3)actor().hp=Math.min(actor().max,actor().hp+4);
 actor().guard=false;battle.busy=false;paintField();
 if(actor().enemy){
  battle.busy=true;
  await delayFight(520);
  if(battle!==current)return;
  battle.busy=false;
  const next=aiTacticalTarget(actor());if(next)await orderHex(next.v.at);else await orderHex(actor().at,'guard');
 }
}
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
  return (v.ranged?weight:0)+(1-v.hp/v.max)*8+(v.hp<=battle.enemyPower*1.5?6:0)+(v.guard?-5:0)-(u.ranged?0:dist*3)+(dist<=4?5:0);
 }
 return list.sort((a,b)=>score(b)-score(a))[0];
}


window.georgrandLoadedParts.push(2);
// GG_MODULE_END
