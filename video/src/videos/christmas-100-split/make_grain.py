import numpy as np
from PIL import Image, ImageFilter
rng=np.random.default_rng(7); h,w=700,1000
n=rng.normal(0,1,(h,w)); f=np.asarray(Image.fromarray((rng.random((h,w))*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.6))).astype(float); f=(f-f.mean())/f.std()
v=.55*n+.75*f; a=np.clip(np.abs(v)*30,0,110).astype('uint8'); c=np.where(v>0,255,0).astype('uint8')
Image.fromarray(np.dstack([c,c,c,a]),'RGBA').save('public/motion/christmas-100-split/assets/paper-grain.png')
