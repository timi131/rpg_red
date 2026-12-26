// assets/campaign.js
// Strategic AI: each kingdom has a persistent doctrine, fog and commanders.
const AI_DOCTRINES={
 conqueror:{name:'Завоеватель',desc:'Сильная армия, захват городов и вражеских владений.',risk:1.55,city:17,mine:6,raid:10,scout:3,build:['barracks','archery','hall','forge','elite','wall','guild','market'],hire:[7,6,2,1,5,4,3]},
 merchant:{name:'Экономист',desc:'Шахты, прибыль, торговля и постепенное укрепление державы.',risk:1.9,city:10,mine:18,raid:2,scout:5,build:['hall','market','barracks','archery','wall','forge','guild','elite'],hire:[1,2,3,7,5,4,6]},
 guardian:{name:'Защитник',desc:'Сильный гарнизон, перехват угроз и осторожная экспансия.',risk:2.1,city:8,mine:12,raid:3,scout:3,build:['wall','barracks','hall','archery','forge','market','guild','elite'],hire:[2,1,4,7,5,3,6]},
 mage:{name:'Архимаг',desc:'Руны, кристаллы, дальняя разведка и элитные создания.',risk:1.75,city:12,mine:10,raid:4,scout:9,build:['guild','hall','market','elite','archery','forge','barracks','wall'],hire:[5,7,2,6,1,3,4]}
};
const AI_BUILDINGS=['barracks','archery','market','wall','guild','forge','elite'];
const AI_STYLES=['conqueror','merchant','guardian','mage'];
const aiDistance=(a,b)=>Math.max(Math.abs(col(a)-col(b)),Math.abs(row(a)-row(b)));
function enemyCell(k){
 const n=getNode(k.capitalId);
 if(!Number.isInteger(k.cell)||k.cell<0||k.cell>=mapTerrain.length||!traversable(k.cell))k.cell=square(n);
 return k.cell;
}
function campaignDifficulty(){return Number(state.difficulty)||1}
function aiDoctrine(k){
 if(!AI_DOCTRINES[k.doctrine]){
  const index=Math.max(0,state.kingdoms.filter(x=>x.ai).indexOf(k));
  const offset=[...currentMapName].reduce((sum,ch)=>sum+ch.charCodeAt(0),0)%4;
  k.doctrine=AI_STYLES[(index+offset)%4];
 }
 return AI_DOCTRINES[k.doctrine];
}
function aiCommanders(k){return k.deputy?[k,k.deputy]:[k]}
function aiTotal(k){return aiCommanders(k).reduce((s,h)=>s+(h.army||0),0)}
function aiCommanderAt(i,except=null){
 for(const k of state.kingdoms.filter(x=>x.ai&&x.alive&&x!==except)){
  for(const h of aiCommanders(k))if(h.army>0&&enemyCell(h)===i)return {k,h};
 }
 return null;
}
function aiInit(k){
 const doc=aiDoctrine(k);
 if(!Array.isArray(k.scouted)||k.scouted.length!==mapTerrain.length)k.scouted=Array(mapTerrain.length).fill(false);
 for(const h of aiCommanders(k)){
  h.capitalId=k.capitalId;
  h.xp=Math.max(0,h.xp||0);h.level=1+Math.floor(h.xp/100);
  if(!Array.isArray(h.ranks))h.ranks=Array.from({length:Math.max(0,h.army||0)},(_,i)=>enlistCode(nation(getNode(k.capitalId)),i%3===2?2:1));
  h.army=h.ranks.length;enemyCell(h);aiReveal(k,h);
 }
 return doc;
}
function aiReveal(k,h){
 const i=enemyCell(h),r=6+(k.doctrine==='mage'?1:0)+Math.min(3,Math.floor((h.level||1)/3));
 for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const j=cellAt(col(i)+x,row(i)+y);if(j>=0&&x*x+y*y<=r*r)k.scouted[j]=true}
}
function aiStrength(h){return (h.ranks||[]).reduce((s,c)=>{const u=species(c);return s+u.power*(1+u.armor/200)},0)*(1+Math.min(.4,((h.level||1)-1)*.04)+(h.runes?.12:0))||h.army||0}
function aiHumanAt(i){
 const active=here()===i?{power:state.troops+3,active:true,owner:state.playerKingdomId}:null;
 if(active)return active;
 for(const r of state.roster||[])if(square(getNode(r.pos))===i)return {power:r.troops+3,active:false,owner:state.playerKingdomId};
 for(const seat of state.seats||[])if(seat.playerKingdomId!==state.playerKingdomId)
  for(const r of seat.roster||[])if(square(getNode(r.pos))===i)return {power:r.troops+3,active:false,owner:seat.playerKingdomId};
 return null;
}
function aiGuard(k,n){
 const d=state.nodes[n.id],enemy=d.owner&&diplomacyCanAttack(k.id,d.owner);
 const wall=n.type==='town'&&enemy?(townData(n).level.wall||0)*6:0;
 const hero=hostileCommanderAt(square(n),k.id),human=aiHumanAt(square(n));
 return Math.max(0,(d.guard||0)+(enemy?(d.garrison||0)+wall:0))+(hero?aiStrength(hero.h):0)+(human&&diplomacyCanAttack(k.id,human.owner)?human.power:0);
}
function aiPay(k,p){if(!p||k.gold<(p[0]||0)||k.wood<(p[1]||0)||k.crystal<(p[2]||0))return false;k.gold-=p[0]||0;k.wood-=p[1]||0;k.crystal-=p[2]||0;return true}
function aiOwnedTowns(k){return NODES.filter(n=>n.type==='town'&&state.nodes[n.id]?.owner===k.id)}
function aiBuild(k,n,doc){
 const c=townData(n),sites=cultureSites(c.race),d=state.nodes[n.id];
 if(c.built===state.day)return;
 // Resolve cultural prerequisites recursively; cycles are skipped.
 function build(id,want=1,seen=new Set()){
  if(seen.has(id)||(c.level[id]||0)>=want)return false;
  seen.add(id);
  const s=sites[id];if(!s)return false;
  for(const [dep,lvl] of s.requires)if((c.level[dep]||0)<lvl)return build(dep,lvl,seen);
  const lvl=c.level[id]||0,p=s.prices[lvl-(['hall','barracks'].includes(id)?1:0)];
  if(!p||!aiPay(k,p))return false;
  c.level[id]=lvl+1;c.built=state.day;
  if(!lvl&&id!=='hall')c.stock[id]=growth(c,id);
  if(id==='barracks')c.stock[id]+=4;
  if(id==='wall'){d.garrison+=5;townData(n)}
  return true;
 }
 // Keep a useful cash reserve while recruiting early on.
 const order=doc.build;
 for(const id of order){const want=id==='hall'?(state.day>=12?3:2):id==='barracks'?2:1;if(build(id,want))return}
 // Market makes resources attainable even when the map has no local mines.
 if(c.level.market&&k.gold>=160){if(k.wood<3){k.gold-=35;k.wood++}else if(k.crystal<2){k.gold-=75;k.crystal++}}
}
function aiRecruit(k,n,doc){
 const c=townData(n),d=state.nodes[n.id],present=aiCommanders(k).filter(h=>enemyCell(h)===square(n));
 const floor=k.doctrine==='guardian'?10:5;
 const cap=Math.min(9,3+Math.floor(state.day/7));
 let bought=0;
 for(const tier of doc.hire){
  const key=AI_BUILDINGS[tier-1],code=enlistCode(c.race,tier),u=species(code);
  if(!c.level[key])continue;
  while(bought<cap&&(c.stock[key]||0)>0&&k.gold>=u.fee){
   const h=present.slice().sort((a,b)=>a.army-b.army)[0];
   if(!h&&d.garrison>=floor+9)break;
   k.gold-=u.fee;c.stock[key]--;bought++;
   if(!h||d.garrison<floor&&h.army>=4){d.reserve.push(code);d.garrison++}
   else{h.ranks.push(code);h.army=h.ranks.length}
  }
 }
 for(const h of present){
  // Reinforcements move physically from the local garrison.
  const amount=Math.min(Math.max(0,d.garrison-floor),Math.max(0,20+h.level*5-h.army));
  if(amount){h.ranks.push(...d.reserve.splice(-amount));d.garrison=d.reserve.length;h.army=h.ranks.length}
  if(c.level.guild&&!h.runes&&k.crystal>=1){k.crystal--;h.runes=true}
 }
 if(!k.deputy&&n.id===k.capitalId&&state.day>=9&&k.gold>=400&&d.garrison>=floor+4&&k.army>=15){
  k.gold-=250;const ranks=d.reserve.splice(-4);d.garrison=d.reserve.length;
  k.deputy={capitalId:k.capitalId,cell:square(n),army:ranks.length,ranks,xp:0,level:1,mission:'Разведка'};
  if(state.explored[square(n)])log(k.name+' наняло второго героя.');
 }
}
// Dijkstra only through scouted terrain; occupied hostile cells can be targets,
// but cannot be traversed. One route search per commander, bounded by fog.
function aiRoutes(k,h){
 const from=enemyCell(h),dist=new Map([[from,0]]),prev=new Map(),heap=[[from,0]];
 const blocked=new Set(NODES.filter(n=>{const d=state.nodes[n.id];return d.guard>0||d.owner&&d.owner!==k.id}).map(square));
 for(const rival of state.kingdoms)if(rival.ai&&rival.alive&&rival!==k)for(const x of aiCommanders(rival))blocked.add(enemyCell(x));
 for(const r of state.roster||[])blocked.add(square(getNode(r.pos)));
 if(state.seats)for(const s of state.seats)if(s.playerKingdomId!==state.playerKingdomId)for(const r of s.roster)blocked.add(square(getNode(r.pos)));
 function push(v){let i=heap.length;heap.push(v);while(i){const p=(i-1)>>1;if(heap[p][1]<=v[1])break;heap[i]=heap[p];i=p}heap[i]=v}
 function pop(){const a=heap[0],z=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let j=i*2+1;if(j+1<heap.length&&heap[j+1][1]<heap[j][1])j++;if(heap[j][1]>=z[1])break;heap[i]=heap[j];i=j}heap[i]=z}return a}
 while(heap.length){
  const [i,d]=pop();if(d!==dist.get(i)||i!==from&&blocked.has(i))continue;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   if(!dx&&!dy)continue;
   const x=col(i),y=row(i),j=cellAt(x+dx,y+dy);
   if(j<0||!k.scouted[j]||!traversable(j))continue;
   if(dx&&dy&&(!traversable(cellAt(x+dx,y))||!traversable(cellAt(x,y+dy))))continue;
   const next=d+costs[mapTerrain[j]]+Number(!!(dx&&dy));if(next>100||next>=(dist.get(j)??Infinity))continue;
   dist.set(j,next);prev.set(j,i);push([j,next]);
  }
 }
 return {dist,blocked,path(to){if(!dist.has(to))return [];const p=[];for(let i=to;i!==from;i=prev.get(i))p.push({i,total:dist.get(i)});return p.reverse()}};
}
function aiRisk(doc){return doc.risk*(campaignDifficulty()<1?1.18:campaignDifficulty()>1?.9:1)}
function aiTargetScore(k,h,n,doc,dist){
 const d=state.nodes[n.id],from=enemyCell(h),i=square(n);
 if(d.owner===k.id||d.owner&&!diplomacyCanAttack(k.id,d.owner)||!k.scouted[i]||!Number.isFinite(dist))return -Infinity;
 const occupant=aiCommanderAt(i,k),human=aiHumanAt(i);if(occupant&&!diplomacyCanAttack(k.id,occupant.k.id)||human&&!diplomacyCanAttack(k.id,human.owner))return -Infinity;
 if(storyActive()&&Object.values(state.story.targets).includes(n.id)&&n.type==='artifact')return -Infinity;
 let value=0;
 if(['gold','wood','crystal'].includes(n.type))value=doc.mine+(n.type==='gold'?5:n.type==='wood'&&k.wood<4?5:n.type==='crystal'&&(k.doctrine==='mage'||k.crystal<2)?8:0);
 else if(n.type==='town')value=doc.city+(n.free?5:0);
 else if(['tower','village','ruins'].includes(n.type))value=doc.scout+3;
 else if(n.type==='chest'&&!d.found)value=doc.scout+5;
 else return -Infinity;
 const defense=aiGuard(k,n),risk=aiRisk(doc);
 if(aiStrength(h)<Math.max(3,defense*risk))return -Infinity;
 return value+(d.owner?doc.raid:0)-dist*.38-defense*.40+(h.goal===i?3:0)-(i===from?0:0);
}
function aiChoose(k,h,doc,routes){
 const from=enemyCell(h),{dist,blocked}=routes,capital=getNode(k.capitalId),home=square(capital),strength=aiStrength(h);
 const towns=aiOwnedTowns(k).filter(n=>dist.has(square(n))).sort((a,b)=>dist.get(square(a))-dist.get(square(b)));
 const closest=towns[0],weak=h.army<5||strength<7;
 const humans=diplomacyCanAttack(k.id,state.playerKingdomId)?state.roster.map((r,i)=>({i:square(rosterPosition(r,i)),power:r.troops+3})):[];
 for(const seat of state.seats||[])if(seat.playerKingdomId!==state.playerKingdomId&&diplomacyCanAttack(k.id,seat.playerKingdomId))for(const r of seat.roster||[])humans.push({i:square(getNode(r.pos)),power:r.troops+3});
 const rivals=state.kingdoms.filter(x=>x.ai&&x.alive&&x!==k&&diplomacyCanAttack(k.id,x.id)).flatMap(x=>aiCommanders(x).filter(r=>r.army>0).map(r=>({i:enemyCell(r),power:aiStrength(r)})));
 const threats=[...humans,...rivals].filter(t=>k.scouted[t.i]&&aiDistance(t.i,from)<=4&&t.power>strength*1.25);
 if(threats.length&&closest&&from!==square(closest)&&aiDistance(square(closest),threats[0].i)>aiDistance(from,threats[0].i))return {i:square(closest),mission:'Отход от превосходящей армии'};
 if(threats.length&&from!==home){
  const threat=threats[0],safe=[...dist].filter(([i,d])=>d>0&&d<=8&&!blocked.has(i)&&aiDistance(i,threat.i)>aiDistance(from,threat.i)).sort((a,b)=>aiDistance(b[0],threat.i)-aiDistance(a[0],threat.i)||a[1]-b[1])[0];
  if(safe)return {i:safe[0],mission:'Отход от превосходящей армии'};
 }
 if(closest&&(weak||h.army<25&&state.day%4===0&&dist.get(square(closest))<=14&&state.nodes[closest.id].garrison>=(k.doctrine==='guardian'?14:9)))return {i:square(closest),mission:'Пополнение армии'};
 if(k.scouted[home]&&dist.has(home)&&aiDistance(from,home)>2){
  const threat=[...rivals.map(r=>r.i),...humans.map(h=>h.i)].some(i=>k.scouted[i]&&aiDistance(i,home)<=3);
  if(threat&&k.doctrine==='guardian')return {i:home,mission:'Защита столицы'};
 }
 const targets=NODES.map(n=>({n,i:square(n),score:aiTargetScore(k,h,n,doc,dist.get(square(n)))})).filter(t=>Number.isFinite(t.score)).sort((a,b)=>b.score-a.score||a.i-b.i);
 let best=targets[0];
 for(const {i:player,power} of humans){
  const pdist=dist.get(player);
  if(k.scouted[player]&&Number.isFinite(pdist)&&player!==from&&strength>=power*doc.risk){
   const score=(k.doctrine==='conqueror'?23:k.doctrine==='guardian'&&aiDistance(player,home)<=5?26:9)-pdist*.45;
   if(!best||score>best.score)best={i:player,score,attack:true};
  }
 }
 for(const rival of rivals){const d=dist.get(rival.i);if(k.scouted[rival.i]&&Number.isFinite(d)&&rival.i!==from&&!aiHumanAt(rival.i)&&strength>=rival.power*aiRisk(doc)){const score=(k.doctrine==='conqueror'?28:k.doctrine==='guardian'?18:12)-d*.35;if(!best||score>best.score)best={i:rival.i,score,attack:'rival'}}}
 // Frontier is a known safe cell adjacent to unrevealed ground, not a
 // preselected destination in unexplored territory.
 let frontier=null;
 for(const [i,d] of dist){
  if(i===from||blocked.has(i)||d===0)continue;
  let unseen=0;
  for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){const j=cellAt(col(i)+x,row(i)+y);if(j>=0&&!k.scouted[j])unseen++}
  if(!unseen)continue;
  const score=doc.scout+unseen*.6-d*.27+(h===k.deputy?5:0);
  if(!frontier||score>frontier.score)frontier={i,score};
 }
 if(best&&(!frontier||best.score>=frontier.score))return {i:best.i,mission:best.attack==='rival'?'Перехват армии':best.attack?'Перехват героя':best.n.type==='town'?'Захват города':best.n.type==='chest'?'Поиск сокровищ':'Захват владений'};
 if(frontier)return {i:frontier.i,mission:'Разведка'};
 if(closest&&from!==square(closest))return {i:square(closest),mission:'Возвращение в город'};
 return {i:from,mission:'Оборона'};
}
function aiLose(h,count){
 h.ranks.splice(0,Math.min(h.ranks.length,Math.max(0,count)));h.army=h.ranks.length;
}
function aiBattleLosses(h,units,win){
 if(!h?.ranks)return;
 for(const u of units.filter(u=>u.enemy&&u.code!=null)){
  const losses=win?u.count:Math.max(0,u.count-countOf(u));
  for(let i=0;i<losses;i++){const j=h.ranks.indexOf(u.code);if(j>=0)h.ranks.splice(j,1)}
 }
 h.army=h.ranks.length;
}
function aiRetreat(k,h){
 const towns=aiOwnedTowns(k).sort((a,b)=>aiDistance(square(a),enemyCell(h))-aiDistance(square(b),enemyCell(h)));
 h.cell=square(towns[0]||getNode(k.capitalId));h.goal=null;h.mission='Восстановление армии';
}
function aiResolve(k,h,n){
 const d=state.nodes[n.id],old=kingdomById(d.owner);
 if(d.owner===k.id||d.owner&&!diplomacyCanAttack(k.id,d.owner))return;
 const defense=aiGuard(k,n);
 if(aiStrength(h)<defense*aiRisk(aiDoctrine(k)))return;
 const human=aiHumanAt(square(n));if(human)return;
 const rival=aiCommanderAt(square(n),k);
 if(rival){if(!diplomacyCanAttack(k.id,rival.k.id)||!resolveRivalBattle(k,h,rival))return}
 if(n.type==='chest'){
  if(!d.found){d.found=true;k.gold+=60;h.xp+=25}
  return;
 }
 aiLose(h,Math.min(Math.max(0,h.army-1),Math.ceil(defense*.30)));
 const leave=Math.min(n.type==='town'?5:2,Math.max(0,h.army-3));
 recordConquest(n,d.owner,k.id);d.owner=k.id;d.guard=0;d.reserve=h.ranks.splice(0,leave);d.garrison=leave;h.army=h.ranks.length;
 h.xp+=25+Math.ceil(defense*3);
 if(old?.capitalId===n.id){
  old.alive=false;old.army=0;if(old.ranks)old.ranks=[];if(old.deputy){old.deputy.army=0;old.deputy.ranks=[]}
  if(isPlayerOwner(old.id)){state.lost=true;showToast('Столица захвачена. Поход окончен.')}
  // Remaining holdings become neutral rather than generating income for a fallen realm.
  for(const q of Object.values(state.nodes))if(q.owner===old.id){q.owner=null;q.guard=Math.max(q.guard||0,q.garrison||0);q.garrison=0;q.reserve=[]}
  recordFall(old);log('Столица королевства «'+old.name+'» пала.');
 }
 if(state.explored[square(n)]||isPlayerOwner(old?.id))log(k.name+' заняло '+n.name);
}
function runCampaignAI(k){
 if(!k.ai||!k.alive||state.lost)return;
 const doc=aiInit(k);
 const towns=aiOwnedTowns(k);
 for(const n of towns){aiBuild(k,n,doc);aiRecruit(k,n,doc)}
 for(const h of aiCommanders(k)){
  if(!h.army){aiRetreat(k,h);continue}
  aiReveal(k,h);
  // An enemy already on the active hero waits for the tactical encounter.
  if(enemyCell(h)===here())continue;
  const routes=aiRoutes(k,h),choice=aiChoose(k,h,doc,routes);
  h.goal=choice.i;h.mission=choice.mission;
  const budget=10+Math.min(3,Math.floor((h.level-1)/2))+(campaignDifficulty()>1?2:campaignDifficulty()<1?-2:0);
  const from=enemyCell(h),step=routes.path(choice.i).filter(s=>s.total<=budget).at(-1);
  if(step){h.facing=riderDirection(col(step.i)-col(from),row(step.i)-row(from),h.facing);h.cell=step.i}
  aiReveal(k,h);
  if(h.cell===choice.i){
   if(choice.mission==='Перехват армии')resolveRivalBattle(k,h,hostileCommanderAt(h.cell,k.id));
   const n=landmark(h.cell);if(n&&['Захват города','Захват владений','Поиск сокровищ'].includes(choice.mission))aiResolve(k,h,n);
   if(h.mission==='Разведка'&&h.cell!==from)h.xp+=8;
   h.goal=null;
  }
  h.level=1+Math.floor(h.xp/100);
 }
}
function drawEnemyHeroes(){
 $('enemyToken').hidden=true;if(editorMode)return;
 for(const k of state.kingdoms.filter(k=>k.ai&&k.alive)){
  aiInit(k);
  for(const h of aiCommanders(k)){
   const i=enemyCell(h);if(!state.explored[i]||!h.army)continue;
   const b=document.createElement('button'),p=center(i);
   b.className='map-node rival-hero';b.style.left=p.x+'%';b.style.top=p.y+'%';b.style.setProperty('--kingdom-color',kingdomFlagSpec(k).accent);
   riderSprite(b,riderRace(k),h.facing||'sw');placeKingdomFlag(b,k);b.title=k.name+' · '+(h===k?'Военачальник':'Разведчик')+' · Ур. '+h.level+' · '+h.army+' бойцов';b.setAttribute('aria-label',b.title);
   b.onclick=()=>i===here()?encounterEnemy():inspectCell(i);$('nodes').append(b);
  }
 }
}
function encounterEnemy(all=false){
 if(battle||editorMode||state.lost||state.won||storyGrace()||tutorialActive())return false;
 let e=hostileCommanderAt(here());
 if(!e&&all){
  const index=state.roster.findIndex((r,i)=>i!==state.activeIndex&&hostileCommanderAt(square(getNode(r.pos))));
  if(index>=0){switchHero(index,{quiet:true,encounter:false});e=hostileCommanderAt(here());}
 }
 if(!e)return false;
 if($('cityModal').classList.contains('open'))closeCity();
 state.enemyStrength=Math.max(3,Math.ceil(aiStrength(e.h)*.50));
 startBattle(state.playerPos,{enemyHero:true,kingdom:e.k.id,commander:e.h===e.k?'main':'deputy'});return true;
}
function campaignResult(){
 if(storyActive()){storyCheck();return;}
 if(state.seats){const rivals=state.seats.filter(s=>s.playerKingdomId!==state.playerKingdomId);if(rivals.every(s=>!kingdomById(s.playerKingdomId)?.alive)){state.won=true;showToast('Победа над соперником!')}return;}
 if(state.kingdoms.every(k=>!k.ai||!k.alive)){state.won=true;showToast('Победа! Все вражеские столицы взяты.')}
}

// assets/siege.js
function initSiege(){
 const n=getNode(battle.node);
 battle.siege=n.type==='town'&&!battle.enemyHero&&townData(n).level.wall?{walls:[6,15,24,33,42],tower:2,last:0,shot:0}:null;
 if(battle.siege){const foes=battle.units.filter(u=>u.enemy);foes.forEach((u,i)=>u.at=[25,17,35,7][i])}
}
function wallAt(i){return battle.siege?.walls.includes(i)}
function fireCatapult(){
 const s=battle?.siege;if(!s||battle.busy||actor().enemy||s.last===battle.round)return;
 s.last=battle.round;
 if(s.walls.length){let i=s.walls.includes(24)?24:s.walls[0];s.walls=s.walls.filter(j=>j!==i);$('battleLog').textContent='Катапульта пробила укрепление!'}
 else if(s.tower){s.tower--;$('battleLog').textContent='Катапульта разрушила башню.'}
 paintField();
}
function towerShot(){
 const s=battle.siege;if(!s||!s.tower||s.shot===battle.round)return;
 s.shot=battle.round;
 const victims=living().filter(u=>!u.enemy).sort((a,b)=>b.hp-a.hp);
 if(victims.length){const v=victims[0];v.hp=Math.max(.1,v.hp-s.tower*5);$('battleLog').textContent='Башни обстреляли '+v.name}
}
$('catapult').onclick=fireCatapult;

// assets/adventure.js
function addAdventureSites(nodes){
 for(const [id,name,type,x,y,icon] of [['portal_a','Врата Кряжа','portal',39,28,'🌀'],['portal_b','Дальний свод','portal',68,75,'🌀'],['port','Пристань Тихого моря','port',20,26,'⛵'],['quest','Лагерь картографов','quest',32,55,'📜']]){
  nodes.push({id,name,type,x,y,icon,links:[],guard:0,desc:type==='portal'?'Древние врата переносят к парному порталу.':type==='port'?'Здесь можно снарядить корабль.':'Исследователи предлагают награду за разведку.'});
 }
}
function adventureActions(n,d,add){
 const r=state.roster[state.activeIndex];
 if(n.type==='portal')add('Пройти через врата',()=>{
  const dest=getNode(n.id==='portal_a'?'portal_b':'portal_a');if(!dest||state.moves<2){showToast('Нужно 2 очка движения.');return}
  state.playerPos=dest.id;r.pos=dest.id;state.moves-=2;delete r.goal;actionNode=dest.id;render();followHero();encounterEnemy()
 });
 if(n.type==='port'&&!r.ship)add('Снарядить корабль · 180 зол.',()=>{
  if(state.gold<180){showToast('Недостаточно золота');return}
  state.gold-=180;r.ship=true;syncPlayerKingdom();render();actionNode=n.id;showNodeAction(n.id);
 });
 if(n.type==='quest'){
  const base=r.quest;
  if(base==null)add('Принять задание',()=>{r.quest=state.explored.filter(Boolean).length;showToast('Открой ещё 20 клеток и возвращайся.');render();showNodeAction(n.id)});
  else if(base>0&&state.explored.filter(Boolean).length>=base+20)add('Получить 250 золота',()=>{state.gold+=250;r.quest=-1;gainXP(120);syncPlayerKingdom();render()});
 }
}
function adventureDay(){
 state.weather=['Ясно','Дождь','Туман','Ясно'][Math.floor(Math.random()*4)];log('Погода · '+state.weather);
 if(state.day%3===0){
  const n=NODES.find(n=>n.type==='camp'&&!state.nodes[n.id]?.owner);
  if(n){const from=square(n),options=[[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>cellAt(col(from)+x,row(from)+y)).filter(i=>traversable(i)&&!landmark(i)&&i!==here());if(options.length)Object.assign(n,center(options[Math.floor(Math.random()*options.length)]))}
 }
}

function createCavern(){
 const gate=getNode('portal_b');if(!gate)return;
 const side=18;
 for(const n of NODES){if(n!==gate&&col(square(n))<=side&&row(square(n))<=side)Object.assign(n,center(cellAt(side+2+col(square(n)),row(square(n)))))}
 settleMap(true);
 for(let y=0;y<=side;y++)for(let x=0;x<=side;x++)mapTerrain[cellAt(x,y)]=x===side||y===side?'mountain':'cave';
 Object.assign(gate,center(cellAt(7,8)));
 NODES.push({id:'cave_treasure',name:'Клад Подземного свода',type:'chest',icon:'📦',x:center(cellAt(13,13)).x,y:center(cellAt(13,13)).y,links:[],guard:0,desc:'Сокровища из глубин.'});
}

// assets/multiplayer.js
// Local seats share the world, but each has its own heroes and exploration.
let online=null,networkBusy=false;
const seatFields=['hero','roster','activeIndex','playerPos','playerHp','moves','troops','explored','playerKingdomId','playerCapitalId'];
const copyData=x=>JSON.parse(JSON.stringify(x));
function saveSeat(){
 syncPlayerKingdom();const r=state.roster[state.activeIndex];Object.assign(r,{pos:state.playerPos,hp:state.playerHp,points:state.moves});
 state.seats[state.seat]=copyData(Object.fromEntries(seatFields.map(k=>[k,state[k]])));
}
function activateSeat(i){
 state.seat=i;Object.assign(state,copyData(state.seats[i]));
 const k=playerKingdom();for(const key of ['gold','wood','crystal'])state[key]=k[key];
 state.lost=!k.alive;state.won=false;
}
function setupSeats(){
 if(storyActive()){showToast('Сюжетная кампания рассчитана на одного игрока.');return false}
 const factions=state.kingdoms.filter(k=>getNode(k.capitalId)?.type==='town');
 if(factions.length<2){showToast('Нужны две столицы.');return false}
 state.seat=0;state.seats=[{},{}];saveSeat();
 const k=factions[1],h=HEROES.find(h=>h.id!==state.hero);k.ai=false;k.army=8;k.gold=150;k.wood=3;k.crystal=2;
 state.seats[1]={hero:h.id,roster:[{id:h.id,originRace:nation(getNode(k.capitalId)),pos:k.capitalId,troops:8,hp:100,artifacts:[]}],activeIndex:0,playerPos:k.capitalId,playerHp:100,moves:14,troops:8,explored:mapTerrain.map(()=>false),playerKingdomId:k.id,playerCapitalId:k.capitalId};
 state.kingdoms[0].ai=false;
 return true;
}
function nextSeat(){
 if(!state.seats||battle||marching)return;
 closeCity();saveSeat();
 const next=1-state.seat;
 if(next===0){
  state.day++;adventureDay();diplomacyDay();
  for(const k of state.kingdoms.filter(k=>k.alive)){kingdomIncome(k);if(k.ai)runCampaignAI(k)}
  for(const n of NODES.filter(n=>n.type==='town'))if((state.day-1)%7===0){const c=townData(n);for(const id of [...dwellings,'market','wall','guild','forge'])c.stock[id]+=growth(c,id)}
  for(const s of state.seats)for(const r of s.roster){restMana(r);r.points=14+modifiers(r).stride+(r.id==='shoroh'?2:0)}
  for(const s of state.seats)s.moves=s.roster[s.activeIndex].points;
 }
 activateSeat(next);actionNode=null;for(const r of state.roster)delete r.goal;
 render();centerHero();
 log('Ход игрока '+(next+1)+' · '+playerKingdom().name);
}
function snapshot(){
 if(state.seats)saveSeat();else syncPlayerKingdom();
 return {state:copyData(state),map:mapData()};
}
async function requestRoom(path,body,token){
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
 try{
 const res=await fetch('api/'+path,{method:body===undefined?'GET':'POST',headers:{...(body===undefined?{}:{'Content-Type':'application/json'}),...(token?{Authorization:'Bearer '+token}:{})},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',signal:controller.signal});
 if(!res.ok)throw Error('Сервер: '+res.status);
 return await res.json();
 }finally{clearTimeout(timeout)}
}
function statusOnline(){
 const info=$('onlineStatus');if(!online){info.textContent=state?.seats?'Игрок '+(state.seat+1):'';return}
 info.textContent='Комната '+online.room+' · '+(state.seat===online.seat?'Твой ход':'Ожидание хода соперника');
}
function onlineLock(){
 if(!online)return;
 const wait=networkBusy||state.seat!==online.seat;
 $('gameScreen').inert=wait||$('cityModal').classList.contains('open');
 $('endDay').disabled=wait||state.lost;
 $('editorToggle').disabled=true;$('loadBtn').disabled=true;
 statusOnline();
}
function applyRemote(data){
 if(!loadGame(data.save,true))throw Error('Некорректная партия комнаты');
 online.rev=data.rev;onlineLock();
}
async function createRoom(){
 if(!state||battle||marching||online)return;
 if(state.seats&&state.seat!==0){showToast('Создавать комнату может первый игрок.');return}
 if(!state.seats&&!setupSeats())return;
 networkBusy=true;
 try{
 const data=await requestRoom('rooms',{save:snapshot()});
 online={room:data.room,token:data.token,seat:0,rev:0};sessionStorage.setItem('georgrand-room',JSON.stringify(online));
 const link=new URL(location.href);link.hash='room='+data.room+'&token='+data.invite;
 $('roomInvite').value=link.href;$('roomInvite').hidden=false;
 }catch(e){showToast('Онлайн-сервер недоступен. Локальная партия сохранена.')}
 finally{networkBusy=false;render();onlineLock()}
}
async function joinRoom(room,token){
 if(!room||!token)return;
 try{
 const data=await requestRoom('rooms/'+room,undefined,token);
 online={room,token,seat:data.seat,rev:data.rev};sessionStorage.setItem('georgrand-room',JSON.stringify(online));applyRemote(data);
 history.replaceState(null,'',location.pathname+location.search);
 }catch(e){showToast('Не удалось подключиться к комнате.')}
}
async function syncRoom(){
 if(!online||networkBusy)return;
 try{const data=await requestRoom('rooms/'+online.room,undefined,online.token);if(data.rev!==online.rev)applyRemote(data);else statusOnline()}
 catch(e){showToast('Нет связи с сервером.')}
}
async function multiplayerEnd(){
 if(!state.seats||networkBusy||battle||marching||state.lost)return;
 if(!online){nextSeat();return}
 if(state.seat!==online.seat)return;
 const before=snapshot();networkBusy=true;onlineLock();
 try{
 nextSeat();const data=await requestRoom('rooms/'+online.room,{rev:online.rev,save:snapshot()},online.token);online.rev=data.rev;sessionStorage.setItem('georgrand-room',JSON.stringify(online));
 }catch(e){loadGame(before);showToast('Ход не отправлен. Проверь связь и обнови комнату.')}
 finally{networkBusy=false;onlineLock()}
}
$('hotseat').onclick=()=>{if(!state){newGame()}if(!state.seats&&setupSeats()){render();statusOnline();showToast('Игра вдвоём за одним компьютером.')}};
$('onlineCreate').onclick=createRoom;
$('onlineRefresh').onclick=syncRoom;
$('onlineJoin').onclick=()=>{const p=prompt('Вставь ссылку-приглашение');if(p)try{const u=new URL(p,location.href);const h=new URLSearchParams(u.hash.slice(1));joinRoom(h.get('room'),h.get('token'))}catch(e){showToast('Неверная ссылка')}};
$('roomInvite').onclick=()=>{$('roomInvite').select()};
function restoreRoom(){
 const h=new URLSearchParams(location.hash.slice(1));
 if(h.has('room'))joinRoom(h.get('room'),h.get('token'));
 else try{const r=JSON.parse(sessionStorage.getItem('georgrand-room'));if(r)joinRoom(r.room,r.token)}catch(e){}
}
if(typeof location!=='undefined'){restoreRoom();setInterval(()=>{if(online&&!networkBusy&&state?.seat!==online.seat)syncRoom()},15000)}

// assets/sound.js
let soundContext=null,soundTimer=null,soundOn=false,melody=0;
function tone(freq,duration,volume=.05,kind='sine',offset=0){
 if(!soundOn||!soundContext)return;
 const osc=soundContext.createOscillator(),gain=soundContext.createGain(),t=soundContext.currentTime+offset;
 osc.type=kind;osc.frequency.value=freq;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.03);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);osc.connect(gain);gain.connect(soundContext.destination);osc.start(t);osc.stop(t+duration+.01);
}
function musicPhrase(){
 const notes=[196,293.66,261.63,220,174.61,261.63,293.66,196];
 const root=notes[melody++%notes.length];
 tone(root,.8,.025,'sine');tone(root*1.5,.7,.018,'triangle',.24);tone(root*2,.55,.014,'sine',.56);
}
$('soundToggle').onclick=async()=>{
 if(!soundOn){
  try{soundContext??=new AudioContext();await soundContext.resume();soundOn=true;musicPhrase();soundTimer=setInterval(musicPhrase,1200)}catch(e){showToast('Звук недоступен');return}
 }else{soundOn=false;clearInterval(soundTimer);soundContext.suspend()}
 $('soundToggle').textContent='Звук: '+(soundOn?'вкл.':'выкл.');$('soundToggle').setAttribute('aria-pressed',String(soundOn));
};
function combatSound(spell=false){tone(spell?523:110,.3,.06,spell?'sine':'triangle');tone(spell?784:82,.24,.035,'triangle',.08)}

// assets/exchange.js
// The exchange UI is a view of existing ranks and town reserves, not a second army store.
let exchangeSession=null,exchangeSelection=null;
function exchangeContext(mode,id){
 if(!state||battle||marching||editorMode||state.lost||state.won||online&&(networkBusy||state.seat!==online.seat))return null;
 const hero=state.roster[state.activeIndex];
 const left={kind:'hero',holder:hero,ranks:maintainRanks(hero),name:heroById(hero.id).name,minimum:1};
 if(mode==='city'){
  const n=ownedTown(id);
  if(!n)return null;
  townData(n);const d=state.nodes[n.id];
  return {left,right:{kind:'city',holder:d,ranks:d.reserve,name:n.name,minimum:0},allowed:heroInTown(n),city:n};
 }
 const other=state.roster.find(r=>r.id===id&&r!==hero&&square(getNode(r.pos))===here());
 if(!other)return null;
 return {left,right:{kind:'hero',holder:other,ranks:maintainRanks(other),name:heroById(other.id).name,minimum:1},allowed:true};
}
function exchangeStacks(side){
 const types=new Map();
 for(const code of side.ranks)types.set(code,(types.get(code)||0)+1);
 const result=[];
 for(const [code,size] of types){
  const split=Math.min(size-1,Math.max(0,Number(side.holder.split?.[code])||0));
  result.push({code,count:size-split,part:0,total:size,split});
  if(split)result.push({code,count:split,part:1,total:size,split});
 }
 const order=side.holder.order||[];
 return result.sort((a,b)=>(order.includes(a.code)?order.indexOf(a.code):99)-(order.includes(b.code)?order.indexOf(b.code):99));
}
function exchangeMax(side,stack){return Math.max(0,Math.min(stack.count,side.ranks.length-side.minimum))}
function exchangeUpdateCount(side){
 if(side.kind==='city')side.holder.garrison=side.ranks.length;
 else{
  side.holder.troops=side.ranks.length;
  side.holder.ranged=side.ranks.filter(code=>species(code).ranged).length;
  if(side.holder===state.roster[state.activeIndex])state.troops=side.ranks.length;
 }
}
function exchangeTransfer(mode,id,from,code,part,qty){
 const ctx=exchangeContext(mode,id);
 if(!ctx?.allowed||!['left','right'].includes(from)||!Number.isInteger(qty)||qty<1)return false;
 const source=ctx[from],dest=ctx[from==='left'?'right':'left'];
 const stack=exchangeStacks(source).find(s=>s.code===code&&s.part===part);
 if(!stack||qty>exchangeMax(source,stack))return false;
 // Move precisely the chosen unit code. Veteran IDs and mixed cultures survive unchanged.
 let remaining=qty;
 for(let i=source.ranks.length-1;i>=0&&remaining;i--)if(source.ranks[i]===code){source.ranks.splice(i,1);remaining--}
 for(let i=0;i<qty;i++)dest.ranks.push(code);
 if(source.holder.split){
  const left=stack.total-qty,split=stack.split-(part===1?qty:0);
  source.holder.split[code]=split>0&&split<left?split:0;
 }
 exchangeUpdateCount(source);exchangeUpdateCount(dest);syncPlayerKingdom();if(mode==='city')tutorialRecord('transfer');return true;
}
function exchangeSplit(mode,id,sideKey,code,qty){
 const ctx=exchangeContext(mode,id);
 if(!ctx?.allowed||!['left','right'].includes(sideKey))return false;
 const side=ctx[sideKey],stack=exchangeStacks(side).find(s=>s.code===code);
 if(!stack||!Number.isInteger(qty)||qty<0||qty>=stack.total)return false;
 side.holder.split??={};side.holder.split[code]=qty;return true;
}
function openExchange(mode,id){
 if(!exchangeContext(mode,id))return;
 exchangeSession={mode,id};exchangeSelection=null;
 $('exchangeStatus').textContent='';
 renderExchange();if(!$('exchangeDialog').open)$('exchangeDialog').showModal();
}
function currentExchange(){return exchangeSession&&exchangeContext(exchangeSession.mode,exchangeSession.id)}
function selectedExchange(ctx){
 if(!ctx||!exchangeSelection)return null;
 const side=ctx[exchangeSelection.side],stack=exchangeStacks(side).find(s=>s.code===exchangeSelection.code&&s.part===exchangeSelection.part);
 return stack?{side,stack}:null;
}
function selectExchange(side,stack){
 exchangeSelection={side,code:stack.code,part:stack.part};
 const ctx=currentExchange(),max=ctx?.allowed?exchangeMax(ctx[side],stack):0;
 $('exchangeQty').value=String(max||1);$('exchangeStatus').textContent='';renderExchange();
}
function applyExchange(qty){
 const ctx=currentExchange(),selected=selectedExchange(ctx);
 if(!selected)return;
 const {mode,id}=exchangeSession,{side,code,part}=exchangeSelection;
 if(!exchangeTransfer(mode,id,side,code,part,qty)){
  $('exchangeStatus').textContent='Нельзя передать столько бойцов. У каждого героя должен остаться хотя бы один.';return;
 }
 const message=species(code).name+' ×'+qty+' — '+ctx[side==='left'?'right':'left'].name;
 log('Передача войск · '+message);exchangeSelection=null;
 render();if(mode==='city')showTown();renderExchange();$('exchangeStatus').textContent=message;
}
function updateExchangeControls(ctx){
 const chosen=selectedExchange(ctx),max=chosen&&ctx.allowed?exchangeMax(chosen.side,chosen.stack):0;
 const input=$('exchangeQty'),qty=Number(input.value);
 const valid=Number.isInteger(qty)&&qty>=1&&qty<=max;
 input.max=String(Math.max(1,max));input.disabled=!ctx.allowed||!chosen;
 $('exchangeSend').disabled=!valid;
 $('exchangeSend').textContent=exchangeSelection?.side==='right'?'← Передать герою':'Передать →';
 $('exchangeAll').disabled=max<1;
 $('exchangeSplit').disabled=!ctx.allowed||!chosen||chosen.stack.split>0||!Number.isInteger(qty)||qty<1||qty>=chosen.stack.total;
 $('exchangeMerge').disabled=!ctx.allowed||!chosen||!chosen.stack.split;
 $('exchangeChoice').textContent=chosen?species(chosen.stack.code).name+' ×'+chosen.stack.count:'Выбери отряд';
 $('exchangeHint').textContent=!ctx.allowed?'Герой вне города. Гарнизон доступен для просмотра.':chosen?'Можно передать до '+max+' бойцов.':'Выбери отряд и количество или перетащи отряд в другую армию.';
}
// Treasures move between co-located heroes; equipped items are removed
// from the source slot and never duplicated. Funds are realm-wide.
function exchangeRelic(id,from,code){
 const ctx=exchangeContext('hero',id);
 if(!ctx?.allowed||!['left','right'].includes(from)||!Number.isInteger(code)||!relics[code])return false;
 const a=adventurer(ctx[from].holder),b=adventurer(ctx[from==='left'?'right':'left'].holder);
 const index=a.bag.indexOf(code);if(index<0||b.bag.includes(code))return false;
 a.bag.splice(index,1);
 for(const slot of Object.keys(a.gear))if(a.gear[slot]===code)delete a.gear[slot];
 b.bag.push(code);return true;
}
function renderRelicExchange(ctx){
 const section=$('relicExchange'),list=$('relicExchangeList');
 section.hidden=exchangeSession.mode!=='hero';list.replaceChildren();if(section.hidden)return;
 for(const from of ['left','right']){
  const side=ctx[from],other=ctx[from==='left'?'right':'left'],p=adventurer(side.holder),q=adventurer(other.holder),col=document.createElement('div'),heading=document.createElement('strong');
  heading.textContent=side.name;col.append(heading);
  if(!p.bag.length){const empty=document.createElement('small');empty.textContent='Нет артефактов';col.append(empty)}
  for(const code of p.bag){
   if(!relics[code])continue;
   const equipped=Object.values(p.gear).includes(code),duplicate=q.bag.includes(code);
   townButton(col,relics[code][0]+(equipped?' · надет':'')+(duplicate?' · уже есть':from==='left'?' →':' ←'),()=>{
    if(!exchangeRelic(exchangeSession.id,from,code))return;
    log('Артефакт передан: '+relics[code][0]+' → '+other.name);
    render();renderExchange();$('exchangeStatus').textContent='Передано: '+relics[code][0];
   },duplicate||!ctx.allowed);
  }
  list.append(col);
 }
}
function renderExchange(){
 const ctx=currentExchange();if(!ctx){$('exchangeDialog').close();return}
 $('exchangeTitle').textContent=exchangeSession.mode==='city'?'Армия и гарнизон':'Обмен между героями';
 for(const key of ['left','right']){
  const side=ctx[key],stacks=exchangeStacks(side),box=$(key==='left'?'exchangeHero':'exchangeOther');
  box.replaceChildren();
  $(key==='left'?'exchangeHeroTitle':'exchangeOtherTitle').textContent=(key==='right'&&side.kind==='city'?'Гарнизон · ':'')+side.name+' · '+side.ranks.length;
  const drawSlot=(stack)=>{
   if(!stack){const empty=document.createElement('div');empty.className='exchange-slot empty';empty.setAttribute('aria-hidden','true');empty.textContent='—';return empty}
   const b=document.createElement('button'),s=species(stack.code);
   b.type='button';b.className='exchange-slot';b.draggable=ctx.allowed;
   b.setAttribute('aria-label',side.name+': '+s.name+', '+stack.count+' бойцов');
   b.setAttribute('aria-pressed',String(exchangeSelection?.side===key&&exchangeSelection.code===stack.code&&exchangeSelection.part===stack.part));
   b.innerHTML='<span class="exchange-art">'+creature(stack.code)+'</span><span class="exchange-name">'+s.name+'</span><strong>×'+stack.count+'</strong>';
   b.onclick=()=>selectExchange(key,stack);
   b.ondragstart=e=>{
    if(!ctx.allowed)return e.preventDefault();
    // Do not redraw the dragged DOM node before dragend.
    const same=exchangeSelection?.side===key&&exchangeSelection.code===stack.code&&exchangeSelection.part===stack.part;
    exchangeSelection={side:key,code:stack.code,part:stack.part};
    if(!same)$('exchangeQty').value=String(exchangeMax(side,stack)||1);
    e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','georgrand-troops');
   };
   b.ondragend=()=>{if(currentExchange()&&exchangeSelection)renderExchange()};
   return b;
  };
  for(let i=0;i<7;i++)box.append(drawSlot(stacks[i]));
  const reserve=$(key==='left'?'exchangeHeroReserve':'exchangeOtherReserve');
  reserve.replaceChildren();reserve.hidden=stacks.length<=7;
  for(const stack of stacks.slice(7))reserve.append(drawSlot(stack));
 }
 updateExchangeControls(ctx);renderRelicExchange(ctx);
}
function exchangeDrop(key,e){
 if(!exchangeSelection||key===exchangeSelection.side||!currentExchange()?.allowed)return;
 e.preventDefault();applyExchange(Number($('exchangeQty').value));
}
for(const [id,key] of [['exchangeHeroPanel','left'],['exchangeOtherPanel','right']]){
 const panel=$(id);
 panel.ondragover=e=>{if(exchangeSelection&&exchangeSelection.side!==key&&currentExchange()?.allowed){e.preventDefault();e.dataTransfer.dropEffect='move'}};
 panel.ondrop=e=>exchangeDrop(key,e);
}
$('exchangeQty').oninput=()=>{const ctx=currentExchange();if(ctx)updateExchangeControls(ctx)};
$('exchangeSend').onclick=()=>applyExchange(Number($('exchangeQty').value));
$('exchangeAll').onclick=()=>{const ctx=currentExchange(),s=selectedExchange(ctx);if(s){$('exchangeQty').value=String(exchangeMax(s.side,s.stack));updateExchangeControls(ctx)}};
function changeExchangeSplit(merge){
 const ctx=currentExchange(),s=selectedExchange(ctx);if(!s)return;
 if(exchangeSplit(exchangeSession.mode,exchangeSession.id,exchangeSelection.side,s.stack.code,merge?0:Number($('exchangeQty').value))){
  exchangeSelection=null;renderExchange();$('exchangeStatus').textContent=merge?'Отряды объединены.':'Отряд разделён.';
 }
}
$('exchangeSplit').onclick=()=>changeExchangeSplit(false);
$('exchangeMerge').onclick=()=>changeExchangeSplit(true);
$('exchangeClose').onclick=()=>$('exchangeDialog').close();
$('exchangeDialog').onclose=()=>{exchangeSession=null;exchangeSelection=null};
$('garrisonOpen').onclick=()=>{const n=managedTown();if(n)openExchange('city',n.id)};


window.georgrandLoadedParts.push(6);
// GG_MODULE_END
