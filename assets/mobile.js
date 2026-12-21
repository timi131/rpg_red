// Move the original controls so the same handlers, disabled states and labels
// work on both layouts. Restore their original positions on wider screens.
(()=>{
 if(typeof document.createComment!=="function")return;
 const media=window.matchMedia('(max-width: 760px), (max-width: 1000px) and (pointer: coarse)');
 const dock=$('mobileDock'),tasks=$('mobileTasks');
 const commands=['locate','capitalOpen','profileOpen','armyOpen','endDay'];
 const ids=[...commands,'actionBox'];
 const anchors=new Map(ids.map(id=>{
  const el=$(id),anchor=document.createComment('mobile: '+id);
  el.before(anchor);return [id,anchor];
 }));
 const atMap=()=>$('mapPanel').scrollIntoView({block:'start',behavior:'instant'});
 function layout(){
  dock.hidden=!media.matches;
  if(media.matches){
   commands.forEach(id=>dock.append($(id)));
   dock.insertBefore(tasks,$('endDay'));
   $('mapLegend').before($('actionBox'));
  }else{
   ids.forEach(id=>anchors.get(id).after($(id)));
  }
 }
 layout();media.addEventListener('change',layout);
 let previousActive=$('gameScreen').classList.contains('active');
 new MutationObserver(()=>{
  const active=$('gameScreen').classList.contains('active');
  if(active&&!previousActive&&media.matches)window.scrollTo(0,0);
  previousActive=active;
 }).observe($('gameScreen'),{attributes:true,attributeFilter:['class']});
 $('locate').addEventListener('click',()=>{if(media.matches)atMap()});
 tasks.onclick=()=>{
  const visible=['tutorialPanel','storyPanel','campaignObjective'].map($).find(el=>!el.hidden);
  (visible||$('side')).scrollIntoView({block:'start',behavior:'instant'});
 };
 // Building controls have their own section under the illustration. A tap
 // should reveal the actual construction/recruitment buttons immediately.
 $('townView').addEventListener('click',e=>{
  if(media.matches&&e.target.closest('.city-site'))document.querySelector('.townBody').scrollIntoView({block:'nearest',behavior:'instant'});
 });
})();
