"""Cut a foreground RGBA plate and alpha mask from a still using rembg."""
import argparse
from pathlib import Path
from PIL import Image, ImageOps

p=argparse.ArgumentParser(description=__doc__)
p.add_argument('source',type=Path)
p.add_argument('output',type=Path)
p.add_argument('--mask',type=Path)
p.add_argument('--model',default='u2netp')
a=p.parse_args()
from rembg import new_session, remove
photo=ImageOps.exif_transpose(Image.open(a.source)).convert('RGB')
session=new_session(a.model,providers=['CPUExecutionProvider'])
rgba=remove(photo,session=session).convert('RGBA')
rgba.save(a.output)
if a.mask:rgba.getchannel('A').save(a.mask)
