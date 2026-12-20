const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const dummy={onclick:null,onchange:null};
const context=vm.createContext({$:(id)=>dummy});
const people=fs.readFileSync('assets/peoples.js','utf8').split('const dwellings=')[0];
const art=fs.readdirSync('assets').filter(p=>p.startsWith('illustrations-')).map(p=>fs.readFileSync('assets/'+p,'utf8')).join('\n');
const code=[people,fs.readFileSync('assets/figures.js','utf8'),fs.readFileSync('assets/heritage.js','utf8'),art,fs.readFileSync('assets/army.js','utf8')].join('\n');
vm.runInContext(code,context);
const result=vm.runInContext('Array.from({length:84},(_,code)=>({name:species(code).name,race:species(code).race,tier:species(code).tier,svg:creature(code)}))',context);
const unique=new Set();
for(let i=0;i<result.length;i++){
 const unit=result[i],url=unit.svg.match(/href="(data:image\/webp;base64,[^"]+)/)?.[1];
 assert.ok(url,unit.name);
 const bytes=Buffer.from(url.split(',')[1],'base64');
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.ok(unit.svg.includes('unit-fallback'),unit.name);
 assert.equal(unit.svg.includes('veteran-insignia'),i>=42);
 if(i<42)unique.add(url);
}
assert.equal(unique.size,42);
vm.runInContext('delete globalThis.GEORGRAND_ART',context);
const missing=vm.runInContext('creature(0)',context);
assert.ok(missing.includes('assets/units-humans.webp'));assert.ok(missing.includes('unit-fallback'));
console.log('PASS 42 embedded illustrations, all 84 variants and missing-pack fallback');
