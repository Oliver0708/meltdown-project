// Verify the actual recorded collision cue is spatial and single-shot.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),{spawnSync}=require('node:child_process');
const root=__dirname+'/../../../',src=fs.readFileSync(root+'lab/index.html','utf8'),w={};
vm.runInNewContext(fs.readFileSync(root+'lab/locker37.js','utf8'),{window:w});
const bytes=Buffer.from(w.MD_LOCKER37.lockerOut,'base64');
const decoded=spawnSync('ffmpeg',['-v','error','-f','mp3','-i','pipe:0','-ac','1','-ar','24000','-f','f32le','pipe:1'],{input:bytes,maxBuffer:1000000});
assert.equal(decoded.status,0);
const duration=decoded.stdout.length/4/24000;
let peak=0,ss=0,n=0;
for(let i=Math.floor(1.08*24000);i<Math.floor(1.63*24000);i++){const x=decoded.stdout.readFloatLE(i*4);peak=Math.max(peak,Math.abs(x));ss+=x*x;n++}
assert(peak>.45&&Math.sqrt(ss/n)>.055);
const events=[],node=()=>({connect(to){this.to=to},disconnect(){}}),AC={currentTime:10,createBufferSource(){return {...node(),playbackRate:{value:1},start(...a){events.push(['start',this,...a])}}},createGain(){return {...node(),gain:{value:0}}},createBiquadFilter(){return {...node(),frequency:{value:0},Q:{value:0}}}};
const REC27={buffers:{lockerOut:{duration}}},FOLEY={},dst=node();
const panner=(...a)=>{events.push(['panner',...a]);return dst},actorPlay27=(...a)=>events.push(['recorded',...a]),thud=(...a)=>events.push(['body',...a]),sealNoise=()=>{},noiseSrc=()=>node(),env=()=>{},timer=()=>{};
const cut=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b));
const api=new Function('AC','FOLEY','REC27','panner','actorPlay27','thud','sealNoise','noiseSrc','env','setTimeout','events',`
 const CRAWL43={serial:0,impact:null},crawlDustSpawn43=q=>events.push(['dust',q]),caption16=()=>{},haptic=()=>{};
 ${cut('function crawlImpactSound43(q){','function crawlDrive43(t,dt){')}
 return {crawlHit43,CRAWL43}
`)(AC,FOLEY,REC27,panner,actorPlay27,thud,sealNoise,noiseSrc,env,timer,events);
const q={x:82.5,z:59.08,hitX:82.5,hitZ:59.8,material:'metal',heading:0,y:1.34,phase:'charge'};
api.crawlHit43(q,5);api.crawlHit43(q,5.01);
assert.equal(api.CRAWL43.serial,1);assert.equal(events.filter(e=>e[0]==='dust').length,1);
const pan=events.find(e=>e[0]==='panner');assert.deepEqual(pan.slice(1,4),[82.5,1.34,59.8]);assert.equal(pan.at(-1),FOLEY);
const hit=events.find(e=>e[0]==='start');assert.equal(hit[1].buffer,REC27.buffers.lockerOut);assert.equal(hit[1].to.to,dst);assert.equal(hit[3],1.08);assert(hit[4]>.5);
assert(events.some(e=>e[0]==='recorded'&&e[1]==='brace'&&e[3]===dst));assert(events.some(e=>e[0]==='body'&&e[2]===dst));
const wall={x:82.5,z:59.08,hitX:83.3,hitZ:59.08,material:'concrete',heading:Math.PI/2,y:1.43,phase:'charge'};
const nStart=events.filter(e=>e[0]==='start').length,nRecord=events.length;
api.crawlHit43(wall,8);api.crawlHit43(wall,8.1);
assert.equal(api.CRAWL43.serial,2);assert.equal(events.filter(e=>e[0]==='start').length,nStart,'concrete must not play metal clang');
const wEvents=events.slice(nRecord),wp=wEvents.find(e=>e[0]==='panner');assert.deepEqual(wp.slice(1,4),[83.3,1.43,59.08]);
const wr=wEvents.find(e=>e[0]==='recorded');assert.equal(wr[1],'step');assert.equal(wr[3].type,'lowpass');assert.equal(wr[3].to,dst);assert(wEvents.some(e=>e[0]==='body'&&e[1]>.45));
console.log('PASS distinct spatial concrete impact without metal ring');
console.log('PASS recorded metal strike, positional foley, existing heavy impact and once-only dust',peak.toFixed(3),Math.sqrt(ss/n).toFixed(3));
