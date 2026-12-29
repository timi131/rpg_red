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
