const fs=require('node:fs'),assert=require('node:assert/strict')
const src=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8')
const part=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert(i>=0&&j>i);return src.slice(i,j)}
const {scareAllowed3,scareReady3,scareCommit3,scarePath3}=new Function(part('const SC3=','const scareShadow3=')+part('function scarePath3(','function scare3State(')+';return {scareAllowed3,scareReady3,scareCommit3,scarePath3}')()
const v={play:true,reading:false,hidden:false,auto:false,caught:false,ended:false,load:false,paused:false,scripted:false,zone:'maze',enemy:'patrol',distance:16,time:80,started:0,entered:60,quiet:0};
const s={next:0,count:0,used:new Set(),zones:new Set(),seed:3}
assert(scareReady3(s,v))
for(const k of ['reading','hidden','auto','caught','ended','load','paused','scripted'])assert(!scareAllowed3({...v,[k]:true}),k)
for(const enemy of ['chase','search','stare','behind','peek','vanish'])assert(!scareAllowed3({...v,enemy}),enemy)
assert(!scareAllowed3({...v,distance:8}));assert(!scareAllowed3({...v,time:30}));assert(!scareAllowed3({...v,entered:79}));assert(!scareAllowed3({...v,zone:'top'}));assert(!scareAllowed3({...v,quiet:100}))
assert(scareCommit3(s,'knock',v));assert(s.next>=158&&s.next<=190);assert(!scareCommit3(s,'suit',v))
const next={...v,time:s.next+1,zone:'lab'};assert(!scareCommit3(s,'knock',next));assert(scareCommit3(s,'suit',next))
assert(!scareCommit3(s,'shadow',{...next,time:s.next+1}));assert(scareCommit3(s,'shadow',{...next,zone:'e5',time:s.next+1}));assert(!scareReady3(s,{...v,time:s.next+100,zone:'e6'}))
const path=scarePath3(5,5,0,()=>true,()=>true);assert(path&&path.mid[1]<5)
assert.equal(scarePath3(5,5,0,()=>false,()=>true),null);assert.equal(scarePath3(5,5,0,()=>true,()=>false),null)
console.log('PASS context gating, cooldown, unique zone/type, three-event cap and wall-checked path')
// Exercise the real scene and director without a GPU, using the existing world harness.
const setup=fs.readFileSync(__dirname+'/test-space.cjs','utf8').split('const test=')[0]
const checks=`
yaw=0;pitch=0;buildNav();zoneInit();state='play';regSet('maze',true);P.x=41.25;P.z=100;cam.position.set(P.x,1.6,P.z);
let t=now()+100;ev.playAt=t-90;SC3.zone=RG.cur;SC3.entered=t-20;SC3.next=0;EN.st='patrol';EN.x=P.x+20;EN.z=P.z;figure.visible=false;
const saved=[EN.x,EN.z,EN.st,EN.path];
const f=FAKES.find(q=>q.head&&!q.turned),r=f.head.rotation,from=[r.x,r.y,r.z],to=[.32,.5,.08];
SC3.active={kind:'suit',f,start:t,duration:.24,from,to};f.turned=true;
scareTick3(t+.12,.12);assert(Math.abs(f.head.rotation.y-from[1])>0);scareTick3(t+.30,.12);assert.deepEqual([f.head.rotation.x,f.head.rotation.y,f.head.rotation.z],to);assert(!SC3.active)
const avail=()=>{const sectors=[];for(let r=1;r<ROWS-1;r++)for(let c=1;c<COLS-1;c++)if(MAP[r][c]==='.'&&REGOF(c*S,r*S)==='maze'&&free(c*S,r*S))sectors.push([c*S,r*S]);for(const [x,z] of sectors)for(let i=0;i<8;i++){const q=scarePath3(x,z,i*Math.PI/4,(u,w)=>free(u,w)&&!solidP(u,w),(u,w)=>los(x,z,u,w));if(q)return {x,z,q}}};const spot=avail();assert(spot)
P.x=spot.x;P.z=spot.z;EN.x=P.x+20;EN.z=P.z;
const before=[EN.x,EN.z,EN.st,EN.path];SC3.active={kind:'shadow',start:t,duration:.58,...spot.q};scareTick3(t+.29,.1);assert(scareShadow3.g.visible);assert(scareShadow3.m.opacity>0);assert(scareShadow3.g.userData.noCol);
assert(scareShadow3.legs.length===2&&scareShadow3.arms.length===2&&scareShadow3.head);
let shapeN=0;scareShadow3.g.traverse(o=>{if(o.isMesh&&o.visible){assert(o.geometry.type!=='BoxGeometry');shapeN++}});assert(shapeN>5);
const swing=scareShadow3.legs[0][0].quaternion.clone();scareTick3(t+.42,.13);assert(scareShadow3.g.visible);assert(Math.abs(swing.dot(scareShadow3.legs[0][0].quaternion))<.99999);
reading={};scareTick3(t+.44,.02);assert(!scareShadow3.g.visible&&!SC3.active);reading=null;
assert.deepEqual([EN.x,EN.z,EN.st,EN.path],before);assert(!OB.some(o=>o===scareShadow3.g));
// A real suit is observed for a short while, looked away from, then looked at again.
let watchSpot=null;
outer:for(const f of FAKES){if(f.turned||!f.head)continue;const x=f.g.position.x,z=f.g.position.z;for(let i=0;i<32;i++){const a=i*Math.PI/16,u=x+Math.sin(a)*2.7,w=z+Math.cos(a)*2.7;const zone=REGOF(u,w);if(zone==='top'||!free(u,w)||solidP(u,w)||!los(u,w,x,z))continue;watchSpot={f,u,w,zone,yaw:a};break outer}}
assert(watchSpot,'reachable suit');
P.x=watchSpot.u;P.z=watchSpot.w;yaw=watchSpot.yaw;pitch=0;regSet(watchSpot.zone,true);SC3.zone=RG.cur;SC3.entered=t-20;SC3.next=0;SC3.count=0;SC3.used.clear();SC3.zones.clear();EN.x=P.x+20;EN.z=P.z;moving=false;
for(let i=0;i<9;i++)scareTick3(t+.4+i*.06,.06);assert(SC3.watch&&SC3.watch.seen>.32&&!SC3.active);
yaw+=Math.PI;scareTick3(t+1,.06);assert(SC3.watch?.away);yaw-=Math.PI;scareTick3(t+1.15,.06);assert(SC3.active?.kind==='suit');assert(SC3.used.has('suit'));assert(SC3.next>=t+1.15+78);scareFinish3();
console.log('PASS observed-look-away-return trigger and actual cooldown');
console.log('PASS actual fake rig turns, apparition visibility, cancellation on reading, enemy and collision unchanged');
`
new Function('require','__dirname','checks',setup+`new Function('msAdvance','events','assert',...Object.keys(context),js.replace('yaw=0;pitch=0;tick();intro();',checks))(n=>{ms+=n},events,assert,...Object.values(context))`)(require,__dirname,checks)
