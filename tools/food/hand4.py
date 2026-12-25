# 손: 관절이 있는 손 모형(WebXR 표준 예제, MIT)을 물건에 맞춰 감아 쥐게 하고, 살결·손톱·혈색을 입힌다
import lib,bpy,math,sys,numpy as np,time
from lib import *
from scipy.optimize import minimize
from mathutils.bvhtree import BVHTree
F=['index-finger','middle-finger','ring-finger','pinky-finger'];SEG=['phalanx-proximal','phalanx-intermediate','phalanx-distal','tip'];RAD=[.0098,.0084,.0076,.0070]
def load():
    bpy.ops.import_scene.gltf(filepath='webxr-input-profiles-assets/dist/profiles/generic-hand/right.glb');o=[x for x in bpy.data.objects if x.name.startswith('r_hand')][0];ar=[x for x in bpy.data.objects if x.type=='ARMATURE'][0];J={b.name:np.array(ar.matrix_world@b.head_local) for b in ar.data.bones}
    me=o.data;M=o.matrix_world;V=np.array([M@v.co for v in me.vertices]);fc=[tuple(p.vertices) for p in me.polygons];gn=[g.name for g in o.vertex_groups];W=np.zeros((len(V),len(gn)))
    for i,v in enumerate(me.vertices):
        for g in v.groups: W[i,g.group]=g.weight
    [bpy.data.objects.remove(x) for x in list(bpy.data.objects)];return V,fc,W/W.sum(1,keepdims=True),gn,J
def rot(ax,a):
    ax=np.asarray(ax,float);ax=ax/np.linalg.norm(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+math.sin(a)*K+(1-math.cos(a))*K@K
def fk(J,ang,thumb):
    """관절 각도 → 관절마다의 (회전, 옮긴 자리). 손바닥은 -x, 손끝은 -z, 엄지는 +y"""
    T={}
    for f,(sp,a,b,c) in zip(F,ang):
        js=[J[f+'-'+s] for s in SEG];d=js[1]-js[0];d/=np.linalg.norm(d);n=np.array([-1.,0,0]);ax=np.cross(d,n);R0=rot([1,0,0],sp)@rot(ax,a);p0=js[0];T[f+'-phalanx-proximal']=(R0,p0,p0);p1=p0+R0@(js[1]-js[0]);R1=R0@rot(ax,b);T[f+'-phalanx-intermediate']=(R1,js[1],p1);p2=p1+R1@(js[2]-js[1]);R2=R1@rot(ax,c);T[f+'-phalanx-distal']=(R2,js[2],p2);T[f+'-tip']=(R2,js[3],p2+R2@(js[3]-js[2]))
    js=[J['thumb-'+s] for s in('metacarpal','phalanx-proximal','phalanx-distal','tip')];u,v,w,b,c=thumb;R0=rot([0,1,0],u)@rot([1,0,0],v)@rot(js[1]-js[0],w);T['thumb-metacarpal']=(R0,js[0],js[0]);p1=js[0]+R0@(js[1]-js[0]);d=js[2]-js[1];d/=np.linalg.norm(d);ax=np.cross(d,np.array([-.75,-.55,-.25]));ax=np.cross(np.cross(d,np.array([-.35,-.9,.1])),d);ax=np.cross(d,ax);R1=R0@rot(ax,b);T['thumb-phalanx-proximal']=(R1,js[1],p1);p2=p1+R1@(js[2]-js[1]);R2=R1@rot(ax,c);T['thumb-phalanx-distal']=(R2,js[2],p2);T['thumb-tip']=(R2,js[3],p2+R2@(js[3]-js[2]));return T
def grasp(J,r,cx,cz,tilt=0.,taper=0.,pinch=0,az=1.95,ty=.030):
    """반지름 r인 기둥(축은 y, 살짝 기울 수 있음)에 손가락이 닿을 때까지 오므린다"""
    def dist(P): y=P[...,1]-.0;return np.hypot(P[...,0]-cx-y*tilt,P[...,2]-cz)-(r+taper*y)
    A=[]
    for k,f in enumerate(F):
        js=[J[f+'-'+s] for s in SEG]
        def pts(x):
            T=fk(J,[(x[3],x[0],x[1],x[2])]*4,(0,0,0,0,0));p=[T[f+'-'+s][2] for s in SEG];return p
        def cost(x):
            p=pts(x);c=0
            for i in range(3):
                q=np.array([p[i]+(p[i+1]-p[i])*t for t in(.25,.5,.75,1.)]);d=dist(q)-RAD[i+1]*1.0;c+=np.sum(np.where(d<0,(d*900)**2,(d*110)**2*(1.6 if i==2 else .5)))
            return c+.25*(x[2]-.62*x[1])**2*10+.6*(x[0]-.75*x[1])**2+8*x[3]**2+60*np.sum(np.clip(-np.array(x[:3]),0,None)**2)+60*max(0,x[0]-1.5)**2+80*max(0,x[1]-1.75)**2+80*max(0,x[2]-1.2)**2
        best=min((minimize(cost,x0,method='Nelder-Mead',options=dict(maxiter=900)) for x0 in([.4,.6,.35,0],[.9,1.1,.6,0])),key=lambda q:q.fun);A.append((best.x[3],*best.x[:3]))
    def tp(x): T=fk(J,A,x);return [T['thumb-'+s][2] for s in('metacarpal','phalanx-proximal','phalanx-distal','tip')]
    def ct(x):
        p=tp(x);c=0
        for i in(1,2):
            q=np.array([p[i]+(p[i+1]-p[i])*t for t in(.3,.65,1.)]);d=dist(q)-(.0105 if i==1 else .0090);c+=np.sum(np.where(d<0,(d*900)**2,(d*140)**2))
        tip=p[3];th=math.atan2(tip[2]-cz,tip[0]-cx);c+=7*(math.atan2(math.sin(th-az),math.cos(th-az)))**2+(max(0,abs(tip[1]-ty)-.006)*160)**2;return c+.5*x[2]**2+.35*x[1]**2+.8*(x[3]-.25)**2+.8*(x[4]-.35)**2+.15*x[0]**2+50*max(0,abs(x[0])-1.25)**2+50*max(0,-x[3]-.1)**2+60*max(0,x[3]-.62)**2+50*max(0,-x[4])**2+60*max(0,x[4]-.58)**2+40*max(0,abs(x[2])-.8)**2+50*max(0,abs(x[1])-.7)**2
    t=min((minimize(ct,x0,method='Nelder-Mead',options=dict(maxiter=2500)) for x0 in([1.2,.3,-.6,.5,.6],[1.0,-.2,-.8,.5,.6],[.7,.2,-.3,.4,.5],[-.5,0,0,.2,.3],[-1.,.2,.3,.2,.3],[.4,0,0,.2,.3],[-.8,-.3,-.3,.3,.5])),key=lambda q:q.fun);return A,t.x,t.fun
def skin(V,W,gn,T):
    out=np.zeros_like(V)
    for i,g in enumerate(gn):
        R,a,b=T.get(g,(np.eye(3),np.zeros(3),np.zeros(3)));out+=W[:,i:i+1]*((V-a)@R.T+b)
    return out
def fine(V,fc,W,lv=2):
    """매끈하게 나누고 가중치도 함께 나눈다"""
    me=bpy.data.meshes.new('h');me.from_pydata([tuple(v) for v in V],[],fc);import bmesh;bm=bmesh.new();bm.from_mesh(me);dl=[bm.verts.layers.float.new('w%d'%i) for i in range(W.shape[1])]
    for i,v in enumerate(bm.verts):
        for k,l in enumerate(dl): v[l]=W[i,k]
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6);bmesh.ops.join_triangles(bm,faces=bm.faces,angle_face_threshold=.7,angle_shape_threshold=.7);bm.to_mesh(me);bm.free();o=obj(me,None,'s');mod(o,'SUBSURF',levels=lv,render_levels=lv);bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();e=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg);V2=np.array([v.co for v in e.vertices]);W2=np.stack([np.array([a.value for a in e.attributes['w%d'%i].data]) for i in range(W.shape[1])],1);f2=[tuple(p.vertices) for p in e.polygons];bpy.data.objects.remove(o);return V2,f2,W2/W2.sum(1,keepdims=True)
if __name__=='__main__':
    lib.reset();V,fc,W,gn,J=load();print(len(V),len(fc),gn);print('palm x at center',V[(abs(V[:,2]+.0)<.01)&(abs(V[:,1]+.01)<.01)][:,0].min())
    V,fc,W=fine(V,fc,W);print(len(V));m=Mat('sk',col='#efc0a4',rough=.45,sss=.25,sr=(.004,.0015,.0008),ss=1);S=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
    A,t,c=grasp(J,.031,-.026,-.030);print(np.round(A,2),np.round(t,2),c)
    P=[('rest',V),('grip',skin(V,W,gn,fk(J,A,t)))]
    for k,(n,q) in enumerate(P):
        o=obj(mesh([tuple(v) for v in q],fc),m,n);o.matrix_world=Matrix.Translation((k*.22,0,0))@S
        if k: c=Mat('cy',col='#8fb8d8',rough=.2);z=obj(lathe([(0,-.05),(.031,-.05),(.031,.075),(0,.075)],60),c,'c');z.matrix_world=Matrix.Translation((k*.22-.026,.030,0))
    lib.shoot('out/n_hand.png',res=900,samples=20,pitch=14,yaw=-16,shadow=False)
    from PIL import Image
