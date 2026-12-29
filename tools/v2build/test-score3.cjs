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
const scores=run("({menu:Array.from({length:16},(_,i)=>score3Events('menu',i)),idle:Array.from({length:16},(_,i)=>score3Events('idle',i))})");
for(const [mode,bars] of Object.entries(scores)){
 const all=bars.flat();
 assert.equal(bars.length,16);assert(all.every(e=>e.pos>=0&&e.pos<16&&e.len>0&&e.v>0&&e.v<=.18&&Number.isFinite(e.m)));
 assert.equal(all.filter(e=>e.kind==='pad').length,32);
 assert(all.filter(e=>e.kind==='lead').length>=8);
 for(let k=0;k<16;k++)assert.deepEqual(JSON.stringify(bars[k]),run(`JSON.stringify(score3Events('${mode}',${k+16}))`));
 console.log(mode,all.length,'events across',16*4*60/88,'seconds');
}
// The same signal starts on G-D-Eb-Bb-C, transposed an octave in the lobby.
const menuLead=scores.menu.slice(0,2).flat().filter(e=>e.kind==='lead').map(e=>e.m);
const lobbyLead=scores.idle.slice(0,2).flat().filter(e=>e.kind==='lead').map(e=>e.m+12);
assert.deepEqual(JSON.stringify(menuLead),JSON.stringify(lobbyLead));assert(menuLead.length>=5);
assert(scores.idle.flat().filter(e=>e.kind==='kick').length>scores.menu.flat().filter(e=>e.kind==='kick').length*4);
// Notice, real menu startup, complete playback including the first pad, fade, pause and restore.
run('idleMenu(true)');assert(!run('IDLE.live'));notice=false;run('idleUpdate()');assert(run('IDLE.live&&IDLE.score.mode==="menu"'));
assert.equal(run('IDLE.step'),0);assert(run('IDLE.next>0.08'));
const before=events.length;run('idleSched()');assert(events.slice(before).some(e=>e[0]==='start'&&e[1]==='oscillator'));
const oldBus=run('IDLE.score.bus');assert.equal(run('IDLE.padG.gain.value'),0);
run('idleMenu(false)');assert(!run('IDLE.live||IDLE.score'));assert.equal(oldBus.gain.value,0);
run('idleIntroStart(false)');assert(run('IDLE.live&&IDLE.mode==="intro"&&!IDLE.score'));assert(run('IDLE.padG.gain.value>0'));
run('idleIntroEnd()');assert(run('IDLE.mode==="idle"&&IDLE.score.mode==="idle"'));
o.introDone=true;lab=true;run('idleUpdate()');assert(!run('IDLE.live||IDLE.score'));
lab=false;run('idleUpdate()');assert(run('IDLE.live&&IDLE.score.mode==="idle"'));
o.ctx={};o.timer=1;run('idleUpdate()');assert(!run('IDLE.live||IDLE.score'));
o.timer=0;run('idleUpdate()');assert(run('IDLE.live&&IDLE.score.mode==="idle"'));
hidden=true;run('idleUpdate()');assert(!run('IDLE.live||IDLE.score'));
hidden=false;run('idleUpdate()');run('IDLE.on=false;idleUpdate()');assert(!run('IDLE.live||IDLE.score'));
console.log('PASS shared original motif, different arrangements, notice, mute, boot, transport, basement and resume');
