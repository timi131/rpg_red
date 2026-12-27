// Optional 2D motion system. Game state and turn resolution do not depend on art.
const motionAssets={
 infantry:{url:'assets/infantry-motion-5.1.png',target:'field',key:'infantryReady',started:false,ready:false},
 rider:{url:'assets/rider-motion-5.1.png',target:'mapWorld',key:'riderReady',started:false,ready:false}
};
let fastMotion=false;
try{fastMotion=localStorage.getItem('gg.motion')==='fast'}catch(e){}
const activeBattleAnimations=new Set();
function motionReduced(){return fastMotion||!!document.hidden||!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches}
function refreshMotionSettings(){
 document.body?.classList?.toggle('gg-fast-motion',fastMotion);
 for(const id of ['motionToggle','battleMotion']){const el=$(id);if(!el)continue;el.textContent=fastMotion?'⚡ Быстрые ходы':'Анимации: вкл.';el.setAttribute('aria-pressed',String(!fastMotion))}
}
function toggleMotion(){
 fastMotion=!fastMotion;try{localStorage.setItem('gg.motion',fastMotion?'fast':'full')}catch(e){}
 if(fastMotion)stopBattleMotion();
 refreshMotionSettings();
}
function stopBattleMotion(){
 for(const animation of activeBattleAnimations){try{animation.cancel()}catch(e){}}
 activeBattleAnimations.clear();
}
function requestMotionAtlas(name){
 const art=motionAssets[name];if(!art||art.started||typeof Image==='undefined')return;
 art.started=true;
 try{
  const img=new Image();
  img.onload=()=>{art.ready=!!img.naturalWidth&&img.naturalWidth*2===img.naturalHeight;const target=$(art.target);if(target)target.dataset[art.key]=String(art.ready);if(name==='infantry'&&$('bestiaryGrid'))$('bestiaryGrid').dataset.infantryReady=String(art.ready)};
  img.onerror=()=>{art.ready=false;const target=$(art.target);if(target)target.dataset[art.key]='false'};
  img.src=art.url;
 }catch(e){art.ready=false}
}
function motionInfantryRace(u){
 if(!u||u.code==null)return null;
 const s=species(u.code);return s.tier===1?s.race:null;
}
function battleMotionArt(cell){return cell?.querySelector?.('.battle-figure')||cell}
function battleStance(cell,stance){if(cell)cell.dataset.pose=stance}
function battleFacing(u,cell,dx){
 if(!u||!cell||!dx)return;
 u.visualFacing=dx<0?-1:1;cell.style.setProperty('--unit-facing',String(u.visualFacing));cell.dataset.facing=String(u.visualFacing);
}
function decorateBattleMotion(cell,u){
 const race=motionInfantryRace(u);
 const facing=u.visualFacing|| (u.enemy?-1:1);
 styleUnitMotion(cell,u);
 cell.dataset.facing=String(facing);cell.dataset.pose=u.guard?'guard':'idle';
 cell.style.setProperty('--unit-facing',String(facing));cell.style.setProperty('--motion-phase',((u.at%7)*-.31)+'s');
 if(race!=null){cell.classList.add('motion-infantry');cell.style.setProperty('--infantry-row',(race*20)+'%');requestMotionAtlas('infantry')}
 if(u.guard)cell.classList.add('unit-guarding');
}
function motionRiderSpec(slot,direction){
 if(slot<0||slot>=6||direction==='n'||direction==='s')return null;
 return {row:slot*20,mirror:['w','sw','nw'].includes(direction)?-1:1};
}
function registerMotionControls(){
 for(const id of ['motionToggle','battleMotion'])if($(id))$(id).onclick=toggleMotion;
 refreshMotionSettings();
 if($('battleGridToggle'))$('battleGridToggle').onclick=toggleBattlefieldGrid;setBattlefieldGrid();
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopBattleMotion()});
}
