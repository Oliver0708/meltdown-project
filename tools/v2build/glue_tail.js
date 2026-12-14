
// ---------- 효과음 패드 → 노심 연출 ----------
{const _fh=fxHit;fxHit=function(i){_fh(i);try{FX(i)}catch(e){}}}

// ---------- 기타 설정 ----------
$v('vSnd').classList.toggle('on',SND);$v('vSnd').addEventListener('click',()=>{SND=!SND;$v('vSnd').classList.toggle('on',SND);LS.set('snd',SND?'1':'0')});
{const sc=LS.get('scan')!=='0';$v('vScan').classList.toggle('on',sc);document.body.classList.toggle('noscan',!sc)}
$v('vScan').addEventListener('click',()=>{const on=!$v('vScan').classList.contains('on');$v('vScan').classList.toggle('on',on);document.body.classList.toggle('noscan',!on);LS.set('scan',on?'1':'0')});
const RMQ=(()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}})();FXS.shake=LS.get('fxShake')!=null?LS.get('fxShake')!=='0':VFX&&!RMQ;FXS.flash=LS.get('fxFlash')!=null?LS.get('fxFlash')!=='0':VFX&&!RMQ;VFX=FXS.shake||FXS.flash;
function fxSync(){VFX=FXS.shake||FXS.flash;$v('vFx').classList.toggle('on',FXS.shake);$v('vFlash').classList.toggle('on',FXS.flash);LS.set('fxShake',FXS.shake?'1':'0');LS.set('fxFlash',FXS.flash?'1':'0')}
fxSync();window.mdFx={calm:()=>!FXS.shake&&!FXS.flash,flash:()=>FXS.flash,auto:()=>RMQ&&LS.get('fxUser')==null,set(c){FXS.shake=FXS.flash=!c;LS.set('fxUser','1');fxSync()}};$v('vFx').addEventListener('click',()=>{FXS.shake=!FXS.shake;fxSync()});$v('vFlash').addEventListener('click',()=>{FXS.flash=!FXS.flash;fxSync()});

$v('vtSkip').addEventListener('click',()=>endTut());
addEventListener('keydown',e=>{if(e.key===' '&&!introDone)e.preventDefault()},true);
addEventListener('scroll',()=>{if(scrollX||scrollY)scrollTo(0,0)},{passive:true});
requestAnimationFrame(()=>{moveInd($v('vSeg1'));moveInd($v('vSeg2'))});setTimeout(()=>{moveInd($v('vSeg1'));moveInd($v('vSeg2'))},400);
})();

{const se=document.getElementById('vLangSel');if(se){(window.MD_LANGS||[]).forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;o.selected=v===window.MD_LANG;se.appendChild(o)});se.addEventListener('change',()=>{try{window.mdSetLang(se.value)}catch(e){}})}}


// 스크립트가 다 준비되면 처음 덮개를 걷음 (그 전엔 값이 빈 본편 화면·전원 버튼이 비치지 않게)
{const rdy=()=>requestAnimationFrame(()=>{document.body.classList.add('md-ready');const p_=document.getElementById('mdPre');p_&&p_.remove()});Promise.race([window.__i18nP||Promise.resolve(),new Promise(r=>setTimeout(r,2500))]).then(rdy,rdy)}
