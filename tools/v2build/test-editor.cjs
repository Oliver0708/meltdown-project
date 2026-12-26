// node tools/v2build/test-editor.cjs
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=n=>fs.readFileSync(__dirname+'/'+n,'utf8')
const html=read('../../index.html'),js=read('editor.js'),css=read('skin.css')
assert(html.includes(js)&&html.includes(css))
const noop=()=>{},events={},clicks=[],classes=new Set()
let easy=true
const pane={contains:()=>true,setAttribute:noop,querySelector:()=>null,querySelectorAll:()=>[],
 addEventListener(k,f){if(k==='click')clicks.push(f)},classList:{toggle:(k,on)=>on?classes.add(k):classes.delete(k)}}
const body={appendChild:noop,scrollTop:250}
const document={getElementById:()=>body,createElement:t=>t==='section'?pane:{getContext:()=>({fillRect:noop}),toDataURL:()=>''},
 addEventListener:(k,f)=>events[k]=f,body:{classList:{add:noop}}}
const S={bpm:140,root:0,D:Array.from({length:4},()=>Array(16).fill(0)),B:Array(16).fill(-1)}
const h={S,document,innerWidth:2048,PL:null,mdEasy:()=>easy,MD_LANG:'ko',addEventListener:noop,requestAnimationFrame:noop,setInterval:noop,setTimeout:noop,
 confirm:()=>true,toast:noop,remember:noop,esc:String,fmtT:String,SCALE:[0,2,3,5,7,8,10],LAYERS:[],FX:[],localStorage:{getItem:()=>null}}
h.window=h;vm.runInNewContext(js,h)
pane.hidden=false;h.edShow()
const button={dataset:{a:'ezall'}}
for(const click of clicks)click({target:{closest:q=>q.includes('data-a=ezall')?button:null},stopPropagation:noop})
const song=JSON.stringify(S.ED)
assert.equal(S.ED.sec.length,6)
for(let i=0;i<4;i++){
 easy=!easy;events['md-lvl']()
 assert.equal(JSON.stringify(S.ED),song)
 assert.equal(body.scrollTop,0)
 assert.equal(classes.has('ed-pro'),!easy)
 assert.equal((pane.innerHTML.match(/class="ed-blk/g)||[]).length,6)
 assert.equal((pane.innerHTML.match(/class="ed-major"/g)||[]).length,easy?0:9)
 assert(!pane.innerHTML.includes('class="m"'))
}
console.log('PASS generated 36 bars, switched editor four times with all sections intact')

// Run the same file parser, history, autosave and export planner used in the pane.
const runner=js.replace('window.edShow=function()',`
 window.check={studio15,encode15,decode15,parseProject,projectState,hist,applyEdit,undo,redo,
  plan(rec){loopSel=true;EX=rec?{phase:'rec'}:null;return buildSong()},
  status:()=>statusText};
 window.edShow=function()`)
h.clean=s=>({...s,ED:h.edClean(s.ED)})
h.ctx=null;h.sync=noop;h.SOLO=null
vm.runInNewContext(runner,h)
h.edShow()
const api=h.check
const payload={format:'project-meltdown',version:1,state:JSON.parse(JSON.stringify(api.projectState()))}
payload.state.ED.lead.vol=0
payload.state.ED.loop=1
payload.state.root=4
const imported=api.parseProject(JSON.stringify(payload))
assert.equal(imported.ED.lead.vol,0)
assert.throws(()=>api.parseProject('{'))
assert.throws(()=>api.parseProject(JSON.stringify({...payload,version:2})))
assert.throws(()=>api.parseProject(JSON.stringify({...payload,state:{ED:{sec:[]}}})))
api.hist(true);api.applyEdit({state:imported,index:0})
api.undo();assert.equal(h.S.root,0);assert.deepEqual(JSON.parse(JSON.stringify(h.S.ED)),JSON.parse(song))
api.redo();assert.equal(h.S.root,4);assert.equal(h.S.ED.lead.vol,0)
assert.equal(api.plan(true).total,36);assert.equal(api.plan(true).loop,false)
assert.equal(api.plan(false).loop,true)
h.__edKeep=JSON.stringify({root:4});h.S.root=9
let draft
h.localStorage.setItem=(key,data)=>{if(key==='meltdown-now')draft=JSON.parse(data)}
h.edFlush();assert.equal(draft.root,4);assert.equal(draft.ED.sec.length,6)
h.localStorage.setItem=()=>{throw Error('quota')}
h.edFlush();assert.match(api.status(),/저장 실패/)
console.log('PASS project validation, import undo/redo, stable autosave, quota error and full export')

// Embedded sampler data, malformed project rejection and channel normalization.
Object.assign(h,{atob,btoa})
const samples=new Float32Array(1000)
samples[42]=-.5
const slot={name:'clip',root:64,from:10,to:900,pcm:api.encode15(samples)}
payload.state.ED.studio=api.studio15({slots:[slot],sound:'s0',mix:[{gain:9,pan:-5,solo:true}]})
const rack=api.parseProject(JSON.stringify(payload)).ED.studio
assert.equal(rack.mix.length,4)
assert.equal(rack.mix[0].gain,1.5)
assert.equal(rack.mix[0].pan,-1)
assert.equal(rack.mix[0].solo,true)
assert.equal(rack.sound,'s0')
assert.equal(rack.slots[0].to,900)
assert.equal(rack.slots[0].pcm,slot.pcm)
const buffer=api.decode15({createBuffer(_,n){const data=new Float32Array(n);return {getChannelData:()=>data}}},rack.slots[0])
assert.ok(Math.abs(buffer.getChannelData(0)[42]+.5)<.0001)
payload.state.ED.studio.slots[0].pcm='invalid!'
assert.throws(()=>api.parseProject(JSON.stringify(payload)))
console.log('Studio sampler and mixer OK')
