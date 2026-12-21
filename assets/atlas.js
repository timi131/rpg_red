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
 box.style.aspectRatio=WORLD_W+'/'+WORLD_H;
 $('mapWorld').classList.toggle('mini',mapZoom<.58);
 $('mapWorld').style.setProperty('--pin',Math.min(2.35,Math.max(.68,(mapZoom < .58 ? .78 : 1)/mapZoom)));
 const x=box.clientWidth-WORLD_W*mapZoom,y=box.clientHeight-WORLD_H*mapZoom;
 mapPanX=x>=0?x/2:Math.min(0,Math.max(x,mapPanX));
 mapPanY=y>=0?y/2:Math.min(0,Math.max(y,mapPanY));
}
function centerHero(){
 const p=getNode(state.playerPos);if(!p)return;
 mapZoom=Math.max($('mapCanvas').clientWidth<560?.54:.645,Math.min($('mapCanvas').clientWidth/WORLD_W,$('mapCanvas').clientHeight/WORLD_H));
 mapPanX=$('mapCanvas').clientWidth/2-p.x*WORLD_W/100*mapZoom;
 mapPanY=$('mapCanvas').clientHeight/2-p.y*WORLD_H/100*mapZoom;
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

