// node tools/v2build/test-motion3.cjs
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=n=>fs.readFileSync(__dirname+'/'+n,'utf8');
const page=read('../../index.html');for(const name of ['skin.css','uifx.js','karly.js'])assert(page.includes(read(name)),name+' is synchronized');
function cl(start=[]){const s=new Set(start);return {contains:x=>s.has(x),toggle(x,v){if(v===undefined)v=!s.has(x);v?s.add(x):s.delete(x);return v}}}
function verifyUI(){
 const listeners={},mq={matches:false,addEventListener(k,f){this.change=f}},anims=[];const observers=[];
 const make=()=>({children:[],hidden:false,classList:cl(),disabled:false,getClientRects:()=>[{}],getAttribute:()=>null,matches:()=>false,closest:s=>s.includes('.vhead')?{}:null,animate(frames,options){const a={frames,options,cancelled:false,cancel(){this.cancelled=true;this.oncancel?.()}};anims.push(a);return a}});
 const brand=make(),head=make(),label=make(),pane=make(),button=make(),panel=make();pane.children=[make(),make()];button.closest=s=>s==='button'?button:s.includes('.vhead')||s.includes('#vSeg1')?{}:null;
 const B={classList:cl(['md-ready','ui-in'])},document={body:B,hidden:false,getElementById:id=>id==='vPanel'?panel:null,querySelector:s=>({'.vhead .vbrand':brand,'.vhead .vhbtns':head,'#vPanel>.vtbar':label,'#vBody>.pane:not([hidden])':pane}[s]||null),addEventListener(k,f){listeners[k]=f}};
 const h={document,window:{mdFx:{calm:()=>false},MDP:{cur:'hi'}},WP:{on:false},matchMedia:()=>mq,requestAnimationFrame:f=>f(),MutationObserver:class{constructor(f){observers.push(f)}observe(){}}};
 const src=read('uifx.js').split('// ---------- 3.0 terminal motion:')[1];vm.runInNewContext('// ---------- 3.0 terminal motion:'+src,h);
 assert(B.classList.contains('md-ui-motion'));assert(anims.length>=3);const init=anims.length;listeners.click({target:button});assert(anims.length>=init+3);assert(anims.some(a=>a.options.delay===22));
 const count=anims.length;button.disabled=true;listeners.click({target:button});assert.equal(anims.length,count);button.disabled=false;
 mq.matches=true;mq.change();assert(!B.classList.contains('md-ui-motion'));assert(anims.every(a=>a.cancelled));listeners.click({target:button});assert.equal(anims.length,count);
 mq.matches=false;mq.change();document.hidden=true;listeners.visibilitychange();assert(!B.classList.contains('md-ui-motion'));document.hidden=false;listeners.visibilitychange();assert(B.classList.contains('md-ui-motion'));h.window.mdFx.calm=()=>true;listeners.click({target:button});assert(!B.classList.contains('md-ui-motion'));
 console.log('PASS UI entry, stagger, press, disabled controls, reduced motion, hidden tab and calm preference');
}
function verifyKarly(){
 const listeners={},calls=[];const PET={on:true,mode:'off',next:99,x:80,y:120,dir:1,act:0,bob:0};let time=10;const mq={matches:false};
 const h={PET,WP:{on:false},introDone:true,tutOn:false,document:{hidden:false,body:{classList:cl()},addEventListener(k,f){listeners[k]=f}},window:{mdFx:{calm:()=>false}},matchMedia:()=>mq,performance:{now:()=>time*1000},PS:4,PH:54,kick:0,isPlaying:()=>true,KL:(ko,en)=>ko,KR:a=>a[0],petSay:(...v)=>calls.push(v),requestAnimationFrame:f=>f()};
 const src=read('karly.js').split('// ---------- 3.0 Karly:')[1];vm.createContext(h);vm.runInContext('// ---------- 3.0 Karly:'+src,h);
 const run=e=>vm.runInContext(e,h);assert.equal(run("pet3Action('edit',100,10)"),false);assert.equal(run("pet3Action('run',120,10)"),true);assert.equal(PET.next,11.3);assert.equal(run("pet3Action('mix',120,11)"),false);
 PET.mode='idle';time=12;assert.equal(run("pet3Update(12,'stand')"),'happy');assert.equal(PET.dir,1);assert.equal(calls.length,1);assert.equal(calls[0][2],true);assert.equal(run("pet3Update(14,'stand')"),'stand');
 h.kick=.9;PET.expression=null;run("pet3Update(14.1,'stand')");h.kick=0;run("pet3Update(14.2,'stand')");assert(PET.bob>0);PET.bob=0;mq.matches=true;h.kick=.9;run("pet3Update(15,'stand')");assert.equal(PET.bob,0);
 PET.on=false;assert.equal(run("pet3Action('run',120,20)"),false);PET.on=true;h.WP.on=true;assert.equal(run("pet3Action('run',120,20)"),false);h.WP.on=false;PET.drag={};assert.equal(run("pet3Action('run',120,20)"),false);
 console.log('PASS Karly context, cooldown, RUN appearance, quiet expression, audio reaction, calm, disabled and drag/wallpaper guards');
}
verifyUI();verifyKarly();
