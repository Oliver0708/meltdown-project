const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const source=fs.readFileSync(process.argv[2]||__dirname+'/splash.js','utf8')
const a=source.indexOf('let gated=false,ungAt='),b=source.indexOf("['pointerdown','pointerup','keydown'",a)
assert(a>=0&&b>a)
function scenario(done,shift=false,lab=false){
 const ctx={window:{mdShift:{active:()=>shift}},document:{getElementById:()=>null,body:{classList:{contains:k=>lab&&k==='lab-on'}}},performance:{now:()=>1100},sp:{classList:{contains:s=>s==='out'}},done,finish(){ctx.done=true}}
 vm.runInNewContext(source.slice(a,b)+';doneAt=1000;this.input=eat',ctx)
 return (type,id,detail=1)=>{
  let blocked=false
  ctx.input({type,target:{id},detail,stopPropagation(){blocked=true},preventDefault(){blocked=true}})
  return !blocked
 }
}
for(const done of [true,false]){
 for(const pair of [['pointerdown','pointerup'],['touchstart','touchend']]){
  const input=scenario(done)
  for(const type of [...pair,'click'])assert(input(type,'skipB'),type)
  assert(!input('click','goB'))
 }
}
const guard=scenario(true)
assert(!guard('pointerdown','mdSplash'))
assert(!guard('click','skipB'))
assert(guard('click','skipB',0))
assert(!guard('click','pwr'))
assert(scenario(true,true)('keydown','shift'));assert(scenario(true,false,true)('keydown','lab'));
console.log('PASS fresh mouse, touch, accessible click and click-through guard')
