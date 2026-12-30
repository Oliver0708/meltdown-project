// ---------- 제어실 대기 소리: 환기팬 웅 · 가끔 계전기 딸깍 · 벽 너머 먹먹한 빗소리 ----------
// 게임 화면에서만. 재생을 누르면 음악에 자리를 내주고 작아짐. 크기는 '대기 음악 볼륨'을 따름
(function(){
 if(typeof WP!=='undefined'&&WP.on)return;
 let c=null,out=null,built=false,relT=8;
 const want=()=>!window.__mdAR?.overlay&&LS.get('amb')!=='0'&&introDone&&!document.hidden&&!window.__mdSig&&!window.__mdTitle&&LS.get('snd')!=='0'&&VOL.idle>0;
 function build(){c=ua();if(!c||c.state!=='running')return false;built=true;
  out=c.createGain();out.gain.value=0;out.connect(c.destination);
  const NB=c.createBuffer(1,c.sampleRate*4,c.sampleRate),d=NB.getChannelData(0);let b0=0,b1=0,b2=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b0=.997*b0+w*.03;b1=.985*b1+w*.06;b2=.9*b2+w*.2;d[i]=(b0+b1+b2)*.6}
  // 환기팬: 낮은 바람 + 날개가 도는 느린 떨림 + 모터 험
  const fs=c.createBufferSource();fs.buffer=NB;fs.loop=true;const fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=420;const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=70;const fg=c.createGain();fg.gain.value=.22;
  const lfo=c.createOscillator();lfo.frequency.value=6.3;const lg=c.createGain();lg.gain.value=.06;lfo.connect(lg);lg.connect(fg.gain);lfo.start();fs.connect(hp);hp.connect(fl);fl.connect(fg);fg.connect(out);fs.start();
  const m=c.createOscillator();m.frequency.value=100;const mg=c.createGain();mg.gain.value=.012;m.connect(mg);mg.connect(out);m.start();
  // 벽 너머 빗소리: 타이틀과 같은 녹음을 낮게 걸러서
  if(window.MD_RAIN){const bin=atob(window.MD_RAIN),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
   c.decodeAudioData(u.buffer,b=>{const s=c.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=.1;s.loopEnd=b.duration-.1;const l=c.createBiquadFilter();l.type='lowpass';l.frequency.value=650;const g=c.createGain();g.gain.value=.55;s.connect(l);l.connect(g);g.connect(out);s.start(0,Math.random()*15)},()=>{})}
  return true}
 function relay(){if(!c)return;const t=c.currentTime,s=c.createBufferSource(),n=c.sampleRate*.03|0,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,6);
  s.buffer=b;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=1500+Math.random()*1200;f.Q.value=2;const g=c.createGain();g.gain.value=.25;const p=c.createStereoPanner?c.createStereoPanner():c.createGain();if(p.pan)p.pan.value=Math.random()*1.6-.8;
  s.connect(f);f.connect(g);g.connect(p);p.connect(out);s.start(t);if(Math.random()<.5){const s2=c.createBufferSource();s2.buffer=b;s2.connect(f);s2.start(t+.05+Math.random()*.08)}}
 let lt=performance.now();
 setInterval(()=>{const now=performance.now(),dt=(now-lt)/1000;lt=now;if(window.__mdAR?.overlay)return;const w=want();if(!built){if(w)build();return}
  const play=typeof isPlaying==='function'&&isPlaying(),tg=w?.16*Math.min(1.5,VOL.idle)*(play?.25:1):0;out.gain.setTargetAtTime(tg,c.currentTime,play?.4:1.2);
  if(w&&!play){relT-=dt;if(relT<0){relT=6+Math.random()*12;relay()}}},250);
})();
