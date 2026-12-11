
// ---------- 효과음 패드 → 노심 연출 ----------
{const _fh=fxHit;fxHit=function(i){_fh(i);try{FX(i)}catch(e){}}}

// ---------- 기타 설정 ----------
$v('vSnd').classList.toggle('on',SND);$v('vSnd').addEventListener('click',()=>{SND=!SND;$v('vSnd').classList.toggle('on',SND);LS.set('snd',SND?'1':'0')});
{const sc=LS.get('scan')!=='0';$v('vScan').classList.toggle('on',sc);document.body.classList.toggle('noscan',!sc)}
$v('vScan').addEventListener('click',()=>{const on=!$v('vScan').classList.contains('on');$v('vScan').classList.toggle('on',on);document.body.classList.toggle('noscan',!on);LS.set('scan',on?'1':'0')});
$v('vFx').classList.toggle('on',VFX);$v('vFx').addEventListener('click',()=>{VFX=!VFX;$v('vFx').classList.toggle('on',VFX);LS.set('fx',VFX?'1':'0')});

$v('vtSkip').addEventListener('click',()=>endTut());
addEventListener('keydown',e=>{if(e.key===' '&&!introDone)e.preventDefault()},true);
addEventListener('scroll',()=>{if(scrollX||scrollY)scrollTo(0,0)},{passive:true});
requestAnimationFrame(()=>{moveInd($v('vSeg1'));moveInd($v('vSeg2'))});setTimeout(()=>{moveInd($v('vSeg1'));moveInd($v('vSeg2'))},400);
})();
