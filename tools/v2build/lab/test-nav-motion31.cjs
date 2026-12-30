// Actual world navigation and collision recovery, no rendering/audio mocks
// of the actor's navigation function itself.
const fs=require('node:fs')
const setup=fs.readFileSync(__dirname+'/test-space.cjs','utf8').split('const test=')[0]
const checks=`
yaw=0;pitch=0;buildNav();zoneInit();state='play';scene.updateMatrixWorld(true);
let blocked=null;
outer:for(let j=2;j<GH-2;j++)for(let i=2;i<GW-2;i++){
 const c=j*GW+i;if(NAV[c])continue;
 for(const n of [c-1,c+1,c-GW,c+GW])if(NAV[n]){const a=cellXZ(c),b=cellXZ(n);if(!lockerBlocked(...a)&&!solid(...b)){blocked={a,b};break outer}}
}
assert(blocked);
for(const fps of [15,30,60,120]){
 let a={x:blocked.a[0],z:blocked.a[1],ry:0,st:'patrol',path:[blocked.b]},dt=1/fps;
 for(let j=0;j<fps*2;j++){operatorStep31(a,j*dt,dt,1.35);assert(free(a.x,a.z),'entered blocked near waypoint')}
 a={x:blocked.b[0],z:blocked.b[1],ry:0,st:'patrol',path:[blocked.a]};
 for(let j=0;j<fps*2&&!free(a.x,a.z);j++)operatorStep31(a,j*dt,dt,1.35);
 assert(free(a.x,a.z),'did not walk out of invalid nav cell');
 const routePairs=[];
 for(const [x,z,nx,nz] of DOORS){
  if(REGOF(x,z)!=='lab')continue;
  const a=[x+nx*1.5,z+nz*1.5],b=[x-nx*1.5,z-nz*1.5];
  if(!free(...a)||!free(...b))continue;
  const path=fpath(...a,...b);
  if(path.length&&routeMeters(...a,path)<12)routePairs.push([a,b,path]);
  if(routePairs.length>=6)break;
 }
 if(routePairs.length<3){const nodes=WAY.map(w=>[w[1]*S,w[0]*S]).filter(p=>REGOF(...p)==='lab'&&free(...p));for(let i=1;i<nodes.length&&routePairs.length<6;i++){const a=nodes[i-1],b=nodes[i],path=fpath(...a,...b);if(path.length&&routeMeters(...a,path)<35)routePairs.push([a,b,path])}}
 assert(routePairs.length>0,'no laboratory test route');
 for(const [start,finish,path] of routePairs){
  a={x:start[0],z:start[1],ry:0,st:'patrol',path:path.map(q=>q.slice())};
  const dur=routeMeters(...start,path)/1.55+6;
  for(let j=0;j<fps*dur&&a.path.length;j++){const x=a.x,z=a.z,m=operatorStep31(a,j*dt,dt,1.55);assert(free(a.x,a.z),'wall crossing');assert(Math.abs(Math.hypot(a.x-x,a.z-z)-m)<1e-8)}
  assert(Math.hypot(a.x-finish[0],a.z-finish[1])<.25,'stuck near laboratory opening '+[fps,start,finish,a.x,a.z]);
 }
 console.log('PASS blocked waypoint, walk-out recovery, laboratory routes',fps,routePairs.length)
}
`
new Function('require','__dirname','checks',setup+`new Function('msAdvance','events','assert',...Object.keys(context),js.replace('yaw=0;pitch=0;tick();intro();',checks))(n=>{ms+=n},events,assert,...Object.values(context))`)(require,__dirname,checks)
