const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8');
const cut=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)+1));
const score=cut('const DREAD_PERIOD3=','const DREAD3=');
const {dreadSample3,dreadMix3,dreadTarget3,DREAD_PERIOD3,DREAD_COUNT32,DREAD_FILTERS32,DREAD_OFFSETS32,DREAD_MASTER33}=new Function(score+';return {dreadSample3,dreadMix3,dreadTarget3,DREAD_PERIOD3,DREAD_COUNT32,DREAD_FILTERS32,DREAD_OFFSETS32,DREAD_MASTER33}')();
for(let l=0;l<DREAD_COUNT32;l++){
 let peak=0,mean=0,rms=0,n=16000*DREAD_PERIOD3;
 for(let i=0;i<n;i++){const s=dreadSample3(i/16000,l);assert(Number.isFinite(s));peak=Math.max(peak,Math.abs(s));mean+=s;rms+=s*s}
 assert(peak<.85&&peak>.18);assert(Math.abs(mean/n)<.003);assert(Math.sqrt(rms/n)>.06);
 assert(Math.abs(dreadSample3(0,l)-dreadSample3(DREAD_PERIOD3,l))<1e-10);
 console.log('PASS seamless original layer',l,'peak',peak.toFixed(3),'RMS',Math.sqrt(rms/n).toFixed(3))
}
const v={active:true,zone:'maze',enemy:'off',distance:100,hidden:false,dark:false,reading:false};
const calm=dreadTarget3(v),near=dreadTarget3({...v,enemy:'patrol',distance:6}),search=dreadTarget3({...v,enemy:'search',distance:8}),chase=dreadTarget3({...v,enemy:'chase',distance:6}),hidden=dreadTarget3({...v,enemy:'search',distance:6,hidden:true});
assert(calm.heat>0&&near.heat>calm.heat&&search.heat>near.heat&&chase.heat>search.heat);assert(hidden.quiet<.5);assert.equal(calm.presence,0);assert(near.presence>.75);assert.equal(chase.chase,1);assert.equal(dreadMix3(calm.heat,1,true,1,calm.presence,calm.chase)[3],0);assert(dreadMix3(near.heat,1,true,1,near.presence,near.chase)[3]>.3);assert(dreadMix3(chase.heat,1,true,1,chase.presence,chase.chase)[4]>.3)
const nearMix=dreadMix3(near.heat,1,true,1,near.presence,0),runMix=dreadMix3(chase.heat,1,true,1,1,1);
assert.equal(nearMix[4],0);assert.equal(nearMix[6],0);assert(nearMix[5]>.17);
assert(runMix[4]>.5&&runMix[6]>.45&&runMix[3]<nearMix[3]*.25&&runMix[5]<nearMix[5]*.25);
const sum=a=>a.reduce((s,n)=>s+n,0);
assert(sum(dreadMix3(chase.heat,1,true,.85))>sum(dreadMix3(calm.heat,1,true,.85))*1.8);
assert(sum(dreadMix3(hidden.heat,hidden.quiet,true,.85))<sum(dreadMix3(search.heat,1,true,.85))*.5);
assert.equal(sum(dreadMix3(1,1,false,1)),0);assert.equal(sum(dreadMix3(1,1,true,0)),0);assert.equal(dreadTarget3({...v,zone:'top'}).heat,0);
const sprint=new Function(cut('function dreadSprint3(','// First descent:')+';return dreadSprint3')();
let s={stamina:6,winded:false};for(let i=0;i<600;i++)s=sprint({...s,run:true,recover:false},1/60);
assert.equal(s.stamina,0);assert(s.winded);
for(let i=0;i<59;i++)s=sprint({...s,run:false,recover:true,moving:false},1/60);
assert(s.winded);for(let i=0;i<50;i++)s=sprint({...s,run:false,recover:true,moving:false},1/60);
assert(!s.winded&&s.stamina>2.25);for(let i=0;i<500;i++)s=sprint({...s,run:false,recover:true},1/60);assert.equal(s.stamina,6);
console.log('PASS broad distance tension, quiet hiding, sound volume, no music upstairs, sprint limits and recovery');
// Actual WebAudio entry: start both pursuit stems simultaneously from
// zero, don't spawn another source per tick, then return to presence.
const runtime=cut('const DREAD3=','function dreadSprint3(');
const win={};vm.runInNewContext(fs.readFileSync(__dirname+'/../../../lab/threat33.js','utf8'),{window:win});
const decode=new Function('DREAD_PERIOD3',cut('function dreadDecode33(', 'function dreadInit3(')+';return dreadDecode33')(DREAD_PERIOD3);
// The user approved the presence track. Its instrument data must not
// change during a chase revision, nor may the near-only mixer be changed.
const crypto=require('node:crypto');
assert.equal(crypto.createHash('sha256').update(win.MD_THREAT33.presence).digest('hex'),'f673f1a6d751db6b61dab71391962e48de1fb388980b198cca9eab3de79c9faa');
const expectedNear=[(.12+.21*.78)*(1-.27*.88)*.85,(.080+.245*.78*.78)*(1-.32*.88)*.85,Math.max(0,.78-.48)*.27*.85,.46*.88*.85,0,(.36+.17*.78)*.88*.85,0];
assert(dreadMix3(.78,1,true,.85,.88,0).every((v,i)=>Math.abs(v-expectedNear[i])<1e-9));
const arranged=decode(win.MD_THREAT33,16000);assert.equal(Object.keys(arranged).length,3);
for(const key of [4,5,6]){let peak=0,rms=0;for(const x of arranged[key]){assert(Number.isFinite(x));peak=Math.max(peak,Math.abs(x));rms+=x*x}
 assert(Math.abs(arranged[key][0]-arranged[key].at(-1))<.022);assert(arranged[key].length===16000*16&&peak>.65&&peak<.95&&Math.sqrt(rms/arranged[key].length)>.17);
 console.log('PASS real-instrument original stem',key,'peak',peak.toFixed(3),'RMS',Math.sqrt(rms/arranged[key].length).toFixed(3))}
assert(html.includes('<script src="threat33.js"></script>')&&fs.readFileSync(__dirname+'/../../../sw.js','utf8').includes('./lab/threat33.js'));
const events=[];const param=()=>({value:0,setTargetAtTime(v){this.value=v},setValueAtTime(v){this.value=v},cancelScheduledValues(){}});
const node=()=>({gain:param(),frequency:param(),Q:param(),connect(){},disconnect(){},start(t,offset){events.push(['start',t,offset])},stop(){events.push(['stop'])}});
const ac={currentTime:10,createGain:node,createBiquadFilter:node,createBufferSource:node,createBuffer:(c,n,sr)=>{const d=new Float32Array(n);return{getChannelData:()=>d}}};
const m=new Function('AC','events','window',score+runtime+`
 let state='play',auto=false,caught=false,ended=false,RG={load:false,cur:'maze'},document={hidden:false},turnBlocked=false,EN={st:'patrol'},torchOn=true,hidden=false,reading=false,ux16={score:85},eDist=()=>6;
 dreadInit3(AC,{});
 return {DREAD3,step(t,dt,mode){EN.st=mode;AC.currentTime=10+t;dreadTick3(t,dt)},mute:dreadMute3}
`)(ac,events,win);
assert.equal(events.filter(x=>x[0]==='start').length,5);for(const l of [4,5,6])assert.deepEqual(m.DREAD3.score.buffers[l].getChannelData(0),arranged[l]);
m.step(.1,.1,'patrol');const n=events.length;m.step(.2,.1,'chase');
assert.equal(events.length,n+2);assert.deepEqual(events.slice(-2).map(x=>x.slice(1)),[[10.212,0],[10.212,0]]);
for(let i=0;i<60;i++)m.step(.22+i*.016,.016,'chase');
assert.equal(events.length,n+2);assert(m.DREAD3.score.params[4]>.4&&m.DREAD3.score.params[6]>.35);
for(let i=0;i<250;i++)m.step(1.3+i*.016,.016,'patrol');
assert(m.DREAD3.score.params[4]<.04&&m.DREAD3.score.params[3]>.30);
m.mute();assert(m.DREAD3.score.params.every(x=>x===0));
console.log('PASS separate synchronized pursuit entry, return to presence, one source per stem, full mute');
if(process.argv.includes('--render')){
 const sr=16000,seconds=42,n=sr*seconds,b=Buffer.alloc(44+n*2);
 b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(sr,24);b.writeUInt32LE(sr*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40);
 let heat=0,q=1,p=0,c=0;const gains=Array(DREAD_COUNT32).fill(0),phase=DREAD_OFFSETS32,fl=DREAD_FILTERS32.map(freq=>{const w=2*Math.PI*freq/sr,co=Math.cos(w),al=Math.sin(w)/(2*.55),a0=1+al,b0=(1-co)/2/a0,b1=(1-co)/a0,b2=b0,a1=-2*co/a0,a2=(1-al)/a0;let x1=0,x2=0,y1=0,y2=0;return x=>{const y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;return y}});
 const baked=Array.from({length:DREAD_COUNT32},(_,l)=>arranged[l]||Float32Array.from({length:sr*DREAD_PERIOD3},(_,i)=>dreadSample3(i/sr,l)));
 let peak=0,section=[0,0,0,0],frames=[0,0,0,0],chaseAt=18;
 for(let i=0;i<n;i++){const t=i/sr;const mode=t<5?{enemy:'off',distance:99}:t<18?{enemy:'patrol',distance:6}:t<32?{enemy:'chase',distance:6}:{enemy:'search',distance:9};
  const k=dreadTarget3({...v,...mode});const a=k.heat>heat?(mode.enemy==='chase'?2.8:.48):.087;heat+=(k.heat-heat)*a/sr;q+=(k.quiet-q)*(k.quiet<q?2.7:k.chase?4.8:.63)/sr;
  if(i===chaseAt*sr)c=Math.max(c,.42);
  p+=(k.presence-p)*(k.presence>p?1.15:.17)/sr;c+=(k.chase-c)*(k.chase>c?5.2:.85)/sr;const out=dreadMix3(heat,q,true,.85,p,c);let x=0;
  for(let l=0;l<DREAD_COUNT32;l++){gains[l]+=(out[l]-gains[l])/((k.chase?.13:.39)*sr);const u=l===4||l===6?Math.max(0,t-chaseAt):t+phase[l],index=Math.floor(u*sr+1e-5)%baked[l].length;x+=fl[l](baked[l][index])*gains[l]}
  x*=DREAD_MASTER33*Math.min(1,t/1.1,(seconds-t)/1.4);peak=Math.max(peak,Math.abs(x));const sec=t<5?0:t<18?1:t<32?2:3;section[sec]+=x*x;frames[sec]++;
  b.writeInt16LE(Math.round(Math.max(-1,Math.min(1,x))*32767),44+i*2);
 }
 console.log('raw peak',peak.toFixed(3));assert(peak<.98);fs.writeFileSync('/tmp/meltdown-dread-score34.wav',b);console.log('Rendered actual score states and mix, peak',peak.toFixed(3),'section RMS',section.map((v,i)=>Math.sqrt(v/frames[i]).toFixed(3)));
}
