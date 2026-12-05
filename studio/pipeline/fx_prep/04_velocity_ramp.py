"""Apply an elapsed-time speed ramp using motion-interpolated source frames."""
import argparse
from pathlib import Path
import subprocess
import tempfile
import numpy as np
from optics import speed_curve

p=argparse.ArgumentParser(description=__doc__)
p.add_argument('source',type=Path)
p.add_argument('output',type=Path)
p.add_argument('--start',type=float,default=0)
p.add_argument('--duration',type=float,required=True)
p.add_argument('--fps',type=int,default=30,choices=[24,25,30])
a=p.parse_args()
frames=round(a.duration*a.fps)
if frames<2 or a.start<0:p.error('need positive duration of at least two frames')
factor=4
rate=speed_curve(np.linspace(0,1,frames))
samples=np.rint(factor*np.r_[0,np.cumsum(rate[:-1])]).astype(int)
with tempfile.TemporaryDirectory() as tmp:
    d=Path(tmp)
    sp=['ffmpeg','-v','error','-y']
    subprocess.run([*sp,'-ss',str(a.start),'-i',str(a.source),'-an','-vf',f'minterpolate=fps={a.fps*factor}:mi_mode=mci',
                    '-frames:v',str(samples[-1]+1),'-q:v','2',str(d/'src-%06d.jpg')],check=True)
    for i,index in enumerate(samples,1):
        src=d/f'src-{index+1:06d}.jpg'
        if not src.is_file():p.error('source too short for requested ramp')
        (d/f'out-{i:06d}.jpg').hardlink_to(src)
    subprocess.run([*sp,'-framerate',str(a.fps),'-i',str(d/'out-%06d.jpg'),'-an','-vf','scale=trunc(iw/2)*2:trunc(ih/2)*2','-c:v','libx264','-pix_fmt','yuv420p',
                    '-movflags','+faststart',str(a.output)],check=True)
