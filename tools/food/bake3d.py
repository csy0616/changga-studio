# 음식 모형을 브라우저에서 돌려 볼 수 있는 3D로 굽는다: 가벼운 메시 + 색(접힌 곳의 그늘 포함) + 법선·거칠기
import sys,json,math,time,base64,os;sys.path.insert(0,__import__('os').path.dirname(__file__))
import lib,foods,bpy,numpy as np
from lib import *
from PIL import Image
OUT=os.path.join(os.path.dirname(__file__),'../../public/img/food3d/');os.makedirs(OUT,exist_ok=True)
def visible():
    bpy.context.view_layer.update();return [o for o in bpy.data.objects if o.type in('MESH','CURVE') and not o.hide_render and not o.name.startswith('cut')]
def trans(o): return any(m and m.use_nodes and any(n.type=='BSDF_PRINCIPLED' and n.inputs['Transmission Weight'].default_value>.5 for n in m.node_tree.nodes) for m in o.data.materials)
def sig(o): M=o.matrix_world;return (o.name.split('.')[0],len(o.data.vertices) if o.type=='MESH' else len(o.data.splines),*(round(x,4) for x in M.translation),*( [round(c,4) for v in list(o.data.vertices)[:2] for c in v.co] if o.type=='MESH' else [round(c,4) for c in o.data.splines[0].points[0].co]))
def flat(objs,target):
    """수정자를 모두 적용하고 가볍게 줄인 뒤, 원래의 재질 좌표를 속성으로 남긴다"""
    dg=bpy.context.evaluated_depsgraph_get();R=[]
    for o in objs:
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg);me.calc_loop_triangles();R.append([o,me,len(me.loop_triangles)])
    tot=sum(r[2]**.72 for r in R) or 1;res=[]
    for o,me,n in R:
        if not n: continue
        t=max(24,target*n**.72/tot);q=bpy.data.objects.new('lo',me);bpy.context.scene.collection.objects.link(q)
        if n>t*1.05:
            m=q.modifiers.new('d','DECIMATE');m.ratio=t/n;bpy.context.view_layer.update();d2=bpy.context.evaluated_depsgraph_get();e=bpy.data.meshes.new_from_object(q.evaluated_get(d2),preserve_all_data_layers=True,depsgraph=d2);q.modifiers.clear();q.data=e;me=e
        a=me.attributes.new('oc','FLOAT_VECTOR','POINT');c=np.empty(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',c);a.data.foreach_set('vector',c);me.transform(o.matrix_world);
        if o.matrix_world.determinant()<0: me.flip_normals()
        for u in list(me.uv_layers)[1:]: me.uv_layers.remove(u)
        if me.uv_layers: me.uv_layers[0].name='src'
        else: me.uv_layers.new(name='src')
        res.append(q)
    return res
def fixmats():
    for m in bpy.data.materials:
        if not m.use_nodes: continue
        t=m.node_tree
        for n in list(t.nodes):
            if n.type=='TEX_COORD':
                a=t.nodes.new('ShaderNodeAttribute');a.attribute_name='oc'
                for l in list(n.outputs['Object'].links): t.links.new(a.outputs['Vector'],l.to_socket)
                u=t.nodes.new('ShaderNodeUVMap');u.uv_map='src'
                for l in list(n.outputs['UV'].links): t.links.new(u.outputs[0],l.to_socket)
def lump(objs,voxel,tri):
    """알알이 붙은 덩어리: 겉을 한 겹으로 감싸 가벼운 껍질을 만들고, 원래 모형에서 색과 굴곡을 옮긴다"""
    c=[o.copy() for o in objs]
    for o in c: o.data=o.data.copy();bpy.context.scene.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT');[o.select_set(True) for o in c];bpy.context.view_layer.objects.active=c[0];bpy.ops.object.join();L=bpy.context.view_layer.objects.active;m=L.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=voxel;bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();e=L.evaluated_get(dg);n=sum(len(p.vertices)-2 for p in e.data.polygons);d=L.modifiers.new('d','DECIMATE');d.ratio=min(1,tri/n);bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(L.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg);L.modifiers.clear();L.data=me;[setattr(p,'use_smooth',True) for p in me.polygons];me.materials.clear();lm=bpy.data.materials.new('low');lm.use_nodes=True;me.materials.append(lm);return L
def bake(objs,size,ao=.012,gam=.75,high=None):
    """하나로 합치고 펼쳐서 굽는다"""
    s=bpy.context.scene;bpy.ops.object.select_all(action='DESELECT');sl=[]
    for i,o in enumerate(objs):
        o.select_set(True);a=o.data.attributes.new('pid','INT','FACE');a.data.foreach_set('value',np.full(len(o.data.polygons),o.get('pid',0),'i4'))
    bpy.context.view_layer.objects.active=objs[0]
    if len(objs)>1: bpy.ops.object.join()
    O=bpy.context.view_layer.objects.active;me=O.data;[me.uv_layers.remove(u) for u in list(me.uv_layers)[1:]];me.uv_layers.new(name='bk');me.uv_layers.active=me.uv_layers['bk'];me.uv_layers['bk'].active_render=True
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(62),island_margin=2.2/size,area_weight=.2);bpy.ops.object.mode_set(mode='OBJECT')
    for q in bpy.data.objects:
        if q!=O and not (high and q in high): q.hide_render=True
    img=bpy.data.images.new('bk',size,size,float_buffer=True,is_data=True);mats=[m for m in me.materials if m] if not high else list({m for h in high for m in h.data.materials if m});B={}
    if high: t=me.materials[0].node_tree;n=t.nodes.new('ShaderNodeTexImage');n.image=img;t.nodes.active=n;[h.select_set(True) for h in high];O.select_set(True);bpy.context.view_layer.objects.active=O
    kw=dict(use_selected_to_active=True,cage_extrusion=.0016,max_ray_distance=.0045) if high else {}
    for m in mats:
        t=m.node_tree;n=t.nodes.new('ShaderNodeTexImage');n.image=img;t.nodes.active=n;out=[x for x in t.nodes if x.type=='OUTPUT_MATERIAL'][0];b=[x for x in t.nodes if x.type=='BSDF_PRINCIPLED'][0];B[m.name]=(t,out,b,out.inputs[0].links[0].from_socket if out.inputs[0].links else None)
    s.render.engine='CYCLES';s.cycles.use_denoising=False;s.render.bake.margin=max(4,size//128);px=lambda:np.array(img.pixels[:],'f4').reshape(size,size,4)[...,:3].copy()
    def run(sock,smp,mul=None):
        for t,out,b,_ in B.values():
            e=t.nodes.new('ShaderNodeEmission');v=b.inputs[sock]
            if v.links: t.links.new(v.links[0].from_socket,e.inputs[0])
            elif sock=='Roughness': e.inputs[0].default_value=(v.default_value,)*3+(1,)
            else: e.inputs[0].default_value=v.default_value
            if mul:
                a=t.nodes.new('ShaderNodeAmbientOcclusion');a.inputs['Distance'].default_value=ao;a.samples=6;t.links.new(a.outputs['AO'],e.inputs[1])
            t.links.new(e.outputs[0],out.inputs[0])
        s.cycles.samples=smp;bpy.ops.object.bake(type='EMIT',**kw);return px()
    aoimg=None
    col=run('Base Color',1);
    for t,out,b,_ in B.values():
        e=t.nodes.new('ShaderNodeEmission');a=t.nodes.new('ShaderNodeAmbientOcclusion');a.inputs['Distance'].default_value=ao;a.samples=8;t.links.new(a.outputs['AO'],e.inputs[0]);t.links.new(e.outputs[0],out.inputs[0])
    s.cycles.samples=5;bpy.ops.object.bake(type='EMIT',**kw);A=np.clip(px()[...,:1],0,1);rough=run('Roughness',1)
    for t,out,b,k in B.values(): t.links.new(b.outputs[0],out.inputs[0])
    s.cycles.samples=2;s.render.bake.normal_space='TANGENT';bpy.ops.object.bake(type='NORMAL',**kw);nr=px()
    # 그늘은 색을 살려 따뜻하게 어두워진다
    k=.30+.70*A**gam;col=col*np.concatenate([k**.80,k,k**1.12],-1)
    srgb=np.where(col<=.0031308,col*12.92,1.055*np.clip(col,1e-6,None)**(1/2.4)-.055);nr[...,2]=rough[...,0]
    me.calc_loop_triangles();T=me.loop_triangles;nt=len(T);li=np.empty(nt*3,'i4');T.foreach_get('loops',li);vi=np.empty(nt*3,'i4');T.foreach_get('vertices',vi);pi=np.empty(nt,'i4');T.foreach_get('polygon_index',pi);co=np.empty(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',co);co=co.reshape(-1,3);no=np.empty(len(me.loops)*3,'f4');me.corner_normals.foreach_get('vector',no);no=no.reshape(-1,3);uv=np.empty(len(me.loops)*2,'f4');me.uv_layers['bk'].data.foreach_get('uv',uv);uv=uv.reshape(-1,2);pid=np.empty(len(me.polygons),'i4');me.attributes['pid'].data.foreach_get('value',pid)
    to8=lambda a:(np.clip(a[::-1],0,1)*255+.5).astype('u1');return dict(p=co[vi],n=no[li],uv=uv[li],pid=np.repeat(pid[pi],3),col=to8(srgb),nor=to8(nr),size=size)
def export(name,tiles,names,q=86):
    """tiles: 구운 조각들. 정사각 타일을 한 장에 모으고 부품별로 번호를 잇는다"""
    S=sorted(range(len(tiles)),key=lambda i:-tiles[i]['size']);W=max(t['size'] for t in tiles);tot=sum(t['size']**2 for t in tiles)
    while W*W<tot: W+=256
    while True: # 큰 것부터 줄지어 놓는다
        x=y=h=0;pos={};ok=True
        for i in S:
            z=tiles[i]['size']
            if x+z>W: x=0;y+=h;h=0
            pos[i]=(x,y);x+=z;h=max(h,z)
        if y+h<=max(W,1): break
        if y+h<=W*1.5: break
        W+=256
    H=y+h;C=Image.new('RGB',(W,H),(128,110,90));N=Image.new('RGB',(W,H),(128,128,160));P=[];Nn=[];U=[];PI=[];b0=0
    for i,t in enumerate(tiles):
        x,y=pos[i];z=t['size'];C.paste(Image.fromarray(t['col']),(x,y));N.paste(Image.fromarray(t['nor']),(x,y));u=t['uv'].copy();u[:,0]=(x+u[:,0]*z)/W;u[:,1]=(y+(1-u[:,1])*z)/H;P.append(t['p']);Nn.append(t['n']);U.append(u);PI.append(t['pid']+t.get('base',0))
    P=np.concatenate(P);Nn=np.concatenate(Nn);U=np.concatenate(U);PI=np.concatenate(PI);s=float(np.abs(P).max());P=np.stack([P[:,0],P[:,2],-P[:,1]],1);Nn=np.stack([Nn[:,0],Nn[:,2],-Nn[:,1]],1)
    V=np.zeros(len(P),dtype=[('p','<i2',3),('n','i1',3),('g','u1'),('u','<u2',2)]);V['p']=np.round(P/s*32767);V['n']=np.round(Nn*127);V['u']=np.round(np.clip(U,0,1)*65535);V['g']=PI
    uq,ix=np.unique(V,return_inverse=True);ix=ix.reshape(-1);parts=[];I=[];o=0
    for k,nm in enumerate(names):
        w=ix[np.repeat(PI.reshape(-1,3)[:,0]==k,3)];q0=uq['p'][w]/32767*s if len(w) else np.zeros((1,3));I.append(w);parts.append(dict(n=nm,o=o,c=int(len(w)),lo=[round(float(x),5) for x in q0.min(0)],hi=[round(float(x),5) for x in q0.max(0)]));o+=len(w)
    I=np.concatenate(I);w32=len(uq)>65535;blob=uq['p'].astype('<i2').tobytes()+uq['u'].astype('<u2').tobytes();blob+=b'\0'*((-len(blob))%4);io=len(blob);blob+=I.astype('<u4' if w32 else '<u2').tobytes();no=len(blob);blob+=uq['n'].tobytes()
    json.dump(dict(v=len(uq),i=io,t=len(I),n=no,w=int(w32),s=s,parts=parts,z=1,b=base64.b64encode(__import__('zlib').compress(blob,9)).decode()),open(OUT+name+'.json','w'),separators=(',',':'));C.save(OUT+name+'_c.webp',quality=q,method=6);N.save(OUT+name+'_n.webp',quality=q,method=6)
    print('OK',name,'v',len(uq),'t',len(I)//3,'tex',W,H,[os.path.getsize(OUT+name+e)//1024 for e in('.json','_c.webp','_n.webp')],flush=True)
def fresh(E=0): lib.R.seed(7);lib.reset();foods.E=E
def drop(*mt):
    for o in visible():
        if any(m and m.name.split('.')[0] in mt for m in o.data.materials): o.hide_render=True
def solid(obs): return [o for o in obs if not trans(o)]
def states(fn,n,tri,size,size1=None,ao=.012,first=0):
    """한 입씩 베어 문 모습마다 하나씩"""
    T=[]
    for e in range(first,n): fresh(e);fn(e);L=flat(solid(visible()),tri if e==first else tri*.75);fixmats();t=bake(L,size if e==first else (size1 or size),ao);t['base']=e-first;T.append(t)
    return T
def units(fn,n,tri,size,ao=.012):
    """그릇(0)과, 하나씩 집어 갈 알맹이(1..n)"""
    S=[]
    for e in range(1,n+1): fresh(e);fn();S.append({sig(o) for o in visible()})
    fresh(0);fn();V=solid(visible());g=[]
    for o in V:
        k=sig(o);p=0
        for e in range(n):
            if k not in S[e]: p=e+1;break
        g.append(p)
    print('  units',[g.count(i) for i in range(n+1)],flush=True);L=[]
    for p in range(n+1):
        ob=[o for o,q in zip(V,g) if q==p]
        if ob:
            for q in flat(ob,tri[0] if p==0 else tri[1]): q['pid']=p;L.append(q)
    fixmats();return bake(L,size,ao)
