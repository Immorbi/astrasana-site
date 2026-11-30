# First-screen glow, v2: from the client's clip, motion-interpolated to 120 fps first (ffmpeg minterpolate, mci), then
# played forward and back on an eased clock at 30 fps (15 s), so the motion is smooth and the loop never visibly turns;
# recoloured by brightness to the corporate violets. Neighbouring interpolated frames are nearly the same, so the small
# blend between them leaves no ghosting.
import numpy as np,subprocess,sys
src,out=sys.argv[1],sys.argv[2]; W,H=1920,1080; FPS=30; T=450
raw=subprocess.run(['ffmpeg','-v','error','-i',src,'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
F=np.frombuffer(raw,np.uint8).reshape(-1,H,W,3); M=len(F)-1; print('src frames',M+1,flush=True)
stops=[(0,(10,2,24)),(.16,(26,7,58)),(.36,(67,18,145)),(.58,(126,82,204)),(.8,(203,185,238)),(1,(250,247,255))]
xs=np.array([s[0] for s in stops],np.float32); cs=np.array([s[1] for s in stops],np.float32)/255
lut=np.stack([np.interp(np.linspace(0,1,1024),xs,cs[:,i]) for i in range(3)],-1).astype(np.float32)
def grade(f):
  L=f[...,0]*.2126+f[...,1]*.7152+f[...,2]*.0722; L=np.clip((L-.04)/.9,0,1)**.9
  g=lut[(L*1023).astype(np.int32)]
  warm=np.clip(f[...,0]-f[...,2],-1,1)[...,None]
  g=g+warm*np.array([.10,-.02,-.04],np.float32)*L[...,None]+np.clip(-warm,0,1)*np.array([-.06,0,.08],np.float32)*L[...,None]
  return np.clip(g,0,1)
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-crf','8','-preset','veryfast','-pix_fmt','yuv444p',out],stdin=subprocess.PIPE)
for k in range(T):
  pos=M*(1-np.cos(2*np.pi*k/T))/2; a=int(pos); b=min(M,a+1); w=np.float32(pos-a)
  f=(F[a].astype(np.float32)*(1-w)+F[b].astype(np.float32)*w)/255
  p.stdin.write((grade(f)*255+.5).astype(np.uint8).tobytes())
  if k%50==0: print(k,flush=True)
p.stdin.close(); p.wait(); print('frames',T)
