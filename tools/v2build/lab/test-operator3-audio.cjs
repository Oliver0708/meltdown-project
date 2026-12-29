const fs=require('node:fs'),assert=require('node:assert/strict')
const src=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8')
const a=src.indexOf('function eStepSound('),b=src.indexOf('let caught=false',a);assert(a>=0&&b>a)
const events=[],params=[];const param=()=>({value:0,setValueAtTime(v){this.value=v},exponentialRampToValueAtTime(){},cancelScheduledValues(){},setTargetAtTime(v){this.value=v;params.push(v)}})
const AC={currentTime:1,createBiquadFilter:()=>({frequency:param(),connect(){}}),createOscillator:()=>({frequency:param(),start(){},stop(){}})}
const EN={st:'patrol',x:2,z:4,stepPh:0,ry:0,rush:0},eStepP={},eBreathP={},eBreathG={gain:param()},window={__eBL:{frequency:param()}}
let hidden=false,caught=false,ended=false,wet=false
const result=new Function('AC','EN','eStepP','eBreathP','eBreathG','window','events','params','get',`
let hidden=false,caught=false,ended=false;const wadeAt=()=>get().wet,caption16=(...a)=>events.push(['caption',...a]),setP=(...a)=>events.push(['pan',...a]),noiseSrc=()=>({connect(){}}),env=(...a)=>events.push(['env',a[3],a[4]]),sealNoise=(...a)=>events.push(['seal',a[2],a[4]]),valvePair=()=>events.push(['valve']);
${src.slice(a,b)}
operatorAudio3.filter={frequency:{setTargetAtTime(v){params.push(v)}}};
return {step:k=>{hidden=get().hidden;eStepSound(k)},tick:()=>{({hidden,caught,ended}=get());operatorAudioTick(1,8)},silence:operatorAudioSilent}
`)(AC,EN,eStepP,eBreathP,eBreathG,window,events,params,()=>({hidden,caught,ended,wet}))
result.step(0);const human=events.filter(e=>e[0]==='seal');events.length=0;result.step(1);const brace=events.filter(e=>e[0]==='seal');assert.equal(human.length,1);assert.equal(brace.length,2);assert.notEqual(human[0][1],brace[0][1])
wet=true;events.length=0;result.step(0);assert(events.some(e=>e[0]==='caption'&&e[1]==='물 밟는 발소리'));assert(events.some(e=>e[0]==='seal'&&e[1]===1050))
EN.st='chase';EN.rush=1.25;events.length=0;result.tick();const n=events.filter(e=>e[0]==='seal'||e[0]==='valve').length,k=params.length;for(let i=0;i<60;i++)result.tick();assert.equal(events.filter(e=>e[0]==='seal'||e[0]==='valve').length,n);assert.equal(params.length,k)
EN.rush=.6;result.tick();assert.equal(events.filter(e=>e[0]==='seal').length,2);assert(eBreathG.gain.value>.5)
hidden={desk:false};result.tick();assert(eBreathG.gain.value<.3)
caught=true;result.tick();assert.equal(eBreathG.gain.value,0)
console.log('PASS alternate footsteps, wet contact, one-shot brace/rush cues, occlusion, deduplicated audio ramps, silent capture')
