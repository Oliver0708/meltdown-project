// ---------- CRT 화면 질감: 주사선 · 형광 무늬 · 둥근 유리 · 반사 · 주사 띠 · 노이즈 ----------
// 화면 맨 위에 덧씌우는 겹(포인터 통과). 세기 3단계, 성능 '가벼움'이면 무거운 겹은 끔
// 겹마다 body 바로 아래에 둬야 섞기(mix-blend)가 실제 화면과 섞임 (묶음 안에 넣으면 빈 바탕과 섞여 뿌옇게 됨)
(()=>{const L=['sl','mk','gr','rb','ca','vg','gl'].map(k=>{const i=document.createElement('i');i.className='cf cf-'+k;i.setAttribute('aria-hidden','true');document.body.appendChild(i);return i});
 const fx={querySelector:s=>L.find(e=>e.matches(s)),style:{setProperty:(k,v)=>L.forEach(e=>e.style.setProperty(k,v))},classList:{toggle:(c,on)=>document.body.classList.toggle('crt-'+c,on)}};
 // 노이즈 타일 (한 번만 만들어 반복)
 try{const c=document.createElement('canvas');c.width=c.height=192;const g=c.getContext('2d'),id=g.createImageData(192,192),d=id.data;
  for(let i=0;i<d.length;i+=4){const v=Math.random()*255|0;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}g.putImageData(id,0,0);
  fx.querySelector('.cf-gr').style.backgroundImage=`url(${c.toDataURL()})`}catch(e){}
 const LS_=k=>{try{return localStorage.getItem('mdv2-'+k)}catch(e){return null}},LSS=(k,v)=>{try{localStorage.setItem('mdv2-'+k,v)}catch(e){}};
 let lvl=+(LS_('crtS')||2);if(!(lvl>=1&&lvl<=3))lvl=2;
 const CS={1:.55,2:1,3:1.6};
 function setLvl(n){lvl=n;LSS('crtS',n);fx.style.setProperty('--cs',CS[n]);document.querySelectorAll('#vCrtS button').forEach(b=>b.classList.toggle('on',+b.dataset.crts===n))}
 function perf(){fx.classList.toggle('lite',!!(window.MDP&&MDP.cur==='lo'))}
 window.mdCrt={set:setLvl,get:()=>lvl,heat(h){fx.style.setProperty('--ch',h.toFixed(2))}};
 setLvl(lvl);perf();window.MDP&&MDP.on(perf);
 const box=document.getElementById('vCrtS');if(box){box.addEventListener('click',e=>{const b=e.target.closest('button');if(b)setLvl(+b.dataset.crts)});setLvl(lvl)}
})();
