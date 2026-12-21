// Story campaign: objectives are evaluated against the actual game state.
const STORY_SAVE='georgrandStory1';
const storyChapters=[
 {name:'Последний оплот',map:'valley',art:'humans',intro:'После падения Великой Короны уцелевшая столица осталась без снабжения. Верни караванам безопасные дороги и восстанови казну.',outro:'Караваны снова идут по дорогам. В старых путевых книгах обнаружена запись о пропавшей печати Короны.',gold:420,wood:8,crystal:3,troops:12,grace:3,goals:['market','gold','wood']},
 {name:'Следы под снегом',map:'pass',art:'dwarves',intro:'След печати ведёт через перевал Белого Ветра. Займи сторожевую башню и исследуй руины древнего союза, пока соперники не добрались до них.',outro:'Под снегом найдена карта древнего пути. Он ведёт к затопленному городу, где хранится второй ключ.',gold:450,wood:8,crystal:3,troops:17,grace:2,goals:['tower','ruins']},
 {name:'Город в тумане',map:'delta',art:'elves',intro:'В туманном краю нейтральный город ждёт избавления от стражи. Освободи его и забери реликвию с алтаря расколотой короны.',outro:'Хранители города раскрыли тайну реликвии. Последняя часть Короны скрывается в Котловине Пепельной короны.',gold:500,wood:9,crystal:4,troops:22,grace:2,goals:['free','artifact']},
 {name:'Расколотая корона',map:'caldera',art:'noctari',intro:'Державы Пепельного кольца объявили себя наследниками Короны. Объедини их земли под своим знаменем и удержи родную столицу.',outro:'Расколотая Корона собрана. Шесть народов получили шанс начать новую эпоху — твоё королевство стало её основой.',gold:600,wood:12,crystal:6,troops:27,grace:1,goals:['capitals']}
];
const storyGoalNames={market:'Построить рынок в столице',gold:'Захватить ближайшую золотую шахту',wood:'Захватить ближайшую лесопилку',tower:'Захватить ближайшую сторожевую башню',ruins:'Очистить руины древнего союза',free:'Захватить вольный город',artifact:'Забрать реликвию с алтаря',capitals:'Подчинить все вражеские столицы'};
function storySaveData(){
 try{const x=JSON.parse(localStorage.getItem(STORY_SAVE)||'null');return x?.state?.story&&storyChapters[x.state.story.chapter]&&x.map?x:null}catch(e){return null}
}
function storyChapter(){return storyChapters[state?.story?.chapter]}
function storyActive(){return !!storyChapter()&&!!state.story&&!state.seats}
function storyGrace(){return storyActive()&&!state.story.result&&state.day<=storyChapter().grace}
function storyOwned(id){return !!id&&isPlayerOwner(state.nodes[id]?.owner)}
function storyInit(opts){
 const c=storyChapters[opts.chapter],home=getNode(state.playerCapitalId),from=square(home);
 const nearest=filter=>NODES.filter(filter).map(n=>({n,p:findPath(from,square(n),false)})).filter(x=>x.p).sort((a,b)=>(a.p.at(-1)?.total||0)-(b.p.at(-1)?.total||0))[0]?.n;
 const targets={};
 for(const goal of c.goals){
  if(goal==='market'||goal==='capitals')continue;
  const n=getNode(storyMaps[c.map].targets[goal]||'missing')||nearest(n=>goal==='free'?n.type==='town'&&n.free:n.type===goal);
  if(n)targets[goal]=n.id;
 }
 state.story={chapter:opts.chapter,hero:opts.hero,race:opts.race,difficulty:opts.difficulty,targets,cleared:[...(opts.cleared||[])],result:null,entryHero:opts.entryHero?copyData(opts.entryHero):null};
 state.gold=c.gold;state.wood=c.wood;state.crystal=c.crystal;state.troops=c.troops;
 const r=state.roster[0];r.troops=c.troops;delete r.ranks;
 if(opts.entryHero){r.progress=copyData(opts.entryHero.progress);r.originRace=opts.entryHero.originRace??opts.race;r.runes=!!opts.entryHero.runes;r.tempered=!!opts.entryHero.tempered;r.mana=maxMana(r);r.points=state.moves=daily(r.id);}
 state.story.entryHero=heroLegacy(r);
 const d=state.nodes[home.id];d.garrison=4;d.reserve=Array(4).fill(nation(home)*3);
 if(opts.chapter===0)for(const id of Object.values(targets))state.nodes[id].guard=2;
 syncPlayerKingdom();
}
function storyGoals(){
 const c=storyChapter(),s=state.story;
 if(!c)return [];
 return c.goals.map(key=>{
  const id=s.targets[key];
  let done=false,detail='',target=id;
  if(key==='market'){target=state.playerCapitalId;done=!!state.nodes[target]?.city?.level?.market;}
  else if(key==='artifact')done=!!state.nodes[id]?.found;
  else if(key==='capitals'){
   const rivals=state.kingdoms.filter(k=>k.id!==state.playerKingdomId);
   const captured=rivals.filter(k=>storyOwned(k.capitalId)).length;done=rivals.length>0&&captured===rivals.length;
   detail=' · '+captured+'/'+rivals.length;target=rivals.find(k=>!storyOwned(k.capitalId))?.capitalId;
  }else done=storyOwned(id);
  return {key,title:storyGoalNames[key],done,detail,target};
 });
}
function storyCheck(){
 if(!storyActive()||state.story.result)return;
 const s=state.story;
 if(state.lost||!storyOwned(state.playerCapitalId)){s.result='lost';state.lost=true;state.won=false;}
 else if(storyGoals().every(g=>g.done)){
  s.result='won';state.won=true;
  if(!s.cleared.includes(s.chapter))s.cleared.push(s.chapter);
  log('Глава завершена: '+storyChapter().name);showToast('Глава пройдена!');
 }
 if(s.result)storyCheckpoint();
}
function storyCheckpoint(){
 if(!storyActive())return false;
 try{writeGameSave(STORY_SAVE);return true}catch(e){showToast('Не удалось записать кампанию. Проверь свободное место в браузере.');return false}
}
function heroLegacy(r){return {progress:copyData(adventurer(r)),originRace:r.originRace,runes:!!r.runes,tempered:!!r.tempered}}
function storyStart(chapter,config){
 if(!storyChapters[chapter]||online||battle||marching)return;
 closeCity();
 const entryHero=storyActive()&&chapter>state.story.chapter?heroLegacy(state.roster.find(r=>r.id===state.story.hero)||state.roster[0]):config.chapter===chapter?config.entryHero:null;
 const opts={chapter,hero:config.hero,race:config.race,difficulty:config.difficulty,cleared:config.cleared||[],entryHero};
 selectedHero=heroById(opts.hero);renderHeroCards();choosePeople(opts.race);
 $('difficulty').value=String(opts.difficulty);
 newGame({story:opts});storyCheckpoint();
}
function storyAdvance(){
 if(!storyActive()||state.story.result!=='won'||state.story.chapter>=storyChapters.length-1)return;
 const s=state.story;storyStart(s.chapter+1,s);
}
function storyRetry(){
 if(!storyActive()||state.story.result!=='lost')return;
 const s=state.story;storyStart(s.chapter,s);
}
function storyOverview(){
 $('storyOverview').hidden=setupMode!=='story';
 if(setupMode!=='story')return;
 $('storyChapters').replaceChildren();
 for(const [i,c] of storyChapters.entries()){
  const li=document.createElement('li'),canvas=document.createElement('canvas'),copy=document.createElement('div'),title=document.createElement('strong'),name=document.createElement('small');canvas.width=240;canvas.height=148;canvas.setAttribute('aria-label',storyMaps[c.map].name);drawStoryPreview(canvas,c.map);title.textContent=c.name;name.textContent=storyMaps[c.map].name;copy.append(title);copy.append(name);li.append(canvas);li.append(copy);$('storyChapters').append(li);
 }
}
function refreshStoryMenu(){
 const saved=storySaveData();$('resumeStory').hidden=!saved;
 if(saved){const s=saved.state.story,c=storyChapters[s.chapter];$('resumeStory').textContent=s.result==='won'&&s.chapter===storyChapters.length-1?'Итоги кампании':'Продолжить кампанию · '+c.name;}
}
function refreshStory(){
 const active=storyActive(),panel=$('storyPanel');panel.hidden=!active;
 for(const id of ['editorToggle','hotseat','onlineCreate'])$(id).disabled=active;
 if(!active)return;
 const s=state.story,c=storyChapter(),goals=storyGoals(),count=goals.filter(g=>g.done).length;
 $('campaignObjective').hidden=true;
 $('storyNumber').textContent='Глава '+(s.chapter+1)+' / '+storyChapters.length;
 $('storyTitle').textContent=c.name;$('storyProgress').max=goals.length;$('storyProgress').value=count;
 $('storyText').textContent=s.result==='lost'?'Столица потеряна. Начни главу заново.':s.result==='won'?c.outro:c.intro;
 $('storyStatus').textContent=s.result==='lost'?'Поражение':s.result==='won'?(s.chapter===storyChapters.length-1?'Кампания завершена!':'Глава пройдена!'):(storyGrace()?'Передышка до дня '+(c.grace+1)+' · '+count+'/'+goals.length+' целей':count+'/'+goals.length+' целей');
 $('storyList').replaceChildren();
 for(const g of goals){
  const li=document.createElement('li');li.className=g.done?'completed':'current';li.textContent=(g.done?'✓ ':'○ ')+g.title+g.detail;$('storyList').append(li);
 }
 const next=goals.find(g=>!g.done),target=next?.target,n=target&&getNode(target);
 const unknown=!!n&&!state.explored[square(n)];
 $('storyHint').hidden=!!s.result||!unknown;
 if(unknown){const from=here(),to=square(n),dx=col(to)-col(from),dy=row(to)-row(from),ns=dy<0?'север':dy>0?'юг':'',ew=dx<0?'запад':dx>0?'восток':'';$('storyHint').textContent='Разведка: '+n.name+' · '+[ns,ew].filter(Boolean).join('о-')+' · '+Math.max(Math.abs(dx),Math.abs(dy))+' кл. по прямой.';}
 $('storyLocate').hidden=!!s.result||!n||unknown;
 $('storyLocate').textContent=n?.type==='town'&&storyOwned(n.id)?'Открыть столицу':'Показать цель';
 for(const b of [...$('nodes').children])b.classList.toggle('story-target',!s.result&&!!target&&b.dataset.nodeId===target);
 $('storyContinue').hidden=s.result!=='won'||s.chapter===storyChapters.length-1;
 $('storyUpgrade').hidden=!!s.result||!!currentStoryMap();$('storyRetry').hidden=s.result!=='lost';$('storyFinish').hidden=!(s.result==='won'&&s.chapter===storyChapters.length-1);
}
$('storyLocate').onclick=()=>{
 if(!storyActive()||state.story.result)return;
 const g=storyGoals().find(g=>!g.done),n=g?.target&&getNode(g.target);if(!n)return;
 if(g.key==='market'){tutorialCity('market');return}
 if(!state.explored[square(n)]){showToast('Цель ещё скрыта туманом. Исследуй дороги: '+n.name+'.');return}
 tutorialRoute(n.id);
};
$('storyUpgrade').onclick=()=>{if(storyActive()&&!state.story.result&&confirm('Начать текущую главу на новой карте? Прогресс этой главы сбросится, пройденные главы останутся.')){const s=state.story;storyStart(s.chapter,s)}};
$('storyContinue').onclick=storyAdvance;$('storyRetry').onclick=storyRetry;
$('storyFinish').onclick=()=>{$('returnMenu').onclick()};
$('resumeStory').onclick=()=>{const saved=storySaveData();if(saved)loadGame(saved)};
