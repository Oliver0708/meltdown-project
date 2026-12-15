// ---------- 폰 세로 화면: 제어창 정리 ----------
// 재생이 시작되면 제어창을 자동으로 접어서 노심·도시를 크게 보여 줌 (손잡이를 누르면 다시 펼침)
(function(){
 const port=()=>innerWidth<=760&&innerHeight>innerWidth;
 const playing=()=>typeof ctx!=='undefined'&&!!ctx;
 window.mdPlaying=playing;
 let was=false;
 setInterval(()=>{const p=playing();
  if(p&&!was&&port()&&typeof introDone!=='undefined'&&introDone&&!document.body.classList.contains('vshow')&&!document.body.classList.contains('ed-on')&&!window.__mdNoAutoFold){const pn=document.getElementById('vPanel');if(pn&&!pn.classList.contains('min')){pn.classList.add('min');pn.classList.add('autoMin')}}
  if(!p&&was){const pn=document.getElementById('vPanel');if(pn)pn.classList.remove('autoMin')}
  was=p},250);
})();
