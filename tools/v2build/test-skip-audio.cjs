const vm=require('vm'),fs=require('fs'),assert=require('node:assert/strict')
const file=require('node:path').join(__dirname,'../../index.html')
function sim(skip,fps,active=true){
 const s=fs.readFileSync(file,'utf8')
 for(const m of s.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi))if(!m[1].includes('text/plain'))new vm.Script(m[2])
 const section=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)))
 let ticks=0,counts=0,max=0,fan=active,events=[],classes=new Set()
 const nop=()=>{},canvas=new Proxy({canvas:{width:10,height:10},createLinearGradient:()=>({addColorStop:nop})},{get:(o,k)=>o[k]||nop})
 const el={classList:{contains:x=>classes.has(x),add:(...x)=>x.forEach(y=>classes.add(y)),remove:nop},querySelectorAll:()=>[],getContext:()=>canvas,style:{}}
 const gain={value:.55,cancelScheduledValues:nop,setValueAtTime:(v,t)=>events.push([v,t]),linearRampToValueAtTime:(v,t)=>events.push([v,t]),setTargetAtTime:(v,t)=>events.push(['music',v])}
 const ctx={window:{},document:{body:el,createElement:()=>el,querySelector:()=>null},$v:()=>el,$:()=>el,performance:{now:()=>0},setTimeout:f=>f(),clearTimeout:nop,clearInterval:nop,setInterval:nop,AC:{currentTime:0},AM:{gain},VOL:{intro:1,idle:1},S_:{tick:()=>ticks++,count:()=>counts++,fanOff:()=>fan=false},IDLE:{mode:active?'cine':'idle',stage:6,live:active,ac:{currentTime:0},out:{gain}},idleVol:()=>.9,cineStop:nop,heatCol:()=>[1,2,3],heat:1,WP:{},ring:nop,W:100,H:100,dpr:1,introDone:false,powered:active,T:[],fitTitle:nop}
 vm.createContext(ctx)
 vm.runInContext(section('const rods=[];','\n')+section('const REV={on:false','// ---------- 타이틀 해독')+section('window.mdJumpTitle=function','function ignite()')+section('function idleIntroEnd(){','function idleUpdate(){'),ctx)
 if(skip){ctx.window.mdJumpTitle();ctx.window.mdJumpTitle();assert(classes.has('s4'))}else ctx.coreReveal(1.36)
 for(let i=0;i<fps*1.7;i++){let n=ticks;ctx.revealFx(canvas,0,0,20,i/fps);max=Math.max(max,ticks-n)}
 return {ticks,counts,max,fan,live:ctx.IDLE.live,events}
}
// Exercise the shipped title transition with a mock canvas and audio clock.
for(const fps of [10,30,60]){
 for(const active of [true,false]){
  const result=sim(true,fps,active)
  assert.equal(result.ticks+result.counts,0,'skip must not queue reveal sounds')
  assert.equal(result.fan,false)
  assert.equal(result.live,false)
  assert(result.events.some(([v,t])=>v===0&&t===.12))
  assert.deepEqual(result.events.at(-1),[.55,4.2])
 }
 const normal=sim(false,fps)
 assert(normal.ticks>0)
 assert.equal(normal.counts,2)
 console.log('PASS',fps,'fps')
}
