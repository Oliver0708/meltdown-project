"""CC0 physical locker recordings; edit, mix and band-limit independent actions.
Input MP3 HQ previews: mitch.mp3, pr3tzelz.mp3, garuda.mp3, steel.mp3.
See lab/LOCKER37-CREDITS.md. Output separate, offline assets plus audition WAV."""
import sys, subprocess, pathlib, base64, json
import numpy as np
from scipy.signal import butter, sosfilt, resample_poly
from scipy.io.wavfile import write
from fractions import Fraction
R=24000
root=pathlib.Path(__file__).resolve().parents[3]
folder=pathlib.Path(sys.argv[1])
def read(n):
    return np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-i",str(folder/(n+".mp3")),"-ac","1","-ar",str(R),"-f","f32le","-"]),np.float32).astype(np.float64)
sources={k:read(k) for k in ("mitch","pr3tzelz","garuda","steel")}
def cut(n,a,b,rate=1,low=48,high=6500,peak=.6):
    x=sources[n][round(a*R):round(b*R)].copy()
    x=sosfilt(butter(2,[low,high],btype="bandpass",fs=R,output="sos"),x)
    if rate!=1:
        f=Fraction(1/rate).limit_denominator(200)
        x=resample_poly(x,f.numerator,f.denominator)
    x/=max(1e-6,np.max(abs(x)))
    # Keep transient; no artificial periodic beeps.
    fade=min(len(x)//4,int(.012*R)); x[:fade]*=np.linspace(0,1,fade)
    fade=min(len(x)//4,int(.075*R)); x[-fade:]*=np.linspace(1,0,fade)
    return x*peak
def sequence(parts,dur):
    y=np.zeros(round(dur*R))
    for t,x in parts:
        i=round(t*R);n=min(len(x),len(y)-i);y[i:i+n]+=x[:n]
    y=np.tanh(y*1.4)/np.tanh(1.4)
    y*=.86/max(1e-6,np.max(abs(y)));y[-round(.035*R):]*=np.linspace(1,0,round(.035*R))
    return y
# Entry: metal latch, door oscillates, nearby feet/body squeeze through, metal
# closes from the inside with less bright exterior air and a short heavy ring.
enter=sequence([
 (.01,cut("mitch",.72,1.06,.95,65,5100,.53)),
 (.19,cut("steel",2.35,3.16,1.23,105,3500,.32)),
 (.37,cut("pr3tzelz",1.48,2.04,1.05,65,3000,.25)),
 (.87,cut("pr3tzelz",7.10,7.87,1.16,45,3000,.76)),
 (.98,cut("garuda",16.12,16.43,.94,50,1600,.22))
],1.72)
# Exit: push from the interior, a rising and longer hinge, release, a distinct
# little vibration as the door settles behind the player.
exit_=sequence([
 (.01,cut("garuda",2.10,2.37,.90,55,2900,.53)),
 (.15,cut("steel",7.22,8.19,1.18,88,4100,.40)),
 (.65,cut("mitch",4.25,4.94,1.13,70,6000,.36)),
 (1.10,cut("garuda",20.59,21.03,1.06,60,4500,.65))
],1.72)
# Searchable storage compartment: opening only, no pretend that the player entered.
opened=sequence([
 (.01,cut("mitch",.72,1.18,1,70,6500,.66)),
 (.26,cut("steel",3.22,3.99,1.28,90,4700,.42)),
 (.50,cut("garuda",9.42,9.86,1.05,80,5500,.26))
],1.15)
result={}
for key,x in [('lockerIn',enter),('lockerOut',exit_),('lockerOpen',opened)]:
    data=subprocess.check_output(["ffmpeg","-v","error","-f","f32le","-ar",str(R),"-ac","1","-i","pipe:0","-codec:a","libmp3lame","-b:a","80k","-f","mp3","pipe:1"],input=x.astype('<f4').tobytes())
    result[key]=base64.b64encode(data).decode()
    print(key,len(data),round(np.sqrt(np.mean(x*x)),3),round(np.max(abs(x)),3))
path=root/"lab/locker37.js"
path.write_text("/* CC0 physical locker actions; see LOCKER37-CREDITS.md */\nwindow.MD_LOCKER37="+json.dumps(result,separators=(",",":"))+";\n")
write(folder/"locker37-audition.wav",R,np.int16(np.concatenate([enter,np.zeros(R//2),exit_,np.zeros(R//2),opened])*32767))
