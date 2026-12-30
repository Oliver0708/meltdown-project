const assert=require('node:assert/strict'),fs=require('node:fs');
const html=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8');
const cut=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)+1));
const score=cut('const DREAD_PERIOD3=','const DREAD3=');
const {dreadSample3,dreadMix3,dreadTarget3,DREAD_PERIOD3}=new Function(score+';return {dreadSample3,dreadMix3,dreadTarget3,DREAD_PERIOD3}')();
for(let l=0;l<5;l++){
 let peak=0,mean=0,rms=0,n=16000*DREAD_PERIOD3;
 for(let i=0;i<n;i++){const s=dreadSample3(i/16000,l);assert(Number.isFinite(s));peak=Math.max(peak,Math.abs(s));mean+=s;rms+=s*s}
 assert(peak<.85&&peak>.18);assert(Math.abs(mean/n)<.003);assert(Math.sqrt(rms/n)>.06);
 assert(Math.abs(dreadSample3(0,l)-dreadSample3(DREAD_PERIOD3,l))<1e-10);
 console.log('PASS seamless original layer',l,'peak',peak.toFixed(3),'RMS',Math.sqrt(rms/n).toFixed(3))
}
const v={active:true,zone:'maze',enemy:'off',distance:100,hidden:false,dark:false,reading:false};
const calm=dreadTarget3(v),near=dreadTarget3({...v,enemy:'patrol',distance:6}),search=dreadTarget3({...v,enemy:'search',distance:8}),chase=dreadTarget3({...v,enemy:'chase',distance:6}),hidden=dreadTarget3({...v,enemy:'search',distance:6,hidden:true});
assert(calm.heat>0&&near.heat>calm.heat&&search.heat>near.heat&&chase.heat>search.heat);assert(hidden.quiet<.5);assert.equal(calm.presence,0);assert(near.presence>.75);assert.equal(chase.chase,1);assert.equal(dreadMix3(calm.heat,1,true,1,calm.presence,calm.chase)[3],0);assert(dreadMix3(near.heat,1,true,1,near.presence,near.chase)[3]>.3);assert(dreadMix3(chase.heat,1,true,1,chase.presence,chase.chase)[4]>.3)
const sum=a=>a.reduce((s,n)=>s+n,0);
assert(sum(dreadMix3(chase.heat,1,true,.85))>sum(dreadMix3(calm.heat,1,true,.85))*1.8);
assert(sum(dreadMix3(hidden.heat,hidden.quiet,true,.85))<sum(dreadMix3(search.heat,1,true,.85))*.5);
assert.equal(sum(dreadMix3(1,1,false,1)),0);assert.equal(sum(dreadMix3(1,1,true,0)),0);assert.equal(dreadTarget3({...v,zone:'top'}).heat,0);
const sprint=new Function(cut('function dreadSprint3(','// First descent:')+';return dreadSprint3')();
let s={stamina:6,winded:false};for(let i=0;i<600;i++)s=sprint({...s,run:true,recover:false},1/60);
assert.equal(s.stamina,0);assert(s.winded);
for(let i=0;i<59;i++)s=sprint({...s,run:false,recover:true,moving:false},1/60);
assert(s.winded);for(let i=0;i<50;i++)s=sprint({...s,run:false,recover:true,moving:false},1/60);
assert(!s.winded&&s.stamina>2.25);for(let i=0;i<500;i++)s=sprint({...s,run:false,recover:true},1/60);assert.equal(s.stamina,6);
console.log('PASS broad distance tension, quiet hiding, sound volume, no music upstairs, sprint limits and recovery');
if(process.argv.includes('--render')){
 const sr=16000,seconds=42,n=sr*seconds,b=Buffer.alloc(44+n*2);
 b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(sr,24);b.writeUInt32LE(sr*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40);
 let heat=0,q=1,p=0,c=0;const gains=[0,0,0,0,0],phase=[0,3.3,6.6,9.9,13.2],fl=[390,620,460,720,640].map(freq=>{const w=2*Math.PI*freq/sr,co=Math.cos(w),al=Math.sin(w)/(2*.55),a0=1+al,b0=(1-co)/2/a0,b1=(1-co)/a0,b2=b0,a1=-2*co/a0,a2=(1-al)/a0;let x1=0,x2=0,y1=0,y2=0;return x=>{const y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;return y}});
 let peak=0;
 for(let i=0;i<n;i++){const t=i/sr;const mode=t<10?{enemy:'off',distance:99}:t<19?{enemy:'search',distance:12}:t<24?{enemy:'search',distance:4,hidden:true}:t<34?{enemy:'chase',distance:6}:{enemy:'patrol',distance:19};
  const k=dreadTarget3({...v,...mode});const a=k.heat>heat?(mode.enemy==='chase'?1.3:.48):.087;heat+=(k.heat-heat)*a/sr;q+=(k.quiet-q)*(k.quiet<q?2.7:.45)/sr;
  p+=(k.presence-p)*(k.presence>p?.85:.17)/sr;c+=(k.chase-c)*(k.chase>c?2.1:.29)/sr;const out=dreadMix3(heat,q,true,.85,p,c);let x=0;for(let l=0;l<5;l++){gains[l]+=(out[l]-gains[l])/(.35*sr);x+=fl[l](dreadSample3((t+phase[l])%DREAD_PERIOD3,l))*gains[l]}
  x*=Math.min(1,t/1.1,(seconds-t)/1.4);peak=Math.max(peak,Math.abs(x));b.writeInt16LE(Math.round(Math.max(-1,Math.min(1,x))*32767),44+i*2);
 }
 fs.writeFileSync('/tmp/meltdown-dread-score.wav',b);console.log('Rendered actual score layers and mix envelope, peak',peak.toFixed(3));
}
