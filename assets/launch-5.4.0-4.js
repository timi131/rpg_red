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
   else if(battle.neutralCount)unit('Нейтральный отряд','raider',true,25,battle.enemyHp,battle.neutralCount);
   else unit('Чёрная стража','raider',true,25,battle.enemyHp-back,battle.enemyPower-foeCount);
  }
 });
 if(foeCount&&!enemyGroups.length&&!battle.neutralCount){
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
 const forecast=$('attackForecast');
 paintInitiative();
 forecast.textContent=own?'Наведи курсор на врага или коснись цели для прогноза.':'';
 forecast.hidden=!own;
 let touchTarget=null;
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
  const preview=own&&v&&v.enemy!==u.enemy&&battle.chant==null&&!battle.abilityMode&&!siege?.catapultMode&&!siege?.ladderMode;
  const describe=()=>{forecast.textContent=forecastText(v,attackForecast(u,v))};
  if(preview){cell.onpointerenter=describe;cell.onfocus=describe}
  cell.onclick=e=>{
   if(!own)return;
   if(preview&&e?.pointerType==='touch'&&touchTarget!==i){touchTarget=i;describe();return}
   orderHex(i);
  };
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
  if(stopsInMoat(u,at)){
   u.hp=Math.max(0,u.hp-4);paintField();break;
  }
 }
}
function strikeDamage(u,v,spell,shot,reply,roll){
 const h=heroById(state.hero);
 let amount=spell?h.spellDamage+modifiers(state.roster[state.activeIndex]).magic+(state.roster[state.activeIndex].runes?10:0)+(h.id==='shoroh'?4:0):(u.enemy?battle.enemyPower*1.9:battle.playerPower*1.45)*(shot?.75:u.ranged?.55:1)*(.7+.3*countOf(u)/u.count);
 if(!spell&&u.enemy&&battle.enemyRanks?.length)amount*=Math.min(1,.5+u.count/battle.enemyRanks.length);
 if(!spell)amount*=(u.power||1)*(1-(v.armor||0)/100);
 if(u.enemy)amount*=1-modifiers(state.roster[state.activeIndex]).ward/100;
 if(!spell){
  if(u.tier===6)amount*=1.18;
  if(u.tier===7&&u.hp<u.max*.6)amount*=1.3;
  if(v.tier===1)amount*=.92;
  amount*=roll;
 }
 if(reply)amount*=.6;
 if(v.stone)amount*=typeof v.stone==='number'?v.stone:.5;
 if(u.gust)amount*=typeof u.gust==='number'?u.gust:1.4;
 if(v.guard)amount*=.5;
 if(u.enemy&&h.id==='torvald')amount*=.68;
 return Math.max(1,Math.round(amount));
}
function hpAfterStrike(u,v,amount){
 const hp=Math.max(0,v.hp-amount);
 return u.enemy&&state.hero==='eivel'&&!battle.healed&&hp>0?Math.min(v.max,hp+25):hp;
}
function attackRoute(u,v){
 const shot=canShoot(u)&&!neighbours(u.at).includes(v.at);
 const path=shot?[]:hexPath(u.at,v.at).slice(1,-1).slice(0,stackSpeed(u));
 return {shot,path};
}
function stopsInMoat(u,at){return battle.siege&&at%boardWidth===5&&!u.enemy&&u.tier!==4}
function attackForecast(u,v){
 const {shot,path}=attackRoute(u,v);
 const moat=path.findIndex(at=>stopsInMoat(u,at));
 const at=moat>=0?path[moat]:path.at(-1)??u.at;
 const from=moat>=0?{...u,hp:Math.max(0,u.hp-4)}:u;
 if(!from.hp||!shot&&!neighbours(at).includes(v.at))return null;
 const rolls=[1,1.2,2];
 const damage=rolls.map(roll=>strikeDamage(from,v,false,shot,false,roll));
 const targetHp=damage.map(amount=>hpAfterStrike(from,v,amount));
 const fallen=(target,hp)=>Math.max(0,countOf(target)-countOf({...target,hp}));
 const losses=targetHp.map(hp=>fallen(v,hp));
 const reply=[];
 if(!shot&&v.retaliatedRound!==battle.round){
  for(const hp of targetHp){
   if(!hp){reply.push(0);continue}
   const defender={...v,hp};
   for(const roll of rolls){
    const amount=strikeDamage(defender,from,false,false,true,roll);
    reply.push(fallen(u,hpAfterStrike(defender,from,amount)));
   }
  }
 }
 return {damage,losses,reply,shot,moatLoss:fallen(u,from.hp)};
}
function forecastText(v,result){
 if(!result)return v.name+' · атака недоступна с текущей позиции.';
 const range=values=>{
  const low=Math.min(...values),high=Math.max(...values);
  return low===high?String(low):low+'–'+high;
 };
 const {damage,losses,reply,shot,moatLoss}=result;
 return v.name+' · '+(shot?'выстрел':'ближний бой')+' · урон '+range(damage)+' · потери врага '+range(losses)+
  (reply.length?' · потери от ответа '+range(reply.map(loss=>Math.max(0,loss-moatLoss))):'')+
  (moatLoss?' · потери во рву '+moatLoss:'');
}
function paintInitiative(){
 const queue=$('turnQueue');queue.replaceChildren();
 for(const u of battle.units.slice(battle.turn).filter(u=>u.hp>0)){
  const item=document.createElement('li');
  item.className=u.enemy?'queue-enemy':'queue-ally';
  if(u===actor())item.setAttribute('aria-current','step');
  item.textContent=u.name+' ×'+countOf(u);
  if(u.waitedRound===battle.round)item.textContent+=' · ждёт';
  item.setAttribute('aria-label',(u.enemy?'Враг. ':'Союзник. ')+item.textContent);
  queue.append(item);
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
 const roll=spell?1:Math.random()<.05?2:Math.random()<.15?1.2:1;
 const amount=strikeDamage(u,v,spell,shot,reply,roll);
 if(!spell&&u.tier===5)v.poison=2;
 v.hp=hpAfterStrike(u,v,amount);
 if(u.enemy&&state.hero==='eivel'&&!battle.healed&&v.hp>0)battle.healed=true;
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
 const attack=target&&!stand?attackRoute(u,target):null;
 const shot=attack?.shot||false;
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
   await marchUnit(u,flight?[i]:attack?attack.path:path.slice(1,stackSpeed(u)+1));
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

// assets/game-4.js
function finishBattle(win){
 const id=battle.node,n=getNode(id),h=heroById(state.hero);$('battleModal').classList.remove('open');
 if(win){
  if(!battle.enemyHero&&!state.nodes[id].awarded){
   state.nodes[id].awarded=true;
   gainXP(60+8*battle.enemyPower);
   const spoils=modifiers(state.roster[state.activeIndex]).spoils;if(spoils){state.gold+=spoils;log('Трофеи героя: +'+spoils+' золота.');}
   if(['ruins','town','tower','mountain','forest'].includes(n.type))findRelic();
  }
  const d=state.nodes[id]||{},oldOwner=battle.targetOwner;state.playerHp=100;const roster=state.roster[state.activeIndex];
  const casualties=battle.units.filter(u=>!u.enemy).flatMap(u=>Array(u.count-countOf(u)).fill(u.code));
  for(const k of casualties){const i=roster.ranks.indexOf(k);if(i>=0&&roster.ranks.length>1)roster.ranks.splice(i,1)}
  state.troops=roster.ranks.length;
  if(battle.enemyHero){gainXP(40+Math.min(160,8*battle.enemyPower));const k=kingdomById(battle.enemyKingdom);if(k){aiInit(k);const h=battle.enemyCommander==='deputy'?k.deputy:k;if(h){aiBattleLosses(h,battle.units,true);aiRetreat(k,h);worldEvent('battle',playerKingdom().name+' разбило армию '+k.name+'.')}}state.enemyStrength=Math.max(5,(state.enemyStrength||9)-2);state.enemyPos='enemycamp';state.gold+=75;log('Вражеский герой разбит и отступает. Найдено 75 золотых.');state.roster[state.activeIndex].troops=state.troops;state.roster[state.activeIndex].hp=state.playerHp;syncPlayerKingdom();battle=null;actionNode=null;render();return}
  d.guard=0;
  if(n.type==='neutral'||n.type==='resource'){
   if(n.type==='neutral')d.found=true;
   state.roster[state.activeIndex].troops=state.troops;
   state.roster[state.activeIndex].hp=state.playerHp;
   syncPlayerKingdom();log('Охрана разбита.');battle=null;actionNode=id;render();return;
  }
  d.owner=state.playerKingdomId;recordConquest(n,oldOwner,d.owner);d.garrison=Math.max(4,h.id==='adelin'?7:5);
  const defeated=kingdomById(oldOwner);
  if(defeated&&defeated.capitalId===id){defeated.alive=false;defeated.army=0;defeated.ranks=[];if(defeated.deputy){defeated.deputy.army=0;defeated.deputy.ranks=[];}recordFall(defeated);for(const q of Object.values(state.nodes))if(q.owner===defeated.id){q.owner=null;q.guard=Math.max(q.guard||0,q.garrison||0);q.garrison=0;q.reserve=[]}log(`Столица пала! Королевство «${defeated.name}» потеряло свою корону.`)}
  if(h.id==='morveina')state.troops+=2;
  syncPlayerKingdom();
  if(n.type==='ruins'){state.crystal+=1;state.gold+=30;log('Древние камни очищены. Найден кристалл и 30 золотых.')}
  else if(n.type==='camp'){log('Вражеский лагерь захвачен. Путь к новым землям открыт.');showToast('Лагерь захвачен!')}
  else log(`Захвачен объект «${n.name}». Теперь он приносит ресурсы.`);
  if(n.type==='gold'||n.type==='wood'||n.type==='crystal')log(`Гарнизон оставлен на объекте: ${d.garrison}.`);
 }else{
  if(battle.enemyHero){const k=kingdomById(battle.enemyKingdom),h=k&&(battle.enemyCommander==='deputy'?k.deputy:k);if(h){aiBattleLosses(h,battle.units,false);h.xp+=35;h.level=1+Math.floor(h.xp/100)}}
  state.playerHp=65;state.troops=Math.max(1,state.troops-2);state.playerPos=state.playerCapitalId||'town';state.moves=0;syncPlayerKingdom();log(`Поражение у объекта «${n.name}». Герой отступает в столицу.`);
 }
 battle=null;actionNode=win?id:null;campaignResult();render();if(!win)followHero();
}
function moveEnemy(){
 if((state.kingdoms||[]).length>1)return;
 const targets=NODES.filter(n=>['gold','wood','crystal'].includes(n.type)&&isPlayerOwner(state.nodes[n.id].owner));
 let target=targets.length?targets.sort((a,b)=>distance(state.enemyPos,a.id)-distance(state.enemyPos,b.id))[0]:getNode(state.nodes[state.playerPos]?state.playerPos:state.playerCapitalId);
 if(state.enemyPos!==target.id){const next=shortestNext(state.enemyPos,target.id);if(next)state.enemyPos=next}
 if(state.enemyPos===state.playerPos){
  log('Вражеский герой настиг твой отряд!');
  setTimeout(()=>startBattle(state.playerPos,{enemyHero:true}),250);
  return;
 }
 if(targets.length&&state.enemyPos===target.id){
  const d=state.nodes[target.id],attackPower=7;
  if(d.garrison>=attackPower){d.garrison-=2;log(`Вражеский герой атаковал ${target.name}, но гарнизон удержал объект.`)}
  else{d.owner='enemy';d.garrison=5;log(`Враг отвоевал объект «${target.name}». Доход от него потерян!`)}
 }
}
function distance(from,to){
 const q=[[from,0]],seen=new Set([from]);while(q.length){const [id,dist]=q.shift();if(id===to)return dist;for(const x of getNode(id).links){if(!seen.has(x)){seen.add(x);q.push([x,dist+1])}}}return 999
}
function shortestNext(from,to){
 const q=[[from,[]]],seen=new Set([from]);while(q.length){const [id,path]=q.shift();if(id===to)return path[0]||null;for(const x of getNode(id).links){if(!seen.has(x)){seen.add(x);q.push([x,[...path,x]])}}}return null
}
function kingdomIncome(k){
 const income={gold:0,wood:0,crystal:0};
 NODES.forEach(n=>{
  if(state.nodes[n.id]?.owner!==k.id)return;
  if(n.type==='town')income.gold+=tax(townData(n));
  if(n.type==='gold')income.gold+=n.rate||40;
  if(n.type==='wood')income.wood+=n.rate||2;
  if(n.type==='crystal')income.crystal+=n.rate||1;
 });
 income.gold+=realmTalentIncome(k)+diplomacyTradeIncome(k);
 k.gold+=income.gold;k.wood+=income.wood;k.crystal+=income.crystal;
 return income;
}
function runKingdomAI(k){runCampaignAI(k)}
function randomEvent(){
 const roll=Math.random();
 if(roll<0.22){const amount=35+Math.floor(Math.random()*46);state.gold+=amount;log(`Случайное событие: путники оставили в лагере ${amount} золотых.`);showToast(`Находка: +${amount} золота`)}
 else if(roll<0.38){const amount=1+Math.floor(Math.random()*2);state.wood+=amount;log(`Случайное событие: найден запас древесины (+${amount}).`);showToast(`Найдено древесины: +${amount}`)}
 else if(roll<0.52){state.crystal+=1;log('Случайное событие: у старого святилища найден кристалл.');showToast('Найден кристалл!')}
 else if(roll<0.66){state.troops=Math.max(1,state.troops-1);state.roster[state.activeIndex].troops=state.troops;syncPlayerKingdom();log('Случайное событие: ночная засада! Потерян один боец.');showToast('Ночная засада: −1 боец')}
 else if(roll<0.78){state.playerHp=Math.min(100,state.playerHp+15);state.roster[state.activeIndex].hp=state.playerHp;log('Случайное событие: странствующий лекарь помог герою (+15 здоровья).');showToast('Лекарь восстановил здоровье')}
 else log('Случайное событие: над Белым Кряжем пронёсся холодный ветер. Ночь прошла спокойно.');
}
function endDay(){
 if(!state||battle||marching)return;
 if(state.seats){multiplayerEnd();return}
 if(state.won||state.lost)return;
 syncPlayerKingdom();diplomacyDay();
 const playerIncome=kingdomIncome(playerKingdom());
 state.gold=playerKingdom().gold;state.wood=playerKingdom().wood;state.crystal=playerKingdom().crystal;
 log(`Начался новый день. Твои владения принесли: +${playerIncome.gold} золота, +${playerIncome.wood} древесины, +${playerIncome.crystal} кристаллов.`);
 (state.kingdoms||[]).filter(k=>k.ai&&k.alive).forEach(k=>{
  const income=kingdomIncome(k);
  if(income.gold+income.wood+income.crystal>0)log(`Королевство «${k.name}» получило доход: +${income.gold} золота, +${income.wood} древесины, +${income.crystal} кристаллов.`);
  if(!tutorialActive()&&!storyGrace())runKingdomAI(k);
 });
 if(!tutorialActive()&&!storyGrace()){randomEvent();adventureDay();}syncPlayerKingdom();state.day++;diplomacyExpireTruces();weeklyMuster();for(const r of state.roster){r.points=daily(r.id);restMana(r)}state.moves=daily(state.hero);state.roster[state.activeIndex].pos=state.playerPos;state.roster[state.activeIndex].troops=state.troops;state.roster[state.activeIndex].hp=state.playerHp;actionNode=null;render();if(storyActive())storyCheckpoint();if(!storyGrace())encounterEnemy(true);
}
// A save is decoded and checked before it can replace a running game.
function decodeGameSave(raw){
 const saved=typeof raw==='string'?JSON.parse(raw):JSON.parse(JSON.stringify(raw));
 const data=saved?.map?validateMapData(saved.map):null;
 const candidate=saved?.state||saved;
 if(!candidate||typeof candidate!=='object'||Array.isArray(candidate)||!candidate.nodes||typeof candidate.nodes!=='object'||Array.isArray(candidate.nodes))throw Error('Некорректная партия');
 const nodes=data?.nodes||NODES,cols=data?.grid.columns||GRID_COLS,rows=data?.grid.rows||GRID_ROWS;
 const ids=new Set(nodes.map(n=>n.id));
 const validPos=id=>typeof id==='string'&&(ids.has(id)||(/^@\d+$/.test(id)&&Number(id.slice(1))<cols*rows));
 if(!HEROES.some(h=>h.id===candidate.hero)||!validPos(candidate.playerPos))throw Error('Неизвестный герой или позиция');
 for(const key of ['day','gold','wood','crystal','troops','playerHp','moves']){
  if(!Number.isFinite(candidate[key])||candidate[key]<0)throw Error('Некорректное поле '+key);
 }
 if(!Number.isInteger(candidate.day)||candidate.day<1||candidate.troops<1)throw Error('Некорректный день или армия');
 if(candidate.roster!=null){
  if(!Array.isArray(candidate.roster)||!candidate.roster.length||candidate.roster.length>HERO_LIMIT||!candidate.roster.every(r=>r&&HEROES.some(h=>h.id===r.id)&&validPos(r.pos)&&Number.isFinite(r.troops)&&r.troops>=1))throw Error('Некорректные герои');
  const i=candidate.activeIndex??0;if(!Number.isInteger(i)||i<0||i>=candidate.roster.length)throw Error('Некорректный активный герой');
 }
 if(candidate.kingdoms!=null&&(!Array.isArray(candidate.kingdoms)||candidate.kingdoms.some(k=>!k||!ids.has(k.capitalId)||typeof k.id!=='string')))throw Error('Некорректные королевства');
 if(candidate.playerCapitalId&&!ids.has(candidate.playerCapitalId))throw Error('Столица отсутствует');
 if(candidate.story&&!storyChapters[candidate.story.chapter])throw Error('Глава кампании отсутствует');
 for(const n of nodes)if(candidate.nodes[n.id]!=null&&(typeof candidate.nodes[n.id]!=='object'||Array.isArray(candidate.nodes[n.id])))throw Error('Некорректное владение');
 return {state:candidate,map:data};
}
function savedGameFor(key){
 for(const slot of [key,key+'.backup']){
  try{const raw=localStorage.getItem(slot);if(raw)return {save:decodeGameSave(raw),backup:slot!==key}}catch(e){}
 }
 return null;
}
function writeGameSave(key){
 if(!state||battle||marching)throw Error('Сначала заверши действие');
 if(state.roster?.[state.activeIndex])Object.assign(state.roster[state.activeIndex],{pos:state.playerPos,troops:state.troops,hp:state.playerHp});
 syncPlayerKingdom();state.terrain=[...mapTerrain];
 const raw=JSON.stringify({state,map:mapData()});
 let prior=null;try{const v=localStorage.getItem(key);if(v){decodeGameSave(v);prior=v}}catch(e){}
 localStorage.setItem(key,raw);
 // setItem is atomic; a full quota must not delete the last primary save.
 if(prior&&prior!==raw)try{localStorage.setItem(key+'.backup',prior)}catch(e){console.warn('Georgrand: backup storage unavailable')}
}
function saveGame(){
 if(battle||marching){showToast('Сначала заверши бой или переход.');return false}
 try{writeGameSave(storyActive()?STORY_SAVE:'georgrand10');showToast('Сохранение записано в этом браузере.');return true}catch(e){showToast('Не удалось записать сохранение.');return false}
}
function loadGame(remoteSave=null,remoteOnly=false){
 if(battle||marching){showToast('Сначала заверши бой или переход.');return false}
 let decoded,backup=false;
 try{
  if(remoteOnly||remoteSave&&typeof remoteSave==='object'&&Object.hasOwn(remoteSave,'state'))decoded=decodeGameSave(remoteSave);
  else{const record=savedGameFor(storyActive()?STORY_SAVE:'georgrand10');if(!record){showToast('Исправное сохранение не найдено.');return false}decoded=record.save;backup=record.backup}
 }catch(e){showToast('Сохранение повреждено. Текущая партия не изменена.');return false}
 const previous={state,NODES,mapTerrain,worldSettings,currentMapName,cols:GRID_COLS,rows:GRID_ROWS,selectedHero,actionNode,plan,editorMode};
 const wasGame=$('gameScreen').classList.contains('active');
 try{
  state=decoded.state;const data=decoded.map;
  if(data){NODES=JSON.parse(JSON.stringify(data.nodes));NODES.filter(n=>n.type==='town').forEach((n,i)=>{if(!PEOPLES[n.people])n.people=i%6});setMapDimensions(data.grid.columns,data.grid.rows);mapTerrain=Array.isArray(data.terrain)&&data.terrain.length===GRID_COLS*GRID_ROWS?data.terrain.map(t=>Object.hasOwn(TERRAIN,t)?t:'plain'):Array(GRID_COLS*GRID_ROWS).fill('plain');worldSettings={...worldSettings,...(data.settings||{})};currentMapName=typeof data.name==='string'?data.name.slice(0,40):'Моя карта'}
  else{NODES=JSON.parse(JSON.stringify(NODES));mapTerrain=[...mapTerrain];currentMapName='Моя карта';if(Array.isArray(state.terrain)&&state.terrain.length===mapTerrain.length)mapTerrain=state.terrain.map(t=>Object.hasOwn(TERRAIN,t)?t:'plain')}
  $('mapNameInput').value=currentMapName;selectedHero=heroById(state.hero);state.roster=state.roster||[{id:state.hero,pos:state.playerPos,troops:state.troops,hp:state.playerHp,artifacts:[]}];state.activeIndex=state.activeIndex||0;
  if(!state.kingdoms?.length){setupKingdoms()}else{state.playerKingdomId=state.playerKingdomId||state.kingdoms[0].id;state.playerCapitalId=state.playerCapitalId||state.kingdoms[0].capitalId;const pk=playerKingdom();if(!pk)throw Error('Королевство игрока отсутствует');state.gold=pk.gold;state.wood=pk.wood;state.crystal=pk.crystal}
  editorMode=false;actionNode=null;settleMap();diplomacyInit();startJourney(false);
  document.body.classList.remove('gg-menu','gg-setup');$('heroSelect').classList.remove('active');$('gameScreen').classList.add('active');$('resources').hidden=false;$('gameTools').hidden=false;
  render();requestAnimationFrame(centerHero);log('Сохранение загружено.');showToast(backup?'Основное сохранение повреждено. Восстановлена резервная копия.':'Партия восстановлена.');return true;
 }catch(e){
  ({state,NODES,mapTerrain,worldSettings,currentMapName,selectedHero,actionNode,plan,editorMode}=previous);
  setMapDimensions(previous.cols,previous.rows);$('mapNameInput').value=currentMapName;
  if(wasGame&&state){try{render();centerHero()}catch(err){console.warn('Georgrand: restoration redraw',err)}}
  else{$('gameScreen').classList.remove('active');$('heroSelect').classList.add('active');$('resources').hidden=true;$('gameTools').hidden=true;mainMenu()}
  console.warn('Georgrand: save rejected',e);showToast('Не удалось загрузить сохранение. Текущая партия не изменена.');return false;
 }
}
function help(){showToast('Перетаскивай карту мышью или пальцем. Используй +/− или колесо для масштаба. У каждого королевства есть своя столица, цвет, казна и армия. Каждый день фракции получают доход, нанимают бойцов и борются за шахты. В редакторе можно создавать собственные карты.')}
$('startGame').onclick=newGame;$('endDay').onclick=endDay;$('saveBtn').onclick=saveGame;$('loadBtn').onclick=loadGame;$('mapHelp').onclick=help;
$('editorToggle').onclick=toggleEditor;$('generateWorld').onclick=generateWorld;$('connectMode').onclick=toggleConnectMode;$('editorPanToggle').onclick=toggleEditorPanMode;$('deleteMapNode').onclick=deleteSelectedMapNode;
$('saveMap').onclick=saveMap;$('exportMap').onclick=exportMap;$('clearMap').onclick=clearMap;
$('importMap').onchange=async e=>{
 const picker=e.currentTarget;
 picker.disabled=true;
 try{await importMapFile(picker.files?.[0])}
 finally{picker.value='';picker.disabled=false}
};
$('mapNameInput').oninput=e=>{currentMapName=e.target.value.slice(0,40)};
$('zoomIn').onclick=()=>zoomAt(1.2,$('mapCanvas').getBoundingClientRect().left+$('mapCanvas').clientWidth/2,$('mapCanvas').getBoundingClientRect().top+$('mapCanvas').clientHeight/2);
$('zoomOut').onclick=()=>zoomAt(1/1.2,$('mapCanvas').getBoundingClientRect().left+$('mapCanvas').clientWidth/2,$('mapCanvas').getBoundingClientRect().top+$('mapCanvas').clientHeight/2);
$('zoomFit').onclick=fitMap;
$('mapPerspective').onclick=setMapPerspective;
$('mapCanvas').addEventListener('wheel',e=>{e.preventDefault();zoomAt(e.deltaY<0?1.12:1/1.12,e.clientX,e.clientY)},{passive:false});
const mapPointers=new Map();
let suppressMapClick=false;
const mapSurface=$('mapCanvas');
const pinchData=()=>{
 const [a,b]=mapPointers.values();return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)};
};
mapSurface.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;
 const node=e.target.closest('.map-node'),drawing=editorMode&&!editorPanMode;
 if(!mapPointers.size)suppressMapClick=false;
 if((drawing&&(node||e.target.closest('.terrain-cell')))||(node&&e.pointerType!=='touch'))return;
 if(drawing&&mapPointers.size)return;
 mapPointers.set(e.pointerId,{x:e.clientX,y:e.clientY,node});
 if(!node)mapSurface.setPointerCapture(e.pointerId);
 if(mapPointers.size===1)panPointer={id:e.pointerId,x:e.clientX,y:e.clientY,px:mapPanX,py:mapPanY,moved:false,node};
 else if(mapPointers.size===2){suppressMapClick=true;if(panPointer)panPointer.moved=true}
});
mapSurface.addEventListener('pointermove',e=>{
 if(!mapPointers.has(e.pointerId))return;
 const old=mapPointers.size===2?pinchData():null;
 const point=mapPointers.get(e.pointerId);point.x=e.clientX;point.y=e.clientY;
 if(old){
  const now=pinchData();
  if(old.d>0&&now.d>0){zoomAt(now.d/old.d,old.x,old.y);mapPanX+=now.x-old.x;mapPanY+=now.y-old.y;applyMapTransform()}
  mapSurface.classList.add('panning');return;
 }
 if(mapPointers.size!==1||!panPointer||panPointer.id!==e.pointerId)return;
 const dx=e.clientX-panPointer.x,dy=e.clientY-panPointer.y;
 if(Math.hypot(dx,dy)>(e.pointerType==='touch'?8:3))panPointer.moved=true;
 if(panPointer.moved){suppressMapClick=true;mapPanX=panPointer.px+dx;mapPanY=panPointer.py+dy;applyMapTransform();mapSurface.classList.add('panning')}
});
function finishMapPointer(e,cancel=false){
 if(!mapPointers.has(e.pointerId))return;
 const single=mapPointers.size===1;
 mapPointers.delete(e.pointerId);
 if(single&&!cancel&&panPointer&&!panPointer.moved&&!panPointer.node&&(!editorMode||!editorPanMode))tapMap(e);
 if(mapPointers.size===1){
  const [id,p]=mapPointers.entries().next().value;
  panPointer={id,x:p.x,y:p.y,px:mapPanX,py:mapPanY,moved:true,node:p.node};
 }else if(!mapPointers.size){panPointer=null;mapSurface.classList.remove('panning')}
}
mapSurface.addEventListener('pointerup',e=>finishMapPointer(e));
mapSurface.addEventListener('pointercancel',e=>finishMapPointer(e,true));
mapSurface.addEventListener('click',e=>{
 if(suppressMapClick&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation();suppressMapClick=false}
},true);
window.addEventListener('resize',()=>{if($('gameScreen').classList.contains('active'))editorMode?fitMap():followHero()});
$('transferBtn').onclick=transferTroops;
$('attackBtn').onclick=playerAttack;$('spellBtn').onclick=castSpell;$('defendBtn').onclick=defend;$('retreatBtn').onclick=()=>{if(!battle||battle.busy||actor().enemy)return;$('battleModal').classList.remove('open');state.playerPos=state.playerCapitalId||'town';state.moves=0;state.playerHp=75;syncPlayerKingdom();log('Герой отступил в столицу, сохранив остатки армии.');battle=null;actionNode=null;render();followHero()};
$('mapNameInput').value=currentMapName;
if(typeof document!=='undefined'){
 document.addEventListener('load',event=>{if((event.target?.classList?.contains('start-illustration')||event.target?.classList?.contains('hero-portrait-image')))event.target.classList.add('loaded')},true);
 document.addEventListener('error',event=>{if((event.target?.classList?.contains('start-illustration')||event.target?.classList?.contains('hero-portrait-image')))event.target.classList.remove('loaded')},true);
}
registerMotionControls();
renderHeroCards();



window.georgrandLoadedParts.push(4);
// GG_MODULE_END
