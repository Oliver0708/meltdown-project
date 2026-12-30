// Published keyboard handler with a stub DOM. OS shortcuts never reach this test.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const page=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8')
const tip={hidden:true},handlers={},key={};let opens=0,closes=0;
const h={BOOK:{},BAIT46:{pull:null},state:'play',ended:false,reading:null,caught:false,hidden:null,crouch:false,gfxStart:null,touch:false,
 key,addEventListener:(k,f)=>handlers[k]=f,relKeys:()=>{key.KeyW=false},setCrouch:v=>h.crouch=v,
 $:()=>tip,clearTimeout(){},setTimeout(){},useFocused(){opens++;h.reading={}},readCloseAction40(){closes++;h.reading=null}}
const start=page.indexOf('let ctrlHintTimer;')
const a=page.indexOf("addEventListener('keydown'",start)
const b=page.indexOf("addEventListener('keyup'",a)
assert(start>0&&a>start&&b>a)
vm.runInNewContext(page.slice(start,page.indexOf('const P=',start))+page.slice(a,b),h)
const press=(code,mods={})=>handlers.keydown({code,preventDefault(){},...mods})
press('ControlLeft',{ctrlKey:true});assert(!tip.hidden);assert(!h.crouch)
press('KeyC',{ctrlKey:true});assert(!h.crouch)
press('KeyC');press('KeyC',{repeat:true});press('KeyW');assert(h.crouch&&key.KeyW)
press('KeyC');assert(!h.crouch)
press('KeyE');assert(h.reading&&opens===1);
press('KeyE');press('KeyE',{repeat:true});assert(h.reading&&closes===0,'duplicate keydown does not close');
key.KeyE=false;press('KeyE');assert(!h.reading&&closes===1);
key.KeyE=false;

const e={preventDefault(){this.prevented=true}}
h.guardLabExit(e);assert(e.prevented&&e.returnValue&&!key.KeyW)
h.ended=true;h.guardLabExit({preventDefault:()=>assert.fail()})
assert(page.includes("addEventListener('beforeunload',guardLabExit)"))
assert(page.includes("removeEventListener('beforeunload',guardLabExit)"))
assert(!/Ctrl (앉기|· 앉기)/.test(page))
console.log('PASS crouch toggle, Ctrl hint, movement, beforeunload and ending')
