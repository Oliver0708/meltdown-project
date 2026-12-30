// Verify the actual archival asset code on real generated images, not mock placeholders.
const fs=require('node:fs'),assert=require('node:assert/strict'),{createCanvas,Image}=require('@napi-rs/canvas');
const root=__dirname+'/../../../',src=fs.readFileSync(root+'lab/index.html','utf8');
const start=src.indexOf('function paintArchive54('),end=src.indexOf("if(typeof Image==='function')for",start);
const api=new Function('document','BRUSH',src.slice(start,end)+';return paintArchive54')({createElement:()=>createCanvas(4,4)},'monospace');
const names=['group','id','city','cctv','key','seize'];
for(const name of names){
 const img=new Image();img.src=fs.readFileSync(root+'lab/photos53/'+name+'.jpg');
 assert(img.width>=640&&img.height>=630,[name,img.width,img.height]);
 const o=name==='id'?{w:240,h:300,pol:true,cap:'후보 13 · 보류'}:name==='key'?{w:240,h:240,pol:true,cap:'승강기 당번'}:{w:320,h:240,...(name==='group'?{stamp:'91.08.02'}:name==='cctv'?{cctv:true,stamp:'CAM 07  99-06-13  --:14:07'}:{})};
 const c=createCanvas(o.w+(o.pol?28:0),o.h+(o.pol?70:0)),tex={userData:{c},needsUpdate:false};
 assert(api(tex,img,o,name)&&tex.needsUpdate&&tex.userData.archive54===name);
 assert(tex.userData.url.startsWith('data:image/jpeg;base64,')&&tex.userData.url.length>2000);
 const baked=new Image();baked.src=Buffer.from(tex.userData.url.split(',')[1],'base64');assert.equal(baked.width,c.width*2);assert.equal(baked.height,c.height*2);
 assert(fs.readFileSync(root+'sw.js','utf8').includes('./lab/photos53/'+name+'.jpg'));
 console.log('PASS original archive photo and high-res printed view',name,img.width,img.height,baked.width,baked.height)
}
assert(src.includes('archive-photo-')&&src.includes('archiveMount54')&&src.includes('BX.cctvM.visible=false'));
