const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const dummy={onclick:null,onchange:null};
const context=vm.createContext({$:(id)=>dummy,PEOPLES:[]});
const people=fs.readFileSync('assets/peoples.js','utf8').split('const dwellings=')[0];
const army=fs.readFileSync('assets/army.js','utf8');
vm.runInContext(people+'\n'+army,context);
const result=vm.runInContext('Array.from({length:84},(_,code)=>({name:species(code).name,race:species(code).race,tier:species(code).tier,svg:creature(code)}))',context);
const unique=new Set();
for(let i=0;i<result.length;i++){
 const unit=result[i],url=unit.svg.match(/href="([^"?]+)/)?.[1];
 assert.ok(url&&fs.existsSync(url),unit.name);
 const box=unit.svg.match(/viewBox="(\d+) (\d+) 256 256"/);
 assert.ok(box,unit.name);
 assert.equal(Number(box[1]),(unit.tier-1)%4*256);
 assert.equal(Number(box[2]),Math.floor((unit.tier-1)/4)*256);
 assert.equal(unit.svg.includes('veteran-insignia'),i>=42);
 if(i<42)unique.add(url+':'+box[0]);
}
assert.equal(unique.size,42);
console.log('PASS 42 separate sprite positions, all 84 variants and asset paths');
