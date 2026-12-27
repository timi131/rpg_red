// assets/multiplayer.js
// Local seats share the world, but each has its own heroes and exploration.
let online=null,networkBusy=false;
const seatFields=['hero','roster','activeIndex','playerPos','playerHp','moves','troops','explored','playerKingdomId','playerCapitalId'];
const copyData=x=>JSON.parse(JSON.stringify(x));
function saveSeat(){
 syncPlayerKingdom();const r=state.roster[state.activeIndex];Object.assign(r,{pos:state.playerPos,hp:state.playerHp,points:state.moves});
 state.seats[state.seat]=copyData(Object.fromEntries(seatFields.map(k=>[k,state[k]])));
}
function activateSeat(i){
 state.seat=i;Object.assign(state,copyData(state.seats[i]));
 const k=playerKingdom();for(const key of ['gold','wood','crystal'])state[key]=k[key];
 state.lost=!k.alive;state.won=false;
}
function setupSeats(){
 if(storyActive()){showToast('Сюжетная кампания рассчитана на одного игрока.');return false}
 const factions=state.kingdoms.filter(k=>getNode(k.capitalId)?.type==='town');
 if(factions.length<2){showToast('Нужны две столицы.');return false}
 state.seat=0;state.seats=[{},{}];saveSeat();
 const k=factions[1],h=HEROES.find(h=>h.id!==state.hero);k.ai=false;k.army=8;k.gold=150;k.wood=3;k.crystal=2;
 state.seats[1]={hero:h.id,roster:[{id:h.id,originRace:nation(getNode(k.capitalId)),pos:k.capitalId,troops:8,hp:100,artifacts:[]}],activeIndex:0,playerPos:k.capitalId,playerHp:100,moves:14,troops:8,explored:mapTerrain.map(()=>false),playerKingdomId:k.id,playerCapitalId:k.capitalId};
 state.kingdoms[0].ai=false;
 return true;
}
function nextSeat(){
 if(!state.seats||battle||marching)return;
 closeCity();saveSeat();
 const next=1-state.seat;
 if(next===0){
  state.day++;adventureDay();diplomacyDay();
  for(const k of state.kingdoms.filter(k=>k.alive)){kingdomIncome(k);if(k.ai)runCampaignAI(k)}
  for(const n of NODES.filter(n=>n.type==='town'))if((state.day-1)%7===0){const c=townData(n);for(const id of [...dwellings,'market','wall','guild','forge'])c.stock[id]+=growth(c,id)}
  for(const s of state.seats)for(const r of s.roster){restMana(r);r.points=14+modifiers(r).stride+(r.id==='shoroh'?2:0)}
  for(const s of state.seats)s.moves=s.roster[s.activeIndex].points;
 }
 activateSeat(next);actionNode=null;for(const r of state.roster)delete r.goal;
 render();centerHero();
 log('Ход игрока '+(next+1)+' · '+playerKingdom().name);
}
function snapshot(){
 if(state.seats)saveSeat();else syncPlayerKingdom();
 return {state:copyData(state),map:mapData()};
}
async function requestRoom(path,body,token){
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
 try{
 const res=await fetch('api/'+path,{method:body===undefined?'GET':'POST',headers:{...(body===undefined?{}:{'Content-Type':'application/json'}),...(token?{Authorization:'Bearer '+token}:{})},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',signal:controller.signal});
 if(!res.ok)throw Error('Сервер: '+res.status);
 return await res.json();
 }finally{clearTimeout(timeout)}
}
function statusOnline(){
 const info=$('onlineStatus');if(!online){info.textContent=state?.seats?'Игрок '+(state.seat+1):'';return}
 info.textContent='Комната '+online.room+' · '+(state.seat===online.seat?'Твой ход':'Ожидание хода соперника');
}
function onlineLock(){
 if(!online)return;
 const wait=networkBusy||state.seat!==online.seat;
 $('gameScreen').inert=wait||$('cityModal').classList.contains('open');
 $('endDay').disabled=wait||state.lost;
 $('editorToggle').disabled=true;$('loadBtn').disabled=true;
 statusOnline();
}
function applyRemote(data){
 if(!loadGame(data.save,true))throw Error('Некорректная партия комнаты');
 online.rev=data.rev;onlineLock();
}
async function createRoom(){
 if(!state||battle||marching||online)return;
 if(state.seats&&state.seat!==0){showToast('Создавать комнату может первый игрок.');return}
 if(!state.seats&&!setupSeats())return;
 networkBusy=true;
 try{
 const data=await requestRoom('rooms',{save:snapshot()});
 online={room:data.room,token:data.token,seat:0,rev:0};sessionStorage.setItem('georgrand-room',JSON.stringify(online));
 const link=new URL(location.href);link.hash='room='+data.room+'&token='+data.invite;
 $('roomInvite').value=link.href;$('roomInvite').hidden=false;
 }catch(e){showToast('Онлайн-сервер недоступен. Локальная партия сохранена.')}
 finally{networkBusy=false;render();onlineLock()}
}
async function joinRoom(room,token){
 if(!room||!token)return;
 try{
 const data=await requestRoom('rooms/'+room,undefined,token);
 online={room,token,seat:data.seat,rev:data.rev};sessionStorage.setItem('georgrand-room',JSON.stringify(online));applyRemote(data);
 history.replaceState(null,'',location.pathname+location.search);
 }catch(e){showToast('Не удалось подключиться к комнате.')}
}
async function syncRoom(){
 if(!online||networkBusy)return;
 try{const data=await requestRoom('rooms/'+online.room,undefined,online.token);if(data.rev!==online.rev)applyRemote(data);else statusOnline()}
 catch(e){showToast('Нет связи с сервером.')}
}
async function multiplayerEnd(){
 if(!state.seats||networkBusy||battle||marching||state.lost)return;
 if(!online){nextSeat();return}
 if(state.seat!==online.seat)return;
 const before=snapshot();networkBusy=true;onlineLock();
 try{
 nextSeat();const data=await requestRoom('rooms/'+online.room,{rev:online.rev,save:snapshot()},online.token);online.rev=data.rev;sessionStorage.setItem('georgrand-room',JSON.stringify(online));
 }catch(e){loadGame(before);showToast('Ход не отправлен. Проверь связь и обнови комнату.')}
 finally{networkBusy=false;onlineLock()}
}
$('hotseat').onclick=()=>{if(!state){newGame()}if(!state.seats&&setupSeats()){render();statusOnline();showToast('Игра вдвоём за одним компьютером.')}};
$('onlineCreate').onclick=createRoom;
$('onlineRefresh').onclick=syncRoom;
$('onlineJoin').onclick=()=>{const p=prompt('Вставь ссылку-приглашение');if(p)try{const u=new URL(p,location.href);const h=new URLSearchParams(u.hash.slice(1));joinRoom(h.get('room'),h.get('token'))}catch(e){showToast('Неверная ссылка')}};
$('roomInvite').onclick=()=>{$('roomInvite').select()};
function restoreRoom(){
 const h=new URLSearchParams(location.hash.slice(1));
 if(h.has('room'))joinRoom(h.get('room'),h.get('token'));
 else try{const r=JSON.parse(sessionStorage.getItem('georgrand-room'));if(r)joinRoom(r.room,r.token)}catch(e){}
}
if(typeof location!=='undefined'){restoreRoom();setInterval(()=>{if(online&&!networkBusy&&state?.seat!==online.seat)syncRoom()},15000)}

// assets/sound.js
let soundContext=null,score=null,musicGain=null,soundOn=false;
function soundPreference(key,fallback){
 try{const raw=localStorage.getItem('gg.audio.'+key);if(raw==null)return fallback;const n=Number(raw);return Number.isFinite(n)?Math.max(0,Math.min(100,n)):fallback}catch(e){return fallback}
}
let musicVolume=soundPreference('music',35),effectsVolume=soundPreference('effects',60);
function setSoundVolume(key,value){
 let n=Number(value);if(!Number.isFinite(n))return;n=Math.max(0,Math.min(100,n));
 if(key==='music'){musicVolume=n;if(musicGain)musicGain.gain.value=n/100;else if(score)score.volume=n/100}else effectsVolume=n;
 try{localStorage.setItem('gg.audio.'+key,String(n))}catch(e){}
}
function updateSoundControls(){
 for(const id of ['soundToggle','menuSound']){const b=$(id);if(!b)continue;b.textContent='Звук: '+(soundOn?'вкл.':'выкл.');b.setAttribute('aria-pressed',String(soundOn))}
}
function tone(freq,duration,volume=.05,kind='sine',offset=0){
 if(!soundOn||!soundContext||soundContext.state!=='running'||!effectsVolume)return;
 try{
 const osc=soundContext.createOscillator(),gain=soundContext.createGain(),t=soundContext.currentTime+offset;
 osc.type=kind;osc.frequency.value=freq;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(Math.max(.0002,volume*effectsVolume/100),t+.03);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);osc.connect(gain);gain.connect(soundContext.destination);osc.start(t);osc.stop(t+duration+.01);
 }catch(e){}
}
function toggleGameSound(){
 if(soundOn){soundOn=false;score?.pause();soundContext?.suspend()?.catch(()=>{});updateSoundControls();return}
 try{
 const Context=window.AudioContext||window.webkitAudioContext;
 if(Context&&!soundContext)soundContext=new Context();
 soundContext?.resume()?.catch(()=>{});
 if(!score){
  score=new Audio('assets/score-crown.wav?v=4.9.0');score.loop=true;score.preload='none';
  if(soundContext){try{const source=soundContext.createMediaElementSource(score);musicGain=soundContext.createGain();source.connect(musicGain);musicGain.connect(soundContext.destination)}catch(e){musicGain=null}}
 }
 if(musicGain)musicGain.gain.value=musicVolume/100;else score.volume=musicVolume/100;
 soundOn=true;updateSoundControls();
 score.play().catch(()=>{if(soundOn){soundOn=false;updateSoundControls();showToast('Не удалось включить музыку. Попробуйте ещё раз.')}});
 }catch(e){soundOn=false;updateSoundControls();showToast('Звук недоступен')}
}
for(const id of ['soundToggle','menuSound'])if($(id))$(id).onclick=toggleGameSound;
for(const [id,key,value] of [['musicVolume','music',musicVolume],['effectsVolume','effects',effectsVolume]])if($(id)){$(id).value=value;$(id).oninput=e=>setSoundVolume(key,e.target.value)}
document.addEventListener('visibilitychange',()=>{
 if(!soundOn)return;
 if(document.hidden){score?.pause();soundContext?.suspend()?.catch(()=>{})}
 else{soundContext?.resume()?.catch(()=>{});score?.play()?.catch(()=>{})}
});
function combatSound(spell=false){tone(spell?523:110,.3,.06,spell?'sine':'triangle');tone(spell?784:82,.24,.035,'triangle',.08)}

// assets/exchange.js
// The exchange UI is a view of existing ranks and town reserves, not a second army store.
let exchangeSession=null,exchangeSelection=null;
function exchangeContext(mode,id){
 if(!state||battle||marching||editorMode||state.lost||state.won||online&&(networkBusy||state.seat!==online.seat))return null;
 const hero=state.roster[state.activeIndex];
 const left={kind:'hero',holder:hero,ranks:maintainRanks(hero),name:heroById(hero.id).name,minimum:1};
 if(mode==='city'){
  const n=ownedTown(id);
  if(!n)return null;
  townData(n);const d=state.nodes[n.id];
  return {left,right:{kind:'city',holder:d,ranks:d.reserve,name:n.name,minimum:0},allowed:heroInTown(n),city:n};
 }
 const other=state.roster.find(r=>r.id===id&&r!==hero&&square(getNode(r.pos))===here());
 if(!other)return null;
 return {left,right:{kind:'hero',holder:other,ranks:maintainRanks(other),name:heroById(other.id).name,minimum:1},allowed:true};
}
function exchangeStacks(side){
 const types=new Map();
 for(const code of side.ranks)types.set(code,(types.get(code)||0)+1);
 const result=[];
 for(const [code,size] of types){
  const split=Math.min(size-1,Math.max(0,Number(side.holder.split?.[code])||0));
  result.push({code,count:size-split,part:0,total:size,split});
  if(split)result.push({code,count:split,part:1,total:size,split});
 }
 const order=side.holder.order||[];
 return result.sort((a,b)=>(order.includes(a.code)?order.indexOf(a.code):99)-(order.includes(b.code)?order.indexOf(b.code):99));
}
function exchangeMax(side,stack){return Math.max(0,Math.min(stack.count,side.ranks.length-side.minimum))}
function exchangeUpdateCount(side){
 if(side.kind==='city')side.holder.garrison=side.ranks.length;
 else{
  side.holder.troops=side.ranks.length;
  side.holder.ranged=side.ranks.filter(code=>species(code).ranged).length;
  if(side.holder===state.roster[state.activeIndex])state.troops=side.ranks.length;
 }
}
function exchangeTransfer(mode,id,from,code,part,qty){
 const ctx=exchangeContext(mode,id);
 if(!ctx?.allowed||!['left','right'].includes(from)||!Number.isInteger(qty)||qty<1)return false;
 const source=ctx[from],dest=ctx[from==='left'?'right':'left'];
 const stack=exchangeStacks(source).find(s=>s.code===code&&s.part===part);
 if(!stack||qty>exchangeMax(source,stack))return false;
 // Move precisely the chosen unit code. Veteran IDs and mixed cultures survive unchanged.
 let remaining=qty;
 for(let i=source.ranks.length-1;i>=0&&remaining;i--)if(source.ranks[i]===code){source.ranks.splice(i,1);remaining--}
 for(let i=0;i<qty;i++)dest.ranks.push(code);
 if(source.holder.split){
  const left=stack.total-qty,split=stack.split-(part===1?qty:0);
  source.holder.split[code]=split>0&&split<left?split:0;
 }
 exchangeUpdateCount(source);exchangeUpdateCount(dest);syncPlayerKingdom();if(mode==='city')tutorialRecord('transfer');return true;
}
function exchangeSplit(mode,id,sideKey,code,qty){
 const ctx=exchangeContext(mode,id);
 if(!ctx?.allowed||!['left','right'].includes(sideKey))return false;
 const side=ctx[sideKey],stack=exchangeStacks(side).find(s=>s.code===code);
 if(!stack||!Number.isInteger(qty)||qty<0||qty>=stack.total)return false;
 side.holder.split??={};side.holder.split[code]=qty;return true;
}
function openExchange(mode,id){
 if(!exchangeContext(mode,id))return;
 exchangeSession={mode,id};exchangeSelection=null;
 $('exchangeStatus').textContent='';
 renderExchange();if(!$('exchangeDialog').open)$('exchangeDialog').showModal();
}
function currentExchange(){return exchangeSession&&exchangeContext(exchangeSession.mode,exchangeSession.id)}
function selectedExchange(ctx){
 if(!ctx||!exchangeSelection)return null;
 const side=ctx[exchangeSelection.side],stack=exchangeStacks(side).find(s=>s.code===exchangeSelection.code&&s.part===exchangeSelection.part);
 return stack?{side,stack}:null;
}
function selectExchange(side,stack){
 exchangeSelection={side,code:stack.code,part:stack.part};
 const ctx=currentExchange(),max=ctx?.allowed?exchangeMax(ctx[side],stack):0;
 $('exchangeQty').value=String(max||1);$('exchangeStatus').textContent='';renderExchange();
}
function applyExchange(qty){
 const ctx=currentExchange(),selected=selectedExchange(ctx);
 if(!selected)return;
 const {mode,id}=exchangeSession,{side,code,part}=exchangeSelection;
 if(!exchangeTransfer(mode,id,side,code,part,qty)){
  $('exchangeStatus').textContent='Нельзя передать столько бойцов. У каждого героя должен остаться хотя бы один.';return;
 }
 const message=species(code).name+' ×'+qty+' — '+ctx[side==='left'?'right':'left'].name;
 log('Передача войск · '+message);exchangeSelection=null;
 render();if(mode==='city')showTown();renderExchange();$('exchangeStatus').textContent=message;
}
function updateExchangeControls(ctx){
 const chosen=selectedExchange(ctx),max=chosen&&ctx.allowed?exchangeMax(chosen.side,chosen.stack):0;
 const input=$('exchangeQty'),qty=Number(input.value);
 const valid=Number.isInteger(qty)&&qty>=1&&qty<=max;
 input.max=String(Math.max(1,max));input.disabled=!ctx.allowed||!chosen;
 $('exchangeSend').disabled=!valid;
 $('exchangeSend').textContent=exchangeSelection?.side==='right'?'← Передать герою':'Передать →';
 $('exchangeAll').disabled=max<1;
 $('exchangeSplit').disabled=!ctx.allowed||!chosen||chosen.stack.split>0||!Number.isInteger(qty)||qty<1||qty>=chosen.stack.total;
 $('exchangeMerge').disabled=!ctx.allowed||!chosen||!chosen.stack.split;
 $('exchangeChoice').textContent=chosen?species(chosen.stack.code).name+' ×'+chosen.stack.count:'Выбери отряд';
 $('exchangeHint').textContent=!ctx.allowed?'Герой вне города. Гарнизон доступен для просмотра.':chosen?'Можно передать до '+max+' бойцов.':'Выбери отряд и количество или перетащи отряд в другую армию.';
}
// Treasures move between co-located heroes; equipped items are removed
// from the source slot and never duplicated. Funds are realm-wide.
function exchangeRelic(id,from,code){
 const ctx=exchangeContext('hero',id);
 if(!ctx?.allowed||!['left','right'].includes(from)||!Number.isInteger(code)||!relics[code])return false;
 const a=adventurer(ctx[from].holder),b=adventurer(ctx[from==='left'?'right':'left'].holder);
 const index=a.bag.indexOf(code);if(index<0||b.bag.includes(code))return false;
 a.bag.splice(index,1);
 for(const slot of Object.keys(a.gear))if(a.gear[slot]===code)delete a.gear[slot];
 b.bag.push(code);return true;
}
function renderRelicExchange(ctx){
 const section=$('relicExchange'),list=$('relicExchangeList');
 section.hidden=exchangeSession.mode!=='hero';list.replaceChildren();if(section.hidden)return;
 for(const from of ['left','right']){
  const side=ctx[from],other=ctx[from==='left'?'right':'left'],p=adventurer(side.holder),q=adventurer(other.holder),col=document.createElement('div'),heading=document.createElement('strong');
  heading.textContent=side.name;col.append(heading);
  if(!p.bag.length){const empty=document.createElement('small');empty.textContent='Нет артефактов';col.append(empty)}
  for(const code of p.bag){
   if(!relics[code])continue;
   const equipped=Object.values(p.gear).includes(code),duplicate=q.bag.includes(code);
   townButton(col,relics[code][0]+(equipped?' · надет':'')+(duplicate?' · уже есть':from==='left'?' →':' ←'),()=>{
    if(!exchangeRelic(exchangeSession.id,from,code))return;
    log('Артефакт передан: '+relics[code][0]+' → '+other.name);
    render();renderExchange();$('exchangeStatus').textContent='Передано: '+relics[code][0];
   },duplicate||!ctx.allowed);
  }
  list.append(col);
 }
}
function renderExchange(){
 const ctx=currentExchange();if(!ctx){$('exchangeDialog').close();return}
 $('exchangeTitle').textContent=exchangeSession.mode==='city'?'Армия и гарнизон':'Обмен между героями';
 for(const key of ['left','right']){
  const side=ctx[key],stacks=exchangeStacks(side),box=$(key==='left'?'exchangeHero':'exchangeOther');
  box.replaceChildren();
  $(key==='left'?'exchangeHeroTitle':'exchangeOtherTitle').textContent=(key==='right'&&side.kind==='city'?'Гарнизон · ':'')+side.name+' · '+side.ranks.length;
  const drawSlot=(stack)=>{
   if(!stack){const empty=document.createElement('div');empty.className='exchange-slot empty';empty.setAttribute('aria-hidden','true');empty.textContent='—';return empty}
   const b=document.createElement('button'),s=species(stack.code);
   b.type='button';b.className='exchange-slot';b.draggable=ctx.allowed;
   b.setAttribute('aria-label',side.name+': '+s.name+', '+stack.count+' бойцов');
   b.setAttribute('aria-pressed',String(exchangeSelection?.side===key&&exchangeSelection.code===stack.code&&exchangeSelection.part===stack.part));
   b.innerHTML='<span class="exchange-art">'+creature(stack.code)+'</span><span class="exchange-name">'+s.name+'</span><strong>×'+stack.count+'</strong>';
   b.onclick=()=>selectExchange(key,stack);
   b.ondragstart=e=>{
    if(!ctx.allowed)return e.preventDefault();
    // Do not redraw the dragged DOM node before dragend.
    const same=exchangeSelection?.side===key&&exchangeSelection.code===stack.code&&exchangeSelection.part===stack.part;
    exchangeSelection={side:key,code:stack.code,part:stack.part};
    if(!same)$('exchangeQty').value=String(exchangeMax(side,stack)||1);
    e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','georgrand-troops');
   };
   b.ondragend=()=>{if(currentExchange()&&exchangeSelection)renderExchange()};
   return b;
  };
  for(let i=0;i<7;i++)box.append(drawSlot(stacks[i]));
  const reserve=$(key==='left'?'exchangeHeroReserve':'exchangeOtherReserve');
  reserve.replaceChildren();reserve.hidden=stacks.length<=7;
  for(const stack of stacks.slice(7))reserve.append(drawSlot(stack));
 }
 updateExchangeControls(ctx);renderRelicExchange(ctx);
}
function exchangeDrop(key,e){
 if(!exchangeSelection||key===exchangeSelection.side||!currentExchange()?.allowed)return;
 e.preventDefault();applyExchange(Number($('exchangeQty').value));
}
for(const [id,key] of [['exchangeHeroPanel','left'],['exchangeOtherPanel','right']]){
 const panel=$(id);
 panel.ondragover=e=>{if(exchangeSelection&&exchangeSelection.side!==key&&currentExchange()?.allowed){e.preventDefault();e.dataTransfer.dropEffect='move'}};
 panel.ondrop=e=>exchangeDrop(key,e);
}
$('exchangeQty').oninput=()=>{const ctx=currentExchange();if(ctx)updateExchangeControls(ctx)};
$('exchangeSend').onclick=()=>applyExchange(Number($('exchangeQty').value));
$('exchangeAll').onclick=()=>{const ctx=currentExchange(),s=selectedExchange(ctx);if(s){$('exchangeQty').value=String(exchangeMax(s.side,s.stack));updateExchangeControls(ctx)}};
function changeExchangeSplit(merge){
 const ctx=currentExchange(),s=selectedExchange(ctx);if(!s)return;
 if(exchangeSplit(exchangeSession.mode,exchangeSession.id,exchangeSelection.side,s.stack.code,merge?0:Number($('exchangeQty').value))){
  exchangeSelection=null;renderExchange();$('exchangeStatus').textContent=merge?'Отряды объединены.':'Отряд разделён.';
 }
}
$('exchangeSplit').onclick=()=>changeExchangeSplit(false);
$('exchangeMerge').onclick=()=>changeExchangeSplit(true);
$('exchangeClose').onclick=()=>$('exchangeDialog').close();
$('exchangeDialog').onclose=()=>{exchangeSession=null;exchangeSelection=null};
$('garrisonOpen').onclick=()=>{const n=managedTown();if(n)openExchange('city',n.id)};

// assets/scenarios.js
// Fixed, replayable worlds built from the same cells, objects and rules as custom maps.
const scenarios={
 forest:{name:'Изумрудный рубеж',cols:36,rows:24,type:'continent',kingdoms:4,description:'Четыре державы, густые леса, река и богатые нейтральные земли.',capitals:[[5,18],[30,5],[29,18],[6,5]]},
 frost:{name:'Морозные вершины',cols:34,rows:22,type:'continent',kingdoms:3,description:'Три державы, заснеженные долины, горные перевалы и ледяная река.',capitals:[[4,16],[29,5],[28,17]]},
 marsh:{name:'Туманные топи',cols:32,rows:24,type:'continent',kingdoms:3,description:'Три державы, затопленные леса, болота и древние руины.',capitals:[[5,18],[27,5],[26,18]]},
 depths:{name:'Кристальные глубины',cols:34,rows:24,type:'continent',kingdoms:4,description:'Четыре подземные державы, каменные лабиринты и кристальные рудники.',capitals:[[5,18],[29,5],[28,18],[6,5]]},
 islands:{name:'Серебряный архипелаг',cols:38,rows:24,type:'archipelago',kingdoms:4,description:'Четыре островных королевства, мосты, гавани и морские маршруты.',capitals:[[6,18],[31,5],[30,18],[7,5]]}
};
function scenarioTerrain(id,x,y,cols,rows,centers){
 const noise=Math.sin(x*.71+y*.38)+Math.cos(x*.31-y*.83)+.45*Math.sin(x*1.76+y*.97);
 if(id==='forest'){
  const river=Math.round(cols*.5+3*Math.sin(y*.35));
  if(x===river||x===river+1&&y%4<2)return 'water';
  if(x<3||x>cols-4||y<2||y>rows-3)return noise>.2?'mountain':'forest';
  if((x-25)**2+(y-12)**2<12)return 'swamp';
  return noise>.42?'forest':noise< -1.4?'swamp':'plain';
 }
 if(id==='frost'){
  if(y===Math.round(rows*.48+2*Math.cos(x*.36)))return 'water';
  if(y<3||x>cols-3||Math.abs(x-cols*.5-2*Math.sin(y*.65))<2&&y>4&&y<rows-4)return 'mountain';
  return noise>.9?'forest':noise< -1.3?'plain':'snow';
 }
 if(id==='marsh'){
  if(Math.abs(x-cols*.5-3*Math.sin(y*.55))<1.6||((x-8)/4)**2+((y-10)/3)**2<1)return 'water';
  if(x===0||x===cols-1||y===0||y===rows-1)return 'forest';
  return noise>.85?'forest':noise<-.85?'plain':'swamp';
 }
 if(id==='depths'){
  if(Math.abs(y-rows*.5-2*Math.cos(x*.43))<.8)return 'water';
  if(x<2||y<2||x>cols-3||y>rows-3||noise>1.1)return 'mountain';
  return noise<-.85?'plain':'cave';
 }
 const onLand=centers.some(([cx,cy])=>((x-cx)/8.5)**2+((y-cy)/6.7)**2<1.05);
 if(!onLand)return 'water';
 return noise>.8?'forest':noise< -1.4?'mountain':'plain';
}
function scenarioRoad(a,b){
 if(a===b){mapTerrain[a]='road';return}
 // Keep the road network sparse: choose a one- or two-bend route with lower terrain cost.
 const ax=col(a),ay=row(a),bx=col(b),by=row(b);
 function line(points){
  const cells=[a];let x=ax,y=ay;
  for(const [tx,ty] of points){
   while(x!==tx||y!==ty){
    if(x!==tx)x+=Math.sign(tx-x);else y+=Math.sign(ty-y);
    cells.push(cellAt(x,y));
   }
  }
  return cells;
 }
 const candidates=[line([[bx,ay],[bx,by]]),line([[ax,by],[bx,by]])];
 for(const d of [.3,.5,.7]){
  const mx=Math.round(ax+(bx-ax)*d),my=Math.round(ay+(by-ay)*d);
  candidates.push(line([[mx,ay],[mx,by],[bx,by]]),line([[ax,my],[bx,my],[bx,by]]));
 }
 const score=cells=>cells.reduce((v,i)=>v+({road:.15,plain:1,snow:1.2,cave:1.3,forest:1.6,swamp:2,mountain:4,water:5}[mapTerrain[i]]||1),0);
 candidates.sort((a,b)=>score(a)-score(b));
 for(const i of candidates[0])mapTerrain[i]='road';
}
function connectToScenarioRoad(n){
 const goal=square(n),x=col(goal),y=row(goal);
 if(mapTerrain[goal]==='road')return;
 let nearest=-1,cost=Infinity;
 for(let i=0;i<mapTerrain.length;i++)if(mapTerrain[i]==='road'){
  const d=Math.abs(col(i)-x)+Math.abs(row(i)-y);
  if(d<cost){nearest=i;cost=d;}
 }
 if(nearest>=0)scenarioRoad(goal,nearest);
}
function loadScenario(id){
 const cfg=scenarios[id];if(!cfg)return false;
 setMapDimensions(cfg.cols,cfg.rows);mapTerrain=Array.from({length:GRID_COLS*GRID_ROWS},(_,i)=>scenarioTerrain(id,col(i),row(i),GRID_COLS,GRID_ROWS,cfg.capitals));
 NODES=[];let serial=0;
 function add(type,x,y,extra={}){
  const cell=cellAt(clamp(x,1,GRID_COLS-2),clamp(y,1,GRID_ROWS-2));
  const obj=OBJECTS[type]||{name:type,icon:'✦',guard:0,desc:''};
  const n={id:'scenario_'+(++serial),...center(cell),type,name:obj.name,icon:obj.icon,guard:obj.guard||0,rate:obj.rate||0,desc:obj.desc,links:[],...extra};NODES.push(n);return n;
 }
 const towns=cfg.capitals.map(([x,y],i)=>add('town',x,y,{id:i===0?'town':i===1?'enemycamp':'kingdom_'+(i+1),standard:true,name:KINGDOM_TEMPLATES[i].capital,guard:0,desc:i===0?'Стартовая столица.':'Столица соперника.'}));
 for(let i=0;i<towns.length;i++){
  const [x,y]=cfg.capitals[i],dx=x<GRID_COLS/2?1:-1,dy=y<GRID_ROWS/2?1:-1;
  add('gold',x+dx*3,y,{guard:4});
  add('wood',x,y+dy*3,{guard:3});
  add('crystal',x+dx*4,y+dy*3,{guard:6});
  add('chest',x+dx*2,y+dy*2,{guard:0});
  add('tower',x-dx*2,y+dy*4);
  add('village',x+dx*5,y-dy*2);
  if(id==='islands')add('port',x+dx*6,y,{name:'Гавань '+(i+1),icon:'⛵',desc:'Здесь можно снарядить корабль.'});
  else add('camp',x+dx*6,y+dy*3,{guard:6});
 }
 const midx=Math.floor(GRID_COLS/2),midy=Math.floor(GRID_ROWS/2);
 add('ruins',midx-3,midy-2,{name:'Руины древнего союза'});
 add('artifact',midx+3,midy+2,{name:'Алтарь расколотой короны'});
 add('town',midx-5,midy+4,{name:'Вольный город',standard:true,free:true,guard:7});
 add('town',midx+5,midy-4,{name:'Вольный город',standard:true,free:true,guard:8});
 add('quest',midx+2,midy-4,{id:'quest',name:'Лагерь картографов',icon:'📜',desc:'Исследователи предлагают награду за разведку.'});
 add('portal',3,midy,{id:'portal_a',name:'Врата Запада',icon:'🌀',desc:'Парный магический портал.'});
 add('portal',GRID_COLS-4,midy,{id:'portal_b',name:'Врата Востока',icon:'🌀',desc:'Парный магический портал.'});
 settleMap();
 // Main routes form a ring through the capitals; local routes lead toward resources.
 for(let i=0;i<towns.length;i++)scenarioRoad(square(towns[i]),square(towns[(i+1)%towns.length]));
 for(const n of NODES.filter(n=>!towns.includes(n))){
  connectToScenarioRoad(n);
 }
 connectGeneratedNodes(NODES);settleMap(true);
 worldSettings={size:'large',type:cfg.type,kingdoms:cfg.kingdoms,players:2,scenario:id};currentMapName=cfg.name;$('mapNameInput').value=currentMapName;
 return true;
}
function previewScenario(){
 const id=$('scenarioChoice').value,cfg=scenarios[id];
 $('scenarioInfo').textContent=cfg?cfg.cols+'×'+cfg.rows+' · '+cfg.description:id==='ridge'?'Классическая карта · 28×18 клеток.':'Используется сохранённая карта, если она есть, иначе Белый Кряж.';
}
$('scenarioChoice').onchange=previewScenario;
previewScenario();


window.georgrandLoadedParts.push(7);
// GG_MODULE_END
