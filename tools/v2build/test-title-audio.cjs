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
let ignitions=0
const master=env.AM
env.S_.ignite=()=>{assert.equal(env.AM.gain.value,.16);ignitions++}
scan(true);env.skipIgnition();assert.equal(ignitions,1);assert.equal(env.AM,master)
assert.deepEqual(calls.map(c=>c[1]),[1800,1800,1800,990,1320])
assert(calls.every((c,i)=>c[0]==='sine'&&c[4]<.09&&(!i||calls[i-1][2]+calls[i-1][3]<c[2])))
env.skipIgnition();assert.equal(ignitions,1)
scan(true);env.skipIgnition();assert.equal(calls.length,0)
scan(false);assert.equal(calls.length,3)
vm.runInNewContext('REV.ignited=false;REV.silent=false',env)
env.SND=false;scan(false);env.skipIgnition();assert.equal(calls.length,0)
env.SND=true;env.VOL.intro=0;env.skipIgnition();assert.equal(ignitions,1)
env.AC=null;env.VOL.intro=1;env.skipIgnition();assert.equal(ignitions,1)
const idle=fs.readFileSync(__dirname+'/idle.js','utf8').trim()
assert(html.includes(idle))
const bg={IDLE:{on:true,unlocked:false,mode:'idle',ac:{state:'running'}},introDone:false,ctx:null,document:{hidden:false,body:{classList:{contains:()=>false}}},idleSet:v=>bg.live=v}
vm.runInNewContext(idle.slice(idle.indexOf('let titleWaiting'),idle.indexOf("['pointerdown','keydown']")),bg)
bg.idleTitle();bg.idleUpdate();assert(bg.live)
bg.document.hidden=true;bg.idleUpdate();assert(!bg.live)
bg.document.hidden=false;bg.IDLE.on=false;bg.idleUpdate();assert(!bg.live)
bg.IDLE.on=true;bg.introDone=true;bg.ctx={};bg.timer=1;bg.idleUpdate();assert(!bg.live)
bg.timer=0;bg.idleUpdate();assert(bg.live)
console.log('PASS single ignition, soft scan, mute, title music, background and playback transitions')
