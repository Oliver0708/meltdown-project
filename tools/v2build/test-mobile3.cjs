// node tools/v2build/test-mobile3.cjs
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=n=>fs.readFileSync(__dirname+'/'+n,'utf8');const html=read('../../index.html');for(const name of ['skin.css','mobui.js','karly.js'])assert(html.includes(read(name)),name+' synchronized');
function cl(start=[]){const s=new Set(start);return{contains:x=>s.has(x),add:x=>s.add(x),remove:x=>s.delete(x),toggle(x,v){if(v===undefined)v=!s.has(x);v?s.add(x):s.delete(x);return v}}}
const callbacks={},observers=[],resizes=[];
function el(h){const listeners={},attrs={},props={};return {listeners,attrs,props,offsetHeight:h,classList:cl(),style:{setProperty:(k,v)=>props[k]=v,removeProperty:k=>delete props[k]},setAttribute:(k,v)=>attrs[k]=v,addEventListener(k,f,c){(listeners[k]??=[]).push({f,c})},getBoundingClientRect:()=>({height:h}),setPointerCapture(){},insertBefore(b){this.full=b}}}
const B=el(900),panel=el(260),grip=el(44),tr=el(100),nav=el(56),full=el(44);let t=1000;
const document={body:B,getElementById:id=>({vPanel:panel,vGrip:grip,vTr:tr}[id]),querySelector:()=>nav,createElement:()=>full};
const h={document,window:{MD_LANG:'ko',visualViewport:{addEventListener:(k,f)=>callbacks.vv=f}},innerWidth:390,innerHeight:844,performance:{now:()=>t},addEventListener:(k,f)=>callbacks[k]=f,requestAnimationFrame:f=>f(),MutationObserver:class{constructor(f){observers.push(f)}observe(){}},ResizeObserver:class{constructor(f){resizes.push(f)}observe(){}}};
const src=read('mobui.js').split('// ---------- 3.0 portrait mobile console:')[1];vm.runInNewContext('// ---------- 3.0 portrait mobile console:'+src,h);
const emit=(e,k,evt={})=>{for(const {f} of e.listeners[k]||[])f(evt)};
const drag=(dy,type='touch',id=1,cancel=false)=>{t+=1000;emit(grip,'pointerdown',{pointerType:type,pointerId:id,clientY:500});emit(grip,'pointermove',{pointerId:id,clientY:500+dy});if(type==='touch'||type==='pen'){if(Math.abs(dy)>9)assert(B.classList.contains('md3-panel-drag'))}emit(grip,cancel?'pointercancel':'pointerup',{pointerId:id});assert(!B.classList.contains('md3-panel-drag'))};
assert(B.classList.contains('md3-mobile-console'));assert.equal(B.props['--md3-nav-h'],'56px');assert.equal(B.props['--md3-deck-h'],'100px');assert.equal(full.textContent,'↑ FULL');assert.equal(grip.attrs['aria-expanded'],'true');
emit(full,'click');assert(panel.classList.contains('md3-tall'));assert.equal(full.textContent,'↓');emit(full,'click');assert(panel.classList.contains('md3-compact'));assert(!panel.classList.contains('md3-tall'));
drag(-90);assert(panel.classList.contains('md3-tall'));drag(90);assert(!panel.classList.contains('md3-tall'));assert(!panel.classList.contains('min'));drag(90);assert(panel.classList.contains('min'));assert.equal(grip.attrs['aria-expanded'],'false');
let prevented=false,stopped=false;emit(grip,'click',{detail:1,preventDefault(){prevented=true},stopImmediatePropagation(){stopped=true}});assert(prevented&&stopped,'drag must not also toggle click');
drag(-90);assert(!panel.classList.contains('min'));assert(!panel.classList.contains('md3-tall'));drag(-90,'touch',1,true);assert(!panel.classList.contains('md3-tall'));drag(-90,'mouse');assert(!panel.classList.contains('md3-tall'));
tr.offsetHeight=114;nav.offsetHeight=60;resizes[0]();assert.equal(B.props['--md3-deck-h'],'114px');assert.equal(B.props['--md3-nav-h'],'60px');
h.innerWidth=844;h.innerHeight=390;callbacks.resize();assert(!B.classList.contains('md3-mobile-console'));assert(!panel.classList.contains('md3-tall'));h.innerWidth=390;h.innerHeight=844;callbacks.resize();assert(B.classList.contains('md3-mobile-console'));
B.classList.add('ed-on');panel.classList.remove('md3-compact');observers[0]();assert.equal(full.textContent,'↓');emit(full,'click');assert(panel.classList.contains('md3-compact'));assert.equal(full.textContent,'↑ FULL');
console.log('PASS measured dock, mobile snap states, touch drag, cancellation, click suppression, keyboard button, editor and orientation');
