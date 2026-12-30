const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const read=n=>fs.readFileSync(path.resolve(__dirname,n),'utf8');
const html=read('../../shift/index.html'),root=read('../../index.html'),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(a=>a[1]);
for(const s of scripts)new vm.Script(s);
const env={};vm.runInNewContext(scripts[0],env);const M=env.ShiftSignal;
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
for(let seed=1;seed<=100;seed++){
 let n=seed;const rand=()=>((n=(n*1664525+1013904223)>>>0)/4294967296);
 for(const route of ['hold','trace']){
  const s=M.create(rand);assert.equal(s.stage,0);assert.equal(s.channels.length,3);assert.equal(s.returns.length,3);
  assert(!M.move(s,'route',route));assert(!M.move(s,'echo',0));
  const good=s.channels.findIndex(x=>eq(s.target,x)),bad=(good+1)%3;
  assert(!M.move(s,'channel',bad));assert.equal(s.mistakes,1);assert.equal(s.stage,0);
  assert(M.move(s,'channel',good));assert.equal(s.stage,1);assert.equal(M.districts(s)[0],'ok');
  assert(!M.move(s,'lock'));assert.equal(s.mistakes,2);
  assert(M.move(s,'phase',-20));assert.equal(s.phase,0);assert(M.move(s,'phase',99));assert.equal(s.phase,8);
  assert(M.move(s,'phase',s.offset));assert(M.move(s,'lock'));assert.equal(s.stage,2);
  assert(M.move(s,'route',route));assert.equal(s.stage,3);assert.equal(M.districts(s)[1],route==='trace'?'off':'ok');
  const answer=s.returns.findIndex(x=>eq(s.echo,x));if(route==='hold'){assert(!M.move(s,'echo',answer));assert.equal(s.feedback,'fragment-needed');assert(M.move(s,'fragment'));assert(!M.move(s,'fragment'))}else assert(!M.move(s,'fragment'));assert(!M.move(s,'echo',(answer+1)%3));assert.equal(s.mistakes,3);assert(M.move(s,'echo',answer));
  assert(s.complete);assert.equal(s.stage,4);assert.equal(M.districts(s)[1],'ok');assert.equal(M.districts(s)[3],'anomaly');
  assert(!M.move(s,'route','trace'));assert.equal(s.route,route);
 }
}
for(const n of ['shift3.js','splash.js','idle.js','skin.css'])assert(root.includes(read(n).trim()),n+' synchronized');
assert(root.includes('data-a="shift"'));assert(root.includes("window.mdLabOpen?.('shift',true)"));assert(root.includes("document.body.classList.contains('md-shift-on')"));
assert(read('../../sw.js').includes("'./shift/index.html'"));assert(read('../../desktop-app/main.cjs').includes("'/shift/index.html'"));
assert(read('../../desktop-app/prepare.cjs').includes("page('shift/index.html')"));
assert(!html.includes('localStorage'));assert(!html.includes('sessionStorage'));
// Both the navigation button and content panel use data-pane=gen. The
// card must never become a child in the tab button.
const el=tag=>({tag,children:[],style:{},addEventListener(){},append(...v){this.children.push(...v)},prepend(v){this.children.unshift(v)}});
const panel=el('div'),navigation=el('button'),document={
 createElement:el,querySelector(q){if(q==='#vSetS .vspane[data-pane="gen"]')return panel;if(q==='#vSetS [data-pane="gen"]')return navigation;return null}
};
vm.runInNewContext(read('shift3.js'),{document,window:{MD_LANG:'ko'},addEventListener(){}});
assert.equal(navigation.children.length,0);assert.equal(panel.children.length,1);
assert.equal(panel.children[0].id,'vShiftRow');assert.equal(panel.children[0].children[1].id,'vShift');
const css=read('skin.css'),melt=read('meltfx.js');
assert(root.includes(melt.trim())&&root.includes(css.trim()));
assert(css.includes('.mm-after::after{content:"";position:absolute;inset:0;z-index:0'));
assert(css.includes('.mm-rep{position:absolute;z-index:2'));
assert(css.includes('.mm-after.green .mm-rep{color:var(--acc);text-shadow:none}'));
assert(css.includes('@keyframes mmBurn{0%{opacity:.66}100%{opacity:0}}'));
assert(css.includes('animation:mmBurn 520ms')&&melt.includes('later(ty,560)'));
assert(melt.includes('B동 비상 회선 1개 응답 중…'));
console.log('PASS settings card belongs to general panel, separate navigation; report prints after fade with clean text');
console.log('PASS 200 randomized full shifts, both choices, wrong answers, bounded tuning, restoration, save isolation, offline/desktop integration, scripts parse');
