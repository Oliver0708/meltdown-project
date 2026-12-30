"""Chase-only revision: a non-metrical panic mass, not an action-game beat.
Use the same credited isolated CC0 instruments as build-threat33.py.
The approved presence stem is never regenerated or touched: only the two
chase stems are replaced in the existing exact-length compact asset.

Usage: python build-threat34.py <local source sample directory>
"""
from pathlib import Path
import runpy,json,hashlib
import numpy as np
lib=runpy.run_path(str(Path(__file__).with_name('build-threat33.py')),run_name='threat_instruments')
SR,N=lib['SR'],lib['N']
D,S=lib['D'],lib['S']
hit,note,room,master,pack,add,filt,normalize,pit=(
 lib[n] for n in ('hit','note','room','master','pack','add','filt','normalize','pit'))
root=lib['root'];rng=np.random.default_rng(130034)
path=root/'lab/threat33.js'
old=json.loads(path.read_text().split('window.MD_THREAT33=',1)[1].rsplit(';',1)[0])
presence_hash=hashlib.sha256(old['presence'].encode()).hexdigest()
assert presence_hash=='f673f1a6d751db6b61dab71391962e48de1fb388980b198cca9eab3de79c9faa','approved presence must remain byte-for-byte unchanged'

# Heavy strikes act as irregular shock waves rather than timekeeping.
# Event times have no shared metrical lattice. Groups of hard blows are
# followed by perceptually different gaps, with a longer drum decay.
drums=np.zeros(N)
blows=[
 (.035,1.00),(.67,.47),(1.46,.79),(1.61,.39),(1.89,.58),
 (3.05,.91),(3.27,.49),(3.43,.35),(4.56,.78),
 (5.82,.95),(6.03,.47),(6.17,.33),(6.48,.64),
 (7.62,.83),(8.93,1.0),(9.12,.43),(9.39,.61),
 (10.48,.75),(10.64,.38),(10.77,.31),(11.05,.87),
 (12.68,.95),(12.90,.57),(13.06,.35),(13.39,.72),
 (14.47,.88),(15.71,.77)]
for j,(at,v) in enumerate(blows):
 # Long, deep timpani is the punctuation. Use a low floor tom to reinforce
 # only some hits. There is deliberately no alternating high-tom groove.
 if v>.70:
  hit(drums,'timp',at,v*.83,.82+float(rng.uniform(-.052,.042)))
  if j%3!=1:hit(drums,'low',at+.018,v*.37,.77+float(rng.uniform(-.06,.05)))
 else:
  hit(drums,'floor' if j%4==1 else 'low',at,v*.58,.81+float(rng.uniform(-.055,.06)))
# Free-time, almost inaudible subsidiary strikes gather briefly and stop
# before the next major hit, without any snare-like repeated backbeat.
for at,v in [(2.90,.17),(4.43,.22),(5.70,.19),(7.34,.15),(8.80,.26),(10.96,.18),(12.52,.21),(14.35,.18)]:
 hit(drums,'mid',at,v,.86+float(rng.uniform(-.08,.05)))
drums=master(room(drums,.52),.87,.208)

# A continuously straining low mass; unlike the approved presence motif,
# the chase is immediate, contracted and unstable. No note-cell ostinato,
# pulse grid, melody, or borrowed composition.
strings=np.zeros(N)
# Contrabass low weight and closely spaced real bowed voices drift in and
# out of phase. All pitches and entry times are newly authored.
for t,n,l,v,det in [
 (-.22,31,4.92,.69,-16),(2.83,32,5.28,.61,7),(6.79,29,5.24,.73,-12),
 (10.63,33,5.63,.57,11),(13.95,31,3.06,.71,-8)]:
 note(strings,'bass',t,n,l,v,.27,.84,offset=.35,detune=det)
 note(strings,'cello',t+.12,n+12,l-.08,v*.47,.18,.67,offset=.54,detune=-det*.7)
# Long strained tremolo dyads overlap at asymmetrical moments; the natural
# bow speed is in the isolated recording, not a quantized 16th-note part.
for t,n,l,v,det in [
 (.025,37,3.82,.65,-10),(.11,38,3.15,.47,15),
 (2.66,41,3.97,.53,9),(3.09,40,3.24,.54,-14),
 (5.77,39,4.12,.59,6),(6.18,44,3.15,.39,-17),
 (8.72,38,3.57,.67,-9),(9.07,39,3.27,.44,15),
 (11.41,36,4.22,.61,-13),(12.27,37,3.54,.49,11),
 (14.58,40,1.66,.40,13)]:
 note(strings,'trem',t,n,l,v,.085,.39,offset=.06+float(rng.uniform(0,.22)),detune=det)
# A tortured middle-register cluster comes in isolated swells. This is
# the audible edge on a quiet speaker; it is not a playful high melody.
for t,n,l,v,att,det in [
 (.055,52,1.86,.55,.085,-10),(.12,53,1.44,.43,.12,14),
 (1.84,56,1.38,.48,.20,-13),(2.07,55,1.83,.43,.16,11),
 (3.48,50,2.27,.53,.13,-6),(4.06,51,1.84,.46,.21,14),
 (5.62,57,1.72,.55,.08,-12),(5.89,56,1.26,.52,.19,10),
 (7.08,53,2.15,.44,.28,-8),(7.43,54,1.37,.39,.16,13),
 (8.78,51,1.97,.57,.08,-11),(9.19,50,1.31,.48,.18,9),
 (10.40,56,1.83,.59,.065,-14),(10.72,55,1.43,.49,.12,12),
 (12.29,52,2.01,.57,.13,10),(12.55,53,1.60,.44,.14,-11),
 (14.22,58,1.54,.54,.11,12),(14.48,57,1.76,.52,.15,-9)]:
 note(strings,'cello_high',t,n,l,v,att,.36,offset=.11,detune=det)
# Rough bow hair texture is extracted from the real tremolo note, not a
# high electronic alert. Bursts follow the stress of the non-metric score.
raw=filt(S['trem'][0],510,2850)
for t,l,v,rate in [(.19,.82,.15,1.05),(2.78,.60,.14,.92),(4.23,.79,.16,1.15),(5.93,1.08,.21,.87),
                   (7.71,.56,.13,1.10),(9.03,.98,.20,1.01),(10.71,.66,.15,1.17),(12.85,.91,.19,.94),(15.10,.70,.14,1.13)]:
 x=pit(raw[int(.16*SR):int((.16+l*rate)*SR)],rate)
 e=np.minimum(1,np.arange(len(x))/max(1,.045*SR))*np.minimum(1,(len(x)-np.arange(len(x))/1)/max(1,.16*SR))
 add(strings,normalize(x,.85)*e,t,v)
strings=master(room(strings,.39),.86,.266)
old['drums']=pack(drums);old['strings']=pack(strings)
assert hashlib.sha256(old['presence'].encode()).hexdigest()==presence_hash
path.write_text('// MELTDOWN: approved presence preserved; original non-metric chase revision 34; see THREAT33-CREDITS.md.\nwindow.MD_THREAT33='+json.dumps(old,separators=(',',':'))+';\n')
print('approved presence unchanged',presence_hash,'; replaced only drums and strings')
