import sys,json,base64,os
from hand4 import *
import bake3d
from PIL import Image
R=lib.R
NVS=[];FFS=[]
def build():
    V,fc,W,gn,J=load()
    # 손목 끝을 열고 팔뚝을 이어 붙인다
    z1=V[:,2].max();cap=set(np.where(V[:,2]>z1-.0035)[0]);fc=[f for f in fc if not all(i in cap for i in f)]
    import bmesh;me=bpy.data.meshes.new('t');me.from_pydata([tuple(v) for v in V],[],fc);bm=bmesh.new();bm.from_mesh(me);ly=[bm.verts.layers.float.new('w%d'%i) for i in range(W.shape[1])];bm.verts.ensure_lookup_table()
    for i,v in enumerate(bm.verts):
        for k,l in enumerate(ly): v[l]=W[i,k]
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6);[bm.verts.remove(v) for v in [v for v in bm.verts if not v.link_faces]]
    E=[e for e in bm.edges if e.is_boundary];c0=sum((v.co for e in E for v in e.verts),Vector())/(2*len(E));wi=gn.index('wrist');print('bound',len(E),c0)
    dz=[.010,.012,.016,.022,.030,.040,.050,.060];sx=[1.0,1.0,1.03,1.07,1.12,1.18,1.24,1.30];zz=0
    for a,s in zip(dz,sx):
        g=bmesh.ops.extrude_edge_only(bm,edges=E);nv=[x for x in g['geom'] if isinstance(x,bmesh.types.BMVert)];E=[x for x in g['geom'] if isinstance(x,bmesh.types.BMEdge)];zz+=a
        for v in nv:
            if zz<=.0101: v['b']=0 if 0 else None if 0 else 0 if 0 else 0 if False else 0 if False else 0
        break
    bm.free();return V,fc,W,gn,J
def build2():
    V,fc,W,gn,J=load();z1=V[:,2].max();from collections import Counter
    # 겹친 점 합치기
    key={};mp=np.zeros(len(V),int);U=[]
    for i,v in enumerate(V):
        k=tuple(np.round(v,5));mp[i]=key.setdefault(k,len(U))
        if mp[i]==len(U): U.append(i)
    V=V[U];W=W[U];fc=[tuple(mp[i] for i in f) for f in fc];fc=[f for f in fc if len(set(f))==len(f)];nz=[np.cross(V[f[1]]-V[f[0]],V[f[2]]-V[f[0]]) for f in fc];fc=[f for f,n in zip(fc,nz) if not (n[2]/(np.linalg.norm(n)+1e-15)>.72 and V[list(f),2].mean()>z1-.012)];C=Counter()
    for f in fc:
        for a,b in zip(f,f[1:]+f[:1]): C[(min(a,b),max(a,b))]+=1
    ed=[(a,b) for f in fc for a,b in zip(f,f[1:]+f[:1]) if C[(min(a,b),max(a,b))]==1];nx=dict((b,a) for a,b in ed);best=[]
    left=set(nx)
    while left:
        s=next(iter(left));r=[s];left.discard(s);q=nx[s]
        while q!=s and q in left: r.append(q);left.discard(q);q=nx[q]
        if len(r)>len(best): best=r
    ring=best;c=V[ring].mean(0);print('ring',len(ring),np.round(c,3));V=list(V);W=list(W);w0=np.zeros(len(gn));w0[gn.index('wrist')]=1;prev=ring;cum=0
    base=[V[i]-c for i in ring];ang=[math.atan2(b[1],b[0]) for b in base]
    for a,s in zip([.012,.016,.024,.034,.046,.056,.064],[.97,.96,.98,1.02,1.07,1.12,1.16]):
        cum+=a;cur=[];k=min(1,cum/.12)
        for b,t in zip(base,ang): e=np.array([math.cos(t)*.0215,math.sin(t)*.0265,0]);p=(b*(1-k*.8)+e*k*.8)*s;p[2]=b[2]*(1-k)+cum;cur.append(len(V));V.append(c+p);W.append(w0)
        for i in range(len(ring)): j=(i+1)%len(ring);fc.append((prev[i],prev[j],cur[j],cur[i]))
        prev=cur
    return np.array(V),fc,np.array(W),gn,J
def frames(J):
    Q={}
    for f in F: Q[f]=[J[f+'-'+s] for s in SEG]
    Q['thumb']=[J['thumb-'+s] for s in('metacarpal','phalanx-proximal','phalanx-distal','tip')];D={}
    for f,js in Q.items(): d=js[3]-js[2];d/=np.linalg.norm(d);n=np.array([1.,0,0]) if f!='thumb' else np.array([.35,.9,-.1]);n=n-d*(n@d);n/=np.linalg.norm(n);D[f]=(d,n,np.cross(d,n))
    return Q,D
def norms(V,fc):
    n=np.zeros_like(V);T=np.array([t for f in fc for t in((f[0],f[1],f[2]),(f[0],f[2],f[3])) ] if len(fc[0])==4 else fc);c=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]])
    for k in range(3): np.add.at(n,T[:,k],c)
    return n/(np.linalg.norm(n,axis=1)[:,None]+1e-12)
def sculpt(V,fc,W,gn,Q,D,J):
    fc=[f if len(f)==4 else (f[0],f[1],f[2],f[2]) for f in fc];n=norms(V,fc);d=np.zeros(len(V));g=lambda x,s:np.exp(-(x/s)**2)
    for f,js in Q.items():
        ax,dr,sd=D[f];th=f=='thumb';ids=[i for i,q in enumerate(gn) if q.startswith(f) and (th or 'metacarpal' not in q)];on=np.clip((W[:,ids].sum(1)-.35)/.4,0,1);up=np.clip(n@dr,-1,1);dor=np.clip(up,0,1);pal=np.clip(-up,0,1);lat=1-np.abs(up);z=1.15 if th else .86 if f.startswith('pinky') else 1
        for k,(a,b,c,e) in {1:(.00215,.00130,.0015,.0054),2:(.00115,.00070,.0011,.0042)}.items(): # 가운데 마디, 끝 마디
            u=js[k+1]-js[k];u/=np.linalg.norm(u);t=(V-js[k])@u;near=(np.linalg.norm(V-js[k],axis=1)<.018*z)
            d+=on*near*z*(a*g(t-.0004,e)*dor**1.5+b*g(t,e*.95)*lat-c*g(t+.0002,.0013)*pal**.7-.0005*g(t-.0030,.0010)*dor*(k==1)-.0005*g(t+.0034,.0010)*dor*(k==1))
        for k in range(0 if th else 0,3): # 마디 사이: 옆은 잘록하고 바닥은 도톰하다
            m=(js[k]+js[k+1])/2;L=np.linalg.norm(js[k+1]-js[k]);u=(js[k+1]-js[k])/L;t=(V-m)@u;near=np.linalg.norm(V-m,axis=1)<.75*L+.004;d+=on*near*z*g(t,L*.30)*((.0010 if k<2 else .0013)*pal-.00085*lat*(k<2)-.00055*dor*(k<2))
        if not th: # 주먹뼈와 힘줄
            p=js[0]+dr*.0085;d+=.0028*np.exp(-(np.linalg.norm(V-p,axis=1)/.0088)**2)*np.clip(n[:,0],0,1);w=J['wrist']+np.array([.012,0,-.004]);a=w+(p-w)*0;q=p-w;T=np.clip(((V-w)@q)/(q@q),0,1);l=np.linalg.norm((V-(w+q*T[:,None]))[:,1:],axis=1);d+=.00075*g(l,.0024)*np.clip(n[:,0]*1.6-.3,0,1)*np.clip(T*3,0,1)*np.clip((1-T)*6,0,1)
    mc=[Q[f][0] for f in F]
    for a,b in zip(mc[:-1],mc[1:]): p=(a+b)/2+np.array([.009,0,.002]);d-=.0019*np.exp(-(np.linalg.norm(V-p,axis=1)/.0068)**2)*np.clip(n[:,0],0,1) # 주먹뼈 사이 골
    w=J['wrist'];d+=.0030*np.exp(-(np.linalg.norm(V-(w+np.array([.010,-.024,.016])),axis=1)/.0085)**2) # 손목뼈
    d+=.0030*np.exp(-(np.linalg.norm(V-(J['thumb-metacarpal']*.45+J['thumb-phalanx-proximal']*.55+np.array([-.010,-.006,.004])),axis=1)/.016)**2) # 엄지 두덩
    d+=.0018*np.exp(-(np.linalg.norm(V-(J['thumb-phalanx-proximal']+np.array([.006,.008,.002])),axis=1)/.007)**2)
    for y in(-.004,.004): d+=.0004*g(V[:,1]+.010-y*1.0,.0022)*np.clip(-n[:,0]*1.5-.2,0,1)*np.clip((V[:,2]-w[2]+.004)/.01,0,1)*np.clip((w[2]+.06-V[:,2])/.03,0,1) # 손목 안쪽 힘줄
    for _ in range(1): pass
    return V+n*d[:,None]
def nails(V,fc,Q,D):
    b=BVHTree.FromPolygons([tuple(v) for v in V],fc);out=[]
    for f in Q:
        d,n,s=D[f];js=Q[f];tip=js[3];big=1.28 if f=='thumb' else 1.0 if f!='pinky-finger' else .84;P=[];nu,nv=14,18;a0=.0045;L=.0118*big
        # 손끝이 끝나는 곳 찾기
        h=b.ray_cast(Vector(tip+d*.03+n*.0005),Vector(-d));end=float((np.array(h[0])-tip)@d) if h[0] else .008
        for j in range(nv+1):
            v=j/nv;t=end-L+v*(L+.0010);ax=tip+d*min(t,end-.0035)-n*.0004
            for i in range(nu+1):
                u=i/nu*2-1;w=.98-.10*max(0,1-v*4)**2;lim=(1-max(0,(.22-v)/.22)**2.2)**.5 if v<.22 else 1.0;lim*=1-.55*max(0,(v-.86)/.14)**2.2;th=u*.98*lim;r=n*math.cos(th)+s*math.sin(th);h=b.ray_cast(Vector(ax+r*.03),Vector(-r),.05);p=np.array(h[0]) if h[0] else ax+r*.006;l_=np.linalg.norm(p-ax);p=ax+r*min(l_,.0092*(1.25 if f=='thumb' else 1));ov=max(0,t-(end-.0035));q=p+d*(ov) if t>end-.0035 else p
                e=max(abs(u),0);P.append(q+r*(.00042*(1-e**6)-.00012*e**6+(.00015*v)))
        out.append((f,P,nu,nv))
    return out
def skinmat():
    m=Mat('skin',rough=.46,sss=.3,sr=(.004,.0014,.0008),ss=1,coat=.08);A=lambda k:(lambda n:(setattr(n,'attribute_name',k),n.outputs['Fac'])[1])(m.n('ShaderNodeAttribute'))
    n1=m.noise(38,5,.6);n2=m.noise(9,3);fi=m.noise(420,4,.6);red=A('red');cr=A('crv');s=A('sj');dr=A('dors');M=m.math
    base=m.ramp(M('ADD',M('MULTIPLY',n1,.6),M('MULTIPLY',n2,.4)),[(.32,'#e9b190'),(.52,'#f3c3a5'),(.72,'#f8d1b8')]);ve=m.ramp(m.math('ABSOLUTE',m.math('SUBTRACT',m.noise(21,2,.4,None,1.6),.5)),[(.0,1.),(.035,0.)]);base=m.mix(M('MULTIPLY',M('MULTIPLY',ve,m.ramp(dr,[(.80,0.),(.95,1.)])),.12),base,'#a9a79c');c=m.mix(M('MULTIPLY',red,.80),base,'#df7a64')
    # 마디 주름: 손등 쪽은 잔주름 여러 줄, 손바닥 쪽은 또렷한 두 줄
    wob=M('MULTIPLY',M('SUBTRACT',m.noise(260,3),.5),.0011);t=M('ADD',s,wob);g=lambda x,c0,w:M('POWER',2.718,M('MULTIPLY',M('POWER',M('DIVIDE',M('SUBTRACT',x,c0),w),2),-1))
    pal=M('ADD',g(t,-.0009,.00032),g(t,.0010,.00026));dw=M('MULTIPLY',M('ADD',M('MULTIPLY',M('SINE',M('MULTIPLY',t,4300)),.5),.5),g(s,0,.0030));side=m.ramp(dr,[(.36,0.),(.62,1.)]);w=M('ADD',M('MULTIPLY',pal,M('SUBTRACT',1,side)),M('MULTIPLY',M('MULTIPLY',dw,.50),m.ramp(dr,[(.70,0.),(.86,1.)])));w=M('MAXIMUM',w,cr)
    m.to(m.mix(M('MULTIPLY',w,.42),c,'#b0604a'),'Base Color');m.to(m.ramp(M('ADD',fi,M('MULTIPLY',w,.2)),[(.3,.40),(.8,.58)]),'Roughness');m.bump(w,-1.,.00095);v=m.vor(1500);m.bump(v,.30,.00022);m.bump(fi,.22,.0004);return m
def nailmat():
    m=Mat('nail',rough=.13,coat=.8,cr=.06,sss=.3,sr=(.003,.0012,.0010),ss=1);n=m.n('ShaderNodeAttribute');n.attribute_name='nv';m.to(m.ramp(n.outputs['Fac'],[(.0,'#f7ddd2'),(.14,'#f6d3c8'),(.22,'#f0b3a5'),(.80,'#efac9f'),(.885,'#f1b9ad'),(.915,'#fdf3ea'),(1.,'#fffaf3')]),'Base Color');return m
def make():
    lib.reset();V,fc,W,gn,J=build2();V,fc,W=fine(V,fc,W);ex=np.array([1.15 if (g.startswith('thumb') or g=='wrist' or 'metacarpal' in g) else 1.9 for g in gn]);W=W**ex;W/=W.sum(1,keepdims=True);Q,D=frames(J);V=sculpt(V,fc,W,gn,Q,D,J);NV=len(V);N0=nails(V,fc,Q,D);sj=np.full(NV,.05);dors=np.full(NV,.5);red=np.zeros(NV);cr=np.zeros(NV);hand=W@np.arange(len(gn));dom=W.argmax(1)
    for f,js in Q.items():
        d,n,s=D[f];ids=[i for i,g in enumerate(gn) if g.startswith(f) and 'metacarpal' not in g or (f=='thumb' and g.startswith('thumb'))];on=W[:,ids].sum(1)>.5
        for k in range(2 if f=='thumb' else 1,3):
            dd=(js[k+1]-js[k]);dd/=np.linalg.norm(dd);t=(V-js[k])@dd;b=on&(abs(t)<abs(sj))&(np.linalg.norm(V-js[k],axis=1)<.016);sj[b]=t[b]
        ax=np.zeros((NV,3));best=np.full(NV,9.)
        for k in range(3):
            a,b_=js[k],js[k+1];u=np.clip(((V-a)@(b_-a))/((b_-a)@(b_-a)),0,1.3)[:,None];p=a+(b_-a)*u;l=np.linalg.norm(V-p,axis=1);m_=l<best;best[m_]=l[m_];ax[m_]=(V-p)[m_]
        q=(ax@n)/(np.linalg.norm(ax,axis=1)+1e-9);dors[on]=(q*.5+.5)[on];tt=np.exp(-(np.linalg.norm(V-(js[3]-n*.002),axis=1)/.0105)**2);red=np.maximum(red,on*tt*.85)
        for k in(1,2): red=np.maximum(red,on*.62*np.exp(-(np.linalg.norm(V-(js[k]+n*.007),axis=1)/.0062)**2))
        red=np.maximum(red,.82*np.exp(-(np.linalg.norm(V-(js[0]+n*.011),axis=1)/.0085)**2)) if f!='thumb' else red
    palm=(W[:,[i for i,g in enumerate(gn) if 'metacarpal' in g or g=='wrist']].sum(1)>.35);nrm=np.zeros((NV,3))
    for f in fc:
        a=np.cross(V[f[1]]-V[f[0]],V[f[2]]-V[f[0]])
        for i in f: nrm[i]+=a
    nrm/=np.linalg.norm(nrm,axis=1)[:,None]+1e-12;pf=np.clip(-nrm[:,0]*1.6-.2,0,1)*palm;dors[palm]=(nrm[palm,0]*.5+.5);red=np.maximum(red,pf*.30)
    for pl in([(.020,-.022),(.004,-.014),(-.012,-.012),(-.030,-.020),(-.044,-.016)][::1],[(.016,-.008),(.002,.002),(-.014,.012),(-.032,.022)],[(.016,-.010),(.006,.006),(.002,.024),(.004,.042)]):
        P=np.array(pl);q=V[:,1:];dm=np.full(NV,9.)
        for a,b in zip(P[:-1],P[1:]): u=np.clip(((q-a)@(b-a))/((b-a)@(b-a)),0,1)[:,None];dm=np.minimum(dm,np.linalg.norm(q-(a+(b-a)*u),axis=1))
        cr=np.maximum(cr,pf*np.exp(-(dm/.0012)**2)*.50)
    wz=J['wrist'][2]
    for z in(.006,.0115): cr=np.maximum(cr,np.clip(-nrm[:,0]*1.5,0,1)*np.exp(-((V[:,2]-wz-z-.0012*np.sin(V[:,1]*160))/.0009)**2)*.20)
    # 하나의 메시로: 살 + 손톱
    VV=list(V);FF=list(fc);WW=list(W);nvA=[0.]*NV;mi=[0]*len(fc)
    for f,P,nu,nv in N0:
        o=len(VV);w=np.zeros(len(gn));w[gn.index(f+('-phalanx-distal'))]=1
        for k,p in enumerate(P): VV.append(p);WW.append(w);nvA.append((k//(nu+1))/nv)
        for j in range(nv):
            for i in range(nu): a=o+j*(nu+1)+i;FF.append((a,a+1,a+nu+2,a+nu+1));mi.append(1)
    # 손톱 면 방향 맞추기
    VV=np.array(VV);WW=np.array(WW);k=NV
    for f,P,nu,nv in N0:
        a,b,c_=[VV[i] for i in(k+8*(nu+1)+7,k+8*(nu+1)+8,k+9*(nu+1)+7)];flip=np.cross(b-a,c_-a)@D[f][1]<0
        if flip:
            for t in range(len(FF)):
                if mi[t]==1 and k<=FF[t][0]<k+(nu+1)*(nv+1): FF[t]=FF[t][::-1]
        k+=(nu+1)*(nv+1)
    NVS[:]=[NV];FFS[:]=[FF];me=mesh([tuple(v) for v in VV],FF);h=obj(me,None,'hand');me.materials.append(skinmat().m);me.materials.append(nailmat().m);me.polygons.foreach_set('material_index',mi);z=lambda a:np.concatenate([a,np.zeros(len(VV)-NV)])
    for n,a in(('red',z(red)),('crv',z(cr)),('sj',np.concatenate([sj,np.full(len(VV)-NV,.05)])),('dors',np.concatenate([dors,np.full(len(VV)-NV,.5)])),('nv',np.array(nvA))): t=me.attributes.new(n,'FLOAT','POINT');t.data.foreach_set('value',a.astype('f4'))
    return h,VV,FF,WW,gn,J
POSE={'cup':(.040,-.0285,-.012,2.1,.022),'thin':(.031,-.0205,-.016,2.2,.024),'wide':(.050,-.0385,-.010,2.1,.022),'grip':(.0095,.0020,-.030,2.3,.030),'slab':(.0125,.004,-.034,2.1,.022),'stick':(.0040,.0065,-.046,1.95,.030),'pen':(.0030,0,0,0,0)}
def mush(A,B,it=9):
    """접히며 생긴 턱은 고르게 펴고, 마디와 주름은 편 손에서 옮겨 온다. 손톱은 그대로 살을 따라간다"""
    from scipy.sparse import csr_matrix,diags
    N=NVS[0];fc=[f for f in FFS[0] if max(f)<N];I=[];Jx=[]
    for f in fc:
        for a,b in zip(f,f[1:]+f[:1]): I+=[a,b];Jx+=[b,a]
    M=csr_matrix((np.ones(len(I)),(I,Jx)),(N,N));M.data[:]=1;M=diags(1/np.maximum(1,np.asarray(M.sum(1)).ravel()))@M;q=[f if len(f)==4 else (*f,f[2]) for f in fc];sm=lambda X:(lambda Y:[Y:=Y*.4+(M@Y)*.6 for _ in range(it)][-1])(X)
    a=A[:N];b=B[:N];sa=sm(a);sb=sm(b)
    def fr(S_): n=norms(S_,q);nb=np.array(NB);t=S_[nb]-S_;t-=n*(t*n).sum(1,keepdims=True);t/=np.linalg.norm(t,axis=1)[:,None]+1e-12;return np.stack([t,n,np.cross(t,n)],1)
    NB=np.arange(N);
    for i_,j_ in zip(I,Jx): NB[i_]=j_
    d=np.einsum('nij,nj->ni',fr(sa),a-sa);O=B.copy();O[:N]=sb+np.einsum('nij,ni->nj',fr(sb),d)
    from scipy.spatial import cKDTree
    w,ix=cKDTree(a).query(A[N:]);O[N:]=B[N:]+(O[ix]-B[ix]);return O
PEN={}
def pen(J):
    """젓가락과 포크를 집는 손: 검지와 엄지 끝이 만나고 가운뎃손가락이 받친다. 도구는 두 손끝 사이에서 엄지와 검지 사이 골로 지나간다"""
    A=[(-.02,.62,.88,.34),(.03,.74,1.02,.42),(.05,.98,1.22,.55),(.06,1.06,1.28,.62)];T0=fk(J,A,(0,0,0,0,0));p=lambda T,n:T[n][2]
    it=p(T0,F[0]+'-tip');idp=p(T0,F[0]+'-phalanx-distal');mt=p(T0,F[1]+'-tip');d=(it-idp)/np.linalg.norm(it-idp);R=T0[F[0]+'-phalanx-distal'][0];pal=R@np.array([-1.,0,0]);P=it-d*.004+pal*.0095+np.array([0,.003,0])
    def ct(x):
        T=fk(J,A,x);t=p(T,'thumb-tip');b=p(T,'thumb-phalanx-distal');want=P+pal*.0095+np.array([0,.002,0]);u=(t-b)/np.linalg.norm(t-b);return 9e4*np.sum((t-want)**2)+3*(1-max(0,u@(d*.6+np.array([0,-.1,-.6]))))**2+.5*x[2]**2+.3*x[1]**2+.8*(x[3]-.3)**2+.8*(x[4]-.4)**2+.1*x[0]**2+60*max(0,x[3]-.8)**2+60*max(0,-x[3]-.05)**2+60*max(0,-x[4]-.05)**2+60*max(0,x[4]-.8)**2
    t=min((minimize(ct,x0,method='Nelder-Mead',options=dict(maxiter=4000)) for x0 in([.3,0,0,.3,.4],[.9,.2,-.4,.3,.4],[-.3,-.2,.2,.3,.4],[.5,-.4,-.2,.2,.3])),key=lambda q:q.fun);x=t.x
    Wb=p(T0,F[0]+'-phalanx-proximal')+np.array([-.001,.0125,.004]);y=P-Wb;y/=np.linalg.norm(y);arm=np.array([0,-math.sin(.15),math.cos(.15)]);z=arm-y*(arm@y);z/=np.linalg.norm(z);xx=np.cross(y,z);M=np.stack([xx,y,z]);print('pen',np.round(x,2),round(t.fun,2),'arm',np.round(M@arm,3));o=P-y*.040;PEN.update(R=M.tolist(),arm=(M@arm).tolist(),o=o);return A,x
def posed(k,VV,WW,gn,J):
    if k=='pen': A,t=pen(J);return mush(VV,skin(VV,WW,gn,fk(J,A,t)))-PEN['o']
    r,cx,cz,az,ty=POSE[k];A,t,c=grasp(J,r,cx,cz,az=az,ty=ty);print(k,np.round(A,2).tolist(),np.round(t,2),round(c,2),flush=True);P=mush(VV,skin(VV,WW,gn,fk(J,A,t)));return P-np.array([cx,0,cz])
if __name__=='__main__':
    t0=time.time();h,VV,FF,WW,gn,J=make();S=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)));mode=sys.argv[1]
    if mode=='look':
        h.hide_render=True;c=Mat('cy',col='#a9cfe4',rough=.2)
        for i,k in enumerate(sys.argv[2:]):
            q=posed(k,VV,WW,gn,J);me=h.data.copy();me.vertices.foreach_set('co',q.astype('f4').ravel());me.update();o=bpy.data.objects.new('p',me);link(o);Y=Matrix.Rotation(math.radians([50,170,250,320][i%4]),4,'Z');o.matrix_world=Matrix.Translation((i*.20,0,0))@Y@S;r=POSE[k][0];z=obj(lathe([(0,-.05),(r,-.05),(r,.07),(0,.07)],60),c,'c');z.matrix_world=Matrix.Translation((i*.20,0,0));bpy.context.view_layer.update()
        lib.shoot('out/n_hand.png',frame=([-.07,-.05,-.07],[.67,.05,.09]),res=1500,samples=22,pitch=14,yaw=0,shadow=False)
    else: # 색과 주름은 편 손에서 한 번만 굽고, 자세마다 점의 자리만 저장한다
        me=h.data;me.uv_layers.new(name='src');a=me.attributes.new('oc','FLOAT_VECTOR','POINT');a.data.foreach_set('vector',VV.astype('f4').ravel());bake3d.fixmats();t=bake3d.bake([h],1536,gam=0.0001);me=bpy.context.view_layer.objects.active.data
        vi=np.empty(len(me.loops),'i4');me.loops.foreach_get('vertex_index',vi);uv=np.empty(len(me.loops)*2,'f4');me.uv_layers['bk'].data.foreach_get('uv',uv);uv=uv.reshape(-1,2);uv[:,1]=1-uv[:,1];me.calc_loop_triangles();tl=np.empty(len(me.loop_triangles)*3,'i4');me.loop_triangles.foreach_get('loops',tl);K=np.concatenate([vi[:,None],np.round(uv*65535).astype('i8')],1);uq,ix=np.unique(K,axis=0,return_inverse=True);ix=ix.reshape(-1);T=ix[tl].reshape(-1,3);src=uq[:,0];tv=vi[tl].reshape(-1,3);assert len(uq)<65536;print('verts',len(uq),'tris',len(T))
        blob=np.clip(uq[:,1:],0,65535).astype('<u2').tobytes();out=dict(v=len(uq),t=len(T)*3,pose={});blob+=T.astype('<u2').tobytes();blob+=b'\0'*((-len(blob))%4)
        for k in POSE:
            q=posed(k,VV,WW,gn,J);n=np.zeros_like(q);fn=np.cross(q[tv[:,1]]-q[tv[:,0]],q[tv[:,2]]-q[tv[:,0]])
            for c in range(3): np.add.at(n,tv[:,c],fn)
            n/=np.linalg.norm(n,axis=1)[:,None]+1e-12;b=BVHTree.FromPolygons([tuple(v) for v in q],[tuple(int(i) for i in x) for x in tv]);rs=np.random.RandomState(1);Dv=rs.normal(size=(22,3));Dv/=np.linalg.norm(Dv,axis=1)[:,None];ao=np.ones(len(q));r=POSE[k][0]
            for i in range(len(q)):
                c=0;kk=0
                for d in Dv:
                    w=float(d@n[i])
                    if w<0: d=-d;w=-w
                    c+=w;h_=b.ray_cast(Vector(q[i]+n[i]*.0007),Vector(d),.03);kk+=w*(1 if h_[0] is None else min(1,h_[3]/.03))
                ao[i]=kk/(c+1e-9) if c>1e-6 else 1
            s_=float(np.abs(q).max());out['pose'][k]=dict(o=len(blob),s=s_,r=r,**({'R':PEN['R'],'arm':PEN['arm'],'z':float(J['wrist'][2]-PEN['o'][2])} if k=='pen' else {}));blob+=np.round(q[src]/s_*32767).astype('<i2').tobytes()+np.round(n[src]*127).astype('i1').tobytes()+(ao[src]*255).astype('u1').tobytes();blob+=b'\0'*((-len(blob))%4);print(k,round(time.time()-t0),flush=True)
        out['z']=1;out['b']=base64.b64encode(__import__('zlib').compress(blob,9)).decode();json.dump(out,open(bake3d.OUT+'hand.json','w'),separators=(',',':'));Image.fromarray(t['col']).save(bake3d.OUT+'hand_c.webp',quality=88,method=6);Image.fromarray(t['nor']).save(bake3d.OUT+'hand_n.webp',quality=86,method=6);print('OK hand',[os.path.getsize(bake3d.OUT+'hand'+e)//1024 for e in('.json','_c.webp','_n.webp')])
