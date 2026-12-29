// node tools/v2build/lab/test-light-audio.cjs
const fs=require('node:fs'),assert=require('node:assert/strict')
const src=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8')
function cut(a,b){const i=src.indexOf(a),j=src.indexOf(b,i+1);assert(i>=0&&j>i,a);return src.slice(i,j)}
const gen=new Function(cut('function sbGen(','const SB={ok:')+';return sbGen')()
for(const rate of [22050,44100,48000]){
 const bank=gen(rate,['step','steprun','swish'])
 for(const name of ['step','steprun','swish']){
  assert(bank[name].length>=4)
  for(const sample of bank[name]){
   const peak=sample.reduce((a,b)=>Math.max(a,Math.abs(b)),0)
   assert(peak>.1&&peak<=1)
   if(name==='steprun')assert(peak<.83)
  }
 }
 console.log('PASS buffers',rate)
}
const simulate=new Function('fps','speed','blocked','crouch',`
 const P={x:0,z:0},dt=1/fps,lerp=(a,b,t)=>a+(b-a)*t,ok=()=>!blocked,
 PUD=[],MPUD=[],wadeAt=()=>false,surfAt=()=>'',canRun=speed>3,runK=canRun?1:0,
 r13Feet=()=>{contacts++},step=(s,h)=>{count++;assertRun=h}
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
 ${cut("const echoTrail=","function ambTick(")}
 let stepAcc=1,bob=0,moving,runNow,splashNear,contacts=0,count=0,assertRun
 for(let i=0;i<fps*10;i++){
  const t=i*dt,mx=speed*dt,mz=0
  ${cut('const beforeX=P.x,beforeZ=P.z;', 'roll=lerp(roll,-fx*.025')}
 }
 if(contacts!==count)throw Error("foot contact count mismatch")
 return [count,runNow,assertRun]`)
for(const fps of [15,30,60,120]){
 const run=simulate(fps,3.9,false,false),walk=simulate(fps,2.1,false,false),duck=simulate(fps,1.05,false,true)
 assert(run[0]>=28&&run[0]<=30&&run[1]&&run[2])
 assert(walk[0]>=17&&walk[0]<=19&&!walk[2])
 assert(duck[0]<walk[0])
 assert.deepEqual(simulate(fps,3.9,true,false),[0,false,undefined])
 assert.equal(simulate(fps,0,false,false)[0],0)
 console.log('PASS 10s',fps,run[0],walk[0],duck[0])
}
global.window={};require('../../../mdgl.js')
const T=window.MDGL.THREE
for(const HQ of [true,false]){
 const cam=new T.PerspectiveCamera()
 const torch=new Function('T','cam','HQ','gfx','cookieTex',cut('const torch=new T.SpotLight','const torchFill=')+'return torch')(T,cam,HQ,{shadow:HQ?2048:512},{})
 assert.equal(torch.shadow.mapSize.width,HQ?2048:512)
 assert.equal(torch.shadow.camera.far,torch.distance)
}
const tick=new Function('T','VL','VPOOL','solidP',`
const ux16={flash:100},P={x:0,z:0},EN={st:'off'},cam={position:{y:2}},blackT=0,
 SURFACE={family:()=> 'flood'},REGOF=()=> 'e5',lerp=(a,b,t)=>a+(b-a)*t
 ${cut('function lightPath(', 'l.v.on*l.fade})}')+'l.v.on*l.fade})}'}
 return vlTick`)
const v={x:5,z:0,y:2,col:new T.Color(0xffffff),on:1,m:{color:new T.Color()},base:4,dist:9}
const l=new T.PointLight()
let wall=false
const update=tick(T,[v],[l],x=>wall&&x>2&&x<3)
for(let i=0;i<60;i++)update(i/60,1/60)
assert(l.intensity>3.9)
wall=true
for(let i=0;i<60;i++)update(i/60,1/60)
assert(l.intensity<.5&&l.intensity>0)
console.log('PASS shadow sizes and wall attenuation')
