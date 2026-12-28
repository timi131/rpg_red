const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const dummy={onclick:null,onchange:null};
const context=vm.createContext({$:(id)=>dummy,window:{georgrandLite:false}});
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
const crypto=require('node:crypto'),cities=new Set();
for(const name of ['humans','noctari','elves','dwarves','ignars','marids']){
 const bytes=fs.readFileSync('assets/city-'+name+'.webp');
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.equal(bytes.subarray(12,16).toString(),'VP8X');
 assert.equal(bytes.readUIntLE(24,3)+1,768);
 assert.equal(bytes.readUIntLE(27,3)+1,768);
 assert.ok(bytes[20]&0x10,'transparent city sprites');
 cities.add(crypto.createHash('sha256').update(bytes).digest('hex'));
}
assert.equal(cities.size,6);
console.log('PASS six distinct transparent 3×3 building atlases');
for(const name of ['resources','world']){
 const bytes=fs.readFileSync('assets/map-'+name+'.webp');
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.equal(bytes.subarray(12,16).toString(),'VP8X');
 assert.equal(bytes.readUIntLE(24,3)+1,768);
 assert.equal(bytes.readUIntLE(27,3)+1,768);
 assert.ok(bytes[20]&0x10,'transparent map sprites');
}
console.log('PASS two transparent 3×3 map object atlases');
const riders=new Set();
for(const name of ['east','south','north']){
 const bytes=fs.readFileSync('assets/riders-'+name+'.webp');
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.equal(bytes.subarray(12,16).toString(),'VP8X');
 assert.equal(bytes.readUIntLE(24,3)+1,768);
 assert.equal(bytes.readUIntLE(27,3)+1,768);
 assert.ok(bytes[20]&0x10,'transparent rider sprite atlas');
 riders.add(crypto.createHash('sha256').update(bytes).digest('hex'));
}
assert.equal(riders.size,3);
console.log('PASS three distinct directional rider atlases');
for(const [name,size,alpha] of [['materials',960,false],['wilderness',768,true],['campaign',1026,true],['relief',1026,true]]){
 const bytes=fs.readFileSync('assets/terrain-'+name+'.webp');assert.equal(bytes.subarray(0,4).toString(),'RIFF');assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 const tag=bytes.subarray(12,16).toString();
 if(tag==='VP8X'){assert.equal(bytes.readUIntLE(24,3)+1,size);assert.equal(bytes.readUIntLE(27,3)+1,size);assert.equal(!!(bytes[20]&0x10),alpha);}
 else {assert.equal(tag,'VP8 ');assert.equal(bytes.readUInt16LE(26)&0x3fff,size);assert.equal(bytes.readUInt16LE(28)&0x3fff,size);assert.equal(alpha,false);}
}
console.log('PASS detailed nine-cell terrain materials and wilderness atlas');
const pack=vm.createContext({});vm.runInContext(fs.readFileSync('assets/hero-portraits.js','utf8'),pack);
const portraits=Object.values(pack.GEORGRAND_PORTRAITS);
assert.equal(portraits.length,18);assert.equal(new Set(portraits).size,18);
for(const uri of portraits){assert.ok(uri.startsWith('data:image/jpeg;base64,'));assert.equal(Buffer.from(uri.split(',')[1],'base64').subarray(0,2).toString('hex'),'ffd8')}
const html=fs.readFileSync('index.html','utf8');
const menu=[...html.matchAll(/class="mode-art[^"]*"[^>]+src="(assets\/menu-[^"?]+\.jpg)(?:\?[^"]*)?"/g)];
assert.equal(menu.length,3);for(const [,file] of menu)assert.equal(fs.readFileSync(file).subarray(0,2).toString('hex'),'ffd8');
const css=fs.readFileSync('assets/style.css','utf8');
assert.ok(css.includes('url("menu-cover.jpg?v=4.8.0")'),'cover is relative to stylesheet, not assets/assets');
assert.equal(fs.readFileSync('assets/menu-cover.jpg').subarray(0,2).toString('hex'),'ffd8');
vm.runInContext('window.georgrandLite=true',context);
assert.ok(vm.runInContext('creature(0)',context).includes('assets/units-humans.webp'),'lite uses painted atlas, not only cartoon fallback');
console.log('PASS menu artwork, 18 portraits and low-memory unit art');
const battleAtlas=fs.readFileSync('assets/battle-biomes-4.9.jpg');
assert.equal(battleAtlas.subarray(0,2).toString('hex'),'ffd8');
assert.ok(css.includes('url("battle-biomes-4.9.jpg")'));
const score=fs.readFileSync('assets/score-crown.wav');assert.equal(score.subarray(0,4).toString(),'RIFF');assert.equal(score.subarray(8,12).toString(),'WAVE');
assert.equal(score.readUInt32LE(24),16000);assert.equal(score.readUInt32LE(40)/32000,32);
assert.ok(html.includes('id="musicVolume"')&&html.includes('id="effectsVolume"'));
console.log('PASS six battlefield backgrounds, 32-second audio asset and volume controls');
const capitals=fs.readFileSync('assets/capitals-5.0.png');
assert.equal(capitals.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
assert.equal(capitals.readUInt32BE(16),768);assert.equal(capitals.readUInt32BE(20),512);
assert.equal(capitals[25],6,'alpha channel retained');
assert.ok(css.includes('.map-art-sprite .map-capital-sheet{height:200%}'));
console.log('PASS six isometric capital sprites with alpha');

for(const p of ['infantry-motion-5.1.png','rider-motion-5.1.png']){
 const b=fs.readFileSync('assets/'+p);
 assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
 assert.equal(b.readUInt32BE(16),480);assert.equal(b.readUInt32BE(20),960);
 assert.equal(b[25],6);assert.ok(css.includes('url("'+p+'")'));
}
assert.ok(html.includes('id="battleMotion"')&&html.includes('id="motionToggle"'));
assert.equal(fs.readFileSync('launch-5.4.0.html','utf8'),html);
console.log('PASS two 18-frame transparent motion atlases and fast-motion controls');
assert.ok(html.includes('id="bestiaryMotionMode"'));
assert.ok(css.includes('.unit-motion-fx')&&css.includes('projectile-leaf')&&css.includes('.beast-preview'));
console.log('PASS creature motion gallery and material-specific effect styling');
for(const file of ['battle-terrain-5.3.jpg','battle-sieges-5.3.jpg']){
 const b=fs.readFileSync('assets/'+file);assert.equal(b.subarray(0,2).toString('hex'),'ffd8');assert.ok(css.includes('url("'+file+'")'));
}
const wallAtlas=fs.readFileSync('assets/battle-walls-5.3.png');
assert.equal(wallAtlas.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
assert.equal(wallAtlas.readUInt32BE(16),768);assert.equal(wallAtlas.readUInt32BE(20),512);assert.equal(wallAtlas[25],6);
assert.ok(css.includes('url("battle-walls-5.3.png")'));
assert.ok(html.includes('id="battleGridToggle"')&&html.includes('class="battle-legend"'));
console.log('PASS 5.3 six terrain and six siege panels, transparent structure atlas and tactical grid control');
for(const file of ['city-panorama-north-5.4.jpg','city-panorama-wild-5.4.jpg','city-panorama-coast-5.4.jpg']){
 const b=fs.readFileSync('assets/'+file);assert.equal(b.subarray(0,2).toString('hex'),'ffd8');assert.ok(css.includes('url("'+file+'")'));
}
const plots=fs.readFileSync('assets/city-plots-5.4.png');assert.equal(plots.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(plots.readUInt32BE(16),768);assert.equal(plots.readUInt32BE(20),512);assert.equal(plots[25],6);
assert.ok(css.includes('url("city-plots-5.4.png")')&&html.includes('id="citySceneMode"')&&html.includes('id="cityListMode"'));
console.log('PASS six city panorama panels, six transparent construction sites and scene/list controls');
