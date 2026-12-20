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
   if(seen.has(j))continue;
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
 const friends=archers(state.roster[state.activeIndex]),foes=Math.floor(battle.enemyPower/3);
 const rear=friends?Math.floor(battle.playerHp*.32):0,back=foes?Math.floor(battle.enemyHp*.32):0;
 unit(h.name,state.hero,false,19,battle.playerHp-rear,Math.max(1,state.troops-friends));
 unit('Чёрная стража','raider',true,25,battle.enemyHp-back,battle.enemyPower-foes);
 unit('Следопыты','ranger',false,27,rear,friends,true);
 unit('Охотники','hunter',true,17,back,foes,true);
 Object.assign(battle,{units,turn:0,busy:false});
 $('battleTitle').textContent='Битва · '+getNode(battle.node).name;
 $('battleLog').textContent='Выбери подсвеченную клетку или противника. Лучники стреляют через всё поле.';
 paintField();
}
function targetsFor(u){
 return living().filter(v=>v.enemy!==u.enemy).map(v=>({v,path:hexPath(u.at,v.at)}))
 .filter(t=>t.path.length).sort((a,b)=>a.path.length-b.path.length);
}
function paintField(){
 const field=$('field'),u=actor();
 field.replaceChildren();
 const own=!u.enemy&&!battle.busy;
 $('initiative').textContent='Раунд '+battle.round+'   ·   '+(u.enemy?'Ход врага':'Твой ход')+'   ·   '+u.name+'  ×'+countOf(u);
 $('attackBtn').disabled=$('defendBtn').disabled=$('retreatBtn').disabled=!own;
 $('spellBtn').disabled=!own||battle.spellUsed||u.kind!==state.hero;
 $('attackBtn').textContent=u.ranged?'Выстрел':targetsFor(u)[0]?.path.length>4?'Сблизиться':'Атаковать';
 for(let i=0;i<boardWidth*boardHeight;i++){
  const cell=document.createElement('button'),v=occupant(i);
  const y=Math.floor(i/boardWidth);
  cell.className='hex';cell.style.left=(i%boardWidth+y%2*.5)*100/9.5+'%';cell.style.top=(y*18.4+1)+'%';
  cell.setAttribute('aria-label','Клетка '+(i+1));
  if(v){
   cell.classList.add(v.enemy?'foe':'ally');
   if(v===u)cell.classList.add('acting');
   cell.id='piece'+battle.units.indexOf(v);
   cell.innerHTML=figure(v.kind)+'<span class="stack">'+(v.guard?'◆ ':'')+countOf(v)+'</span><span class="vital" style="width:'+v.hp/v.max*72+'%"></span>';
   cell.title=v.name+' · '+Math.ceil(v.hp)+' здоровья · '+(v.ranged?'Стрелки':'Ближний бой');
   cell.setAttribute('aria-label',cell.title);
  }else if(own&&hexPath(u.at,i).length===2)cell.classList.add('step');
  else if(own&&hexPath(u.at,i).length===3)cell.classList.add('step');
  cell.onclick=()=>{if(own)orderHex(i)};
  field.append(cell);
 }
 updateBattleBars();
}
const delayFight=ms=>new Promise(resolve=>setTimeout(resolve,shortMotion()?12:ms));
function piece(u){return $('piece'+battle.units.indexOf(u))}
async function marchUnit(u,path){
 for(const at of path){
  const el=piece(u),dest=$('field').children[at];
  const dx=dest.offsetLeft-el.offsetLeft,dy=dest.offsetTop-el.offsetTop;
  if(!shortMotion())await el.animate([{transform:'none'},{transform:'translate('+dx+'px,'+dy+'px)'}],{duration:180}).finished;
  u.at=at;paintField();
 }
}
async function strike(u,v,spell){
 const el=piece(u),victim=piece(v);
 const dx=victim.offsetLeft-el.offsetLeft,dy=victim.offsetTop-el.offsetTop;
 if(!shortMotion()){
  if(spell||u.ranged){
   const shot=document.createElement('span');shot.className='bolt'+(spell?' magic':'');
   el.append(shot);
   await shot.animate([{transform:'translate(0,0)'},{transform:'translate('+dx+'px,'+dy+'px)'}],{duration:300}).finished;
   shot.remove();
  }else await el.animate([{transform:'none'},{transform:'translate('+dx*.48+'px,'+dy*.48+'px)'},{transform:'none'}],{duration:275}).finished;
 }
 const h=heroById(state.hero);
 let amount=spell?h.spellDamage+(state.roster[state.activeIndex].runes?10:0)+(h.id==='shoroh'?4:0):(u.enemy?battle.enemyPower*1.9:battle.playerPower*1.45)*(u.ranged?.75:1)*(.7+.3*countOf(u)/u.count);
 if(v.guard)amount*=.5;
 if(u.enemy&&h.id==='torvald')amount*=.68;
 amount=Math.max(1,Math.round(amount));v.hp=Math.max(0,v.hp-amount);
 if(u.enemy&&h.id==='eivel'&&!battle.healed&&v.hp>0){v.hp=Math.min(v.max,v.hp+25);battle.healed=true}
 const hit=document.createElement('strong');hit.className='hit';hit.textContent='−'+amount;victim.append(hit);
 $('battleLog').textContent=u.name+' → '+v.name+' · −'+amount+' здоровья'+(v.hp?'':' · Отряд разбит');
 await delayFight(470);
}
async function orderHex(i,command=''){
 if(!battle||battle.busy)return;
 const u=actor(),target=occupant(i),spell=command==='spell';
 if(spell&&(battle.spellUsed||u.kind!==state.hero))return;
 if(command!=='guard'&&target?.enemy===u.enemy)return;
 const path=command==='guard'?[]:hexPath(u.at,i);
 if(command!=='guard'&&(!path.length||!target&&path.length>3))return;
 battle.busy=true;paintField();
 if(command==='guard'){
  u.guard=true;$('battleLog').textContent=u.name+' держит оборону. Урон снижен вдвое до следующего хода.';
 }else{
  if(spell)battle.spellUsed=true;
  if(!target||(!spell&&!u.ranged)){
   await marchUnit(u,path.slice(1,target?Math.min(3,path.length-1):3));
   $('battleLog').textContent=u.name+' меняет позицию.';
  }
  if(target&&(spell||u.ranged||neighbours(u.at).includes(target.at)))await strike(u,target,spell);
 }
 const sum=enemy=>living().filter(v=>v.enemy===enemy).reduce((s,v)=>s+v.hp,0);
 battle.playerHp=sum(false);battle.enemyHp=sum(true);
 if(!battle.playerHp||!battle.enemyHp){
  const won=!!battle.playerHp;
  finishBattle(won);showToast(won?'Победа!':'Отряд отступил в столицу');return;
 }
 do{battle.turn=(battle.turn+1)%battle.units.length;if(!battle.turn)battle.round++}while(actor().hp<=0);
 actor().guard=false;battle.busy=false;paintField();
 if(actor().enemy){
  battle.busy=true;
  await delayFight(520);
  battle.busy=false;
  await orderHex(targetsFor(actor())[0].v.at);
 }
}
function playerAttack(){if(battle&&!actor().enemy)orderHex(targetsFor(actor())[0].v.at)}
function castSpell(){if(battle&&!actor().enemy)orderHex(targetsFor(actor())[0].v.at,'spell')}
function defend(){if(battle&&!actor().enemy)orderHex(actor().at,'guard')}
