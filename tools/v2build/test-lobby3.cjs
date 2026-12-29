const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const get=n=>fs.readFileSync(__dirname+'/'+n,'utf8')
for(const n of ['gridfx.js','uifx.js','skin.css'])assert(get('../../index.html').includes(get(n)),n)
function make(){
 const values={},classes=new Set()
 return {textContent:'',style:{setProperty(k,v){values[k]=v}},values,classes,classList:{add(...a){a.forEach(v=>classes.add(v))},toggle(k,v){v?classes.add(k):classes.delete(k)}}}
}
let update;const hud=make(),tr=make(),pow=make(),temp=make(),state=make(),lever=make()
pow.parentElement=make();temp.parentElement=make()
const dom={querySelector:()=>hud,getElementById:k=>({vPw:pow,vTp:temp,vState:state,vLv:lever,vTr:tr})[k]}
vm.runInNewContext(get('uifx.js').split('// ---------- 3.0 lobby telemetry:')[1].split('\n').slice(1).join('\n'),{document:dom,MutationObserver:class{constructor(f){update=f}observe(){}}})
assert.equal(hud.values['--md3-power'],0);pow.textContent='65';temp.textContent='1,545';lever.textContent='70%';state.textContent='RUN · LOOP';update()
assert.equal(hud.values['--md3-power'],.65);assert.equal(hud.values['--md3-temp'],.5);assert.equal(tr.values['--md3-lever'],.7);assert(!hud.classes.has('md3-hot'))
pow.textContent='99';state.textContent='MELTDOWN';update();assert(hud.classes.has('md3-hot'));pow.textContent='0';temp.textContent='290';state.textContent='STANDBY';update();assert(!hud.classes.has('md3-hot'));assert.equal(hud.values['--md3-temp'],0)
const grid=get('gridfx.js'),src=grid.slice(grid.indexOf('function chamber('),grid.indexOf(' // ── 한 번만'))
const trace=[],classes=new Set(),context=new Proxy({createLinearGradient(){return {addColorStop(){}}}},{get(t,k){return t[k]||((...a)=>trace.push([k,...a]))},set(t,k,v){t[k]=v;return true}})
const env={PAT:'grid',W:1360,H:940,document:{body:{classList:{contains:k=>classes.has(k)}}},A:x=>x,mix:(x,y)=>x}
vm.runInNewContext(src,env);env.chamber(context,{cx:443,cy:470,R:188},false,{getBoundingClientRect:()=>({left:888})},804)
assert(trace.some(a=>a[0]==='clip'&&a[1]==='evenodd'));assert(trace.some(a=>a[0]==='fillText'&&a[1].includes('OBSERVATION BAY')));trace.length=0
env.PAT='stars';env.chamber(context,{cx:443,cy:470,R:188},false,null,804);assert.equal(trace.length,0)
env.PAT='grid';classes.add('vshow');env.chamber(context,{cx:443,cy:470,R:188},false,null,804);assert.equal(trace.length,0);classes.clear()
env.W=390;env.H=844;env.chamber(context,{cx:195,cy:250,R:55},true,null,360);assert(trace.some(a=>a[0]==='clip'));assert(!trace.some(a=>a[0]==='fillText'))
console.log('PASS true HUD readings, warning reset, responsive observation bay, wallpaper/show/pattern guards, core exclusion and embedded assets')
