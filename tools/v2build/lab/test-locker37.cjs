// Real decoded locker assets and the actual game routing.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const path=require('node:path'),root=path.join(__dirname,'../../..'),win={};
const src=fs.readFileSync(path.join(root,'lab/index.html'),'utf8');
vm.runInNewContext(fs.readFileSync(path.join(root,'lab/locker37.js'),'utf8'),{window:win});
assert.deepEqual(Object.keys(win.MD_LOCKER37),['lockerIn','lockerOut','lockerOpen']);
const records={};for(const [k,v] of Object.entries(win.MD_LOCKER37)){
 const bytes=Buffer.from(v,'base64'),r=spawnSync('ffmpeg',['-v','error','-f','mp3','-i','pipe:0','-ac','1','-ar','24000','-f','f32le','pipe:1'],{input:bytes,maxBuffer:1024000});
 assert.equal(r.status,0);
 let peak=0,sq=0,n=r.stdout.length/4;
 for(let i=0;i<n;i++){const f=r.stdout.readFloatLE(i*4);assert(Number.isFinite(f));peak=Math.max(peak,Math.abs(f));sq+=f*f}
 assert(peak>.55&&peak<1.05&&Math.sqrt(sq/n)>.055);
 records[k]={duration:n/24000};console.log(k,records[k].duration.toFixed(2),'s peak',peak.toFixed(3),'RMS',Math.sqrt(sq/n).toFixed(3))
}
assert.notEqual(win.MD_LOCKER37.lockerIn,win.MD_LOCKER37.lockerOut);
assert(records.lockerOpen.duration<records.lockerIn.duration);
const events=[],param={cancelScheduledValues(t){events.push(['cancel',t])},setTargetAtTime(v,t,q){events.push(['filter',v,t,q])}};
const node=()=>({gain:{value:1},playbackRate:{value:1},connect(d){this.dest=d},disconnect(){},start(t){events.push(['start',this,t])},stop(t){events.push(['stop',this,t])}});
const AC={currentTime:10,createBufferSource:node,createGain:node};
const locker={bus:node(),filter:{frequency:param},active:null,inside:false};
const code=src.slice(src.indexOf('function lockerAcoustics37('),src.indexOf('function rustle0('));
const api=new Function('AC','LOCKER37','REC27','MG',code+';return {lockerAcoustics37,lockerSnd}')(AC,locker,{buffers:records},{});
api.lockerAcoustics37(true);assert.equal(locker.inside,true);
api.lockerSnd(true);const entry=locker.active;assert(entry.buffer===records.lockerIn&&entry.dest.dest===locker.bus);
AC.currentTime+=.5;api.lockerAcoustics37(false);api.lockerSnd(false);const exit=locker.active;
assert(exit.buffer===records.lockerOut&&events.some(e=>e[0]==='stop'&&e[1]===entry));entry.onended();assert.equal(locker.active,exit);
api.lockerSnd('open');assert.equal(locker.active.buffer,records.lockerOpen);locker.active.onended();assert.equal(locker.active,null);
assert.deepEqual(events.filter(e=>e[0]==='filter').map(e=>e[1]),[2300,18000]);
assert(src.includes('window.MD_LOCKER37||{}')&&src.includes('hideDoor41(h,0);lockerSnd(true)')&&src.includes('lockerAcoustics37(sealed)')&&src.includes("lockerSnd('open')"));
assert(src.includes('FOLEY.connect(LOCKER37.filter);LOCKER37.filter.connect(cp)'));
assert(src.includes('<script src="locker37.js"></script>')&&fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('./lab/locker37.js'));
console.log('PASS physical entry/exit, distinct open, interrupted action cleanup, enclosure filter and offline asset');
