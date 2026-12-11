// ---------- 언어 지원 (한국어 · English) ----------
// 원래 코드는 그대로 두고, 화면에 보이는 한국어를 영어로 바꿔 끼우는 번역층
(function(){
 const KEY='mdv2-lang',HG=/[가-힣]/;
 let lang=null;try{lang=localStorage.getItem(KEY)}catch(e){}
 if(lang!=='ko'&&lang!=='en')lang=/^ko\b/i.test(navigator.language||'')?'ko':'en';
 window.MD_LANG=lang;
 window.mdSetLang=l=>{try{localStorage.setItem(KEY,l)}catch(e){}if(l!==window.MD_LANG)location.reload()};
 if(lang!=='en')return;
 document.documentElement.lang='en';
 const I=__I18N__,D=I.d,RICH=I.r,cache=new Map();
 // 템플릿: ${...} 자리는 아무 글자로 받기
 const esc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const T=I.t.map(([k,v])=>{const ex=[];const re=k.split(/(\$\{(?:[^{}]|\{[^{}]*\})*\})/).map(p=>{if(/^\$\{/.test(p)){ex.push(p);return '([\\s\\S]*?)'}return esc(p)}).join('');return{re:new RegExp('^'+re+'$'),ex,v}});
 const KEYS=Object.keys(D).filter(k=>k.length>=2).sort((a,b)=>b.length-a.length),UNIT=[['초','s'],['옥','oct'],['킥','Kick']];
 function tr(s){if(!s||!HG.test(s))return s;if(cache.has(s))return cache.get(s);
  const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s),a=m[1],t=m[2],z=m[3];let r=D[t];
  if(r==null){for(const x of T){const mm=x.re.exec(t);if(mm){r=x.v;x.ex.forEach((e,i)=>{r=r.split(e).join(tr(mm[i+1]))});break}}}
  if(r==null){r=t;for(const k of KEYS)if(r.includes(k))r=r.split(k).join(D[k]);if(HG.test(r))for(const[k,v]of UNIT)r=r.split(k).join(v)}
  r=a+r+z;if(cache.size<4000)cache.set(s,r);return r}
 window.mdTr=tr;
 const ATTR=['title','aria-label','placeholder','alt'];
 const norm=h=>h.replace(/\s+/g,' ').trim();
 function rich(root){(root.querySelectorAll?root.querySelectorAll('p,li'):[]).forEach(e=>{if(e.dataset.i18n)return;const k=norm(e.innerHTML);if(RICH[k]){e.dataset.i18n=1;e.innerHTML=RICH[k]}})}
 function walk(root){if(!root)return;if(root.nodeType===3){const v=root.nodeValue;if(HG.test(v)){const n=tr(v);if(n!==v)root.nodeValue=n}return}
  if(root.nodeType!==1)return;const tg=root.tagName;if(tg==='SCRIPT'||tg==='STYLE')return;
  rich(root);for(const a of ATTR){const v=root.getAttribute&&root.getAttribute(a);if(v&&HG.test(v))root.setAttribute(a,tr(v))}
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);let n;
  while(n=w.nextNode()){if(n.nodeType===3){const v=n.nodeValue;if(HG.test(v)){const p=n.parentNode;if(p&&(p.tagName==='SCRIPT'||p.tagName==='STYLE'))continue;const x=tr(v);if(x!==v)n.nodeValue=x}}
   else for(const a of ATTR){const v=n.getAttribute(a);if(v&&HG.test(v))n.setAttribute(a,tr(v))}}}
 // 캔버스에 직접 그리는 글자 (영상 자막 등)
 const C=CanvasRenderingContext2D.prototype;['fillText','strokeText','measureText'].forEach(f=>{const o=C[f];C[f]=function(t,...r){return o.call(this,typeof t==='string'?tr(t):t,...r)}});
 ['alert','confirm','prompt'].forEach(f=>{const o=window[f];if(o)window[f]=function(t,...r){return o.call(this,typeof t==='string'?tr(t):t,...r)}});
 const st=document.createElement('style');st.textContent=".fadj.chg summary::after{content:' · changed'!important}";document.head.appendChild(st);
 function start(){document.title=tr(document.title);walk(document.body);
  new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')walk(m.target);else if(m.type==='attributes'){const e=m.target,v=e.getAttribute(m.attributeName);if(v&&HG.test(v))e.setAttribute(m.attributeName,tr(v))}else m.addedNodes.forEach(walk)}})
   .observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR});
  new MutationObserver(()=>{if(HG.test(document.title))document.title=tr(document.title)}).observe(document.querySelector('title')||document.head,{childList:true,subtree:true,characterData:true})}
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
