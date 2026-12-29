// Deterministic, bounded B1 rewiring. Every legacy route and fixed clue cell remains reachable.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const html=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8');
const from=html.indexOf('const MAP=['),to=html.indexOf('function seedValue3',from);
const m=vm.runInNewContext(html.slice(from,to)+';({MAP,mazeLayout3,MAZE_T3,MAZE_G3,MAZE_C3})');
const base=m.MAP,trail=m.MAZE_T3;
function flood(rows,start){const q=[start],d=new Map([[start.join(','),0]]);for(let i=0;i<q.length;i++){const [r,c]=q[i];for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){const p=[r+dr,c+dc],k=p.join(',');if(p[0]>=17&&p[0]<=41&&p[1]>=1&&p[1]<=25&&rows[p[0]][p[1]]==='.'&&!d.has(k)){d.set(k,d.get(q[i].join(','))+1);q.push(p)}}}return d}
const dist=rows=>trail.slice(1).reduce((s,p,i)=>s+(flood(rows,trail[i]).get(p.join(','))??Infinity),0);
const original=dist(base),s0=m.mazeLayout3(base,0);
assert.equal(s0.rows.join('\n'),base.join('\n'));assert.equal(s0.opened.length,0);
const sig=new Set(),cuts={},ds=[];let maxClosed=0;
for(let n=1;n<=256;n++){
 const id=(Math.imul(n,0x9e3779b9)>>>0)||1,r=m.mazeLayout3(base,id),again=m.mazeLayout3(base,id);
 assert.equal(r.rows.join('\n'),again.rows.join('\n'));sig.add(r.rows.join('\n'));
 assert.equal(r.opened.length,m.MAZE_G3.length);assert(r.sealed.length<=2);maxClosed=Math.max(maxClosed,r.sealed.length);
 cuts[r.sealed.length]=(cuts[r.sealed.length]||0)+1;
 for(let i=0;i<base.length;i++)for(let j=0;j<base[i].length;j++)if(base[i][j]!==r.rows[i][j])assert(i>=22&&i<=38&&j>=2&&j<=24);
 const path=flood(r.rows,trail[0]);for(const p of [...trail,[29,9],[37,15],[21,7],[27,11],[31,19],[33,6],[39,20]])assert(path.has(p.join(',')),'anchor '+p);
 for(const pos of flood(base,trail[0]).keys())if(!r.sealed.some(p=>p.join(',')===pos))assert(path.has(pos),'disconnected '+pos);
 const d=dist(r.rows);assert(d<=original);ds.push(d*2.5);
}
assert(sig.size>220);assert(maxClosed>0);
console.log('PASS',sig.size,'layouts / 256 seeds; original trail',original*2.5,'m; seeded',Math.min(...ds),'-',Math.max(...ds),'m; closures',JSON.stringify(cuts));
// Storage schema remains compatible, and the seed travels with the actual checkpoint.
const h={window:{},localStorage:{getItem:()=>null,setItem(){}},addEventListener(){},document:{addEventListener(){}},location:{pathname:'/lab/index.html'}};
vm.runInNewContext(fs.readFileSync(__dirname+'/../storage.js','utf8'),h);
const blank={v:1,time:1,zone:'top',read:[],archive:[],lockers:[],level:0,status:'playing'};
for(const k of ['door','east','water','relay','dev','stairs','key','lift','done','seen','awake','complete'])blank[k]=false;
assert.equal(h.window.mdStorage.validate(blank).layoutSeed,0);for(const v of [1,398562391,0xffffffff])assert.equal(h.window.mdStorage.validate({...blank,layoutSeed:v}).layoutSeed,v);
for(const v of [null,-1,Infinity,0x100000000,'abc'])assert.equal(h.window.mdStorage.validate({...blank,layoutSeed:v}).layoutSeed,0);
assert(!html.includes('if(clueN()<clueAll().length)coreDeny()'));assert(html.includes('if(!BX.done)coreDeny();else runEnding()'));
console.log('PASS legacy, seed validation, progression-only final console');

// Exercise a confirmed new-game reload with a real session marker and old save.
const initEnd=html.indexOf('const S=2.5,H=3.2',from),init=html.slice(from,initEnd);
const session=new Map();let url='https://example.test/lab/index.html?fixed=1&from=shift&lang=ko';
let saved={...blank,time:99,layoutSeed:0},random=123456789;
function boot(){
 const env={window:{mdStorage:{read:()=>({data:saved})}},navigator:{userAgent:'browser'},URL,URLSearchParams,
 sessionStorage:{getItem:k=>session.get(k)??null,setItem:(k,v)=>session.set(k,v),removeItem:k=>session.delete(k)},
 location:{href:url,search:new URL(url).search,replace:v=>url=v},
 crypto:{getRandomValues:a=>{a[0]=random;return a}},saveTime:saved.time};
 return vm.runInNewContext(init+';({layoutSeed3,layoutPending3,newLayout3,MAP,layout3})',env)
}
const legacy=boot();assert.equal(legacy.layoutSeed3,0);assert(legacy.newLayout3());assert.equal(saved.layoutSeed,0);
assert(new URL(url).searchParams.has('layout'));assert.equal(new URL(url).searchParams.get('from'),'shift');
const fresh=boot();assert.equal(fresh.layoutSeed3,random);assert(fresh.layoutPending3);assert.equal(session.size,0);
assert.notEqual(legacy.MAP.join('\n'),fresh.MAP.join('\n'));
assert.equal(boot().layoutSeed3,0,'URL alone cannot load a replacement seed');
saved={...saved,layoutSeed:fresh.layoutSeed3,time:100};assert.equal(boot().MAP.join('\n'),fresh.MAP.join('\n'));
random=123456790;assert(boot().newLayout3());const next=boot();assert(next.layoutPending3);assert.notEqual(next.MAP.join('\n'),fresh.MAP.join('\n'));
console.log('PASS confirmed replacement, consume-once marker, legacy resume, seed resume and distinct next run');
