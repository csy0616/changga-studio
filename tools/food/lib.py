import bpy,math,random
from mathutils import Vector,Matrix,noise,Euler
R=random.Random(7)
def lin(h):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in (0,2,4)];return tuple((v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4) for v in c)+(1,)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.samples=96;c.use_adaptive_sampling=True;c.adaptive_threshold=.03;c.use_denoising=True;c.max_bounces=10;c.transmission_bounces=10;c.transparent_max_bounces=12;c.caustics_reflective=False;c.caustics_refractive=False
    s.render.film_transparent=True;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,.985,.96,1);w.node_tree.nodes['Background'].inputs[1].default_value=.42
def link(o):
    if o.name not in bpy.context.scene.collection.objects: bpy.context.scene.collection.objects.link(o)
    return o
def clear(m,tint='#ffffff'):
    """유리와 음료: 그림자와 반사광이 지나가게 해 속이 까맣게 막히지 않게 한다"""
    t=m.t;lp=t.nodes.new('ShaderNodeLightPath');mx=t.nodes.new('ShaderNodeMath');mx.operation='MAXIMUM';t.links.new(lp.outputs['Is Shadow Ray'],mx.inputs[0]);t.links.new(lp.outputs['Is Diffuse Ray'],mx.inputs[1]);tr=t.nodes.new('ShaderNodeBsdfTransparent');tr.inputs[0].default_value=lin(tint);mix=t.nodes.new('ShaderNodeMixShader');t.links.new(mx.outputs[0],mix.inputs[0]);t.links.new(m.b.outputs[0],mix.inputs[1]);t.links.new(tr.outputs[0],mix.inputs[2]);t.links.new(mix.outputs[0],t.nodes['Material Output'].inputs['Surface']);return m
def bitecut(objs,cuts,flesh):
    for i,(x,y,z,r) in enumerate(cuts):
        q=Vector((i*3.7,1,2));c=obj(ico(r,5,lambda v:v*(1+.055*noise.noise(v.normalized()*3+q)+.035*noise.noise(v.normalized()*9+q))),flesh,'cut',(x,y,z));c.hide_render=True;c.display_type='WIRE'
        for o in objs:
            m=o.modifiers.new('b','BOOLEAN');m.object=c;m.operation='DIFFERENCE';m.solver='EXACT';m.material_mode='TRANSFER'
class Mat:
    """노드 재질을 짧게 쓰는 도우미"""
    def __init__(s,name,**k):
        s.m=bpy.data.materials.new(name);s.m.use_nodes=True;s.t=s.m.node_tree;s.b=s.t.nodes['Principled BSDF'];s.set(**k)
    def set(s,**k):
        M=dict(col='Base Color',rough='Roughness',sss='Subsurface Weight',sr='Subsurface Radius',ss='Subsurface Scale',coat='Coat Weight',cr='Coat Roughness',trans='Transmission Weight',ior='IOR',metal='Metallic',spec='Specular IOR Level',sheen='Sheen Weight')
        for a,v in k.items(): s.b.inputs[M[a]].default_value=lin(v) if isinstance(v,str) else v
        return s
    def n(s,t,**k):
        o=s.t.nodes.new(t)
        for a,v in k.items():
            if a in o.inputs: o.inputs[a].default_value=v
            else: setattr(o,a,v)
        return o
    def l(s,a,b): s.t.links.new(a,b)
    def co(s,sc=1,uv=False):
        c=s.n('ShaderNodeTexCoord');m=s.n('ShaderNodeMapping');m.inputs['Scale'].default_value=(sc,sc,sc) if not isinstance(sc,tuple) else sc;s.l(c.outputs['UV' if uv else 'Object'],m.inputs[0]);return m.outputs[0]
    def noise(s,scale,detail=6,rough=.55,co=None,dist=0):
        o=s.n('ShaderNodeTexNoise');o.inputs['Scale'].default_value=scale;o.inputs['Detail'].default_value=detail;o.inputs['Roughness'].default_value=rough;o.inputs['Distortion'].default_value=dist;s.l(co or s.co(),o.inputs['Vector']);return o.outputs[0]
    def vor(s,scale,co=None,feat='F1',rnd=1):
        o=s.n('ShaderNodeTexVoronoi');o.feature=feat;o.inputs['Scale'].default_value=scale;o.inputs['Randomness'].default_value=rnd;s.l(co or s.co(),o.inputs['Vector']);return o.outputs[0]
    def ramp(s,f,stops):
        o=s.n('ShaderNodeValToRGB');e=o.color_ramp.elements
        while len(e)<len(stops): e.new(.5)
        for q,(p,c) in zip(e,stops): q.position=p;q.color=lin(c) if isinstance(c,str) else (c,c,c,1)
        s.l(f,o.inputs[0]);return o.outputs[0]
    def mix(s,f,a,b,mode='MIX'):
        o=s.n('ShaderNodeMix');o.data_type='RGBA';o.blend_type=mode
        for i,v in ((0,f),(6,a),(7,b)):
            if hasattr(v,'node'): s.l(v,o.inputs[i])
            else: o.inputs[i].default_value=lin(v) if isinstance(v,str) else v
        return o.outputs[2]
    def math(s,op,a,b=0):
        o=s.n('ShaderNodeMath');o.operation=op
        for i,v in ((0,a),(1,b)):
            if hasattr(v,'node'): s.l(v,o.inputs[i])
            else: o.inputs[i].default_value=v
        return o.outputs[0]
    def point(s): return s.n('ShaderNodeNewGeometry').outputs['Pointiness']
    def ao(s,d): o=s.n('ShaderNodeAmbientOcclusion');o.inputs['Distance'].default_value=d;return o.outputs[1]
    def to(s,o,name): s.l(o,s.b.inputs[name]);return s
    def bump(s,h,st=.4,d=.002):
        b=s.n('ShaderNodeBump');b.inputs['Strength'].default_value=st;b.inputs['Distance'].default_value=d;s.l(h,b.inputs['Height']);p=s.b.inputs['Normal']
        if p.is_linked: s.l(p.links[0].from_socket,b.inputs['Normal'])
        s.l(b.outputs[0],p);return s
def obj(me,mat,name='o',loc=(0,0,0),rot=(0,0,0),sc=1):
    o=bpy.data.objects.new(name,me);link(o);o.location=loc;o.rotation_euler=rot;o.scale=(sc,)*3 if not isinstance(sc,tuple) else sc
    if mat: me.materials.clear();me.materials.append(mat.m if isinstance(mat,Mat) else mat)
    return o
def smooth(me):
    for p in me.polygons: p.use_smooth=True
    return me
def mesh(v,f,name='m'): me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.update();return smooth(me)
def ico(r,sub,fn=None):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=r);o=bpy.context.object;me=o.data;bpy.data.objects.remove(o)
    if fn:
        for v in me.vertices: v.co=fn(v.co.copy())
    me.update();return smooth(me)
def lathe(pts,seg=128,name='l',close=False):
    P=[];n=len(pts)
    from math import cos,sin,pi
    for i in range(seg):
        a=i/seg*2*pi
        for r,z in pts: P.append((max(r,1e-6)*cos(a),max(r,1e-6)*sin(a),z))
    F=[]
    for i in range(seg):
        j=(i+1)%seg
        for k in range(n-1): F.append((i*n+k,j*n+k,j*n+k+1,i*n+k+1))
    me=mesh(P,F,name);uv=me.uv_layers.new()
    for p in me.polygons:
        i=p.index//(n-1);k=p.index%(n-1)
        for li,(a,b) in zip(p.loop_indices,((i,k),(i+1,k),(i+1,k+1),(i,k+1))): uv.data[li].uv=(a/seg,b/(n-1))
    me.validate();import bmesh;bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();return smooth(me)
def crv(p,n=8):
    """점들을 부드럽게 이은 단면"""
    out=[]
    for i in range(len(p)-1):
        a,b,c,d=p[max(0,i-1)],p[i],p[i+1],p[min(len(p)-1,i+2)]
        for k in range(n):
            t=k/n;out.append(tuple(.5*((2*b[q])+(-a[q]+c[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(-a[q]+3*b[q]-3*c[q]+d[q])*t**3) for q in range(len(b))))
    return out+[tuple(p[-1])]
def tube(paths,r,mat,name='t',res=8,cap=True):
    c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=4;c.use_fill_caps=cap;c.resolution_u=res
    for p in paths:
        s=c.splines.new('NURBS');s.points.add(len(p)-1);s.use_endpoint_u=True;s.order_u=4
        for q,v in zip(s.points,p): q.co=(*v[:3],1);q.radius=v[3] if len(v)>3 else 1
    c.materials.append(mat.m);o=bpy.data.objects.new(name,c);return link(o)
def mod(o,t,**k):
    m=o.modifiers.new(t,t)
    for a,v in k.items(): setattr(m,a,v)
    return o
def sub(o,n=2): return mod(o,'SUBSURF',levels=n,render_levels=n)
def join_paper(col,st=.3): return Mat('paper',col=col,rough=.82).bump(Mat.noise,0) if 0 else None
def light(loc,size,e,col=(1,1,1),tgt=(0,0,.05)):
    l=bpy.data.lights.new('a','AREA');l.energy=e;l.size=size;l.color=col;o=link(bpy.data.objects.new('a',l));o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def shoot(out,frame=None,pitch=28,yaw=20,res=700,samples=96,pad=1.12,shadow=True,lens=85,key=1.0,anim=0,tray=0):
    """물체에 맞춰 카메라와 스튜디오 조명을 놓고 찍는다"""
    bpy.context.view_layer.update();s=bpy.context.scene;dg=bpy.context.evaluated_depsgraph_get();dg.update();lo=Vector((9,9,9));hi=-lo;pts=[]
    for i in dg.object_instances:
        o=i.object
        if o.type not in('MESH','CURVE') or o.hide_render or o.name.startswith('cut'): continue
        M=i.matrix_world
        vs=[v.co for v in o.data.vertices] if o.type=='MESH' else [Vector(q.co[:3]) for sp in o.original.data.splines for q in sp.points]
        for c in (vs if len(vs)<400 else vs[::max(1,len(vs)//400)]): p=M@c;pts.append(p);lo=Vector(map(min,lo,p));hi=Vector(map(max,hi,p))
    if tray:
        zb=lo.z;m=Mat('tray',rough=.38,coat=.3,cr=.15);n=m.noise(5,8,.62,m.co((5,60,5)),1.4);m.to(m.ramp(n,[(.28,'#3a2012'),(.5,'#6b3f23'),(.74,'#94613a')]),'Base Color').bump(n,.18,.0006);TR=.128;T=[(0,-.010),(.112,-.010),(.120,-.007),(TR,.004),(TR+.0015,.0085),(TR-.0005,.0100),(TR-.0035,.0088),(.115,-.0005),(.110,-.0022),(0,-.0022)];obj(lathe(crv(T,5),170),m,'tray',(0,0,zb+.0022))
        cl=Mat('cl',col='#d8d2c4',rough=.95,sheen=.4);cl.bump(cl.noise(900,3),.35,.0004);V=[];F=[];G=36
        for j in range(G+1):
            for i in range(G+1): u,w=i/G*2-1,j/G*2-1;V.append((u*.072+.003*math.sin(w*5),w*.072+.002*math.sin(u*6),max(.0002,.0009*noise.noise(Vector((u*3,w*3,4)))+.0004)*0+.0004))
        for j in range(G):
            for i in range(G): a=j*(G+1)+i;F.append((a,a+1,a+G+2,a+G+1))
        if tray>1: obj(mesh(V,F),cl,'cl',(0,0,zb-.0002),(0,0,.5))
        lo=Vector((-TR,-TR,zb-.008));hi=Vector((TR,TR,zb+.075))
        shadow=False;pad=.90;pitch=max(pitch,27)
    if s.get('mode')=='cup':
        for o in bpy.data.objects:
            if o.name.startswith(('tray','cl')) and o.type=='MESH' and any(m and m.name.startswith(('tray','cl')) for m in o.data.materials): o.visible_camera=False
    if s.get('mode')=='tray':
        for o in bpy.data.objects:
            if o.type in('MESH','CURVE') and not o.name.startswith('tray'): o.hide_render=True
    if frame and not tray: lo,hi=Vector(frame[0]),Vector(frame[1])
    c=(lo+hi)/2;rad=(hi-lo).length/2;s['fr']=[*lo,*hi];a,b=math.radians(pitch),math.radians(yaw);d=Vector((math.sin(b)*math.cos(a),-math.cos(b)*math.cos(a),math.sin(a)))
    cam=bpy.data.cameras.new('c');cam.lens=lens;cam.sensor_fit='HORIZONTAL';co=link(bpy.data.objects.new('c',cam));s.camera=co;D=rad/math.tan(math.atan(18/lens))*pad;co.location=c+d*D;co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();cam.dof.use_dof=False;M=s.get('wide',1.0);cam.sensor_width=36*M;cam.shift_x=(M-1)/(2*M);cam.shift_y=-(M-1)/(2*M)
    k=rad/.1;t=tuple(c);light(c+Vector((-.42,-.18,.52))*k,.30*k,4.6*k*k*key,(1,.965,.91),t);light(c+Vector((.55,-.30,.22))*k,.5*k,.75*k*k*key,(.90,.95,1),t);light(c+Vector((.18,.55,.38))*k,.26*k,3.4*k*k*key,(1,.98,.95),t)
    if s.get('card'):
        em=bpy.data.materials.new('em');em.use_nodes=True;nt=em.node_tree;nt.nodes.clear();e=nt.nodes.new('ShaderNodeEmission');e.inputs[1].default_value=1.15;nt.links.new(e.outputs[0],nt.nodes.new('ShaderNodeOutputMaterial').inputs[0])
        for loc,siz in ((c+Vector((-d.x,-d.y,0)).normalized()*rad*3.2,rad*9),):
            bpy.ops.mesh.primitive_plane_add(size=siz,location=loc);p=bpy.context.object;p.rotation_euler=(Vector((d.x,d.y,0))).to_track_quat('Z','Y').to_euler();p.data.materials.append(em);p.visible_camera=False;p.visible_shadow=False;p.visible_diffuse=False;p.visible_glossy=False
    if shadow:
        bpy.ops.mesh.primitive_plane_add(size=rad*14,location=(c.x,c.y,lo.z-.0002));p=bpy.context.object;p.is_shadow_catcher=True
    s.render.resolution_x=s.render.resolution_y=res;s.cycles.samples=samples;s.render.filepath=out;bpy.ops.render.render(write_still=True)
def woodmat(a='#d9b27a',b='#a8763f',sc=1):
    m=Mat('wood',rough=.62);co=m.co((26*sc,26*sc,2.2*sc));f=m.noise(5,8,.62,co,1.2);m.to(m.ramp(f,[(.28,b),(.5,a),(.72,a)]),'Base Color').bump(f,.25,.0004);return m
def ceramic(col='#f3efe6',speck=False):
    m=Mat('cer',col=col,rough=.22,coat=.6,cr=.06,spec=.5)
    if speck: m.to(m.mix(m.ramp(m.vor(420),[(.10,1.),(.17,0.)]),col,'#6d5a45'),'Base Color')
    m.bump(m.noise(26,3),.05,.001);return m
