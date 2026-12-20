// Prices: gold, timber, crystals. Town state belongs to the map object.
const SITES={
 elite:{name:'Святилище',x:145,y:432,prices:[],text:''},
 hall:{name:'Ратуша',x:500,y:211,prices:[[180,2,0],[420,4,2]],text:'Доход города за день по уровням — 50, 100 и 200 золота.'},
 inn:{name:'Таверна',x:155,y:305,prices:[],text:'Новый герой с четырьмя бойцами стоит 250 золота. Можно нанять до трёх героев вместе со стартовым.'},
 barracks:{name:'Казармы',x:789,y:284,prices:[[150,2,0]],text:'Готовят пехоту. Улучшение увеличивает еженедельный набор с 6 до 10 бойцов.'},
 archery:{name:'Стрельбище',x:304,y:213,prices:[[90,2,0]],needs:['barracks',1],text:'Открывает наём следопытов. Каждую неделю приходят 4 стрелка.'},
 guild:{name:'Башня рун',x:889,y:176,prices:[[230,2,2]],needs:['hall',2],text:'Посетивший башню герой навсегда усиливает своё заклинание на 10 урона. Повторное обучение не складывается.'},
 market:{name:'Рынок',x:314,y:353,prices:[[60,1,0]],text:'Обмен золота на древесину и кристаллы. Лишние материалы можно продать.'},
 forge:{name:'Кузница',x:708,y:418,prices:[[140,2,1]],needs:['market',1],text:'Позволяет выковать оружие для героя. Сила его армии увеличивается на 4 навсегда.'},
 wall:{name:'Бастион',x:484,y:450,prices:[[80,3,0]],needs:['barracks',1],text:'Даёт 5 защитников сразу и ещё 2 каждую неделю. Защитников можно взять в поход.'}
};
let chosenSite='hall',managedCityId=null;
function townData(n){
 const d=state.nodes[n.id];
 if(!d.city){
  const oldWall=state.wall&&state.playerCapitalId===n.id;
  d.city={race:nation(n),level:{hall:1,inn:1,barracks:1,wall:oldWall?1:0},stock:{barracks:PEOPLES[nation(n)].growth[0],archery:0,elite:0},built:0};
  if(oldWall)d.garrison=(d.garrison||0)+5;
 }
 d.city.race=nation(n);d.city.stock.elite??=0;
 d.reserve??=[];while(d.reserve.length<d.garrison)d.reserve.push(nation(n)*3);
 if(d.reserve.length>d.garrison)d.reserve.length=d.garrison;
 for(const id of ['market','wall','guild','forge'])d.city.stock[id]??=growth(d.city,id);
 return d.city;
}
function atTown(){
 const n=getNode(state.playerPos);
 return n?.type==='town'&&isPlayerOwner(state.nodes[n.id]?.owner)?n:null;
}
function ownedTown(id){
 const n=getNode(id);
 return n?.type==='town'&&isPlayerOwner(state.nodes[n.id]?.owner)?n:null;
}
function managedTown(){return managedCityId?ownedTown(managedCityId):null}
function heroInTown(n){return !!n&&state.playerPos===n.id}
function townRecruits(n,code,qty){
 const d=state.nodes[n.id];
 if(heroInTown(n)){
  const r=state.roster[state.activeIndex];maintainRanks(r).push(...Array(qty).fill(code));state.troops+=qty;
 }else{
  d.reserve.push(...Array(qty).fill(code));d.garrison+=qty;
 }
}
function tax(c){return [0,50,100,200][c.level.hall]}
function growth(c,id){if(!dwellings.includes(id))return c.level[id]?({market:5,wall:4,guild:3,forge:2}[id]||0):0;return c.level[id]?PEOPLES[c.race].growth[dwellings.indexOf(id)]+(id==='barracks'&&c.level.barracks===2?4:0):0}
function weeklyMuster(){
 if((state.day-1)%7)return;
 for(const n of NODES.filter(n=>n.type==='town'&&isPlayerOwner(state.nodes[n.id].owner))){
  const c=townData(n);
  for(const id of [...dwellings,'market','wall','guild','forge'])c.stock[id]+=growth(c,id);
  if(c.level.wall)state.nodes[n.id].garrison+=2;
  log(n.name+' · Неделя '+Math.ceil(state.day/7)+'. Пришли новые бойцы.');
 }
}
function openCity(id){
 if(!state||battle||editorMode||marching||state.lost||state.won||online&&(networkBusy||state.seat!==online.seat))return;
 const n=typeof id==='string'?ownedTown(id):atTown();
 if(!n)return;
 managedCityId=n.id;
 $('gameScreen').inert=true;$('gameTools').inert=true;chosenSite='hall';$('cityModal').classList.add('open');$('townNotice').textContent='';
 showTown();
}
function closeCity(){
 managedCityId=null;
 $('gameScreen').inert=false;$('gameTools').inert=false;$('cityModal').classList.remove('open');
 if(online)onlineLock();
}
function routeToManagedCity(){
 const n=managedTown();if(!n)return;
 closeCity();inspectCell(square(n),false);
}
function priceLabel(p){
 return p.map((a,i)=>a?a+' '+['зол.','дер.','кр.'][i]:'').filter(Boolean).join(' · ');
}
function afford([g=0,w=0,k=0]){return state.gold>=g&&state.wood>=w&&state.crystal>=k}
function townTransaction(price,change,message){
 if(!managedTown()||state.lost||state.won||!afford(price))return;
 const [g=0,w=0,k=0]=price;
 state.gold-=g;state.wood-=w;state.crystal-=k;
 change();syncPlayerKingdom();log(message);render();showTown();$('townNotice').textContent=message;
}
function townButton(parent,text,fn,disabled=false,primary=false){
 const b=document.createElement('button');b.textContent=text;b.disabled=disabled;b.onclick=fn;
 if(primary)b.classList.add('primary');parent.append(b);return b;
}
function chooseSite(id){chosenSite=id;$('townNotice').textContent='';showTown()}
function showTown(){
 const n=managedTown();if(!n||state.lost||state.won){closeCity();return}
 const c=townData(n),d=state.nodes[n.id],r=state.roster[state.activeIndex],present=heroInTown(n);
 const sites=cultureSites(c.race),ppl=PEOPLES[c.race];
 const id=chosenSite,b=sites[id],lvl=c.level[id]||0,p=b.prices[lvl-(id==='hall'||id==='barracks'?1:0)];
 $('cityTitle').textContent=n.name+' · '+ppl.name;
 $('cityDesc').textContent='Неделя '+Math.ceil(state.day/7)+' · День '+((state.day-1)%7+1)+' из 7 · Доход +'+tax(c)+' зол. в день';
 $('townFunds').textContent='Золото '+state.gold+'   •   Дерево '+state.wood+'   •   Кристаллы '+state.crystal;
 $('townArmy').textContent=(present?heroById(state.hero).name+' · '+composition(r):'Герой вне города · наём в гарнизон')+' · Гарнизон '+d.garrison;
 $('cityRoute').hidden=present;
 const list=$('townList');list.replaceChildren();
 const view=$('townView');view.innerHTML=skyline(c);
 for(const [key,s] of Object.entries(sites)){
  const num=Object.keys(SITES).indexOf(key)+1;
  const pin=townButton(view,'',()=>chooseSite(key));
  pin.setAttribute('aria-label',s.name);
  pin.innerHTML='<span>'+(c.level[key]?'':'＋ ')+s.name+'</span><b>'+num+'</b>';
  townButton(list,num+' '+s.name,()=>chooseSite(key),false,key===id);
  pin.className='townPin'+(c.level[key]?'':' plot')+(key===id?' chosen':'');
  pin.style.left=s.x/10+'%';pin.style.top=s.y/5+'%';
  pin.setAttribute('aria-pressed',key===id?'true':'false');
 }
 $('townBuild').textContent=c.built===state.day?'Сегодня уже строили':'Доступна одна постройка';
 $('siteTitle').textContent=b.name+(lvl?' · Ур. '+lvl:'');
 $('siteDesc').textContent=b.text;
 const panel=$('siteActions');panel.replaceChildren();
 $('tavern').hidden=id!=='inn';
 if(p){
  const need=b.requires.filter(([k,l])=>(c.level[k]||0)<l);
  const reason=need.length?'Нужно построить — '+need.map(([k,l])=>sites[k].name+' ур. '+l).join(', '):c.built===state.day?'Строительство доступно завтра':!afford(p)?'Не хватает ресурсов':'';
  townButton(panel,(lvl?'Улучшить':'Построить')+' · '+priceLabel(p),()=>townTransaction(p,()=>{
   c.level[id]=lvl+1;c.built=state.day;
   if(!lvl&&id!=='hall')c.stock[id]=growth(c,id);
   if(id==='barracks')c.stock.barracks+=4;
   if(id==='wall')d.garrison+=5;
  },b.name+' · уровень '+(lvl+1)),!!reason,true);
  if(reason){const info=document.createElement('small');info.textContent=reason;panel.append(info)}
 }
 if(dwellings.includes(id)){
  const portrait=document.createElement('span');portrait.className='portraitUnit';portrait.innerHTML=creature(c.race*3+dwellings.indexOf(id));$('siteDesc').prepend(portrait);
 }
 if(!lvl)return;
 const buy=(label,cost,fn)=>townButton(panel,label+' · '+priceLabel(cost),()=>townTransaction(cost,fn,label),!afford(cost));
 if(id==='inn'){updateHireOptions();$('hireHeroBtn').disabled||=state.gold<250}
 if(dwellings.includes(id)){
  const tier=dwellings.indexOf(id),each=ppl.fee[tier];
  const stock=document.createElement('strong');
  stock.textContent=ppl.names[tier]+' · доступно '+c.stock[id]+'   (+'+growth(c,id)+' в неделю)';panel.append(stock);
  const max=Math.min(c.stock[id],Math.floor(state.gold/each));
  for(const qty of new Set([1,max]))if(qty)townButton(panel,'Нанять ×'+qty+' · '+qty*each+' зол.',()=>townTransaction([each*qty],()=>{
   c.stock[id]-=qty;townRecruits(n,c.race*3+tier,qty);
  },'Нанято бойцов · '+qty),qty>max);
 }
 if(id==='market'){
  for(const [name,price] of [['Купить 1 дерево',[35,-1,0]],['Купить 1 кристалл',[75,0,-1]],['Продать 1 дерево',[-15,1,0]],['Продать 1 кристалл',[-35,0,1]]]){
   const label=name+' · '+(price[0]>0?'−':'+')+Math.abs(price[0])+' зол.';
   townButton(panel,label,()=>townTransaction(price,()=>{},label),!afford(price));
  }
 }
 if(id==='guild'||id==='forge'){
  const key=id==='guild'?'runes':'tempered';
  if(!present)panel.textContent='Для обучения герой должен прибыть в этот город.';
  else if(r[key])panel.textContent='Герой уже получил улучшение.';
  else buy(id==='guild'?'Изучить руны':'Выковать оружие',id==='guild'?[0,0,1]:[90,1],()=>r[key]=true);
 }
 if(id==='hall'||id==='wall'){
  townButton(panel,'В гарнизон · 1 пехотинец',()=>townTransaction([],()=>{d.reserve.push(r.ranks.splice(r.ranks.findIndex(k=>species(k).tier===1),1)[0]);state.troops--;d.garrison++},'Гарнизон усилен'),!present||r.ranks.filter(k=>species(k).tier===1).length<=1);
  townButton(panel,'В поход · 1 пехотинец',()=>townTransaction([],()=>{r.ranks.push(d.reserve.pop());state.troops++;d.garrison--},'Боец принят в отряд'),!present||d.garrison<1);
 }
}
function archers(r){
 return Math.max(0,Math.min(r.troops-1,r.ranged??Math.floor(r.troops/3)));
}
$('closeCity').onclick=closeCity;
$('cityRoute').onclick=routeToManagedCity;
$('capitalOpen').onclick=()=>{const n=ownedTown(state.playerCapitalId)||NODES.find(n=>ownedTown(n.id));if(n)openCity(n.id)};
$('cityDay').onclick=()=>{if(!managedTown())return;if(state.seats){closeCity();endDay();return}endDay();if(!battle&&managedTown()&&!state.lost&&!state.won){showTown();$('townNotice').textContent=(state.day-1)%7?'Начался новый день.':'Новая неделя. Запас бойцов пополнен.'}else closeCity()};
$('hireHeroBtn').onclick=()=>{hireHero();if(!battle&&managedTown())showTown()};
$('townSave').onclick=saveGame;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('cityModal').classList.contains('open'))closeCity()});

