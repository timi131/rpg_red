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
 const atMap=()=>$('mapPanel').scrollIntoView({block:'start',behavior:'auto'});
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
 layout();
 if(media.addEventListener)media.addEventListener('change',layout);else media.addListener(layout);
 const quick=$('mobileQuick'),quickButton=$('mobileQuickAction'),quickTitle=$('mobileQuickTitle');
 const findAction=()=>[...$('actionButtons').querySelectorAll('button')].find(b=>!b.disabled&&b.classList.contains('primary')&&b.textContent.trim()!=='Открыть город')||[...$('actionButtons').querySelectorAll('button')].find(b=>!b.disabled&&b.classList.contains('danger'));
 function refreshQuick(){
  const source=findAction();quick.hidden=!source;
  if(source){quickButton.textContent=source.textContent;quickTitle.textContent=$('actionTitle').textContent}
 }
 quickButton.onclick=()=>findAction()?.click();
 new MutationObserver(refreshQuick).observe($('actionButtons'),{childList:true,subtree:true,attributes:true,characterData:true});
 new MutationObserver(refreshQuick).observe($('actionTitle'),{childList:true,characterData:true,subtree:true});
 refreshQuick();
 function setupLayout(){
  $('heroSelect').classList.toggle('setup-active',!$('startSetup').hidden);
 }
 new MutationObserver(setupLayout).observe($('startSetup'),{attributes:true,attributeFilter:['hidden']});
 setupLayout();
 $('setupBack').addEventListener('click',()=>{if(media.matches)window.scrollTo(0,0)});
 let previousActive=$('gameScreen').classList.contains('active');
 new MutationObserver(()=>{
  const active=$('gameScreen').classList.contains('active');
  if(active&&!previousActive&&media.matches)window.scrollTo(0,0);
  previousActive=active;
 }).observe($('gameScreen'),{attributes:true,attributeFilter:['class']});
 $('locate').addEventListener('click',()=>{if(media.matches)atMap()});
 tasks.onclick=()=>{
  const visible=['tutorialPanel','storyPanel','campaignObjective'].map($).find(el=>!el.hidden);
  (visible||$('side')).scrollIntoView({block:'start',behavior:'auto'});
 };
 // Building controls have their own section under the illustration. A tap
 // should reveal the actual construction/recruitment buttons immediately.
 $('townView').addEventListener('click',e=>{
  if(media.matches&&e.target.closest('.city-site'))document.querySelector('.townBody').scrollIntoView({block:'nearest',behavior:'auto'});
 });
})();

// An optional installation helper. The game never waits for a service worker.
(function(){
 if(typeof window==='undefined'||typeof navigator==='undefined')return;
 try{
  var help=document.getElementById('installHelp'),button=document.getElementById('nativeInstall'),status=document.getElementById('offlineStatus');
  if(!help||!button||!status)return;
  var standalone=navigator.standalone===true||!!(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches);
  if(standalone)help.hidden=true;
  var prompt=null;
  window.addEventListener('beforeinstallprompt',function(event){
   event.preventDefault();prompt=event;button.hidden=false;
  });
  button.addEventListener('click',function(){
   if(!prompt)return;var event=prompt;prompt=null;button.hidden=true;
   try{event.prompt();}catch(e){button.hidden=false;}
  });
  window.addEventListener('appinstalled',function(){help.hidden=true});
  if('serviceWorker' in navigator&&window.isSecureContext){
   navigator.serviceWorker.register('./service-worker.js',{scope:'./',updateViaCache:'none'}).then(function(){
    return navigator.serviceWorker.ready;
   }).then(function(){
    status.textContent='Основная игра доступна после первой загрузки и без сети.';
   }).catch(function(){status.textContent='Для первого запуска нужна сеть.';});
  }
 }catch(e){console.warn('Georgrand: installation is optional',e);}
})();

window.georgrandReady();
// GG_MODULE_END
