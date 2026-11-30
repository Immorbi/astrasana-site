import bpy,sys
bpy.ops.wm.open_mainfile(filepath=sys.argv[-1])
sc=bpy.context.scene
print('scene',sc.name,sc.render.engine,sc.frame_start,sc.frame_end,sc.render.resolution_x,sc.render.resolution_y,'cam',sc.camera and sc.camera.name)
for o in bpy.data.objects:
  print(o.type,o.name,tuple(round(v,3) for v in o.location),tuple(round(v,3) for v in o.dimensions),[m.name for m in o.material_slots] if hasattr(o,'material_slots') else '', 'anim' if o.animation_data and o.animation_data.action else '')
for m in bpy.data.materials:
  if m.use_nodes: print('MAT',m.name,[n.type for n in m.node_tree.nodes])
print('world',sc.world and sc.world.name, [n.type for n in sc.world.node_tree.nodes] if sc.world and sc.world.use_nodes else '')
print('images',[ (i.name,i.size[:]) for i in bpy.data.images])
