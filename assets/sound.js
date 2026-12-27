let soundContext=null,score=null,musicGain=null,soundOn=false;
function soundPreference(key,fallback){
 try{const raw=localStorage.getItem('gg.audio.'+key);if(raw==null)return fallback;const n=Number(raw);return Number.isFinite(n)?Math.max(0,Math.min(100,n)):fallback}catch(e){return fallback}
}
let musicVolume=soundPreference('music',35),effectsVolume=soundPreference('effects',60);
function setSoundVolume(key,value){
 let n=Number(value);if(!Number.isFinite(n))return;n=Math.max(0,Math.min(100,n));
 if(key==='music'){musicVolume=n;if(musicGain)musicGain.gain.value=n/100;else if(score)score.volume=n/100}else effectsVolume=n;
 try{localStorage.setItem('gg.audio.'+key,String(n))}catch(e){}
}
function updateSoundControls(){
 for(const id of ['soundToggle','menuSound']){const b=$(id);if(!b)continue;b.textContent='Звук: '+(soundOn?'вкл.':'выкл.');b.setAttribute('aria-pressed',String(soundOn))}
}
function tone(freq,duration,volume=.05,kind='sine',offset=0){
 if(!soundOn||!soundContext||soundContext.state!=='running'||!effectsVolume)return;
 try{
 const osc=soundContext.createOscillator(),gain=soundContext.createGain(),t=soundContext.currentTime+offset;
 osc.type=kind;osc.frequency.value=freq;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(Math.max(.0002,volume*effectsVolume/100),t+.03);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);osc.connect(gain);gain.connect(soundContext.destination);osc.start(t);osc.stop(t+duration+.01);
 }catch(e){}
}
function toggleGameSound(){
 if(soundOn){soundOn=false;score?.pause();soundContext?.suspend()?.catch(()=>{});updateSoundControls();return}
 try{
 const Context=window.AudioContext||window.webkitAudioContext;
 if(Context&&!soundContext)soundContext=new Context();
 soundContext?.resume()?.catch(()=>{});
 if(!score){
  score=new Audio('assets/score-crown.wav?v=4.9.0');score.loop=true;score.preload='none';
  if(soundContext){try{const source=soundContext.createMediaElementSource(score);musicGain=soundContext.createGain();source.connect(musicGain);musicGain.connect(soundContext.destination)}catch(e){musicGain=null}}
 }
 if(musicGain)musicGain.gain.value=musicVolume/100;else score.volume=musicVolume/100;
 soundOn=true;updateSoundControls();
 score.play().catch(()=>{if(soundOn){soundOn=false;updateSoundControls();showToast('Не удалось включить музыку. Попробуйте ещё раз.')}});
 }catch(e){soundOn=false;updateSoundControls();showToast('Звук недоступен')}
}
for(const id of ['soundToggle','menuSound'])if($(id))$(id).onclick=toggleGameSound;
for(const [id,key,value] of [['musicVolume','music',musicVolume],['effectsVolume','effects',effectsVolume]])if($(id)){$(id).value=value;$(id).oninput=e=>setSoundVolume(key,e.target.value)}
document.addEventListener('visibilitychange',()=>{
 if(!soundOn)return;
 if(document.hidden){score?.pause();soundContext?.suspend()?.catch(()=>{})}
 else{soundContext?.resume()?.catch(()=>{});score?.play()?.catch(()=>{})}
});
function combatSound(spell=false){tone(spell?523:110,.3,.06,spell?'sine':'triangle');tone(spell?784:82,.24,.035,'triangle',.08)}
