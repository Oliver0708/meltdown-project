const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8');
const cut=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b));
const ev=[],dst={},AC={currentTime:1};let recorded=true;
const fn=new Function('AC','eStepP','setP','actorPlay27','sbPlay','thud','caption16','wadeAt','clamp',
 cut('function crawlFoot49(','function crawlDrive43(')+'\nreturn crawlFoot49')
 (AC,dst,(...a)=>ev.push(['position',...a]),(...a)=>{ev.push(['record',...a]);return recorded},(...a)=>ev.push(['fallback',...a]),(...a)=>ev.push(['weight',...a]),(...a)=>ev.push(['caption',...a]),()=>false,(x,a,b)=>Math.min(b,Math.max(a,x)));
const q={near:3.4,heading:0,phase:'charge'};
fn(q,10,11,0);assert.equal(ev.length,0);
for(let i=0;i<17;i++){q.near=Math.max(0,3.4-i*.2);fn(q,10,11+i*.2,.20)}
const records=ev.filter(e=>e[0]==='record'),weights=ev.filter(e=>e[0]==='weight');
assert(records.length>=4&&records.length<=6);assert.equal(records.length,weights.length);
assert(records.every((r,i)=>r[1]===(i%2?'brace':'step')&&r[3]===dst&&r[4]>.94&&r[5]<.92));
assert(records.at(-1)[4]>records[0][4]);assert(weights.at(-1)[1]>weights[0][1]);
assert(ev.filter(e=>e[0]==='position').every(e=>e[1]===dst&&e[3]===.18));
const n=ev.length;fn(q,10,14,0);assert.equal(ev.length,n);
recorded=false;fn({near:.4,heading:Math.PI/2},20,22,.1);assert(ev.some(e=>e[0]==='fallback'&&e[1]==='eheel3'));
assert(src.includes('if(!CRAWL43.event)eStepSound(EN.stepPh)'),'no ordinary step duplication while charging');
console.log('PASS distance-driven, heavier alternating recorded charge footfalls with growing weight, spatial position and fallback',records.map(r=>r[4].toFixed(2)).join(', '));
