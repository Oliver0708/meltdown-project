// Real original recorded roar, physically plausible stereo room impulse, audio routing.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const root=__dirname+'/../../../',src=fs.readFileSync(root+'lab/index.html','utf8'),w={};
vm.runInNewContext(fs.readFileSync(root+'lab/operator27.js','utf8'),{window:w});
const code=src.slice(src.indexOf('const ROAR45='),src.indexOf('function actorInit27(ac){'));
const events=[],node=()=>({gain:{value:0},frequency:{value:0},Q:{value:0},dest:[],connect(o){this.dest.push(o)},disconnect(o){if(o)this.dest=this.dest.filter(x=>x!==o);else this.dest=[]}});
const rate=16000,AC={sampleRate:rate,createBuffer(c,n,sr){const data=Array.from({length:c},()=>new Float32Array(n));return {data,getChannelData(i){return data[i]}}},createConvolver:node,createBiquadFilter:node,createGain:node};
const FOLEY=node(),P={x:0,z:0};
const api=new Function('AC','FOLEY','P','cellAt',code+';return {roarIR45,roarRoomKind45,roarRooms45,roarWet45,ROAR45}')(AC,FOLEY,P,(x,z)=>Math.abs(x)<1.4?'.':'#');
assert.equal(api.roarRoomKind45(0,0,(x,z)=>Math.abs(x)<1.4?'.':'#'),'corridor');assert.equal(api.roarRoomKind45(0,0,()=>'.'),'room');
api.roarRooms45();assert.equal(api.ROAR45.rooms.size,2);
const input=node(),done=api.roarWet45(input,0,0,true,.75),corridor=api.ROAR45.rooms.get('corridor'),send=input.dest[0];
assert.equal(send.dest[0],corridor.cv);assert(corridor.vol.dest.includes(FOLEY));assert.equal(corridor.cv.normalize,false);
done();assert.equal(input.dest.length,0);assert(corridor.vol.dest.includes(FOLEY),'wet tail remains live after source cleanup');
function transform(r,j,inv){
 const n=r.length;let k=0;
 for(let i=1;i<n;i++){let bit=n>>1;for(;k&bit;bit>>=1)k^=bit;k^=bit;if(i<k){[r[i],r[k]]=[r[k],r[i]];[j[i],j[k]]=[j[k],j[i]]}}
 for(let w=2;w<=n;w*=2){const a=(inv?1:-1)*Math.PI*2/w,wr=Math.cos(a),wi=Math.sin(a);for(let i=0;i<n;i+=w){let cr=1,ci=0;for(let k=0;k<w/2;k++){const u=i+k,v=u+w/2,rr=cr*r[v]-ci*j[v],ij=cr*j[v]+ci*r[v];r[v]=r[u]-rr;j[v]=j[u]-ij;r[u]+=rr;j[u]+=ij;const next=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=next}}}
 if(inv)for(let i=0;i<n;i++){r[i]/=n;j[i]/=n}
}
function conv(a,b){
 let n=1;while(n<a.length+b.length)n*=2;
 const r=new Float64Array(n),i=new Float64Array(n),u=new Float64Array(n),v=new Float64Array(n);r.set(a);u.set(b);transform(r,i,false);transform(u,v,false);
 for(let k=0;k<n;k++){const a=r[k]*u[k]-i[k]*v[k];i[k]=r[k]*v[k]+i[k]*u[k];r[k]=a}transform(r,i,true);return r.slice(0,a.length+b.length-1)
}
const rms=(a,l=0,h=a.length)=>Math.sqrt(a.slice(l,h).reduce((sum,x)=>sum+x*x,0)/Math.max(1,h-l));
for(const key of ['see','hear0']){
 const a=spawnSync('ffmpeg',['-v','error','-f','mp3','-i','pipe:0','-ac','1','-ar',String(rate),'-f','f32le','pipe:1'],{input:Buffer.from(w.MD_OPERATOR27[key],'base64'),maxBuffer:1000000});
 assert.equal(a.status,0);const dry=new Float32Array(a.stdout.length/4);for(let i=0;i<dry.length;i++)dry[i]=a.stdout.readFloatLE(i*4);
 const results=[];
 for(const wide of [false,true]){
  const ir=api.roarIR45(rate,wide);assert.equal(ir.length,2);assert(Math.abs(Math.hypot(...ir[0])-.92)<1e-4);
  const [l,r]=ir.map(b=>conv(dry,b));const start=dry.length;
  const near=rms(l,start,start+rate*.35),late=rms(l,start+rate*.8,start+rate*1.2);
  assert(near>.003&&late<near*.75,[key,wide,near,late]);assert(Math.abs(l.at(-1))<1e-6);assert(Math.abs(r.at(-1))<1e-6);
  const diff=Math.sqrt(l.reduce((s,x,i)=>s+(x-r[i])**2,0)/l.length);assert(diff>.004,'actual stereo reflection differs');
  results.push([near,late]);console.log(key,wide?'room':'corridor','after roar RMS',near.toFixed(4),late.toFixed(4),'stereo difference',diff.toFixed(4));
 }
 assert(results[1][1]>results[0][1],'larger room sustains longer tail');
}
console.log('PASS actual recorded roars with decaying stereo tail, direct cue unchanged, geometry-dependent room and persistent wet bus');
// The one-time mercy throw uses a special layered rage roar, never a
// volume change to the ordinary spawn/discovery/footstep sound.
const starts=[],pans=[],gains=[];
const mkGain=()=>{const n=node();n.gain={value:1,changes:[],setValueAtTime(v,t){this.value=v;this.changes.push([v,t])},linearRampToValueAtTime(v,t){this.value=v;this.changes.push([v,t])}};gains.push(n);return n};
const fullAC={...AC,currentTime:11,createGain:mkGain,createBufferSource(){return {...node(),playbackRate:{value:1},start(...a){starts.push({s:this,a})}}}};
const REC27={buffers:{see:{duration:2},spawn:{duration:3.4}},live:new Set(),voiceSource:null};
const api2=new Function('AC','FOLEY','P','REC27','document','pans','cellAt',`
 let ended=false,caught=false;
 const panner=(...a)=>{pans.push(a);return {connect(){},disconnect(){}}};
 ${code}
 ${src.slice(src.indexOf('const CUE25='),src.indexOf('function spawnSignal25()'))}
 return {playCue25,CUE25}
`)(fullAC,FOLEY,P,REC27,{hidden:false},pans,()=>'.');
assert(api2.playCue25('see',2,3));assert(!api2.playCue25('see',2,3));assert.equal(starts.length,1);
const dry=starts[0].s;assert.equal(dry.playbackRate.value,1);assert.equal(dry.dest[0].gain.value,.88);
fullAC.currentTime+=.2;assert(api2.playCue25('see',2,3,true));assert.equal(starts.length,3);
const rage=starts[2].s,layer=starts[1].s;
assert.equal(rage.buffer,REC27.buffers.see);assert.equal(rage.playbackRate.value,.87);assert(rage.dest[0].gain.value>dry.dest[0].gain.value*1.3);
assert.equal(layer.buffer,REC27.buffers.spawn);assert.equal(layer.playbackRate.value,.76);assert.equal(layer.dest[0].frequency.value,620);assert(layer.dest[0].dest[0].gain.changes.some(([v])=>v===.38));
assert.equal(pans.at(-1)[3],7);assert(!api2.playCue25('see',2,3));
console.log('PASS one-time rage shout has stronger direct voice, slower and filtered secondary growl, spatial tail and normal cooldown');
