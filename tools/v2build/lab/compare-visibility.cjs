const fs=require('fs'),assert=require('assert/strict')
global.window={};require('../../../mdgl.js')
const T=window.MDGL.THREE
const src=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8')
const cut=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)))
const map=cut(src,'const MAP=[','const solid=')+cut(src,'const LV=2*H','const solidP=')
function setup(s){return new Function('T','cam',map+cut(s,'const OC={on:false','const _fv=')+cut(s,' OC.C=COLS;',' OC.rg={};')+'OC.on=true;OC.rg={};OC.F=[];return {OC,occTick,MAP,cam}')(T,{position:new T.Vector3()})}
const a=setup(fs.readFileSync(process.argv[2],'utf8')),b=setup(src)
const route=[]
a.MAP.forEach((row,r)=>[...row].forEach((ch,c)=>{if('.,S'.includes(ch))route.push([c*2.5+.25,0,r*2.5-.1])}))
function sample(q,p){q.cam.position.set(...p);q.occTick();return q.OC.v}
for(const p of route) assert.deepEqual(sample(a,p),sample(b,p))
for(let j=0;j<6;j++)for(const q of j%2?[b,a]:[a,b]){
 const t=performance.now();for(const p of route)sample(q,p)
 console.log(route.length,q===a?'old':'new',(performance.now()-t).toFixed(2))
}
