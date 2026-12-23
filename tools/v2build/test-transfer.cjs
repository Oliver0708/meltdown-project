const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8')
const memory=new Map(),noop=()=>{}
let work={D:[],B:[],bpm:154},allow=false,failAt=''
const ctx={window:null,addEventListener:noop,document:{
 getElementById:()=>({closest:()=>({before:noop})}),createElement:()=>({style:{},append:noop}),addEventListener:noop
},localStorage:{getItem:k=>memory.get(k)??null,setItem(k,v){if(k===failAt)throw Error('quota');memory.set(k,v)},removeItem:k=>memory.delete(k)},
 confirm:()=>allow,clean:s=>s,mdWorkState:()=>work,mdApplyWork:v=>work=v,clearTimeout:noop,memT:0,drawList:noop}
ctx.window=ctx
vm.runInNewContext(read('storage.js'),ctx)
vm.runInNewContext(read('backup.js').replace('function download(', 'window.test={backup,importData};function download('),ctx)
const {backup,importData}=ctx.test
const put=(k,v)=>memory.set(k,JSON.stringify(v))
put('meltdown-saved',[{n:'first',s:work}]);put('mdv2-found',['sensor']);put('mdv2-ach',{first:123})
const web=backup()
assert.equal(web.lab,null)
memory.clear();work={D:[],B:[],bpm:120};put('meltdown-now',work);put('mdv2-found',['melt'])
const before=Array.from(memory)
importData(web);assert.deepEqual(Array.from(memory),before)
allow=true
assert.throws(()=>importData({...web,lab:{v:1}}))
assert.throws(()=>importData({...web,version:2}))
failAt='mdv2-ach'
assert.throws(()=>importData(web));assert.deepEqual(Array.from(memory),before)
failAt=''
importData(web)
assert.equal(work.bpm,154);assert.equal(backup().songs[0].n,'first')
assert.deepEqual(Array.from(backup().found),['melt','sensor'])
assert.equal(backup().ach.first,123)
console.log('PASS legacy transfer, cancellation, invalid file, rollback on quota failure and progress merge')
