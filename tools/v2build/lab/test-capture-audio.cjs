// The actual baked game samples and the actual Web Audio capture controller.
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8');
function cut(a,b){const i=src.indexOf(a),j=src.indexOf(b,i+1);assert(i>=0&&j>i,a);return src.slice(i,j)}
const gen=new Function(cut('function sbGen(','const SB={ok:')+';return sbGen')();
const keys=['capture0','capture1','capture2'],banks={};
for(const rate of [22050,44100,48000]){
 const bank=gen(rate,keys);
 for(const k of keys){
  const a=bank[k][0],rms=(start,end)=>{
   let n=0,e=0;for(let i=Math.floor(start*rate);i<Math.min(a.length,Math.floor(end*rate));i++){e+=a[i]**2;n++}return Math.sqrt(e/n)
  };
  let peak=0;for(const x of a){assert(Number.isFinite(x));peak=Math.max(peak,Math.abs(x))}
  assert(Math.abs(a.length/rate-2.82)<1/rate);
  assert(peak>=.85&&peak<=.87);
  const attack=rms(0,.2),fall=rms(1.15,1.42),after=rms(1.8,2.5),quiet=rms(2.77,2.82);
  assert(attack>.065&&fall>.04,[k,attack,fall]);assert(after<fall*.65,[k,after,fall]);
  assert(quiet<1e-5);assert(Math.abs(a.at(-1))<1e-6);
  console.log(rate,k,'attack / fall / late / silence',...[attack,fall,after,quiet].map(v=>v.toFixed(4)));
 }
 assert(bank.capture0[0].some((x,i)=>Math.abs(x-bank.capture1[0][i])>.1));
 if(rate===44100)for(const k of keys)banks[k]=[{data:bank[k][0],duration:2.82}];
}
// Audio controller with actual source schedules and dry bus state, including early generation.
const events=[],params=v=>({value:v,cancelScheduledValues(t){events.push(['cancel',t])},
 setValueAtTime(x,t){this.value=x;events.push(['set',x,t])},linearRampToValueAtTime(x,t){this.value=x;events.push(['ramp',x,t])}});
const node=()=>({connect(dest){this.dest=dest},disconnect(){this.disconnected=true}});
const AC={currentTime:10,sampleRate:44100,
 createBufferSource(){const s={...node(),playbackRate:{value:1},start(t){events.push(['start',this,t])},stop(t){events.push(['stop',this,t])}};return s},
 createStereoPanner(){return {...node(),pan:params(0)}},
 createBuffer(c,n,r){const data=new Float32Array(n);return{duration:n/r,getChannelData(){return data}}}
};
const CAPTURE={},MG={gain:params(.85)},FOLEY={gain:params(.78)},HB={gain:params(1)},muff={frequency:params(1300)},brG={gain:params(.2)};
const CTapi=new Function('AC','CAPTURE','MG','FOLEY','HB','muff','brG','SB','sbGen','events',`
 const brFade=t=>events.push(['brFade',t]),operatorAudioSilent=()=>events.push(['silent']);
 ${cut('const CT={','function ctStart()')}
 return {CT,captureSound,captureReset};
`)(AC,CAPTURE,MG,FOLEY,HB,muff,brG,banks,gen,events);
for(let i=0;i<3;i++){
 const {CT,captureSound,captureReset}=CTapi;
 CT.take=i;CT.side=i===1?-1:1;
 if(i===2)delete banks.capture2; // exercise early capture before pre-bake
 assert.equal(captureSound(),true);
 assert.equal(captureSound(),false);
 assert.equal(CT.voice.buffer,banks[keys[i]][0]);assert.equal(CT.voice.dest.dest,CAPTURE);
 assert.equal(MG.gain.value,0);assert.equal(FOLEY.gain.value,0);assert.equal(HB.gain.value,0);
 assert.equal(brG.gain.value,0);
 const voice=CT.voice;AC.currentTime+=2.9;captureReset();voice.onended();
 assert.equal(CT.voice,null);assert.equal(CT.played,false);
 assert.equal(MG.gain.value,.85);assert.equal(FOLEY.gain.value,.78);assert.equal(HB.gain.value,1);assert.equal(muff.frequency.value,18000);
 AC.currentTime+=1;
}
assert.equal(events.filter(e=>e[0]==='start').length,3);
assert.equal(events.filter(e=>e[0]==='stop').length,3);
assert.equal(events.filter(e=>e[0]==='brFade').length,3);
assert(src.includes('CAPTURE.connect(cp)')&&src.includes('if(caught)return;\n crawlClear43(true);baitReset46(true);mouthReset48(true);CT.take='));
assert(!cut('function ctStart()','function ctReset()').includes('beat('));
assert(src.includes("if(!caught&&!ended&&RG.cur!=='top'&&(near>0"));assert(src.includes('dreadMute3(.07);ctStart()'));
assert(src.includes('},2900)')&&src.includes('CT.pose=null;operatorRig.feet31=null;'))
// Capture uses a real 13 recording when available, in its own clean bus with a bounded envelope.
const recorded={buffers:{see:{duration:2.55}}};
AC.createGain=()=>({...node(),gain:params(1)});
const enhanced=new Function('AC','CAPTURE','MG','FOLEY','HB','muff','brG','SB','sbGen','events','REC27',`
 const brFade=()=>{},operatorAudioSilent=()=>{};
 ${cut('const CT={','function captureEase36(')}
 return {CT,captureSound,captureReset};
`)(AC,CAPTURE,MG,FOLEY,HB,muff,brG,banks,gen,events,recorded);
const before=events.filter(e=>e[0]==='start').length;
enhanced.CT.take=0;assert(enhanced.captureSound());
assert(enhanced.CT.roar&&enhanced.CT.roar.buffer===recorded.buffers.see);
assert(enhanced.CT.roar.dest.dest===CAPTURE);
assert.equal(events.filter(e=>e[0]==='start').length,before+2);
assert(events.some(e=>e[0]==='stop'&&e[1]===enhanced.CT.roar));
enhanced.captureReset();assert(!enhanced.CT.roar&&!enhanced.CT.voice);
console.log('PASS real capture roar, independent direct bus, bounded duration and cleanup');
console.log('PASS single direct capture timeline, no duplicate heartbeat, early capture, retry restores mix');
