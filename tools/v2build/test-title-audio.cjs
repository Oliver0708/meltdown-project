const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const html=fs.readFileSync(__dirname+'/../../index.html','utf8')
const boot=fs.readFileSync(__dirname+'/boot_main.js','utf8').trim().replaceAll("$('","$v('")
assert(html.includes(boot))
assert(!boot.slice(boot.indexOf('window.mdJumpTitle=')).includes('S_.count('))
const noop=()=>{},ctx=new Proxy({canvas:{width:100,height:100},createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop})
const calls=[],gain=()=>({gain:{cancelScheduledValues:noop,setValueAtTime:noop,linearRampToValueAtTime(v,t){this.ramp=[v,t]}},connect:noop,disconnect:noop})
const env={AC:{currentTime:0,createGain:gain},AM:gain(),SND:true,bootLimiter:{},VOL:{intro:1},S_:{fanOff:noop},
 now0:()=>0,tone:(...args)=>calls.push(args),setTimeout:noop,performance:{now:()=>0},heat:0,heatCol:()=>[0,1,2],
 WP:{on:false},introDone:false,document:{createElement:()=>({getContext:()=>ctx})},ring:noop,dpr:1,W:100,H:100,rods:Array(180).fill({x:1,y:1})}
vm.runInNewContext(boot.slice(boot.indexOf('const REV='),boot.indexOf('function titleDecode(')),env)
const old=env.AM
env.stopBootAudio();assert.notEqual(env.AM,old);assert.deepEqual([...old.gain.ramp],[0,.09])
function scan(skipped){
 calls.length=0;env.coreReveal(.9,skipped)
 for(const t of [.1,.6,.85,.95,1.01])env.revealFx(ctx,50,50,30,t)
}
scan(true);assert.equal(calls.length,2);assert(calls[0][2]+calls[0][3]<calls[1][2]);assert(calls.every(c=>c[0]==='sine'&&c[4]<.05))
scan(true);assert.equal(calls.length,0)
scan(false);assert.equal(calls.length,3)
env.SND=false;scan(false);assert.equal(calls.length,0)
env.AC=null;scan(true);assert.equal(calls.length,0)
console.log('PASS title fade, skipped and normal scans, repeated skip, mute and missing audio')
