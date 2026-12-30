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
assert.equal(all.length,40)
assert(!all.some(o=>['EN7','EN15','EN16','EN17','EN19'].includes(o.id)))
assert.equal(new Set(all.map(o=>o.id)).size,40)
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
  const buttons=[];$('threads').appendChild=b=>buttons.push(b)
  bookShow(by(x),true);assert.equal(buttons.length,0)
  by(y).read=true;assert(memoOf(by(x)).includes(line))
  bookShow(by(x),true);assert.equal(buttons.length,1)
  buttons[0].onclick({stopPropagation(){}});assert.equal(BOOK.sel,by(y))
  $('threads').appendChild=()=>{}
 }
}
reset();BX.cctv.read=true
assert(!memoOf(BX.cctv).includes('문에는'));useLock2(bLock)
assert($('rx').textContent.includes('02:□□'));assert(memoOf(BX.cctv).includes('문에는'));closeRead()
assert(by('폴라로이드 · 승강기 당번').text.includes('△'))
assert(by('보관함 지급 대장').text.includes('△  09'))
assert.equal(REGOF(by('A').pos.x,by('A').pos.z),'lab')
assert.equal(REGOF(by('F').pos.x,by('F').pos.z),'lab')
const photos=all.filter(o=>o.photo);assert.equal(photos.length,6);for(const o of photos){bookShow(o,true);assert(!$('bflip').hidden);$('bflip').onclick();assert(!$('bback').hidden&&$('bback').textContent);$('bflip').onclick();assert($('bback').hidden)}
for(const [k,[other,text]] of Object.entries(rubbings)){reset();by(k).read=true;bookShow(by(k),true);const first=$('bimg').src;assert(first.startsWith('data:image'));assert(!$('btrace').textContent);by(other).read=true;bookShow(by(k),true);assert.equal($('btrace').textContent,text);assert.notEqual(first,$('bimg').src)}
reset();for(const o of [...all].reverse()){target=o;msAdvance(20);interact();closeRead()}
assert.equal(clueN(),40);assert.equal(bookFound().length,41)
const w=EAST.E5.wheels[2]
useValve(EAST.V[2]);useValve(EAST.V[2]);assert.deepEqual(EAST.E5.seq,[2])
pumpTick(.41);assert(w.rotation.x>0&&w.userData.pump.spray.visible)
pumpTick(1.3);assert.equal(w.rotation.x,5.35);assert(!w.userData.pump.spray.visible)
useValve(EAST.V[1]);pumpTick(2);assert(Math.abs(w.rotation.x)<.001);assert.equal(EAST.E5.seq.length,0)
for(const k of [2,0,1]){msAdvance(1400);useValve(EAST.V[k]);pumpTick(1.7)}
assert(EAST.E5.drain>0);assert(EAST.E5.wheels.every(o=>Math.abs(o.rotation.x-5.35)<.001))
reset()
shift13=shiftState13({complete:true,channel:0},false)
for(const [id,title] of [['N1','출입 기록부'],['N3','떨어진 출입증 두 장'],['N5','카메라 점검표']]){
 const clue=by(id);assert(clue.title.includes(title),clue.title)
 assert(!release13());assert(!memoOf(clue).includes('먹지에 남은 글씨'))
 target=clue;interact();closeRead();bookOpen(clue)
 assert($('bm').textContent.includes('먹지에 남은 글씨'));closeRead()
}
assert(release13());assert(memoOf(by('N1')).includes('노심실 콘솔'))
reset();assert(!release13())
assert.equal(FIELD3.length,10);assert.equal(new Set(FIELD3.map(o=>o.zone)).size,8);
const before=clueN();for(const it of FIELD3){
 assert(!archive11.has(it.id));target=it;interact();assert(reading===it);assert(it.read);closeRead();
 assert(archive11.has(it.id));assert.equal(clueN(),before);
 bookOpen(it);assert.equal(BOOK.sel,it);assert.equal($('bx').textContent,it.text);closeRead();
 lang16='en';assert.notEqual(tr16(it.text),it.text);lang16='ja';assert.notEqual(tr16(it.text),it.text);lang16='ko';
}
assert.equal(bookFound().length,11);assert.equal(archive11.size,10);
target=FIELD3[0];interact();closeRead();assert.equal(archive11.size,10);
const saved3=snapshot11('playing');assert.equal(saved3.read.length,0);assert.equal(saved3.archive.filter(k=>k.startsWith('FD')).length,10);
console.log('PASS ten optional observations, translations, notebook, idempotence, main clue independence');
console.log('PASS 40 records, 16 lining states, bidirectional notebook links, camera and duty roster')
`
new Function('msAdvance','events','assert',...Object.keys(context),js.replace('yaw=0;pitch=0;tick();intro();',test))(n=>{ms+=n},events,assert,...Object.values(context))
