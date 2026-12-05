"""Deterministic picture effects for offline plates used by the studio."""
import math
from functools import lru_cache
import numpy as np
from PIL import Image, ImageChops, ImageFilter

def unit(x):
    return np.clip(x, 0, 1)

@lru_cache(maxsize=8)
def grid(size=(216,384)):
    w,h=size
    return np.meshgrid(np.linspace(0,1,w,dtype=np.float32), np.linspace(0,1,h,dtype=np.float32))

def screen(im, intensity, color):
    rgb=np.asarray(color,dtype=np.float32)
    plate=Image.fromarray((unit(intensity)[...,None]*rgb).astype(np.uint8))
    return ImageChops.screen(im,plate.resize(im.size,Image.Resampling.BILINEAR))

def beam(x,y,start,end,width=.035):
    dx,dy=end[0]-start[0],end[1]-start[1]
    px,py=x-start[0],y-start[1]
    progress=(px*dx+py*dy)/(dx*dx+dy*dy)
    distance=(px*dy-py*dx)/math.hypot(dx,dy)
    edge=unit(progress*12)*unit((1.10-progress)*4)
    return np.exp(-.5*(distance/(width*(.65+.8*unit(progress))))**2)*edge

def haze(x,y,t,y0=.72):
    # Two different spatial scales keep the horizontal layer from looking like a stripe.
    drift=np.sin(13*x+11*y+t*.81)+.45*np.sin(43*x-22*y+t*.89)
    fog=np.exp(-((y-y0-.083*np.sin(5*x-t*.6))/ .18)**2)
    strands=.60+.21*np.sin(12*x+27*y-t*1.85+drift)+.15*np.sin(25*x-33*y+t*.71+drift)
    return unit(fog*strands)

def flare(x,y,at,width=.34):
    xx,yy=x-at[0],y-at[1]
    streak=np.exp(-.5*(yy/.007)**2-.5*(xx/width)**2)
    core=np.exp(-.5*(yy/.035)**2-.5*(xx/.072)**2)
    return .59*streak+.41*core

def shake(frame,amplitude):
    return amplitude*math.sin(frame*.57+math.sin(frame*.083)),amplitude*.72*math.sin(frame*.83)

def transform(im,scale=1,dx=0,dy=0):
    w,h=im.size
    sw,sh=w/scale,h/scale
    return im.transform(im.size,Image.Transform.EXTENT,((w-sw)/2+dx,(h-sh)/2+dy,(w+sw)/2+dx,(h+sh)/2+dy),Image.Resampling.BICUBIC)

def chroma(im,pixels):
    if not pixels:return im
    r,g,b=im.split()
    return Image.merge('RGB',(ImageChops.offset(r,pixels,0),g,ImageChops.offset(b,-pixels,0)))

def whip(im,force,direction='in'):
    force=float(unit(force))
    if force<=0:return im
    zoom=1+force*(.19 if direction=='in' else .075)
    pan=force*(-32 if direction=='left' else 0)
    center=transform(im,zoom,pan)
    spread=transform(im,zoom+force*.085,pan+11*force)
    streak=Image.blend(center,spread,.30*force)
    return Image.blend(streak,center.filter(ImageFilter.GaussianBlur(4*force)),.20*force)

def leak(im,t,opacity,color=(150,200,255)):
    x,y=grid()
    w=np.exp(-((x-(-.24+1.48*t)-.27*(y-.5))/.175)**2)
    return screen(im,w*(.5+.5*np.sin(np.pi*y))*opacity,color)

def speed_curve(u):
    return np.interp(u,[0,.25,.54,.76,1],[1.1,2.5,.40,.4,1.2])

def screen_overlay_video(im,frame,tint=(255,255,255),opacity=.25,matte=None):
    """Composite a real, decoded black-backed RGB overlay frame with an optional L matte."""
    photo=frame.convert('RGB').resize(im.size,Image.Resampling.BILINEAR)
    amount=[float(unit(opacity))*c/255 for c in tint]
    plate=photo.point([round(i*a) for a in amount for i in range(256)])
    if matte is not None:
        plate=Image.composite(plate,Image.new('RGB',im.size),matte.convert('L').resize(im.size))
    return ImageChops.screen(im,plate)

def slam_scale(frame,landing=7):
    if frame<0:return 2.2
    return 1+1.2*(1-float(unit(frame/landing)))**3

def flicker(frame,seed=0):
    rng=np.random.default_rng(np.random.SeedSequence([int(seed), int(frame)]))
    return float(rng.uniform(.75, 1.0))
