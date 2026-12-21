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

// assets/army.js
// Legacy slots 0–17 keep their meaning. 18–41 extend each culture. 42–83 are veterans.
const extraUnits=[
 ['Паладины','Сокольники','Монахи','Небесные львы'],
 ['Призраки','Вороны ночи','Пожиратели снов','Звёздные личи'],
 ['Лесные коты','Белые совы','Терновники','Драконы рощи'],
 ['Молотобойцы','Горные грифы','Алхимики','Титаны недр'],
 ['Берсерки','Огнептицы','Пепельные осы','Владыки лавы'],
 ['Скаты','Крылатки','Медузы','Кракены']
];
function species(code){
 const basic=code%42,veteran=code>=42,legacy=basic<18;
 const race=legacy?Math.floor(basic/3):Math.floor((basic-18)/4);
 const tier=legacy?[1,2,7][basic%3]:3+(basic-18)%4;
 const p=PEOPLES[race],index=basic%3;
 const name=legacy?p.names[index]:extraUnits[race][tier-3];
 return {name:(veteran?'★ ':'')+name,race,tier,veteran,ranged:tier===2||tier===5,
 power:(legacy?p.power[index]:.96+.104*tier+race*.019)*(veteran?1.24:1),
 armor:(legacy?p.armor[index]:5+tier+race)+(veteran?6:0),
 fee:legacy?p.fee[index]:tier*15+race,ability:['','Щит','Стрельба','Регенерация','Полёт','Яд','Натиск','Ярость'][tier]};
}
function enlistCode(race,tier){return tier===7?race*3+2:tier<=2?race*3+tier-1:18+race*4+tier-3}
// Each culture has seven original illustrated sprites in a 4×2 texture atlas.
const creatureAtlases=['humans','noctari','elves','dwarves','ignars','marids'];
// Preload through an HTML Image: SVG load events are not reliable in every browser.
if(typeof document!=='undefined'&&typeof Image!=='undefined'){
 const artCache=new Map(),registered=new WeakSet();
 function watchArt(node){
  if(registered.has(node))return;
  registered.add(node);
  const url=node.getAttribute('href');
  if(!url)return;
  if(!artCache.has(url)){
   artCache.set(url,new Promise(resolve=>{
    const img=new Image();
    img.onload=()=>resolve(true);
    img.onerror=()=>resolve(false);
    img.src=url;
   }));
  }
  artCache.get(url).then(ok=>{
   if(ok&&node.isConnected)node.closest('.unit-sprite')?.classList.add('unit-ready');
  });
 }
 function scanArt(root){
  if(root.nodeType!==1)return;
  if(root.matches('image.unit-art'))watchArt(root);
  root.querySelectorAll('image.unit-art').forEach(watchArt);
 }
 new MutationObserver(records=>{
  for(const record of records)for(const node of record.addedNodes)scanArt(node);
 }).observe(document.documentElement,{childList:true,subtree:true});
 scanArt(document.documentElement);
 document.addEventListener('error',event=>{
  const target=event.target;
  if(target?.classList?.contains('unit-art'))target.closest('.unit-sprite')?.classList.remove('unit-ready');
 },true);
}
const pendingCreaturePacks=new Set();
function requestCreaturePack(name){
 if(window.georgrandLite||pendingCreaturePacks.has(name)||!document.head?.appendChild)return;
 pendingCreaturePacks.add(name);
 const script=document.createElement('script');script.async=true;script.src='assets/illustrations-'+name+'.js?v=3.5';
 document.head.appendChild(script);
}
function creature(code){
 const s=species(code),slot=s.tier-1,col=slot%4,row=Math.floor(slot/4);
 const cls='person unit-sprite'+(s.veteran?' veteran':'')+(s.tier===4?' winged':'')+(s.tier===7?' elite-unit':'');
 const insignia=s.veteran?'<g class="veteran-insignia" stroke-linejoin="round"><path d="M75 5L88 8 96 5 94 18 86 23 77 18Z" fill="#222b32" stroke="#f6ce77" stroke-width="1.5"/><path d="M79 12L86 8 93 12M79 17L86 13 93 17" fill="none" stroke="#fce2a4" stroke-width="2"/></g>':'';
 const name=creatureAtlases[s.race],embedded=globalThis.GEORGRAND_ART?.[name]?.[slot];if(!embedded&&typeof document!=='undefined')requestCreaturePack(name);
 const fallback=basicFigure(s.race*3+([1,3,6].includes(s.tier)?0:s.ranged?1:2)).replace('class="person"','class="unit-fallback" width="100" height="100"');
 // Single, self-contained sprite eliminates a separate image request and SVG viewport clipping.
 // If an illustration script was unavailable, use the public atlas and the same vector fallback.
 const art=window.georgrandLite?'':embedded?'<image href="'+embedded+'" x="0" y="0" width="100" height="100" class="unit-art" preserveAspectRatio="xMidYMid meet"/>':
  '<svg x="0" y="0" width="100" height="100" viewBox="'+(col*256)+' '+(row*256)+' 256 256" overflow="hidden"><image href="assets/units-'+name+'.webp?v=3.5" width="1024" height="512" class="unit-art"/></svg>';
 return '<svg class="'+cls+'" viewBox="0 0 100 100" aria-hidden="true" focusable="false">'+
 '<ellipse class="unit-shadow" cx="50" cy="93" rx="33" ry="5.3" fill="#081914" opacity=".55"/>'+
 (s.veteran?'<ellipse cx="50" cy="93" rx="36" ry="6.8" fill="none" stroke="#f1cc6b" opacity=".85" stroke-width="1.7"/>':'')+
 '<g class="unit-pose">'+fallback+art+'</g>'+insignia+'</svg>';
}
function illustratedGuard(kind){
 // Neutral defenders get their own visual identity while preserving combat stats.
 return creature(kind==='hunter'?1:enlistCode(3,3));
}
function drawBestiary(){
 const race=Number($('bestiaryRace').value)||0,vet=$('bestiaryVeteran').checked,box=$('bestiaryGrid');
 box.replaceChildren();$('bestiaryTheme').textContent=PEOPLES[race].theme;
 for(let tier=1;tier<=7;tier++){
  const code=enlistCode(race,tier)+(vet?42:0),s=species(code),card=document.createElement('article');
  card.className='beast-card';card.style.setProperty('--race-accent',PEOPLES[race].color);
  card.innerHTML='<div class="beast-art">'+creature(code)+'</div><div class="beast-copy"><small>Уровень '+tier+'</small><h3>'+s.name+'</h3><span>'+s.ability+' · '+(s.ranged?'Стрелок':'Ближний бой')+'</span><div class="beast-stats"><span>Урон ×'+s.power.toFixed(2)+'</span><span>Броня '+s.armor+'%</span></div></div>';
  box.append(card);
 }
}
function openBestiary(){
 const select=$('bestiaryRace');if(!select.options.length)PEOPLES.forEach((p,i)=>{const o=document.createElement('option');o.value=i;o.textContent=p.name;select.append(o)});
 select.value=String(state?homeRace():racePick());drawBestiary();$('bestiaryDialog').showModal();
}
$('bestiaryStart').onclick=openBestiary;$('bestiaryArmy').onclick=openBestiary;
$('bestiaryRace').onchange=drawBestiary;$('bestiaryVeteran').onchange=drawBestiary;
$('bestiaryClose').onclick=()=>$('bestiaryDialog').close();
function formations(r){
 const all=groups(r),out=[];
 for(const g of all){
  const n=Math.min(g.size-1,r.split?.[g.code]||0);
  out.push({...g,size:g.size-n});
  if(n)out.push({...g,size:n});
 }
 const order=r.order||[];
 return out.sort((a,b)=>(order.includes(a.code)?order.indexOf(a.code):99)-(order.includes(b.code)?order.indexOf(b.code):99));
}
function armyPanel(){
 const r=state.roster[state.activeIndex],list=$('formations');list.replaceChildren();
 const a=formations(r);
 $('unitCount').textContent='В бой выходят первые семь отрядов. Остальные ждут в резерве. Удача даёт двойной удар, высокий дух усиливает атаку.';
 for(const g of groups(r)){
  const s=species(g.code),row=document.createElement('div');
  row.innerHTML='<span class="unitIcon">'+creature(g.code)+'</span><span>'+g.name+' ×'+g.size+' · Ур. '+s.tier+' · '+s.ability+'<br>Урон ×'+s.power.toFixed(2)+' · броня '+s.armor+'% · '+(a.findIndex(x=>x.code===g.code)<7?'В строю':'Резерв')+'</span>';
  const split=r.split?.[g.code]&&g.size>1;
  townButton(row,split?'Объединить':'Разделить',()=>{r.split??={};r.split[g.code]=split?0:Math.floor(g.size/2);armyPanel()},g.size<2);
  townButton(row,'В начало',()=>{r.order=[g.code,...(r.order||[]).filter(x=>x!==g.code)];armyPanel()});
  list.append(row);
 }
 $('armyDialog').showModal();
}
function musterPanel(){
 const n=managedTown();if(!n)return;
 const c=townData(n),r=state.roster[state.activeIndex],present=heroInTown(n),roster=present?maintainRanks(r):state.nodes[n.id].reserve,box=$('musterList');
 box.replaceChildren();
 const keys=['barracks','archery','market','wall','guild','forge','elite'];
 for(let tier=1;tier<=7;tier++){
  const id=keys[tier-1],code=enlistCode(c.race,tier),s=species(code),site=cultureSites(c.race)[id];
  const row=document.createElement('div'),ready=c.level[id],qty=c.stock[id]||0;
  const count=roster.filter(k=>k===code).length;
  row.innerHTML='<span class="unitIcon">'+creature(code)+'</span><span>'+tier+' · '+s.name+' · '+s.ability+'<br>'+site.name+' · '+(ready?'доступно '+qty+' (+'+growth(c,id)+' в неделю)':'не построено')+'</span>';
  if(!ready)townButton(row,'К зданию',()=>{$('muster').close();chooseSite(id)});
  else{
   townButton(row,'Нанять · '+s.fee,()=>{townTransaction([s.fee],()=>{c.stock[id]--;townRecruits(n,code,1)},s.name+' · +1');musterPanel()},qty<1||state.gold<s.fee);
   const fee=Math.ceil(s.fee*.6);
   townButton(row,'★ Улучшить · '+fee,()=>{townTransaction([fee],()=>{roster[roster.indexOf(code)]=code+42},'Улучшен боец · '+s.name);musterPanel()},!count||!c.level.forge||state.gold<fee);
  }
  box.append(row);
 }
 $('musterFunds').textContent='Золото · '+state.gold+'. '+(present?'Наём в отряд героя.':'Наём в гарнизон города.')+' Для улучшения нужен обычный боец и кузница. Ветеран получает +24% урона и 6% брони.';
 $('muster').showModal();
}
$('armyOpen').onclick=armyPanel;$('armyClose').onclick=()=>$('armyDialog').close();
$('musterOpen').onclick=musterPanel;$('musterClose').onclick=()=>$('muster').close();



window.georgrandLoadedParts.push(4);
// GG_MODULE_END
