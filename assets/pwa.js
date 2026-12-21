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
