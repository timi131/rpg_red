// assets/warfare.js
// Георгранд 4.7 — battlefield presentation, siege engineering and active troop tactics.
(function(){
 const root=typeof globalThis!=='undefined'?globalThis:window;
 if(root.georgrandWarfareInstalled)return;
 root.georgrandWarfareInstalled=true;
 const baseCreature=root.creature,baseBeginSkirmish=root.beginSkirmish,basePaintField=root.paintField;
 const baseStrike=root.strike,baseEnchant=root.enchant,baseMarchUnit=root.marchUnit,baseOrderHex=root.orderHex;
 const baseInitSiege=root.initSiege,baseTowerShot=root.towerShot;
 const $=root.$||function(id){return document.getElementById(id)},palette=['#e6bf72','#9a80c7','#83b77a','#a8b6bd','#e17b50','#75c9cf'];
 const abilityNames={1:'Стена щитов',2:'Боевой залп',3:'Живительный круг',4:'Крылатый рывок',5:'Ядовитый залп',6:'Таранный натиск',7:'Ярость титана'};
 const abilityHints={
  1:'Укрепляет этот отряд и соседних союзников до их следующего хода.',
  2:'Поражает цель и ближайшие вражеские отряды в том же секторе.',
  3:'Выбери союзный отряд: восстановит здоровье и снимет яд.',
  4:'Выбери свободную клетку в пределах четырёх шагов. Полёт преодолевает стены.',
  5:'Выбери врага: отравленный удар наносит урон ещё три хода.',
  6:'Выбери врага на пути: стремительный натиск наносит повышенный урон и отбрасывает.',
  7:'Выбери врага: сокрушительный удар сильнее, если отряд ранен.'
 };
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,shortMotion()?12:ms));
 const rowOf=i=>Math.floor(i/boardWidth),colOf=i=>i%boardWidth;
 function hexDistance(a,b){
  const ay=rowOf(a),by=rowOf(b),aq=colOf(a)-((ay-(ay&1))/2),bq=colOf(b)-((by-(by&1))/2);
  return (Math.abs(aq-bq)+Math.abs(ay-by)+Math.abs(aq+ay-bq-by))/2;
 }
 function modelDetails(code){
  const s=species(code),c=palette[s.race]||palette[0],tier=s.tier,r=s.race;
  const rune=r===1?'<path d="M37 53l5-6 5 6-5 6zM58 53l5-6 5 6-5 6z" fill="none" stroke="#d8c4ff" stroke-width="2"/>':
   r===2?'<path d="M28 45q-12-14-14-2 8 1 14 9m44-7q12-14 14-2-8 1-14 9" fill="#82b87b" stroke="#d8e7a5" stroke-width="1.5"/>':
   r===3?'<path d="M29 45l-9-9 15 2m36 7 9-9-15 2" fill="#9aa7ad" stroke="#e1d6bd" stroke-width="2"/>':
   r===4?'<path d="M34 24l-9-13 17 7m24 6 9-13-17 7" fill="#d66d43" stroke="#ffcf83" stroke-width="2"/>':
   r===5?'<path d="M28 47q-13-11-17 1 10 8 18 5m43-6q13-11 17 1-10 8-18 5" fill="#68b7c4" stroke="#c0f4ee" stroke-width="2"/>':
   '<path d="M34 45l-6-8 13 3m25 5 6-8-13 3" fill="#b8c8d2" stroke="#f8e6bd" stroke-width="2"/>';
  const wings=tier===4?'<path d="M31 52Q2 22 9 61L29 73M69 52Q98 22 91 61L71 73" fill="#d7e6d2" fill-opacity=".22" stroke="'+c+'" stroke-width="3"/><path d="M13 58l13 6m61-6L74 64" stroke="#fff0c2" stroke-width="1.5"/>':'';
  const elite=tier===7?'<path d="M34 20L39 7 50 17 61 7 66 20" fill="none" stroke="#ffe7a0" stroke-width="3"/><path d="M50 29l4 7-4 7-4-7z" fill="#fff0a9" stroke="#7e4c2a" stroke-width="1.5"/>':'';
  const ranged=s.ranged?'<path d="M78 39q18 15 0 34M78 39l-7 17 7 17" fill="none" stroke="#f2d69a" stroke-width="2.5"/><path d="M75 56h17" stroke="#fff0c2" stroke-width="1.5"/>':'';
  const venom=tier===5?'<path d="M67 65l12 5-7 5-8-5z" fill="#a5d56a" stroke="#304d30" stroke-width="1.5"/>':'';
  const armor=tier===1||tier===6||tier===7?'<path d="M30 46l13 5 7-3 7 3 13-5-4 24H34z" fill="#263b47" fill-opacity=".32" stroke="'+c+'" stroke-width="2.4"/><path d="M42 53l8 5 8-5M50 58v10" fill="none" stroke="#ffe3a0" stroke-width="1.6"/>':'<path d="M34 53l9 4 7-3 7 3 9-4M39 65h22" fill="none" stroke="'+c+'" stroke-width="2.4"/>';
  const shoulder='<path d="M28 46l-8 5 6 9 10-5m36-9 8 5-6 9-10-5" fill="'+c+'" fill-opacity=".72" stroke="#f1d7a3" stroke-width="1.6"/>';
  const gem='<circle cx="50" cy="58" r="'+(tier>=6?4:3)+'" fill="'+(tier===5?'#9bdb71':tier===4?'#a8e9ff':c)+'" stroke="#fff0c0" stroke-width="1.3"/>';
  return '<g class="model-details" pointer-events="none">'+wings+shoulder+armor+rune+gem+venom+ranged+elite+'</g>';
 }
 root.creature=function(code){return baseCreature(code).replace(/<\/svg>$/,modelDetails(code)+'</svg>')};

 root.initSiege=function(){
  baseInitSiege();
  if(battle?.siege){
   const s=battle.siege;s.wallHP=Object.fromEntries(s.walls.map(i=>[i,i===24?1:2]));
   s.gateHP=1;s.gateOpen=false;s.ladderAt=null;s.ladderReady=true;s.ladderMode=false;s.ramRound=0;
  }
 };
 root.wallAt=function(i){
  const s=battle?.siege;
  if(!s||s.ladderAt===i||i===24&&s.gateOpen)return false;
  return s.walls.includes(i);
 };
 function effect(kind,at,extra){
  const field=$('field');if(!field||at==null)return;
  const el=document.createElement('span');el.className='warfare-effect '+kind+(extra?' '+extra:'');
  el.style.left=((colOf(at)+.5)*100/9.5)+'%';el.style.top=(rowOf(at)*18.4+10.2)+'%';field.append(el);
  if(el.animate&&!shortMotion()){
   try{const animation=el.animate([{opacity:0,transform:'translate(-50%,-50%) scale(.35)'},{opacity:1,transform:'translate(-50%,-50%) scale(1.2)'},{opacity:0,transform:'translate(-50%,-50%) scale(1.7)'}],{duration:720,easing:'ease-out'});
   Promise.resolve(animation.finished).then(()=>el.remove?.()).catch(()=>el.remove?.());}catch(e){setTimeout(()=>el.remove?.(),760)}
  }else setTimeout(()=>el.remove?.(),760);
  return el;
 }
 function hitNumber(u,amount,kind){
  const el=piece(u);if(!el)return;
  const hit=document.createElement('strong');hit.className='hit warfare-hit'+(kind?' '+kind:'');
  hit.textContent=(kind==='heal'?'+':'−')+amount;el.append(hit);
 }
 function damageBy(u,v,factor){
  const force=u.enemy?battle.enemyPower:battle.playerPower;
  let amount=force*factor*(u.power||1)*(1-(v.armor||0)/100);
  if(v.guard)amount*=.5;if(v.stone)amount*=typeof v.stone==='number'?v.stone:.5;
  amount=Math.max(1,Math.round(amount));v.hp=Math.max(0,v.hp-amount);hitNumber(v,amount,'');return amount;
 }
 function alliesOf(u){return living().filter(v=>v.enemy===u.enemy)}
 function enemiesOf(u){return living().filter(v=>v.enemy!==u.enemy)}
 function abilityReady(u){return !!u&&u.code!=null&&(u.abilityReadyRound||1)<=battle.round}
 function validAbilityTarget(u,i){
  if(!battle||!u||!Number.isInteger(i)||i<0||i>=boardWidth*boardHeight||u.code==null)return false;
  const tier=species(u.code).tier,v=occupant(i);
  if(tier===3)return !!v&&v.enemy===u.enemy;
  if(tier===4)return !wallAt(i)&&(!v||v===u)&&hexDistance(u.at,i)<=4;
  if(tier===6){const path=hexPath(u.at,i);return !!v&&v.enemy!==u.enemy&&path.length>0&&path.length<=6}
  return !!v&&v.enemy!==u.enemy;
 }
 function setCooldown(u,tier){u.abilityReadyRound=battle.round+(tier===7?3:2);u.abilityUsed=(u.abilityUsed||0)+1}
 async function animateAbility(u,target,tier){
  const a=piece(u),b=target&&piece(target);a?.classList.add('combat-ability');battleStance(a,tier===1?'guard':tier===3?'cast':'attack');if(b&&b!==a){b.classList.add('combat-impact');battleStance(b,tier===3?'idle':'hit')}
  effect(tier===5?'effect-venom':tier===7?'effect-rage':tier===4?'effect-wind':'effect-gold',target?target.at:u.at);
  if(!shortMotion()&&a){const art=battleMotionArt(a),dx=(b?.offsetLeft||0)-(a?.offsetLeft||0),dy=(b?.offsetTop||0)-(a?.offsetTop||0);unitMotionFlash(b||a,u,tier===3?'cast':'impact');await animateUnitMotion(art,u,tier===1?'guard':tier===3?'cast':tier===2||tier===5?'shoot':'attack',dx||14,dy)}
  setTimeout(()=>{a?.classList.remove('combat-ability');b?.classList.remove('combat-impact')},520);
 }
 async function performAbility(u,index,automatic){
  if(!battle||battle.busy||actor()!==u||!abilityReady(u))return false;
  const tier=species(u.code).tier;let target=index==null?null:occupant(index);
  if(tier!==1&&!validAbilityTarget(u,index))return false;
  if(tier===4&&occupant(index))return false;
  const current=battle;current.busy=true;
  try{paintField();
  if(tier===1){
   const protectedUnits=alliesOf(u).filter(v=>v===u||neighbours(u.at).includes(v.at));
   protectedUnits.forEach(v=>{v.guard=true});
   setCooldown(u,tier);await animateAbility(u,u,tier);
   $('battleLog').textContent=u.name+' формирует стену щитов. Соседние отряды укреплены.';
  }else if(tier===2){
   const row=rowOf(target.at),victims=enemiesOf(u).filter(v=>rowOf(v.at)===row||hexDistance(v.at,target.at)===1);
   victims.forEach(v=>damageBy(u,v,v===target?1.18:.48));
   setCooldown(u,tier);await animateAbility(u,target,tier);await Promise.all(victims.map(v=>reactToHit(piece(v),v,1,0)));
   $('battleLog').textContent=u.name+' выпускает боевой залп по '+victims.length+' вражеским отрядам.';
  }else if(tier===3){
   const amount=Math.max(18,Math.round(target.max*.27)),before=target.hp;
   target.hp=Math.min(target.max,target.hp+amount);target.poison=0;target.guard=true;
   hitNumber(target,Math.round(target.hp-before),'heal');
   setCooldown(u,tier);await animateAbility(u,target,tier);
   $('battleLog').textContent=u.name+' восстанавливает здоровье отряда «'+target.name+'» и снимает яд.';
  }else if(tier===4){
   let landing=index;
   if(target&&target!==u){const options=neighbours(target.at).filter(i=>!occupant(i)&&!wallAt(i)&&hexDistance(u.at,i)<=4);landing=options.sort((a,b)=>hexDistance(u.at,a)-hexDistance(u.at,b))[0]}
   if(landing==null||occupant(landing)||wallAt(landing)){current.busy=false;paintField();return false}
   const from=u.at,fromEl=piece(u),dest=$('field').children[landing];
   const dx=(dest?.offsetLeft||0)-(fromEl?.offsetLeft||0),dy=(dest?.offsetTop||0)-(fromEl?.offsetTop||0);
   battleFacing(u,fromEl,dx);battleStance(fromEl,'march');
   await battleAnimation(battleMotionArt(fromEl),[{transform:'none'},{transform:'translate('+dx*.5+'px,'+(dy*.5-24)+'px) scale(1.08)'},{transform:'translate('+dx+'px,'+dy+'px)'}],340);
   u.at=landing;u.gust=1.3;u.guard=true;paintField();
   setCooldown(u,tier);effect('effect-wind',from);await animateAbility(u,u,tier);
   $('battleLog').textContent=u.name+' перелетает через поле и занимает новую позицию.';
  }else if(tier===5){
   target.poison=3;target.poisonDamage=6;const amount=damageBy(u,target,.72);
   setCooldown(u,tier);await animateAbility(u,target,tier);await reactToHit(piece(target),target,1,0);
   $('battleLog').textContent=u.name+' отравляет отряд «'+target.name+'» · −'+amount+' здоровья и яд на три хода.';
  }else if(tier===6){
   const path=hexPath(u.at,target.at);
   if(path.length>1){const landing=path.length>2?path[path.length-2]:u.at;if(landing!==u.at){effect('effect-dust',u.at);const a=piece(u),d=$('field').children[landing],dx=(d?.offsetLeft||0)-(a?.offsetLeft||0),dy=(d?.offsetTop||0)-(a?.offsetTop||0);battleFacing(u,a,dx);battleStance(a,'march');await animateUnitMotion(battleMotionArt(a),u,'march',dx,dy);u.at=landing;paintField()}}
   const amount=damageBy(u,target,1.62);
   const retreat=neighbours(target.at).filter(i=>!occupant(i)&&!wallAt(i)).sort((a,b)=>hexDistance(u.at,b)-hexDistance(u.at,a))[0];
   if(retreat!=null)target.at=retreat;
   setCooldown(u,tier);await animateAbility(u,target,tier);await reactToHit(piece(target),target,1,0);
   $('battleLog').textContent=u.name+' прорывается тараном · −'+amount+' здоровья.';
  }else{
   const amount=damageBy(u,target,u.hp/u.max<.62?2.2:1.72);
   u.gust=1.18;setCooldown(u,tier);await animateAbility(u,target,tier);await reactToHit(piece(target),target,1,0);
   $('battleLog').textContent=u.name+' впадает в ярость · сокрушительный удар −'+amount+'.';
  }
  current.abilityMode=false;await wait(260);if(battle!==current)return true;
  await advanceBattleTurn(current);return true;
  }catch(error){recoverBattle(current,error);return false}
 }
 function aiAbility(u){
  if(!u||u.code==null||!abilityReady(u))return null;
  const tier=species(u.code).tier,foes=enemiesOf(u),friends=alliesOf(u);
  if(tier===1)return friends.some(v=>v.hp/v.max<.66)?{index:null}:null;
  if(tier===3){const weak=friends.filter(v=>v.hp/v.max<.72).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];return weak?{index:weak.at}:null}
  const target=targetsFor(u).map(t=>t.v).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
  if(tier===2&&target&&foes.filter(v=>rowOf(v.at)===rowOf(target.at)||hexDistance(v.at,target.at)===1).length>1)return {index:target.at};
  if(tier===5&&target&&!target.poison)return {index:target.at};
  if(tier===6&&target&&hexPath(u.at,target.at).length>0&&hexPath(u.at,target.at).length<=4)return {index:target.at};
  if(tier===7&&target&&u.hp/u.max<.72)return {index:target.at};
  if(tier===4&&target&&hexDistance(u.at,target.at)>2){
   const landing=Array.from({length:boardWidth*boardHeight},(_,i)=>i).filter(i=>!occupant(i)&&!wallAt(i)&&hexDistance(u.at,i)<=4)
    .sort((a,b)=>hexDistance(a,target.at)-hexDistance(b,target.at))[0];
   if(landing!=null)return {index:landing};
  }
  return null;
 }
 function updateWarfareControls(){
  const tactic=$('tacticBtn'),siege=$('siegePanel'),info=$('siegeInfo'),ladder=$('siegeLadder'),ram=$('ramGate');
  if(!battle){tactic.hidden=true;siege.hidden=true;return}
  const u=actor(),own=!!u&&!u.enemy&&!battle.busy;
  tactic.hidden=!u||u.enemy||u.code==null;
  if(!tactic.hidden){
   const tier=species(u.code).tier,ready=abilityReady(u);
   tactic.textContent=(battle.abilityMode?'Выбери цель · ':'✦ ')+abilityNames[tier]+(ready?'':' · перезарядка');
   tactic.title=abilityHints[tier];tactic.disabled=!own||!ready;
  }
  siege.hidden=!battle.siege;
  if(battle.siege){
   const s=battle.siege;info.textContent='Ворота: '+(s.gateOpen?'пролом открыт':'закрыты')+' · Стены: '+s.walls.length+'/5 · Башни: '+s.tower;
   $('catapult').textContent=s.catapultMode?'Отменить выбор цели':'Катапульта';
   if(s.catapultMode)for(const i of s.walls)$('field').children[i]?.classList.add('ability-target');
   ladder.disabled=!own||!s.ladderReady;ladder.textContent=s.ladderMode?'Выбери стену…':'Штурмовая лестница';
   ram.disabled=!own||s.gateOpen||!s.walls.includes(24)||!neighbours(24).includes(u.at);
  }
 }
 root.paintField=function(){
  basePaintField();if(!battle){updateWarfareControls();return}
  const field=$('field');
  field.classList.toggle('siege-field',!!battle.siege);
  (battle.units||[]).forEach(u=>{
   const el=piece(u);if(!el)return;
   if(u.code!=null){const tier=species(u.code).tier;el.classList.add('unit-tier-'+tier);if(species(u.code).ranged)el.classList.add('unit-ranged');if(u.marching)el.classList.add('unit-marching')}
  });
  if(battle.abilityMode)for(let i=0;i<boardWidth*boardHeight;i++){const cell=field.children[i];if(validAbilityTarget(actor(),i))cell.classList.add('ability-target');cell.classList.add('ability-mode')}
  if(battle.siege){
   paintSiegeStructures(field,battle.siege);
   playBattlefieldEvent(field,battle);
  }
  updateWarfareControls();
 };
 root.beginSkirmish=function(){baseBeginSkirmish();if(battle)battle.units.forEach(u=>{u.abilityReadyRound=1;u.abilityUsed=0});updateWarfareControls()};
 root.strike=async function(u,v,spell,shot=canShoot(u),reply=false){
  const attacker=piece(u),victim=piece(v);attacker?.classList.add(spell?'combat-cast':shot?'combat-ranged':'combat-melee');
  try{return await baseStrike(u,v,spell,shot,reply)}
  finally{attacker?.classList.remove('combat-cast','combat-ranged','combat-melee');victim?.classList.remove('combat-impact')}
 };
 root.enchant=async function(id,target){
  if(battle){battle.lastSpell=id;effect(id===0||id===4?'effect-fire':id===1||id===5?'effect-water':id===2||id===6?'effect-earth':'effect-arcane',target.at)}
  const cell=piece(target);cell?.classList.add('combat-spell-impact');
  try{return await baseEnchant(id,target)}finally{cell?.classList.remove('combat-spell-impact')}
 };
 root.marchUnit=async function(u,path){u.marching=true;try{return await baseMarchUnit(u,path)}finally{u.marching=false;if(battle)paintField()}};
 root.orderHex=async function(i,command){
  if(!battle||battle.busy||!Number.isInteger(i)||i<0||i>=boardWidth*boardHeight)return;
  const u=actor();
  if(battle.siege?.catapultMode&&!u.enemy&&!command){
   if(battle.siege.walls.includes(i))fireCatapult(i);
   return;
  }
  if(battle.siege?.ladderMode&&!u.enemy&&wallAt(i)){
   const s=battle.siege;s.ladderAt=i;s.ladderReady=false;s.ladderMode=false;
   $('battleLog').textContent='Штурмовая лестница установлена. По этой клетке можно пройти через стену.';
   paintField();await baseOrderHex(u.at,'guard');return;
  }
  if(battle.abilityMode&&!u.enemy){await performAbility(u,i,false);return}
  if(u.enemy){const plan=aiAbility(u);if(plan){await performAbility(u,plan.index,true);return}}
  if(command&&battle.siege)battle.siege.catapultMode=false;
  return baseOrderHex(i,command);
 };
 root.fireCatapult=function(target){
  const s=battle?.siege;if(!s||battle.busy||actor().enemy||s.last===battle.round)return;
  if(!s.walls.length&&!s.tower)return;
  s.catapultMode=false;s.last=battle.round;const i=s.walls.includes(target)?target:s.walls.includes(24)?24:s.walls[0];if(i==null){s.tower--;queueBattlefieldEvent(battle,25,'catapult');$('battleLog').textContent='Катапульта разрушила башню.';paintField();return}queueBattlefieldEvent(battle,i,'catapult');
  if(i===24){s.gateHP=0;s.gateOpen=true;s.walls=s.walls.filter(j=>j!==24);$('battleLog').textContent='Каменное ядро разбивает главные ворота!'}
  else{s.wallHP[i]=Math.max(0,(s.wallHP[i]||2)-1);if(!s.wallHP[i])s.walls=s.walls.filter(j=>j!==i);$('battleLog').textContent='Каменное ядро повреждает крепостную стену.'}
  paintField();
 };
 root.towerShot=function(){
  const s=battle?.siege;if(!s||!s.tower||s.shot===battle.round)return;
  const target=living().filter(u=>!u.enemy).sort((a,b)=>b.hp-a.hp)[0];if(target)queueBattlefieldEvent(battle,target.at,'tower');baseTowerShot();
 };
 root.ramGate=async function(){
  const s=battle?.siege,u=battle&&actor();
  if(!s||!u||u.enemy||battle.busy||s.gateOpen||!s.walls.includes(24))return false;
  if(!neighbours(24).includes(u.at)){showToast('Подведи отряд к главным воротам.');return false}
  const power=u.tier===6?2:1;s.gateHP=Math.max(0,(s.gateHP??1)-power);
  if(!s.gateHP){s.gateOpen=true;s.walls=s.walls.filter(i=>i!==24)}
  $('battleLog').textContent=s.gateOpen?'Таран проломил ворота!':'Таран расшатывает ворота. Прочность: '+s.gateHP;
  paintField();queueBattlefieldEvent(battle,24,'ram');await baseOrderHex(u.at,'guard');return true;
 };
 root.performWarfareAbility=performAbility;root.warfareAbilityNames=abilityNames;
 $('catapult').onclick=()=>{
  const s=battle?.siege;if(!s||battle.busy||actor().enemy||s.last===battle.round)return;
  if(!s.walls.length){fireCatapult();return}
  s.catapultMode=!s.catapultMode;s.ladderMode=false;battle.abilityMode=false;battle.chant=null;
  $('battleLog').textContent=s.catapultMode?'Выбери ворота или участок стены.':'Выбор цели отменён.';
  paintField();
 };
 $('ramGate').onclick=()=>root.ramGate();
 $('siegeLadder').onclick=()=>{
  if(!battle?.siege||!battle.siege.ladderReady||actor().enemy||battle.busy)return;
  battle.siege.catapultMode=false;battle.siege.ladderMode=true;$('battleLog').textContent='Выбери подсвеченный участок стены для установки лестницы.';paintField();
 };
 $('tacticBtn').onclick=()=>{
  if(!battle||battle.busy||actor().enemy)return;
  const u=actor();if(u.code==null||!abilityReady(u))return;
  const tier=species(u.code).tier;
  if(tier===1){performAbility(u,null,false);return}
  if(battle.siege){battle.siege.catapultMode=false;battle.siege.ladderMode=false}
  battle.abilityMode=!battle.abilityMode;battle.chant=null;
  $('battleLog').textContent=battle.abilityMode?abilityHints[tier]:'Выбор тактической способности отменён.';paintField();
 };
 $('tacticBtn').hidden=true;$('siegePanel').hidden=true;
})();

window.georgrandLoadedParts.push(11);
// GG_MODULE_END
