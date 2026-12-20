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
