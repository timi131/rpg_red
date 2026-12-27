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

