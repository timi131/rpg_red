// Official Heroes III formats, terrain and adventure object records.
// Format reference: HeroWO-js/h3m2json and VCMI's MapFormatH3M.
const h3mTerrainNames=['dirt','desert','grass','snow','swamp','rough','subterranean','lava','water','rock'];
const h3mByteLimit=16*1024*1024;

class H3mReader{
 constructor(bytes){
  this.bytes=bytes;
  this.view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  this.offset=0;
 }
 skip(length){
  if(this.offset+length>this.bytes.length)throw Error('Файл .h3m обрывается.');
  const start=this.offset;
  this.offset+=length;
  return start;
 }
 u8(){return this.view.getUint8(this.skip(1))}
 u16(){return this.view.getUint16(this.skip(2),true)}
 u32(){return this.view.getUint32(this.skip(4),true)}
 string(){
  const length=this.u32(),start=this.skip(length);
  return this.bytes.subarray(start,start+length);
 }
 count(minimumRecordSize){
  const value=this.u32();
  if(value>Math.floor((this.bytes.length-this.offset)/minimumRecordSize))throw Error('Некорректное число записей в .h3m.');
  return value;
 }
}

function readH3mPlayer(reader,ab,sod){
 const canBeHuman=!!reader.u8(),canBeComputer=!!reader.u8();
 reader.skip(1+Number(sod)+(ab?2:1)+1); // Tactics, faction flags and random faction.
 let startingTown=null;
 if(reader.u8()){
  if(ab)reader.skip(2);
  // Match the anchor coordinates used by the JSON importer.
  startingTown={x:reader.u8()+2,y:reader.u8(),z:reader.u8()};
 }
 reader.skip(1); // Random hero flag.
 if(reader.u8()!==255){reader.skip(1);reader.string()}
 if(ab){
  reader.skip(1);
  const count=reader.count(5);
  for(let j=0;j<count;j++){reader.skip(1);reader.string()}
 }
 return canBeHuman||canBeComputer?{canBeHuman,startingTown}:null;
}

function skipH3mConditions(reader,ab){
 const victory=reader.u8(),identifierLength=ab?2:1;
 const victoryBytes=[identifierLength,identifierLength+4,5,5,3,3,3,3,0,0,4];
 if(victory!==255){
  if(victory>=victoryBytes.length)throw Error('Неизвестное условие победы в .h3m.');
  reader.skip(2+victoryBytes[victory]); // Normal victory and AI flags.
 }
 const loss=reader.u8();
 if(loss!==255){
  if(loss>2)throw Error('Неизвестное условие поражения в .h3m.');
  reader.skip(loss===2?2:3);
 }
 if(reader.u8())reader.skip(8); // Team assignments.
}

function skipH3mHeroOverrides(reader){
 if(reader.u8())reader.skip(4); // Experience.
 if(reader.u8())reader.skip(reader.count(2)*2); // Secondary skills.
 if(reader.u8()){
  reader.skip(19*2); // Equipped artifact slots.
  reader.skip(reader.u16()*2); // Backpack.
 }
 if(reader.u8())reader.string();
 reader.skip(1); // Gender.
 if(reader.u8())reader.skip(9); // Known spells.
 if(reader.u8())reader.skip(4); // Primary skills.
}

// Official object classes with no per-instance data after their coordinates.
const h3mEmptyObjects=new Set([
 0,1,2,3,4,7,8,9,10,11,12,13,14,15,21,22,23,27,28,29,30,31,32,
 35,37,38,39,40,41,43,44,45,46,47,48,49,50,51,52,55,56,57,58,60,
 61,63,64,78,80,82,86,94,95,96,97,99,100,101,102,103,104,105,106,107,
 108,109,110,111,112,212,213,221,222,223,224,225,226,227,228,229,230,231
]);
const h3mMonsters=[54,71,72,73,74,75,162,163,164];

function readH3mArmy(reader,ab){
 let count=0;
 for(let i=0;i<7;i++){
  const creature=ab?reader.u16():reader.u8(),quantity=reader.u16();
  if(creature!==(ab?65535:255))count+=quantity;
 }
 return count;
}
function readH3mGuards(reader,ab){
 if(!reader.u8())return 0;
 reader.string();
 const count=reader.u8()?readH3mArmy(reader,ab):0;
 reader.skip(4);
 return count;
}
function skipH3mTown(reader,ab,sod){
 if(ab)reader.skip(4);
 reader.skip(1);
 if(reader.u8())reader.string();
 if(reader.u8())readH3mArmy(reader,ab);
 reader.skip(1);
 reader.skip(reader.u8()?12:1);
 reader.skip(ab?18:9);
 const events=reader.count(82);
 for(let i=0;i<events;i++){reader.string();reader.string();reader.skip(sod?75:74)}
 reader.skip(sod?4:3);
}
function skipH3mHero(reader,ab,sod){
 reader.skip(ab?6:2);
 if(reader.u8())reader.string();
 if(!sod||reader.u8())reader.skip(4);
 if(reader.u8())reader.skip(1);
 if(reader.u8())reader.skip(reader.count(2)*2);
 if(reader.u8())readH3mArmy(reader,ab);
 reader.skip(1);
 if(reader.u8()){
  const length=ab?2:1;
  reader.skip((sod?19:18)*length);
  reader.skip(reader.u16()*length);
 }
 reader.skip(1);
 if(ab){
  if(reader.u8())reader.string();
  reader.skip(1);
  if(!sod)reader.skip(1);
  else{
   if(reader.u8())reader.skip(9);
   if(reader.u8())reader.skip(4);
  }
 }
 reader.skip(16);
}
function skipH3mQuest(reader){
 const type=reader.u8();
 if(!type)return true;
 if(type>9)return false;
 if(type===5||type===6)reader.skip(reader.u8()*(type===5?2:4));
 else reader.skip([0,4,4,4,4,0,0,28,1,1][type]);
 reader.skip(4);
 for(let i=0;i<3;i++)reader.string();
 return true;
}
function readH3mObjectData(reader,kind,subclass,ab,sod){
 if(h3mMonsters.includes(kind)){
  if(ab)reader.skip(4);
  const guard=reader.u16()||12;
  reader.skip(1);
  if(reader.u8()){reader.string();reader.skip(28+(ab?2:1))}
  reader.skip(4);
  return {guard,category:'neutral'};
 }
 if(kind===79||kind===76){
  const guard=readH3mGuards(reader,ab),quantity=reader.u32();
  reader.skip(4);
  return {guard,quantity,category:'resource'};
 }
 if(kind===53||kind===220){
  const ownership=reader.u32();
  if(kind===220||subclass===7){
   const resource=Array.from({length:7},(_,i)=>i).find(i=>ownership&(1<<i))??6;
   return {category:'mine',resource,guard:12};
  }
  return {category:'mine',resource:subclass,owner:ownership};
 }
 if(kind===33||kind===219){
  const owner=reader.u32(),guard=readH3mArmy(reader,ab);
  reader.skip(ab?9:8);
  return owner>=8&&guard?{guard,category:'neutral'}:null;
 }
 if(kind===98||kind===77){skipH3mTown(reader,ab,sod);return {}}
 if([34,62,70].includes(kind)){skipH3mHero(reader,ab,sod);return null}
 if([5,65,66,67,68,69,93].includes(kind)){
  readH3mGuards(reader,ab);
  if(kind===93)reader.skip(4);
  return null;
 }
 if(kind===6||kind===26){
  readH3mGuards(reader,ab);
  reader.skip(42);
  reader.skip(reader.u8()*2);
  reader.skip(reader.u8()*(ab?2:1));
  reader.skip(reader.u8());
  reader.skip(reader.u8()*(ab?4:3));
  reader.skip(kind===26?15:8);
  return null;
 }
 if(kind===215)return skipH3mQuest(reader)?null:undefined;
 if(kind===83){
  if(ab){if(!skipH3mQuest(reader))return undefined}
  else reader.skip(1);
  const reward=reader.u8();
  const bytes=[0,4,4,1,1,5,2,2,ab?2:1,1,ab?4:3][reward];
  if(bytes===undefined)return undefined;
  reader.skip(bytes+2);
  return null;
 }
 if(kind===214){reader.skip(1);if(reader.u8()===255)reader.skip(1);return null}
 if([216,217,218].includes(kind)){
  reader.skip(4);
  if(kind!==218&&!reader.u32())reader.skip(2);
  if(kind!==217)reader.skip(2);
  return null;
 }
 if(kind===59||kind===91){reader.string();reader.skip(4);return null}
 if([17,18,19,20,36,42,87,88,89,90].includes(kind)){reader.skip(4);return null}
 if(kind===81){reader.skip(8);return null}
 if(kind===113){if(ab)reader.skip(4);return null}
 if(h3mEmptyObjects.has(kind)||kind>=114&&kind<=211)return null;
 // Instance records have no length field. Stop instead of guessing the next offset.
 return undefined;
}
function readH3mObjects(reader,ab,sod){
 const templates=[];
 const templateCount=reader.count(46);
 for(let i=0;i<templateCount;i++){
  reader.string();
  reader.skip(6);
  const action=reader.bytes.subarray(reader.offset,reader.offset+6);
  reader.skip(10);
  const kind=reader.u32(),subclass=reader.u32();
  reader.skip(18);
  // Mask rows and bits are reversed relative to the bottom-right anchor.
  let dx=0,dy=0;
  findEntrance: for(let y=0;y<6;y++)for(let x=0;x<8;x++){
   if(action[5-y]&(1<<x)){dx=x;dy=y;break findEntrance}
  }
  templates.push({kind,subclass,dx,dy});
 }
 const objects=[],count=reader.count(12);
 for(let i=0;i<count;i++){
  const x=reader.u8(),y=reader.u8(),z=reader.u8(),template=templates[reader.u32()];
  if(!template)throw Error('Некорректный шаблон объекта в .h3m.');
  reader.skip(5);
  const {kind,subclass,dx,dy}=template;
  const details=readH3mObjectData(reader,kind,subclass,ab,sod);
  if(details===undefined)return {objects,incomplete:true};
  if(details&&z===0)objects.push({class:kind,subclass,x,y,z,index:i,dx,dy,...details});
 }
 return {objects,incomplete:false};
}

function readH3mSurface(bytes){
 const reader=new H3mReader(bytes);
 const format={14:'RoE',21:'AB',28:'SoD'}[reader.u32()];
 if(!format)throw Error('Поддерживаются карты Heroes III RoE, AB и SoD.');
 const ab=format!=='RoE',sod=format==='SoD';
 reader.skip(1); // Playable flag.
 const size=reader.u32(),twoLevels=!!reader.u8();
 if(![36,72,108,144].includes(size))throw Error('Неподдерживаемый размер карты .h3m.');
 const nameBytes=reader.string();
 let name;
 try{name=new TextDecoder('utf-8',{fatal:true}).decode(nameBytes)}
 catch{name=new TextDecoder('windows-1251').decode(nameBytes)}
 reader.string(); // Description.
 reader.skip(ab?2:1); // Difficulty and maximum hero level.
 const players=Array.from({length:8},()=>readH3mPlayer(reader,ab,sod)).filter(Boolean);
 skipH3mConditions(reader,ab);
 reader.skip(ab?20:16); // Allowed hero bitmask.
 if(ab)reader.skip(reader.count(1)); // Reserved campaign heroes.
 if(sod){
  const disposed=reader.u8();
  for(let i=0;i<disposed;i++){reader.skip(2);reader.string();reader.skip(1)}
 }
 reader.skip(31); // Reserved map options.
 if(ab)reader.skip(sod?18:17); // Banned artifacts.
 if(sod)reader.skip(13); // Banned spells and secondary skills.
 const rumors=reader.count(8);
 for(let i=0;i<rumors;i++){reader.string();reader.string()}
 if(sod)for(let i=0;i<156;i++)if(reader.u8())skipH3mHeroOverrides(reader);

 const cells=size*size,start=reader.skip(cells*7*(twoLevels?2:1));
 const overworldTiles=Array.from({length:cells},(_,i)=>{
  const at=start+i*7,terrain=h3mTerrainNames[bytes[at]],road=bytes[at+4];
  if(!terrain||road>3)throw Error('Некорректная клетка местности в .h3m.');
  return {terrain,road};
 });
 const {objects,incomplete}=readH3mObjects(reader,ab,sod);
 for(const {startingTown} of players){
  if(startingTown?.z===0&&!objects.some(obj=>[77,98].includes(obj.class)&&obj.x===startingTown.x&&obj.y===startingTown.y)){
   objects.push({class:98,...startingTown});
  }
 }
 return {_version:2,name,size,format,overworldTiles,players,objects,incomplete};
}

async function readH3mFile(file){
 if(file.size>h3mByteLimit)throw Error('Файл .h3m превышает 16 МБ.');
 const bytes=new Uint8Array(await file.arrayBuffer());
 if(bytes[0]!==31||bytes[1]!==139)return readH3mSurface(bytes);
 if(typeof DecompressionStream!=='function')throw Error('Для открытия сжатых карт .h3m нужен браузер с поддержкой gzip.');
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
 const chunks=[];
 let size=0;
 try{
  while(true){
   const {done,value}=await stream.read();
   if(done)break;
   size+=value.length;
   if(size>h3mByteLimit){
    await stream.cancel();
    throw Error('Распакованная карта превышает 16 МБ.');
   }
   chunks.push(value);
  }
 }finally{stream.releaseLock()}
 const unpacked=new Uint8Array(size);
 let offset=0;
 for(const chunk of chunks){unpacked.set(chunk,offset);offset+=chunk.length}
 return readH3mSurface(unpacked);
}
