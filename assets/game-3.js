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
 if(at&&n.type==='neutral'&&d.guard)add('Атаковать отряд',()=>startBattle(id),'danger');
 if(at&&n.type==='resource'&&!d.found){
  if(d.guard)add('Победить охрану',()=>startBattle(id),'primary');
  else add('Забрать ресурсы',()=>collectMapResource(n,d),'primary');
 }
 if(at&&n.type==='chest'&&!d.found)add('Открыть сундук',()=>collectChest(id),'primary');
 if(at&&n.type==='artifact'&&d.guard)add('Вступить в бой',()=>startBattle(id),'primary');
 if(at&&n.type==='artifact'&&!d.guard&&!d.found)add('Забрать артефакт',()=>collectArtifact(id),'primary');
 if(at&&['gold','wood','crystal','ruins','village','tower'].includes(n.type)){
  if(!isPlayerOwner(d.owner))add(d.owner?'Отвоевать объект':'Очистить и захватить',()=>{if(n.importedGuard&&!d.owner&&!d.guard){d.owner=state.playerKingdomId;render()}else startBattle(id)},'primary');
  if(isPlayerOwner(d.owner))add('Усилить гарнизон (2 бойца)',()=>reinforce(id));
 }
 if(at&&['forest','mountain'].includes(n.type)&&d.guard)add('Вступить в бой',()=>startBattle(id),'primary');
 if(at&&n.type==='camp'&&!isPlayerOwner(d.owner))add('Атаковать лагерь',()=>startBattle(id),'danger');
}
function collectMapResource(n,d){
 const loot=n.loot;
 if(d.found||d.guard||state.playerPos!==n.id||!loot||!['gold','wood','crystal'].includes(loot.material)||!Number.isSafeInteger(loot.amount)||loot.amount<1)return;
 d.found=true;
 state[loot.material]+=loot.amount;
 syncPlayerKingdom();log(n.name+' · +'+loot.amount);render();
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
 if(n.importedGuard&&!opts.enemyHero&&d.guard&&!d.owner)power=Math.min(35,Math.max(2,Math.ceil(d.guard/2)));
 const rival=opts.enemyHero&&kingdomById(opts.kingdom);
 const commander=rival&&(opts.commander==='deputy'?rival.deputy:rival);
 const artifactBonus=modifiers(state.roster[state.activeIndex]).power;
 battle={node:id,targetOwner:d.owner,enemyHero:!!opts.enemyHero,enemyKingdom:opts.kingdom,enemyCommander:opts.commander,enemyRanks:commander?.ranks?.slice()||(!opts.enemyHero&&defendingKingdom?.ai?(n.type==='town'?(townData(n),d.reserve):d.reserve)?.slice():null),enemyDoctrine:rival?.doctrine||defendingKingdom?.doctrine,enemyName:opts.enemyHero?(rival?rival.name+' · '+(opts.commander==='deputy'?'Разведчик':'Военачальник'):'Вражеский герой'):defendingKingdom?`Армия королевства «${defendingKingdom.name}»`:n.type==='camp'?'Стража Чёрного Знамени':`Стража: ${n.name}`,enemyMax:power*14,enemyHp:power*14,playerMax:100+state.troops*2,playerHp:state.playerHp,playerPower:h.power+Math.floor(state.troops/2)+artifactBonus+(state.roster[state.activeIndex].tempered?4:0),enemyPower:power,neutralCount:n.importedGuard&&!opts.enemyHero&&!d.owner?d.guard:0,spellUsed:false,round:1,enemyType:n.type,terrain:mapTerrain[square(n)]||"plain",realm:n.type==="town"?nation(n):null};
 defending=false;
 $('battleTitle').textContent=`Сражение за ${n.name}`;$('battleIntro').textContent=`${h.name} ведёт отряд против ${battle.enemyName}. Победа позволит захватить объект.`;
 $('playerBattleName').textContent=h.name;$('enemyBattleName').textContent=battle.enemyName;
 $('playerUnitText').textContent=`Бойцы: ${state.troops} · Сила армии: ${battle.playerPower}`;$('enemyUnitText').textContent=opts.enemyHero?`Сила вражеского героя: ${power}`:`Сила охраны: ${power}`;
 $('battleLog').textContent='Выбери приказ для своего отряда.';$('spellBtn').textContent='✨ '+h.spell;$('spellBtn').disabled=false;
 beginSkirmish();$('battleModal').classList.add('open');runEnemyTurn(battle);
}
function updateBattleBars(){
 $('playerHpBar').style.width=Math.max(0,battle.playerHp/battle.playerMax*100)+'%';$('enemyHpBar').style.width=Math.max(0,battle.enemyHp/battle.enemyMax*100)+'%';
 $('playerHpText').textContent=`Здоровье: ${Math.max(0,Math.ceil(battle.playerHp))}/${battle.playerMax}`;$('enemyHpText').textContent=`Здоровье: ${Math.max(0,Math.ceil(battle.enemyHp))}/${battle.enemyMax}`;
}

