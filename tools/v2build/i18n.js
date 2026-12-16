// ---------- 언어 지원 (16개 언어) ----------
// 원래 코드는 그대로 두고, 화면에 보이는 한국어를 고른 언어로 바꿔 끼우는 번역층
// 한국어 → 영어 사전(D)을 기준으로, 다른 언어는 "영어 → 그 언어" 표를 한 번 더 거침
(function(){
 const KEY='mdv2-lang',HG=/[가-힣]/;
 const LANGS=[['ko','한국어'],['en','English'],['ja','日本語'],['zh-CN','简体中文'],['zh-TW','繁體中文'],['vi','Tiếng Việt'],['ru','Русский'],['ar','العربية'],['id','Bahasa Indonesia'],['tr','Türkçe'],['es','Español'],['pt','Português'],['fr','Français'],['de','Deutsch'],['th','ไทย'],['hi','हिन्दी']],CODES=LANGS.map(x=>x[0]);
 window.MD_LANGS=LANGS;
 const det=()=>{for(const l of (navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'en'])){const s=String(l).toLowerCase();if(/^zh[-_](tw|hk|mo)|hant/.test(s))return 'zh-TW';if(s.startsWith('zh'))return 'zh-CN';let p=s.split(/[-_]/)[0];if(p==='in')p='id';if(p==='iw')continue;if(CODES.includes(p))return p}return 'en'};
 window.mdDetLang=det;
 let lang=null;try{lang=localStorage.getItem(KEY)}catch(e){}
 if(!CODES.includes(lang))lang=det();
 window.MD_LANG=lang;
 window.mdSetLang=l=>{try{if(l==='auto')localStorage.removeItem(KEY);else localStorage.setItem(KEY,l)}catch(e){}const n=l==='auto'?det():l;if(n!==window.MD_LANG)location.reload()};
 window.mdX=x=>x;window.__i18nP=Promise.resolve();
 if(lang==='ko')return;
 document.documentElement.lang=lang;
 const I=__I18N__;
 function run(X){const tx=x=>X&&X.has(x)?X.get(x):x;window.mdX=tx;
  const D={},RICH={};for(const k in I.d)D[k]=tx(I.d[k]);for(const k in I.r)RICH[k]=tx(I.r[k]);I.t=I.t.map(([k,v])=>[k,tx(v)]);
 const cache=new Map();
 // 템플릿: ${...} 자리는 아무 글자로 받기
 const esc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const T=I.t.map(([k,v])=>{const ex=[];const re=k.split(/(\$\{(?:[^{}]|\{[^{}]*\})*\})/).map(p=>{if(/^\$\{/.test(p)){ex.push(p);return '([\\s\\S]*?)'}return esc(p)}).join('');return{re:new RegExp('^'+re+'$'),ex,v}});
 const KEYS=Object.keys(D).filter(k=>k.length>=2).sort((a,b)=>b.length-a.length),UNIT=[['초',tx('s')],['옥',tx('oct')],['킥',tx('Kick')]];
 function tr(s){if(!s||!HG.test(s))return s;if(cache.has(s))return cache.get(s);
  const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s),a=m[1],t=m[2],z=m[3];let r=D[t];
  if(r==null){for(const x of T){const mm=x.re.exec(t);if(mm){r=x.v;x.ex.forEach((e,i)=>{r=r.split(e).join(tr(mm[i+1]))});break}}}
  if(r==null){r=t;for(const k of KEYS)if(r.includes(k))r=r.split(k).join(D[k]);if(HG.test(r))for(const[k,v]of UNIT)r=r.split(k).join(v)}
  r=a+r+z;if(cache.size<4000)cache.set(s,r);return r}
 window.mdTr=tr;
 const ATTR=['title','aria-label','placeholder','alt'];
 const norm=h=>h.replace(/\s+/g,' ').trim();
 function rich(root){(root.querySelectorAll?root.querySelectorAll('p,li'):[]).forEach(e=>{if(e.dataset.i18n)return;const k=norm(e.innerHTML);if(RICH[k]){e.dataset.i18n=1;e.innerHTML=RICH[k]}})}
 const xe=v=>{if(!X)return v;const t=v.trim();return t&&X.has(t)?v.replace(t,X.get(t)):v};
 function walk(root){if(!root)return;if(root.nodeType===3){const v=root.nodeValue;if(HG.test(v)){const n=tr(v);if(n!==v)root.nodeValue=n}else if(X){const n=xe(v);if(n!==v)root.nodeValue=n}return}
  if(root.nodeType!==1)return;const tg=root.tagName;if(tg==='SCRIPT'||tg==='STYLE')return;
  rich(root);for(const a of ATTR){const v=root.getAttribute&&root.getAttribute(a);if(v&&HG.test(v))root.setAttribute(a,tr(v))}
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);let n;
  while(n=w.nextNode()){if(n.nodeType===3){const v=n.nodeValue;const p=n.parentNode;if(p&&(p.tagName==='SCRIPT'||p.tagName==='STYLE'||(p.closest&&p.closest('[translate=no]'))))continue;if(HG.test(v)){const x=tr(v);if(x!==v)n.nodeValue=x}else if(X){const x=xe(v);if(x!==v)n.nodeValue=x}}
   else for(const a of ATTR){const v=n.getAttribute(a);if(v&&HG.test(v))n.setAttribute(a,tr(v))}}}
 // 캔버스에 직접 그리는 글자 (영상 자막 등)
 const C=CanvasRenderingContext2D.prototype;['fillText','strokeText','measureText'].forEach(f=>{const o=C[f];C[f]=function(t,...r){return o.call(this,typeof t==='string'?tr(t):t,...r)}});
 ['alert','confirm','prompt'].forEach(f=>{const o=window[f];if(o)window[f]=function(t,...r){return o.call(this,typeof t==='string'?tr(t):t,...r)}});
 const st=document.createElement('style');st.textContent=".fadj.chg summary::after{content:"+JSON.stringify(' · '+tx('changed'))+"!important}";document.head.appendChild(st);
 function start(){document.title=tr(document.title);walk(document.body);
  new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')walk(m.target);else if(m.type==='attributes'){const e=m.target,v=e.getAttribute(m.attributeName);if(v&&HG.test(v))e.setAttribute(m.attributeName,tr(v))}else m.addedNodes.forEach(walk)}})
   .observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR});
  new MutationObserver(()=>{if(HG.test(document.title))document.title=tr(document.title)}).observe(document.querySelector('title')||document.head,{childList:true,subtree:true,characterData:true})}
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
 }
 if(lang==='en'){run(null);return}
 const P=__I18NX__;
 const gun=b=>new Response(new Blob([Uint8Array.from(atob(b),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text().then(JSON.parse);
 window.__i18nP=(P.l[lang]&&typeof DecompressionStream!=='undefined'?Promise.all([gun(P.s),gun(P.l[lang])]).then(([s,a])=>{const X=new Map();s.forEach((e,i)=>{if(a[i])X.set(e,a[i])});return X}).catch(()=>null):Promise.resolve(null)).then(X=>{try{run(X)}catch(e){console.error(e)}});
})();
