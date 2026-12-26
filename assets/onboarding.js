// The main menu keeps modes separate from the actual saved campaign.
let setupMode='solo',setupStage=0;
const setupNames={story:'Кампания · Расколотая корона',tutorial:'Первый поход · обучение',solo:'Одиночная игра',hotseat:'Игра вдвоём',online:'Новая онлайн-комната',editor:'Редактор карт'};
function mainMenu(){
 document.body.classList.add('gg-menu');document.body.classList.remove('gg-setup');
 $('startMenu').hidden=false;$('startSetup').hidden=true;
 refreshStoryMenu();
 let saved=false;try{saved=!!(localStorage.getItem('georgrand10')||localStorage.getItem('georgrand10.backup'))}catch(e){}
 $('resume').disabled=!saved;$('saveAvailability').textContent=saved?'Есть сохранённая партия.':'Сохранений пока нет.';
}
function setupDefaults(mode){
 setupMode=mode;setupStage=0;
 $('scenarioChoice').disabled=mode==='tutorial'||mode==='story';
 $('difficulty').disabled=mode==='tutorial';
 $('scenarioChoice').value=mode==='editor'?'auto':'forest';
 $('difficulty').value=mode==='tutorial'?'0.75':'1';
}
function showSetupPanel(){
 document.body.classList.add('gg-menu','gg-setup');$('setupError').hidden=true;$('setupRetry').hidden=true;
 $('startMenu').hidden=true;$('startSetup').hidden=false;
}
function openSetup(mode){
 setupDefaults(mode);showSetupPanel();showSetupStage();
 try{previewPeople();renderHeroCards()}catch(e){console.warn('Georgrand: optional setup art',e)}
}
function showSetupStage(){
 $('setupModeTitle').textContent=setupNames[setupMode];
 $('setupStep').textContent=(setupStage+1)+' из 3 · '+['Народ','Герой','Карта'][setupStage];
 $('setupProgress').style.width=((setupStage+1)/3*100)+'%';
 $('setupPeople').hidden=setupStage!==0;$('setupHero').hidden=setupStage!==1;$('setupMap').hidden=setupStage!==2;
 $('setupDifficulty').hidden=setupStage!==2;$('setupNext').hidden=setupStage===2;$('startGame').hidden=setupStage!==2;
 $('setupNext').textContent=setupStage===0?'Выбрать героя →':'Выбрать карту →';
 $('startGame').textContent=setupMode==='story'?'Начать кампанию':setupMode==='tutorial'?'Начать обучение':setupMode==='editor'?'Открыть редактор':setupMode==='online'?'Создать комнату':'Начать поход';
 if(setupStage===2){
  try{renderScenarioPreview();storyOverview()}catch(e){console.warn('Georgrand: optional map preview',e);$('scenarioPreviewTitle').textContent='Карта готова к запуску';}
 }
 try{window.scrollTo(0,0)}catch(e){}
}
function renderScenarioPreview(){
 previewScenario();
 const id=$('scenarioChoice').value,cfg=scenarios[id],canvas=$('scenarioPreview'),ctx=canvas.getContext('2d');
 $('scenarioSelector').hidden=setupMode==='story';
 if(setupMode==='story'){const map=storyChapters[0].map,c=storyMaps[map];drawStoryPreview(canvas,map);$('scenarioPreviewTitle').textContent=c.name;$('scenarioPreviewDetails').textContent=c.cols+' × '+c.rows+' клеток · '+c.towns.filter(t=>!t[4]).length+' королевства';$('scenarioGoal').textContent=c.description;$('setupSummary').textContent='Народ: '+PEOPLES[racePick()].name+' · Герой: '+selectedHero.name+' · Армия: '+storyChapters[0].troops+' бойцов';return;}
 let cols=cfg?.cols,rows=cfg?.rows,terrain,capitals=cfg?.capitals,name=cfg?.name||'Белый Кряж',count=cfg?.kingdoms||3;
 if(cfg)terrain=Array.from({length:cols*rows},(_,i)=>scenarioTerrain(id,i%cols,Math.floor(i/cols),cols,rows,capitals));
 else if(id==='auto')try{
  const c=JSON.parse(localStorage.getItem('georgrandCustomMap')||'null');
  if(c&&c.grid?.columns>0&&c.grid?.rows>0&&Array.isArray(c.terrain)&&c.terrain.length===c.grid.columns*c.grid.rows){
   cols=c.grid.columns;rows=c.grid.rows;terrain=c.terrain;name=c.name||'Моя карта';
   capitals=(c.nodes||[]).filter(n=>n.type==='town'&&!n.free).map(n=>[Math.floor(n.x*cols/100),Math.floor(n.y*rows/100)]);count=capitals.length;
  }
 }catch(e){}
 if(!terrain){cols=28;rows=18;capitals=BASE_NODES.filter(n=>n.id==='town'||n.id==='enemycamp').map(n=>[Math.floor(n.x*cols/100),Math.floor(n.y*rows/100)]);count=capitals.length;terrain=Array.from({length:cols*rows},(_,i)=>ridgeTerrain(i%cols,Math.floor(i/cols)));}
 if(ctx){const w=canvas.width||420,h=canvas.height||250,dx=w/cols,dy=h/rows;
 for(let i=0;i<terrain.length;i++){ctx.fillStyle=mapColors[terrain[i]]||mapColors.plain;ctx.fillRect(i%cols*dx,Math.floor(i/cols)*dy,dx+1,dy+1)}
 for(const [i,p] of (capitals||[]).entries()){ctx.fillStyle=i===0?'#f4d18c':'#d7c8b3';ctx.beginPath();ctx.arc((p[0]+.5)*dx,(p[1]+.5)*dy,5,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#282921';ctx.lineWidth=1.5;ctx.stroke()}
 }
 $('scenarioPreviewTitle').textContent=name;
 $('scenarioPreviewDetails').textContent=cols+' × '+rows+' клеток · '+count+' королевств';
 $('scenarioGoal').textContent=setupMode==='story'?'Глава 1: восстанови экономику и захвати ресурсы.':setupMode==='tutorial'?'Восемь учебных заданий, затем обычный поход.':setupMode==='editor'?'Измени местность и объекты, затем сохрани карту.':'Цель: захватить столицы остальных королевств.';
 $('setupSummary').textContent='Народ: '+PEOPLES[racePick()].name+' · Герой: '+selectedHero.name+' · Армия: '+(setupMode==='story'?storyChapters[0].troops:8)+' бойцов';
}
function startSelectedMode(){
 const mode=setupMode;
 if(mode==='story'){if(storySaveData()&&!confirm('Начать новую кампанию? Предыдущее сохранение кампании будет заменено.'))return;storyStart(0,{hero:selectedHero.id,race:racePick(),difficulty:Number($('difficulty').value)||1,cleared:[]});return;}
 newGame({tutorial:mode==='tutorial'});
 if(!state)return;
 if(mode==='editor')toggleEditor();
 if(mode==='hotseat'&&setupSeats())render();
 if(mode==='online')createRoom();
}
$('modeStory').onclick=()=>openSetup('story');$('modeTutorial').onclick=()=>openSetup('tutorial');$('modeSolo').onclick=()=>openSetup('solo');
$('modeHotseat').onclick=()=>openSetup('hotseat');$('modeOnline').onclick=()=>openSetup('online');$('modeEditor').onclick=()=>openSetup('editor');
$('setupNext').onclick=()=>{setupStage=Math.min(2,setupStage+1);showSetupStage()};
$('setupBack').onclick=()=>{if(setupStage===0)mainMenu();else{setupStage--;showSetupStage()}};
$('scenarioChoice').onchange=()=>{try{renderScenarioPreview()}catch(e){console.warn('Georgrand: optional map preview',e)}};
let launchPending=false;
function launchMode(quick=false){
 if(launchPending)return;
 launchPending=true;
 const previousState=state;
 $('setupError').hidden=true;$('launchOverlay').hidden=false;
 try{
  // Do not wait for animation frames or previews; WebKit may throttle them.
  if(quick===true){setupDefaults('tutorial');setupStage=2;}
  startSelectedMode();
 }catch(e){
  console.error('Georgrand launch failed',e);
  state=previousState;plan=null;
  $('heroSelect').classList.add('active');$('gameScreen').classList.remove('active');$('resources').hidden=true;$('gameTools').hidden=true;
  showSetupPanel();setupStage=2;showSetupStage();
  $('setupError').textContent='Не удалось открыть карту (4.5.1): '+String(e&&e.message||e).slice(0,180)+'.';
  $('setupError').hidden=false;$('setupRetry').hidden=false;
 }finally{launchPending=false;$('launchOverlay').hidden=true;}
}
$('startGame').onclick=()=>launchMode();
$('quickStart').onclick=()=>launchMode(true);
$('returnMenu').onclick=()=>{
 if(online||battle||marching)return showToast('Сначала заверши текущее действие.');
 if(!confirm(storyActive()?'Сохранить кампанию и вернуться в главное меню?':'Вернуться в главное меню? Несохранённые изменения будут потеряны.'))return;
 if(storyActive()&&!storyCheckpoint())return;
 if(editorMode)toggleEditor();
 closeCity();state=null;plan=null;
 $('gameScreen').classList.remove('active');$('heroSelect').classList.add('active');
 $('resources').hidden=true;$('gameTools').hidden=true;mainMenu();
};

// Tutorial state is stored inside the campaign save. No synthetic advancement.
const tutorialLessons=[
 {key:'city',title:'Открой свою столицу',text:'Здесь строят здания, получают доход и нанимают войска. Нажми «Мой город».',action:'Открыть столицу'},
 {key:'hire',title:'Найми 3 бойцов',text:'В столице открой казармы (здание начального найма). Нажми «Нанять» три раза или найми сразу несколько.',action:'К казармам'},
 {key:'build',title:'Построй новое здание',text:'Выбери рынок или другую доступную постройку. Посмотри цену и нажми «Построить».',action:'К рынку'},
 {key:'transfer',title:'Познакомься с гарнизоном',text:'В городе нажми «Гарнизон», выбери отряд, укажи 1 бойца и передай его герою или в город.',action:'Открыть гарнизон'},
 {key:'travel',title:'Дойди до старого сундука',text:'Нажми на сундук, чтобы увидеть маршрут. Нажми «Идти» — герой потратит очки движения.',action:'Показать маршрут'},
 {key:'chest',title:'Открой сундук',text:'Оказавшись у сундука, нажми «Открыть сундук» в панели действий — получишь ресурсы.',action:'Осмотреть сундук'},
 {key:'mine',title:'Захвати золотую шахту',text:'Построй маршрут к шахте, доберись до неё и выбери «Очистить и захватить». Победи стражу.',action:'Показать шахту'},
 {key:'day',title:'Заверши день',text:'Каждый новый день приносит доход с городов и шахт, восстанавливает движение. Нажми «Завершить день».',action:'Завершить день'}
];
function tutorialActive(){return !!state?.tutorial&&!state.tutorial.skipped&&!state.tutorial.complete&&!state.seats}
function initTutorial(){
 const n=getNode(state.playerCapitalId),from=square(n);
 const nearest=type=>NODES.filter(q=>q.type===type).map(q=>({q,p:findPath(from,square(q),false)})).filter(q=>q.p).sort((a,b)=>(a.p.at(-1)?.total||0)-(b.p.at(-1)?.total||0))[0]?.q;
 const chest=nearest('chest'),mine=nearest('gold');
 if(!chest||!mine)return;
 state.tutorial={done:{},recruited:0,chest:chest.id,mine:mine.id};
 state.gold=420;state.wood=7;state.crystal=3;
 state.nodes[mine.id].guard=2;
 const d=state.nodes[n.id];d.garrison=2;d.reserve=[nation(n)*3,nation(n)*3];
 syncPlayerKingdom();
}
function tutorialRecord(key,qty=1){
 if(!tutorialActive())return;
 const t=state.tutorial;
 if(key==='hire'){t.recruited=(t.recruited||0)+qty;if(t.recruited>=3)t.done.hire=true;}
 else t.done[key]=true;
}
function currentLesson(){
 if(!tutorialActive())return null;
 return tutorialLessons.find(l=>!state.tutorial.done[l.key])||null;
}
function tutorialCheck(){
 if(!tutorialActive())return;
 const t=state.tutorial;if(state.playerPos===t.chest)t.done.travel=true;
 if(state.nodes[t.chest]?.found){t.done.chest=true;t.done.travel=true;}
 if(isPlayerOwner(state.nodes[t.mine]?.owner)&&!t.done.mine){t.done.mine=true;t.capturedDay=state.day;}
 if(t.done.mine&&state.day>(t.capturedDay??state.day))t.done.day=true;
 if(tutorialLessons.every(l=>t.done[l.key])){t.complete=true;log('Обучение завершено! Королевства теперь развиваются и могут атаковать.');showToast('Первый поход завершён. Ты готов к свободной игре!');}
}
function tutorialRoute(id){
 const n=getNode(id);if(!n)return;
 if(managedTown())closeCity();
 if(state.playerPos!==n.id){
  if(!state.explored[square(n)]){showToast('Цель ещё не разведана. Исследуй карту и приблизься к ней.');return}
  inspectCell(square(n),false);
 }else{actionNode=n.id;showNodeAction(n.id);}
}
function tutorialCity(site){
 const n=ownedTown(state.playerCapitalId);if(!n)return showToast('Столица недоступна.');
 if(!managedTown()||managedTown().id!==n.id)openCity(n.id);
 if(site==='exchange'){if(!heroInTown(n)){showToast('Верни героя в столицу для передачи войск.');return}openExchange('city',n.id);}
 else if(site)chooseSite(site);
}
function tutorialAct(){
 const l=currentLesson(),t=state?.tutorial;if(!l)return;
 switch(l.key){
  case 'city':tutorialCity();break;
  case 'hire':tutorialCity('barracks');break;
  case 'build':tutorialCity('market');break;
  case 'transfer':tutorialCity('exchange');break;
  case 'travel':case 'chest':tutorialRoute(t.chest);break;
  case 'mine':tutorialRoute(t.mine);break;
  case 'day':endDay();break;
 }
}
function refreshTutorial(){
 if(!state)return;
 tutorialCheck();
 const t=state.tutorial,l=currentLesson(),visible=!!l&&!editorMode;
 const target=visible?(['city','hire','build','transfer'].includes(l.key)?state.playerCapitalId:['travel','chest'].includes(l.key)?t.chest:l.key==='mine'?t.mine:null):null;
 for(const b of [...$('nodes').children])b.classList.toggle('tutorial-target',!!target&&b.dataset.nodeId===target);
 $('tutorialPanel').hidden=!visible;
 $('campaignObjective').hidden=visible||editorMode||storyActive();
 const alive=state.kingdoms.filter(k=>k.alive&&!isPlayerOwner(k.id)).length;
 $('objectiveText').textContent=state.won?'Победа! Все столицы соперников захвачены.':state.lost?'Поход завершён.':('Захвати столицы соперников. Осталось: '+alive+'.');
 if(visible){
  const done=tutorialLessons.filter(q=>t.done[q.key]).length;
  $('tutorialCount').textContent=done+' / '+tutorialLessons.length;$('tutorialProgress').value=done;
  $('tutorialTitle').textContent=l.title;$('tutorialText').textContent=l.text+(l.key==='hire'?' ('+Math.min(3,t.recruited||0)+'/3)':'');
  $('tutorialAction').textContent=l.action;$('tutorialList').replaceChildren();
  for(const q of tutorialLessons){const li=document.createElement('li');li.textContent=(t.done[q.key]?'✓ ':q===l?'→ ':'')+q.title;li.className=t.done[q.key]?'completed':q===l?'current':'';$('tutorialList').append(li);}
 }
 $('cityTutorial').hidden=!visible;$('exchangeTutorial').hidden=!visible||l?.key!=='transfer';$('battleTutorial').hidden=!visible;
 if(visible){
  const city=$('cityTutorialText'),button=$('cityTutorialAction');
  city.textContent=l.text;
  const inCity=['hire','build','transfer'].includes(l.key);
  button.textContent=inCity?l.action:'К карте';
  button.onclick=inCity?tutorialAct:closeCity;
  $('battleTutorial').textContent='Твой ход: выбери светлую клетку для движения или вражеский отряд для атаки. Стрелки атакуют с расстояния. Можно использовать особую способность героя.';
 }
}
$('tutorialAction').onclick=tutorialAct;
$('tutorialSkip').onclick=()=>{
 if(!tutorialActive()||!confirm('Закончить обучение? Соперники начнут действовать, текущая партия сохранится.'))return;
 state.tutorial.skipped=true;refreshTutorial();showToast('Обучение пропущено. Продолжай свободный поход.');
};
mainMenu();
