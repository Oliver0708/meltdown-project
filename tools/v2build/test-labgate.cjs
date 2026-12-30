const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const read=p=>fs.readFileSync(__dirname+'/'+p,'utf8')
const root=fs.readFileSync(__dirname+'/../../index.html','utf8')
const noop=()=>{}
for(const name of ['core3d.js','labgate.js'])assert(root.includes(read(name)),name)
// Mobile opening and closing uses the same iframe, not a new navigation on resize.
for(const mobile of [true,false]){
 const timers=[],events={},children=[],calls=[],classList={add:noop,remove:noop}
 const node=tag=>({tag,classList,style:{},contentWindow:{},appendChild(n){children.push(n)},append:noop,remove:noop,setAttribute:noop,addEventListener(k,f){this[k]=f},focus(){calls.push('focus')}})
 const window={__mdAR:{enterOverlay(){calls.push('audio-lock');return 17},leaveOverlay(t){assert.equal(t,17);calls.push('audio-release')}},C3D:{suspendForLab(){calls.push('suspend')},resumeAfterLab(){calls.push('resume')}}}
 const box={window,document:{body:node('body'),createElement:node,addEventListener:noop},
  navigator:{userAgent:mobile?'iPhone':'Desktop',maxTouchPoints:mobile?5:0},matchMedia:()=>({matches:mobile}),
  setTimeout:(fn,ms)=>timers.push({fn,ms}),setInterval:noop,requestAnimationFrame:fn=>fn(),
  addEventListener:(k,f)=>events[k]=f}
 vm.runInNewContext(read('labgate.js'),box)
 window.mdLabOpen('resume',true);window.mdLabOpen('resume',true)
 assert.deepEqual(calls,mobile?['audio-lock','suspend']:['audio-lock'])
 const attach=timers.find(t=>t.ms===1550);attach.fn();const frame=children.find(n=>n.tag==='iframe')
 assert(frame&&children.filter(n=>n.tag==='iframe').length===1)
 frame.load();assert.equal(calls.includes('focus'),!mobile)
 // Unrelated messages/rotation must not close the iframe.
 events.message({data:{md:'lab-exit'},source:{}});assert(!timers.some(t=>t.ms===700))
 events.message({data:{md:'lab-exit'},source:frame.contentWindow});timers.find(t=>t.ms===700).fn()
 assert.equal(calls.includes('resume'),mobile);assert(calls.includes('audio-release'));assert.equal(calls.filter(c=>c==='audio-release').length,1)
}
// The core GPU is released without changing the preference; retries while paused are ignored.
{
 const src=read('core3d.js'),a=src.indexOf('window.C3D={'),b=src.indexOf('\nsetTimeout(()=>',a)
 let made=0,stopped=0
 const window={MDGL:true},box={window,localStorage:{getItem:()=>null},navigator:{hardwareConcurrency:8},
 document:{createElement:()=>({getContext:()=>({getExtension:()=>null}),addEventListener:noop})},
 innerWidth:844,innerHeight:390,rods:[],mdCore3D:()=>{made++;return {stop(){stopped++}}}}
 vm.runInNewContext(src.slice(a,b),box)
 const k=window.C3D;k.init();assert.equal(made,1);assert(k.on)
 k.suspendForLab();assert.equal(stopped,1);assert(k.want&&!k.on&&!k.k)
 k.init();assert.equal(made,1)
 k.resumeAfterLab();assert.equal(made,2);assert(k.on&&k.want)
}
console.log('PASS single basement iframe, no mobile focus, core GPU suspension and restore')
