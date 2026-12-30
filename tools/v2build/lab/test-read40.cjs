const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8');
const code=src.slice(src.indexOf('const READ40='),src.indexOf('function enterHide('));
const run=new Function('code',`
 const EN={st:'search',x:0,z:0},P={x:0,z:5},DREAD3={},RG={},document={hidden:false},closed=[],messages=[];
 let reading={id:'clue'},state='play',auto=false,hidden=false,caught=false,ended=false,t=0,wall=true;
 const now=()=>t,eDist=()=>Math.hypot(P.x-EN.x,P.z-EN.z),los=()=>!wall,crossesLocker=()=>false;
 function closeRead(){closed.push(reading);reading=null;resetRead40()}
 const bToast=v=>messages.push(v),tr16=x=>x,caption16=v=>messages.push(v);
 ${code}
 return {EN,P,markRead40,readCloseAction40,readThreatTick40,enemyRunsWhileReading40,opened:()=>reading,closed,messages,open(item){reading=item;markRead40(t)},at(v){t=v},clear(){wall=false},hide(){hidden=true}}
`)(code);
for(let i=0;i<3;i++){
 run.at(i*20);run.open({id:i});assert(run.enemyRunsWhileReading40());
 // Search across masonry cannot close the window even after several seconds.
 run.EN.x=0;run.EN.z=0;run.EN.st='search';run.P.z=5;
 if(i===0){for(let s=0;s<10;s+=.05)assert(!run.readThreatTick40(s));assert(run.opened());assert.equal(run.closed.length,0)}
 // Immediate duplicate action is ignored, deliberate second interaction is not.
 assert(!run.readCloseAction40(i*20+.05));assert(run.opened());
 assert(run.readCloseAction40(i*20+.30));assert(!run.opened())
}
run.at(80);run.open({id:'safe'});run.clear();run.EN.st='chase';run.P.z=8;
 assert(!run.readThreatTick40(81));assert(run.opened());run.P.z=3;
 assert(!run.readThreatTick40(81.1));assert(!run.readThreatTick40(81.5));assert(run.readThreatTick40(81.7));assert(!run.opened());
 assert(run.messages.some(x=>x.includes('단서를 내려놓았다')));
assert(src.includes("if(reading)closeRead();operatorAudioSilent();"));
assert(src.includes("!reading||enemyRunsWhileReading40()"));
console.log('PASS read window across walls, input debounce, threat-based interruption and active enemy');
