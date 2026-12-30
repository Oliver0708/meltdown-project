const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8');
const code=src.slice(src.indexOf('function dreadCue25('),src.indexOf('// ───────── 소리 (어둡고 낮게, 밝은 멜로디 없음)'));
const events=[],node=()=>({gain:{value:0},frequency:{value:0},connect(o){events.push(['connect',o])},disconnect(){},start(t){events.push(['start',t])}});
const AC={currentTime:1,createBuffer:(ch,n,sr)=>({data:new Float32Array(n),getChannelData(){return this.data}}),createGain:node,createBiquadFilter:node,createBufferSource:node};
const FOLEY={},document={hidden:false},EN={x:13,z:25},P={x:1,z:2};
const run=new Function('AC','FOLEY','document','EN','P','events',`
let caught=false,ended=false;
const panner=(x,y,z,ref,roll,dest)=>{events.push(['pan',x,y,z,ref,roll,dest]);return {disconnect(){}}};
const caption16=(...a)=>events.push(['caption',...a]);
${code}
return {dreadCue25,playCue25,CUE25,spawnSignal25,solvedSignal25,stop:()=>caught=true};
`)(AC,FOLEY,document,EN,P,events);
const {dreadCue25,playCue25,CUE25}=run;
for(const [kind,end] of [['spawn',3.25],['see',1.3],['solve',1.85]]){
 let peak=0,rms=0,n=Math.ceil(end*16000);
 for(let i=0;i<n;i++){const a=dreadCue25(i/16000,kind);assert(Number.isFinite(a));peak=Math.max(peak,Math.abs(a));rms+=a*a}
 assert(peak>.17&&peak<.95);assert(Math.sqrt(rms/n)>.03);assert.equal(dreadCue25(end,kind),0);
 console.log('PASS signature cue',kind,'peak',peak.toFixed(3),'RMS',Math.sqrt(rms/n).toFixed(3))
}
run.spawnSignal25();assert.equal(events.filter(e=>e[0]==='start').length,1);assert(events.some(e=>e[0]==='pan'&&e[1]===13&&e[3]===25&&e[6]===FOLEY));
assert.equal(playCue25('spawn',0,0),false);AC.currentTime+=19;assert.equal(playCue25('spawn',13,25),true);
assert(playCue25('see',13,25));assert.equal(playCue25('see',13,25),false);
const before=events.filter(e=>e[0]==='pan').length;run.solvedSignal25();assert.equal(events.filter(e=>e[0]==='pan').length,before);
document.hidden=true;assert.equal(playCue25('solve',1,2),false);document.hidden=false;run.stop();assert.equal(playCue25('solve',1,2),false);
assert.equal(Object.keys(CUE25.buffers).length,3);
for(const start of ['function unlockDoor(){LOCK.unlocked=true;solvedSignal25()','ok(){this.done=true;solvedSignal25()','else{BX.dev=1;solvedSignal25()','E.drain=now();solvedSignal25()','E.solved=1;solvedSignal25()'])assert(src.includes(start),start);
console.log('PASS real position, cue cooldown, puzzle hooks, hidden tab and capture suppression');
