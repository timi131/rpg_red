// Personal progression stays with the roster entry, including when heroes switch.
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
const traits=[
 ['Тактика','power',2],['Стойкость','ward',6],['Чародейство','magic',5],['Поход','stride',1],
 ['Военное дело','power',4,0],['Стальная воля','ward',10,1],['Рунопись','magic',10,2],['Лёгкий шаг','stride',2,3]
];
const bonusLabel={power:'к силе армии',ward:'% защиты',magic:'к урону магией',stride:'к движению со следующего дня'};
const xpGoal=l=>100+50*(l-1);
function adventurer(r=state.roster[state.activeIndex]){
 if(!r.progress){
  const p=r.progress={level:1,xp:0,points:0,skills:[],bag:[],gear:{}};
  for(const item of r.artifacts||[]){
   const id=relics.findIndex(x=>x[0]===item.name);
   if(id>=0){p.bag.push(id);p.gear[relics[id][1]]=id}
  }
 }
 return r.progress;
}
function modifiers(r){
 const p=adventurer(r),a={power:p.level-1,ward:0,magic:0,stride:0};
 for(const [i,rank] of p.skills.entries())if(rank)a[traits[i][1]]+=traits[i][2]*rank;
 const sets={};
 for(const code of Object.values(p.gear)){
  const [,,stat,bonus,set]=relics[code];
  a[stat]+=bonus;if(set)sets[set]=(sets[set]||0)+1;
 }
 if(sets['Караул']===3)a.power+=5;
 if(sets['Рассвет']===3)a.magic+=14;
 a.ward=Math.min(60,a.ward);a.sets=sets;
 return a;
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
 const p=adventurer();
 const id=relics.findIndex((x,i)=>!p.bag.includes(i));
 if(id<0){state.gold+=70;log('Все реликвии собраны. Получено 70 золота.');return '70 золота'}
 p.bag.push(id);const [name,slot]=relics[id];
 p.gear[slot]??=id;
 log('Найден предмет «'+name+'».');return name;
}
function skillAllowed(i,p){
 const parent=traits[i][3];
 return (p.skills[i]||0)<(parent===undefined?3:1)&&(parent===undefined||p.skills[parent]>=2);
}
function learn(i){
 const p=adventurer();
 if(p.points<=0||!skillAllowed(i,p))return;
 p.points--;p.skills[i]=(p.skills[i]||0)+1;
 log('Изучен навык «'+traits[i][0]+'».');render();drawProfile();
}
function profileSummary(){
 const p=adventurer();
 $('profileOpen').textContent='Герой · Ур. '+p.level+(p.points?'  ✦ +'+p.points:'  ·  '+p.xp+' / '+xpGoal(p.level)+' опыта');
 $('profileOpen').classList.toggle('primary',p.points>0);
}
function drawProfile(){
 const r=state.roster[state.activeIndex],p=adventurer(r),a=modifiers(r),hero=heroById(r.id);
 $('profileTitle').textContent=hero.name+' · Уровень '+p.level;
 $('profileFace').innerHTML=figure(r.id);
 $('profileXP').textContent='Опыт '+p.xp+' / '+xpGoal(p.level)+'   ·   Очки навыков '+p.points;
 $('xpMeter').max=xpGoal(p.level);$('xpMeter').value=p.xp;
 $('bonuses').textContent='Сила +'+a.power+'   ·   Защита '+a.ward+'%   ·   Магия +'+a.magic+'   ·   Движение +'+a.stride;
 const skills=$('skillGrid');skills.replaceChildren();
 for(let i=0;i<4;i++){
  const branch=document.createElement('section');
  for(const j of [i,i+4]){
   const [name,key,amt]=traits[j],rank=p.skills[j]||0;
   const b=townButton(branch,name+'  '+rank+'/'+(j<4?3:1),()=>learn(j),!p.points||!skillAllowed(j,p));
   b.className=rank?'learned':'';
   const detail=document.createElement('small');
   detail.textContent='+'+amt+' '+bonusLabel[key]+(j>=4&&!(p.skills[i]>=2)?' · нужен ранг 2':'');
   branch.append(detail);
  }
  skills.append(branch);
 }
 const inv=$('inventory');inv.replaceChildren();
 if(!p.bag.length)inv.textContent='Пока пусто. Ищи сундуки, алтари и охраняемые руины.';
 for(const id of p.bag){
  const [name,slot,key,amt,set]=relics[id],on=p.gear[slot]===id;
  const row=document.createElement('div'),desc=document.createElement('span');
  desc.textContent=name+' · '+slot+' · +'+amt+' '+bonusLabel[key]+(set?' · '+set:'');
  row.append(desc);
  townButton(row,on?'Снять':'Надеть',()=>{
   if(on)delete p.gear[slot];else p.gear[slot]=id;
   render();drawProfile();
  },false,on);
  inv.append(row);
 }
 $('setBonus').textContent='Караул '+(a.sets['Караул']||0)+'/3 · +5 силы за комплект. Рассвет '+(a.sets['Рассвет']||0)+'/3 · +14 к магии.';
}
$('profileOpen').onclick=()=>{drawProfile();$('profile').showModal()};
$('profileClose').onclick=()=>$('profile').close();
