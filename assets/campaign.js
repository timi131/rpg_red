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
