# a more lifelike light for the pharmacy: daylight and sun through the shop window, warm downlights in the ceiling spots,
# and no studio fills, so corners, the space under the counter and the floor by the shelves fall into real shade
import bpy, mathutils, math
sc=bpy.context.scene
for n in ('Fill','Front bounce','Rim','Key'):
    o=bpy.data.objects.get(n)
    if o: bpy.data.objects.remove(o,do_unlink=True)
w=bpy.data.objects.get('Window light')
if w: w.data.energy=260; w.data.color=(0.86,0.92,1.0)
# the sun, low through the glazing on the left, slightly from the front
sd=bpy.data.lights.new('Sun','SUN'); sd.energy=7.5; sd.color=(1.0,0.92,0.8); sd.angle=math.radians(0.8)
so=bpy.data.objects.new('Sun',sd); sc.collection.objects.link(so)
d=mathutils.Vector((0.86,0.38,-0.34)).normalized(); so.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
# warm downlights at each recessed spot
for o in [o for o in bpy.data.objects if o.name.startswith('Recessed ceiling spot')]:
    ld=bpy.data.lights.new('Down '+o.name,'SPOT'); ld.energy=160; ld.color=(1.0,0.84,0.66); ld.spot_size=math.radians(62); ld.spot_blend=.4; ld.shadow_soft_size=.04
    lo=bpy.data.objects.new(ld.name,ld); lo.location=o.matrix_world.translation-mathutils.Vector((0,0,.06)); lo.rotation_euler=(0,0,0); sc.collection.objects.link(lo)
# daylight sky around the shop, a little brighter and bluer
wn=sc.world.node_tree.nodes.get('Background')
if wn: wn.inputs['Strength'].default_value=0.32
sc.view_settings.look='AgX - Medium High Contrast'
# colour in the light: a warmer sun, cooler daylight at the window, and a violet wash over the dispensary wall from a hidden strip
# along its top, so the bounced light carries warm and violet tints onto the floor, the counter and the walls
sd.color=(1.0,0.84,0.64)
if w: w.data.color=(0.78,0.86,1.0)
vd=bpy.data.lights.new('Violet wash','AREA'); vd.shape='RECTANGLE'; vd.size=7.6; vd.size_y=.12; vd.energy=320; vd.color=(0.62,0.36,1.0)
vo=bpy.data.objects.new('Violet wash',vd); vo.location=(-0.9,3.0,3.05); vo.rotation_euler=(math.radians(-35),0,0); sc.collection.objects.link(vo)
cd=bpy.data.lights.new('Consultation glow','AREA'); cd.shape='RECTANGLE'; cd.size=2.0; cd.size_y=.1; cd.energy=90; cd.color=(0.7,0.45,1.0)
co=bpy.data.objects.new('Consultation glow',cd); co.location=(3.1,2.6,2.6); co.rotation_euler=(math.radians(-40),0,0); sc.collection.objects.link(co)
led=bpy.data.materials.get('Diffused LED')
if led:
    for n in led.node_tree.nodes:
        if n.type=='EMISSION': n.inputs['Strength'].default_value*=1.6
        if n.type=='BSDF_PRINCIPLED': n.inputs['Emission Strength'].default_value*=1.6
