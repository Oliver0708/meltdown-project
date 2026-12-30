// node tools/v2build/lab/test-access.cjs
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const page=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8')
const source=page.slice(page.indexOf('const prefs16='),page.indexOf('let ctrlHintTimer;'))
const controls={},$=id=>controls[id]??={style:{},querySelectorAll(){return []},click(){this.clicked=true}}
let pad={mapping:'standard',axes:[.81,-1,0,0],buttons:Array.from({length:17},()=>({pressed:false}))}
const h={$,clamp:(x,l,u)=>Math.max(l,Math.min(x,u)),navigator:{getGamepads:()=>[pad]},performance,document:{querySelector(){return null}},turnBlocked:false,innerWidth:640,innerHeight:293,touch:true,state:'play',ended:false,caught:false,auto:false,RG:{},gfxStart:null,reading:null,BOOK:{},hidden:null,yaw:0,pitch:0,bookOpen(){h.reading=h.BOOK},closeRead(){h.reading=null},showGraphics(){h.gfxStart=1}}
vm.runInNewContext(source+';this.get16=()=>[px16,pz16];this.docs=docs16;this.lang=l=>lang16=l;this.load=r=>ux16=clean16(r)',h)
assert.equal(h.clean16({fov:200}).fov,100)
assert.equal(h.clean16({mouse:NaN}).mouse,100)
assert.equal(h.clean16({pad:'false'}).pad,true)
assert.equal(h.clean16({shake:0,flash:0}).shake,0)
for(const side of ['left','right']){
 h.load({side,size:140,lift:90,edge:90})
 h.position16()
 for(const id of ['ab','cb','fb','qb']){
  const e=$(id).style
  assert(parseFloat(e.width)>=44)
  assert(e[side].startsWith('calc('))
 }
}
const press=i=>{pad.buttons[i].pressed=true;h.pad16();pad.buttons[i].pressed=false;h.pad16()}
h.pad16();assert(h.get16()[1]>.9)
press(3);assert.equal(h.reading,h.BOOK);press(1);assert(!h.reading)
press(9);press(1);assert($('gfxCancel').clicked)
pad=null;h.pad16();assert(h.get16().every(x=>x===0))
const docs=Object.keys(h.docs);assert.equal(docs.length,41)
for(const lang of ['ko','en','ja']){
 h.lang(lang)
 for(const s of docs){
  const t=h.tr16(s)
  if(lang==='ko')assert.equal(t,s)
  else assert(t.length>10&&!/[가-힣]/.test(t))
 }
 for(const index of [7,8,9,10])assert(h.tr16(docs[index]).includes('\n\n'+'0614'[index-7]+'\n\n'))
 assert(h.tr16(docs[34]).includes('--:14:07'))
 assert(h.tr16(docs[36]).includes('△'))
}
// The directional footstep hint is separate from regular captions but must
// respect the same accessibility switch in either kind of hiding place.
h.hidden={desk:true,fadeAt:0};h.lang('ko');h.load({captions:true});
h.footfallCaption39(3,2,-2);assert($('footfall').textContent.includes('바닥의 울림')&&parseFloat($('footfall').style.opacity)>0);
h.load({captions:false});h.footfallCaption39(4,2,-2);assert.equal($('footfall').textContent,'');assert.equal($('footfall').style.opacity,'0');assert.equal(h.hidden.fadeAt,0);
h.hidden={desk:false,fadeAt:0};h.lang('en');h.load({captions:true});h.footfallCaption39(5,3,2);
assert($('footfall').textContent.includes('Metal panel vibrating')&&$('footfall').textContent.endsWith('›'));
h.cam={updateProjectionMatrix(){}};h.document.body={style:{setProperty(){}},classList:{toggle(){}}};
h.load({captions:false});h.apply16();assert.equal($('footfall').textContent,'');assert.equal($('footfall').style.opacity,'0');
h.footfallCaption39(6,1,0);assert(!$('footfall').textContent);
assert(!h.hidden.fadeAt);
console.log('PASS both hiding sound captions, immediate off and localization');
for(const id of ['gfxClose','gfxCancel','gfxSave','turnExit','rc','bc','stay','back','retry','labx'])assert(page.includes('id="'+id+'"'))
console.log('PASS touch, safe defaults, pad navigation and disconnect, 41 records in three languages, exit controls')
