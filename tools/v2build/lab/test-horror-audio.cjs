const fs=require('node:fs'),assert=require('node:assert/strict')
const src=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8')
function cut(a,b){const i=src.indexOf(a),j=src.indexOf(b,i+1);assert(i>=0&&j>i,a);return src.slice(i,j)}
const gen=new Function(cut('function sbGen(','const SB={ok:')+';return sbGen')()
const names=['step','steprun','swish','eheel3','ebrace3','erasp3','ecorner3']
for(const rate of [22050,44100,48000]){
 const bank=gen(rate,names)
 for(const name of names){
  assert(bank[name].length>=3)
  for(const a of bank[name]){
   let peak=0,rms=0;for(const x of a){assert(Number.isFinite(x));peak=Math.max(peak,Math.abs(x));rms+=x*x}
   assert(peak>=.6&&peak<=.91);assert(Math.sqrt(rms/a.length)>.025);assert(Math.abs(a.at(-1))<1e-5)
  }
 }
 // Mechanical strike should have much more high-frequency impact than the rubber boot.
 const edge=arr=>{let d=0,e=0;for(const a of arr)for(let i=1;i<a.length;i++){d+=(a[i]-a[i-1])**2;e+=a[i]**2}return Math.sqrt(d/e)}
 assert(edge(bank.ebrace3)>edge(bank.eheel3)*1.12)
 console.log('PASS finite bounded footsteps, regulator, scrape and distinct timbres',rate)
}
const events=[],FOLEY={direct:true},MG={},AC={currentTime:3,createStereoPanner(){const p={pan:{},connect(dest){this.dest=dest}};events.push(['pan',p]);return p}}
const step=new Function('AC','FOLEY','MG','events',`
 let stepSide=1;
 const sbHas=()=>true,step1=()=>{throw Error('unexpected fallback')},stepSurf=()=>{},now=()=>0;
 const sbPlay=(...a)=>events.push(['sample',...a]);
 ${cut('const SBW={','// ───────── 숨소리와 공간 소리')}
 return step
`)(AC,FOLEY,MG,events)
step(0,false,false,'');step(0,true,false,'');step(0,true,false,'');step(0,false,true,'')
const sounds=events.filter(e=>e[0]==='sample'),boots=sounds.filter(e=>['step','steprun'].includes(e[1]))
assert(boots[1][3]>boots[0][3]&&boots[3][3]<boots[0][3])
assert.equal(events.filter(e=>e[0]==='pan').length,2)
for(const e of sounds)assert.strictEqual(e[4].dest,FOLEY)
assert(boots[1][4]!==boots[2][4])
assert(src.includes('FOLEY.connect(LOCKER37.filter);LOCKER37.filter.connect(cp)')&&src.includes('vol.connect(FOLEY||MG)'))
assert(src.includes("if(!caught&&!ended&&RG.cur!=='top'&&(near>0"))
assert(src.includes('#fail #retry{width:min(330px,84vw);min-height:52px'))
assert(src.includes('#fail{justify-content:flex-end;padding:16px')&&!src.includes('#end,#fail{padding:14px;gap:8px;justify-content:flex-start}'))
console.log('PASS direct footstep routing, alternating pans, distance heartbeat and lower retry layout')
