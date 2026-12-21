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
