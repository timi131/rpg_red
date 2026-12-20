// Fixed, replayable worlds built from the same cells, objects and rules as custom maps.
const scenarios={
 forest:{name:'Изумрудный рубеж',cols:36,rows:24,type:'continent',kingdoms:4,description:'Четыре державы, густые леса, река и богатые нейтральные земли.',capitals:[[5,18],[30,5],[29,18],[6,5]]},
 frost:{name:'Морозные вершины',cols:34,rows:22,type:'continent',kingdoms:3,description:'Три державы, заснеженные долины, горные перевалы и ледяная река.',capitals:[[4,16],[29,5],[28,17]]},
 marsh:{name:'Туманные топи',cols:32,rows:24,type:'continent',kingdoms:3,description:'Три державы, затопленные леса, болота и древние руины.',capitals:[[5,18],[27,5],[26,18]]},
 depths:{name:'Кристальные глубины',cols:34,rows:24,type:'continent',kingdoms:4,description:'Четыре подземные державы, каменные лабиринты и кристальные рудники.',capitals:[[5,18],[29,5],[28,18],[6,5]]},
 islands:{name:'Серебряный архипелаг',cols:38,rows:24,type:'archipelago',kingdoms:4,description:'Четыре островных королевства, мосты, гавани и морские маршруты.',capitals:[[6,18],[31,5],[30,18],[7,5]]}
};
function scenarioTerrain(id,x,y,cols,rows,centers){
 const noise=Math.sin(x*.71+y*.38)+Math.cos(x*.31-y*.83)+.45*Math.sin(x*1.76+y*.97);
 if(id==='forest'){
  const river=Math.round(cols*.5+3*Math.sin(y*.35));
  if(x===river||x===river+1&&y%4<2)return 'water';
  if(x<3||x>cols-4||y<2||y>rows-3)return noise>.2?'mountain':'forest';
  if((x-25)**2+(y-12)**2<12)return 'swamp';
  return noise>.42?'forest':noise< -1.4?'swamp':'plain';
 }
 if(id==='frost'){
  if(y===Math.round(rows*.48+2*Math.cos(x*.36)))return 'water';
  if(y<3||x>cols-3||Math.abs(x-cols*.5-2*Math.sin(y*.65))<2&&y>4&&y<rows-4)return 'mountain';
  return noise>.9?'forest':noise< -1.3?'plain':'snow';
 }
 if(id==='marsh'){
  if(Math.abs(x-cols*.5-3*Math.sin(y*.55))<1.6||((x-8)/4)**2+((y-10)/3)**2<1)return 'water';
  if(x===0||x===cols-1||y===0||y===rows-1)return 'forest';
  return noise>.85?'forest':noise<-.85?'plain':'swamp';
 }
 if(id==='depths'){
  if(Math.abs(y-rows*.5-2*Math.cos(x*.43))<.8)return 'water';
  if(x<2||y<2||x>cols-3||y>rows-3||noise>1.1)return 'mountain';
  return noise<-.85?'plain':'cave';
 }
 const onLand=centers.some(([cx,cy])=>((x-cx)/8.5)**2+((y-cy)/6.7)**2<1.05);
 if(!onLand)return 'water';
 return noise>.8?'forest':noise< -1.4?'mountain':'plain';
}
function scenarioRoad(a,b){
 if(a===b){mapTerrain[a]='road';return}
 // Keep the road network sparse: choose a one- or two-bend route with lower terrain cost.
 const ax=col(a),ay=row(a),bx=col(b),by=row(b);
 function line(points){
  const cells=[a];let x=ax,y=ay;
  for(const [tx,ty] of points){
   while(x!==tx||y!==ty){
    if(x!==tx)x+=Math.sign(tx-x);else y+=Math.sign(ty-y);
    cells.push(cellAt(x,y));
   }
  }
  return cells;
 }
 const candidates=[line([[bx,ay],[bx,by]]),line([[ax,by],[bx,by]])];
 for(const d of [.3,.5,.7]){
  const mx=Math.round(ax+(bx-ax)*d),my=Math.round(ay+(by-ay)*d);
  candidates.push(line([[mx,ay],[mx,by],[bx,by]]),line([[ax,my],[bx,my],[bx,by]]));
 }
 const score=cells=>cells.reduce((v,i)=>v+({road:.15,plain:1,snow:1.2,cave:1.3,forest:1.6,swamp:2,mountain:4,water:5}[mapTerrain[i]]||1),0);
 candidates.sort((a,b)=>score(a)-score(b));
 for(const i of candidates[0])mapTerrain[i]='road';
}
function connectToScenarioRoad(n){
 const goal=square(n),x=col(goal),y=row(goal);
 if(mapTerrain[goal]==='road')return;
 let nearest=-1,cost=Infinity;
 for(let i=0;i<mapTerrain.length;i++)if(mapTerrain[i]==='road'){
  const d=Math.abs(col(i)-x)+Math.abs(row(i)-y);
  if(d<cost){nearest=i;cost=d;}
 }
 if(nearest>=0)scenarioRoad(goal,nearest);
}
function loadScenario(id){
 const cfg=scenarios[id];if(!cfg)return false;
 setMapDimensions(cfg.cols,cfg.rows);mapTerrain=Array.from({length:GRID_COLS*GRID_ROWS},(_,i)=>scenarioTerrain(id,col(i),row(i),GRID_COLS,GRID_ROWS,cfg.capitals));
 NODES=[];let serial=0;
 function add(type,x,y,extra={}){
  const cell=cellAt(clamp(x,1,GRID_COLS-2),clamp(y,1,GRID_ROWS-2));
  const obj=OBJECTS[type]||{name:type,icon:'✦',guard:0,desc:''};
  const n={id:'scenario_'+(++serial),...center(cell),type,name:obj.name,icon:obj.icon,guard:obj.guard||0,rate:obj.rate||0,desc:obj.desc,links:[],...extra};NODES.push(n);return n;
 }
 const towns=cfg.capitals.map(([x,y],i)=>add('town',x,y,{id:i===0?'town':i===1?'enemycamp':'kingdom_'+(i+1),standard:true,name:KINGDOM_TEMPLATES[i].capital,guard:0,desc:i===0?'Стартовая столица.':'Столица соперника.'}));
 for(let i=0;i<towns.length;i++){
  const [x,y]=cfg.capitals[i],dx=x<GRID_COLS/2?1:-1,dy=y<GRID_ROWS/2?1:-1;
  add('gold',x+dx*3,y,{guard:4});
  add('wood',x,y+dy*3,{guard:3});
  add('crystal',x+dx*4,y+dy*3,{guard:6});
  add('chest',x+dx*2,y+dy*2,{guard:0});
  add('tower',x-dx*2,y+dy*4);
  add('village',x+dx*5,y-dy*2);
  if(id==='islands')add('port',x+dx*6,y,{name:'Гавань '+(i+1),icon:'⛵',desc:'Здесь можно снарядить корабль.'});
  else add('camp',x+dx*6,y+dy*3,{guard:6});
 }
 const midx=Math.floor(GRID_COLS/2),midy=Math.floor(GRID_ROWS/2);
 add('ruins',midx-3,midy-2,{name:'Руины древнего союза'});
 add('artifact',midx+3,midy+2,{name:'Алтарь расколотой короны'});
 add('town',midx-5,midy+4,{name:'Вольный город',standard:true,free:true,guard:7});
 add('town',midx+5,midy-4,{name:'Вольный город',standard:true,free:true,guard:8});
 add('quest',midx+2,midy-4,{id:'quest',name:'Лагерь картографов',icon:'📜',desc:'Исследователи предлагают награду за разведку.'});
 add('portal',3,midy,{id:'portal_a',name:'Врата Запада',icon:'🌀',desc:'Парный магический портал.'});
 add('portal',GRID_COLS-4,midy,{id:'portal_b',name:'Врата Востока',icon:'🌀',desc:'Парный магический портал.'});
 settleMap();
 // Main routes form a ring through the capitals; local routes lead toward resources.
 for(let i=0;i<towns.length;i++)scenarioRoad(square(towns[i]),square(towns[(i+1)%towns.length]));
 for(const n of NODES.filter(n=>!towns.includes(n))){
  connectToScenarioRoad(n);
 }
 connectGeneratedNodes(NODES);settleMap(true);
 worldSettings={size:'large',type:cfg.type,kingdoms:cfg.kingdoms,players:2,scenario:id};currentMapName=cfg.name;$('mapNameInput').value=currentMapName;
 return true;
}
function previewScenario(){
 const id=$('scenarioChoice').value,cfg=scenarios[id];
 $('scenarioInfo').textContent=cfg?cfg.cols+'×'+cfg.rows+' · '+cfg.description:id==='ridge'?'Классическая карта · 28×18 клеток.':'Используется сохранённая карта, если она есть, иначе Белый Кряж.';
}
$('scenarioChoice').onchange=previewScenario;
previewScenario();
