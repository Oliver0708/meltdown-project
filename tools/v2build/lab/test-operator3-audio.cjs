const fs=require('node:fs'),assert=require('node:assert/strict')
const src=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8')
const a=src.indexOf('function eStepSound('),b=src.indexOf('let caught=false',a);assert(a>=0&&b>a)
const events=[],params=[];const param=()=>({value:0,setValueAtTime(v){this.value=v},exponentialRampToValueAtTime(){},cancelScheduledValues(){},setTargetAtTime(v){this.value=v;params.push(v)}})
const AC={currentTime:1,createBiquadFilter:()=>({frequency:param(),connect(){}}),createOscillator:()=>({frequency:param(),start(){},stop(){}})}
const EN={st:'patrol',x:2,z:4,stepPh:0,ry:0,rush:0},eStepP={},eBreathP={},eBreathG={gain:param()},window={__eBL:{frequency:param()}}
let hidden=false,caught=false,ended=false,wet=false,baked=false
const result=new Function('AC','EN','eStepP','eBreathP','eBreathG','window','events','params','get',`
let hidden=false,caught=false,ended=false;const actorPlay27=()=>false,actorStop27=()=>{},actorBreath27=()=>false;const wadeAt=()=>get().wet,caption16=(...a)=>events.push(['caption',...a]),setP=(...a)=>events.push(['pan',...a]),noiseSrc=()=>({connect(){}}),env=(...a)=>events.push(['env',a[3],a[4]]),sealNoise=(...a)=>events.push(['seal',a[2],a[4]]),valvePair=()=>events.push(['valve']),sbPlay=(n,at,g,d)=>{events.push(['sample',n,g,d]);return get().baked};
${src.slice(a,b)}
operatorAudio3.filter={frequency:{setTargetAtTime(v){params.push(v)}}};
operatorAudio3.spatial={frequency:{setTargetAtTime(v){params.push(v)}}};operatorAudio3.spatialGain={gain:{setTargetAtTime(v){params.push(v)}}};
return {step:k=>{hidden=get().hidden;eStepSound(k)},tick:(t=1,d=8,clear=true,quiet=false)=>{({hidden,caught,ended}=get());operatorAudioTick(t,d,clear,quiet)},silence:operatorAudioSilent}
`)(AC,EN,eStepP,eBreathP,eBreathG,window,events,params,()=>({hidden,caught,ended,wet,baked}))
result.step(0);const human=events.filter(e=>e[0]==='seal');events.length=0;result.step(1);const brace=events.filter(e=>e[0]==='seal');assert.equal(human.length,1);assert.equal(brace.length,2);assert.notEqual(human[0][1],brace[0][1])
wet=true;events.length=0;result.step(0);assert(events.some(e=>e[0]==='caption'&&e[1]==='물 밟는 발소리'));assert(events.some(e=>e[0]==='seal'&&e[1]===1050))
EN.st='chase';EN.rush=1.25;events.length=0;result.tick();const n=events.filter(e=>e[0]==='seal'||e[0]==='valve').length,k=params.length;for(let i=0;i<60;i++)result.tick();assert.equal(events.filter(e=>e[0]==='seal'||e[0]==='valve').length,n);assert.equal(params.length,k)
EN.rush=.6;result.tick();assert.equal(events.filter(e=>e[0]==='seal').length,2);assert(eBreathG.gain.value>.29&&eBreathG.gain.value<.34)
hidden={desk:false};result.tick();assert(eBreathG.gain.value<.3)
caught=true;result.tick();assert.equal(eBreathG.gain.value,0)
caught=false;hidden=false;wet=false;baked=true;EN.rush=0;EN.st='chase';
events.length=0;result.step(0);result.step(1);
assert.deepEqual(events.filter(e=>e[0]==='sample').map(e=>e[1]),['eheel3','ebrace3']);
assert(events.filter(e=>e[0]==='sample').every(e=>e[3]===eStepP));
events.length=0;result.silence();result.tick(10,8,true,false);
const rasps=()=>events.filter(e=>e[0]==='sample'&&e[1]==='erasp3')
assert.equal(rasps().length,1);assert.strictEqual(rasps()[0][3],eBreathP);assert(eBreathG.gain.value<.1)
for(let i=0;i<60;i++)result.tick(10+i/60,8,true,false)
assert.equal(rasps().length,1)
result.tick(13,8,false,false);assert.equal(rasps().length,2);assert(params.includes(1450)&&params.includes(.70));assert(events.some(e=>e[0]==='sample'&&e[1]==='ecorner3'&&e[3]===eStepP))
result.tick(16,7,true,true);assert.equal(rasps().length,2);assert(eBreathG.gain.value<.2);result.tick(17,7,false,true);assert.equal(events.filter(e=>e[0]==='sample'&&e[1]==='ecorner3').length,1)
EN.st='patrol';result.tick(19,5,true,false);assert.equal(rasps().length,2)

console.log('PASS alternate footsteps, wet contact, one-shot brace/rush cues, occlusion, deduplicated audio ramps, silent capture')
