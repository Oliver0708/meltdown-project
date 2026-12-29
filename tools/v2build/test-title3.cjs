// node tools/v2build/test-title3.cjs
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=n=>fs.readFileSync(__dirname+'/'+n,'utf8'),html=read('../../index.html');
for(const n of ['skin.css','splash.js','city.js'])assert(html.includes(read(n)),n+' synchronized');
const splash=read('splash.js');assert(splash.includes("className='tt ld tt-remaster'"));assert(splash.includes('class="tt-menu" inert'));assert(splash.includes("querySelector('.tt-menu').removeAttribute('inert')"));
// Even if WebGL is unsupported, the async preload yields before using the canvas and CITY declarations.
assert(/try\{set\(6,[^\n]+await fr\(\);[^\n]*\n\s*const ok=/.test(splash));assert(splash.includes('else if(window.mdCity)cityUse(mdCity(tc))'));
assert(splash.includes('if(!ttCalm()&&!document.hidden)'));assert(splash.includes('if(!ttCalm())CITY&&CITY.burst()'));
// Smoke the lightweight 2D fallback using a canvas spy. No actual audio or real reactor controls are involved.
let tm=0,raf=[],fills=0,strokes=0,gradients=0;
const fn=()=>{},context=new Proxy({canvas:{width:0,height:0},fillRect(){fills++},stroke(){strokes++},createLinearGradient(){gradients++;return{addColorStop:fn}},createRadialGradient(){gradients++;return{addColorStop:fn}}},{get:(o,k)=>o[k]??fn});
const h={window:{},performance:{now:()=>tm},requestAnimationFrame:f=>raf.push(f),innerWidth:1280,innerHeight:800,devicePixelRatio:1,getComputedStyle:()=>({getPropertyValue:()=>'#7dff9a'}),document:{documentElement:{}},Math};
vm.createContext(h);vm.runInContext(read('city.js'),h);const canvas={getContext:()=>context,width:0,height:0},city=h.window.mdCity(canvas);city.mood(.12);city.start();
for(let i=0;i<12;i++){tm+=40;const f=raf.shift();assert(f);f()}
assert.equal(canvas.width,1280);assert.equal(canvas.height,800);assert(fills>100);assert(strokes>0);assert(gradients>20);assert(city.value>0);
city.mood(-1);for(let i=0;i<50;i++){tm+=40;raf.shift()?.()}assert(city.value<0);city.stop();const count=fills;raf.shift()?.();assert.equal(fills,count);
console.log('PASS remaster assets synchronized, gated menu, deferred no-WebGL startup, calm guard and 2D city render/mood/stop');
