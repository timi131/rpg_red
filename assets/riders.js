// Directional map miniatures, independent of combat and hero portraits.
const riderDirections=['e','se','s','sw','w','nw','n','ne'];
const riderPoses={e:['east',false,0],se:['south',false,0],s:['south',false,12],sw:['south',true,0],w:['east',true,0],nw:['north',true,0],n:['north',false,-12],ne:['north',false,0]};
const riderPath=pose=>'assets/riders-'+pose+'.webp?v=3.6.1';
function riderDirection(dx,dy,previous='se'){
 if(!dx&&!dy)return previous;
 return riderDirections[(Math.round(Math.atan2(dy,dx)/(Math.PI/4))+8)%8];
}
function riderRace(k=playerKingdom()){
 const cap=getNode(k?.capitalId||state?.playerCapitalId||'town');
 return nation(cap);
}
function riderSpec(race,direction='se'){
 const [pose,flip,tilt]=riderPoses[direction]||riderPoses.se;
 return {pose,flip,tilt,slot:clamp(Number(race)||0,0,8),url:riderPath(pose)};
}
function mapRiderDirection(direction){
 if(!isometricMap())return direction;
 const directions={e:[1,0],se:[1,1],s:[0,1],sw:[-1,1],w:[-1,0],nw:[-1,-1],n:[0,-1],ne:[1,-1]};
 const [dx,dy]=directions[direction]||directions.se;
 return riderDirection(dx-dy,(dx+dy)*.5,direction);
}
function riderSprite(container,slot,direction='se',fallbackId='raider'){
 const spec=riderSpec(slot,mapRiderDirection(direction));
 let wrap=container.querySelector?.('.rider-art'),img=wrap?.querySelector?.('img.rider-sheet');
 // Some embedded game surfaces provide no querySelector -- create the same markup.
 if(!wrap?.classList?.contains('rider-art')||!img?.classList?.contains('rider-sheet')){
  container.innerHTML='';
  const fallback=document.createElement('span');fallback.className='rider-fallback';fallback.innerHTML=figure(fallbackId);
  wrap=document.createElement('span');wrap.className='rider-art';
  img=document.createElement('img');img.className='start-illustration rider-sheet';img.alt='';
  img.addEventListener('load',()=>{if(img.naturalWidth)img.classList.add('loaded')});
  img.addEventListener('error',()=>img.classList.remove('loaded'));
  const walkingFrame=document.createElement('span');walkingFrame.className='rider-motion';walkingFrame.setAttribute('aria-hidden','true');
  wrap.append(img,walkingFrame);container.append(fallback,wrap);
 }
 container.classList.add('rider-token');
 container.dataset.direction=direction;
 const motion=motionRiderSpec(spec.slot,mapRiderDirection(direction));
 container.dataset.motionSide=String(!!motion);
 if(motion){wrap.style.setProperty('--rider-motion-row',motion.row+'%');wrap.style.setProperty('--rider-motion-mirror',String(motion.mirror))}
 if(container.id==='heroToken')requestMotionAtlas('rider');
 wrap.style.setProperty('--rider-flip',spec.flip?-1:1);
 wrap.style.setProperty('--rider-tilt',spec.tilt+'deg');
 img.style.setProperty('--rider-x',-(spec.slot%3)*100+'%');
 img.style.setProperty('--rider-y',-Math.floor(spec.slot/3)*100+'%');
 if(img.getAttribute?.('src')!==spec.url){img.classList.remove('loaded');img.src=spec.url;}
 if(img.complete&&img.naturalWidth)img.classList.add('loaded');
}
function neutralSlot(n){
 return ['forest','wood','swamp','village'].includes(n.type)?7:['crystal','artifact','ruins','mountain','cave'].includes(n.type)?8:6;
}
function guardSprite(node,n,d){
 if(editorMode||!d.guard||d.owner)return;
 const marker=document.createElement('span');marker.className='neutral-guard';marker.setAttribute('aria-hidden','true');
 const army=document.createElement('span');army.className='neutral-figure';
 riderSprite(army,neutralSlot(n),'se');
 const count=document.createElement('span');count.className='neutral-count';count.textContent=d.guard;
 marker.append(army,count);node.append(marker);
}
if(!window.georgrandLite&&typeof Image!=='undefined')for(const pose of ['east','south','north']){const image=new Image();image.src=riderPath(pose);}
