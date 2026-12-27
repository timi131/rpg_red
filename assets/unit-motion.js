// Georgrand 5.2 — hand-authored motion profiles, independent of stats and turn rules.
// Race order and tier order follow enlistCode. Each row describes an individual unit.
// [name of action, movement, attack, duration(ms), lift(px), swing(deg), reach, recoil, effect]
const unitMotionTable=[
 [
  ['Копейный выпад','step','thrust',270,3,7,.54,4,'steel'],
  ['Арбалетный выстрел','step','crossbow',235,2,3,.18,5,'bolt'],
  ['Удар паладина','heavy','slash',350,4,-18,.48,3,'gold'],
  ['Соколиный бросок','flight','dive',300,24,16,.68,5,'wind'],
  ['Световой посох','float','cast',365,7,5,.24,3,'gold'],
  ['Львиный удар','rush','maul',390,18,-15,.64,3,'gold'],
  ['Бросок грифона','flight','dive',320,22,12,.62,5,'steel']
 ],
 [
  ['Теневой клинок','step','slash',285,4,-24,.52,5,'shadow'],
  ['Лунное заклятие','float','cast',345,8,7,.24,3,'moon'],
  ['Призрачное касание','float','phase',325,10,5,.65,2,'shadow'],
  ['Вороний бросок','flight','dive',245,28,21,.72,7,'moon'],
  ['Похищение сна','float','cast',385,12,-7,.21,2,'shadow'],
  ['Звёздный обвал','float','cast',420,12,-10,.45,2,'moon'],
  ['Рывок лунной змеи','slither','lunge',255,5,-12,.72,4,'moon']
 ],
 [
  ['Удар лозой','step','whip',285,5,-13,.48,6,'leaf'],
  ['Лесная стрела','step','bow',290,3,6,.22,6,'leaf'],
  ['Кошачий прыжок','pounce','pounce',245,12,17,.75,7,'leaf'],
  ['Пикирование совы','flight','dive',270,32,12,.7,5,'wind'],
  ['Шипы терновника','root','cast',375,4,-4,.23,2,'thorn'],
  ['Дыхание дракона','flight','breath',410,23,9,.48,3,'leaf'],
  ['Удар древня','heavy','slam',440,3,-14,.42,2,'leaf']
 ],
 [
  ['Удар щитом','heavy','bash',315,2,9,.47,2,'steel'],
  ['Громовой выстрел','heavy','crossbow',310,1,3,.14,9,'spark'],
  ['Молотобоец','heavy','slam',395,3,-25,.52,2,'spark'],
  ['Горное пикирование','flight','dive',320,22,18,.59,3,'wind'],
  ['Алхимический сосуд','step','throw',335,4,-19,.28,4,'acid'],
  ['Удар титана','heavy','slam',445,2,-33,.51,1,'stone'],
  ['Медный таран','rush','bash',350,2,10,.73,1,'spark']
 ],
 [
  ['Удар саламандры','slither','whip',260,4,14,.58,6,'ember'],
  ['Огненный залп','step','breath',305,5,4,.27,7,'ember'],
  ['Бешеный размах','rush','slash',240,6,-29,.66,6,'ember'],
  ['Огненное пикирование','flight','dive',280,29,25,.75,4,'ember'],
  ['Жало пепла','flight','thrust',260,18,11,.33,5,'acid'],
  ['Лавовый разлом','heavy','slam',430,5,-28,.50,1,'lava'],
  ['Рывок виверны','flight','maul',350,18,20,.62,3,'ember']
 ],
 [
  ['Удар трезубцем','step','thrust',290,5,13,.58,4,'water'],
  ['Песнь сирены','float','cast',350,11,-4,.22,3,'pearl'],
  ['Скольжение ската','glide','phase',295,17,10,.65,4,'water'],
  ['Рывок крылатки','flight','dive',305,20,-14,.64,5,'water'],
  ['Укус медузы','float','whip',345,12,19,.32,4,'acid'],
  ['Удар щупалец','heavy','maul',435,7,-22,.57,1,'pearl'],
  ['Хвост левиафана','slither','whip',390,5,-26,.6,2,'water']
 ]
];
const motionEffectColors={steel:'#dbcab0',bolt:'#efdbac',gold:'#f9d078',wind:'#c2d5db',shadow:'#a68bbf',moon:'#b6c4f6',leaf:'#b5cf89',thorn:'#8cbd68',spark:'#ffbf78',acid:'#c7df75',stone:'#b5a995',ember:'#f9a35a',lava:'#fb7043',water:'#80cedf',pearl:'#bddce1'};
function unitMotionProfile(u){
 const code=typeof u==='number'?u:u?.code;
 const s=code!=null&&Number.isInteger(code)&&code>=0&&code<84?species(code):species(u?.kind==='hunter'?1:enlistCode(3,3));
 const [label,travel,attack,duration,lift,swing,reach,recoil,effect]=unitMotionTable[s.race][s.tier-1];
 return {label,travel,attack,duration,lift,swing,reach,recoil,effect,color:motionEffectColors[effect],race:s.race,tier:s.tier,veteran:s.veteran};
}
const motionTransform=(x=0,y=0,rot=0,sx=1,sy=sx)=>'translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px) rotate('+rot.toFixed(2)+'deg) scale('+sx.toFixed(3)+','+sy.toFixed(3)+')';
function unitMotionSequence(u,action,dx=0,dy=0){
 const p=unitMotionProfile(u),sign=dx<0?-1:1,lift=p.lift,rot=p.swing*sign;
 const t=(x=0,y=0,r=0,sx=1,sy=sx,extra={})=>({...extra,transform:motionTransform(x,y,r,sx,sy)});
 const neutral=t();
 if(action==='march'){
  const flight=['flight','glide','float'].includes(p.travel),heavy=p.travel==='heavy'||p.travel==='root',bounce=p.travel==='pounce'?Math.max(9,lift):flight?lift:heavy?1:Math.min(7,lift);
  const mid=t(dx*.49,dy*.49-bounce,flight?rot*.22:p.travel==='slither'?rot*.22:rot*.10,heavy?1.025:1.04,heavy?.98:1.02);
  const frames=[neutral,t(dx*.19,dy*.19-(heavy?0:bounce*.43),-rot*.12,1,heavy?.98:1),mid,t(dx*.81,dy*.81-bounce*.34,rot*.08),t(dx,dy)];
  return {frames,duration:Math.min(360,Math.round(p.duration*.60)+(flight?70:heavy?38:0))};
 }
 if(action==='guard')return {frames:[neutral,t(0,Math.max(2,Math.min(lift*.35,5)),-rot*.18,1.04,.91),neutral],duration:Math.round(p.duration*.62)};
 if(action==='hit')return {frames:[neutral,t(sign*p.recoil,Math.min(5,lift*.22),rot*.19,.98,.95),neutral],duration:Math.round(125+p.duration*.32)};
 if(action==='fallen')return {frames:[neutral,t(sign*p.recoil,4,sign*(14+Math.abs(rot)*.6),.96,.97,{opacity:.78}),t(sign*p.recoil*.7,10,sign*24,.80,.72,{opacity:0})],duration:Math.round(180+p.duration*.45)};
 const shot=action==='shoot'||action==='cast',kind=action==='cast'?'cast':p.attack;
 const reach=shot?0:Math.min(.73,p.reach),ax=dx*reach,ay=dy*reach;
 const wind=t(-sign*Math.min(9,3+Math.abs(rot)*.12),Math.min(3,lift*.17),-rot*.55,.95,1.04);
 let frames;
 switch(kind){
  case 'thrust':case 'lunge':frames=[neutral,wind,t(ax,ay-Math.min(4,lift),rot*.55,1.05,.98),t(ax*.50,ay*.5,rot*.25),neutral];break;
  case 'slash':case 'whip':frames=[neutral,t(-sign*4,-Math.min(lift,10),-rot,1.02,1.05),t(ax,ay,rot,1.06,.96),neutral];break;
  case 'slam':case 'bash':frames=[neutral,t(-sign*3,-Math.min(lift+5,16),-rot*.8,.97,1.08),t(ax,ay+3,rot,.99,.88),t(ax*.6,ay,rot*.2,1.06,.97),neutral];break;
  case 'pounce':case 'dive':case 'maul':frames=[neutral,t(-sign*3,3,-rot*.2,1.06,.87),t(ax*.65,ay*.65-Math.min(lift,27),-rot*.45,.98,1.08),t(ax,ay,rot*.53,1.08,.94),neutral];break;
  case 'phase':frames=[neutral,t(0,-lift*.4,rot*.22,.96,1.05,{opacity:.55}),t(ax,ay-lift*.45,-rot*.2,1.08,1.02,{opacity:.86}),neutral];break;
  case 'crossbow':case 'bow':frames=[neutral,t(-sign*3,-1,-rot*.5,.98,1.035),t(-sign*p.recoil,1,rot*.2,.96,.96),neutral];break;
  case 'throw':frames=[neutral,t(-sign*4,-lift,-rot*.7,.95,1.04),t(sign*5,1,rot*.55,1.07,.96),neutral];break;
  case 'breath':frames=[neutral,t(-sign*3,-lift*.35,-rot*.15,.96,1.04),t(shot?sign*4:ax,shot?-2:ay,rot*.2,1.12,.98),neutral];break;
  default:frames=[neutral,t(0,-Math.min(15,lift+5),-rot*.2,1.04,1.08,{filter:'brightness(1.13)'}),t(sign*2,-lift*.35,rot*.4,1.08,1.04,{filter:'brightness(1.23)'}),neutral];break;
 }
 return {frames,duration:shot?Math.round(p.duration*.68):p.duration};
}
function styleUnitMotion(cell,u){
 const p=unitMotionProfile(u);
 cell.dataset.motionKind=p.travel;cell.dataset.motionEffect=p.effect;
 cell.style.setProperty('--motion-color',p.color);
 cell.style.setProperty('--unit-idle-lift',Math.max(1,Math.min(5,p.lift*.2))+'px');
 cell.style.setProperty('--unit-idle-period',(2.15+p.duration/230).toFixed(2)+'s');
 return p;
}
async function animateUnitMotion(el,u,action,dx=0,dy=0,preview=false){
 const seq=unitMotionSequence(u,action,dx,dy);
 await battleAnimation(el,seq.frames,seq.duration,preview);
}
function unitMotionFlash(cell,u,kind='impact'){
 if(!cell||shortMotion())return;
 const p=unitMotionProfile(u),fx=document.createElement('span');
 fx.className='unit-motion-fx fx-'+kind+' fx-'+p.effect;fx.style.setProperty('--fx-color',p.color);
 fx.setAttribute('aria-hidden','true');cell.append(fx);
 const timer=setTimeout(()=>fx.remove?.(),480);
 return {fx,timer};
}
async function previewUnitMotion(card,code,action){
 if(!card||card.dataset.previewBusy==='true')return;
 const stage=card.querySelector('.beast-art'),art=stage?.querySelector('.battle-figure'),button=card.querySelector('.beast-preview');
 if(!art||!button)return;
 card.dataset.previewBusy='true';button.disabled=true;
 try{
  const p=unitMotionProfile(code);const move=action==='march',strike=action==='attack';
  stage.dataset.pose=move?'march':strike?(p.tier===2||p.tier===5?'shoot':'attack'):action;
  if(strike)unitMotionFlash(stage,code,'cast');
  if(move){const seq=unitMotionSequence(code,'march',28,0);await battleAnimation(art,[...seq.frames,...seq.frames.slice(0,-1).reverse()],seq.duration*2,true)}
  else{
   const ranged=strike&&[2,5].includes(p.tier);await animateUnitMotion(art,code,ranged?'shoot':action,strike?46:10,0,true);
   if(ranged&&!document.hidden&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
    const shot=document.createElement('span');shot.className='beast-projectile projectile-'+p.effect;shot.style.setProperty('--shot-color',p.color);stage.append(shot);
    try{await battleAnimation(shot,[{transform:'translateX(0)',opacity:1},{transform:'translateX(64px)',opacity:0}],240,true)}finally{shot.remove?.()}
   }
  }
 }finally{stage.dataset.pose='idle';button.disabled=false;card.dataset.previewBusy='false'}
}
