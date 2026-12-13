// ---------- 전력망: 노심 아래 도시 실루엣. 출력이 오르면 가운데부터 바깥으로 창문 불이 번지고, 과열되면 깜빡임 ----------
(function(){
 const core=document.getElementById('coreC');if(!core)return;
 const cv=document.createElement('canvas');cv.id='gridC';cv.setAttribute('aria-hidden','true');core.after(cv);const g=cv.getContext('2d');
 let W=0,H=0,key='',B=[],acc='125,255,154',accT=0,lt=0,pw=0;
 const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(7);
 function layout(G){const w=innerWidth,h=innerHeight,vp=document.getElementById('vPanel'),k=[w,h,Math.round(G.cx),Math.round(G.cy),Math.round(G.R),vp?Math.round(vp.getBoundingClientRect().top):0].join();if(k===key)return;key=k;W=w;H=h;cv.width=w;cv.height=h;
  const port=w<h,pt=port&&document.getElementById('vPanel')?document.getElementById('vPanel').getBoundingClientRect().top:h,base=Math.min(h-(port?2:60),pt-2,G.cy+G.R*(port?1.62:1.78)),top=G.cy+G.R*1.2,maxH=Math.max(0,base-top);B=[];cv.dataset.base=base;
  if(maxH<14)return;const s=Math.max(.6,Math.min(1.4,G.R/180));
  // 뒷줄(낮고 흐림) · 앞줄(높고 또렷)
  [[.55,.5],[1,1]].forEach(([hk,al])=>{let x=-10;while(x<w+10){const bw=(16+rnd()*44)*s,bh=Math.max(10,maxH*hk*(.35+rnd()*.65)),wins=[];
    const cw=7*s,chh=8*s;for(let yy=base-bh+6*s;yy<base-6*s;yy+=chh)for(let xx=x+4*s;xx<x+bw-5*s;xx+=cw){const d=Math.abs(xx-G.cx)/(w*.5);wins.push({x:xx,y:yy,th:.015+d*.5+rnd()*.32,v:0,f:rnd()})}
    B.push({x,w:bw,h:bh,base,al,wins,ant:rnd()<.12});x+=bw+(rnd()<.25?rnd()*10*s:1)}})}
 function draw(t){requestAnimationFrame(draw);if(t-lt<40)return;const dt=Math.min(.1,(t-lt)/1000);lt=t;
  const G=typeof SV2!=='undefined'&&SV2.geo;if(!G||!G.R||document.hidden||!document.body.classList.contains('ui-in')||window.__mdSig||window.__wpCity){if(cv.style.opacity!=='0')cv.style.opacity='0';return}
  if(cv.style.opacity!=='1')cv.style.opacity='1';
  if(t-accT>1000){accT=t;const m=(getComputedStyle(document.documentElement).getPropertyValue('--acc')||'').match(/\d+/g);if(m&&m.length>=3)acc=m.slice(0,3).join(',')}
  layout(G);g.clearRect(0,0,W,H);if(!B.length)return;
  const ht=typeof heat==='number'?heat:0;pw+=(ht-pw)*Math.min(1,dt*2.5);const hot=pw>.78,now=t/1000;
  // 지평선 위 은은한 도시 빛 번짐
  const base=+cv.dataset.base,gl=g.createLinearGradient(0,base-90,0,base);gl.addColorStop(0,`rgba(${acc},0)`);gl.addColorStop(1,`rgba(${acc},${(.04+.14*pw).toFixed(3)})`);g.fillStyle=gl;g.fillRect(0,base-90,W,90);
  for(const b of B){g.fillStyle=`rgba(0,6,2,${.4*b.al+.12})`;g.fillRect(b.x,b.base-b.h,b.w,b.h);g.fillStyle=`rgba(${acc},${(.14*b.al).toFixed(3)})`;g.fillRect(b.x,b.base-b.h,b.w,1);
   if(b.ant){g.fillRect(b.x+b.w*.5,b.base-b.h-9,1,9);if(Math.sin(now*2+b.x)>.6){g.fillStyle=`rgba(${acc},${.5*b.al})`;g.fillRect(b.x+b.w*.5-1,b.base-b.h-11,3,3)}}
   for(const w of b.wins){const on=pw>w.th?1:0;w.v+=(on-w.v)*Math.min(1,dt*(on?3.2:1.6));let v=w.v;if(hot&&v>.3&&Math.sin(now*(9+w.f*17)+w.f*40)>.55)v*=.25;if(v<.03)continue;
    g.fillStyle=`rgba(${acc},${(v*(.6+.4*w.f)*(.55+.45*b.al)).toFixed(3)})`;g.fillRect(w.x,w.y,2.6,3.2)}}}
 requestAnimationFrame(draw);
})();
