import bpy,sys,time,os
args=sys.argv[sys.argv.index('--')+1:]; blend,outdir,W,H,S=args[0],args[1],int(args[2]),int(args[3]),int(args[4]); frames=[int(x) for x in args[5].split(',')] if len(args)>5 and args[5] else None
bpy.ops.wm.open_mainfile(filepath=blend)
if os.environ.get('RELIGHT'): exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'relight.py')).read())
sc=bpy.context.scene; cam=sc.camera
sc.render.resolution_x=W; sc.render.resolution_y=H; sc.render.resolution_percentage=100
sc.cycles.device='CPU'; sc.cycles.samples=S; sc.cycles.use_denoising=True; sc.cycles.denoiser='OPENIMAGEDENOISE'; sc.render.use_persistent_data=True
sc.render.image_settings.file_format='JPEG'; sc.render.image_settings.quality=92
tg=bpy.data.objects.new('CamTarget',None); sc.collection.objects.link(tg)
for c in list(cam.constraints): cam.constraints.remove(c)
cam.animation_data_clear(); cam.data.animation_data_clear()
k=cam.constraints.new('TRACK_TO'); k.target=tg; k.track_axis='TRACK_NEGATIVE_Z'; k.up_axis='UP_Y'
KEYS=[(1,(0,-11.5,3.3),(0,0.6,1.2),40),(34,(0.34,-3.7,1.62),(0.25,3,1.42),22),(72,(0.15,-1.1,1.6),(-0.7,3.3,1.5),22),(120,(0.7,-0.5,1.6),(3.5,1.7,1.05),22)]
for f,p,t,l in KEYS:
    cam.location=p; cam.keyframe_insert('location',frame=f); tg.location=t; tg.keyframe_insert('location',frame=f); cam.data.lens=l; cam.data.keyframe_insert('lens',frame=f)
sc.frame_start=1; sc.frame_end=120
os.makedirs(outdir,exist_ok=True)
for f in (frames or range(1,121)):
    p=os.path.join(outdir,'f%03d.jpg'%f)
    if os.path.exists(p): continue
    sc.frame_set(f); sc.render.filepath=p; t=time.time(); bpy.ops.render.render(write_still=True); print('FRAME',f,round(time.time()-t,1),flush=True)
