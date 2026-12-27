// Local map artwork. Seeded details stay fixed between turns.
function paintAtlas(){
 try{
  if(window.georgrandLite||typeof Path2D==='undefined')return paintLiteAtlas();
  if(paintMapAtlas()!==false)return true;
 }catch(e){console.warn('Georgrand: simplified terrain',e)}
 try{return paintLiteAtlas()}
 catch(e){$('atlas').dataset.key='';console.warn('Georgrand: terrain fallback',e);return false}
}
function layoutAtlas(){
 const box=$('mapCanvas');
 const b=mapBounds(),iso=isometricMap(),world=$('mapWorld');
 box.style.aspectRatio=b.w+'/'+b.h;
 box.classList.toggle('isometric',iso);
 world.classList.toggle('mini',mapZoom<.46);
 world.style.setProperty('--pin',Math.min(2.35,Math.max(.68,(mapZoom < .46 ? .78 : 1)/mapZoom)));
 const x=box.clientWidth-b.w*mapZoom,y=box.clientHeight-b.h*mapZoom;
 mapPanX=x>=0?x/2:Math.min(0,Math.max(x,mapPanX));
 mapPanY=y>=0?y/2:Math.min(0,Math.max(y,mapPanY));
 world.style.transform=iso?`matrix(${mapZoom},${mapZoom*.5},${-mapZoom},${mapZoom*.5},${mapPanX+WORLD_H*mapZoom},${mapPanY})`:`translate(${mapPanX}px,${mapPanY}px) scale(${mapZoom})`;
 $('mapZoomLabel').textContent=Math.round(mapZoom*100)+'%';
 $('mapPerspective').textContent=iso?'Вид 3/4':'Вид сверху';
 $('mapPerspective').setAttribute('aria-pressed',String(iso));$('mapPerspective').hidden=editorMode;
}
function centerHero(){
 const p=getNode(state.playerPos);if(!p)return;
 mapZoom=Math.max($('mapCanvas').clientWidth<560?(isometricMap()?.46:.54):(isometricMap()?.74:.645),mapFitScale());
 const focus=mapFocus(p);mapPanX=focus.x;mapPanY=focus.y;
 applyMapTransform();
}
$('locate').onclick=centerHero;
$('kingdomTab').onclick=()=>{renderDiplomacy();$('kingdomDialog').showModal()};
$('closeKingdoms').onclick=()=>$('kingdomDialog').close();
$('resume').onclick=loadGame;
$('mapHelp').onclick=()=>$('guide').showModal();
$('closeGuide').onclick=()=>$('guide').close();
document.addEventListener('click',e=>{
 const menu=$('menu');
 if(!menu.contains(e.target)||e.target.closest('button'))menu.open=false;
});

$('exitEditor').onclick=toggleEditor;

