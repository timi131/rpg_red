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

