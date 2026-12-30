// Web Audio 노드 연결과 재생 범위만 검사한다. 실제 스피커 음량 검사는 별도다.
const assert=require('node:assert/strict'),fs=require('node:fs')
const html=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8')
const script=html.split('<script src="../mdgl.js"></script>')[1].split('<script>')[1].split('</script>')[0]
const source=script.replace('yaw=0;pitch=0;tick();intro();','')
function cut(a,b){const i=source.indexOf(a),j=source.indexOf(b,i);assert(i>=0&&j>i);return source.slice(i,j)}
const line=name=>cut('function '+name+'(', '\n')
const code=['const EN={x:0,z:0},P={x:1,z:1},caption16=()=>{},playCue25=()=>{},actorVoice27=()=>false,operatorRoar28=()=>true,now=()=>1;',cut('function maskOut(', 'function eScreamClose('),cut('function stinger()', 'function boom()'),cut('function eHeardCue(', 'function eSeenCue('),
 ...['env','noiseSrc','thud','eSeenCue','squelch','eValveTick','farScream','farWail','farGrowl','groan'].map(line),cut('function farScrape(', 'function farWail(')].join('\n')
const destinations=new Set(),osc=[],buffers=[]
function check(v,t){assert(Number.isFinite(v)&&t>=1&&t<6)}
const param=()=>({value:0,setValueAtTime:check,linearRampToValueAtTime:check,exponentialRampToValueAtTime(v,t){assert(v>0);check(v,t)}})
function node(){return {Q:param(),frequency:param(),gain:param(),connect(to){assert(to);destinations.add(to)},
 start(t,offset,duration){assert(t>=1&&t<5);if(duration!==undefined){assert(offset>=0&&offset<2&&duration>0&&duration<=1.6);buffers.push(duration)}},stop(t){assert(t>1&&t<6)}}}
const AC={currentTime:1,createGain:node,createBiquadFilter:node,createBufferSource:node,createOscillator(){const n=node();osc.push(n);return n}}
const sound=new Function('AC','window','MG','eBreathP','eStepP',code+';return {eSob,eGasp,eMoan,eScream,eValveTick,eHeardCue,eSeenCue,stinger,squelch,farScream,farWail,farGrowl,farScrape,groan}')(AC,{__nb:{}},{},{},{})
for(const [name,fn] of Object.entries(sound)){
 if(name==='eSeenCue'||name==='eScream')continue; // signature buffer scheduling is tested separately in test-signature25
 for(let j=0;j<20;j++){
  osc.length=buffers.length=0;destinations.clear()
  if(name.startsWith('far')||name==='groan'||name==='squelch')fn({});else fn()
  assert(buffers.length>0&&destinations.size>0,name)
  for(const o of osc)assert(!['triangle','sawtooth'].includes(o.type)&&o.frequency.value<=35,name)
 }
}
console.log('PASS operator and distant cue scheduling',Object.keys(sound).length-2)
