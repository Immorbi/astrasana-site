import bpy,sys
bpy.ops.wm.open_mainfile(filepath=sys.argv[-1])
for o in bpy.data.objects:
  if o.animation_data and o.animation_data.action:
    for fc in o.animation_data.action.fcurves: print(o.name,fc.data_path,fc.array_index,[(round(k.co[0]),round(k.co[1],3)) for k in fc.keyframe_points][:8],[m.type for m in fc.modifiers])
  if o.parent: print('parent',o.name,'->',o.parent.name)
  for m in getattr(o,'modifiers',[]): print('mod',o.name,m.type)
  if o.type=='MESH' and o.data.shape_keys: print('shapekeys',o.name,[k.name for k in o.data.shape_keys.key_blocks])
sc=bpy.context.scene;print('samples',sc.cycles.samples,'fps',sc.render.fps,'lens',bpy.data.objects['Camera'].data.lens)
