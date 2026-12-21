// Startup feedback and compatibility helpers used before the game bundle.
(function(){
 var root=document.documentElement;
 var win=window;
 var ready=false,failed=false;
 function message(text,retry){
  var box=document.getElementById('startupStatus');
  if(!box)return;
  box.hidden=false;
  document.getElementById('startupMessage').textContent=text;
  document.getElementById('startupRetry').hidden=!retry;
 }
 win.georgrandBootError=function(){
  if(ready||failed)return;failed=true;root.classList.add('gg-boot-failed');
  message('Не удалось запустить игру. Попробуй обновить страницу. Сохранения не удаляются.',true);
 };
 win.georgrandReady=function(){
  ready=true;root.classList.add('gg-ready');root.classList.remove('gg-boot-failed');
  var box=document.getElementById('startupStatus');if(box)box.hidden=true;
  Array.prototype.forEach.call(document.querySelectorAll('[data-boot]'),function(b){b.disabled=false;});
 };
 win.addEventListener('error',function(event){if(!ready&&event.target===win)win.georgrandBootError();});
 win.addEventListener('DOMContentLoaded',function(){if(!ready)win.georgrandBootError();});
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
