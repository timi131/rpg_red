// Georgrand 5.3 — battlefield presentation only. The first 45 children always
// remain the original interactive hexes; scenery never becomes a path obstacle.
const battlefieldArt={
 terrain:{url:'assets/battle-terrain-5.3.jpg',key:'terrainArt',status:null},
 siege:{url:'assets/battle-sieges-5.3.jpg',key:'siegeArt',status:null},
 walls:{url:'assets/battle-walls-5.3.png',key:'wallArt',status:null}
};
const battlefieldAtmosphere={
 meadow:'dust',forest:'mist',mountain:'dust',snow:'snow',marsh:'mist',cave:'embers'
};
const siegeHexes=[6,15,24,33,42];
let battlefieldGrid=true;
try{battlefieldGrid=localStorage.getItem('gg.battle.grid')!=='soft'}catch(e){}
function setBattlefieldGrid(){
 const field=$('field'),btn=$('battleGridToggle');
 if(field)field.dataset.grid=battlefieldGrid?'visible':'soft';
 if(btn){btn.textContent=battlefieldGrid?'Сетка: вкл.':'Сетка: мягкая';btn.setAttribute('aria-pressed',String(battlefieldGrid))}
}
function toggleBattlefieldGrid(){
 battlefieldGrid=!battlefieldGrid;
 try{localStorage.setItem('gg.battle.grid',battlefieldGrid?'visible':'soft')}catch(e){}
 setBattlefieldGrid();
}
function requestBattlefieldArt(name,field){
 const a=battlefieldArt[name];if(!a||!field)return;
 if(a.status!==null){field.dataset[a.key]=a.status==='ready'?'true':'false';return}
 if(typeof Image==='undefined')return;
 a.status='loading';field.dataset[a.key]='false';
 try{
  const img=new Image();
  img.onload=()=>{a.status=img.naturalWidth>0&&img.naturalHeight>0?'ready':'failed';const target=$('field');if(target)target.dataset[a.key]=String(a.status==='ready')};
  img.onerror=()=>{a.status='failed';const target=$('field');if(target)target.dataset[a.key]='false'};
  img.src=a.url;
 }catch(e){a.status='failed'}
}
function siegeTileState(s,i){
 if(!s||!siegeHexes.includes(i))return null;
 if(s.ladderAt===i)return 'ladder';
 if(!s.walls.includes(i)||i===24&&s.gateOpen)return 'rubble';
 if(i===24)return 'gate';
 return (s.wallHP?.[i]??2)<2?'damaged':'wall';
}
const siegeSpriteSlot={wall:0,damaged:1,gate:2,rubble:3,tower:4,ladder:5};
function siegeSprite(kind){
 const slot=siegeSpriteSlot[kind],el=document.createElement('span');
 el.className='siege-sprite sprite-'+kind;el.setAttribute('aria-hidden','true');
 el.style.setProperty('--wall-x',(slot%3)*50+'%');
 el.style.setProperty('--wall-y',Math.floor(slot/3)*100+'%');
 return el;
}
function applyBattlefieldPresentation(field,current){
 if(!field||!current)return;
 field.dataset.weather=battlefieldAtmosphere[field.dataset.biome]||'dust';
 field.dataset.fortress=current.siege?'true':'false';
 setBattlefieldGrid();
 if(current.siege){requestBattlefieldArt('siege',field);requestBattlefieldArt('walls',field)}else requestBattlefieldArt('terrain',field);
 const atmosphere=document.createElement('div');atmosphere.className='battle-atmosphere';atmosphere.setAttribute('aria-hidden','true');field.append(atmosphere);
}
function paintSiegeStructures(field,s){
 if(!s)return;
 // Reuse logical cell indices, even if a wall has been breached or ladder added.
 for(const i of siegeHexes){
  const cell=field.children[i],kind=siegeTileState(s,i);if(!cell||!kind)continue;
  cell.dataset.structure=kind;
  const hp=s.wallHP?.[i]??2,closed=kind==='gate'||kind==='wall'||kind==='damaged';
  if(closed){
   cell.classList.add('siege-wall');cell.dataset.wallHp=String(kind==='gate'?(s.gateHP??1):hp);
   if(kind==='damaged')cell.classList.add('wall-damaged');
   cell.title=(kind==='gate'?'Главные ворота':'Стена крепости')+' · прочность '+(kind==='gate'?(s.gateHP??1):hp);
   cell.setAttribute('aria-label',cell.title);
   // An illustration-ready CSS rule hides fallback glyph text, not the whole button.
   const label=document.createElement('span');label.className='siege-fallback';label.textContent=kind==='gate'?'Ворота':'▥';
   cell.textContent='';cell.append(label);
  }else if(kind==='ladder'){
   cell.classList.add('ladder-bridge');
   if(!occupant(i)){cell.title='Штурмовая лестница · проход открыт';cell.setAttribute('aria-label',cell.title);cell.textContent='';const label=document.createElement('span');label.className='siege-fallback';label.textContent='╱╱';cell.append(label)}
  }else{
   cell.classList.add('siege-breach');
   if(!occupant(i)){cell.title='Пролом · проход открыт';cell.setAttribute('aria-label',cell.title)}
  }
  cell.append(siegeSprite(kind));
 }
 const scenery=document.createElement('div');scenery.className='siege-scenery';scenery.setAttribute('aria-hidden','true');
 for(let i=0;i<Math.max(0,Math.min(2,s.tower||0));i++){const tower=siegeSprite('tower');tower.classList.add(i===0?'tower-north':'tower-south');scenery.append(tower)}
 field.append(scenery);
 if(s.ladderMode)s.walls.forEach(i=>field.children[i]?.classList.add('ladder-target'));
}
function battlefieldCenter(field,i){
 const cell=field.children[i];if(!cell)return null;
 // The actual cell positioning is the source of truth for both desktop and mobile.
 const x=(cell.offsetLeft||0)+(cell.offsetWidth||0)*.5,y=(cell.offsetTop||0)+(cell.offsetHeight||0)*.53;
 return {x,y};
}
function battlefieldBurst(field,i,kind){
 const p=battlefieldCenter(field,i);if(!p||shortMotion())return;
 const el=document.createElement('span');el.setAttribute('aria-hidden','true');el.className='battle-burst burst-'+kind;
 el.style.left=p.x+'px';el.style.top=p.y+'px';field.append(el);setTimeout(()=>el.remove?.(),650);
}
async function battlefieldProjectile(field,i,kind){
 if(!field||shortMotion())return;
 const p=battlefieldCenter(field,i);if(!p)return;
 const origin=kind==='tower'?{x:field.clientWidth*.91,y:field.clientHeight*.16}:{x:field.clientWidth*.09,y:field.clientHeight*.86};
 const el=document.createElement('span');el.className='siege-projectile projectile-'+kind;el.setAttribute('aria-hidden','true');
 el.style.left=origin.x+'px';el.style.top=origin.y+'px';field.append(el);
 const dx=p.x-origin.x,dy=p.y-origin.y,arc=kind==='tower'?12:Math.min(64,field.clientHeight*.23);
 try{
  await battleAnimation(el,[{transform:'translate(0,0) scale(.8)'},{transform:'translate('+dx*.52+'px,'+(dy*.52-arc)+'px) scale(1.13)'},{transform:'translate('+dx+'px,'+dy+'px) scale(.85)'}],kind==='tower'?250:390);
  if(el.isConnected&&field.isConnected)battlefieldBurst(field,i,kind);
 }finally{el.remove?.()}
}
function queueBattlefieldEvent(current,i,kind){
 if(!current||shortMotion())return;
 current.visualSiegeEvent={i,kind};
}
function playBattlefieldEvent(field,current){
 const e=current?.visualSiegeEvent;if(!e)return;delete current.visualSiegeEvent;
 if(e.kind==='ram')battlefieldBurst(field,e.i,'ram');
 else void battlefieldProjectile(field,e.i,e.kind);
}
