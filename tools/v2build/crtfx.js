// ---------- CRT 화면 질감: 주사선 · 형광 무늬 · 둥근 유리 · 반사 · 주사 띠 · 노이즈 ----------
// 화면 맨 위에 덧씌우는 겹(포인터 통과). 세기 3단계, 성능 '가벼움'이면 무거운 겹은 끔
// 겹은 3장: 고정 질감 1장(주사선·무늬·그늘·유리·반사를 한 장에) + 움직이는 주사 띠 + 노이즈(성능 '높음'에서만)
// 노이즈는 화면과 섞어야 해서(overlay) body 바로 아래에 둠
(()=>{const L=['st','rb','gr'].map(k=>{const i=document.createElement('i');i.className='cf cf-'+k;i.setAttribute('aria-hidden','true');document.body.appendChild(i);return i});
 const fx={querySelector:s=>L.find(e=>e.matches(s)),style:{setProperty:(k,v)=>L.forEach(e=>e.style.setProperty(k,v))},classList:{toggle:(c,on)=>document.body.classList.toggle('crt-'+c,on)}};
 // 노이즈 타일 (한 번만 만들어 반복)
 try{const c=document.createElement('canvas');c.width=c.height=192;const g=c.getContext('2d'),id=g.createImageData(192,192),d=id.data;
  for(let i=0;i<d.length;i+=4){const v=Math.random()*255|0;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}g.putImageData(id,0,0);
  fx.querySelector('.cf-gr').style.backgroundImage=`url(${c.toDataURL()})`}catch(e){}
 const LS_=k=>{try{return localStorage.getItem('mdv2-'+k)}catch(e){return null}},LSS=(k,v)=>{try{localStorage.setItem('mdv2-'+k,v)}catch(e){}};
 let lvl=+(LS_('crtS')||2);if(!(lvl>=1&&lvl<=3))lvl=2;
 const CS={1:.55,2:1,3:1.6};
 function setLvl(n){lvl=n;LSS('crtS',n);fx.style.setProperty('--cs',CS[n]);document.querySelectorAll('#vCrtS button').forEach(b=>b.classList.toggle('on',+b.dataset.crts===n))}
 function perf(){const c=window.MDP?MDP.cur:'hi';fx.classList.toggle('lite',c==='lo');fx.classList.toggle('nogr',c!=='hi')}
 window.mdCrt={set:setLvl,get:()=>lvl,heat(h){fx.style.setProperty('--ch',h.toFixed(2))}};
 setLvl(lvl);perf();window.MDP&&MDP.on(perf);
 const box=document.getElementById('vCrtS');if(box){box.addEventListener('click',e=>{const b=e.target.closest('button');if(b)setLvl(+b.dataset.crts)});setLvl(lvl)}
})();

// ---------- 경보 옵션(사이렌 소리 · 붉은 경보 효과) + 설정 창 탭 ----------
window.MDO=(()=>{const g=k=>{try{return localStorage.getItem('mdv2-'+k)}catch(e){return null}},s=(k,v)=>{try{localStorage.setItem('mdv2-'+k,v)}catch(e){}};
 const O={siren:g('siren')!=='0',redfx:g('redfx')!=='0'};
 [['vSiren','siren'],['vRedFx','redfx']].forEach(([id,k])=>{const b=document.getElementById(id);if(!b)return;b.classList.toggle('on',O[k]);
  b.addEventListener('click',()=>{O[k]=!O[k];b.classList.toggle('on',O[k]);s(k,O[k]?'1':'0');if(k==='redfx'&&!O[k]){document.body.classList.remove('alarm','alHi')}})});
 return O})();
{const tb=document.getElementById('vSetTabs');if(tb){const sh=document.getElementById('vSetS');let cur='gen';try{cur=localStorage.getItem('mdv2-setTab')||'gen'}catch(e){}
 const show=k=>{cur=k;tb.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.pane===k));sh.querySelectorAll('.vspane').forEach(p=>p.classList.toggle('on',p.dataset.pane===k));const sb=sh.querySelector('.vsb');if(sb)sb.scrollTop=0;try{localStorage.setItem('mdv2-setTab',k)}catch(e){}};
 tb.addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(b.dataset.pane)});show(cur);
 const bv=document.getElementById('vBuild'),m=document.querySelector('meta[name=md-build]');if(bv&&m)bv.textContent=m.content}}
