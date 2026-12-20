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
function creature(code){
 const s=species(code),art=basicFigure(s.race*3+([1,3,6].includes(s.tier)?0:s.ranged?1:2));
 const mark=['','','','✚','✦','☠','⚔','◆'][s.tier];
 return art.replace('</svg>',(s.veteran?'<path fill="#ffdd59" stroke="#653e22" stroke-width="2" d="M24 14L17 0 39 9 49 0 59 9 82 0 74 14Z"/>':'')+
 (mark?'<circle cx="17" cy="75" r="16" fill="#143430" stroke="#e2b765"/><text x="17" y="82" text-anchor="middle" fill="#ffe895" font-size="20">'+mark+'</text>':'')+'</svg>');
}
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
 const n=atTown();if(!n)return;
 const c=townData(n),r=state.roster[state.activeIndex],box=$('musterList');
 box.replaceChildren();
 const keys=['barracks','archery','market','wall','guild','forge','elite'];
 for(let tier=1;tier<=7;tier++){
  const id=keys[tier-1],code=enlistCode(c.race,tier),s=species(code),site=cultureSites(c.race)[id];
  const row=document.createElement('div'),ready=c.level[id],qty=c.stock[id]||0;
  const count=maintainRanks(r).filter(k=>k===code).length;
  row.innerHTML='<span class="unitIcon">'+creature(code)+'</span><span>'+tier+' · '+s.name+' · '+s.ability+'<br>'+site.name+' · '+(ready?'доступно '+qty+' (+'+growth(c,id)+' в неделю)':'не построено')+'</span>';
  if(!ready)townButton(row,'К зданию',()=>{$('muster').close();chooseSite(id)});
  else{
   townButton(row,'Нанять · '+s.fee,()=>{townTransaction([s.fee],()=>{c.stock[id]--;r.ranks.push(code);state.troops++},s.name+' · +1');musterPanel()},qty<1||state.gold<s.fee);
   const fee=Math.ceil(s.fee*.6);
   townButton(row,'★ Улучшить · '+fee,()=>{townTransaction([fee],()=>{r.ranks[r.ranks.indexOf(code)]=code+42},'Улучшен боец · '+s.name);musterPanel()},!count||!c.level.forge||state.gold<fee);
  }
  box.append(row);
 }
 $('musterFunds').textContent='Золото · '+state.gold+'. Для улучшения нужен обычный боец и кузница. Ветеран получает +24% урона и 6% брони.';
 $('muster').showModal();
}
$('armyOpen').onclick=armyPanel;$('armyClose').onclick=()=>$('armyDialog').close();
$('musterOpen').onclick=musterPanel;$('musterClose').onclick=()=>$('muster').close();
