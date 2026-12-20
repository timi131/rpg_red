let soundContext=null,soundTimer=null,soundOn=false,melody=0;
function tone(freq,duration,volume=.05,kind='sine',offset=0){
 if(!soundOn||!soundContext)return;
 const osc=soundContext.createOscillator(),gain=soundContext.createGain(),t=soundContext.currentTime+offset;
 osc.type=kind;osc.frequency.value=freq;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.03);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);osc.connect(gain);gain.connect(soundContext.destination);osc.start(t);osc.stop(t+duration+.01);
}
function musicPhrase(){
 const notes=[196,293.66,261.63,220,174.61,261.63,293.66,196];
 const root=notes[melody++%notes.length];
 tone(root,.8,.025,'sine');tone(root*1.5,.7,.018,'triangle',.24);tone(root*2,.55,.014,'sine',.56);
}
$('soundToggle').onclick=async()=>{
 if(!soundOn){
  try{soundContext??=new AudioContext();await soundContext.resume();soundOn=true;musicPhrase();soundTimer=setInterval(musicPhrase,1200)}catch(e){showToast('Звук недоступен');return}
 }else{soundOn=false;clearInterval(soundTimer);soundContext.suspend()}
 $('soundToggle').textContent='Звук: '+(soundOn?'вкл.':'выкл.');$('soundToggle').setAttribute('aria-pressed',String(soundOn));
};
function combatSound(spell=false){tone(spell?523:110,.3,.06,spell?'sine':'triangle');tone(spell?784:82,.24,.035,'triangle',.08)}
