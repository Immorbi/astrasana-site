from PIL import Image
import glob
fs=sorted(glob.glob('vd/f*.png'));N=len(fs);C=9;FW,FH=280,420
S=Image.new('RGBA',(C*FW,((N+C-1)//C)*FH),(0,0,0,0))
for i,f in enumerate(fs):
  im=Image.open(f).convert('RGBA').resize((FW,FH),Image.LANCZOS); S.paste(im,((i%C)*FW,(i//C)*FH))
S.save('/home/user/astrasana-site/corporate/img/hero-vial-sprite.webp',quality=82,method=6)
print(N,S.size)
import numpy as np
a=np.asarray(Image.open('/home/user/astrasana-site/corporate/img/hero-vial-sprite.webp').convert('RGBA')).astype(np.float32)/255
rgb=a[...,:3]; mx=rgb.max(-1); mn=rgb.min(-1); sat=(mx-mn)/np.maximum(mx,1e-4)
t=np.clip(1-sat/.22,0,1)[...,None]
tint=np.array([.96,.78,1.0])
lum=rgb.mean(-1,keepdims=True)
col=np.clip(lum*tint*1.08+ (1-lum)*np.array([.10,.03,.18])*0, 0,1)
# greys become lilac glass: keep their lightness, push towards the conveyor's liquid hue
rgb2=rgb*(1-t*.85)+col*(t*.85)
out=np.concatenate([rgb2,a[...,3:]],-1)
Image.fromarray((out*255+.5).astype(np.uint8),'RGBA').save('/home/user/astrasana-site/corporate/img/hero-vial-sprite.webp',quality=82,method=6)
print('tinted')
