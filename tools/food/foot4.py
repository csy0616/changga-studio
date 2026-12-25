# 발: 뼈와 힘줄이 드러나는 모형. 복사뼈, 아킬레스건, 발등 힘줄, 발가락 마디와 주름, 발바닥 살을 새기고 살결을 굽는다
import sys,os
src=open(__import__('os').path.join(__import__('os').path.dirname(__file__),'foot3d.py')).read();src=src[:src.index("v,f,_,_=measure")]
# 발가락: 마디마다 굵기가 달라지게
i=src.index("T=[((-.0225");j=src.index("TT=None");src=src[:i]+"""T=[((-.0225,.0165,.100),(-.0228,.0158,.1255),(-.0205,.0112,.1475),.0122,.0108,.0114),((-.0015,.0160,.104),(.0008,.0190,.1290),(.0024,.0082,.1500),.0084,.0075,.0079),((.0135,.0150,.099),(.0166,.0180,.1210),(.0186,.0078,.1405),.0079,.0069,.0073),((.0265,.0138,.091),(.0303,.0164,.1100),(.0330,.0074,.1285),.0075,.0065,.0069),((.0375,.0126,.079),(.0421,.0146,.0950),(.0450,.0070,.1110),.0072,.0062,.0067)]
"""+src[j:]
src=src.replace("t=sm(t,el((b[0],b[1],b[2]),(r2*1.06,r2*.90,r2*1.12)),.004)","t=sm(t,el((b[0],b[1],b[2]),(r2*1.06,r2*.86,r2*1.14)),.003);t=sm(t,el((m[0],m[1]+r1*.42,m[2]),(r1*.86,r1*.72,r1*.80)),.0030)").replace("D=sm(D,el((-.0275,.080,-.032),(.0075,.0115,.0115)),.012)","D=sm(D,el((-.0288,.082,-.030),(.0086,.0120,.0125)),.009)").replace("D=sm(D,el((.0275,.073,-.040),(.0075,.0115,.0110)),.012)","D=sm(D,el((.0290,.074,-.040),(.0084,.0125,.0112)),.009)")
src=src.replace("D=sm(D,TT,.0075)","""D=sm(D,cap((.000,.175,-.066),(.001,.040,-.0735),.0055,.0100),.016) # 아킬레스건
for s_ in(-1,1): D=-sm(-D,np.sqrt(((X-s_*.030)/.55)**2+((Y-.098)/1.9)**2+((Z+.058)/.75)**2)-.0095,.012) # 복사뼈 뒤로 오목한 골
for (a,m,b,r0,r1,r2),w in zip(T,(.0030,.0021,.0020,.0018,.0015)): # 발등을 타고 부챗살로 퍼지는 힘줄
    k=np.array([-.004+a[0]*.25,.0800,-.012]);q=(np.array(a)*.62+k*.38);yy=.0425-.0005*0;mid=(q[0],.0535-abs(q[0])*.22,q[2]);D=sm(D,cap(mid,(a[0],a[1]+r0*.62,a[2]),w*.9,w),.0055);D=sm(D,cap(tuple(k),mid,w*1.1,w*.9),.0070)
D=sm(D,TT,.0060)""")
exec(src)
from hand5 import *
import bake3d
from scipy.spatial import cKDTree
lib.reset();v,f,_,_=measure.marching_cubes(D,0,spacing=(S,)*3);v=v+lo;me=bpy.data.meshes.new('f');me.from_pydata([tuple(map(float,p)) for p in v],[],[tuple(int(i) for i in t[::-1]) for t in f]);o=bpy.data.objects.new('f',me);bpy.context.scene.collection.objects.link(o);s=o.modifiers.new('s','SMOOTH');s.factor=.5;s.iterations=5;m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,34000/len(f));bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();e=bpy.data.meshes.new_from_object(o.evaluated_get(dg));o.hide_render=True;V=np.array([q.co for q in e.vertices]);fc=[tuple(p.vertices) for p in e.polygons]
c=sum(np.dot(V[a],np.cross(V[b],V[c_])) for a,b,c_ in fc);fc=[t[::-1] for t in fc] if c<0 else fc
n=norms(V,[(*t,t[2]) for t in fc]);NV=len(V);names=['t%d'%i for i in range(5)];Q={};Dd={}
for k,(a,mm,b,r0,r1,r2) in zip(names,T):
    a,mm,b=map(np.array,(a,mm,b));d=b-mm;d=d/np.linalg.norm(d);tip=b+d*r2*.55;Q[k]=[a,mm,b,tip];up=np.array([0,1.,0]) if k!='t0' else np.array([.10,1.,0]);up=up-d*(up@d);up/=np.linalg.norm(up);Dd[k]=(d,up,np.cross(d,up))
red=np.zeros(NV);cr=np.zeros(NV);sj=np.full(NV,.05);dors=np.clip(n[:,1]*.5+.5,0,1);dd=np.zeros(NV);g3=lambda p,r:np.exp(-(np.linalg.norm(V-np.array(p),axis=1)/r)**2)
tree=[np.stack([np.array(a)+(np.array(b)-np.array(a))*t for t in np.linspace(0,1,12)] ) for a,m_,b,*_ in T];dist=np.stack([cKDTree(t).query(V)[0] for t in tree],1);own=dist.argmin(1)
for i,k in enumerate(names):
    js=Q[k];d,up,sd=Dd[k];on=(own==i)&(V[:,2]>js[0][2]+.004);u=js[1]-js[0];u/=np.linalg.norm(u);dv=np.clip((n@up)*.5+.5,0,1);z=1.25 if i==0 else 1
    for q,w in((js[1],.0),(js[0]+u*(.010 if i else .012),1)): t=(V-q)@(u if w else (js[2]-js[0])/np.linalg.norm(js[2]-js[0]));b_=on&(abs(t)<abs(sj));sj[b_]=t[b_]
    dors[on]=dv[on];red=np.maximum(red,on*.80*np.exp(-(np.linalg.norm(V-js[2],axis=1)/(.0115*z))**2));red=np.maximum(red,on*.62*np.exp(-(np.linalg.norm(V-(js[1]+up*.006),axis=1)/.0062)**2))
for p,r,w in(((.0,.016,-.086),.030,.80),((-.032,.083,-.030),.0135,.55),((.033,.074,-.040),.0125,.55),((-.032,.018,.098),.017,.55),((.042,.014,.070),.014,.50),((.022,.004,.085),.03,.4),((-.018,.004,.09),.03,.4)): red=np.maximum(red,w*g3(p,r))
sole=np.clip(-n[:,1]*1.5-.3,0,1)*(V[:,1]<.03);red=np.maximum(red,sole*.35)
for h,dz in((.094,.0),(.1005,.003)): cr=np.maximum(cr,np.clip(n[:,2]*1.4,0,1)*np.exp(-((V[:,1]-h-.10*np.abs(V[:,0])*6*.2-.0010*np.sin(V[:,0]*300))/.0010)**2)*.55*(abs(V[:,0])<.024)*(V[:,2]>-.03))
for x0 in(-.012,.0,.012): cr=np.maximum(cr,sole*np.exp(-((V[:,0]-x0-.004*np.sin(V[:,2]*60))/.0008)**2)*.5*(V[:,2]<.07)*(V[:,2]>-.03))
N0=[]
b=BVHTree.FromPolygons([tuple(p) for p in V],fc)
for i,k in enumerate(names): # 발톱: 엄지는 넓고 새끼는 작다
    d,up,sd=Dd[k];js=Q[k];z=(1.62,1.02,.95,.88,.74)[i];d=d*np.array([1,.55,1]);d/=np.linalg.norm(d);up=up-d*(up@d);up/=np.linalg.norm(up);sd=np.cross(d,up);h=b.ray_cast(Vector(js[2]+d*.04+up*.001),Vector(-d));end=float((np.array(h[0])-js[2])@d);L=.0098*z;P=[];nu,nv=14,18
    for j in range(nv+1):
        v_=j/nv;t=end-.0032-L+v_*L;ax_=js[2]+d*t-up*.0006*0
        for q in range(nu+1):
            u=q/nu*2-1;lim=(1-max(0,(.20-v_)/.20)**2.4)**.5 if v_<.20 else 1;lim*=1-.42*max(0,(v_-.88)/.12)**2.4;w=T[i][5]*(.80 if i else .86);x=u*lim*w;o_=ax_+sd*x;h=b.ray_cast(Vector(o_+up*.03),Vector(-up),.06);p=np.array(h[0]) if h[0] else o_+up*T[i][5]*.7;P.append(p+up*(.00050*(1-abs(u)**5)-.00016*abs(u)**5+.00018*v_))
    N0.append((k,P,nu,nv));Dd[k]=(d,up,sd)
VV=list(V);FF=list(fc);mi=[0]*len(fc);nvA=[0.]*NV;k0=NV
for k,P,nu,nv in N0:
    o_=len(VV);[VV.append(p) for p in P];nvA+=[(q//(nu+1))/nv for q in range(len(P))];a,b_,c_=VV[o_+8*(nu+1)+7],VV[o_+8*(nu+1)+8],VV[o_+9*(nu+1)+7];flip=np.cross(b_-a,c_-a)@Dd[k][1]<0
    for j in range(nv):
        for i in range(nu): a=o_+j*(nu+1)+i;q=(a,a+1,a+nu+2,a+nu+1);FF.append(q[::-1] if flip else q);mi.append(1)
VV=np.array(VV);z=lambda a,q=0.:np.concatenate([a,np.full(len(VV)-NV,q)]);R3=lambda p:np.stack([p[:,0],-p[:,2],p[:,1]],1)
me=mesh([tuple(p) for p in R3(VV)],FF);h=obj(me,None,'foot');me.materials.append(skinmat().m);nm=nailmat();[r for r in nm.t.nodes if r.type=='VALTORGB'][0].color_ramp.elements[5].position=.955;[r for r in nm.t.nodes if r.type=='VALTORGB'][0].color_ramp.elements[4].position=.93;me.materials.append(nm.m);me.polygons.foreach_set('material_index',mi)
for nme,a in(('red',z(red)),('crv',z(cr)),('sj',z(sj,.05)),('dors',z(dors,.5)),('nv',np.array(nvA))): t=me.attributes.new(nme,'FLOAT','POINT');t.data.foreach_set('value',a.astype('f4'))
print('verts',len(VV),flush=True)
if sys.argv[1]=='look':
    for i,(yaw,p) in enumerate(((25,0),(200,0),(110,0))):
        q=h.copy();link(q);q.matrix_world=Matrix.Translation((i*.24,0,0))@Matrix.Rotation(math.radians(yaw),4,'Z')
    h.hide_render=True;lib.shoot('out/n_foot.png',frame=([-.12,-.05,-.01],[.60,.05,.22]),res=1500,samples=22,pitch=26,yaw=0,shadow=False)
else:
    me.uv_layers.new(name='src');a=me.attributes.new('oc','FLOAT_VECTOR','POINT');a.data.foreach_set('vector',R3(VV).astype('f4').ravel());bake3d.fixmats();o.hide_render=True;t=bake3d.bake([h],1536,.012,.55);bake3d.export('foot',[t],['foot'],88)
