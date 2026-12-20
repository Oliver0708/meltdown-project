// 수첩과 단서 공개 시점 검사. @napi-rs/canvas 필요.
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
const all=clueAll(),by=k=>all.find(o=>o.id===k||o.title===k)
assert.equal(all.length,45)
assert.equal(new Set(all.map(o=>o.id)).size,45)
const reset=()=>{for(const o of all)o.read=false}
for(const o of all){
 reset();assert(originalMemo(o),o.id);target=o;interact();assert(reading===o,o.id);closeRead()
 bookOpen();assert(BOOK.sel===o,o.id);assert.equal($('bm').textContent,memoOf(o));closeRead()
 assert.equal(bookFound().length,2)
 assert(!/0[.,: ]*6[.,: ]*1[.,: ]*4|02:14|0214/.test([o.title,o.text,memoOf(o)].join(' ')),o.id)
}
reset()
for(let mask=0;mask<16;mask++){
 const expected=Array.from('0614',(d,i)=>mask&(1<<i)?d:'_').join(' ')
 PIECES.forEach((p,i)=>p.read=!!(mask&(1<<i)))
 codeUpd();assert.equal(liningDigits(),expected);assert(lockText().includes(expected))
 for(const p of PIECES.filter(o=>o.read))assert(memoOf(p).includes(expected))
}
for(const [a,b,line] of parallels){
 for(const [x,y] of [[a,b],[b,a]]){
  reset();assert(by(x),x);by(x).read=true;assert(!memoOf(by(x)).includes(line))
  by(y).read=true;assert(memoOf(by(x)).includes(line))
 }
}
reset();BX.cctv.read=true
assert(!memoOf(BX.cctv).includes('문에는'));useLock2(bLock)
assert($('rx').textContent.includes('02:□□'));assert(memoOf(BX.cctv).includes('문에는'));closeRead()
assert(by('폴라로이드 · 승강기 당번').text.includes('△'))
assert(by('보관함 지급 대장').text.includes('△  09'))
assert.equal(REGOF(by('A').pos.x,by('A').pos.z),'lab')
assert.equal(REGOF(by('F').pos.x,by('F').pos.z),'lab')
reset();for(const o of [...all].reverse()){target=o;msAdvance(20);interact();closeRead()}
assert.equal(clueN(),45);assert.equal(bookFound().length,46)
console.log('PASS 45 records, 16 lining states, bidirectional notebook links, camera and duty roster')
`
new Function('msAdvance','events','assert',...Object.keys(context),js.replace('yaw=0;pitch=0;tick();intro();',test))(n=>{ms+=n},events,assert,...Object.values(context))
