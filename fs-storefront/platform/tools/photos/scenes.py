from lib import *
import sys,time
def perfume():
    cyc('#5a3a44')
    glass=mat('g','#ffffff',.0,trans=1,ior=1.5); juice=mat('j','#e0903a',.0,trans=1,ior=1.36); wood=mat('w','#5a3622',.42,bump=('wood',14,.25),var=.45); gold=mat('go','#d2a765',.22,metal=1); stone=mat('s','#4a4346',.7,bump=('n',9,.5),var=.4); paper=mat('p','#f3ebde',.8)
    box((1.9,1.2,.4),(.1,.1,.2),stone,.03); z=.4
    box((.78,.44,1.0),(0,0,z+.5),glass,.075,seg=8); box((.66,.3,.74),(0,0,z+.45),juice,.05,seg=8)
    cyl(.13,.1,(0,0,z+1.04),gold); cyl(.2,.36,(0,0,z+1.27),wood,.02)
    box((.36,.006,.26),(0,-.224,z+.42),paper,.002); box((.2,.004,.012),(0,-.229,z+.46),gold,.001); box((.12,.004,.012),(0,-.229,z+.41),gold,.001)
    # small attar vial
    cyl(.12,.42,(.66,-.2,z+.21),glass,.03); cyl(.095,.3,(.66,-.2,z+.18),juice,.02); cyl(.09,.16,(.66,-.2,z+.5),gold,.015)
    area((3.2,-1.6,3.2),(0,0,1),1.0,330,'#ffe0bd'); area((-3,-2,2.4),(0,0,1),2.5,90,'#e6dcff',3); area((-.6,2.4,2.6),(0,0,.9),1.0,55,'#ffc08a'); area((.2,-3,4.5),(0,0,.6),1.6,90)
    return dict(cam=(1.0,-6.4,1.7),to=(.1,0,.98),lens=88,ws=.2)
def bag():
    cyc('#e6dad6'); L=mat('l','#4b5230',.42,bump=('leather',46,.16),coat=.12); gold=mat('go','#c9a566',.2,metal=1); pl=mat('p','#f1ebe4',.8,bump=('n',7,.15)); f=mat('f','#f4eee6',.8,sheen=.4,bump=('n',90,.06))
    box((2.0,1.3,.34),(0,.1,.17),pl,.012); z=.34
    # body, tapered
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,z+.45)); o=bpy.context.object; o.scale=(1.24,.46,.9); bpy.ops.object.transform_apply(location=False,scale=True)
    for v in o.data.vertices:
        if v.co.z>0: v.co.x*=.84; v.co.y*=.62
    put(o,L); bevel(o,.055,8)
    # flap
    n=18; vs=[];fs=[]
    prof=[(.13,.905),(.05,.935),(-.05,.935),(-.14,.90),(-.185,.84),(-.205,.74),(-.222,.6),(-.238,.46)]
    for k,(y,zz) in enumerate(prof):
        for i in range(n+1):
            u=-1+2*i/n; w=.515+.03*(k/len(prof)); drop=.07*(1-u*u) if k==len(prof)-1 else 0; vs.append((u*w,y-.004*k,zz-drop))
    for k in range(len(prof)-1):
        for i in range(n): a=k*(n+1)+i; fs.append((a,a+1,a+n+2,a+n+1))
    me=bpy.data.meshes.new('fl'); me.from_pydata(vs,[],fs); fl=bpy.data.objects.new('fl',me); bpy.context.collection.objects.link(fl); fl.location=(0,-.012,z); put(fl,L); so=fl.modifiers.new('s','SOLIDIFY'); so.thickness=.026; so.offset=1; ss=fl.modifiers.new('ss','SUBSURF'); ss.levels=2; ss.render_levels=2
    box((.17,.03,.12),(0,-.268,z+.45),gold,.012); cyl(.028,.05,(0,-.29,z+.45),gold,.006,rot=(math.pi/2,0,0))
    tube([(-.3,0,z+.9),(-.31,0,z+1.12),(-.2,0,z+1.38),(0,0,z+1.45),(.2,0,z+1.38),(.31,0,z+1.12),(.3,0,z+.9)],.026,L)
    for s in(-1,1): torus(.042,.011,(s*.3,0,z+.93),gold,rot=(0,math.pi/2,0))
    # draped cloth behind
    nx,nz=160,60; vs=[];fs=[]
    for j in range(nz+1):
        for i in range(nx+1):
            x=-2.6+5.2*i/nx; h=3.8*j/nz; vs.append((x,1.35+.11*math.sin(x*7.5+.5*math.sin(h*1.3))*(1-.25*j/nz)+.05*math.sin(x*17+h),h))
    for j in range(nz):
        for i in range(nx): a=j*(nx+1)+i; fs.append((a,a+1,a+nx+2,a+nx+1))
    me=bpy.data.meshes.new('d'); me.from_pydata(vs,[],fs); d=bpy.data.objects.new('d',me); bpy.context.collection.objects.link(d); put(d,f)
    area((-3.4,-2.2,3.4),(0,0,.8),1.4,330,'#fff3e4'); area((3,-2.5,2),(0,0,.8),3,60,'#e8eeff',3); area((0,-3,5),(0,0,.5),2,70)
    return dict(cam=(-.9,-6.6,1.65),to=(0,0,1.0),lens=85,ws=.45)
def phones():
    cyc('#c9ced6'); al=mat('a','#c7ccd2',.28,metal=1); bk=mat('b','#1d2025',.5,bump=('leather',60,.1)); dk=mat('d','#2b2f36',.38,coat=.2); mesh=mat('m','#14161a',.9); stand=mat('s','#eceff3',.6)
    box((1.9,1.3,.3),(0,.1,.15),stand,.02); z=.3; cyl(.36,.05,(0,.05,z+.025),al,.01); cyl(.035,1.36,(0,.05,z+.7),al); 
    R=.56; top=z+1.42
    pts=[(R*math.cos(a)*1.0,.05,top-.42+R*math.sin(a)*.86) for a in [math.pi*i/14 for i in range(15)]]
    tube(pts,.036,al); tube([(x*.93,y,zz-.045) for x,y,zz in pts[3:12]],.062,bk)
    for s in(-1,1):
        r=(0,math.pi/2+s*.10,0); x=s*.545; zz=top-.62
        tube([(s*R,.05,top-.42),(s*(R+.035),.05,top-.52),(s*(R+.07),.05,zz)],.026,al)
        cyl(.285,.13,(x+s*.045,.05,zz),dk,.045,rot=r); cyl(.2,.012,(x+s*.118,.05,zz),al,.004,rot=r)
        o=torus(.2,.072,(x-s*.062,.05,zz),bk,rot=r); cyl(.17,.02,(x-s*.03,.05,zz),mesh,.002,rot=r)
    area((-3.2,-2,3.4),(0,0,1),1.6,330); area((3.4,-1,2),(0,0,1),1.2,170,'#dfe8ff',2.6); area((0,2.4,3.2),(0,0,1.1),1.6,120); 
    return dict(cam=(2.6,-5.9,1.75),to=(0,0,1.02),lens=85,ws=.4)
def coffee():
    cyc('#cfd3ae'); br=mat('b','#c79a55',.24,metal=1,bump=('n',30,.02)); po=mat('p','#fbf8f1',.18,coat=.5); cof=mat('c','#7a4a16',.08,coat=.6); date=mat('d','#43200f',.28,coat=.5,bump=('n',16,.7),var=.35); wood=mat('w','#7d5230',.5,bump=('wood',10,.3),var=.35); gd=mat('gd','#c9a052',.25,metal=1)
    cyl(1.25,.09,(0,.1,.045),wood,.02); z=.09
    # dallah
    X,Y=-.42,.38
    lathe([(0,0),(.36,0),(.40,.03),(.42,.12),(.40,.26),(.31,.42),(.2,.56),(.165,.66),(.17,.74),(.22,.84),(.235,.88),(.2,.9),(.0,.9)],(X,Y,z),br)
    lathe([(.225,.0),(.2,.07),(.12,.17),(.05,.24),(.028,.3),(.045,.34),(.05,.37),(.03,.41),(0,.42)],(X,Y,z+.89),br)
    tube([(X-.16,Y,z+.83),(X-.42,Y,z+.92),(X-.6,Y,z+.72),(X-.56,Y,z+.42),(X-.38,Y,z+.2)],.034,br)
    tube([(X+.17,Y,z+.6),(X+.34,Y,z+.72),(X+.5,Y,z+.93),(X+.64,Y,z+.98)],.052,br)
    for zz in(.27,.56): torus(.402 if zz<.4 else .205,.012,(X,Y,z+zz),br)
    def cup(x,y):
        lathe([(0,.0),(.1,0),(.105,.02),(.12,.04),(.175,.15),(.2,.27),(.192,.27),(.165,.15),(.1,.05),(0,.045)],(x,y,z),po); cyl(.184,.004,(x,y,z+.215),cof,.0005); torus(.197,.005,(x,y,z+.27),gd)
    cup(.28,-.52); cup(.78,-.22)
    lathe([(0,.0),(.2,0),(.22,.02),(.42,.075),(.44,.09),(.42,.09),(.2,.035),(0,.03)],(-.42,-.52,z),po)
    random.seed(3)
    for i in range(11):
        a=i*2.4; r=.09*math.sqrt(i); sphere(.085,(-.42+r*math.cos(a),-.52+r*math.sin(a),z+.1+(.09 if i<3 else 0)),date,sc=(1.65,.92,.9),rot=(random.random()*.3,random.random()*.4,random.random()*3))
    area((3.0,-1.6,3.2),(0,0,.5),1.0,300,'#fff0d6'); area((-3.2,-2,2.6),(0,0,.5),2.6,70,'#eaf2ff',3); area((0,2.6,3),(0,0,.6),2,120,'#fff4e0')
    return dict(cam=(.5,-6.0,3.0),to=(0,0,.52),lens=88,ws=.4)
def cards():
    cyc('#243e86'); foil=mat('f','#f3c9a8',.2,metal=1); ch=mat('c','#e6d3a8',.25,metal=1)
    cols=['#f6f3ee','#ff9f80','#8fb0ff','#14234f']; random.seed(2)
    for i,c in enumerate(cols):
        m=mat('k%d'%i,c,.32,coat=.35); r=(1.32,-.10+.0*i,-.42+.24*i); 
        bpy.ops.object.empty_add(location=(-.52+.30*i,.62-.34*i,.95+.13*i)); e=bpy.context.object; e.rotation_euler=(math.radians(8),math.radians(-9),math.radians(-24+7*i))
        def P(o): o.parent=e; return o
        P(box((1.0,.022,1.5),(0,0,0),m,.010))
        o=e
        P(box((.17,.006,.13),(-.32,-.013,.5),ch,.004)); P(box((.72,.005,.05),(-.06,-.013,-.42),foil if i!=1 else mat('z','#fff3ea',.4),.002)); P(box((.44,.005,.03),(-.2,-.013,-.54),foil if i!=1 else mat('z2','#fff3ea',.4),.002))
        P(torus(.15,.018,(.28,-.013,.5),foil if i!=1 else ch,rot=(math.pi/2,0,0)))
    area((-3,-2.4,3.6),(0,0,1),1.3,330); area((3.6,-1.4,2),(0,0,1),1,150,'#ffd2bd',3); area((0,2.5,3),(0,0,1.2),2,150,'#9db8ff'); area((0,-4,1.5),(0,0,1),2,50)
    return dict(cam=(.8,-6.6,1.75),to=(.02,0,1.02),lens=80,ws=.35)
def vase():
    cyc('#dcd8d0'); c1=mat('c','#efece5',.75,bump=('n',22,.16),var=.05); c2=mat('c2','#23221f',.6,bump=('n',26,.2),var=.12); c3=mat('c3','#b9472c',.55,bump=('n',26,.12)); tw=mat('t','#4a3a2c',.8,bump=('n',30,.4)); pl=mat('p','#e9e5dd',.8)
    box((2.1,1.2,.26),(0,.1,.13),pl,.012); z=.26
    lathe([(0,0),(.24,0),(.27,.02),(.4,.24),(.44,.46),(.4,.68),(.27,.86),(.125,.98),(.105,1.1),(.13,1.2),(.115,1.2),(.09,1.1),(.1,.98),(0,.95)],(-.28,.15,z),c1)
    lathe([(0,0),(.15,0),(.17,.02),(.33,.17),(.38,.3),(.36,.3),(.3,.18),(.14,.05),(0,.045)],(.52,-.12,z),c2); sphere(.13,(.52,-.12,z+.19),c3)
    random.seed(8)
    for k in range(3):
        a=[-.35,.12,.5][k]; pts=[(-.28,.15,z+.3)]; x,y,h=-.28,.15,z+.3
        for i in range(7): x+=a*.13*i*.7+random.uniform(-.03,.03); y+=random.uniform(-.03,.03); h+=.24+(.05 if i==0 else 0)*2; pts.append((x if i>2 else -.28+(x+.28)*.25,y,h))
        tube(pts,.011,tw,res=5)
        for i,p in enumerate(pts[4:]):
            for s in range(3): sphere(.032+random.random()*.014,(p[0]+random.uniform(-.09,.09),p[1]+random.uniform(-.07,.07),p[2]+random.uniform(-.07,.1)),mat('bud%d%d%d'%(k,i,s),'#f6f1e8',.85,sheen=.5,bump=('n',60,.3)),sc=(1,1,1.35))
    area((-3.4,-1.8,2.9),(0,0,.8),.9,360,'#fff1dc'); area((3,-3,2.4),(0,0,.8),3,45,'#e9efff',3)
    return dict(cam=(.3,-6.6,1.6),to=(.02,0,1.16),lens=78,ws=.42)
def spa():
    cyc('#ecd3bb'); tw=mat('t','#fbf6ee',.95,sheen=.6,bump=('n',120,.5)); st=mat('s','#3b3a3a',.55,bump=('n',14,.12),var=.15); gl=mat('g','#ffffff',.0,trans=1); oil=mat('o','#e8b04a',.0,trans=1,ior=1.4); wood=mat('w','#a87443',.5,bump=('wood',9,.3),var=.3); wax=mat('x','#fbf1df',.5,sss=.4); fl=mat('f','#ffb35c',.5,emit=22); cap=mat('c','#1f5c46',.45)
    box((2.3,1.25,.1),(0,.1,.05),wood,.02); z=.1
    for i in range(3): 
        o=cyl(.2,1.0,(-.36+(0 if i==2 else (-.21 if i==0 else .21)),.22,z+.2+(.35 if i==2 else 0)),tw,.05,rot=(math.pi/2,0,0)); 
        for r in(.15,.1,.05): torus(r,.012,(-.36+(0 if i==2 else (-.21 if i==0 else .21)),-.285,z+.2+(.35 if i==2 else 0)),tw,rot=(math.pi/2,0,0))
    for (r,h,sx) in [(.23,.085,1.1),(.185,.235,1.15),(.13,.36,1.1)]: sphere(r,(.33,-.42,z+h),st,sc=(sx,1,.42))
    lathe([(0,0),(.17,0),(.18,.02),(.18,.5),(.15,.58),(.07,.64),(.07,.74),(.06,.74),(.06,.64),(.14,.57),(.165,.5),(.165,.03),(0,.03)],(.62,.2,z),gl); cyl(.158,.38,(.62,.2,z+.225),oil,.01); cyl(.075,.13,(.62,.2,z+.8),cap,.015)
    cyl(.13,.16,(.82,-.42,z+.08),wax,.012); cyl(.006,.05,(.82,-.42,z+.18),st,.001); sphere(.022,(.82,-.42,z+.225),fl,sc=(1,1,2.1))
    area((3.0,-1.4,2.9),(0,0,.5),1,290,'#ffe3bd'); area((-3.2,-2.4,2.6),(0,0,.5),2.8,60,'#ffffff',3); area((0,2.6,3),(0,0,.6),2,90,'#ffdcb4')
    return dict(cam=(.7,-6.2,2.0),to=(.05,0,.62),lens=92,ws=.4)
def phone():
    cyc('#0e2a25'); fr=mat('f','#2a3a38',.22,metal=1); bk=mat('b','#06110f',.1,coat=.8); st=mat('s','#17413a',.55); ck=mat('ck','#ff8c66',.4,coat=.3)
    m=bpy.data.materials.new('scr'); m.use_nodes=True; n=m.node_tree; b=n.nodes['Principled BSDF']; tc=n.nodes.new('ShaderNodeTexCoord'); mp=n.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.5,1,1.0); mp.inputs['Rotation'].default_value=(0,.7,0); w=n.nodes.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value=1.5; w.inputs['Detail'].default_value=0; w.inputs['Distortion'].default_value=.6
    r=n.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.38; e[0].color=lin('#04100e'); e[1].position=.72; e[1].color=lin('#ff8c66'); k=e.new(.5); k.color=lin('#0f5a47'); k=e.new(.6); k.color=lin('#7fe3b8')
    n.links.new(tc.outputs['Object'],mp.inputs['Vector']); n.links.new(mp.outputs['Vector'],w.inputs['Vector']); n.links.new(w.outputs['Fac'],r.inputs['Fac']); n.links.new(r.outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=1.1; b.inputs['Base Color'].default_value=(0,0,0,1); b.inputs['Roughness'].default_value=.08
    cyl(1.05,.2,(0,.1,.1),st,.02); z=.2
    bpy.ops.object.empty_add(location=(-.12,.1,z+.83)); E=bpy.context.object; E.rotation_euler=(math.radians(-10),0,math.radians(18))
    for o in(box((.82,.075,1.66),(0,0,0),fr,.036,seg=8),box((.79,.01,1.63),(0,-.036,0),bk,.004),box((.75,.004,1.58),(0,-.043,0),m,.001)): o.parent=E
    box((.7,.42,.05),(.5,-.52,z+.03),ck,.02,rot=(0,0,-.5)); box((.7,.42,.05),(.46,-.5,z+.085),mat('c2','#e9f7f0',.4,coat=.3),.02,rot=(0,0,-.2))
    area((-3,-2.4,3.4),(0,0,1),1.2,200,'#d9fff0'); area((3.2,-.4,2),(0,0,1),.9,220,'#ffb596',2.6); area((0,2.6,2.6),(0,0,1),2,130,'#6fe0b8')
    return dict(cam=(.9,-6.4,1.7),to=(0,0,.98),lens=86,ws=.12)
if __name__=='__main__':
    n=sys.argv[1]; t=time.time(); reset(); kw=globals()[n](); render(f'{sys.argv[2]}/{n}.png',**kw,samples=96,threads=int(sys.argv[3]) if len(sys.argv)>3 else 2); print('T',n,round(time.time()-t))
