import bpy,numpy as np,sys; from PIL import Image
d,out=sys.argv[-2],sys.argv[-1]; im=bpy.data.images.load(d+'/'+(sys.argv[-3] if sys.argv[-3].endswith('.exr') else 'lm.exr')); W,H=im.size
a=np.array(im.pixels[:],dtype=np.float32).reshape(H,W,4)[...,:3]
s=float(np.percentile(a[a.sum(-1)>0],99.5)); print('SCALE',round(s,4))
img=(np.clip(a/s,0,1)**(1/2.2)*255+.5).astype('uint8')[::-1]
Image.fromarray(img).save(out,quality=88,method=6)
