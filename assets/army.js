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
  card.innerHTML='<div class="beast-art" data-pose="idle"><span class="battle-figure">'+creature(code)+'<span class="battle-frame" aria-hidden="true"></span></span></div><div class="beast-copy"><small>Уровень '+tier+'</small><h3>'+s.name+'</h3><span>'+s.ability+' · '+(s.ranged?'Стрелок':'Ближний бой')+'</span><div class="beast-stats"><span>Урон ×'+s.power.toFixed(2)+'</span><span>Броня '+s.armor+'%</span></div><button type="button" class="beast-preview">Показать</button></div>';
  const stage=card.querySelector('.beast-art'),button=card.querySelector('.beast-preview');
  styleUnitMotion(stage,code);if(tier===1){stage.classList.add('motion-infantry');stage.style.setProperty('--infantry-row',(race*20)+'%');requestMotionAtlas('infantry')}
  button.setAttribute('aria-label','Показать анимацию: '+s.name);
  button.onclick=()=>previewUnitMotion(card,code,$('bestiaryMotionMode').value||'attack');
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

