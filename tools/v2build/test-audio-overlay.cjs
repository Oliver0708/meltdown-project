const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=n=>fs.readFileSync(__dirname+'/'+n,'utf8'),root=fs.readFileSync(__dirname+'/../../index.html','utf8');
for(const n of ['audio_route.js','labgate.js','shift3.js','city_sfx.js','ctrlamb.js','idle.js'])assert(root.includes(read(n)),n);
class Context{
 constructor(state='running'){this.state=state;this.events={};this.resumes=0;this.suspends=0}
 addEventListener(k,f){this.events[k]=f}
 suspend(){this.suspends++;this.state='suspended';this.events.statechange?.();return Promise.resolve()}
 resume(){this.resumes++;this.state='running';this.events.statechange?.();return Promise.resolve()}
 close(){this.state='closed';this.events.statechange?.();return Promise.resolve()}
}
class Media{
 constructor(){this.paused=true;this.controls=false;this.plays=0;this.pauses=0}
 play(){this.paused=false;this.plays++;return Promise.resolve()}
 pause(){this.paused=true;this.pauses++}
}
const window={AudioContext:Context},events={},de={},timers=[];
const document={hidden:false,addEventListener:(k,f)=>de[k]=f,querySelectorAll:()=>[]};
const env={window,document,navigator:{userAgent:'desktop',platform:'Windows',mediaDevices:{addEventListener(){}}},HTMLMediaElement:Media,addEventListener:(k,f)=>events[k]=f,setTimeout:(f,ms)=>{timers.push(f);return timers.length},clearTimeout(){}};
vm.runInNewContext(read('audio_route.js'),env);
const ar=window.__mdAR,main=new window.AudioContext(),idle=new window.AudioContext(),city=new window.AudioContext(),ambience=new window.AudioContext(),prior=new window.AudioContext('suspended'),media=new Media();
(async()=>{
 await prior.suspend();await media.play();const token=ar.enterOverlay();
 assert(ar.overlay&&[main,idle,city,ambience,prior].every(c=>c.state==='suspended')&&media.paused);
 await city.resume();events.pointerdown();ar.heal('devicechange');timers.splice(0).forEach(f=>f());
 assert.equal(city.state,'suspended');assert.equal(city.resumes,0);
 const late=new window.AudioContext();assert.equal(late.state,'suspended');await late.resume();assert.equal(late.state,'suspended');
 const lock2=ar.enterOverlay();ar.leaveOverlay(token);assert(ar.overlay&&city.state==='suspended');
 document.hidden=true;de.visibilitychange();document.hidden=false;de.visibilitychange();assert(city.state==='suspended');
 ar.leaveOverlay(lock2);assert(!ar.overlay&&[main,idle,city,ambience,late].every(c=>c.state==='running'));
 assert(prior.state==='suspended'&&prior.resumes===0);assert(!media.paused);
 // Genuine parent background pause remains a separate condition.
 const lock3=ar.enterOverlay();document.hidden=true;de.visibilitychange();ar.leaveOverlay(lock3);assert(city.state==='suspended');
 document.hidden=false;de.visibilitychange();assert(city.state==='running');
 console.log('PASS city + control room + music + late contexts, blocked resume/heal, nested shift/lab locks, media and exact restore')
})().catch(e=>{console.error(e);process.exitCode=1})
