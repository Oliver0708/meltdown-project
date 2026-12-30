const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const path=require('node:path'),root=path.join(__dirname,'../../..');
const html=fs.readFileSync(path.join(root,'lab/index.html'),'utf8'),win={};
vm.runInNewContext(fs.readFileSync(path.join(root,'lab/operator27.js'),'utf8'),{window:win});
const entries=Object.entries(win.MD_OPERATOR27);assert.equal(entries.length,21);
for(const [key,data] of entries){
 const bytes=Buffer.from(data,'base64');assert(bytes.length>1000,key);
 const output=spawnSync('ffmpeg',['-v','error','-f','mp3','-i','pipe:0','-f','f32le','-ac','1','-ar','24000','pipe:1'],{input:bytes,maxBuffer:2e6});assert.equal(output.status,0,key);
 let peak=0,energy=0;const n=output.stdout.length/4;for(let i=0;i<n;i++){const v=output.stdout.readFloatLE(i*4);assert(Number.isFinite(v));peak=Math.max(peak,Math.abs(v));energy+=v*v}
 assert(peak>.25&&peak<1.12,key);assert(Math.sqrt(energy/n)>.025,key);
 console.log('PASS decoded recording',key,(n/24000).toFixed(2)+'s','peak',peak.toFixed(3))
}
const code=html.slice(html.indexOf('const REC27='),html.indexOf('// ───────── 소리 (어둡고 낮게, 밝은 멜로디 없음)'));
let starts=0,stops=0;const pans=[];const node=()=>({gain:{value:0},frequency:{value:0},Q:{value:0},playbackRate:{value:1},connect(){},disconnect(){},start(){starts++},stop(){stops++}});
const AC={currentTime:40,decodeAudioData(bytes,done){assert(bytes.byteLength>1000);done({duration:1})},createBufferSource:node,createGain:node,createBiquadFilter:node};
const E={x:2,z:3,st:'chase'},P={x:0,z:0},foley=node(),document={hidden:false};
const api=new Function('AC','window','document','EN','P','FOLEY','eStepP','eBreathP','atob','pans',`
 let caught=false,ended=false;const operatorRoar28=()=>true,now=()=>AC.currentTime;const caption16=()=>{},panner=(...args)=>{pans.push(args);return {disconnect(){}}},dreadCue25=()=>{throw Error('unexpected synthesized fallback')};
 ${code}
 return {REC27,actorInit27,actorPlay27,actorPick27,actorStop27,actorBreath27,actorVoice27,actorHear31,playCue25}
`)(AC,win,document,E,P,foley,foley,foley,atob,pans);
api.actorInit27(AC);assert.equal(Object.keys(api.REC27.buffers).length,21);
const old=new Set();for(let i=0;i<20;i++){const last=api.REC27.last.step;assert(api.actorPick27('step',6));assert.notEqual(api.REC27.last.step,last);old.add(api.REC27.last.step)}assert(old.size>1);
assert(api.actorPlay27('brace',6,foley,.85));assert(api.actorPlay27('step',6,foley,.7));api.actorStop27();assert.equal(stops,2);
assert(api.actorBreath27(1,5,true,false));assert.equal(starts,3);assert(api.actorBreath27(1.2,5,true,false));assert.equal(starts,3);
assert(api.playCue25('spawn',2,3));assert.equal(starts,4);assert.equal(api.playCue25('spawn',2,3),false);
AC.currentTime=47;assert(api.playCue25('see',2,3));assert.equal(starts,5);
AC.currentTime=51;assert(api.actorHear31());assert.equal(starts,6);assert(pans.some(p=>p[0]===2&&p[2]===3&&p[3]===5.7),'loud warning uses real long-range source');assert(api.actorHear31());assert.equal(starts,6);
AC.currentTime=52;assert(api.playCue25('see',2,3));assert.equal(starts,7);assert.equal(stops,3);
assert(win.MD_OPERATOR27.hear0!==win.MD_OPERATOR27.hear1&&win.MD_OPERATOR27.hear0!==win.MD_OPERATOR27.idle0);
assert(html.includes('<script src="operator27.js"></script>'));assert(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('./lab/operator27.js'));
console.log('PASS local assets, repeated cue suppression, non-repeating recorded footsteps, breath, physical panners and offline asset');
