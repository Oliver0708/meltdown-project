// node tools/v2build/lab/test-breath.cjs
const fs=require('node:fs'),assert=require('node:assert/strict')
const src=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8')
function cut(a,b){const i=src.indexOf(a),j=src.indexOf(b,i+1);assert(i>=0&&j>i);return src.slice(i,j)}
const gen=new Function(cut('function sbGen(','const SB={ok:')+';return sbGen')()
const names=['binh','bexh','binhR','bexhR','rinh','rexh','rgasp','shake']
for(const rate of [22050,44100,48000]){
 const buffers=gen(rate,names),SB={last:{}}
 for(const name of names)SB[name]=buffers[name].map(a=>{
  const peak=a.reduce((m,x)=>Math.max(m,Math.abs(x)),0)
  assert(peak>.6&&peak<=1)
  return {name,duration:a.length/rate}
 })
 for(const fps of [15,30,60,120]){
  const events=[],EN={st:'off',x:3,z:0}
  const AC={currentTime:0,createGain(){return {gain:{setTargetAtTime(){}},connect(dest){this.dest=dest}}},
   createBufferSource(){return {playbackRate:{},connect(g){this.level=g.gain.value;this.gain=g},start(at){events.push(this);this.at=at},stop(t){this.end=t}}}}
  const tick=new Function('AC','EN','SB',`
   const brG=null,P={x:0,z:0},MG={},FOLEY={direct:true},clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),
    sbHas=(...a)=>a.every(n=>SB[n]&&SB[n].length)
   let runNow=false,moving=false,exert=0,state='play',caught=false,ended=false,shock=0,blackT=-1
   ${cut('const BR={','// 공간이 들려주는')}
   return (dt,run,hold,hit,dead)=>{
    runNow=moving=run;exert+=((run?1:0)-exert)*dt*(run?1.2:.35);
    shock=hit; caught=dead;brTick(dt,hold);return BR.mode
   }`)(AC,EN,SB)
  function advance(sec,run=false,hold=0,hit=0,dead=false){
   let mode
   for(let i=0;i<Math.round(sec*fps);i++){mode=tick(1/fps,run,hold,hit,dead);AC.currentTime+=1/fps}
   return mode
  }
  assert.equal(advance(.6),'calm');assert.equal(events.length,2)
  const start=AC.currentTime
  assert.equal(advance(3,true),'pant')
  assert(events.slice(2).every(e=>e.level>.19&&e.level<=.361&&e.gain.dest.direct))
  assert(events[1].end<events[1].at)
  assert.equal(events[2].buffer.name,'rinh');assert(events[2].at-start<.15)
  assert(events.filter(e=>e.buffer.name==='rexh').length>=2)
  assert.equal(advance(.8),'pant');assert.equal(advance(4),'calm')
  EN.st='stare';assert.equal(advance(.4),'tremble');assert.equal(events.at(-1).buffer.name,'shake')
  assert.equal(advance(.5,false,.8),'hold');assert.equal(events.at(-1).buffer.name,'bexh')
  EN.st='off';advance(4);assert.equal(advance(.3,false,0,.7),'tremble')
  const count=events.length;assert.equal(advance(2,false,0,0,true),'');assert.equal(events.length,count)
 }
 console.log('PASS breathing',rate,'Hz, 15/30/60/120 fps')
}
// 같은 출력 레벨에서 필터를 지나는 들숨이 배기음보다 밝은지 확인한다.
for(const rate of [22050,44100,48000]){
 const bank=gen(rate,['rinh','rexh','shake'])
 function edge(samples){
  let diff=0,power=0
  for(const a of samples){
   assert(Math.abs(a.at(-1))<1e-5)
   for(let i=1;i<a.length;i++){
    diff+=(a[i]-a[i-1])**2;power+=a[i]**2
   }
  }
  return Math.sqrt(diff/power)
 }
 assert(edge(bank.rinh)>1.25*edge(bank.rexh))
 assert(edge(bank.shake)<edge(bank.rinh))
 // Sample-rate normalized RMS spectral edge: previous run breaths were about 960–1060 / 565–620 Hz.
 // Keep new airflow full enough to hear, but well below those harsh ranges.
 const all=gen(rate,['binh','bexh','binhR','bexhR','rinh','rexh','rgasp','shake','erasp3']);
 for(const [k,clips] of Object.entries(all)){
  const hz=edge(clips)*rate/(2*Math.PI);
  assert(hz<(k.includes('inh')||k==='rgasp'?670:440),[k,hz]);
  let sum=0,n=0;for(const a of clips)for(const v of a){assert(Number.isFinite(v));sum+=v*v;n++}
  assert(Math.sqrt(sum/n)>.095,[k,Math.sqrt(sum/n)]);
 }
 console.log('PASS mask airflow',rate)
}
