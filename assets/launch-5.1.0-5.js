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
 const name=creatureAtlases[s.race],embedded=!window.georgrandLite&&globalThis.GEORGRAND_ART?.[name]?.[slot];if(!embedded&&typeof document!=='undefined')requestCreaturePack(name);
 const fallback=basicFigure(s.race*3+([1,3,6].includes(s.tier)?0:s.ranged?1:2)).replace('class="person"','class="unit-fallback" width="100" height="100"');
 // Single, self-contained sprite eliminates a separate image request and SVG viewport clipping.
 // If an illustration script was unavailable, use the public atlas and the same vector fallback.
 const art=embedded?'<image href="'+embedded+'" x="0" y="0" width="100" height="100" class="unit-art" preserveAspectRatio="xMidYMid meet"/>':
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


// assets/peoples.js
// Town culture is a property of the site, independent of its current owner.
const PEOPLES=[
 {name:'Люди',theme:'Крепости золотой долины',color:'#e0b65d',sky:'#497da2',land:'#55834b',roof:'#25628b',stone:'#eec78a',
 sites:['Двор короны','Караульный двор','Стрелковая школа','Орлиная скала'],needs:['barracks','barracks','market','hall','wall archery'],
 names:['Копейщики','Арбалетчики','Грифоны'],power:[1,1.1,1.55],armor:[12,0,12],fee:[20,38,105],growth:[7,4,2]},
 {name:'Ноктари',theme:'Шпили вечных сумерек',color:'#cfa9f8',sky:'#241e58',land:'#353358',roof:'#634884',stone:'#a79aba',
 sites:['Лунный чертог','Склеп клятв','Зал эха','Разлом ночи'],needs:['guild','barracks','archery','market','guild archery'],
 names:['Теневые рыцари','Заклинатели','Лунные змеи'],power:[1.15,1.23,1.85],armor:[0,0,0],fee:[22,42,115],growth:[6,4,2]},
 {name:'Эльфы',theme:'Живые кроны леса',color:'#9fe58e',sky:'#287869',land:'#2b693f',roof:'#488349',stone:'#e6c182',
 sites:['Сердце рощи','Дубовый круг','Дозор крон','Чаща снов'],needs:['hall','archery','market','archery','guild wall'],
 names:['Дриады','Листострелы','Древни'],power:[.92,1.35,1.32],armor:[5,0,34],fee:[16,36,100],growth:[9,5,2]},
 {name:'Гномы',theme:'Цитадели под хребтом',color:'#efad73',sky:'#536273',land:'#655047',roof:'#943e27',stone:'#b0a394',
 sites:['Горный трон','Каменный зал','Цех грома','Сердце горы'],needs:['forge','forge','barracks','wall','forge wall'],
 names:['Щитоносцы','Громобои','Медные големы'],power:[.95,1.12,1.43],armor:[25,12,38],fee:[25,43,130],growth:[6,3,2]},
 {name:'Игнары',theme:'Крепости вулканов',color:'#ff9270',sky:'#52273c',land:'#59312c',roof:'#b33f21',stone:'#a75a42',
 sites:['Алый дворец','Круг пепла','Жаровни','Гнездо жара'],needs:['market','guild','archery','barracks','forge guild'],
 names:['Саламандры','Огнемёты','Огненные виверны'],power:[1.25,1.3,2],armor:[0,0,0],fee:[24,45,145],growth:[6,4,1]},
 {name:'Мариды',theme:'Порт на серебряных волнах',color:'#8be2ed',sky:'#308aa4',land:'#45949b',roof:'#207496',stone:'#f2e4c0',
 sites:['Жемчужный двор','Портовая стража','Маяк прилива','Храм глубин'],needs:['market','archery','wall','market','guild forge'],
 names:['Тритоны','Сирены','Левиафаны'],power:[1.04,1.15,1.74],armor:[8,8,20],fee:[18,39,130],growth:[8,4,2]}
];
const dwellings=['barracks','archery','elite'];
const nation=n=>Number.isInteger(n?.people)&&PEOPLES[n.people]?n.people:0;
const homeRace=()=>nation(getNode(state.playerCapitalId||'town'));
let chosenPeople=0;
const racePick=()=>chosenPeople;
function choosePeople(i){chosenPeople=PEOPLES[Number(i)]?Number(i):0;$('peopleChoice').value=String(chosenPeople);previewPeople();}
function assignPeoples(){
 const towns=NODES.filter(n=>n.type==='town');
 const pick=racePick();
 towns.forEach((n,i)=>{
  const people=n.standard||i===0||!PEOPLES[n.people]?(pick+i)%6:n.people,template=KINGDOM_TEMPLATES[people];
  n.people=people;n.kingdomName=template.name;n.kingdomColor=PEOPLES[people].color;
  if(n.standard||KINGDOM_TEMPLATES.some(t=>t.capital===n.name))n.name=template.capital;
 });
}
function addFreeTowns(){
 const camp=getNode('enemycamp');
 Object.assign(camp,{type:'town',standard:true,icon:'🏰',desc:'Цитадель соперника. Захвати её, чтобы нанять местных бойцов.'});
 [[21,23],[31,84],[61,70],[79,10]].forEach(([x,y],i)=>{
  const id='haven'+i,near=['village','wood','mountain','shrine'][i];
  NODES.push({id,name:'Вольный город',standard:true,free:true,guard:6+i,links:[near],type:'town',x,y,icon:'🏰',desc:'Вольный город. Победи защитников, чтобы управлять городом.'});
  getNode(near).links.push(id);
 });
}
function cultureSites(race){
 const p=PEOPLES[race],sites={};
 for(const [id,s] of Object.entries(SITES))sites[id]={...s,requires:[]};
 sites.hall.name=p.sites[0];
 for(const [i,id] of dwellings.entries()){
  const s=sites[id];s.name=p.sites[i+1];
  s.text=p.names[i]+' · '+(i===1?'стрелки':i===2?'элита':'ближний бой')+' · урон ×'+p.power[i]+' · броня '+p.armor[i]+'%. Прирост +'+p.growth[i]+' в неделю.'+(i===0?' Улучшение даёт ещё 4.':'');
 }
 ['archery','wall','forge','guild','elite'].forEach((id,i)=>{
  sites[id].requires=p.needs[i].split(' ').map(key=>[key,key==='hall'&&id==='guild'?2:1]);
 });
 sites.elite.requires.push(['hall',2]);
 sites.elite.prices=[[250+race*10,3,2]];
 return sites;
}
function treeView(){
 const n=managedTown();if(!n)return;
 const c=townData(n),sites=cultureSites(c.race),box=$('treeList');
 box.replaceChildren();
 $('treeName').textContent=PEOPLES[c.race].name+' · развитие города';
 const chain=(key,level=1)=>{
  const s=sites[key],done=(c.level[key]||0)>=level;
  const el=document.createElement('div');el.className='branch';
  const btn=townButton(el,(done?'✓ ':'')+s.name+(level>1?' II':''),()=>{$('tree').close();chooseSite(key)},false,done);
  btn.title=done?'Построено':'Перейти к стройке';
  if(!done&&s.requires.length){
   const list=document.createElement('div');
   for(const [k,l] of s.requires)list.append(chain(k,l));
   el.append(list);
  }
  return el;
 };
 for(const id of ['elite','archery','wall','forge','guild','market','barracks','hall'])box.append(chain(id,['hall','barracks'].includes(id)?2:1));
 $('tree').showModal();
}
// Numeric unit ids use three consecutive slots per culture.
function maintainRanks(r){
 if(!Array.isArray(r.ranks)){
  const arrows=archers(r);
  r.ranks=Array.from({length:r.troops},(_,i)=>homeRace()*3+Number(i>=r.troops-arrows));
 }
 while(r.ranks.length<r.troops)r.ranks.push(homeRace()*3);
 while(r.ranks.length>r.troops){
  const idx=r.ranks.findIndex((k,i)=>i>0&&k%3===0);
  r.ranks.splice(idx<0?-1:idx,1);
 }
 r.ranged=r.ranks.filter(k=>species(k).ranged).length;
 return r.ranks;
}
function groups(r){
 const count=new Map();
 for(const code of maintainRanks(r))count.set(code,(count.get(code)||0)+1);
 return [...count].map(([code,size])=>({code,size,name:species(code).name}));
}
function composition(r){return groups(r).map(g=>g.name+' ×'+g.size).join(' · ')}
const raceTraits=['Защитники с крепкой бронёй и доступной пехотой.','Сильная магия и мощная элита.','Многочисленная армия и меткие стрелки.','Тяжёлая броня и стойкие защитники.','Высокий урон и дорогие элитные существа.','Морские народы с гибкой армией и мощными левиафанами.'];
const raceArt=['humans','noctari','elves','dwarves','ignars','marids'];
const raceButtons=[];
function renderRaceCards(){
 const box=$('raceCards');box.replaceChildren();raceButtons.length=0;
 PEOPLES.forEach((p,i)=>{
  const b=document.createElement('button');b.className='race-card';b.type='button';
  b.style.setProperty('--race-accent',p.color);
  b.innerHTML='<span class="race-visual"><span class="race-symbol">♜</span><img alt="" loading="lazy" decoding="async" class="hero-portrait-image" src="'+heroPortrait(raceArt[i])+'"></span><span class="race-copy"><b>'+p.name+'</b><small>'+KINGDOM_TEMPLATES[i].capital+'</small></span>';
  b.onclick=()=>choosePeople(i);
  raceButtons.push(b);box.append(b);
 });
}
function previewPeople(){
 const pick=racePick(),p=PEOPLES[pick];if(!raceButtons.length)renderRaceCards();
 raceButtons.forEach((b,i)=>{b.classList.toggle('selected',i===pick);b.setAttribute('aria-pressed',String(i===pick))});
 $('lineage').style.setProperty('--race-accent',p.color);
 $('lineage').innerHTML='<div class="race-description"><strong>'+p.theme+'</strong><span>'+raceTraits[pick]+'</span><span class="race-heritage">'+heroHeritage[pick][0]+': +'+heroHeritage[pick][2]+' '+bonusLabel[heroHeritage[pick][1]]+'</span></div><div class="race-units">'+p.names.map((name,i)=>'<span>'+creature(pick*3+i)+'<span>'+name+'</span></span>').join('')+'</div>';
}
PEOPLES.forEach((p,i)=>{
 const o=document.createElement('option');o.value=i;o.textContent=p.name+' · '+KINGDOM_TEMPLATES[i].capital;$('peopleChoice').append(o);const t=document.createElement('option');t.textContent=p.name;t.value=i;$('townRace').append(t);
});
$('peopleChoice').onchange=()=>choosePeople($('peopleChoice').value);choosePeople(0);
$('treeOpen').onclick=treeView;
$('treeClose').onclick=()=>$('tree').close();


// assets/magic.js
function maxMana(r){return 20+5*adventurer(r).level+(r.runes?10:0)+modifiers(r).mana}
function mana(r){return r.mana??=maxMana(r)}
function restMana(r){r.mana=Math.min(maxMana(r),mana(r)+6+modifiers(r).regen)}
const schools=[
 ['Огонь','Угольная стрела',6,'18 урона одной цели'],
 ['Вода','Живой источник',5,'Восстанавливает 18 здоровья союзнику',true],
 ['Земля','Гранит',5,'Союзник получает половину урона до конца боя',true],
 ['Воздух','Шквал',8,'12 урона всем врагам'],
 ['Огонь','Пепельный вихрь',11,'30 урона цели и 12 соседним врагам'],
 ['Вода','Прилив',10,'Восстанавливает 16 здоровья всем союзникам',true],
 ['Земля','Ядовитые шипы',8,'14 урона и яд на три хода'],
 ['Воздух','Ветер победы',9,'Усиливает атаку отряда на 40% до конца боя',true]
];
const schoolRank=(r,id)=>adventurer(r).schools[schools[id][0]]||0;
const spellCost=(r,id)=>Math.max(1,schools[id][2]-schoolRank(r,id));
function openBook(){
 if(battle&&(battle.busy||actor().enemy))return;
 const r=state.roster[state.activeIndex];
 $('bookTitle').textContent='Книга заклинаний · '+mana(r)+' / '+maxMana(r);
 const box=$('spells');box.replaceChildren();
 schools.forEach(([kind,title,baseCost,desc,ally],id)=>{
  const cost=spellCost(r,id),rank=schoolRank(r,id);
  const locked=id>=4&&!r.runes;
  const row=document.createElement('div');
  row.textContent=kind+' · '+desc+(rank?' · Мастерство '+rank+'/3':'');
  townButton(row,title+' · '+cost+(locked?' · Башня рун':''),()=>{
   battle.chant=id;$('book').close();
   $('battleLog').textContent=title+' · Выбери '+(ally?'союзника':'врага')+'. Повторно открой книгу для отмены.';
  },locked||cost>mana(r)||!battle||battle.magicRound===battle.round);
  box.append(row);
 });
 if(battle)battle.chant=null;
 $('book').showModal();
}
async function enchant(id,target){
 combatSound(true);
 const r=state.roster[state.activeIndex],rank=schoolRank(r,id),bonus=modifiers(r).magic+rank*4;
 const [kind,title]=schools[id],cost=spellCost(r,id);
 if(mana(r)<cost||id>=4&&!r.runes)return;
 r.mana=mana(r)-cost;battle.magicRound=battle.round;battle.chant=null;
 const heal=(v,value)=>v.hp=Math.min(v.max,v.hp+value+bonus);
 for(const v of living()){
  if(id===3&&v.enemy)v.hp=Math.max(0,v.hp-12-bonus);
  if(id===5&&!v.enemy)heal(v,16);
  if(id===4&&v.enemy&&neighbours(target.at).includes(v.at))v.hp=Math.max(0,v.hp-12-rank*4);
 }
 if(id===1)heal(target,18);
 if(id===2)target.stone=.5-rank*.075;
 if(id===7)target.gust=1.4+rank*.1;
 if(id===6)target.poison=3;
 if([0,4,6].includes(id))target.hp=Math.max(0,target.hp-([18,0,0,0,30,0,14][id]+bonus));
 $('battleLog').textContent=kind+' · '+title+' → '+target.name;
 const el=piece(target);
 if(target.hp<=0||[0,4,6].includes(id))await reactToHit(el,target,0,-1,true);
 else await battleAnimation(battleMotionArt(el),[{filter:'brightness(1)'},{filter:'brightness(1.65)'},{filter:'brightness(1)'}],280);
}
$('bookClose').onclick=()=>$('book').close();
$('bookOpen').onclick=openBook;$('bookInfo').onclick=openBook;


// assets/diplomacy.js
// Relations and territorial control are derived from the same authoritative world state.
const DIP_LABEL={war:'Война',truce:'Перемирие',peace:'Мир',alliance:'Союз'};
const DIP_COST={truce:75,peace:100,gift:60,trade:40,alliance:80,war:0,untrade:0};
function dipKey(a,b){return 'r:'+ [a,b].map(x=>encodeURIComponent(String(x)).replace(/~/g,'%7E').replace(/'/g,'%27')).sort().join('~')}
function diplomacyInit(){
 if(!state)return;
 if(!state.diplomacy||typeof state.diplomacy!=='object'||Array.isArray(state.diplomacy))state.diplomacy={};
 if(!Array.isArray(state.worldJournal))state.worldJournal=[];
 for(let i=0;i<state.kingdoms.length;i++)for(let j=i+1;j<state.kingdoms.length;j++){
  const a=state.kingdoms[i],b=state.kingdoms[j],key=dipKey(a.id,b.id);let r=state.diplomacy[key];
  if(!r||!Object.hasOwn(DIP_LABEL,r.status))r=state.diplomacy[key]={status:'war',trust:-25,trade:false,until:0,changed:1};
  r.trust=Math.max(-100,Math.min(100,Number(r.trust)||0));r.trade=!!r.trade&&['peace','alliance'].includes(r.status);
 }
}
function dipRelation(a,b){return state?.diplomacy?.[dipKey(a,b)]||{status:'war',trust:-25,trade:false,until:0,changed:1}}
function diplomacyCanAttack(a,b){return !b||a!==b&&dipRelation(a,b).status==='war'}
function diplomacyEnabled(){return !tutorialActive()&&!storyActive()}
function worldEvent(kind,message){
 if(!state)return;
 if(!Array.isArray(state.worldJournal))state.worldJournal=[];
 state.worldJournal.unshift({day:state.day,kind:String(kind).slice(0,20),text:String(message).replace(/[<>&"'\x00]/g,'').slice(0,240)});
 state.worldJournal.length=Math.min(80,state.worldJournal.length);
}
function changeRelation(a,b,status,reason){
 const r=dipRelation(a.id,b.id);if(r.status===status)return;
 state.diplomacy[dipKey(a.id,b.id)]=r;
 r.status=status;r.changed=state.day;r.until=status==='truce'?state.day+5:0;
 if(status==='war'){r.trade=false;r.trust=Math.max(-100,r.trust-35)}
 if(status==='truce'){r.trade=false;r.trust=Math.min(100,r.trust+10)}
 if(status==='peace')r.trust=Math.max(0,r.trust);
 if(status==='alliance')r.trust=Math.max(35,r.trust);
 worldEvent('treaty',a.name+' и '+b.name+': '+DIP_LABEL[status]+'. '+reason);
}
function diplomacyTradeIncome(k){
 if(!k?.alive)return 0;
 return (state.kingdoms||[]).filter(b=>b.alive&&b!==k&&dipRelation(k.id,b.id).trade).length*18;
}
function diplomacyActionReason(a,b,action){
 if(!diplomacyEnabled())return 'Договоры доступны в свободной игре.';
 if(!a?.alive||!b?.alive||a===b||!b.ai)return 'Переговоры доступны только с живой державой ИИ.';
 if(state.won||state.lost||battle||marching||(typeof online!=='undefined'&&online&&(networkBusy||state.seat!==online.seat)))return 'Сейчас нельзя вести переговоры.';
 const r=dipRelation(a.id,b.id);
 if(action==='truce'&&r.status!=='war')return 'Только во время войны.';
 if(action==='peace'&&!['war','truce'].includes(r.status))return 'Мир уже заключён.';
 if(action==='peace'&&r.trust<-15)return 'Нужно доверие от −15 (отправь дар или заключи перемирие).';
 if(action==='gift'&&r.trust>=100)return 'Доверие максимальное.';
 if(action==='trade'&&(!['peace','alliance'].includes(r.status)||r.trade||r.trust<0))return 'Нужны мир или союз и доверие от 0.';
 if(action==='alliance'&&(r.status!=='peace'||r.trust<35))return 'Нужны мир и доверие от 35.';
 if(action==='war'&&r.status==='war')return 'Война уже идёт.';
 if(action==='untrade'&&!r.trade)return 'Нет торгового договора.';
 if(state.gold<DIP_COST[action])return 'Недостаточно золота.';
 return '';
}
function diplomacyAction(id,action){
 diplomacyInit();const a=playerKingdom(),b=kingdomById(id);
 if(!Object.hasOwn(DIP_COST,action))return false;
 const why=diplomacyActionReason(a,b,action);if(why){showToast(why);return false}
 if(action==='war'&&!confirm('Объявить войну? Договоры будут расторгнуты.'))return false;
 const r=dipRelation(a.id,b.id);state.gold-=DIP_COST[action];syncPlayerKingdom();
 if(action==='gift'){r.trust=Math.min(100,r.trust+25);worldEvent('treaty',a.name+' отправило дар державе '+b.name+'.')}
 else if(action==='trade'||action==='untrade'){r.trade=action==='trade';worldEvent('trade',a.name+' и '+b.name+': '+(r.trade?'торговый договор (+18 золота каждой стороне в день).':'торговля прекращена.'))}
 else changeRelation(a,b,action,action==='war'?'Прежние договоры расторгнуты.':'Договор заключён по инициативе игрока.');
 log('Дипломатия · '+b.name+' · '+DIP_LABEL[r.status]);render();return true;
}
function diplomacyExpireTruces(){if(!diplomacyEnabled())return;const live=state.kingdoms.filter(k=>k.alive);for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){const a=live[i],b=live[j],r=dipRelation(a.id,b.id);if(r.status==='truce'&&state.day>=r.until){if(a.ai&&b.ai&&r.trust>=0)changeRelation(a,b,'peace','Перемирие переросло в мир.');else changeRelation(a,b,'war','Истёк срок перемирия.');}}}
function diplomacyDay(){
 diplomacyInit();if(!diplomacyEnabled())return;
 const live=state.kingdoms.filter(k=>k.alive);
 for(let i=0;i<live.length;i++)for(let j=i+1;j<live.length;j++){
  const a=live[i],b=live[j],r=dipRelation(a.id,b.id),age=state.day-r.changed;
  if(r.status==='truce'&&state.day>=r.until){
   if(a.ai&&b.ai&&r.trust>=0)changeRelation(a,b,'peace','Перемирие переросло в мир.');
   else changeRelation(a,b,'war','Истёк срок перемирия.');
   continue;
  }
  if(['peace','alliance'].includes(r.status))r.trust=Math.min(100,r.trust+(r.trade?2:1));
  if(!a.ai||!b.ai){const ai=a.ai?a:b.ai?b:null,human=ai===a?b:a;if(ai&&r.status==='peace'&&age>=12&&r.trust<35&&aiDoctrine(ai)===AI_DOCTRINES.conqueror&&aiTotal(ai)>Math.max(1,human.army)*2&&(state.day+i+j)%7===0){changeRelation(ai,human,'war','Завоеватель нарушил договор.');log(ai.name+' объявило войну!')}continue;}
  aiDoctrine(a);aiDoctrine(b);const powerA=aiTotal(a),powerB=aiTotal(b);
  const merchant=a.doctrine==='merchant'||b.doctrine==='merchant',cautious=a.doctrine==='guardian'||b.doctrine==='guardian';
  const strong=powerA>=powerB?a:b,weak=strong===a?b:a,advantage=aiTotal(strong)>Math.max(1,aiTotal(weak))*1.65;
  if(r.status==='war'&&state.day>=5&&age>=4&&(merchant||cautious||advantage)&&((state.day+i+j)%4===0)){
   r.trust=Math.max(-5,r.trust);changeRelation(a,b,'truce','Державы решили восстановить силы.');
  }else if(r.status==='peace'&&age>=4&&!r.trade&&merchant){r.trade=true;worldEvent('trade',a.name+' и '+b.name+' открыли торговые пути.')}
  else if(r.status==='peace'&&age>=8&&r.trust>=35&&!advantage)changeRelation(a,b,'alliance','Общие интересы и доверие.');
  else if(['peace','alliance'].includes(r.status)&&age>=10&&advantage&&strong.doctrine==='conqueror'&&r.trust<75&&(state.day+i+j)%5===0)changeRelation(a,b,'war',strong.name+' разорвало договор ради экспансии.');
 }
}
function diplomacyVision(){if(!state.explored)return;for(const k of state.kingdoms)if(k.ai&&k.alive&&dipRelation(state.playerKingdomId,k.id).status==='alliance'&&Array.isArray(k.scouted))for(let i=0;i<state.explored.length;i++)if(k.scouted[i])state.explored[i]=true;}
function hostileCommanderAt(i,owner=state.playerKingdomId){
 for(const k of state.kingdoms)if(k.ai&&k.alive&&diplomacyCanAttack(owner,k.id))
  for(const h of aiCommanders(k))if(h.army>0&&enemyCell(h)===i)return {k,h};
 return null;
}
function recordConquest(n,oldOwner,newOwner){
 if(oldOwner===newOwner||!['town','camp','tower','gold','wood','crystal','village'].includes(n.type))return;
 worldEvent('conquest',kingdomLabel(newOwner)+' захватило «'+n.name+'»'+(oldOwner?' у державы '+kingdomLabel(oldOwner):'')+'.');
}
function recordFall(k){worldEvent('fall','Пала столица державы «'+k.name+'».')}
function resolveRivalBattle(k,h,rival){
 if(!rival||!diplomacyCanAttack(k.id,rival.k.id)||!h.army||!rival.h.army)return false;
 const p=aiStrength(h),q=aiStrength(rival.h),attackerWins=p>=q;
 const win=attackerWins?h:rival.h,lose=attackerWins?rival.h:h,wk=attackerWins?k:rival.k,lk=attackerWins?rival.k:k;
 const before=lose.army,loss=Math.max(1,Math.ceil(before*.65));
 aiLose(win,Math.min(Math.max(0,win.army-1),Math.max(1,Math.ceil(win.army*Math.min(.45,Math.min(p,q)/Math.max(p,q)*.4)))));
 aiLose(lose,loss);aiRetreat(lk,lose);win.xp=(win.xp||0)+40;win.level=1+Math.floor(win.xp/100);
 worldEvent('battle',wk.name+' разгромило полевую армию '+lk.name+'. Потери отступивших: '+(before-lose.army)+'.');
 return attackerWins;
}
let territoryCache=null;
function territoryOwners(){
 const sites=NODES.filter(n=>state.nodes[n.id]?.owner&&['town','camp','tower','gold','wood','crystal','village'].includes(n.type));
 const key=GRID_COLS+'x'+GRID_ROWS+'|'+sites.map(n=>n.id+':'+square(n)+':'+state.nodes[n.id].owner).join('|');
 if(territoryCache?.key===key&&territoryCache.terrain===mapTerrain)return territoryCache.owners;
 const owners=Array(mapTerrain.length).fill(null),scores=Array(mapTerrain.length).fill(-Infinity);
 for(const n of sites){
  const origin=square(n),owner=state.nodes[n.id].owner,r=n.type==='town'?7:n.type==='tower'||n.type==='camp'?4:2;
  for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
   const i=cellAt(col(origin)+dx,row(origin)+dy),d=Math.hypot(dx,dy);
   if(i<0||d>r||mapTerrain[i]==='water')continue;
   const score=dx===0&&dy===0?100:1-d/(r+.25);
   if(score>scores[i]){scores[i]=score;owners[i]=owner}
  }
 }
 territoryCache={key,terrain:mapTerrain,owners};return owners;
}
function paintTerritory(){
 const c=$('territoryCanvas');if(!c)return;
 const scale=Math.max(1,Math.ceil(Math.max(WORLD_W,WORLD_H)/(window.georgrandLite?900:1600))),w=Math.ceil(WORLD_W/scale),h=Math.ceil(WORLD_H/scale);
 if(c.width!==w||c.height!==h){c.width=w;c.height=h;c.style.width=WORLD_W+'px';c.style.height=WORLD_H+'px'}
 const ctx=c.getContext('2d');if(!ctx)return;
 ctx.setTransform(1/scale,0,0,1/scale,0,0);ctx.clearRect(0,0,WORLD_W,WORLD_H);
 if(editorMode||state.showTerritory===false)return;
 const owners=territoryOwners(),colors=new Map();
 for(let i=0;i<owners.length;i++){
  const o=owners[i];if(!o||!state.explored?.[i])continue;
  if(!colors.has(o))colors.set(o,kingdomColor(o));
  const x=col(i),y=row(i);ctx.fillStyle=colors.get(o);ctx.globalAlpha=.22;ctx.fillRect(x*100,y*100,100,100);
  ctx.globalAlpha=.86;
  if(owners[cellAt(x-1,y)]!==o)ctx.fillRect(x*100,y*100,5,100);
  if(owners[cellAt(x+1,y)]!==o)ctx.fillRect(x*100+95,y*100,5,100);
  if(owners[cellAt(x,y-1)]!==o)ctx.fillRect(x*100,y*100,100,5);
  if(owners[cellAt(x,y+1)]!==o)ctx.fillRect(x*100,y*100+95,100,5);
 }
 ctx.globalAlpha=1;
}
function renderDiplomacy(){
 diplomacyInit();const panel=$('diplomacyPanel'),journal=$('worldJournal'),a=playerKingdom();if(!panel||!journal||!a)return;
 panel.replaceChildren();journal.replaceChildren();
 const note=document.createElement('p');note.className='dip-note';note.textContent=diplomacyEnabled()?'Перемирие — 5 дней. Торговля — +18 золота в день каждой державе. Союз открывает разведанные союзником земли.':'В обучении и сюжете отношения определяются сценарием.';panel.append(note);
 for(const b of state.kingdoms.filter(b=>b!==a)){
  const r=dipRelation(a.id,b.id),card=document.createElement('article');card.className='dip-card';
  const head=document.createElement('div');head.className='dip-heading';
  const pic=document.createElement('img');pic.className='dip-portrait';pic.alt='';pic.loading='lazy';const heroes=HEROES.filter(h=>h.race===nation(getNode(b.capitalId)));pic.src=heroPortrait((heroes[0]||HEROES[nation(getNode(b.capitalId))%HEROES.length]).id);pic.onerror=()=>{pic.hidden=true};
  const desc=document.createElement('div'),title=document.createElement('h3'),status=document.createElement('p');
  title.textContent=b.name;title.prepend(makeKingdomFlag(b));status.className='dip-status '+r.status;status.textContent=b.alive?DIP_LABEL[r.status]+' · доверие '+r.trust+(r.status==='truce'?' · до дня '+r.until:'')+(r.trade?' · торговля':''):'Держава пала';
  desc.append(title,status);head.append(pic,desc);card.append(head);
  if(b.ai&&b.alive&&diplomacyEnabled()){
   const controls=document.createElement('div');controls.className='dip-actions';
   const actions=r.status==='war'?[['truce','Перемирие'],['peace','Мир'],['gift','Дар']]:[['gift','Дар'],...(r.status==='truce'?[['peace','Мир']]:[r.trade?['untrade','Прекратить торговлю']:['trade','Торговля'],...(r.status==='peace'?[['alliance','Союз']]:[])]),['war','Объявить войну']];
   for(const [id,label] of actions){
    const button=document.createElement('button'),why=diplomacyActionReason(a,b,id);button.textContent=label+(DIP_COST[id]?' · '+DIP_COST[id]+' 🪙':'');button.disabled=!!why;button.title=why;
    button.onclick=()=>diplomacyAction(b.id,id);controls.append(button);
    if(why&&['peace','alliance','trade'].includes(id)){const hint=document.createElement('small');hint.className='dip-hint';hint.textContent=why;controls.append(hint)}
   }
   card.append(controls);
  }
  panel.append(card);
 }
 const foreign=state.kingdoms.filter(k=>k!==a&&k.alive);
 if(foreign.length>1){const others=document.createElement('div');others.className='dip-others';const heading=document.createElement('h3');heading.textContent='Отношения между другими державами';others.append(heading);for(let i=0;i<foreign.length;i++)for(let j=i+1;j<foreign.length;j++){const row=document.createElement('p'),r=dipRelation(foreign[i].id,foreign[j].id);row.textContent=foreign[i].name+' / '+foreign[j].name+' — '+DIP_LABEL[r.status]+(r.trade?' · торговля':'');others.append(row)}panel.append(others)}
 if(!state.worldJournal.length){const empty=document.createElement('p');empty.textContent='В мире пока не произошло крупных событий.';journal.append(empty)}
 for(const e of state.worldJournal){const line=document.createElement('p');line.className='world-event '+e.kind;line.textContent='День '+e.day+' · '+e.text;journal.append(line)}
 $('territoryToggle').setAttribute('aria-pressed',String(state.showTerritory!==false));
}
$('territoryToggle').onclick=()=>{if(!state)return;state.showTerritory=state.showTerritory===false;paintTerritory();miniMap();$('territoryToggle').setAttribute('aria-pressed',String(state.showTerritory));};


window.georgrandLoadedParts.push(5);
// GG_MODULE_END
