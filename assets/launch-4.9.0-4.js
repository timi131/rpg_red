// assets/town-art.js
// Golden Vale, a layered vector stage. Each site grows independently.
function skyline(city){
 const race=city.race,p=PEOPLES[race];
 let seed=121+race*13;
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
 const group=(x,y,s,markup)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+markup+'</g>';
 const path=(d,color)=>'<path d="'+d+'" fill="'+color+'"/>';
 const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const banner='<path d="M0 0V-46" stroke="#68442e" stroke-width="3"/><path fill="#ae3530" d="M1-45Q17-51 36-41L26-36 37-26Q18-36 1-27Z"/><path fill="#ffdf78" d="M7-37l5-6 6 6-6 5Z"/>';
 function home(roof='#ad4a30',stone='#f4cb8a'){
  return rect(-35,-49,70,50,stone)+path('M-35-49H35V-39L-35-30Z','#c49463')+rect(14,-50,21,51,'#ae7454')+
   path(['M-44-45L-18-78H21L44-45Z','M-43-45Q-8-51 0-100Q13-54 44-45Z','M-46-45Q-34-90 31-89L22-77Q45-70 45-45Z','M-43-45V-62H-30V-74H27V-62H43V-45Z','M-42-45L-39-84 -18-67 0-94 21-68 38-80 43-45Z','M-42-45Q-48-69 1-88Q46-69 42-45Z'][race],roof)+
   rect(-39,-47,78,5,p.color)+rect(-15,-23,12,24,'#5c3734')+
   repeat(3,i=>rect(-29+24*i,-33,7,11,'#604136')+rect(-28+24*i,-31,4,7,'#ffdb72'));
 }
 function spire(h,c,flag=false){
  return rect(-19,-h,38,h,'#f2d3a2')+rect(3,-h,16,h,'#b68b6b')+
   rect(-22,-h,44,7,'#72505a')+rect(-21,-h-4,42,6,'#efbc7b')+
   group(0,-h,1,path(roofStyle(race),c))+
   repeat(Math.floor(h/31),i=>rect(-9,-h+14+i*29,7,14,'#463842')+rect(-8,-h+16+i*29,4,10,'#ffcd67'))+
   (flag?group(0,-h-54,.75,banner):'');
 }
 const tree=()=>'<path fill="#573e2e" d="M-3 0L0-45 4 0Z"/><path fill="#163f38" d="M-24-7L0-78 26-7Z"/><path fill="#326341" d="M-20-26L0-78 20-26Z"/><path fill="#728442" d="M-12-42L0-78 2-43Z"/>';
 let art=`<svg viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#447794"/><stop offset=".32" stop-color="#ffd896"/><stop offset=".52" stop-color="#ffb575"/></linearGradient>
 <linearGradient id="vale" x2=".1" y2="1"><stop stop-color="#c2b865"/><stop offset="1" stop-color="#386449"/></linearGradient>
 <radialGradient id="sun"><stop stop-color="#fffce1"/><stop offset="1" stop-color="#ffdb9100"/></radialGradient>
 </defs><rect width="1000" height="500" fill="url(#sky)"/>
 <circle cx="707" cy="95" r="176" fill="url(#sun)"/><circle cx="707" cy="95" r="41" fill="#fff4cd"/>
 <path d="M0 80Q56 44 85 63Q124 28 179 78L332 96H0ZM795 65Q849 20 910 42L1000 22V75Z" fill="#fff2ce78"/>
 <path fill="#998792" d="M0 91L60 114 175 38 320 141 403 67 549 139 625 110 701 167 825 79 871 105 920 53 1000 128V285H0Z"/>
 <path fill="#ffedce" d="M110 81L175 38 234 80 181 60 159 81 163 60ZM350 114L403 67 480 105 407 89 393 103 396 82ZM886 91L920 53 974 103 922 70Z"/>
 <path fill="#486777" d="M0 104L90 161 203 110 329 194 504 139 715 200 900 120 1000 88V300H0Z"/>
 ${backdrop(race)}
 <path d="M0 148L255 225 476 176 761 239 1000 127V381H0Z" fill="#315952"/>
 <path fill="url(#vale)" d="M0 203Q241 258 491 187Q644 224 1000 187V500H0Z"/>
 <path fill="#4c9093" stroke="#cac27e" stroke-width="7" d="M1000 310C663 352 1047 425 594 500H803C1085 421 817 382 1000 347"/>
 `;
 art+=repeat(85,()=>group(rnd()*1000,205+rnd()*54,.23+rnd()*.6,tree()));
 art+=repeat(39,()=>group(rnd()*950,234+rnd()*74,.28+rnd()*.43,home(rnd()>.5?'#8e3d29':'#486179')));
 art+=repeat(140,()=>rect(rnd()*1000,320+rnd()*179,2+rnd()*8,2,'#e3d87566'));
 for(const d of ['M505 196Q425 302 502 406L450 516','M141 300Q345 350 478 302T826 261','M276 211L329 323 187 429','M765 445L703 327 499 388']){
  art+='<path d="'+d+'" stroke="#91794c" stroke-width="21" fill="none"/><path d="'+d+'" stroke="#d7b376" stroke-width="15" fill="none"/>';
 }
 const teal=p.roof,red=p.color;
 const structures={
  elite:group(0,0,.78,citySilhouette(race))+group(0,0,1,home(teal,p.stone))+group(-42,-134,.84,creature(race*3+2).replace('<svg ','<svg width="100" height="100" ')),
  hall:citySilhouette(race)+group(0,-12,1,spire(105,teal,race===0))+group(-49,0,.86,spire(86,teal))+group(48,0,.89,spire(93,teal))+group(0,0,1.12,home(teal))+
   (city.level.hall>1?group(-81,4,.67,spire(105,teal,true))+group(81,4,.67,spire(105,teal,true)):''),
  inn:group(20,-7,1.12,home())+group(-28,0,.84,home())+rect(-37,-23,15,15,'#ffd672'),
  barracks:group(-16,0,1.25,home(teal))+group(42,0,.73,spire(65,red,true))+group(-59,0,.71,spire(65,red)),
  market:repeat(3,i=>group((i-1)*48,i===1?4:-12,.88,rect(-24,-32,48,32,'#8c492e')+repeat(6,k=>rect(-27+k*9,-48,9,21,k%2?'#eee0a5':'#bc4136'))+rect(-21,-20,42,10,'#efab3c'))),
  archery:group(-30,0,.8,spire(89,'#3a7654',true))+group(12,0,.8,home('#43794c'))+'<circle cx="44" cy="-28" r="21" fill="#fff1c7" stroke="#8d2e26" stroke-width="5"/><circle cx="44" cy="-28" r="9" fill="#bc403a"/>',
  guild:group(0,0,1,spire(113,'#614a87'))+group(-34,0,.68,spire(68,'#765591'))+group(33,0,.68,spire(68,'#765591'))+'<circle cx="0" cy="-169" r="10" fill="#9affff" stroke="#ffe9a4" stroke-width="4"/>',
  forge:rect(-42,-104,21,96,'#744638')+group(6,0,1.13,home('#563e44'))+path('M-16 0V-22Q-2-42 13-22V0Z','#ff8b31'),
  wall:rect(-142,-48,284,48,'#b6977a')+repeat(18,k=>rect(-142+k*16,-60,10,14,'#dac39b'))+group(-51,0,.9,spire(65,teal,true))+group(51,0,.9,spire(65,teal,true))+path('M-22 0V-33Q0-61 22-33V0Z','#392f30')
 };
 for(const [id,b] of Object.entries(SITES).sort((a,b)=>a[1].y-b[1].y)){
  const built=city.level[id];
  const plot='<path d="M-63-19L-25-37 64-28 59 3 -23 8Z" fill="#a78b59" stroke="#f5d791" stroke-width="3" stroke-dasharray="8 5"/>'+rect(-24,-18,51,7,'#654529')+rect(-12,-28,53,7,'#89592c');
  art+=group(b.x,b.y,1,'<ellipse cy="-4" rx="76" ry="15" fill="#172b275a"/>'+(built?structures[id]:plot));
 }
 art+=repeat(34,i=>group(i%2?rnd()*88:1000-rnd()*85,310+rnd()*210,.7+rnd(),tree()));
 return (art+'</svg>').replaceAll('#447794',p.sky).replaceAll('#386449',p.land).replaceAll('#f2d3a2',p.stone).replaceAll('#f4cb8a',p.stone).replaceAll('#c2b865',race?p.land:'#c2b865').replaceAll('#ffd896',race===1?'#855e9f':race===4?'#ec7542':'#ffd896').replaceAll('#ad4a30',p.roof);
}


// Illustrated city stage; art is decorative and never changes the town model.
const townArtRace=['humans','noctari','elves','dwarves','ignars','marids'];
const townArtSites=['hall','inn','barracks','archery','market','guild','forge','wall','elite'];
const townSceneOrder=['archery','hall','guild','barracks','inn','market','forge','wall','elite'];
const townSiteSymbols={hall:'♜',inn:'⚑',barracks:'⚔',archery:'➶',market:'⚖',guild:'✦',forge:'⚒',wall:'▰',elite:'♛'};
function townArtPath(race){return 'assets/city-'+townArtRace[race]+'.webp?v=3.5'}
function townStage(city,sites,selected){
 const race=city.race,p=PEOPLES[race],view=$('townView');
 view.replaceChildren();view.dataset.race=townArtRace[race];view.style.setProperty('--city-accent',p.color);view.style.setProperty('--city-ground',p.land);
 const background=document.createElement('img');background.className='city-panorama start-illustration';background.alt='';
 background.src='assets/start-'+townArtRace[race]+'.webp?v=3.3';view.append(background);
 const shade=document.createElement('div');shade.className='city-shade';view.append(shade);
 const skylineInfo=document.createElement('div');skylineInfo.className='city-stage-info';
 const total=townArtSites.filter(id=>city.level[id]>0).length;
 skylineInfo.innerHTML='<span>'+p.theme+'</span><strong>Построено '+total+' из '+townArtSites.length+'</strong>';view.append(skylineInfo);
 const grid=document.createElement('div');grid.className='city-sites';view.append(grid);
 for(const key of townSceneOrder){
  const site=sites[key],level=city.level[key]||0,btn=document.createElement('button');
  btn.type='button';btn.className='city-site'+(level?' built':' unbuilt')+(key===selected?' selected':'')+(key==='hall'?' city-seat':'');
  btn.dataset.site=key;
  btn.setAttribute('aria-label',site.name+(level?' · уровень '+level:' · не построено'));
  btn.setAttribute('aria-pressed',String(key===selected));
  const slot=townArtSites.indexOf(key);
  btn.style.setProperty('--sprite-x',-(slot%3)*100+'%');btn.style.setProperty('--sprite-y',-Math.floor(slot/3)*100+'%');
  btn.innerHTML='<span class="city-building"><span class="city-building-symbol" aria-hidden="true">'+townSiteSymbols[key]+'</span><span class="city-building-sprite"><img class="start-illustration city-building-art" alt="" src="'+townArtPath(race)+'"></span></span><span class="city-site-label"><b>'+site.name+'</b><small>'+(level?'Уровень '+level:'＋ Построить')+'</small></span>';
  btn.onclick=()=>chooseSite(key);grid.append(btn);
 }
}

// assets/town.js
// Prices: gold, timber, crystals. Town state belongs to the map object.
const SITES={
 elite:{name:'Святилище',x:145,y:432,prices:[],text:''},
 hall:{name:'Ратуша',x:500,y:211,prices:[[180,2,0],[420,4,2]],text:'Доход города за день по уровням — 50, 100 и 200 золота.'},
 inn:{name:'Таверна',x:155,y:305,prices:[],text:'Найми местного или странствующего героя с четырьмя бойцами. В державе может быть до четырёх героев.'},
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
 tutorialRecord('hire',qty);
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
 for(const n of NODES.filter(n=>n.type==='town'&&state.nodes[n.id].owner)){
  const c=townData(n);
  for(const id of [...dwellings,'market','wall','guild','forge'])c.stock[id]+=growth(c,id);
  if(c.level.wall)state.nodes[n.id].garrison+=2;
  if(isPlayerOwner(state.nodes[n.id].owner))log(n.name+' · Неделя '+Math.ceil(state.day/7)+'. Пришли новые бойцы.');
 }
}
function openCity(id){
 if(!state||battle||editorMode||marching||state.lost||state.won||online&&(networkBusy||state.seat!==online.seat))return;
 const n=typeof id==='string'?ownedTown(id):atTown();
 if(!n)return;
 managedCityId=n.id;tutorialRecord('city');
 $('gameScreen').inert=true;$('gameTools').inert=true;chosenSite='hall';$('cityModal').classList.add('open');$('townNotice').textContent='';
 showTown();refreshTutorial();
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
 $('cityTitle').textContent=n.name+' · '+ppl.name;$('cityTitle').prepend(makeKingdomFlag(d.owner));
 $('cityDesc').textContent='Неделя '+Math.ceil(state.day/7)+' · День '+((state.day-1)%7+1)+' из 7 · Доход +'+tax(c)+' зол. в день';
 $('townFunds').textContent='Золото '+state.gold+'   •   Дерево '+state.wood+'   •   Кристаллы '+state.crystal;
 $('townArmy').textContent=(present?heroById(state.hero).name+' · '+composition(r):'Герой вне города · наём в гарнизон')+' · Гарнизон '+d.garrison;
 $('cityRoute').hidden=present;
 townStage(c,sites,id);
 $('townBuild').textContent=c.built===state.day?'Сегодня уже строили':'Доступна одна постройка';
 $('siteTitle').textContent=b.name+(lvl?' · Ур. '+lvl:'');
 $('siteDesc').textContent=b.text;
 const panel=$('siteActions');panel.replaceChildren();
 $('tavern').hidden=id!=='inn';
 if(p){
  const need=b.requires.filter(([k,l])=>(c.level[k]||0)<l);
  const reason=need.length?'Нужно построить — '+need.map(([k,l])=>sites[k].name+' ур. '+l).join(', '):c.built===state.day?'Строительство доступно завтра':!afford(p)?'Не хватает ресурсов':'';
  townButton(panel,(lvl?'Улучшить':'Построить')+' · '+priceLabel(p),()=>townTransaction(p,()=>{
   c.level[id]=lvl+1;c.built=state.day;tutorialRecord('build');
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
 if(id==='inn'){updateHireOptions();}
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
  townButton(panel,'Управление гарнизоном',()=>openExchange('city',n.id),false,true);
 }
}
function archers(r){
 return Math.max(0,Math.min(r.troops-1,r.ranged??Math.floor(r.troops/3)));
}
$('closeCity').onclick=closeCity;
$('cityRoute').onclick=routeToManagedCity;
$('capitalOpen').onclick=()=>{const n=ownedTown(state.playerCapitalId)||NODES.find(n=>ownedTown(n.id));if(n)openCity(n.id)};
$('cityDay').onclick=()=>{if(!managedTown())return;if(state.seats){closeCity();endDay();return}endDay();if(!battle&&managedTown()&&!state.lost&&!state.won){showTown();$('townNotice').textContent=(state.day-1)%7?'Начался новый день.':'Новая неделя. Запас бойцов пополнен.'}else closeCity()};
$('hireHeroBtn').onclick=hireHero;
$('townSave').onclick=saveGame;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('cityModal').classList.contains('open')&&!$('exchangeDialog').open&&!$('muster').open&&!$('tree').open)closeCity()});


// assets/heritage.js
function basicFigure(code){
 const race=Math.floor(code/3),tier=code%3,p=PEOPLES[race];
 const wings='<path d="M44 52Q8 5 3 17L13 51 5 43Q8 70 43 75M60 51L92 10 97 48 92 41 85 68 58 74Z"/>';
 const elites=[
  wings+'<path fill="#f6d587" d="M26 86Q15 57 48 51L52 22 68 10 77 26 94 32 75 44 68 83 54 87 53 73 41 73 38 88Z"/><path fill="white" d="M43 45L54 17 75 17 81 30 68 44 49 55Z"/><path fill="#f5a736" d="M72 28L96 34 74 40Z"/>',
  '<path d="M9 74Q20 48 32 70Q84 93 46 56Q23 37 59 14L86 20 92 35 60 39Q99 89 53 92Z"/><path fill="#4e3782" d="M43 49L17 18 51 27M63 16L75 3 77 21Z"/>',
  '<path fill="#875332" d="M33 66L5 39 13 27 36 44 31 18 63 21 91 8 76 45 90 68 71 74 62 58 71 91 51 87 46 70 39 89 19 92Z"/><path d="M5 32Q4 8 28 14Q48-7 64 13Q90 2 90 32L65 41 35 36Z"/>',
  '<path fill="#894835" d="M20 46L42 22 74 33 72 76 80 90 52 90 46 73 33 90 9 90 20 68Z"/><path d="M4 37L27 25 36 60 9 72ZM68 33L93 38 97 72 74 68ZM33 35L35 10 68 9 73 35Z"/><circle cx="51" cy="53" r="11" fill="#ffda54"/>',
  wings+'<path fill="#bd3e24" d="M5 90L31 63 54 43 49 10 68 21 78 7 80 25 96 42 68 41 74 80 56 92 48 72Z"/><path fill="#ffc654" d="M32 56L21 10 48 43 61 59Z"/>',
  '<path d="M4 38L28 60Q33 5 68 13L91 31 96 50 76 60Q63 91 27 83L8 93 16 70Z"/><path fill="#256578" d="M23 52L17 18 61 13 46 43ZM60 56L35 73 60 79 75 57Z"/><path fill="#ffefbc" d="M78 45L92 42 79 59Z"/>'
 ];
 if(tier===2)return '<svg class="person" viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="91" rx="42" ry="6" fill="#0005"/><g stroke="#272431" stroke-width="3" fill="'+p.color+'">'+elites[race]+'<circle cx="'+[67,71,55,56,72,72][race]+'" cy="'+[26,26,46,23,30,33][race]+'" r="4" fill="#fff791"/></g></svg>';
 const crowns=[
  'M24 22L32 5 50 13 69 5 75 22 50 17Z','M25 24L14 3 43 14 54 3 75 24 51 18Z',
  'M26 22L9 6 37 16 59 2 48 17 83 8 70 25Z','M21 25L22 9 31 20 36 5 63 5 70 19 78 7 78 26Z',
  'M19 25L32 6 41 18 53 1 59 18 69 6 76 24Z','M25 25L7 11 28 14 45 4 67 10 84 5 72 22Z'
 ];
 const base=figure(tier?'ranger':'soldier').replaceAll(tier?'#318454':'#245ea2',p.roof).replaceAll('#e9b480',['#dfa677','#9983bd','#fec389','#dc996c','#eb7044','#7bd5cf'][race]);
 const weapon=tier?['M70 50H96','M88 18l9 10-9 10-9-10Z','M89 14Q66 8 83 29Z','M67 44H98V54H67Z','M91 7L99 27 83 31Z','M89 12v22m-7-18 7 14 7-14'][race]:['M86 18L93 0 98 18Z','M75 31L71 5Q86 26 96 16Z','M83 27Q69 15 95 3L97 19Z','M67 12H97V29H67Z','M84 28L70 2 99 25Z','M76 9L84 25 96 10 93 33Z'][race];
 return base.replace('</svg>','<g stroke="#302435" stroke-width="2" fill="'+p.color+'"><path d="'+crowns[race]+'"/><path d="'+weapon+'"/></g></svg>');
}
function citySilhouette(race){
 const p=PEOPLES[race],fill=p.roof;
 const towers=[
  'M-87 0V-83H-65V-116H-24V-162H24V-116H65V-83H87V0Z',
  'M-94 0L-77-171 -49-89 -35-149 -13-94 0-191 28-89 52-163 57-61 89-135 95 0Z',
  'M-85 0Q-33-57-78-116L-31-96 -10-171 15-104 92-160Q38-82 96 0Z',
  'M-107 0V-79H-83V-117H-53V-141H53V-117H83V-79H107V0Z',
  'M-99 0L-105-133 -59-61 -34-168 6-131 43-185 69-89 101-115 84 0Z',
  'M-100 0Q-122-107-61-86Q-94-142 0-180Q95-140 61-84Q120-111 100 0Z'
 ];
 return '<path d="'+towers[race]+'" fill="'+fill+'" stroke="'+p.color+'" stroke-width="4"/>';
}
function roofStyle(race){
 return ['M-27 0L0-57 27 0Z','M-27 0Q-5-9 0-77Q6-12 27 0Z','M-33 0Q-8-4 9-51Q33-18 21 0Z','M-29 0V-24H-18V-14H-7V-24H7V-14H18V-24H29V0Z','M-25 0L-30-45 -12-28 0-64 15-26 22-42 26 0Z','M-25 0Q-41-25 0-54Q41-24 25 0Z'][race];
}
function backdrop(race){
 const motifs=['','<circle cx="699" cy="83" r="38" fill="#403360"/><path d="M0 170L70 47 76 139 109 95 157 205ZM857 201L900 59 913 140 958 88 1000 165V225Z" fill="#33274a"/>',
 '<path fill="#204738" d="M0 0H1000V64Q909 102 877 43Q711 96 646 30Q562 85 438 32Q299 80 172 42Q51 119 0 88Z"/><path stroke="#473b26" stroke-width="32" fill="none" d="M26 254Q112 60 42 0M992 280Q871 159 938 0"/>',
 '<path fill="#474457" stroke="#f4b877" stroke-width="4" d="M0 207V33L90 102 174 18 345 186 207 111 120 192ZM680 209L812 20 875 145 961 30 1000 60V214Z"/>',
 '<path fill="#502633" d="M0 220L194 33H256L412 208Z"/><path stroke="#ff9333" stroke-width="10" fill="none" d="M103 126L207 37 244 38 293 105 270 100 341 191"/>',
 '<path fill="#396f88" d="M0 141Q430 104 1000 141V225H0Z"/><path fill="#fff3ca" d="M116 170L155 113V170ZM161 119L191 166H161ZM724 178L749 125V178Z"/>'];
 return motifs[race];
}

// assets/progress.js
// Hero progression: stable talent IDs preserve existing saves.
const relics=[
 ['Знамя караула','Рука','power',2,'Караул'],
 ['Плащ заставы','Плечи','ward',6,'Караул'],
 ['Сапоги дозора','Ноги','stride',2,'Караул'],
 ['Венец рассвета','Голова','magic',6,'Рассвет'],
 ['Посох зари','Рука','magic',8,'Рассвет'],
 ['Мантия солнца','Плечи','ward',8,'Рассвет'],
 ['Кольцо каменной воли','Кольцо','power',2,''],
 ['Печать следопыта','Кольцо','power',1,''],
 ['Осколок короны','Голова','power',3,'']
];
// [name, stat, bonus/rank, prerequisite ID, required rank, max rank, hero ID, min level]
const traits=[
 ['Тактика','power',2,null,0,3],['Стойкость','ward',6,null,0,3],['Чародейство','magic',5,null,0,3],['Поход','stride',1,null,0,3],
 ['Военное дело','power',4,0,2,1],['Стальная воля','ward',10,1,2,1],['Рунопись','magic',10,2,2,1],['Лёгкий шаг','stride',2,3,2,1],
 ['Управление','income',15,null,0,3],['Разведка','sight',1,null,0,3],
 ['Полководец','power',6,4,1,1,null,5],['Несокрушимый строй','ward',14,5,1,1,null,5],['Источник маны','mana',15,6,1,1,null,5],['Дальний марш','stride',3,7,1,1,null,5],
 ['Казначей','income',30,8,2,1],['Хранитель державы','income',50,14,1,1,null,5],['Знаток троп','sight',2,9,2,1],['Глаз сокола','sight',2,16,1,1,null,5],
 ['Тени подземелий','sight',2,null,0,1,'shoroh'],['Невидимый маршрут','stride',3,18,1,1,'shoroh',3],
 ['Живое дыхание','regen',4,null,0,1,'eivel'],['Щит древней рощи','ward',12,20,1,1,'eivel',3],
 ['Королевский сбор','income',25,null,0,1,'adelin'],['Клятва короны','power',5,22,1,1,'adelin',3],
 ['Сбор трофеев','spoils',40,null,0,1,'morveina'],['Прах и пламя','magic',12,24,1,1,'morveina',3],
 ['Рунная сталь','ward',9,null,0,1,'torvald'],['Молот Солнца','power',5,26,1,1,'torvald',3],
 ['Стальной порядок','power',3,null,0,1,'raimund'],['Клятва рубежа','ward',12,28,1,1,'raimund',3],
 ['Лесные знаки','sight',2,null,0,1,'thael'],['Путь сквозь чащу','stride',3,30,1,1,'thael',3],
 ['Чертежи крепостей','ward',8,null,0,1,'brunna'],['Кузнечная гильдия','income',40,32,1,1,'brunna',3],
 ['Клинок жара','power',3,null,0,1,'saira'],['Сердце вулкана','magic',12,34,1,1,'saira',3],
 ['Пепельные знаки','magic',7,null,0,1,'varrak'],['Вечный уголь','regen',6,36,1,1,'varrak',3],
 ['Чуткость к ветру','stride',2,null,0,1,'nereia'],['Звёздный курс','sight',3,38,1,1,'nereia',3],
 ['Стенка прилива','ward',9,null,0,1,'maren'],['Благословение воды','regen',6,40,1,1,'maren',3]
];
const talentBranches=[
 {name:'Война',desc:'Командование отрядами',ids:[0,4,10]},
 {name:'Защита',desc:'Защита до 60%',ids:[1,5,11]},
 {name:'Магия',desc:'Сила заклинаний и запас маны',ids:[2,6,12]},
 {name:'Логистика',desc:'Дальние переходы',ids:[3,7,13]},
 {name:'Управление',desc:'Лучший управляющий даёт доход',ids:[8,14,15]},
 {name:'Разведка',desc:'Раскрытие тумана войны',ids:[9,16,17]}
];
const heroClass={
 shoroh:{name:'Следопыт',desc:'Разведчик дальних земель и тайных дорог.',ids:[18,19]},
 eivel:{name:'Хранительница',desc:'Поддержка войск и восстановление магии.',ids:[20,21]},
 adelin:{name:'Властительница',desc:'Развитие экономики и командование армией.',ids:[22,23]},
 morveina:{name:'Ведьма сумерек',desc:'Трофеи с побеждённых стражей и разрушительная магия.',ids:[24,25]},
 torvald:{name:'Рунный кузнец',desc:'Крепкая оборона и мощные удары.',ids:[26,27]},
 raimund:{name:'Маршал',desc:'Защищал западные врата в годы междоусобиц. Ведёт войска в решающие атаки.',ids:[28,29]},
 thael:{name:'Лесной дозорный',desc:'Составляет карты древних чащ и открывает безопасные маршруты.',ids:[30,31]},
 brunna:{name:'Инженер',desc:'Восстанавливает укрепления кланов и налаживает работу мастерских.',ids:[32,33]},
 saira:{name:'Огненный маршал',desc:'Завоевала уважение огненных кланов в сражениях за Алую гору.',ids:[34,35]},
 varrak:{name:'Пепельный маг',desc:'Изучает рунные печати в жерлах потухших вулканов.',ids:[36,37]},
 nereia:{name:'Навигатор',desc:'Провела флот через штормовое море; ищет новые торговые пути.',ids:[38,39]},
 maren:{name:'Страж прилива',desc:'Защищает серебряные острова и восстанавливает силы союзников.',ids:[40,41]}
};
const heroHeritage=[
 ['Торговые гильдии','income',10],['Лунная кровь','mana',5],['Зрение леса','sight',1],
 ['Каменная выучка','ward',4],['Пламя крови','magic',3],['Попутный ветер','stride',1]
];
const bonusLabel={power:'к силе армии',ward:'п.п. защиты',magic:'к силе заклинаний',stride:'очк. движения в следующий день',income:'золота в день',sight:'кл. радиуса разведки',mana:'к запасу маны',regen:'маны при смене дня',spoils:'золота за первую победу над стражей объекта'};
const xpGoal=l=>100+50*(l-1);
function adventurer(r=state.roster[state.activeIndex]){
 if(!r.progress){
  const p=r.progress={level:1,xp:0,points:0,skills:[],bag:[],gear:{}};
  for(const item of r.artifacts||[]){
   const id=relics.findIndex(x=>x[0]===item.name);
   if(id>=0){p.bag.push(id);p.gear[relics[id][1]]=id}
  }
 }
 const p=r.progress;
 if(!Number.isInteger(r.originRace))r.originRace=homeRace();
 p.skills??=[];p.bag??=[];p.gear??={};p.level??=1;p.xp??=0;p.points??=0;
 if(p.talentVersion!==2){p.points++;p.talentVersion=2;}
 p.schools??={};
 return p;
}
function modifiers(r){
 const p=adventurer(r),a={power:p.level-1,ward:0,magic:0,stride:0,income:0,sight:0,mana:0,regen:0,spoils:0};
 const heritage=heroHeritage[r.originRace];if(heritage)a[heritage[1]]+=heritage[2];
 for(const [i,rank] of p.skills.entries()){
  const t=traits[i];if(rank&&t&&(!t[6]||t[6]===r.id))a[t[1]]+=t[2]*Math.min(rank,t[5]);
 }
 const sets={};
 for(const code of Object.values(p.gear)){
  if(!relics[code]||!p.bag.includes(code))continue;
  const [,,stat,bonus,set]=relics[code];a[stat]+=bonus;if(set)sets[set]=(sets[set]||0)+1;
 }
 if(sets['Караул']===3)a.power+=5;
 if(sets['Рассвет']===3)a.magic+=14;
 a.ward=Math.min(60,a.ward);a.sight=Math.min(10,a.sight);a.sets=sets;return a;
}
function realmTalentIncome(k){
 if(!k||k.ai||!state)return 0;
 const roster=state.seats?state.seats.find(s=>s.playerKingdomId===k.id)?.roster:k.id===state.playerKingdomId?state.roster:null;
 return Math.max(0,...(roster||[]).map(r=>{if(!Number.isInteger(r.originRace))r.originRace=nation(getNode(k.capitalId));return modifiers(r).income})); // best steward; no stacking
}
function gainXP(amount){
 const p=adventurer();p.xp+=amount;
 log('Получено опыта · +'+amount);
 while(p.xp>=xpGoal(p.level)){
  p.xp-=xpGoal(p.level);p.level++;p.points++;
  log(heroById(state.hero).name+' · уровень '+p.level+'. Доступно очко навыков.');
 }
}
function findRelic(){
 const p=adventurer(),id=relics.findIndex((x,i)=>!p.bag.includes(i));
 if(id<0){state.gold+=70;log('Все реликвии собраны. Получено 70 золота.');return '70 золота'}
 p.bag.push(id);const [name,slot]=relics[id];p.gear[slot]??=id;
 log('Найден предмет «'+name+'».');return name;
}
function skillAllowed(i,p,r=state.roster[state.activeIndex]){
 const t=traits[i];if(!t)return false;
 const [,,,parent,required,max,hero,minLevel]=t;
 return (!hero||hero===r.id)&&p.level>=(minLevel||1)&&(p.skills[i]||0)<max&&(parent==null||(p.skills[parent]||0)>=required);
}
function profileEditable(){return !!state&&!battle&&!marching&&!editorMode&&!state.won&&!state.lost&&(!online||!networkBusy&&state.seat===online.seat)}
function progressChanged(){
 render();drawProfile();
 if(storyActive())storyCheckpoint();
}
function learn(i){
 const p=adventurer();
 if(!profileEditable()||p.points<=0||!skillAllowed(i,p))return false;
 p.points--;p.skills[i]=(p.skills[i]||0)+1;
 log('Изучен талант «'+traits[i][0]+'».');progressChanged();return true;
}
function spellMasteryAllowed(kind,r=state.roster[state.activeIndex]){
 const p=adventurer(r);
 return ['Огонь','Вода','Земля','Воздух'].includes(kind)&&!!p.skills[2]&&(!p.masterSchool||p.masterSchool===kind)&&(p.schools[kind]||0)<3;
}
function learnSchool(kind){
 const r=state.roster[state.activeIndex],p=adventurer(r);
 if(!profileEditable()||!p.points||!spellMasteryAllowed(kind,r))return false;
 p.points--;p.masterSchool=kind;p.schools[kind]=(p.schools[kind]||0)+1;
 log('Мастерство школы «'+kind+'» · '+p.schools[kind]+'/3');progressChanged();return true;
}
function profileSummary(){
 const p=adventurer();
 $('profileOpen').textContent='Герой · Ур. '+p.level+(p.points?'  ✦ '+p.points+' очк.':'  ·  '+p.xp+' / '+xpGoal(p.level)+' опыта');
 $('profileOpen').classList.toggle('primary',p.points>0);
}
let profileTab='talents';
function selectProfileTab(tab){
 profileTab=tab;
 for(const [key,id] of [['talents','profileTalents'],['gear','profileGear'],['magic','profileMagic']]){
  $(id).hidden=key!==tab;$('tab'+key[0].toUpperCase()+key.slice(1)).setAttribute('aria-pressed',String(key===tab));
 }
}
function talentCard(i,r,p){
 const [name,key,amt,parent,required,max,,minLevel]=traits[i],rank=p.skills[i]||0;
 const box=document.createElement('div');box.className='talent-node'+(rank?' invested':'')+(!skillAllowed(i,p,r)&&rank<max?' locked':'');
 const title=document.createElement('strong');title.textContent=name;box.append(title);
 const detail=document.createElement('small');detail.textContent='+'+amt+' '+bonusLabel[key]+' за ранг';box.append(detail);
 const ranks=document.createElement('div');ranks.className='talent-ranks';
 for(let j=0;j<max;j++){const mark=document.createElement('span');mark.className=j<rank?'filled':'';ranks.append(mark)}box.append(ranks);
 const note=document.createElement('small');note.className='talent-requirement';
 const blocks=[];
 if(parent!=null&&(p.skills[parent]||0)<required)blocks.push(traits[parent][0]+' '+required+' ур.');
 if(p.level<(minLevel||1))blocks.push('Герой '+minLevel+' ур.');
 note.textContent=rank>=max?'Изучено':blocks.length?'Нужно: '+blocks.join(' · '):'Ранг '+rank+'/'+max;box.append(note);
 const button=townButton(box,rank>=max?'Освоено':'Изучить · 1 очко',()=>learn(i),!profileEditable()||!p.points||!skillAllowed(i,p,r),!rank&&skillAllowed(i,p,r)&&p.points>0);
 button.setAttribute('aria-label',name+' · '+button.textContent);
 return box;
}
function drawProfile(){
 const r=state.roster[state.activeIndex],p=adventurer(r),a=modifiers(r),hero=heroById(r.id),cls=heroClass[r.id];
 $('profileTitle').textContent=hero.name+' · Уровень '+p.level;
 $('profileFace').innerHTML=figure(r.id)+'<img alt="" class="hero-portrait-image" src="'+heroPortrait(r.id)+'">';
 $('profileClass').textContent=cls.name+' · '+hero.skill;
 const heritage=heroHeritage[r.originRace];$('profileHeritage').textContent=heritage?PEOPLES[r.originRace].name+' · '+heritage[0]+': +'+heritage[2]+' '+bonusLabel[heritage[1]]:'';
 $('profileXP').textContent='Опыт '+p.xp+' / '+xpGoal(p.level)+' · Очки навыков: '+p.points;
 $('xpMeter').max=xpGoal(p.level);$('xpMeter').value=p.xp;
 $('bonuses').replaceChildren();
 for(const [label,value] of [['Сила армии','+'+a.power],['Защита',a.ward+'%'],['Магия','+'+a.magic],['Ход за день',daily(r.id)],['Разведка',8+a.sight+' кл.'],['Мана',mana(r)+'/'+maxMana(r)],['Доход','+'+a.income],['Трофеи','+'+a.spoils]]){
  const box=document.createElement('div'),b=document.createElement('strong'),small=document.createElement('small');b.textContent=value;small.textContent=label;box.append(b);box.append(small);$('bonuses').append(box);
 }
 $('heroSpecialty').replaceChildren();
 const specialTitle=document.createElement('h3');specialTitle.textContent=cls.name;const desc=document.createElement('p');desc.textContent=cls.desc;
 $('heroSpecialty').append(specialTitle);$('heroSpecialty').append(desc);
 const unique=document.createElement('div');unique.className='specialty-nodes';for(const id of cls.ids)unique.append(talentCard(id,r,p));$('heroSpecialty').append(unique);
 const skills=$('skillGrid');skills.replaceChildren();
 for(const branch of talentBranches){
  const section=document.createElement('section'),title=document.createElement('h4'),sub=document.createElement('small');
  title.textContent=branch.name;sub.textContent=branch.desc;section.append(title);section.append(sub);
  for(const id of branch.ids)section.append(talentCard(id,r,p));skills.append(section);
 }
 const inv=$('inventory');inv.replaceChildren();$('gearSlots').replaceChildren();
 for(const slot of ['Голова','Плечи','Рука','Кольцо','Ноги']){
  const box=document.createElement('div'),title=document.createElement('small'),name=document.createElement('strong');title.textContent=slot;name.textContent=relics[p.gear[slot]]?.[0]||'Пусто';box.append(title);box.append(name);$('gearSlots').append(box);
 }
 if(!p.bag.length)inv.textContent='Пока пусто. Ищи сундуки, алтари и охраняемые руины.';
 for(const id of p.bag){
  if(!relics[id])continue;
  const [name,slot,key,amt,set]=relics[id],on=p.gear[slot]===id,row=document.createElement('div'),desc=document.createElement('span');
  desc.textContent=name+' · '+slot+' · +'+amt+' '+bonusLabel[key]+(set?' · '+set:'');row.append(desc);
  townButton(row,on?'Снять':'Надеть',()=>{
   if(!profileEditable())return;
   if(on)delete p.gear[slot];else p.gear[slot]=id;progressChanged();
  },!profileEditable(),on);inv.append(row);
 }
 $('setBonus').textContent='Караул '+(a.sets['Караул']||0)+'/3 · +5 силы за комплект. Рассвет '+(a.sets['Рассвет']||0)+'/3 · +14 к магии.';
 const schoolGrid=$('schoolGrid');schoolGrid.replaceChildren();
 const descriptions={'Огонь':'Дополнительный урон огнём.','Вода':'Дополнительное лечение.','Земля':'Сильнее гранитный щит и ядовитые шипы.','Воздух':'Сильнее шквал и благословение атаки.'};
 for(const kind of Object.keys(descriptions)){
  const box=document.createElement('section'),title=document.createElement('h4'),detail=document.createElement('p'),rank=p.schools[kind]||0;
  title.textContent=kind+' · '+rank+'/3';detail.textContent=descriptions[kind]+' За ранг: −1 маны; '+(kind==='Земля'?'+4 урона шипами и +7,5 п.п. защиты щита.':kind==='Воздух'?'+4 урона шквалом и +10 п.п. атаки от благословения.':'+4 к эффекту заклинания.');box.append(title);box.append(detail);
  const note=document.createElement('small');note.textContent=!p.skills[2]?'Нужен талант «Чародейство»':p.masterSchool&&p.masterSchool!==kind?'Выбрана школа '+p.masterSchool:rank===3?'Мастерство достигнуто':'Можно выбрать специализацию';box.append(note);
  townButton(box,rank?'Усилить · 1 очко':'Выбрать · 1 очко',()=>learnSchool(kind),!profileEditable()||!p.points||!spellMasteryAllowed(kind,r));schoolGrid.append(box);
 }
 $('schoolStatus').textContent=p.masterSchool?'Твоя школа: '+p.masterSchool:'Можно выбрать одну школу после первого ранга «Чародейства».';
 selectProfileTab(profileTab);
}
$('profileOpen').onclick=()=>{profileTab='talents';drawProfile();$('profile').showModal()};
$('profileClose').onclick=()=>$('profile').close();
$('tabTalents').onclick=()=>selectProfileTab('talents');$('tabGear').onclick=()=>selectProfileTab('gear');$('tabMagic').onclick=()=>selectProfileTab('magic');


window.georgrandLoadedParts.push(4);
// GG_MODULE_END
