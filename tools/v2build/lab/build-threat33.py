"""Original MELTDOWN presence/pursuit orchestration with isolated CC0
instrument samples. No songs, MIDI transcriptions, reference soundtrack,
or downloaded performances. All rhythm, harmony, voicing and arrangement
are authored here. Input: local source previews named in THREAT33-CREDITS.md.
Output: three exact 16-second, mono, companded PCM stems at 16 kHz.
"""
import sys,subprocess,json,base64
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfilt
SR=16000; N=SR*16; rng=np.random.default_rng(130033)
src=Path(sys.argv[1]);root=Path(__file__).resolve().parents[3]
def read(k):
 return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(src/(k+'.mp3')),'-f','f32le','-ac','1','-ar',str(SR),'pipe:1']),np.float32).astype(float)
def filt(x,lo,hi):
 return sosfilt(butter(2,[lo,hi],btype='bandpass',fs=SR,output='sos'),x)
def low(x,f):return sosfilt(butter(2,f,btype='lowpass',fs=SR,output='sos'),x)
def normalize(x,p=.85):return x*p/max(1e-9,np.max(np.abs(x)))
def onset(raw,near):
 a=max(0,int((near-.6)*SR));b=min(len(raw),int((near+.16)*SR));x=raw[a:b];w=80
 e=np.sqrt(np.array([np.mean(x[i:i+w]**2) for i in range(0,len(x)-w,w)]))
 threshold=max(.002,e.max()*.085);idx=np.flatnonzero(e>threshold)
 return a+max(0,(idx[0] if idx.size else 0)*w-80)
def drum(k,near,length,pitch,lo=33,hi=3900):
 raw=read(k);a=onset(raw,near) if near is not None else 0
 x=raw[a:min(len(raw),a+int(length*SR*pitch))]
 n=int(len(x)/pitch);x=np.interp(np.arange(n)*pitch,np.arange(len(x)),x)
 x=filt(x,lo,hi)
 # Drum head attack and the upper-mids carry through tiny speakers.
 x=x+.40*filt(x,155,1300)+.14*filt(x,1100,3000)
 fade=min(int(.12*SR),len(x)//3);x[:50]*=np.linspace(0,1,50);x[-fade:]*=np.linspace(1,0,fade)
 return normalize(np.tanh(x*2.3),.90)
D={
 'timp':drum('timp',34.2,1.8,.89,31,3100),
 'low':drum('low',11.6,1.30,.78,35,3600),
 'floor':drum('floor',.10,.80,.94,43,4300),
 'mid':drum('mid',.10,.65,.98,58,4800)
}
# Each pitch source is a single isolated sustained note or tremolo.
S={}
for k,m in [('bass',36),('cello',36),('trem',40),('cello_high',57)]:
 x=read(k)
 x=filt(x,34 if k in ['bass','cello'] else 55,4900)
 x=normalize(x+.32*filt(x,220,1450)+.13*filt(x,1450,3600),.88)
 S[k]=(x,m)
def add(y,x,at,gain=1):
 i=int(round(at*SR));ids=(np.arange(len(x))+i)%N
 np.add.at(y,ids,x*gain)
def pit(x,rate):
 n=max(1,int(len(x)/rate));return np.interp(np.arange(n)*rate,np.arange(len(x)),x)
def hit(y,k,t,v,rate=1):
 s=pit(D[k],rate)
 add(y,s,t,v)
def note(y,k,t,note,length,vel,attack=.12,release=.22,offset=0,detune=0,accent=False):
 raw,m=S[k];rate=2**((note-m+detune/100)/12);n=int(length*SR)
 st=int(offset*SR);x=np.interp(st+np.arange(n)*rate,np.arange(len(raw)),raw,left=0,right=0)
 tm=np.arange(n)/SR
 env=np.minimum(1,tm/max(.006,attack))*np.minimum(1,(length-tm)/max(.01,release))
 if accent:
  env=env*(.84+.28*np.exp(-tm*6))
 add(y,x*env,t,vel)
def room(x,wet=.20):
 # circular reflections: no loop click or abruptly cut tail.
 dry=x.copy();z=x.copy()
 for seconds,g in [(.031,.25),(.067,-.18),(.112,.20),(.181,.16),(.269,-.13),(.396,.12),(.574,.08),(.731,-.05)]:
  z+=np.roll(low(np.concatenate([dry[-SR:],dry]),2450)[SR:],int(seconds*SR))*g*wet
 return z
def master(x,peak=.88,target=.21):
 # Compress the body rather than merely clipping the loudest transient.
 x=filt(np.concatenate([x[-SR:],x]),30,6200)[SR:];r=max(1e-8,np.sqrt(np.mean(x*x)));x*=target/r
 x=np.tanh(x*1.20)*.92
 rms=np.sqrt(np.mean(x*x));print('stem',round(float(np.max(np.abs(x))),3),round(float(rms),3))
 if np.max(np.abs(x))>peak:x*=peak/np.max(np.abs(x))
 # Align the exact loop seam with a tiny 4ms bridge, preserving the attack.
 d=(x[-1]-x[0])*.5;z=np.linspace(1,0,64);x[:64]+=d*z;x[-64:]-=d*z[::-1]
 return x
# Space-efficient, exact-length 8-bit log-companded PCM: no MP3 encoder
# padding or asynchronous decoding race. Decoded with a 256-value table.
def pack(x):
 z=np.sign(x)*np.log1p(255*np.abs(x))/np.log(256)
 return base64.b64encode(np.rint((z+1)*127.5).astype(np.uint8).tobytes()).decode()

def build_v33():
 # PRESENCE: slow weight, rude half-tone clusters, sparse big drum strikes.
 presence=np.zeros(N)
 for t,nt,l,v in [(0,33,4.9,.68),(3.8,34,5.2,.63),(8.0,31,5.6,.76),(12.3,32,4.6,.69)]:
  note(presence,'bass',t,nt,l,v,.65,1.05,offset=.45,detune=-9)
  note(presence,'cello',t+.30,nt+12,l-.24,v*.49,.75,.82,offset=.65,detune=9)
 for t,nt,l,v in [(0.8,50,3.9,.31),(4.55,51,4.0,.37),(8.25,49,4.1,.41),(12.0,52,4.35,.38)]:
  note(presence,'cello_high',t,nt,l,v,.68,.64,offset=.21,detune=5)
  note(presence,'trem',t+.38,nt-11,l-.45,v*.55,.31,.49,offset=.24,detune=-13)
 for t,v in [(0.84,.54),(4.3,.63),(7.8,.55),(11.15,.67),(13.95,.69),(15.15,.42)]:
  hit(presence,'timp',t,v,.83+float(rng.random())*.11)
  if v>.62:hit(presence,'low',t+.095,v*.30,.88)
 presence=master(room(presence,.52),.87,.235)
 # PURSUIT: uneven 150 BPM compound accents, no identical looped drum beat.
 drums=np.zeros(N)
 patterns=[
  [(0,1),(0.40,.43),(.66,.78),(1.05,.64),(1.41,.9),(1.73,.54)],
  [(0,.9),(.28,.50),(.63,.93),(.99,.63),(1.20,.52),(1.54,1),(1.82,.52)],
  [(0,1),(.42,.6),(.64,.43),(.88,.9),(1.25,.72),(1.68,1),(1.85,.51)],
  [(0,1),(.27,.48),(.62,.81),(1.03,.53),(1.43,1),(1.76,.65),(1.91,.44)],
  [(0,1),(.39,.65),(.63,.90),(.94,.58),(1.18,.52),(1.52,1),(1.81,.67)],
  [(0,1),(.25,.51),(.50,.67),(.80,.95),(1.12,.54),(1.43,.8),(1.71,1)],
  [(0,1),(.36,.60),(.62,.93),(.92,.51),(1.15,.72),(1.52,1),(1.81,.62)],
  [(0,1),(.24,.52),(.48,.81),(.78,.64),(1.05,.92),(1.28,.55),(1.53,.87),(1.77,.74)]
 ]
 for bar,pat in enumerate(patterns):
  for j,(t,v) in enumerate(pat):
   at=bar*2+t+(float(rng.uniform(-.013,.013)) if t else 0)
   k='low' if v>.72 else ['floor','mid','floor'][j%3]
   hit(drums,k,at,.67*v,.89+float(rng.uniform(-.045,.075)))
   if v>.89:hit(drums,'timp',at-.008,.52*v,.93+float(rng.uniform(-.055,.025)))
   if v>.7 and j%2==0:hit(drums,'mid',at+.022,.27*v,1.04)
  # Small offbeat rolls provide urgency without a pop hi-hat.
  for j in range(2+(bar%3)):
   hit(drums,'mid',bar*2+1.47+j*.119,.14+j*.065,1.06+j*.02)
 drums=master(room(drums,.36),.90,.255)
 # The second pursuit stem: forceful low bowed pedal, chromatic upper
 # tensions and tremolo notes with different durations/accents.
 strings=np.zeros(N)
 root_notes=[38,38,35,37,39,35,37,36]
 cells=[[0,0,1,0,6,0,-2,1],[0,-2,0,1,-3,0,1,-2],[0,3,0,1,-1,0,3,0],[0,1,-2,0,0,6,1,-2],
        [0,0,1,0,-3,1,0,-3],[0,3,0,1,0,-1,3,0],[0,1,0,-2,6,0,1,-2],[0,1,-1,0,-2,1,0,-2]]
 for bar,rootnote in enumerate(root_notes):
  t=bar*2
  # Bowed bass roots and dissonant octave/upper pedal; leave air between accents.
  note(strings,'bass',t,rootnote-12,1.95,.57,.065,.23,offset=.7,detune=-11)
  note(strings,'trem',t+.02,rootnote+12,1.86,.48,.085,.20,offset=.06,detune=11)
  note(strings,'cello_high',t+.26,rootnote+18+(bar%2),1.73,.40,.12,.21,offset=.06,detune=-8)
  for j,interval in enumerate(cells[bar]):
   at=t+j*.25+float(rng.uniform(-.009,.009))
   v=.52 if j in [0,3,6] else .29+(j%3)*.06
   ln=.237 if j in [0,3,6] else .188
   # Re-articulate genuine bowed samples at each note; no melody borrowed.
   note(strings,'cello_high',at,rootnote+12+interval,ln,v,.013,.048,offset=.10+float(rng.uniform(0,.08)),detune=float(rng.uniform(-13,13)),accent=True)
   if j%2==0:note(strings,'trem',at+.022,rootnote-1+interval,ln+.08,.32,.023,.058,offset=.14,detune=-7)
 strings=master(room(strings,.25),.87,.252)
 data={'sampleRate':SR,'frames':N,'presence':pack(presence),'drums':pack(drums),'strings':pack(strings)}
 p=root/'lab/threat33.js';p.write_text('// MELTDOWN: original percussion/strings stems, isolated CC0 instruments; see THREAT33-CREDITS.md.\nwindow.MD_THREAT33='+json.dumps(data,separators=(',',':'))+';\n')
 print(p.name,len(p.read_bytes()),'bytes, three original 16s stems')

if __name__=="__main__":build_v33()
