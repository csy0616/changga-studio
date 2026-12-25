# 발과 종아리: 거리장으로 빚은 한 덩어리 모형. x+ 새끼발가락 쪽, y 위, z 발끝. hand.json과 같은 형식으로 foot.json에 담는다
import sys;sys.path.insert(0,__import__('os').path.dirname(__file__))
import numpy as np,json,base64,bpy
from skimage import measure
from mathutils.bvhtree import BVHTree
from mathutils import Vector
S=.0011;lo=np.array([-.062,-.004,-.112]);hi=np.array([.066,.436,.170]);ax=[np.arange(a,b,S,'f4') for a,b in zip(lo,hi)];X,Y,Z=np.meshgrid(*ax,indexing='ij',sparse=True)
def sm(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def el(c,r): q=np.sqrt(((X-c[0])/r[0])**2+((Y-c[1])/r[1])**2+((Z-c[2])/r[2])**2);return (q-1)*min(r)
def cap(a,b,ra,rb,sx=1,sy=1):
    a=np.array(a);b=np.array(b);d=b-a;t=np.clip(((X-a[0])*d[0]+(Y-a[1])*d[1]+(Z-a[2])*d[2])/(d@d),0,1);return np.sqrt(((X-a[0]-t*d[0])/sx)**2+((Y-a[1]-t*d[1])/sy)**2+(Z-a[2]-t*d[2])**2)-(ra+(rb-ra)*t)
D=el((.001,.030,-.052),(.0265,.030,.034))
D=sm(D,cap((.001,.066,-.030),(.000,.030,.062),.0275,.0195,1.12),.022)
D=sm(D,cap((-.012,.026,.055),(-.017,.0185,.100),.020,.0165,1.2),.018)
D=sm(D,cap((.018,.020,.030),(.021,.0150,.084),.0165,.0135,1.3),.018)
D=sm(D,cap((.020,.016,-.030),(.026,.013,.050),.0135,.0125),.016)
k=np.array([(-.030,-.014,.022)])[0];c=np.sqrt((X-k[0])**2+((Y-k[1])*1.0)**2+((Z-k[2])*.62)**2)-.030;D=-sm(-D,c,.012)
# 종아리와 발목
leg=None;P=[(.078,-.036,.0285,.0270),(.105,-.038,.0262,.0262),(.150,-.041,.0275,.0290),(.205,-.047,.0345,.0385),(.262,-.052,.0420,.0475),(.315,-.050,.0445,.0490),(.370,-.045,.0430,.0460),(.450,-.040,.0465,.0490)]
ys=ax[1];zc=np.interp(ys,[p[0] for p in P],[p[1] for p in P]);rx=np.interp(ys,[p[0] for p in P],[p[2] for p in P]);rz=np.interp(ys,[p[0] for p in P],[p[3] for p in P])
from scipy.ndimage import gaussian_filter1d as G
zc,rx,rz=[G(q,14,mode='nearest')[None,:,None].astype('f4') for q in(zc,rx,rz)];L=(np.sqrt((X/rx)**2+((Z-zc)/rz)**2)-1)*np.minimum(rx,rz);L=np.maximum(L,.074-Y)
D=sm(D,L,.024);D=sm(D,el((-.0275,.080,-.032),(.0075,.0115,.0115)),.012);D=sm(D,el((.0275,.073,-.040),(.0075,.0115,.0110)),.012)
D=sm(D,cap((-.002,.300,-.004),(-.002,.12,-.013),.007,.006),.026) # 정강이
# 발가락: 마디가 있고 끝이 둥글다
T=[((-.0225,.0160,.103),(-.0225,.0150,.128),(-.0205,.0118,.1470),.0124,.0112,.0116),((-.0015,.0150,.106),(.0008,.0168,.130),(.0022,.0092,.1500),.0085,.0078,.0082),((.0135,.0140,.101),(.0165,.0160,.122),(.0184,.0086,.1405),.0080,.0072,.0076),((.0265,.0130,.093),(.0302,.0146,.111),(.0328,.0080,.1285),.0076,.0068,.0072),((.0375,.0120,.081),(.0420,.0130,.096),(.0448,.0076,.1110),.0073,.0065,.0070)]
TT=None
for a,m,b,r0,r1,r2 in T:
    t=sm(cap(a,m,r0,r1),cap(m,b,r1,r2,1.06,.92),.004);t=sm(t,el((b[0],b[1],b[2]),(r2*1.06,r2*.90,r2*1.12)),.004);TT=t if TT is None else sm(TT,t,.0009)
D=sm(D,TT,.0075);D=np.maximum(D,-(Y-.0000)-.0)
v,f,_,_=measure.marching_cubes(D,0,spacing=(S,)*3);v=v+lo
bpy.ops.wm.read_factory_settings(use_empty=True);me=bpy.data.meshes.new('f');me.from_pydata([tuple(map(float,p)) for p in v],[],[tuple(int(i) for i in t[::-1]) for t in f]);o=bpy.data.objects.new('f',me);bpy.context.scene.collection.objects.link(o)
s=o.modifiers.new('s','SMOOTH');s.factor=.5;s.iterations=6;g=o.vertex_groups.new(name='t');[g.add([i],max(.0,min(1,1-(p[2]-.07)/.05))*.8+.2,'REPLACE') for i,p in enumerate(v)]
m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,26000/len(f));m.vertex_group='t';m.vertex_group_factor=.0;bpy.context.view_layer.update();e=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));e.calc_loop_triangles()
V=np.array([q.co for q in e.vertices],'f4');N=np.array([q.normal for q in e.vertices],'f4');F=np.array([t.vertices for t in e.loop_triangles],'u2');vol=np.einsum('ij,ij->i',V[F[:,0]],np.cross(V[F[:,1]],V[F[:,2]])).sum();print('vol',vol)
if vol<0: F=F[:,::-1];N=-N
b=BVHTree.FromPolygons([tuple(map(float,q)) for q in V],[tuple(int(i) for i in t) for t in F]);rs=np.random.RandomState(1);R=rs.normal(size=(36,3));R/=np.linalg.norm(R,axis=1)[:,None];ao=[]
for p,n in zip(V,N):
    c=k=0
    for d in R:
        w=float(d@n)
        if w<0: d=-d;w=-w
        c+=w;q=b.ray_cast(Vector(map(float,p+n*.0006)),Vector(map(float,d)),.025);k+=w*(1 if q[0] is None else min(1,q[3]/.025))
    ao.append(k/c)
sc=float(np.abs(V).max());B=(V/sc*32767).astype('<i2').tobytes()+(N*127).astype('i1').tobytes()+(np.array(ao)*255).astype('u1').tobytes();B+=b'\0'*(len(B)%2);io=len(B);B+=F.astype('<u2').tobytes()
nails=[]
for (a,mm,bb,r0,r1,r2) in T: # 발톱 자리: 발가락 끝 윗면
    z=bb[2]+r2*.42;h=b.ray_cast(Vector((bb[0],.06,z)),Vector((0,-1,0)));nails.append([round(x,4) for x in (*h[0],*h[1],r2)])
json.dump(dict(n=len(V),i=io,t=len(F)*3,s=sc,nails=nails,b64=base64.b64encode(B).decode()),open('foot.json','w'));print(len(V),len(F),len(B),nails)
