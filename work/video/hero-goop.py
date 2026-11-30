# The goop (drops gather in a ring, merge, scatter): the dark ground is taken out to pure black, so the clip can be
# laid over the glow in "screen" mode; the drops are recoloured to the brand violets by brightness; the last second is
# blended into the first (the ring holds still there), so it loops.
import numpy as np,subprocess,sys
src,out=sys.argv[1],sys.argv[2]; W,H=1152,720; D=36
raw=subprocess.run(['ffmpeg','-v','error','-i',src,'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
F=np.frombuffer(raw,np.uint8).reshape(-1,H,W,3); N=len(F)
bg=np.array([15,19,31],np.float32)
stops=[(0,(0,0,0)),(.12,(30,8,70)),(.35,(90,43,176)),(.6,(150,110,224)),(.82,(214,198,244)),(1,(255,252,255))]
xs=np.array([s[0] for s in stops],np.float32); cs=np.array([s[1] for s in stops],np.float32)/255
lut=np.stack([np.interp(np.linspace(0,1,1024),xs,cs[:,i]) for i in range(3)],-1).astype(np.float32)
def grade(f):
  f=np.clip((f.astype(np.float32)-bg)/(255-bg),0,1)
  L=f.max(-1)                                   # the drops are saturated blue-violet: their brightness is the max channel
  L=np.clip((L-.03)/.97,0,1)
  return lut[(L*1023).astype(np.int32)]
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-c:v','libx264','-crf','8','-preset','veryfast','-pix_fmt','yuv444p',out],stdin=subprocess.PIPE)
for i in range(N-D):
  g=grade(F[i])
  if i<D: w=i/D; w=w*w*(3-2*w); g=g*w+grade(F[N-D+i])*(1-w)
  p.stdin.write((g*255+.5).astype(np.uint8).tobytes())
p.stdin.close(); p.wait(); print('frames',N-D)
