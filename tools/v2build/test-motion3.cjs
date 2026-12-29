// node tools/v2build/test-motion3.cjs
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=n=>fs.readFileSync(__dirname+'/'+n,'utf8');
const page=read('../../index.html');for(const name of ['skin.css','uifx.js','karly.js'])assert(page.includes(read(name)),name+' is synchronized');
function cl(start=[]){const s=new Set(start);return {contains:x=>s.has(x),add:x=>s.add(x),remove:x=>s.delete(x),toggle(x,v){if(v===undefined)v=!s.has(x);v?s.add(x):s.delete(x);return v}}}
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
 const listeners={},calls=[];const PET={on:true,mode:'off',next:99,x:80,y:120,dir:1,act:0,bob:0,life:20,t:1,el:{classList:cl(),style:{setProperty(){}}}};let time=10;const mq={matches:false};
 const h={PET,WP:{on:false},introDone:true,tutOn:false,document:{hidden:false,body:{classList:cl()},getElementById:()=>null,addEventListener(k,f){listeners[k]=f}},window:{mdFx:{calm:()=>false}},matchMedia:()=>mq,performance:{now:()=>time*1000},addEventListener(){},innerWidth:1200,innerHeight:800,petFloorAt:()=>({y:800}),PS:4,PW:64,PH:54,kick:0,isPlaying:()=>true,KL:(ko,en)=>ko,KR:a=>a[0],petSay:(...v)=>calls.push(v),requestAnimationFrame:f=>f()};
 const src=read('karly.js').split('// ---------- 3.0 Karly:')[1];vm.createContext(h);vm.runInContext('// ---------- 3.0 Karly:'+src,h);
 const run=e=>vm.runInContext(e,h);assert.equal(run("pet3Action('edit',100,10)"),false);assert.equal(run("pet3Action('run',120,10)"),true);assert.equal(PET.next,11.3);assert.equal(run("pet3Action('mix',120,11)"),false);
 PET.mode='idle';time=12;assert.equal(run("pet3Update(12,'stand')"),'happy');assert.equal(PET.dir,1);assert.equal(calls.length,1);assert.equal(calls[0][2],true);assert.equal(run("pet3Update(14,'stand')"),'stand');
 h.kick=.9;PET.expression=null;run("pet3Update(14.1,'stand')");h.kick=0;run("pet3Update(14.2,'stand')");assert(PET.bob>0);PET.bob=0;mq.matches=true;h.kick=.9;run("pet3Update(15,'stand')");assert.equal(PET.bob,0);
 PET.on=false;assert.equal(run("pet3Action('run',120,20)"),false);PET.on=true;h.WP.on=true;assert.equal(run("pet3Action('run',120,20)"),false);h.WP.on=false;PET.drag={};assert.equal(run("pet3Action('run',120,20)"),false);
 console.log('PASS Karly context, cooldown, RUN appearance, quiet expression, audio reaction, calm, disabled and drag/wallpaper guards');
 // Desktop hover and a gentle/strong shake: old pet controls remain independent.
 PET.drag=null;PET.mode='idle';PET.expression=null;PET.x=300;PET.y=450;PET.act=2;mq.matches=false;time=30;
 run("PETC.next=0;PETC.cursor=petCSample(null,320,420,30,false)");assert.equal(run("petCUpdate(30,'stand')"),'wow');assert(run('!!PETC.watch'));
 const until=run('PETC.watch.until');run("petCUpdate(PETC.watch.until,'stand')");assert.equal(PET.mode,'cling');assert(PET.el.classList.contains('k-cling'));run("petCUpdate(PETC.cling.begin+.35,'held')");assert(run('PETC.cling.latched'));
 run("PETC.cursor=petCSample(null,320,420,PETC.cling.begin+.6);PETC.cursor=petCSample(PETC.cursor,333,420,PETC.cling.begin+.65);petCUpdate(PETC.cling.begin+.65,'held')");assert(run('PETC.cling.noticed'));assert.equal(PET.mode,'cling');
 run("PETC.cursor=petCSample(PETC.cursor,435,420,PETC.cling.begin+.67);petCUpdate(PETC.cling.begin+.67,'held')");assert.equal(PET.mode,'fall');assert(!PET.el.classList.contains('k-cling'));assert(PET.el.classList.contains('k-tumble'));assert(run('!!PETC.tumble'));
 const begin=run('PETC.tumble.begin');PET.mode='idle';run(`petCUpdate(${begin+1},'stand')`);assert.equal(PET.mode,'tumble');run(`petCUpdate(${begin+1.65},'sit')`);assert(PET.el.classList.contains('k-tumble'));run(`petCUpdate(${begin+1.95},'wow')`);assert.equal(PET.mode,'idle');assert(!PET.el.classList.contains('k-tumble'));assert(!run('PETC.tumble'));const said=calls.length;run(`petCUpdate(${begin+4.55},'stand')`);assert.equal(calls.length,said+1);assert.equal(PET.mode,'walk');assert(!run('PETC.grumble'));
 const cooldown=run('PETC.next');assert(cooldown>begin+30);assert.equal(run("petCUpdate(35,'stand')"),null);
 // Reduced motion, disabled pet and leaving the view safely prevent a cursor ride.
 run('PETC.next=0;PETC.attempts=0;PET.expression=null;PETC.cursor=petCSample(null,PET.x,PET.y-30,100,false)');mq.matches=true;assert.equal(run("petCUpdate(100,'stand')"),null);assert(!run('PETC.watch'));mq.matches=false;run('PETC.cursor=petCSample(null,PET.x,PET.y-30,101,true)');assert.equal(run("petCUpdate(101,'stand')"),null);
 run('PETC.cursor=petCSample(null,PET.x,PET.y-30,102,false);petCStart(102,PETC.cursor)');assert(PET.el.classList.contains('k-cling'));run('petCReset(103)');assert.equal(PET.mode,'idle');assert(!PET.el.classList.contains('k-cling'));
 console.log('PASS cursor gaze, latch, gentle anxiety, fast shake, fall, recovery, grumble, cooldown and reset');
 PET.mode='held';PET.drag=null;PET.y=795;time=110;const touch=run("({type:'touch',moved:false,cuddle:false,t:109000,sx:30,sy:40})");h.touch=touch;assert.equal(run('petTouchCuddle(touch,109500)'),false);assert.equal(run('petTouchCuddle(touch,109700)'),true);assert.equal(touch.cuddle,true);assert.equal(run('petDragIntent(touch,700,400,110000)'),'cuddle');assert.equal(touch.moved,false);assert.equal(run('petTouchCuddle(touch,110000)'),false);assert.equal(run('petTouchRelease(touch,false)'),true);assert.equal(PET.mode,'sit');assert.equal(PET.y,800);
 assert.equal(run("petTouchCuddle({type:'mouse',t:109000},110000)"),true);assert.equal(run("petTouchCuddle({type:'touch',moved:true,t:0},110000)"),false);
 const mouse=run("({type:'mouse',moved:false,cuddle:false,t:120000,sx:10,sy:10})");h.mouse=mouse;assert.equal(run('petDragIntent(mouse,14,14,120100)'),'wait');assert.equal(run('petDragIntent(mouse,40,50,120150)'),'drag');assert.equal(run('petDragIntent(mouse,300,400,121000)'),'drag');assert.equal(mouse.cuddle,false);
 // Exercise the actual pointerdown/move/up handlers, not only the detector.
 const elementEvents={},globalEvents={};const element={classList:cl(),style:{setProperty(){}},querySelector:()=>({}),setPointerCapture(){},releasePointerCapture(){},addEventListener(k,f){elementEvents[k]=f}};h.document.createElement=()=>element;h.document.body.appendChild=()=>{};h.addEventListener=(k,f)=>globalEvents[k]=f;h.snd=()=>{};PET.el=null;PET.drag=null;
 const source=read('karly.js');run(source.slice(source.indexOf('function petMake()'),source.indexOf('function petSpawn()')));run('petMake()');
 const event=(type,x,y,button=0,id=7)=>({type,pointerType:type==='touch'?'touch':'mouse',button,pointerId:id,clientX:x,clientY:y,preventDefault(){},stopPropagation(){}});
 time=200;PET.x=400;PET.y=795;PET.mode='idle';elementEvents.pointerdown(event('pointerdown',400,760,2));assert.equal(PET.drag,null);elementEvents.pointerdown(event('pointerdown',400,760));time=200.8;globalEvents.pointermove(event('pointermove',700,300));assert.equal(PET.x,400);assert.equal(PET.y,795);assert(PET.drag.cuddle);assert(PET.el.classList.contains('k-petting'));assert(!PET.drag.moved);time=201;globalEvents.pointerup(event('pointerup',700,300));assert.equal(PET.drag,null);assert(!PET.el.classList.contains('k-petting'));assert.equal(PET.x,400);assert.equal(PET.mode,'sit');
 time=202;PET.x=400;PET.y=795;elementEvents.pointerdown(event('pointerdown',400,760));time=202.1;globalEvents.pointermove(event('pointermove',450,710));assert.equal(PET.x,450);assert.equal(PET.y,745);assert(PET.drag.moved);time=203;globalEvents.pointermove(event('pointermove',500,700));assert.equal(PET.x,500);assert(!PET.drag.cuddle);globalEvents.pointerup(event('pointerup',500,700));assert.equal(PET.drag,null);
 time=204;PET.x=400;PET.y=795;const touchDown=event('touch',400,760);elementEvents.pointerdown(touchDown);time=204.8;globalEvents.pointermove({...event('touch',700,300),pointerId:8});assert.equal(PET.x,400);globalEvents.pointermove(event('touch',700,300));assert(PET.drag.cuddle);assert.equal(PET.x,400);elementEvents.lostpointercapture({...event('touch',700,300),type:'lostpointercapture'});assert.equal(PET.drag,null);assert.equal(PET.mode,'sit');
 console.log('PASS PC and touch long-press lock, actual pointer handlers, immediate drag, release and cancel');
}
verifyUI();verifyKarly();
