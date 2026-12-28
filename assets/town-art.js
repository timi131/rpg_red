// Golden Vale, a layered vector stage. Each site grows independently.
function skyline(city){
 const race=city.race,p=PEOPLES[race];
 let seed=121+race*13;
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
 const group=(x,y,s,markup)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+markup+'</g>';
 const path=(d,color)=>'<path d="'+d+'" fill="'+color+'"/>';
 const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const banner='<path d="M0 0V-46" stroke="#68442e" stroke-width="3"/><path fill="#ae3530" d="M1-45Q17-51 36-41L26-36 37-26Q18-36 1-27Z"/><path fill="#ffdf78" d="M7-37l5-6 6 6-6 5Z"/>';
 function home(roof='#ad4a30',stone='#f4cb8a'){
  return rect(-35,-49,70,50,stone)+path('M-35-49H35V-39L-35-30Z','#c49463')+rect(14,-50,21,51,'#ae7454')+
   path(['M-44-45L-18-78H21L44-45Z','M-43-45Q-8-51 0-100Q13-54 44-45Z','M-46-45Q-34-90 31-89L22-77Q45-70 45-45Z','M-43-45V-62H-30V-74H27V-62H43V-45Z','M-42-45L-39-84 -18-67 0-94 21-68 38-80 43-45Z','M-42-45Q-48-69 1-88Q46-69 42-45Z'][race],roof)+
   rect(-39,-47,78,5,p.color)+rect(-15,-23,12,24,'#5c3734')+
   repeat(3,i=>rect(-29+24*i,-33,7,11,'#604136')+rect(-28+24*i,-31,4,7,'#ffdb72'));
 }
 function spire(h,c,flag=false){
  return rect(-19,-h,38,h,'#f2d3a2')+rect(3,-h,16,h,'#b68b6b')+
   rect(-22,-h,44,7,'#72505a')+rect(-21,-h-4,42,6,'#efbc7b')+
   group(0,-h,1,path(roofStyle(race),c))+
   repeat(Math.floor(h/31),i=>rect(-9,-h+14+i*29,7,14,'#463842')+rect(-8,-h+16+i*29,4,10,'#ffcd67'))+
   (flag?group(0,-h-54,.75,banner):'');
 }
 const tree=()=>'<path fill="#573e2e" d="M-3 0L0-45 4 0Z"/><path fill="#163f38" d="M-24-7L0-78 26-7Z"/><path fill="#326341" d="M-20-26L0-78 20-26Z"/><path fill="#728442" d="M-12-42L0-78 2-43Z"/>';
 let art=`<svg viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#447794"/><stop offset=".32" stop-color="#ffd896"/><stop offset=".52" stop-color="#ffb575"/></linearGradient>
 <linearGradient id="vale" x2=".1" y2="1"><stop stop-color="#c2b865"/><stop offset="1" stop-color="#386449"/></linearGradient>
 <radialGradient id="sun"><stop stop-color="#fffce1"/><stop offset="1" stop-color="#ffdb9100"/></radialGradient>
 </defs><rect width="1000" height="500" fill="url(#sky)"/>
 <circle cx="707" cy="95" r="176" fill="url(#sun)"/><circle cx="707" cy="95" r="41" fill="#fff4cd"/>
 <path d="M0 80Q56 44 85 63Q124 28 179 78L332 96H0ZM795 65Q849 20 910 42L1000 22V75Z" fill="#fff2ce78"/>
 <path fill="#998792" d="M0 91L60 114 175 38 320 141 403 67 549 139 625 110 701 167 825 79 871 105 920 53 1000 128V285H0Z"/>
 <path fill="#ffedce" d="M110 81L175 38 234 80 181 60 159 81 163 60ZM350 114L403 67 480 105 407 89 393 103 396 82ZM886 91L920 53 974 103 922 70Z"/>
 <path fill="#486777" d="M0 104L90 161 203 110 329 194 504 139 715 200 900 120 1000 88V300H0Z"/>
 ${backdrop(race)}
 <path d="M0 148L255 225 476 176 761 239 1000 127V381H0Z" fill="#315952"/>
 <path fill="url(#vale)" d="M0 203Q241 258 491 187Q644 224 1000 187V500H0Z"/>
 <path fill="#4c9093" stroke="#cac27e" stroke-width="7" d="M1000 310C663 352 1047 425 594 500H803C1085 421 817 382 1000 347"/>
 `;
 art+=repeat(85,()=>group(rnd()*1000,205+rnd()*54,.23+rnd()*.6,tree()));
 art+=repeat(39,()=>group(rnd()*950,234+rnd()*74,.28+rnd()*.43,home(rnd()>.5?'#8e3d29':'#486179')));
 art+=repeat(140,()=>rect(rnd()*1000,320+rnd()*179,2+rnd()*8,2,'#e3d87566'));
 for(const d of ['M505 196Q425 302 502 406L450 516','M141 300Q345 350 478 302T826 261','M276 211L329 323 187 429','M765 445L703 327 499 388']){
  art+='<path d="'+d+'" stroke="#91794c" stroke-width="21" fill="none"/><path d="'+d+'" stroke="#d7b376" stroke-width="15" fill="none"/>';
 }
 const teal=p.roof,red=p.color;
 const structures={
  elite:group(0,0,.78,citySilhouette(race))+group(0,0,1,home(teal,p.stone))+group(-42,-134,.84,creature(race*3+2).replace('<svg ','<svg width="100" height="100" ')),
  hall:citySilhouette(race)+group(0,-12,1,spire(105,teal,race===0))+group(-49,0,.86,spire(86,teal))+group(48,0,.89,spire(93,teal))+group(0,0,1.12,home(teal))+
   (city.level.hall>1?group(-81,4,.67,spire(105,teal,true))+group(81,4,.67,spire(105,teal,true)):''),
  inn:group(20,-7,1.12,home())+group(-28,0,.84,home())+rect(-37,-23,15,15,'#ffd672'),
  barracks:group(-16,0,1.25,home(teal))+group(42,0,.73,spire(65,red,true))+group(-59,0,.71,spire(65,red)),
  market:repeat(3,i=>group((i-1)*48,i===1?4:-12,.88,rect(-24,-32,48,32,'#8c492e')+repeat(6,k=>rect(-27+k*9,-48,9,21,k%2?'#eee0a5':'#bc4136'))+rect(-21,-20,42,10,'#efab3c'))),
  archery:group(-30,0,.8,spire(89,'#3a7654',true))+group(12,0,.8,home('#43794c'))+'<circle cx="44" cy="-28" r="21" fill="#fff1c7" stroke="#8d2e26" stroke-width="5"/><circle cx="44" cy="-28" r="9" fill="#bc403a"/>',
  guild:group(0,0,1,spire(113,'#614a87'))+group(-34,0,.68,spire(68,'#765591'))+group(33,0,.68,spire(68,'#765591'))+'<circle cx="0" cy="-169" r="10" fill="#9affff" stroke="#ffe9a4" stroke-width="4"/>',
  forge:rect(-42,-104,21,96,'#744638')+group(6,0,1.13,home('#563e44'))+path('M-16 0V-22Q-2-42 13-22V0Z','#ff8b31'),
  wall:rect(-142,-48,284,48,'#b6977a')+repeat(18,k=>rect(-142+k*16,-60,10,14,'#dac39b'))+group(-51,0,.9,spire(65,teal,true))+group(51,0,.9,spire(65,teal,true))+path('M-22 0V-33Q0-61 22-33V0Z','#392f30')
 };
 for(const [id,b] of Object.entries(SITES).sort((a,b)=>a[1].y-b[1].y)){
  const built=city.level[id];
  const plot='<path d="M-63-19L-25-37 64-28 59 3 -23 8Z" fill="#a78b59" stroke="#f5d791" stroke-width="3" stroke-dasharray="8 5"/>'+rect(-24,-18,51,7,'#654529')+rect(-12,-28,53,7,'#89592c');
  art+=group(b.x,b.y,1,'<ellipse cy="-4" rx="76" ry="15" fill="#172b275a"/>'+(built?structures[id]:plot));
 }
 art+=repeat(34,i=>group(i%2?rnd()*88:1000-rnd()*85,310+rnd()*210,.7+rnd(),tree()));
 return (art+'</svg>').replaceAll('#447794',p.sky).replaceAll('#386449',p.land).replaceAll('#f2d3a2',p.stone).replaceAll('#f4cb8a',p.stone).replaceAll('#c2b865',race?p.land:'#c2b865').replaceAll('#ffd896',race===1?'#855e9f':race===4?'#ec7542':'#ffd896').replaceAll('#ad4a30',p.roof);
}


// Illustrated city stage; art is decorative and never changes the town model.
const townArtRace=['humans','noctari','elves','dwarves','ignars','marids'];
const townArtSites=['hall','inn','barracks','archery','market','guild','forge','wall','elite'];
const townSceneOrder=['archery','hall','guild','barracks','inn','market','forge','wall','elite'];
const townSiteSymbols={hall:'♜',inn:'⚑',barracks:'⚔',archery:'➶',market:'⚖',guild:'✦',forge:'⚒',wall:'▰',elite:'♛'};
function townArtPath(race){return 'assets/city-'+townArtRace[race]+'.webp?v=3.5'}
// City presentation v5.4.0: state-derived scenery; no new game/save fields.
const cityPanoramaFiles=['city-panorama-north-5.4.jpg','city-panorama-wild-5.4.jpg','city-panorama-coast-5.4.jpg'];
const cityScenePositions={
 archery:[13,19,20,37],hall:[37,13,25,43],guild:[64,18,21,38],barracks:[86,20,21,38],
 inn:[10,56,20,39],market:[30,54,20,41],forge:[50,55,20,40],wall:[70,54,20,41],elite:[89,55,20,40]
};
const cityLivingSites={hall:'lantern',inn:'lantern',barracks:'lantern',market:'lantern',forge:'smoke',guild:'arcane',elite:'arcane'};
const cityImageCache=new Map();
let cityViewMode='scene',cityBuildFlash=null;
try{cityViewMode=localStorage.getItem('gg.city.view')==='list'?'list':'scene'}catch(e){}
function cityPanoramaSpec(race){return {file:cityPanoramaFiles[Math.floor(race/2)]||cityPanoramaFiles[0],row:race%2?100:0}}
function townSiteState(city,site,key,day,funds){
 const level=city.level[key]||0;
 const price=site.prices[level-(key==='hall'||key==='barracks'?1:0)];
 const needs=price?site.requires.filter(([id,n])=>(city.level[id]||0)<n):[];
 let status='complete';
 if(price)status=needs.length?'locked':city.built===day?'tomorrow':price.some((n,i)=>n>(funds[i]||0))?'poor':'ready';
 const label=level?'Ур. '+level+(status==='ready'?' · улучшить':''):({ready:'Построить',locked:'Нужны здания',tomorrow:'Завтра',poor:'Нет ресурсов',complete:'Свободно'}[status]);
 return {level,status,label};
}
function requestCityImage(file,view,flag){
 const existing=cityImageCache.get(file);
 if(existing){view.dataset[flag]=String(existing.state==='ready');if(existing.state==='loading')existing.listeners.push({view,flag});return}
 if(typeof Image==='undefined')return;
 const rec={state:'loading',listeners:[{view,flag}]};cityImageCache.set(file,rec);
 function finish(ok){
  rec.state=ok?'ready':'failed';
  for(const entry of rec.listeners){const e=entry.view;if(e.dataset[flag+'File']===file)e.dataset[flag]=String(ok)}
  rec.listeners.length=0;
 }
 try{const img=new Image();img.onload=()=>finish(!!img.naturalWidth&&!!img.naturalHeight);img.onerror=()=>finish(false);img.src='assets/'+file}catch(e){finish(false)}
}
function applyCityViewMode(){
 const view=$('townView'),scroll=$('townScroll');
 if(view)view.dataset.view=cityViewMode;
 if(scroll)scroll.dataset.view=cityViewMode;
 for(const [id,mode] of [['citySceneMode','scene'],['cityListMode','list']]){
  const el=$(id);if(el){el.setAttribute('aria-pressed',String(cityViewMode===mode));el.classList.toggle('active',cityViewMode===mode)}
 }
 if(cityViewMode==='list'&&scroll)scroll.scrollLeft=0;
}
function setCityViewMode(mode){
 if(mode!=='scene'&&mode!=='list')return;
 cityViewMode=mode;try{localStorage.setItem('gg.city.view',mode)}catch(e){}
 applyCityViewMode();
}
function selectCitySite(key){
 chooseSite(key);
 // The action panel is often below the panorama on vertical phone screens.
 if(window.matchMedia?.('(max-width: 720px)').matches)$('townSitePanel')?.scrollIntoView?.({block:'start',behavior:motionReduced()?'auto':'smooth'});
}
function citySiteButton(key,city,sites,selected,flash){
 const race=city.race,site=sites[key],st=townSiteState(city,site,key,state.day,[state.gold,state.wood,state.crystal]);
 const btn=document.createElement('button');btn.type='button';
 btn.className='city-site '+(st.level?'built':'unbuilt')+(key===selected?' selected':'')+(key==='hall'?' city-seat':'')+(flash===key?' new-building':'');
 btn.dataset.site=key;btn.dataset.level=String(st.level);btn.dataset.buildState=st.status;
 btn.setAttribute('aria-label',site.name+(st.level?' · уровень '+st.level:' · не построено')+' · '+st.label);
 btn.setAttribute('aria-pressed',String(key===selected));
 const slot=townArtSites.indexOf(key),[x,y,w,h]=cityScenePositions[key];
 btn.style.setProperty('--sprite-x',-(slot%3)*100+'%');btn.style.setProperty('--sprite-y',-Math.floor(slot/3)*100+'%');
 btn.style.setProperty('--site-x',x+'%');btn.style.setProperty('--site-y',y+'%');btn.style.setProperty('--site-w',w+'%');btn.style.setProperty('--site-h',h+'%');
 btn.style.setProperty('--plot-x',(race%3)*50+'%');btn.style.setProperty('--plot-y',Math.floor(race/3)*100+'%');
 btn.style.setProperty('--structure-scale',String(Math.min(1.15,1+(st.level-1)*.075)));
 const life=st.level&&cityLivingSites[key]?'<span class="city-life life-'+cityLivingSites[key]+'" aria-hidden="true"></span>':'';
 btn.innerHTML='<span class="city-building"><span class="city-building-symbol" aria-hidden="true">'+townSiteSymbols[key]+'</span><span class="city-building-sprite"><img class="start-illustration city-building-art" alt="" src="'+townArtPath(race)+'"></span><span class="city-plot" aria-hidden="true"></span>'+life+'</span><span class="city-site-label"><b>'+site.name+'</b><small>'+st.label+'</small></span>';
 btn.onclick=()=>selectCitySite(key);return btn;
}
function townStage(city,sites,selected){
 const race=city.race,p=PEOPLES[race],view=$('townView'),scroll=$('townScroll');
 // Selection alone does not recreate the picture, restart ambient effects, or lose pan.
 const sceneKey=JSON.stringify([managedCityId,race,state.day,city.built,state.gold,state.wood,state.crystal,townArtSites.map(id=>city.level[id]||0)]);
 if(view.dataset.sceneKey===sceneKey&&view.children[3]){
  for(const btn of view.children[3].children){const active=btn.dataset.site===selected;btn.classList.toggle('selected',active);btn.setAttribute('aria-pressed',String(active))}
  applyCityViewMode();return;
 }
 const oldCity=view.dataset.cityId,oldPan=scroll?.scrollLeft||0;
 view.replaceChildren();view.dataset.sceneKey=sceneKey;view.dataset.cityId=managedCityId||'';view.dataset.race=townArtRace[race];
 view.style.setProperty('--city-accent',p.color);view.style.setProperty('--city-ground',p.land);
 const spec=cityPanoramaSpec(race);
 view.dataset.panoramaReadyFile=spec.file;view.dataset.plotsReadyFile='city-plots-5.4.png';
 view.style.setProperty('--panorama-row',spec.row+'%');
 const background=document.createElement('div');background.className='city-panorama';background.setAttribute('aria-hidden','true');
 const fallback=document.createElement('img');fallback.className='start-illustration city-panorama-fallback';fallback.alt='';
 fallback.src='assets/start-'+townArtRace[race]+'.webp?v=3.3';background.append(fallback);
 const art=document.createElement('div');art.className='city-panorama-art';background.append(art);view.append(background);
 const shade=document.createElement('div');shade.className='city-shade';shade.setAttribute('aria-hidden','true');view.append(shade);
 const skylineInfo=document.createElement('div');skylineInfo.className='city-stage-info';
 const total=townArtSites.filter(id=>city.level[id]>0).length;
 skylineInfo.innerHTML='<span>'+p.theme+'</span><strong>Построено '+total+' из '+townArtSites.length+'</strong>';view.append(skylineInfo);
 const grid=document.createElement('div');grid.className='city-sites';view.append(grid);
 const flash=cityBuildFlash?.city===managedCityId?cityBuildFlash.site:null;
 for(const key of townSceneOrder)grid.append(citySiteButton(key,city,sites,selected,flash));
 if(flash)cityBuildFlash=null;
 const ambient=document.createElement('div');ambient.className='city-ambient';ambient.setAttribute('aria-hidden','true');
 ambient.innerHTML='<span class="city-drift"></span><span class="city-walker walker-near"></span><span class="city-walker walker-far"></span>';
 view.append(ambient);
 requestCityImage(spec.file,view,'panoramaReady');requestCityImage('city-plots-5.4.png',view,'plotsReady');
 applyCityViewMode();
 if(scroll&&cityViewMode==='scene')scroll.scrollLeft=oldCity===managedCityId?oldPan:0;
}
function registerCityViewControls(){
 $('citySceneMode').onclick=()=>setCityViewMode('scene');
 $('cityListMode').onclick=()=>setCityViewMode('list');
 applyCityViewMode();
}
