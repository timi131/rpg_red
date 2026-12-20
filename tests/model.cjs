const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const nodes={},mem={};
function mock(){return {style:{setProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false}},clientWidth:640,clientHeight:412,dataset:{},getContext(){return new Proxy({createRadialGradient(){return {addColorStop(){}}}},{get:(o,k)=>o[k]||(()=>{})})},options:[],children:[],append(x){this.children.push(x)},prepend(){},setAttribute(){},addEventListener(){},replaceChildren(){this.children=[]},getBoundingClientRect(){return {left:0,top:0}},querySelector(){return mock()},showModal(){},close(){}}}
const document={getElementById:id=>nodes[id]??=mock(),createElement:mock,createElementNS:mock,querySelector:mock,body:mock(),addEventListener(){}};
const paths=[...fs.readFileSync('index.html','utf8').matchAll(/src="(assets\/[^"?]+)\?/g)].map(m=>m[1]);
const ctx=vm.createContext({document,window:Object.assign(mock(),{matchMedia:()=>({matches:true})}),localStorage:{getItem:k=>mem[k],setItem:(k,v)=>mem[k]=v},Path2D:class{moveTo(){}lineTo(){}quadraticCurveTo(){}},performance:{now:()=>0},requestAnimationFrame:f=>f(999),setTimeout:f=>f(),confirm:()=>true,console,assert});
vm.runInContext(paths.map(p=>fs.readFileSync(p,'utf8')).join('\n'),ctx);
vm.runInContext(`
newGame();assert.equal(state.day,1);
const k=state.kingdoms.find(k=>k.ai);const before=enemyCell(k);for(let n=0;n<3&&!battle;n++)endDay();console.log('AI:',before,k.cell);assert.notEqual(before,k.cell);
battle=null;townData(getNode(k.capitalId)).level.wall=1;startBattle(k.capitalId);assert.equal(battle.siege.walls.length,5);fireCatapult();assert.equal(battle.siege.walls.includes(24),false);battle=null;
newGame();assert.equal(setupSeats(),true);nextSeat();assert.equal(state.seat,1);nextSeat();assert.equal(state.day,2);
newGame();$('worldSize').value='huge';$('worldType').value='continent';generateWorld();assert.equal(GRID_COLS*GRID_ROWS,20736);assert.equal(mapTerrain[square(getNode('portal_b'))],'cave');console.log('map:',NODES.length);
newGame();setupSeats();console.log('SNAPSHOT_READY');`,ctx);
fs.writeFileSync('/tmp/georgrand-snapshot.json',vm.runInContext('JSON.stringify(snapshot())',ctx));
console.log('PASS model checks');
