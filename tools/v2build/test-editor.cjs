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
