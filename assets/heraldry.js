// One heraldic identity per people. Ownership is independent of town architecture.
const HERALDRY=[
 {symbol:'♜',field:'#81581e',accent:'#f2ce75',name:'Золотая корона'},
 {symbol:'☾',field:'#4a3075',accent:'#e1baff',name:'Лунное знамя'},
 {symbol:'❧',field:'#285d37',accent:'#b5e693',name:'Лесной лист'},
 {symbol:'ᛟ',field:'#394c69',accent:'#c9d8e8',name:'Каменная руна'},
 {symbol:'✦',field:'#932e24',accent:'#ffb56c',name:'Огненная звезда'},
 {symbol:'≈',field:'#196b75',accent:'#a6e9e9',name:'Морские волны'}
];
const NEUTRAL_HERALDRY={symbol:'◇',field:'#565752',accent:'#ccc4a8',name:'Независимые земли'};
function heraldryKingdom(owner){
 if(owner&&typeof owner==='object')return owner;
 return kingdomById(owner)||(owner==='player'?playerKingdom():owner==='enemy'?state?.kingdoms?.find(k=>k.ai):null);
}
function kingdomFlagSpec(owner){
 const k=heraldryKingdom(owner);
 if(!k)return NEUTRAL_HERALDRY;
 return HERALDRY[riderRace(k)]||NEUTRAL_HERALDRY;
}
function makeHeraldicFlag(spec,name){
 const flag=document.createElement('span');flag.className='kingdom-flag';
 flag.dataset.emblem=spec.symbol;flag.style.setProperty('--flag-field',spec.field);flag.style.setProperty('--flag-accent',spec.accent);
 flag.title=(name||spec.name)+' · '+spec.name;
 const cloth=document.createElement('span');cloth.className='flag-cloth';cloth.textContent=spec.symbol;
 flag.append(cloth);flag.setAttribute('aria-hidden','true');return flag;
}
function makeKingdomFlag(owner){return makeHeraldicFlag(kingdomFlagSpec(owner),heraldryKingdom(owner)?.name)}
function placeKingdomFlag(container,owner){
 for(const child of [...(container.children||[])])if(child.classList?.contains('kingdom-flag'))child.remove();
 container.append(makeKingdomFlag(owner));
}

// The same standards are shown when selecting a people, before the world is created.
raceButtons.forEach((b,i)=>b.append(makeHeraldicFlag(HERALDRY[i],PEOPLES[i].name)));
