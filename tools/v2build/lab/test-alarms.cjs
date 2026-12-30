// 오답 시 실제 내비게이션과 추격 이동 검사. @napi-rs/canvas 필요.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {createCanvas}=require('@napi-rs/canvas')
global.window={}
require('../../../mdgl.js')
const G=window.MDGL,T=G.THREE
const noop=()=>{},touch=process.argv.includes('--touch')
let ms=0
class Renderer{
 shadowMap={};capabilities={};debug={}
 getSize(v){return v.set(1024,768)}
 getPixelRatio(){return this.pr}
 setPixelRatio(v){this.pr=v}
 setSize(){}setClearColor(){}compile(){}render(){}setRenderTarget(){}
}
T.WebGLRenderer=Renderer
G.EffectComposer=class{addPass(){}setSize(){}setPixelRatio(){}render(){}}
function elem(tag){
 const o=tag==='canvas'?createCanvas(4,4):{style:{}}
 return Object.assign(o,{style:{},classList:{add:noop,remove:noop,toggle:noop},addEventListener:noop,appendChild:noop,append:noop,setAttribute:noop,querySelector:()=>elem('div'),querySelectorAll:()=>[],children:[],dataset:{}})
}
const nodes={},document={body:elem('div'),createElement:elem,addEventListener:noop,getElementById:id=>nodes[id]??=elem('canvas'),querySelectorAll:()=>[]}
const events={}
const context={document,window,innerWidth:1024,innerHeight:768,matchMedia:()=>({matches:touch}),addEventListener:(k,fn)=>events[k]=fn,devicePixelRatio:2,navigator:{userAgent:'node'},requestAnimationFrame:noop,setTimeout:noop,location:{search:''},performance:{now:()=>ms}}
Object.assign(window,context)
const html=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8')
const js=html.split('<script src="../mdgl.js"></script>')[1].split('<script>')[1].split('</script>')[0]
const test=`yaw=0;pitch=0;buildNav();zoneInit();eastTick(1,.016);bTick(1,.016);r13Tick(1,.016);
state='play';scene.updateMatrixWorld(true);
msAdvance(30000)
function resetAlarm(st){
 Object.assign(EN,{st,lvMin:0,lv:0,x:30,z:12,keyGrace:0,alarmT:0,cool:6,path:[]});ent.visible=st!=='off';
 EAST.E6.black=0;reading=null;
}
function enterCode(it,code){
 if(it===lockItem)useLock();else useLock2(it);
 prepareKeypad();
 for(const k of code)kpPress(k)
}
function trial(it,x,z,action,count=24){
 P.x=x;P.z=z;cam.position.set(x,1.6,z);regSet(REGOF(x,z),true);RG.load=0;
 yaw=Math.atan2(x-it.pos.x,z-it.pos.z);pitch=Math.atan2(it.pos.y-1.6,Math.hypot(x-it.pos.x,z-it.pos.z));
 let min=Infinity,max=0,slow=0;
 for(let n=0;n<count;n++){
  resetAlarm(['off','hang','patrol','chase'][n%4]);action(it);
  assert(!reading&&EN.st==='chase'&&EN.alarmT===(it.lock?10:8)&&EN.path.length,it.id);
  assert.equal(REGOF(EN.x,EN.z),REGOF(x,z));
  const d=routeMeters(EN.x,EN.z,EN.path);min=Math.min(min,d);max=Math.max(max,d);
  if(it.lock){
   assert(eDist()>=12&&!los(x,z,EN.x,EN.z),'spawn '+it.id+' '+eDist())
   assert.equal(EN.keyGrace,1.4)
  }
  assert(it.lock?d>=16&&d<=22:d>=8&&d<=15,it.id+' distance '+d);
  if(n===0&&!it.n){
   const pos=[EN.x,EN.z];puzzleAlarm();assert.deepEqual([EN.x,EN.z],pos);
   target=items[0];interact();assert(reading);for(let k=0;k<5;k++){msAdvance(20);tick()}assert(reading);assert(EN.alarmT<(it.lock?10:8),'active pursuit keeps running while reading');assert(Math.hypot(EN.x-pos[0],EN.z-pos[1])<.5);closeRead()
  }
  let frames=0;
  while(eDist()>1.8&&frames++<(it.lock?490:390)){msAdvance(20);if(it.lock&&n===0)tick();else{if(it.fn===bLocker)tickLockers(.02);updateEntity(now(),.02)}}
  assert(eDist()<=1.8,it.id+' '+[EN.x,EN.z,EN.st,eDist(),JSON.stringify(EN.path)]);
  if(it.lock)assert(frames*.02>=3.5);slow=Math.max(slow,frames*.02)
 }
 console.log(it.id,count,min.toFixed(1),max.toFixed(1),slow.toFixed(2))
}

// 키패드를 비스듬히 보거나 옆에 서도 새 출현 지점이 벽 너머에 있는지 확인한다.
for(const [it,x,z] of [[lockItem,18,50.2],[bLock,110,74.55]]){
 const zone=REGOF(x,z);regSet(zone,true);let n=0
 for(let i=0;i<24;i++)for(const r of [.78,1.25,1.75,2.2]){
  const a=it.pos.x+Math.cos(i*Math.PI/12)*r,b=it.pos.z+Math.sin(i*Math.PI/12)*r
  if(!free(a,b)||REGOF(a,b)!==zone)continue
  P.x=a;P.z=b;cam.position.set(a,1.6,b)
  yaw=Math.atan2(a-it.pos.x,b-it.pos.z);pitch=Math.atan2(it.pos.y-1.6,r)
  if(findTarget()!==it)continue
  n++;const q=planRoute(a,b,true)
  assert(q&&Math.hypot(q.a-a,q.b-b)>=12&&!los(q.a,q.b,a,b))
  const len=routeMeters(q.a,q.b,q.path)
  assert(len>=16&&len<=22)
 }
 assert(n>10);console.log('PASS keypad angles',it.id,n)
 // 이미 가까운 추격자는 순간이동하지 않는다. 연속 오답으로 보호 시간을 연장할 수 없다.
 P.x=x;P.z=z;resetAlarm('chase');EN.x=x;EN.z=z+.15
 assert(free(EN.x,EN.z));puzzleAlarm(true);assert(eDist()<.2)
 for(let i=0;i<60;i++){msAdvance(20);updateEntity(now(),.02)}
 assert(!caught&&EN.keyGrace>0&&EN.keyGrace<.25)
 puzzleAlarm(true);assert(EN.keyGrace<.25)
}
trial(lockItem,18,50.2,it=>enterCode(it,'0000'));
trial(bLock,110,74.55,it=>enterCode(it,'0000'));
trial(EAST.V[0],97.2,60,useValve);
trial(EAST.L[1],97.2,75,useLever);
trial(EAST.L[2],97.2,75.8,useLever);
torchOn=true;trial(BX.tr[1],132.5,70.7,bTray);
torchOn=false;trial(BX.tr[2],134.5,70.7,bTray);
for(const it of BX.acts.filter(a=>a.fn===bLocker&&a.n!==9))trial(it,it.pos.x,88.86,bLocker,1);
resetAlarm('patrol');bLocker(BX.acts.find(a=>a.id==='K9'));
enterCode(lockItem,'0614');assert(LOCK.unlocked);closeRead();
enterCode(bLock,'0214');assert(bLock.done);closeRead();
assert.equal(EN.st,'patrol');assert.equal(EN.alarmT,0);
`
new Function('msAdvance','events','assert',...Object.keys(context),js.replace('yaw=0;pitch=0;tick();intro();',test))(n=>{ms+=n},events,assert,...Object.values(context))
