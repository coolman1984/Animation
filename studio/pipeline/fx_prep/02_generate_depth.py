"""Create 16-bit depth PNG using local Depth Anything V2 Small model files."""
import argparse
from pathlib import Path
import numpy as np
from PIL import Image

p=argparse.ArgumentParser(description=__doc__)
p.add_argument('source',type=Path)
p.add_argument('output',type=Path)
p.add_argument('--model',required=True,help='Local Transformers model directory')
a=p.parse_args()
if not Path(a.model).is_dir():p.error('Expected a local model directory')
import torch
from transformers import AutoImageProcessor, AutoModelForDepthEstimation
photo=Image.open(a.source).convert('RGB')
processor=AutoImageProcessor.from_pretrained(a.model,local_files_only=True)
model=AutoModelForDepthEstimation.from_pretrained(a.model,local_files_only=True).eval()
with torch.inference_mode():
    output=model(**processor(images=photo,return_tensors='pt'))
z=processor.post_process_depth_estimation(output,target_sizes=[(photo.height,photo.width)])[0]['predicted_depth'].cpu().numpy()
lo,hi=np.quantile(z,[.01,.99])
Image.fromarray(np.uint16(65535*np.clip((z-lo)/max(hi-lo,1e-8),0,1))).save(a.output)
