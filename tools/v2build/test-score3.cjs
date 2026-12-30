const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(__dirname+'/idle.js','utf8'),html=fs.readFileSync(__dirname+'/../../index.html','utf8');
assert(html.includes(src.trim()));assert(html.includes(fs.readFileSync(__dirname+'/splash.js','utf8').trim()));
const noop=()=>{},events=[],params=[],nodes=[],timers=[];
const param=(v=0)=>({value:v,cancelScheduledValues(){},setValueAtTime(v,t){this.value=v;params.push(['set',v,t])},setTargetAtTime(v,t,d){this.value=v;params.push(['target',v,t,d])},linearRampToValueAtTime(v,t){this.value=v;params.push(['linear',v,t])},exponentialRampToValueAtTime(v,t){this.value=v;params.push(['exp',v,t])}});
const node=kind=>{const n={kind,gain:param(),frequency:param(),Q:param(),delayTime:param(),detune:param(),pan:param(),threshold:param(),ratio:param(),connect(d){(this.to??=[]).push(d);return d},disconnect(){this.disconnected=true},start(t=0){events.push(['start',this.kind,t,this])},stop(t=0){events.push(['stop',this.kind,t,this])}};nodes.push(n);return n};
class AC{
 currentTime=0;sampleRate=8000;state='running';destination=node('dest');
 createGain(){return node('gain')}createDynamicsCompressor(){return node('compressor')}
 createDelay(){return node('delay')}createBiquadFilter(){return node('filter')}createConvolver(){return node('convolver')}
 createStereoPanner(){return node('panner')}createOscillator(){return node('oscillator')}
 createBufferSource(){return node('buffer')}createBuffer(c,n,r){return{duration:n/r,getChannelData:()=>new Float32Array(n)}}
 suspend(){this.state='suspended';return Promise.resolve()}resume(){this.state='running';return Promise.resolve()}
}
let lab=false,notice=true,hidden=false;
const doc={get hidden(){return hidden},body:{classList:{contains:n=>n==='lab-on'&&lab}},getElementById:id=>id==='mdWarn'&&notice?{}:null};
const o={LS:{get:()=>null},window:{AudioContext:AC},navigator:{},document:doc,introDone:false,ctx:null,timer:0,
 setTimeout:(fn,t)=>{timers.push([fn,t]);return 1},clearTimeout:noop,setInterval:()=>1,clearInterval:noop,cineStop:noop,isPlaying:()=>false,ring:noop,kick:0,Math,console};
vm.createContext(o);vm.runInContext(src.slice(0,src.indexOf("['pointerdown','keydown']")),o);
const run=code=>vm.runInContext(code,o);
// The original procedural lobby composition is part of the identity. Verify a seeded full
// 16-bar run against the saved hash from the previous user-approved scheduler.
const crypto=require('node:crypto');
function timeline(mode){
 let seed=42,events=[],math=Object.create(Math);
 math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2**32);
 const test={Math:math,window:{},IDLE:{mode,ac:{currentTime:0},live:true,step:0,next:0,off:0,stage:6,gapA:-1,gapB:-1,
  voices:Array.from({length:5},(_,i)=>[{frequency:{setTargetAtTime:(...p)=>events.push(['pad',i,...p])}}])},
  idleThump:(...a)=>events.push(['thump',...a]),idleTick:(...a)=>events.push(['tick',...a]),idleNote:(...a)=>events.push(['note',...a])};
 vm.createContext(test);
 vm.runInContext(src.slice(src.indexOf('const IBPM='),src.indexOf('function idleInit('))+'\n'+src.slice(src.indexOf('const IARP='),src.indexOf('// Title:'))+'\n'+src.slice(src.indexOf('function idleSched('),src.indexOf('// 인트로용')),test);
 for(let k=0;k<16*16;k++){test.IDLE.ac.currentTime=k*60/88/4;test.IDLE.next=test.IDLE.ac.currentTime+.10;test.idleSched()}
 return events
}
const lobby=timeline('idle'),menu=timeline('menu');
assert.equal(crypto.createHash('sha256').update(JSON.stringify(lobby)).digest('hex'),'2c8baab9b0993085988b69d66e8f28ed86d1e60575237d87d2efe174320d6e46');
assert.deepEqual(menu.filter(e=>e[0]==='pad'),lobby.filter(e=>e[0]==='pad'));
assert(menu.every(e=>e[0]==='pad'||e[0]==='note'));
const notes=menu.filter(e=>e[0]==='note');assert(notes.length<lobby.filter(e=>e[0]==='note').length/2);
assert(notes.every(e=>e[3]===.020&&e[4]===.37));
console.log('PASS exact original lobby composition and subdued title with identical chord events');
// Notice, real menu startup, complete playback including the first pad, fade, pause and restore.
run('idleMenu(true)');assert(!run('IDLE.live'));notice=false;run('idleUpdate()');assert(run('IDLE.live&&IDLE.mode==="menu"&&IDLE.menuProfile'));
assert.equal(run('IDLE.step'),0);assert(run('IDLE.next>0.08'));
const before=events.length;run('idleSched();IDLE.ac.currentTime=.6;idleSched()');assert(events.slice(before).some(e=>e[0]==='start'&&e[1]==='oscillator'));
const oldBus=run('IDLE.out');assert.equal(run('IDLE.padG.gain.value'),.038);
run('idleMenu(false)');assert(!run('IDLE.live'));assert.equal(oldBus.gain.value,0);
run('idleIntroStart(false)');assert(run('IDLE.live&&IDLE.mode==="intro"&&!IDLE.menuProfile'));assert(run('IDLE.padG.gain.value>0'));
run('idleIntroEnd()');assert(run('IDLE.mode==="idle"&&!IDLE.menuProfile'));
o.introDone=true;lab=true;run('idleUpdate()');assert(!run('IDLE.live'));
lab=false;run('idleUpdate()');assert(run('IDLE.live&&IDLE.mode==="idle"&&!IDLE.menuProfile'));
o.ctx={};o.timer=1;run('idleUpdate()');assert(!run('IDLE.live'));
o.timer=0;run('idleUpdate()');assert(run('IDLE.live&&IDLE.mode==="idle"&&!IDLE.menuProfile'));
hidden=true;run('idleUpdate()');assert(!run('IDLE.live'));
hidden=false;run('idleUpdate()');run('IDLE.on=false;idleUpdate()');assert(!run('IDLE.live'));
console.log('PASS original music restored, notice, mute, boot, transport, basement and resume');
