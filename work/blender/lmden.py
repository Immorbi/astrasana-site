import bpy,sys
d=sys.argv[-1]; sc=bpy.context.scene; sc.use_nodes=True; nt=sc.node_tree
for n in list(nt.nodes): nt.nodes.remove(n)
im=bpy.data.images.load(d+'/lm.exr'); W,H=im.size
sc.render.resolution_x=W; sc.render.resolution_y=H; sc.render.resolution_percentage=100
i=nt.nodes.new('CompositorNodeImage'); i.image=im
dn=nt.nodes.new('CompositorNodeDenoise'); dn.use_hdr=True; dn.prefilter='NONE'
c=nt.nodes.new('CompositorNodeComposite')
nt.links.new(i.outputs[0],dn.inputs[0]); nt.links.new(dn.outputs[0],c.inputs[0])
sc.render.image_settings.file_format='OPEN_EXR'; sc.render.filepath=d+'/lm_dn.exr'
sc.view_settings.view_transform='Standard'
# compositing only: no scene geometry needed
sc.render.use_compositing=True; sc.render.use_sequencer=False
bpy.ops.render.render(write_still=True); print('DN OK')
