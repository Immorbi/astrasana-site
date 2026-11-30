import sys,subprocess,numpy as np
from PIL import Image,ImageFilter
src,out=sys.argv[1],sys.argv[2]; W,H=1280,720
dec=subprocess.Popen(['ffmpeg','-v','error','-i',src,'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','24','-i','-','-an','-c:v','libx264','-crf','20','-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart',out],stdin=subprocess.PIPE)
Y0,YB=508,549   # top edge of the belt, the bottles' base line
rows=np.arange(H)[:,None]; n=0
while True:
    b=dec.stdout.read(W*H*3)
    if len(b)<W*H*3: break
    f=np.frombuffer(b,np.uint8).reshape(H,W,3).astype(np.float32)/255
    mx=f.max(-1); mn=f.min(-1); sat=(mx-mn)/np.maximum(mx,1e-3)
    keep=np.clip((sat-.1)/.14,0,1)
    keep=np.where(rows<Y0,1.0,keep); keep=np.where(rows>=YB,0.0,keep)
    # soften the cut along the base line
    keep[YB-4:YB]*=np.linspace(1,0,4)[:,None]
    k=np.asarray(Image.fromarray((keep*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8))).astype(np.float32)/255
    k=np.where(rows<Y0-2,1.0,k)
    # a soft contact shadow under each bottle: where the bottle stands (saturated just above the base line)
    foot=(sat[YB-10:YB-2].mean(0)>.25).astype(np.float32)
    sh=np.zeros((H,W),np.float32); sh[YB-2:YB+6]=foot[None,:]
    sh=np.asarray(Image.fromarray((sh*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(9))).astype(np.float32)/255
    sh=np.clip(sh*1.6,0,1)*.32; sh=np.where(rows<YB-3,0,sh)
    white=np.ones_like(f)*(1-sh[...,None]*np.array([.55,.6,.5]))
    o=f*k[...,None]+white*(1-k[...,None])
    enc.stdin.write((np.clip(o,0,1)*255+.5).astype(np.uint8).tobytes()); n+=1
enc.stdin.close(); enc.wait(); print('frames',n)
