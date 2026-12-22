# Helpers for the still lifes on the platform page. Needs Python 3.13 with the bpy package (Blender as a module); never shipped to a browser.
#   python scenes.py <scene> <output folder> <threads>     Q=0.4 before it makes a quick draft.
import bpy, math, random
from mathutils import Vector
def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name,color='#888888',rough=.5,metal=0,trans=0,ior=1.45,bump=None,coat=0,sheen=0,sss=0,var=0,emit=0,spec=.5):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree; b=n.nodes['Principled BSDF']; I=b.inputs
    I['Base Color'].default_value=lin(color); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal; I['IOR'].default_value=ior
    I['Transmission Weight'].default_value=trans; I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.08; I['Sheen Weight'].default_value=sheen
    I['Subsurface Weight'].default_value=sss; I['Specular IOR Level'].default_value=spec
    if emit: I['Emission Color'].default_value=lin(color); I['Emission Strength'].default_value=emit
    tc=n.nodes.new('ShaderNodeTexCoord')
    if bump:
        kind,scale,strength=bump
        if kind=='leather': t=n.nodes.new('ShaderNodeTexVoronoi'); out=t.outputs['Distance']
        elif kind=='wood': 
            mp=n.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,1,.08); n.links.new(tc.outputs['Object'],mp.inputs['Vector'])
            t=n.nodes.new('ShaderNodeTexNoise'); t.inputs['Detail'].default_value=8; n.links.new(mp.outputs['Vector'],t.inputs['Vector']); out=t.outputs['Fac']
        else: t=n.nodes.new('ShaderNodeTexNoise'); t.inputs['Detail'].default_value=8; out=t.outputs['Fac']
        t.inputs['Scale'].default_value=scale
        if kind!='wood': n.links.new(tc.outputs['Object'],t.inputs['Vector'])
        bp=n.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=strength; bp.inputs['Distance'].default_value=.02
        n.links.new(out,bp.inputs['Height']); n.links.new(bp.outputs['Normal'],I['Normal'])
        if var:
            r=n.nodes.new('ShaderNodeValToRGB'); c=lin(color); r.color_ramp.elements[0].color=tuple(x*(1-var) for x in c[:3])+(1,); r.color_ramp.elements[1].color=tuple(min(1,x*(1+var)) for x in c[:3])+(1,)
            r.color_ramp.elements[0].position=.35; r.color_ramp.elements[1].position=.68; n.links.new(out,r.inputs['Fac']); n.links.new(r.outputs['Color'],I['Base Color'])
    return m
def put(o,m=None,smooth=True,name=None):
    if m: o.data.materials.clear(); o.data.materials.append(m)
    if smooth:
        for p in o.data.polygons: p.use_smooth=True
    return o
def bevel(o,w,seg=5):
    b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=.6; o.modifiers.new('w','WEIGHTED_NORMAL'); return o
def box(size,loc,m,bv=.01,rot=(0,0,0),seg=5):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.scale=size; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); put(o,m); return bevel(o,bv,seg)
def lathe(profile,loc,m,seg=128,sub=2,crease=None,rot=(0,0,0),scale=1):
    P=[Vector((r,z,0)) for r,z in profile]; out=[]
    for i in range(len(P)-1):
        p0=P[max(0,i-1)];p1=P[i];p2=P[i+1];p3=P[min(len(P)-1,i+2)]
        sharp=(p2-p1).length<.035 or (p1-p0).length<.035 or (p3-p2).length<.035
        for k in range(8):
            t=k/8
            q=p1.lerp(p2,t) if sharp else .5*((2*p1)+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3)
            out.append((max(0,q.x),q.y))
    out.append(profile[-1]); profile=out
    vs=[];fs=[];n=len(profile)
    for i in range(seg):
        a=2*math.pi*i/seg
        for r,z in profile: vs.append((r*math.cos(a)*scale,r*math.sin(a)*scale,z*scale))
    for i in range(seg):
        j=(i+1)%seg
        for k in range(n-1): fs.append((i*n+k,j*n+k,j*n+k+1,i*n+k+1))
    me=bpy.data.meshes.new('l'); me.from_pydata(vs,[],fs); me.update(); o=bpy.data.objects.new('l',me); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=rot
    bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=1e-5); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    put(o,m); e=o.modifiers.new('es','EDGE_SPLIT'); e.split_angle=.6; o.select_set(False); return o
def cyl(r,h,loc,m,bv=.004,seg=96,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=loc,vertices=seg,rotation=rot); return bevel(put(bpy.context.object,m),bv,4)
def tube(pts,r,m,cyclic=False,res=12):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=res; c.resolution_u=24; c.use_fill_caps=True
    s=c.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_cyclic_u=cyclic; s.use_endpoint_u=not cyclic; s.order_u=min(4,len(pts))
    for p,q in zip(s.points,pts): p.co=(*q,1)
    o=bpy.data.objects.new('t',c); bpy.context.collection.objects.link(o); o.data.materials.append(m); return o
def torus(R,r,loc,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,location=loc,rotation=rot,major_segments=128,minor_segments=32); return put(bpy.context.object,m)
def sphere(r,loc,m,sc=(1,1,1),rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=loc,segments=96,ring_count=48,rotation=rot); o=bpy.context.object; o.scale=sc; return put(o,m)
def rock(r,loc,m,seed=1,sc=(1,1,1),st=.25,rot=(0,0,0)):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6,radius=r,location=loc,rotation=rot); o=bpy.context.object; o.scale=sc
    t=bpy.data.textures.new('r','VORONOI'); t.noise_scale=r*1.1; d=o.modifiers.new('d','DISPLACE'); d.texture=t; d.strength=r*st; d.texture_coords='GLOBAL'
    t2=bpy.data.textures.new('r2','CLOUDS'); t2.noise_scale=r*.25; d2=o.modifiers.new('d2','DISPLACE'); d2.texture=t2; d2.strength=r*.08; return put(o,m)
def cyc(color,rough=.85,depth=3.2):
    prof=[(-6,0),(depth-.0,0)]; vs=[];fs=[]; pts=[(-8,0),(depth,0)]+[(depth+1.2*math.sin(a),1.2-1.2*math.cos(a)) for a in [math.pi/2*i/16 for i in range(1,17)]]+[(depth+1.2,12)]
    for y,z in pts: vs+=[(-14,y,z),(14,y,z)]
    for i in range(len(pts)-1): fs.append((2*i,2*i+1,2*i+3,2*i+2))
    me=bpy.data.meshes.new('c'); me.from_pydata(vs,[],fs); o=bpy.data.objects.new('c',me); bpy.context.collection.objects.link(o); return put(o,mat('bg',color,rough,spec=.2))
def area(loc,to,size,power,color='#ffffff',sizey=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size
    if sizey: l.shape='RECTANGLE'; l.size_y=sizey
    o=bpy.data.objects.new('a',l); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def render(out,cam,to,lens=85,w=800,h=1000,samples=96,world='#ffffff',ws=.25,fstop=None,exposure=0,look='AgX - Medium High Contrast',threads=3):
    s=bpy.context.scene; c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=cam; o.rotation_euler=(Vector(to)-Vector(cam)).to_track_quat('-Z','Y').to_euler(); c.lens=lens; s.camera=o
    if fstop: c.dof.use_dof=True; c.dof.focus_distance=(Vector(to)-Vector(cam)).length; c.dof.aperture_fstop=fstop
    W=bpy.data.worlds.new('w'); s.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=lin(world); W.node_tree.nodes['Background'].inputs[1].default_value=ws
    s.render.engine='CYCLES'; k=s.cycles; k.device='CPU'; k.samples=samples; k.use_adaptive_sampling=True; k.adaptive_threshold=.03; k.use_denoising=True; k.denoiser='OPENIMAGEDENOISE'; k.max_bounces=14; k.transmission_bounces=12; k.caustics_refractive=True; k.sample_clamp_indirect=6
    s.render.threads_mode='FIXED'; s.render.threads=threads; s.render.resolution_x=w; s.render.resolution_y=h; s.render.image_settings.file_format='PNG'; s.render.filepath=out
    s.view_settings.view_transform='AgX'
    try: s.view_settings.look=look
    except Exception as e: print('look',e)
    import os
    q=float(os.environ.get('Q','1')); s.render.resolution_percentage=int(100*q); k.samples=max(24,int(samples*q)) if q<1 else samples
    s.view_settings.exposure=exposure; bpy.ops.render.render(write_still=True)
