// Actual generated world: early descent must have a reachable, out-of-sight operator.
// No WebGL/GPU assertion; production geometry, collisions and nav run in CPU harness.
const fs=require('node:fs');
const boot=fs.readFileSync(__dirname+'/test-space.cjs','utf8');
const setup=boot.slice(0,boot.indexOf('const test='));
const test=`
yaw=0;pitch=0;buildNav();zoneInit();eastTick(1,.016);bTick(1,.016);r13Tick(1,.016);state='play';scene.updateMatrixWorld(true);
EN.st='hang';DREAD3.wakeAt=0;DREAD3.wakeDone=false;
P.x=41.25;P.z=129.5;regSet('top',true);assert(!dreadWake3(20));assert.equal(DREAD3.wakeAt,0);
P.x=41.25;P.z=100;regSet('maze',true);assert(!dreadWake3(21));assert.equal(DREAD3.wakeAt,33);
reading=items[0];assert(!dreadWake3(34));reading=null;assert(!dreadWake3(32));assert(dreadWake3(34),'no early threat on layout '+layoutSeed3);
assert(DREAD3.wakeDone&&EN.st==='patrol'&&EN.lvMin===2);assert(eDist()>=10&&eDist()<=27);assert(!los(EN.x,EN.z,P.x,P.z));assert(free(EN.x,EN.z));assert(fpath(P.x,P.z,EN.x,EN.z).length);assert(!dreadWake3(70));
const old=[EN.x,EN.z];patrolNext();assert.deepEqual([EN.x,EN.z],old,'patrol must not teleport');
assert(EN.path.length,'operator must have a real patrol route');let x=EN.x,z=EN.z;for(const [a,b] of EN.path){assert(clearSeg(x,z,a,b));x=a;z=b}
console.log('PASS early live pursuit threat on layout',layoutSeed3,'distance',eDist().toFixed(1),'path',routeMeters(EN.x,EN.z,EN.path).toFixed(1));
`;
new Function('require','__dirname',setup+`
new Function('msAdvance','events','assert',...Object.keys(context),js.replace('yaw=0;pitch=0;tick();intro();',${JSON.stringify(test)}))(n=>{ms+=n},events,assert,...Object.values(context))
`)(require,__dirname);
