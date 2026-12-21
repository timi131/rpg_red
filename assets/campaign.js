function enemyCell(k){
 const n=getNode(k.capitalId);
 if(!Number.isInteger(k.cell)||k.cell<0||k.cell>=mapTerrain.length||!traversable(k.cell))k.cell=square(n);
 return k.cell;
}
function campaignDifficulty(){return Number(state.difficulty)||1}
function runCampaignAI(k){
 if(!k.ai||!k.alive)return;
 const cap=getNode(k.capitalId),d=state.nodes[k.capitalId],factor=campaignDifficulty();
 if(cap.type==='town'&&d.owner===k.id){
  const c=townData(cap);
  if(k.gold>=180&&k.wood>=2&&c.level.hall<3){k.gold-=180;k.wood-=2;c.level.hall++}
  else if(k.gold>=130&&k.wood>=2&&!c.level.wall){k.gold-=130;k.wood-=2;c.level.wall=1;d.garrison+=3}
 }
 if(k.gold>=75){k.gold-=75;k.army+=Math.round(3*factor)}
 const from=enemyCell(k),dist=i=>Math.abs(col(i)-col(from))+Math.abs(row(i)-row(from));
 const targets=NODES.filter(n=>{
  const d=state.nodes[n.id],enemy=d.owner&&d.owner!==k.id;
  return (['gold','wood','crystal'].includes(n.type)&&d.owner!==k.id||n.type==='town'&&enemy)&&k.army>Math.max(d.guard||0,(d.garrison||0)+ (enemy?4:0))+(n.type==='town'?12:0);
 }).sort((a,b)=>dist(square(a))-dist(square(b)));
 const retreat=k.army<6;
 const candidates=retreat?[cap]:targets.slice(0,5);
 for(const target of candidates){
  const path=findPath(from,square(target),false);
  if(!path)continue;
  const step=path.filter(s=>s.total<=Math.round(10*factor)).at(-1);
  if(step){k.facing=riderDirection(col(step.i)-col(from),row(step.i)-row(from),k.facing);k.cell=step.i;}
  if(k.cell===square(target)&&!retreat){
   const q=state.nodes[target.id],old=kingdomById(q.owner);
   if(target.type==='town'&&old?.capitalId===target.id){
    if(old.id===state.playerKingdomId){if(here()===k.cell){log(k.name+' осаждает столицу!');break}state.lost=true;showToast('Столица захвачена. Поход окончен.')}
    if(!old.ai)continue;
    old.alive=false;
   }
   k.army=Math.max(3,k.army-Math.max(2,Math.ceil(((q.guard||0)+(q.garrison||0))/3)));
   q.owner=k.id;q.guard=0;q.garrison=4;log(k.name+' заняло '+target.name);
  }
  break;
 }
}
function drawEnemyHeroes(){
 $('enemyToken').hidden=true;
 if(editorMode)return;
 for(const k of state.kingdoms.filter(k=>k.ai&&k.alive)){
  const i=enemyCell(k);if(!state.explored[i])continue;
  const b=document.createElement('button'),p=center(i);
  b.className='map-node rival-hero';b.style.left=p.x+'%';b.style.top=p.y+'%';b.style.setProperty('--kingdom-color',kingdomFlagSpec(k).accent);
  riderSprite(b,riderRace(k),k.facing||'sw');placeKingdomFlag(b,k);b.title=k.name+' · '+k.army+' бойцов';
  b.onclick=()=>i===here()?encounterEnemy():inspectCell(i);
  $('nodes').append(b);
 }
}
function encounterEnemy(){
 if(battle||editorMode||state.lost||state.won||storyGrace())return false;
 const k=state.kingdoms.find(k=>k.ai&&k.alive&&enemyCell(k)===here());
 if(!k)return false;
 if($('cityModal').classList.contains('open'))closeCity();
 state.enemyStrength=Math.max(4,Math.ceil(k.army*.65));
 startBattle(state.playerPos,{enemyHero:true,kingdom:k.id});return true;
}
function campaignResult(){
 if(storyActive()){storyCheck();return;}
 if(state.seats){const rivals=state.seats.filter(s=>s.playerKingdomId!==state.playerKingdomId);if(rivals.every(s=>!kingdomById(s.playerKingdomId)?.alive)){state.won=true;showToast('Победа над соперником!')}return;}
 if(state.kingdoms.every(k=>!k.ai||!k.alive)){state.won=true;showToast('Победа! Все вражеские столицы взяты.')}
}
