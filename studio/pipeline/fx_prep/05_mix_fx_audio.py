"""Mix cue stems over a score, with an exact silence window before the drop."""
import argparse
import json
import subprocess
from pathlib import Path
from scipy.io import wavfile
import numpy as np

RATE=48000
def decode(path, pitch=1.0):
    filters=['-af',f'asetrate={round(RATE*pitch)},aresample={RATE}'] if pitch!=1 else []
    b=subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-vn','-ar',str(RATE),'-ac','2',*filters,'-f','f32le','-'])
    return np.frombuffer(b,np.float32).reshape(-1,2).copy()

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('music',type=Path)
    p.add_argument('cue_json',type=Path)
    p.add_argument('output',type=Path)
    a=p.parse_args()
    plan=json.loads(a.cue_json.read_text())
    out=decode(a.music)
    for e in plan.get('cues',[]):
        pitch=float(e.get('pitch',1))
        if not .94<=pitch<=1.06:p.error('pitch multiplier must be within 0.94–1.06')
        sound=decode(a.cue_json.parent/e['src'],pitch)
        start=round(e['at']*RATE)
        cursor=max(0,-start);start=max(0,start)
        n=min(len(sound)-cursor,len(out)-start)
        if n>0:out[start:start+n]+=sound[cursor:cursor+n]*10**(e.get('gainDb',-20)/20)
    for start,end in plan.get('silence',[]):
        if not 0<=start<end<=len(out)/RATE:p.error('invalid silence window')
        left,right=round(start*RATE),round(end*RATE)
        fade=min(left,round(.006*RATE))
        if fade:out[left-fade:left]*=np.linspace(1,0,fade)[:,None]
        out[left:right]=0
    peak=np.max(np.abs(out))
    out*=min(1.,.87/max(peak,1e-8))
    wavfile.write(a.output,RATE,np.round(out*32767).astype(np.int16))
if __name__=='__main__':main()
