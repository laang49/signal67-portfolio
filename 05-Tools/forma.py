"""Build a standalone F01 in Blender background mode. Dimensions in millimetres."""
import bpy, math, os
from pathlib import Path
from math import sin,cos,pi,tau,sqrt
from mathutils import Vector
assert bpy.app.background, 'Use a separate background process'
root=Path(__file__).resolve().parents[1]/'06-Assets'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
sc.unit_settings.length_unit='MILLIMETERS'
sc.render.image_settings.file_format='PNG'
sc.render.resolution_x=sc.render.resolution_y=1100
sc.render.resolution_percentage=100
bpy.context.preferences.filepaths.save_version=0
def mat(name,h,metal=0,rough=.45):
    m=bpy.data.materials.new(name);m.use_nodes=True
    c=tuple(((v/255+.055)/1.055)**2.4 for v in bytes.fromhex(h))+(1,)
    m.diffuse_color=c
    bs=m.node_tree.nodes.get('Principled BSDF')
    for key,v in [('Base Color',c),('Metallic',metal),('Roughness',rough)]:bs.inputs[key].default_value=v
    return m
shell=mat('F01 enamel','d8d0bf',.12,.52)
rim=mat('Satin nickel','aaa69e',.86,.31)
ink=mat('Carbon','18191a',.26,.43)
dark=mat('Recess','090a0b',0,.85)
metal=mat('Gunmetal','444342',.65,.32)
rub=mat('Elastic surround','29282a',.03,.58)
cone=mat('Pressed fibre','414043',.04,.8)
silk=mat('Silk dome','222124',.12,.48)
gold=mat('Champagne brass','c7a781',.8,.29)
meshmat=mat('Woven steel','575554',.58,.44)
white=mat('Screen print','e4e1d9',0,.58)
def pos(x,z,d):return (x*.001,-d*.001,z*.001)
def obj(name,verts,faces,m,smooth=True):
    geo=bpy.data.meshes.new(name);geo.from_pydata(verts,[],faces);geo.update()
    o=bpy.data.objects.new('GEO-'+name,geo);sc.collection.objects.link(o);geo.materials.append(m)
    if smooth:geo.polygons.foreach_set('use_smooth',[True]*len(faces))
    return o
def board(name,w,h,r,front,back,b,m,x=0,z=0):
    v=[];f=[];profiles=[]
    for j in range(7):
        a=j*pi/12;profiles.append((back+b-b*cos(a),b-b*sin(a)))
    for j in range(7):
        a=j*pi/12;profiles.append((front-b+b*sin(a),b-b*cos(a)))
    n=68
    for k,(d,inset) in enumerate(profiles):
        for i,(cx,cz) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
            for j in range(17):
                a=(i+j/16)*pi/2
                v.append(pos(x+cx*(w/2-r)+(r-inset)*cos(a),z+cz*(h/2-r)+(r-inset)*sin(a),d))
        if k:
            for j in range(n):
                a=(k-1)*n+j;c=(k-1)*n+(j+1)%n;f.append((a,c,c+n,a+n))
    f.extend([tuple(reversed(range(n))),tuple(range(len(v)-n,len(v)))])
    o=obj(name,v,f,m);o.data.polygons[-1].use_smooth=False;o.data.polygons[-2].use_smooth=False
    return o
def lathe(name,x,z,profile,m,n=112,back=False):
    v=[];f=[]
    for i,(r,d) in enumerate(profile):
        for j in range(n):
            a=tau*j/n;v.append(pos(x+r*cos(a),z+r*sin(a),-d if back else d))
            if i:
                a=(i-1)*n+j;b=(i-1)*n+(j+1)%n
                face=(a,a+n,b+n,b);f.append(face[::-1] if back else face)
    return obj(name,v,f,m)
def disk(name,x,z,r,d,m,n=64,back=False):
    v=[pos(x+r*cos(tau*j/n),z+r*sin(tau*j/n),-d if back else d) for j in range(n)]
    return obj(name,v,[tuple(reversed(range(n))) if back else tuple(range(n))],m,False)
def ring(name,x,z,r,d,t,m,n=128,back=False):
    return lathe(name,x,z,[(r-t*cos(tau*i/12),d+t*sin(tau*i/12)) for i in range(13)],m,n,back)
def text(name,s,x,z,d,size,m,back=False):
    font=bpy.data.curves.new(name,'FONT');font.body=s;font.align_x='CENTER';font.align_y='CENTER';font.size=size*.001;font.extrude=.000038;font.bevel_depth=.000012
    o=bpy.data.objects.new('GEO-'+name,font);sc.collection.objects.link(o);o.location=pos(x,z,-d if back else d);o.rotation_euler=(pi/2,0,pi if back else 0);font.materials.append(m)
    bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o.select_set(False)
board('Cabinet',156,188,17,34,-52.5,5.6,shell)
board('Baffle gasket',154.5,186.5,16.3,35.2,33.7,.45,ink)
front=board('Front baffle',156,188,17,52.5,35,3.8,shell)
yc=-22
# Recess the cone behind a real opening in the front panel.
bpy.ops.mesh.primitive_cylinder_add(vertices=144,radius=.054,depth=.03,location=pos(0,yc,44),rotation=(pi/2,0,0))
cut=bpy.context.object
mod=front.modifiers.new('Driver cutout','BOOLEAN');mod.operation='DIFFERENCE';mod.object=cut
bpy.context.view_layer.objects.active=front;bpy.ops.object.modifier_apply(modifier=mod.name);bpy.data.objects.remove(cut,do_unlink=True)
board('Floating base',132,3,1.4,39,-39,.55,rub,0,-94.9)
lathe('Woofer bezel',0,yc,[(53,51),(53,53.8),(54,55),(55,55.55),(59,55.55),(60.5,55),(61.2,53.8),(61.2,52.3)],metal,160)
ring('Machined edge',0,yc,60.7,54.2,.46,rim,160)
ring('Cabinet seal',0,yc,61.15,52.75,.48,ink,160)
ring('Inner lip',0,yc,54.1,54.86,.58,ink,160)
lathe('Roll surround',0,yc,[(42,52),(43,53)]+[(48.2-5.3*cos(pi*i/24),53+5.25*sin(pi*i/24)) for i in range(25)]+[(54,52)],rub,144)
lathe('Paper diaphragm',0,yc,[(.001,37.5),(14,37.5),(19,38.2),(24,39.6),(30,42.1),(36,46.6),(42,52.4),(43.5,53.4)],cone,160)
for i in range(3):ring('Cone edge',0,yc,40.5+i*.86,51.03+i*.82,.19,rub,128)
lathe('Dust cap',0,yc,[(max(.001,19.5*sin(i*pi/48)),38.2+10.2*cos(i*pi/48)) for i in range(25)],silk)
ring('Dome bond',0,yc,19.45,38.64,.52,ink)
for i in range(6):
    a=tau*(i+.5)/6;x=57.35*cos(a);z=yc+57.35*sin(a)
    disk('Flush screw',x,z,1.84,55.61,ink,24);ring('Screw collar',x,z,1.68,55.62,.13,metal,24);disk('Hex socket',x,z,.84,55.68,dark,6)
x,z=-39,55
disk('Tweeter backing',x,z,22.4,53.1,dark)
lathe('Waveguide',x,z,[(18,53.4),(20.5,54.9),(21.2,55.3),(22.5,55.1),(23.1,54.4),(23.4,52.3)],metal)
ring('Tweeter trim',x,z,22.8,54.95,.36,rim)
lathe('Tweeter dome',x,z,[(max(.001,20.7*sin(i*pi/40)),53.45+3.75*cos(i*pi/40)) for i in range(21)],meshmat)
v=[];f=[]
for j in range(-19,20):
    for i in range(-17,18):
        u=(i+.5*(j%2))*1.17;t=j*1.013
        if u*u+t*t>19.65**2:continue
        start=len(v)
        for k in range(8):
            a=tau*k/8;p=u+.48*cos(a);q=t+.48*sin(a)
            v.append(pos(x+p,z+q,53.52+3.75*sqrt(1-(p*p+q*q)/20.7**2)))
        f.append(tuple(range(start,start+8)))
obj('Micro perforations',v,f,dark,False)
x,z=48,55
disk('Control shadow',x,z,13.7,52.85,ink)
ring('Dial seat',x,z,13,53,.54,rim)
lathe('Dial',x,z,[(.001,62),(10.75,62),(11.3,61.9),(11.8,61.35),(11.8,53.5),(11.35,53)],gold,128)
ring('Dial highlight',x,z,11.38,61.71,.14,rim)
v=[];f=[]
for i in range(88):
    a=tau*i/88;k=len(v)
    for d in (54,61.17):
        for offset,r in [(-.024,11.78),(0,12.05),(.024,11.78)]:v.append(pos(x+r*cos(a+offset),z+r*sin(a+offset),d))
    for j in range(2):f.append((k+j,k+j+1,k+j+4,k+j+3))
obj('Knurled grip',v,f,gold,False)
board('Indicator',.83,6,.4,62.15,61.9,.09,ink,x,z+7)
for i in range(15):
    a=(i-7)*.318;disk('Tick',x+16*sin(a),z+16*cos(a),.62 if i%7==0 else .36,52.58,ink,12)
text('Brand','forma',7,55,52.65,10,ink)
# Rear port, recessed connector panel and silk-screened legend.
text('Rear mark','forma    /    F01',0,73,52.62,6,ink,True)
disk('Bass port',0,31,24,52.64,dark,96,True)
lathe('Port flare',0,31,[(15,52.8),(17,53.1),(19,54.4),(21,55.2),(23,55),(24,54),(24.5,52.3)],rub,112,True)
board('Patch bay',113,43,6,-52,-54.4,.85,ink,0,-48)
for i,(px,caption) in enumerate([(32,'AUX IN'),(0,'LINE OUT'),(-32,'DC  12 V')]):
    disk('Connector',px,-45,6.6,54.5,dark,48,True)
    ring('Socket',px,-45,5.2,55.25,1.18,gold if i<2 else metal,56,True)
    ring('Contact',px,-45,3.32,54.98,.3,rim,48,True)
    text('Label',caption,px,-58,54.55,3.35,white,True)
for px in (-50,50):
    for pz in (-64,-32):disk('Fastener',px,pz,1.2,54.65,metal,12,True)
bpy.ops.object.select_all(action='DESELECT')
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        region=area.spaces.active.region_3d;region.view_distance=.385;region.view_location=(0,0,0)
        region.view_rotation=Vector((-.38,1,-.28)).to_track_quat('-Z','Y')
        area.spaces.active.overlay.show_overlays=False;area.spaces.active.shading.color_type='MATERIAL'
bpy.ops.wm.save_as_mainfile(filepath=str(root/'FORMA-F01.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(root/'FORMA-F01.glb'),export_format='GLB',export_yup=True,export_texcoords=False,export_cameras=False,export_lights=False,export_extras=False)
print('F01 objects:',len(sc.objects))
