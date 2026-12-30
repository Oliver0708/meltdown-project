"""Rebuild 13's processed CC0 recordings from local source previews (see OPERATOR27-CREDITS.md).
Usage: python build-operator27.py <directory with the named source MP3s>
Requires numpy, scipy, ffmpeg. No network requests; never downloads game audio.
"""
import base64,json,sys,subprocess
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfilt
SR=24000
src=Path(sys.argv[1]);dest=Path(__file__).resolve().parents[3]/'lab/operator27.js'
def read(name):
 return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(src/(name+'.mp3')),'-f','f32le','-ac','1','-ar',str(SR),'-']),dtype=np.float32)
S={n:read(n) for n in ['voice_d','voice_c','breath','boots','metal','drag']}
def filter(x,lo,hi): return sosfilt(butter(2,[lo,hi],btype='bandpass',fs=SR,output='sos'),x)
def normalize(x,peak=.85): return x*peak/max(1e-6,np.max(np.abs(x)))
def clip(name,a,b,rate=1,lo=35,hi=3300,fade=.035):
 x=S[name][int(a*SR):int(b*SR)].astype(float);n=int(len(x)/rate)
 x=np.interp(np.arange(n)*rate,np.arange(len(x)),x)
 x=filter(x,lo,hi);f=min(int(fade*SR),n//2)
 if f:x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f)
 return normalize(x)
def mix(parts,l,peak=.84,tail=.0):
 y=np.zeros(int(l*SR))
 for x,t,g in parts:
  i=int(t*SR);n=min(len(x),len(y)-i)
  if n>0:y[i:i+n]+=x[:n]*g
 if tail:
  dry=y.copy()
  for d,g in [(.087,.17),(.166,-.12),(.301,.09),(.477,-.052),(.71,.037)]:
   j=int(d*SR)
   if j<len(y):y[j:]+=filter(dry[:-j],60,1300)*g*tail
 y=np.tanh(y*1.3)
 y[-int(.12*SR):]*=np.linspace(1,0,int(.12*SR))
 return normalize(y,peak)
# Same human voice in all four performances, with a quieter second human layer only in full roar.
voice=clip('voice_d',2.04,5.83,.86,50,2700,.065)
v2=clip('voice_c',.02,2.5,.83,55,1800,.08)
stepmetal=clip('drag',22.21,22.91,.8,60,2000,.025)
impact=clip('metal',18.65,19.18,.83,35,1900,.028)
samples={
 'spawn':mix([(voice,.03,.85),(v2,.45,.24),(impact,.0,.32),(stepmetal,1.8,.22)],5.3,.85,.85),
 'see':mix([(clip('voice_d',8.34,9.84,.85,48,2950,.045),.02,.84),(clip('voice_c',.04,1.38,.9,58,1900),.13,.22),(impact,.04,.31)],2.55,.85,.65),
 'idle0':mix([(clip('voice_d',.78,2.12,.85,55,2200,.06),.03,.63)],2.15,.76,.3),
 'idle1':mix([(clip('voice_d',6.18,7.53,.87,55,2200,.055),.03,.74)],2.12,.76,.3),
 'breath0':mix([(clip('breath',14.58,17.33,.92,75,1700,.09),.02,.8)],3.25,.70,.1),
 'breath1':mix([(clip('breath',22.44,25.15,.92,75,1900,.09),.02,.8)],3.25,.70,.1),
 'solve':mix([(stepmetal,.04,.49),(impact,.48,.75)],1.5,.79,.6),
}
# Authentic boot transients with a delayed, asymmetric iron scuff.
for i,a in enumerate([1.65,3.35,5.02,7.54,9.18,12.80]):
 foot=clip('boots',a,a+.26,.76,32,2600,.009)
 body=filter(foot,42,240)
 samples['step'+str(i)]=mix([(foot,0,.79),(normalize(body,.43),.012,.47)],.48,.82,.22)
 scuff=clip('drag',[.64,2.07,3.65,6.60,14.45,16.33][i],[.64,2.07,3.65,6.60,14.45,16.33][i]+.31,.85,58,1950,.018)
 samples['brace'+str(i)]=mix([(foot,0,.81),(normalize(body,.43),.012,.55),(scuff,.07,.28)],.56,.84,.3)
# Each buffer uses MP3 for wide browser compatibility; compact static, offline-ready JS.
asset={}
for k,x in samples.items():
 assert np.isfinite(x).all() and .5<np.max(np.abs(x))<.9
 pcm=(x*32767).astype('<i2').tobytes()
 data=subprocess.check_output(['ffmpeg','-v','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-codec:a','libmp3lame','-b:a','48k','-f','mp3','-'],input=pcm)
 asset[k]=base64.b64encode(data).decode()
dest.write_text('// PROJECT MELTDOWN / 13. Processed CC0 field recordings; see OPERATOR27-CREDITS.md.\nwindow.MD_OPERATOR27='+json.dumps(asset,separators=(',',':'))+';\n')
# Preview uses the actual raw processed clips, no score or in-game spatialization.
preview=np.concatenate([samples['spawn'],np.zeros(SR),samples['see'],np.zeros(SR),samples['idle0'],np.zeros(SR//2),samples['breath0'],np.zeros(SR//2),samples['step2'],np.zeros(SR//3),samples['brace3'],np.zeros(SR//3),samples['step4'],np.zeros(SR//3),samples['brace5'],np.zeros(SR//2),samples['solve']])
output=Path('/tmp/melt27-preview.mp3')
subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-codec:a','libmp3lame','-b:a','96k',str(output)],input=(preview*32767).astype('<i2').tobytes(),check=True)
print(dest.name,len(dest.read_bytes()),'bytes',len(asset),'clips; preview seconds',len(preview)/SR)
