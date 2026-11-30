import bpy,sys,time,math
args=sys.argv[sys.argv.index('--')+1:]; blend,out,RES,SAMP=args[0],args[1],int(args[2]),int(args[3])
bpy.ops.wm.open_mainfile(filepath=blend)
import os
if os.environ.get('RELIGHT'): exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'relight.py')).read())
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SAMP
for o in bpy.context.view_layer.objects: o.select_set(False)
ms=[o for o in bpy.context.view_layer.objects if o.type=='MESH']
for o in ms: o.hide_set(False); o.hide_render=False; o.select_set(True)
bpy.context.view_layer.objects.active=ms[0]
bpy.ops.object.make_single_user(object=True,obdata=True)
bpy.ops.object.convert(target='MESH')   # applies modifiers
bpy.ops.object.join()
ob=bpy.context.view_layer.objects.active; me=ob.data
print('joined faces',len(me.polygons),'mats',len(me.materials),flush=True)
while me.uv_layers: me.uv_layers.remove(me.uv_layers[0])
uv=me.uv_layers.new(name='LM'); me.uv_layers.active=uv
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
t=time.time(); bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=0.0006,area_weight=0.0,scale_to_bounds=False)
bpy.ops.uv.pack_islands(margin=0.0006,rotate=True,shape_method="CONCAVE") if hasattr(bpy.ops.uv,'pack_islands') else None
bpy.ops.object.mode_set(mode='OBJECT'); print('uv',round(time.time()-t,1),flush=True)
img=bpy.data.images.new('LM',RES,RES,float_buffer=True,alpha=False)
for m in me.materials:
    if not m: continue
    m.use_nodes=True; nt=m.node_tree
    for n in nt.nodes: n.select=False
    tn=nt.nodes.new('ShaderNodeTexImage'); tn.image=img; tn.select=True; nt.nodes.active=tn
sc.render.bake.margin=6; sc.render.bake.use_pass_direct=True; sc.render.bake.use_pass_indirect=True; sc.render.bake.use_pass_color=True
t=time.time(); bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT','COLOR'},margin=6,use_clear=True); print('bake',round(time.time()-t,1),flush=True)
img.filepath_raw=out+'/lm.exr'; img.file_format='OPEN_EXR'; img.save()
# remove bake nodes before export
for m in me.materials:
    if m:
        for n in [n for n in m.node_tree.nodes if n.type=='TEX_IMAGE']: m.node_tree.nodes.remove(n)
bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True)
bpy.ops.export_scene.gltf(filepath=out+'/pharmacy.glb',export_format='GLB',use_selection=True,export_texcoords=True,export_normals=True,export_materials='EXPORT',export_apply=True,export_yup=True)
print('DONE',flush=True)
