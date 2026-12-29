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

// assets/campaign.js
// Strategic AI: each kingdom has a persistent doctrine, fog and commanders.
const AI_DOCTRINES={
 conqueror:{name:'Завоеватель',desc:'Сильная армия, захват городов и вражеских владений.',risk:1.55,city:17,mine:6,raid:10,scout:3,build:['barracks','archery','hall','forge','elite','wall','guild','market'],hire:[7,6,2,1,5,4,3]},
 merchant:{name:'Экономист',desc:'Шахты, прибыль, торговля и постепенное укрепление державы.',risk:1.9,city:10,mine:18,raid:2,scout:5,build:['hall','market','barracks','archery','wall','forge','guild','elite'],hire:[1,2,3,7,5,4,6]},
 guardian:{name:'Защитник',desc:'Сильный гарнизон, перехват угроз и осторожная экспансия.',risk:2.1,city:8,mine:12,raid:3,scout:3,build:['wall','barracks','hall','archery','forge','market','guild','elite'],hire:[2,1,4,7,5,3,6]},
 mage:{name:'Архимаг',desc:'Руны, кристаллы, дальняя разведка и элитные создания.',risk:1.75,city:12,mine:10,raid:4,scout:9,build:['guild','hall','market','elite','archery','forge','barracks','wall'],hire:[5,7,2,6,1,3,4]}
};
const AI_BUILDINGS=['barracks','archery','market','wall','guild','forge','elite'];
const AI_STYLES=['conqueror','merchant','guardian','mage'];
const aiDistance=(a,b)=>Math.max(Math.abs(col(a)-col(b)),Math.abs(row(a)-row(b)));
function enemyCell(k){
 const n=getNode(k.capitalId);
 if(!Number.isInteger(k.cell)||k.cell<0||k.cell>=mapTerrain.length||!traversable(k.cell))k.cell=square(n);
 return k.cell;
}
function campaignDifficulty(){return Number(state.difficulty)||1}
function aiDoctrine(k){
 if(!AI_DOCTRINES[k.doctrine]){
  const index=Math.max(0,state.kingdoms.filter(x=>x.ai).indexOf(k));
  const offset=[...currentMapName].reduce((sum,ch)=>sum+ch.charCodeAt(0),0)%4;
  k.doctrine=AI_STYLES[(index+offset)%4];
 }
 return AI_DOCTRINES[k.doctrine];
}
function aiCommanders(k){return k.deputy?[k,k.deputy]:[k]}
function aiTotal(k){return aiCommanders(k).reduce((s,h)=>s+(h.army||0),0)}
function aiCommanderAt(i,except=null){
 for(const k of state.kingdoms.filter(x=>x.ai&&x.alive&&x!==except)){
  for(const h of aiCommanders(k))if(h.army>0&&enemyCell(h)===i)return {k,h};
 }
 return null;
}
function aiInit(k){
 const doc=aiDoctrine(k);
 if(!Array.isArray(k.scouted)||k.scouted.length!==mapTerrain.length)k.scouted=Array(mapTerrain.length).fill(false);
 for(const h of aiCommanders(k)){
  h.capitalId=k.capitalId;
  h.xp=Math.max(0,h.xp||0);h.level=1+Math.floor(h.xp/100);
  if(!Array.isArray(h.ranks))h.ranks=Array.from({length:Math.max(0,h.army||0)},(_,i)=>enlistCode(nation(getNode(k.capitalId)),i%3===2?2:1));
  h.army=h.ranks.length;enemyCell(h);aiReveal(k,h);
 }
 return doc;
}
function aiReveal(k,h){
 const i=enemyCell(h),r=6+(k.doctrine==='mage'?1:0)+Math.min(3,Math.floor((h.level||1)/3));
 for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const j=cellAt(col(i)+x,row(i)+y);if(j>=0&&x*x+y*y<=r*r)k.scouted[j]=true}
}
function aiStrength(h){return (h.ranks||[]).reduce((s,c)=>{const u=species(c);return s+u.power*(1+u.armor/200)},0)*(1+Math.min(.4,((h.level||1)-1)*.04)+(h.runes?.12:0))||h.army||0}
function aiHumanAt(i){
 const active=here()===i?{power:state.troops+3,active:true,owner:state.playerKingdomId}:null;
 if(active)return active;
 for(const r of state.roster||[])if(square(getNode(r.pos))===i)return {power:r.troops+3,active:false,owner:state.playerKingdomId};
 for(const seat of state.seats||[])if(seat.playerKingdomId!==state.playerKingdomId)
  for(const r of seat.roster||[])if(square(getNode(r.pos))===i)return {power:r.troops+3,active:false,owner:seat.playerKingdomId};
 return null;
}
function aiGuard(k,n){
 const d=state.nodes[n.id],enemy=d.owner&&diplomacyCanAttack(k.id,d.owner);
 const wall=n.type==='town'&&enemy?(townData(n).level.wall||0)*6:0;
 const hero=hostileCommanderAt(square(n),k.id),human=aiHumanAt(square(n));
 return Math.max(0,(d.guard||0)+(enemy?(d.garrison||0)+wall:0))+(hero?aiStrength(hero.h):0)+(human&&diplomacyCanAttack(k.id,human.owner)?human.power:0);
}
function aiPay(k,p){if(!p||k.gold<(p[0]||0)||k.wood<(p[1]||0)||k.crystal<(p[2]||0))return false;k.gold-=p[0]||0;k.wood-=p[1]||0;k.crystal-=p[2]||0;return true}
function aiOwnedTowns(k){return NODES.filter(n=>n.type==='town'&&state.nodes[n.id]?.owner===k.id)}
function aiBuild(k,n,doc){
 const c=townData(n),sites=cultureSites(c.race),d=state.nodes[n.id];
 if(c.built===state.day)return;
 // Resolve cultural prerequisites recursively; cycles are skipped.
 function build(id,want=1,seen=new Set()){
  if(seen.has(id)||(c.level[id]||0)>=want)return false;
  seen.add(id);
  const s=sites[id];if(!s)return false;
  for(const [dep,lvl] of s.requires)if((c.level[dep]||0)<lvl)return build(dep,lvl,seen);
  const lvl=c.level[id]||0,p=s.prices[lvl-(['hall','barracks'].includes(id)?1:0)];
  if(!p||!aiPay(k,p))return false;
  c.level[id]=lvl+1;c.built=state.day;
  if(!lvl&&id!=='hall')c.stock[id]=growth(c,id);
  if(id==='barracks')c.stock[id]+=4;
  if(id==='wall'){d.garrison+=5;townData(n)}
  return true;
 }
 // Keep a useful cash reserve while recruiting early on.
 const order=doc.build;
 for(const id of order){const want=id==='hall'?(state.day>=12?3:2):id==='barracks'?2:1;if(build(id,want))return}
 // Market makes resources attainable even when the map has no local mines.
 if(c.level.market&&k.gold>=160){if(k.wood<3){k.gold-=35;k.wood++}else if(k.crystal<2){k.gold-=75;k.crystal++}}
}
function aiRecruit(k,n,doc){
 const c=townData(n),d=state.nodes[n.id],present=aiCommanders(k).filter(h=>enemyCell(h)===square(n));
 const floor=k.doctrine==='guardian'?10:5;
 const cap=Math.min(9,3+Math.floor(state.day/7));
 let bought=0;
 for(const tier of doc.hire){
  const key=AI_BUILDINGS[tier-1],code=enlistCode(c.race,tier),u=species(code);
  if(!c.level[key])continue;
  while(bought<cap&&(c.stock[key]||0)>0&&k.gold>=u.fee){
   const h=present.slice().sort((a,b)=>a.army-b.army)[0];
   if(!h&&d.garrison>=floor+9)break;
   k.gold-=u.fee;c.stock[key]--;bought++;
   if(!h||d.garrison<floor&&h.army>=4){d.reserve.push(code);d.garrison++}
   else{h.ranks.push(code);h.army=h.ranks.length}
  }
 }
 for(const h of present){
  // Reinforcements move physically from the local garrison.
  const amount=Math.min(Math.max(0,d.garrison-floor),Math.max(0,20+h.level*5-h.army));
  if(amount){h.ranks.push(...d.reserve.splice(-amount));d.garrison=d.reserve.length;h.army=h.ranks.length}
  if(c.level.guild&&!h.runes&&k.crystal>=1){k.crystal--;h.runes=true}
 }
 if(!k.deputy&&n.id===k.capitalId&&state.day>=9&&k.gold>=400&&d.garrison>=floor+4&&k.army>=15){
  k.gold-=250;const ranks=d.reserve.splice(-4);d.garrison=d.reserve.length;
  k.deputy={capitalId:k.capitalId,cell:square(n),army:ranks.length,ranks,xp:0,level:1,mission:'Разведка'};
  if(state.explored[square(n)])log(k.name+' наняло второго героя.');
 }
}
// Dijkstra only through scouted terrain; occupied hostile cells can be targets,
// but cannot be traversed. One route search per commander, bounded by fog.
function aiRoutes(k,h){
 const from=enemyCell(h),dist=new Map([[from,0]]),prev=new Map(),heap=[[from,0]];
 const blocked=new Set(NODES.filter(n=>{const d=state.nodes[n.id];return d.guard>0||d.owner&&d.owner!==k.id}).map(square));
 for(const rival of state.kingdoms)if(rival.ai&&rival.alive&&rival!==k)for(const x of aiCommanders(rival))blocked.add(enemyCell(x));
 for(const r of state.roster||[])blocked.add(square(getNode(r.pos)));
 if(state.seats)for(const s of state.seats)if(s.playerKingdomId!==state.playerKingdomId)for(const r of s.roster)blocked.add(square(getNode(r.pos)));
 function push(v){let i=heap.length;heap.push(v);while(i){const p=(i-1)>>1;if(heap[p][1]<=v[1])break;heap[i]=heap[p];i=p}heap[i]=v}
 function pop(){const a=heap[0],z=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let j=i*2+1;if(j+1<heap.length&&heap[j+1][1]<heap[j][1])j++;if(heap[j][1]>=z[1])break;heap[i]=heap[j];i=j}heap[i]=z}return a}
 while(heap.length){
  const [i,d]=pop();if(d!==dist.get(i)||i!==from&&blocked.has(i))continue;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   if(!dx&&!dy)continue;
   const x=col(i),y=row(i),j=cellAt(x+dx,y+dy);
   if(j<0||!k.scouted[j]||!traversable(j))continue;
   if(dx&&dy&&(!traversable(cellAt(x+dx,y))||!traversable(cellAt(x,y+dy))))continue;
   const next=d+costs[mapTerrain[j]]+Number(!!(dx&&dy));if(next>100||next>=(dist.get(j)??Infinity))continue;
   dist.set(j,next);prev.set(j,i);push([j,next]);
  }
 }
 return {dist,blocked,path(to){if(!dist.has(to))return [];const p=[];for(let i=to;i!==from;i=prev.get(i))p.push({i,total:dist.get(i)});return p.reverse()}};
}
function aiRisk(doc){return doc.risk*(campaignDifficulty()<1?1.18:campaignDifficulty()>1?.9:1)}
function aiTargetScore(k,h,n,doc,dist){
 const d=state.nodes[n.id],from=enemyCell(h),i=square(n);
 if(d.owner===k.id||d.owner&&!diplomacyCanAttack(k.id,d.owner)||!k.scouted[i]||!Number.isFinite(dist))return -Infinity;
 const occupant=aiCommanderAt(i,k),human=aiHumanAt(i);if(occupant&&!diplomacyCanAttack(k.id,occupant.k.id)||human&&!diplomacyCanAttack(k.id,human.owner))return -Infinity;
 if(storyActive()&&Object.values(state.story.targets).includes(n.id)&&n.type==='artifact')return -Infinity;
 let value=0;
 if(['gold','wood','crystal'].includes(n.type))value=doc.mine+(n.type==='gold'?5:n.type==='wood'&&k.wood<4?5:n.type==='crystal'&&(k.doctrine==='mage'||k.crystal<2)?8:0);
 else if(n.type==='town')value=doc.city+(n.free?5:0);
 else if(['tower','village','ruins'].includes(n.type))value=doc.scout+3;
 else if(n.type==='chest'&&!d.found)value=doc.scout+5;
 else return -Infinity;
 const defense=aiGuard(k,n),risk=aiRisk(doc);
 if(aiStrength(h)<Math.max(3,defense*risk))return -Infinity;
 return value+(d.owner?doc.raid:0)-dist*.38-defense*.40+(h.goal===i?3:0)-(i===from?0:0);
}
function aiChoose(k,h,doc,routes){
 const from=enemyCell(h),{dist,blocked}=routes,capital=getNode(k.capitalId),home=square(capital),strength=aiStrength(h);
 const towns=aiOwnedTowns(k).filter(n=>dist.has(square(n))).sort((a,b)=>dist.get(square(a))-dist.get(square(b)));
 const closest=towns[0],weak=h.army<5||strength<7;
 const humans=diplomacyCanAttack(k.id,state.playerKingdomId)?state.roster.map((r,i)=>({i:square(rosterPosition(r,i)),power:r.troops+3})):[];
 for(const seat of state.seats||[])if(seat.playerKingdomId!==state.playerKingdomId&&diplomacyCanAttack(k.id,seat.playerKingdomId))for(const r of seat.roster||[])humans.push({i:square(getNode(r.pos)),power:r.troops+3});
 const rivals=state.kingdoms.filter(x=>x.ai&&x.alive&&x!==k&&diplomacyCanAttack(k.id,x.id)).flatMap(x=>aiCommanders(x).filter(r=>r.army>0).map(r=>({i:enemyCell(r),power:aiStrength(r)})));
 const threats=[...humans,...rivals].filter(t=>k.scouted[t.i]&&aiDistance(t.i,from)<=4&&t.power>strength*1.25);
 if(threats.length&&closest&&from!==square(closest)&&aiDistance(square(closest),threats[0].i)>aiDistance(from,threats[0].i))return {i:square(closest),mission:'Отход от превосходящей армии'};
 if(threats.length&&from!==home){
  const threat=threats[0],safe=[...dist].filter(([i,d])=>d>0&&d<=8&&!blocked.has(i)&&aiDistance(i,threat.i)>aiDistance(from,threat.i)).sort((a,b)=>aiDistance(b[0],threat.i)-aiDistance(a[0],threat.i)||a[1]-b[1])[0];
  if(safe)return {i:safe[0],mission:'Отход от превосходящей армии'};
 }
 if(closest&&(weak||h.army<25&&state.day%4===0&&dist.get(square(closest))<=14&&state.nodes[closest.id].garrison>=(k.doctrine==='guardian'?14:9)))return {i:square(closest),mission:'Пополнение армии'};
 if(k.scouted[home]&&dist.has(home)&&aiDistance(from,home)>2){
  const threat=[...rivals.map(r=>r.i),...humans.map(h=>h.i)].some(i=>k.scouted[i]&&aiDistance(i,home)<=3);
  if(threat&&k.doctrine==='guardian')return {i:home,mission:'Защита столицы'};
 }
 const targets=NODES.map(n=>({n,i:square(n),score:aiTargetScore(k,h,n,doc,dist.get(square(n)))})).filter(t=>Number.isFinite(t.score)).sort((a,b)=>b.score-a.score||a.i-b.i);
 let best=targets[0];
 for(const {i:player,power} of humans){
  const pdist=dist.get(player);
  if(k.scouted[player]&&Number.isFinite(pdist)&&player!==from&&strength>=power*doc.risk){
   const score=(k.doctrine==='conqueror'?23:k.doctrine==='guardian'&&aiDistance(player,home)<=5?26:9)-pdist*.45;
   if(!best||score>best.score)best={i:player,score,attack:true};
  }
 }
 for(const rival of rivals){const d=dist.get(rival.i);if(k.scouted[rival.i]&&Number.isFinite(d)&&rival.i!==from&&!aiHumanAt(rival.i)&&strength>=rival.power*aiRisk(doc)){const score=(k.doctrine==='conqueror'?28:k.doctrine==='guardian'?18:12)-d*.35;if(!best||score>best.score)best={i:rival.i,score,attack:'rival'}}}
 // Frontier is a known safe cell adjacent to unrevealed ground, not a
 // preselected destination in unexplored territory.
 let frontier=null;
 for(const [i,d] of dist){
  if(i===from||blocked.has(i)||d===0)continue;
  let unseen=0;
  for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){const j=cellAt(col(i)+x,row(i)+y);if(j>=0&&!k.scouted[j])unseen++}
  if(!unseen)continue;
  const score=doc.scout+unseen*.6-d*.27+(h===k.deputy?5:0);
  if(!frontier||score>frontier.score)frontier={i,score};
 }
 if(best&&(!frontier||best.score>=frontier.score))return {i:best.i,mission:best.attack==='rival'?'Перехват армии':best.attack?'Перехват героя':best.n.type==='town'?'Захват города':best.n.type==='chest'?'Поиск сокровищ':'Захват владений'};
 if(frontier)return {i:frontier.i,mission:'Разведка'};
 if(closest&&from!==square(closest))return {i:square(closest),mission:'Возвращение в город'};
 return {i:from,mission:'Оборона'};
}
function aiLose(h,count){
 h.ranks.splice(0,Math.min(h.ranks.length,Math.max(0,count)));h.army=h.ranks.length;
}
function aiBattleLosses(h,units,win){
 if(!h?.ranks)return;
 for(const u of units.filter(u=>u.enemy&&u.code!=null)){
  const losses=win?u.count:Math.max(0,u.count-countOf(u));
  for(let i=0;i<losses;i++){const j=h.ranks.indexOf(u.code);if(j>=0)h.ranks.splice(j,1)}
 }
 h.army=h.ranks.length;
}
function aiRetreat(k,h){
 const towns=aiOwnedTowns(k).sort((a,b)=>aiDistance(square(a),enemyCell(h))-aiDistance(square(b),enemyCell(h)));
 h.cell=square(towns[0]||getNode(k.capitalId));h.goal=null;h.mission='Восстановление армии';
}
function aiResolve(k,h,n){
 const d=state.nodes[n.id],old=kingdomById(d.owner);
 if(d.owner===k.id||d.owner&&!diplomacyCanAttack(k.id,d.owner))return;
 const defense=aiGuard(k,n);
 if(aiStrength(h)<defense*aiRisk(aiDoctrine(k)))return;
 const human=aiHumanAt(square(n));if(human)return;
 const rival=aiCommanderAt(square(n),k);
 if(rival){if(!diplomacyCanAttack(k.id,rival.k.id)||!resolveRivalBattle(k,h,rival))return}
 if(n.type==='chest'){
  if(!d.found){d.found=true;k.gold+=60;h.xp+=25}
  return;
 }
 aiLose(h,Math.min(Math.max(0,h.army-1),Math.ceil(defense*.30)));
 const leave=Math.min(n.type==='town'?5:2,Math.max(0,h.army-3));
 recordConquest(n,d.owner,k.id);d.owner=k.id;d.guard=0;d.reserve=h.ranks.splice(0,leave);d.garrison=leave;h.army=h.ranks.length;
 h.xp+=25+Math.ceil(defense*3);
 if(old?.capitalId===n.id){
  old.alive=false;old.army=0;if(old.ranks)old.ranks=[];if(old.deputy){old.deputy.army=0;old.deputy.ranks=[]}
  if(isPlayerOwner(old.id)){state.lost=true;showToast('Столица захвачена. Поход окончен.')}
  // Remaining holdings become neutral rather than generating income for a fallen realm.
  for(const q of Object.values(state.nodes))if(q.owner===old.id){q.owner=null;q.guard=Math.max(q.guard||0,q.garrison||0);q.garrison=0;q.reserve=[]}
  recordFall(old);log('Столица королевства «'+old.name+'» пала.');
 }
 if(state.explored[square(n)]||isPlayerOwner(old?.id))log(k.name+' заняло '+n.name);
}
function runCampaignAI(k){
 if(!k.ai||!k.alive||state.lost)return;
 const doc=aiInit(k);
 const towns=aiOwnedTowns(k);
 for(const n of towns){aiBuild(k,n,doc);aiRecruit(k,n,doc)}
 for(const h of aiCommanders(k)){
  if(!h.army){aiRetreat(k,h);continue}
  aiReveal(k,h);
  // An enemy already on the active hero waits for the tactical encounter.
  if(enemyCell(h)===here())continue;
  const routes=aiRoutes(k,h),choice=aiChoose(k,h,doc,routes);
  h.goal=choice.i;h.mission=choice.mission;
  const budget=10+Math.min(3,Math.floor((h.level-1)/2))+(campaignDifficulty()>1?2:campaignDifficulty()<1?-2:0);
  const from=enemyCell(h),step=routes.path(choice.i).filter(s=>s.total<=budget).at(-1);
  if(step){h.facing=riderDirection(col(step.i)-col(from),row(step.i)-row(from),h.facing);h.cell=step.i}
  aiReveal(k,h);
  if(h.cell===choice.i){
   if(choice.mission==='Перехват армии')resolveRivalBattle(k,h,hostileCommanderAt(h.cell,k.id));
   const n=landmark(h.cell);if(n&&['Захват города','Захват владений','Поиск сокровищ'].includes(choice.mission))aiResolve(k,h,n);
   if(h.mission==='Разведка'&&h.cell!==from)h.xp+=8;
   h.goal=null;
  }
  h.level=1+Math.floor(h.xp/100);
 }
}
function drawEnemyHeroes(){
 $('enemyToken').hidden=true;if(editorMode)return;
 for(const k of state.kingdoms.filter(k=>k.ai&&k.alive)){
  aiInit(k);
  for(const h of aiCommanders(k)){
   const i=enemyCell(h);if(!state.explored[i]||!h.army)continue;
   const b=document.createElement('button'),p=center(i);
   b.className='map-node rival-hero';b.style.left=p.x+'%';b.style.top=p.y+'%';b.style.setProperty('--kingdom-color',kingdomFlagSpec(k).accent);
   riderSprite(b,riderRace(k),h.facing||'sw');placeKingdomFlag(b,k);b.title=k.name+' · '+(h===k?'Военачальник':'Разведчик')+' · Ур. '+h.level+' · '+h.army+' бойцов';b.setAttribute('aria-label',b.title);
   b.onclick=()=>i===here()?encounterEnemy():inspectCell(i);$('nodes').append(b);
  }
 }
}
function encounterEnemy(all=false){
 if(battle||editorMode||state.lost||state.won||storyGrace()||tutorialActive())return false;
 let e=hostileCommanderAt(here());
 if(!e&&all){
  const index=state.roster.findIndex((r,i)=>i!==state.activeIndex&&hostileCommanderAt(square(getNode(r.pos))));
  if(index>=0){switchHero(index,{quiet:true,encounter:false});e=hostileCommanderAt(here());}
 }
 if(!e)return false;
 if($('cityModal').classList.contains('open'))closeCity();
 state.enemyStrength=Math.max(3,Math.ceil(aiStrength(e.h)*.50));
 startBattle(state.playerPos,{enemyHero:true,kingdom:e.k.id,commander:e.h===e.k?'main':'deputy'});return true;
}
function campaignResult(){
 if(storyActive()){storyCheck();return;}
 if(state.seats){const rivals=state.seats.filter(s=>s.playerKingdomId!==state.playerKingdomId);if(rivals.every(s=>!kingdomById(s.playerKingdomId)?.alive)){state.won=true;showToast('Победа над соперником!')}return;}
 if(state.kingdoms.every(k=>!k.ai||!k.alive)){state.won=true;showToast('Победа! Все вражеские столицы взяты.')}
}

// assets/siege.js
function initSiege(){
 const n=getNode(battle.node);
 battle.siege=n.type==='town'&&!battle.enemyHero&&townData(n).level.wall?{walls:[6,15,24,33,42],tower:2,last:0,shot:0}:null;
 if(battle.siege){const foes=battle.units.filter(u=>u.enemy);foes.forEach((u,i)=>u.at=[25,17,35,7][i])}
}
function wallAt(i){return battle.siege?.walls.includes(i)}
function fireCatapult(){
 const s=battle?.siege;if(!s||battle.busy||actor().enemy||s.last===battle.round)return;
 s.last=battle.round;
 if(s.walls.length){let i=s.walls.includes(24)?24:s.walls[0];s.walls=s.walls.filter(j=>j!==i);$('battleLog').textContent='Катапульта пробила укрепление!'}
 else if(s.tower){s.tower--;$('battleLog').textContent='Катапульта разрушила башню.'}
 paintField();
}
function towerShot(){
 const s=battle.siege;if(!s||!s.tower||s.shot===battle.round)return;
 s.shot=battle.round;
 const victims=living().filter(u=>!u.enemy).sort((a,b)=>b.hp-a.hp);
 if(victims.length){const v=victims[0];v.hp=Math.max(0,v.hp-s.tower*5);$('battleLog').textContent='Башни обстреляли '+v.name}
}
$('catapult').onclick=fireCatapult;

// assets/adventure.js
function addAdventureSites(nodes){
 for(const [id,name,type,x,y,icon] of [['portal_a','Врата Кряжа','portal',39,28,'🌀'],['portal_b','Дальний свод','portal',68,75,'🌀'],['port','Пристань Тихого моря','port',20,26,'⛵'],['quest','Лагерь картографов','quest',32,55,'📜']]){
  nodes.push({id,name,type,x,y,icon,links:[],guard:0,desc:type==='portal'?'Древние врата переносят к парному порталу.':type==='port'?'Здесь можно снарядить корабль.':'Исследователи предлагают награду за разведку.'});
 }
}
function adventureActions(n,d,add){
 const r=state.roster[state.activeIndex];
 if(n.type==='portal')add('Пройти через врата',()=>{
  const dest=getNode(n.id==='portal_a'?'portal_b':'portal_a');if(!dest||state.moves<2){showToast('Нужно 2 очка движения.');return}
  state.playerPos=dest.id;r.pos=dest.id;state.moves-=2;delete r.goal;actionNode=dest.id;render();followHero();encounterEnemy()
 });
 if(n.type==='port'&&!r.ship)add('Снарядить корабль · 180 зол.',()=>{
  if(state.gold<180){showToast('Недостаточно золота');return}
  state.gold-=180;r.ship=true;syncPlayerKingdom();render();actionNode=n.id;showNodeAction(n.id);
 });
 if(n.type==='quest'){
  const base=r.quest;
  if(base==null)add('Принять задание',()=>{r.quest=state.explored.filter(Boolean).length;showToast('Открой ещё 20 клеток и возвращайся.');render();showNodeAction(n.id)});
  else if(base>0&&state.explored.filter(Boolean).length>=base+20)add('Получить 250 золота',()=>{state.gold+=250;r.quest=-1;gainXP(120);syncPlayerKingdom();render()});
 }
}
function adventureDay(){
 state.weather=['Ясно','Дождь','Туман','Ясно'][Math.floor(Math.random()*4)];log('Погода · '+state.weather);
 if(state.day%3===0){
  const n=NODES.find(n=>n.type==='camp'&&!state.nodes[n.id]?.owner);
  if(n){const from=square(n),options=[[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>cellAt(col(from)+x,row(from)+y)).filter(i=>traversable(i)&&!landmark(i)&&i!==here());if(options.length)Object.assign(n,center(options[Math.floor(Math.random()*options.length)]))}
 }
}

function createCavern(){
 const gate=getNode('portal_b');if(!gate)return;
 const side=18;
 for(const n of NODES){if(n!==gate&&col(square(n))<=side&&row(square(n))<=side)Object.assign(n,center(cellAt(side+2+col(square(n)),row(square(n)))))}
 settleMap(true);
 for(let y=0;y<=side;y++)for(let x=0;x<=side;x++)mapTerrain[cellAt(x,y)]=x===side||y===side?'mountain':'cave';
 Object.assign(gate,center(cellAt(7,8)));
 NODES.push({id:'cave_treasure',name:'Клад Подземного свода',type:'chest',icon:'📦',x:center(cellAt(13,13)).x,y:center(cellAt(13,13)).y,links:[],guard:0,desc:'Сокровища из глубин.'});
}


window.georgrandLoadedParts.push(7);
// GG_MODULE_END
