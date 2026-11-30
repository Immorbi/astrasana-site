import numpy as np,subprocess,sys
src,out=sys.argv[1],sys.argv[2]; W,H=1600,900
raw=subprocess.run(['ffmpeg','-v','error','-i',src,'-vf',f'scale={W}:{H}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
F=np.frombuffer(raw,np.uint8).reshape(-1,H,W,3).astype(np.float32)/255; N=len(F); D=30
# corporate gradient map by luminance, a little of the original warm/cool kept as a pink / blue shift of the violet
stops=np.array([[0,(10,2,24)],[.16,(26,7,58)],[.36,(67,18,145)],[.58,(126,82,204)],[.8,(203,185,238)],[1,(250,247,255)]],dtype=object)
xs=np.array([s[0] for s in stops],np.float32); cs=np.array([s[1] for s in stops],np.float32)/255
lut=np.stack([np.interp(np.linspace(0,1,1024),xs,cs[:,i]) for i in range(3)],-1)
def grade(f):
  L=(f*[.2126,.7152,.0722]).sum(-1); L=np.clip((L-.04)/.9,0,1)**.9
  g=lut[(L*1023).astype(np.int32)]
  warm=np.clip(f[...,0]-f[...,2],-1,1)[...,None]   # >0 orange/pink, <0 blue/green
  g=g+warm*np.array([.10,-.02,-.04])*L[...,None]+np.clip(-warm,0,1)*np.array([-.06,0,.08])*L[...,None]
  return np.clip(g,0,1)
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','24','-i','-','-c:v','libx264','-crf','14','-pix_fmt','yuv444p',out],stdin=subprocess.PIPE)
G=[grade(f) for f in F[:N-1]]; M=len(G)
# forward and back on an eased clock: the motion slows to rest at both turns and picks up again, so the loop has no
# visible turn and no seam (in-between positions are blended from the two nearest frames: the glow is soft enough)
T=360
for k in range(T):
  pos=(M-1)*(1-np.cos(2*np.pi*k/T))/2; a=int(pos); b=min(M-1,a+1); w=pos-a
  g=G[a]*(1-w)+G[b]*w
  p.stdin.write((g*255+.5).astype(np.uint8).tobytes())
p.stdin.close(); p.wait(); print('frames',T)
