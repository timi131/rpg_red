// Startup feedback and compatibility helpers used before the game bundle.
(function(){
 var root=document.documentElement;
 var win=window;
 var ready=false,failure='';
 var search=win.location.search||'';
 var forcedLite=/(?:[?&])lite=1(?:&|$)/.test(search);
 var forcedFull=/(?:[?&])graphics=full(?:&|$)/.test(search);
 win.georgrandLite=forcedLite||(!forcedFull&&!!win.matchMedia&&win.matchMedia('(max-width: 760px), (max-width: 1000px) and (pointer: coarse)').matches);
 root.classList.toggle('gg-lite',win.georgrandLite);
 if(!('globalThis' in win))win.globalThis=win;
 function message(text,retry){
  var box=document.getElementById('startupStatus');
  if(!box)return;
  box.hidden=false;
  document.getElementById('startupMessage').textContent=text;
  document.getElementById('startupRetry').hidden=!retry;
 }
 function detail(error){
  return String(error&&(error.message||error)||'').slice(0,180);
 }
 win.georgrandBootError=function(error){
  if(ready)return;
  failure=failure||detail(error)||'Модуль игры не загрузился';
  root.classList.add('gg-boot-failed');
  message('Не удалось загрузить игру (4.4.2): '+failure+'. Сохранения не удаляются.',true);
 };
 win.georgrandReady=function(){
  ready=true;root.classList.add('gg-ready');root.classList.remove('gg-boot-failed');
  var box=document.getElementById('startupStatus');if(box)box.hidden=true;
  var switcher=document.getElementById('graphicsMode');if(switcher){switcher.href=win.georgrandLite?'play-4.4.2.html?graphics=full':'play-4.4.2.html?lite=1';switcher.textContent=win.georgrandLite?'Полная графика':'Облегчённый режим';}
  Array.prototype.forEach.call(document.querySelectorAll('[data-boot]'),function(b){b.disabled=false;});
 };
 win.addEventListener('error',function(event){if(!ready&&event.target===win)win.georgrandBootError(event.error||event.message);});
 win.addEventListener('unhandledrejection',function(event){if(!ready)win.georgrandBootError(event.reason);});
 win.addEventListener('DOMContentLoaded',function(){if(!ready)win.georgrandBootError(failure);});
 win.setTimeout(function(){if(!ready)win.georgrandBootError(failure);},8000);
 // iOS versions before 15.4/15.5 do not have these methods.
 if(!Array.prototype.at)Object.defineProperty(Array.prototype,'at',{value:function(i){i=Math.trunc(i)||0;if(i<0)i+=this.length;return this[i];},configurable:true,writable:true});
 if(!Object.hasOwn)Object.hasOwn=function(o,k){return Object.prototype.hasOwnProperty.call(o,k);};
 if(!String.prototype.replaceAll)Object.defineProperty(String.prototype,'replaceAll',{value:function(a,b){return this.split(a).join(b);},configurable:true,writable:true});
 if(win.HTMLElement&&!('inert' in win.HTMLElement.prototype))Object.defineProperty(win.HTMLElement.prototype,'inert',{get:function(){return this.hasAttribute('inert');},set:function(v){if(v)this.setAttribute('inert','');else this.removeAttribute('inert');}});
 // Keep older embedded WebKit dialogs functional rather than throwing on tap.
 var dialog=document.createElement('dialog');
 if(typeof dialog.showModal!=='function'){
  root.classList.add('gg-dialog-fallback');
  win.HTMLElement.prototype.showModal=function(){if(this.tagName==='DIALOG')this.setAttribute('open','');};
  win.HTMLElement.prototype.close=function(){if(this.tagName==='DIALOG'){this.removeAttribute('open');this.dispatchEvent(new Event('close'));}};
  if(!('open' in win.HTMLElement.prototype))Object.defineProperty(win.HTMLElement.prototype,'open',{get:function(){return this.hasAttribute('open');},set:function(v){if(v)this.setAttribute('open','');else this.removeAttribute('open');},configurable:true});
 }
})();
