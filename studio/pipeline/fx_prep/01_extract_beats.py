"""Export per-frame band energy and detected kick/snare peaks from audio."""
import argparse
import json
from pathlib import Path
import subprocess

import numpy as np
from scipy.signal import butter, correlate, find_peaks, sosfilt

def energies(samples, window, lo, hi):
    filter_ = butter(4, (lo, hi), fs=48000, btype='bandpass', output='sos')
    band=sosfilt(filter_, samples)
    band=np.pad(band,(0,-len(band)%window))
    e=np.sqrt(np.mean(band.reshape(-1,window)**2,axis=1))
    return np.clip(e/max(np.percentile(e,96),1e-8),0,1)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('source')
    p.add_argument('output',type=Path)
    p.add_argument('--fps',type=int,default=30)
    p.add_argument('--drop',type=float,action='append',default=[],help='Author-confirmed drop in seconds')
    a=p.parse_args()
    if not 1<=a.fps<=120 or 48000%a.fps:p.error('--fps must divide 48000')
    if any(t<0 or not np.isfinite(t) for t in a.drop): p.error('drop must be a finite time in the file')
    b=subprocess.check_output(['ffmpeg','-v','error','-i',a.source,'-vn','-ac','1','-ar','48000','-f','f32le','-'])
    samples=np.frombuffer(b,np.float32)
    if not len(samples): p.error('source has no audio samples')
    lows, mids, highs=[energies(samples,48000//a.fps,*x) for x in [(20,100),(160,2400),(3000,10000)]]
    kicks=set(find_peaks(np.r_[0,lows,0],distance=max(1,round(.28*a.fps)),height=.37,prominence=.15)[0]-1)
    residual=np.maximum(highs-.55*lows,0)
    snares=set(find_peaks(np.r_[0,residual,0],distance=max(1,round(.09*a.fps)),height=.3,prominence=.18)[0]-1)
    drop={round(t*a.fps) for t in a.drop}
    if any(i>=len(lows) for i in drop):p.error('drop outside audio')
    bpm=None
    if len(lows)>=3*a.fps and np.std(lows)>.03:
        x=lows-lows.mean()
        c=correlate(x,x,method='fft')[len(x)-1:]
        low,high=round(.33*a.fps),round(.86*a.fps)
        i=low+int(np.argmax(c[low:high+1]))
        if c[i]>.19*c[0]:bpm=round(60*a.fps/i,2)
    frames=[dict(bass=round(float(l),4),mid=round(float(m),4),high=round(float(h),4),kick=i in kicks,snare=i in snares,drop=i in drop)
            for i,(l,m,h) in enumerate(zip(lows,mids,highs))]
    a.output.write_text(json.dumps(dict(fps=a.fps,bpm=bpm,frames=frames),separators=(',',':')))
if __name__=='__main__':main()
