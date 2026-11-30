import bpy,sys,math,mathutils,time
a=sys.argv[sys.argv.index('--')+1:]
src,out,fr0,fr1,N=a[0],a[1],int(a[2]),int(a[3]),int(a[4]); W=int(a[5]) if len(a)>5 else 400; S=int(a[6]) if len(a)>6 else 64
bpy.ops.wm.open_mainfile(filepath=src)
sc=bpy.context.scene; ob=bpy.data.objects
mot=ob['Bottle • motion']; mot.animation_data_clear()
for o in ob:
  if o.type=='MESH' and o.data.shape_keys:
    for k in o.data.shape_keys.key_blocks[1:]: k.value=0
    if o.data.shape_keys.animation_data: o.data.shape_keys.animation_data_clear()
ob['Seamless pearl sweep'].hide_render=True
# bottle height span
zs=[ (o.matrix_world@mathutils.Vector(c)).z for o in ob if o.parent==mot and o.type=='MESH' for c in o.bound_box]
zc=(min(zs)+max(zs))/2; H=max(zs)-min(zs); print('height',H,zc)
piv=bpy.data.objects.new('piv',None); sc.collection.objects.link(piv); piv.location=(0,0,0)
mot.location=(0,0,-zc); mot.parent=piv
cam=ob['Camera']; cam.data.type='PERSP'; cam.data.lens=85
d=H*4.4; cam.location=(0,-d,0.0); cam.rotation_euler=(math.radians(90),0,0)
cam.data.sensor_fit='VERTICAL'
# lights move with the camera frame: shift whole rig so bottle centre (now at 0) is lit as before
for o in ob:
  if o.type=='LIGHT': o.location.z-=zc
r=sc.render; r.resolution_x=W; r.resolution_y=int(W*1.5); r.resolution_percentage=100; r.film_transparent=True
sc.cycles.film_transparent_glass=True; sc.cycles.samples=S; sc.cycles.use_denoising=True; sc.cycles.device='CPU'
try: sc.cycles.denoiser='OPENIMAGEDENOISE'
except: pass
r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'
sc.view_settings.view_transform='AgX'
tilt=math.radians(22)
for f in range(fr0,fr1,2):
  th=2*math.pi*f/N
  piv.rotation_euler=(0,tilt,th)
  r.filepath=out%f; t=time.time(); bpy.ops.render.render(write_still=True); print('frame',f,round(time.time()-t,1),flush=True)
