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
 if(at&&n.type==='town'&&isPlayerOwner(d.owner))add('Открыть город',openCity,'primary');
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
 const d=state.nodes[id];if(d.found)return;d.found=true;state.gold+=80;state.crystal+=1;state.wood+=2;log('В сундуке найдены 80 золотых, 2 древесины и кристалл.');actionNode=null;render();showToast('Находка собрана!');
}
function collectArtifact(id){
 const d=state.nodes[id];if(d.found)return;d.found=true;
 const artifacts=[
  {name:'Кольцо каменной воли',attack:2,desc:'+2 к силе армии'},
  {name:'Печать следопыта',attack:1,desc:'+1 к силе армии'},
  {name:'Осколок короны',attack:3,desc:'+3 к силе армии'}
 ];
 const owned=state.roster[state.activeIndex].artifacts||[];
 const art=artifacts[owned.length%artifacts.length];owned.push(art);
 log(`Найден артефакт «${art.name}» (${art.desc}).`);actionNode=null;render();showToast(`Получен артефакт: ${art.name}`);
}
function renderRoster(){
 if(!state.roster)return;
 document.querySelector('.roster-tools').hidden=state.roster.length<2;
 const list=$('rosterList');list.innerHTML='';
 state.roster.forEach((r,i)=>{
  const h=heroById(r.id),b=document.createElement('button');
  b.className='roster-item'+(i===state.activeIndex?' active':'');
  b.textContent=h.name+' · '+composition(r);
  b.title=`Позиция: ${getNode(r.pos).name}; артефактов: ${(r.artifacts||[]).length}`;
  b.onclick=()=>switchHero(i);list.append(b);
 });
 const select=$('transferTarget');select.innerHTML='';
 state.roster.forEach((r,i)=>{if(i!==state.activeIndex){const o=document.createElement('option');o.value=i;o.textContent=heroById(r.id).name;select.append(o)}});
 const canTransfer=state.roster.length>1&&state.roster.some((r,i)=>i!==state.activeIndex&&r.pos===state.playerPos)&&state.troops>=3;
 $('transferBtn').disabled=!canTransfer;$('transferTarget').disabled=!canTransfer;
 $('rosterHint').textContent=state.roster.length<2?'Найми второго героя в таверне.':'Передача доступна, когда оба героя находятся в одной точке.';
}
function switchHero(index){
 if(index===state.activeIndex)return;
 const target=state.roster[index];if(!target)return;
 state.roster[state.activeIndex].pos=state.playerPos;state.roster[state.activeIndex].troops=state.troops;state.roster[state.activeIndex].hp=state.playerHp;
 syncPlayerKingdom();
 state.moves=target.points??daily(target.id);state.activeIndex=index;state.hero=target.id;state.playerPos=target.pos;state.troops=target.troops;state.playerHp=target.hp;
 actionNode=null;log(`Теперь под управлением герой ${heroById(state.hero).name}.`);render();centerHero();
}
function transferTroops(){
 const idx=Number($('transferTarget').value),target=state.roster[idx];
 if(!target||target.pos!==state.playerPos){showToast('Герои должны находиться в одной точке.');return}
 if(state.troops<3){showToast('Нужно оставить себе хотя бы одного бойца.');return}
 const giver=state.roster[state.activeIndex];
 maintainRanks(target).push(...maintainRanks(giver).splice(-2));
 state.troops-=2;target.troops+=2;state.roster[state.activeIndex].troops=state.troops;syncPlayerKingdom();
 log(`Передано два бойца герою ${heroById(target.id).name}.`);render();
}
function updateHireOptions(){
 const select=$('hireHeroSelect');select.innerHTML='';
 const hired=new Set(state.roster.map(r=>r.id));
 HEROES.filter(h=>!hired.has(h.id)).forEach(h=>{const o=document.createElement('option');o.value=h.id;o.textContent=`${h.name} — ${h.title}`;select.append(o)});
 $('hireHeroBtn').disabled=state.roster.length>=3||select.options.length===0;
}
function hireHero(){
 const id=$('hireHeroSelect').value;
 if(state.roster.length>=3){showToast('В отряде может быть не больше трёх героев.');return}
 if(!id){showToast('В таверне больше нет свободных героев.');return}
 if(state.gold<250){showToast('Нужно 250 золота для найма героя.');return}
 state.gold-=250;const k=nation(atTown())*3;state.roster.push({id,ranks:[k,k,k,k+1],pos:state.playerPos,troops:4,hp:100,artifacts:[]});syncPlayerKingdom();
 log(`В таверне нанят герой ${heroById(id).name}. Он ожидает в столице с четырьмя бойцами.`);
 updateHireOptions();render();showToast('Новый герой присоединился к походу.');
}
function reinforce(id){
 if(state.troops<3){showToast('Оставь хотя бы одного бойца в отряде.');return}
 state.troops-=2;state.nodes[id].garrison+=3;syncPlayerKingdom();log(`Гарнизон объекта «${getNode(id).name}» усилен.`);render();
}
function startBattle(id,opts={}){
 const n=getNode(id),d=state.nodes[id],h=heroById(state.hero);
 const defendingKingdom=kingdomById(d.owner);
 let power=opts.enemyHero?(state.enemyStrength||9):(defendingKingdom?Math.max(d.guard||0,Math.ceil((d.garrison||0)/2),Math.ceil((defendingKingdom.army||0)/5),6):(d.guard||6));
 if(n.type==='camp'&&!opts.enemyHero)power=10;
 const artifactBonus=(state.roster[state.activeIndex]?.artifacts||[]).reduce((sum,a)=>sum+(a.attack||0),0);
 battle={node:id,targetOwner:d.owner,enemyHero:!!opts.enemyHero,enemyName:opts.enemyHero?'Вражеский герой — капитан Чёрного Знамени':defendingKingdom?`Армия королевства «${defendingKingdom.name}»`:n.type==='camp'?'Стража Чёрного Знамени':`Стража: ${n.name}`,enemyMax:power*14,enemyHp:power*14,playerMax:100+state.troops*2,playerHp:state.playerHp,playerPower:h.power+Math.floor(state.troops/2)+artifactBonus+(state.roster[state.activeIndex].tempered?4:0),enemyPower:power,spellUsed:false,round:1,enemyType:n.type};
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
