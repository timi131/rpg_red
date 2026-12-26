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
