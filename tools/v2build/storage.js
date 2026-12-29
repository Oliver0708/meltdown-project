// Stable across releases. Each generation contains its own collection and checkpoint.
(function(){
 const slots=['md.lab.slot.a','md.lab.slot.b'],logKey='md.local.errors';
 const zones=['top','maze','lab','e5','e6','b2','b3','e7'];
 const flags=['door','east','water','relay','dev','stairs','key','lift','done','seen','awake','complete'];
 const ids=a=>Array.isArray(a)&&a.length<=256&&a.every(k=>typeof k==='string'&&/^[A-Za-z0-9_-]{1,40}$/.test(k));
 function validate(x){
  if(!x||x.v!==1||!Number.isSafeInteger(x.time)||x.time<1||x.time>8640000000000000||
   !zones.includes(x.zone)||!ids(x.read)||!ids(x.archive)||!Array.isArray(x.lockers)||
   !x.lockers.every(n=>Number.isInteger(n)&&n>=1&&n<=13)||x.lockers.length>13||
   !flags.every(k=>typeof x[k]==='boolean')||![0,1,2].includes(x.level)||
   !['playing','left','ending'].includes(x.status))throw Error('checkpoint');
  const gate={lab:'door',e5:'east',e6:'water',b2:'relay',b3:'stairs',e7:'done'};
  if((gate[x.zone]&&!x[gate[x.zone]])||x.lift&&!x.key||x.done&&!x.lift)throw Error('route');
  const out={v:1,zone:x.zone,time:x.time,status:x.status,level:x.level,lockers:x.lockers,
   read:[...new Set(x.read)],archive:[...new Set([...x.archive,...x.read])]};
  for(const k of flags)out[k]=x[k];
  // Alpha 12 has no ending ID. Bit 4 preserves the legacy completion without guessing the ending.
  out.ledger=Number.isInteger(x.ledger)&&x.ledger>=0&&x.ledger<32?x.ledger:0;
  if(x.complete&&!out.ledger)out.ledger=16;
  out.second=!!out.ledger&&x.second===true;
  out.heard=Number.isInteger(x.heard)&&x.heard>=0&&x.heard<=255?x.heard:0;
  if([0,1,2].includes(x.channel))out.channel=x.channel;
  // Missing fields in old checkpoints retain the original geometry.
  out.layoutSeed=Number.isSafeInteger(x.layoutSeed)&&x.layoutSeed>=0&&x.layoutSeed<=0xffffffff?x.layoutSeed:0;
  return out
 }
 function read(){
  let best=null,damaged=false,blocked=false;
  for(const slot of slots){
   let raw;try{raw=localStorage.getItem(slot)}catch{blocked=true;continue}
   if(raw===null)continue;
   try{const data=validate(JSON.parse(raw));if(!best||data.time>best.data.time)best={data,slot}}
   catch{damaged=true}
  }
  return {...best,damaged,blocked}
 }
 function write(data,expected){
  const prev=read(),old=prev.data?.time||0;
  if(prev.blocked)throw Error('storage');
  if(expected!==old)throw Error('conflict');
  const next=validate({...data,time:Math.max(Date.now(),old+1)});
  const slot=slots[prev.slot===slots[0]?1:0],raw=JSON.stringify(next);
  localStorage.setItem(slot,raw);
  if(localStorage.getItem(slot)!==raw)throw Error('verify');
  return next
 }
 function logs(){try{const a=JSON.parse(localStorage.getItem(logKey));return Array.isArray(a)?a.slice(-30):[]}catch{return []}}
 let last='',at=0;
 function record(kind,err,line){
  try{
   const type=String(err?.name||'Error').replace(/[^a-zA-Z0-9]/g,'').slice(0,32);
   const loc=Number(line)||Number(/:(\d+):\d+\)?(?:\n|$)/.exec(err?.stack||'')?.[1])||0;
   const tag=kind+type+loc,t=Date.now();if(tag===last&&t-at<10000)return;last=tag;at=t;
   const row={time:new Date(t).toISOString(),page:location.pathname.endsWith('/lab/index.html')?'lab':'main',kind,type,line:loc};
   localStorage.setItem(logKey,JSON.stringify([...logs(),row].slice(-30)))
  }catch{}
 }
 window.mdStorage={read,write,validate,record,logs};
 addEventListener('error',e=>record('script',e.error,e.lineno));
 addEventListener('unhandledrejection',e=>record('promise',e.reason));
 document.addEventListener('webglcontextlost',()=>record('webgl'),true)
})();
