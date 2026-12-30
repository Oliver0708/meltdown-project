"""Derive two brief heard-footstep warnings from the approved CC0 voice
already bundled in operator27.js. No downloads; original clips unchanged.
Run after build-operator27.py if regenerating all recordings.
"""
from pathlib import Path
import base64,json,subprocess
import numpy as np
from scipy.signal import butter,sosfilt
SR=24000
p=Path(__file__).resolve().parents[3]/'lab/operator27.js'
s=p.read_text().split('\n// Hearing response 31')[0].rstrip()+'\n'
assets=json.loads(s.split('window.MD_OPERATOR27=',1)[1].rsplit(';',1)[0])
def read(k):
 return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-f','mp3','-i','pipe:0','-f','f32le','-ac','1','-ar',str(SR),'pipe:1'],input=base64.b64decode(assets[k])),np.float32)
def warn(k,begin,end,rate):
 raw=read(k)[int(begin*SR):int(end*SR)]
 n=int(len(raw)/rate)
 x=np.interp(np.arange(n)*rate,np.arange(len(raw)),raw)
 x=sosfilt(butter(2,[62,1960],btype='bandpass',fs=SR,output='sos'),x)
 # A short deliberate rising throat sound, then a choked-off exhale.
 t=np.arange(n)/SR;env=np.minimum(1,t/.068)*np.minimum(1,(n/SR-t)/.25)
 x=x*env;low=sosfilt(butter(2,[77,260],btype='bandpass',fs=SR,output='sos'),x)
 x=np.tanh((x+low*.29)*2.2);y=np.zeros(int(1.35*SR));y[:n]=x
 delay=int(.094*SR);y[delay:]+=y[:-delay].copy()*.105
 y[-int(.12*SR):]*=np.linspace(1,0,int(.12*SR));y*=.75/max(1e-6,np.max(np.abs(y)))
 data=subprocess.check_output(['ffmpeg','-v','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-codec:a','libmp3lame','-b:a','48k','-f','mp3','-'],input=(y*32767).astype('<i2').tobytes())
 return base64.b64encode(data).decode()
out={'hear0':warn('idle0',.11,1.10,.92),'hear1':warn('idle1',.48,1.49,.95)}
p.write_text(s+'// Hearing response 31 (edited from the credited CC0 human growls).\nObject.assign(window.MD_OPERATOR27,'+json.dumps(out,separators=(',',':'))+');\n')
