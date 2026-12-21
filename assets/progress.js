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
