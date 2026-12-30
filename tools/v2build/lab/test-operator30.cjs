// 13-specific material validation and optional swatch render.
// Uses the production texture baker, not substitute artwork.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas}=require('@napi-rs/canvas');
global.window={};require('../../../mdgl.js');const T=window.MDGL.THREE;
const src=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8');
const code=src.slice(src.indexOf('function opMaps30('),src.indexOf('// 13: a ruptured pressure suit'));
assert(code.startsWith('function opMaps30('));
function ctex(w,h,draw,rep){
 const c=createCanvas(w,h),g=c.getContext('2d');draw(g,w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
 if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
const kinds=['cloth','soot','rust','iron','nerve','bone'];
const atlas=createCanvas(512*3,256*6),g=atlas.getContext('2d');g.fillStyle='#161918';g.fillRect(0,0,atlas.width,atlas.height);
for(const HQ of [false,true]){
 const create=vm.runInNewContext(code+';opMaterial30',{T,HQ,ctex});
 const total=new Set();
 for(let k=0;k<kinds.length;k++){
  const kind=kinds[k],m=create(null,kind),n=HQ&&['cloth','iron','rust'].includes(kind)?512:256;
  assert.equal(m.userData.op30,kind);assert.equal(m.map.colorSpace,T.SRGBColorSpace);
  assert.equal(m.normalMap.colorSpace,T.NoColorSpace??"");assert.equal(m.roughnessMap.colorSpace,T.NoColorSpace??"");
  assert.equal(m.roughnessMap,m.metalnessMap);
  assert(!m.bumpMap);assert(m.normalScale.x>0&&m.normalScale.x<=.7);
  const read=t=>{assert.equal(t.image.width,n);assert.equal(t.image.height,n);assert.equal(t.wrapS,T.RepeatWrapping);total.add(t);return t.image.getContext('2d').getImageData(0,0,n,n).data};
  const a=read(m.map),r=read(m.roughnessMap),b=read(m.normalMap);
  let min=255,max=0,rmin=255,rmax=0,ns=0,ms=0,c=0;
  for(let j=0;j<a.length;j+=4){
   assert(a[j+3]===255&&r[j+3]===255&&b[j+3]===255);
   const lum=.2126*a[j]+.7152*a[j+1]+.0722*a[j+2];min=Math.min(min,lum);max=Math.max(max,lum);
   rmin=Math.min(rmin,r[j+1]);rmax=Math.max(rmax,r[j+1]);ns+=Math.hypot(b[j]-127.5,b[j+1]-127.5);ms+=r[j+2];c++;
   const len=Math.hypot((b[j]-127.5)/127.5,(b[j+1]-127.5)/127.5,(b[j+2]-127.5)/127.5);assert(Math.abs(len-1)<.016,'unit normal');
  }
  assert(max-min>24&&rmax-rmin>20&&ns/c>1.5,kind+' surface variation '+[min,max,rmin,rmax,ns/c]);assert(min>4);
  if(HQ){
   const y=k*256;g.drawImage(m.map.image,0,y,256,256);g.drawImage(m.roughnessMap.image,256,y,256,256);g.drawImage(m.normalMap.image,512,y,256,256);
   // Directional light approximation on a curved sample, for visual
   // review only (not a screenshot or GPU verification).
   const cv=createCanvas(n,n),cg=cv.getContext('2d'),im=cg.createImageData(n,n);
   for(let iy=0;iy<n;iy++)for(let ix=0;ix<n;ix++){
    const j=(iy*n+ix)*4,u=(ix+.5)/n*2-1,v=(iy+.5)/n*2-1;
    const q=u*u+v*v;if(q>1){im.data[j]=22;im.data[j+1]=25;im.data[j+2]=24;im.data[j+3]=255;continue}
    const z=Math.sqrt(1-q),nx=u+(b[j]-127.5)/127.5*.23,ny=-v+(b[j+1]-127.5)/127.5*.23,nz=z,nn=Math.hypot(nx,ny,nz);
    const dot=Math.max(0,(nx*-.39+ny*.44+nz*.81)/nn),half=Math.max(0,(nx*-.21+ny*.23+nz*.95)/nn),rough=r[j+1]/255,metal=r[j+2]/255*m.metalness;
    const d=.25+1.02*dot,sp=Math.pow(half,8+(1-rough)*46)*(.035+metal*.29)*(1-rough*.65);
    for(let ch=0;ch<3;ch++)im.data[j+ch]=Math.min(255,255*Math.pow(Math.pow(a[j+ch]/255,2.2)*d*(1-metal*.33)+sp,1/2.2));
    im.data[j+3]=255;
   }
   cg.putImageData(im,0,0);g.drawImage(cv,768,y,256,256);g.fillStyle='#d2d1c1';g.font='16px monospace';g.fillText(kind,1034,y+25);
  }
  console.log('PASS',HQ?'PC':'touch',kind,'luma span',(max-min).toFixed(1),'roughness',rmin,rmax,'normal relief',(ns/c).toFixed(1));
 }
 assert.equal(total.size,18);const mib=[...total].reduce((sum,t)=>sum+t.image.width*t.image.height*4*4/3,0)/1048576;
 assert(mib<=15.1);console.log('PASS material maps, projected RGBA mip budget',mib.toFixed(1),'MiB');
}
if(process.argv.includes('--render'))fs.writeFileSync('/tmp/operator30-materials.png',atlas.toBuffer('image/png'));
