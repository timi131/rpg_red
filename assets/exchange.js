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
