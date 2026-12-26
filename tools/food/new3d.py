# 새로 빚은 음식: 딸기 조각 케이크, 타코야키, 핫초코
import lib,foods,bpy,math,sys,time
from lib import *
from foods import ceramic
N3=noise.noise
def speck(col='#efe9dd',dot='#6b4c36',den=.055,rough=.34,sc=170):
    m=Mat('cer',rough=rough,coat=.35,cr=.18);v=m.ramp(m.vor(sc),[(den,1.),(den+.05,0.)]);v2=m.ramp(m.vor(sc*.42),[(.03,1.),(.06,0.)]);k=m.math('MULTIPLY',m.math('MAXIMUM',v,v2),m.ramp(m.noise(30,3),[(.38,0.),(.55,.9)]));m.to(m.mix(k,m.ramp(m.noise(14,5),[(.3,col),(.7,'#f6f1e7')]),dot),'Base Color');m.bump(m.noise(40,4),.12,.0008);return m
# ── 딸기 조각 케이크 ──
AP,LN,HA=-.050,.094,math.radians(21.5)
def wedge(z0,z1,ex=0,wob=0,sd=0,nz=5):
    out=[];n=26
    A=Vector((AP-ex*1.5,0));P0=[A]
    for s in(-1,): out+=[(A.x+(LN+ex*2)*t/n*math.cos(HA),-(LN+ex*2)*t/n*math.sin(HA)-ex*(t>0)) for t in range(n)]
    out+=[(AP+(LN+ex)*math.cos(q),(LN+ex)*math.sin(q)) for q in [-HA+2*HA*k/22 for k in range(23)]]+[(A.x+(LN+ex*2)*(1-t/n)*math.cos(HA),(LN+ex*2)*(1-t/n)*math.sin(HA)+ex) for t in range(1,n)]
    V=[];F=[];N=len(out)
    for k in range(nz+1):
        z=z0+(z1-z0)*k/nz
        for x,y in out: g=wob*N3(Vector((x*110,y*110,z*160+sd)));q=wob*.8*N3(Vector((x*45,y*45,sd+k*.0)));d=Vector((x-.012,y,0)).normalized();V.append((x+d.x*g,y+d.y*g,z+(q if k in(0,nz) else 0)))
    for k in range(nz):
        for i in range(N): j=(i+1)%N;F.append((k*N+i,k*N+j,k*N+N+j,k*N+N+i))
    F.append(tuple(range(N))[::-1]);F.append(tuple(range(nz*N,nz*N+N)));me=bpy.data.meshes.new('w');me.from_pydata(V,[],F);me.update();return me
def straws(rx,ry,rz):
    """단면이 하얗고 가장자리로 갈수록 빨간 딸기 조각"""
    m=Mat('bs',rough=.24,coat=.5,cr=.15,sss=.5,sr=(.004,.0012,.0008),ss=1);v=m.n('ShaderNodeVectorMath',operation='LENGTH');m.l(m.co((1/rx,1/ry,1/rz)),v.inputs[0]);n=m.noise(260,5,.6,m.co((1,1,2.5)));d=m.math('ADD',v.outputs['Value'],m.math('MULTIPLY',m.math('SUBTRACT',n,.5),.16));m.to(m.ramp(d,[(.12,'#f7ddc9'),(.40,'#f3b9a4'),(.62,'#e97366'),(.82,'#d42a2e'),(1.0,'#b80d18')]),'Base Color');m.bump(n,.25,.0006);return m
def berry(loc,s,rot,sugar=0):
    """통딸기: 씨가 콕콕 박히고 윤이 난다"""
    m=Mat('st',rough=.16,coat=.9,cr=.07,sss=.35,sr=(.005,.0008,.0005),ss=1);sp=m.n('ShaderNodeSeparateXYZ');m.l(m.co(),sp.inputs[0]);h=m.math('ADD',m.math('DIVIDE',sp.outputs[2],.030),m.math('MULTIPLY',m.noise(90,4),.12));m.to(m.ramp(h,[(.02,'#a5060f'),(.55,'#bb0c14'),(.82,'#cf2a20'),(.99,'#e8a07c')]),'Base Color')
    P=[];G=math.pi*(3-5**.5);prof=lambda t:.0136*math.sin(math.pi*min(1,t*.90+.055)**.62)**.80
    for i in range(170):
        t=(i+.5)/170;P.append((t*.030,i*G))
    from mathutils.kdtree import KDTree
    pos=[Vector((prof(z/.030)*math.cos(a),prof(z/.030)*math.sin(a),z)) for z,a in P];kd=KDTree(len(pos));[kd.insert(p,i) for i,p in enumerate(pos)];kd.balance();V=[];F=[];nz,na=90,150
    for k in range(nz+1):
        t=k/nz
        for i in range(na): a=i/na*TAU;p=Vector((prof(t)*math.cos(a),prof(t)*math.sin(a),t*.030));d=kd.find(p)[2];p-=Vector((p.x,p.y,(t-.5)*.012)).normalized()*.00062*math.exp(-(d/.00085)**2);V.append(tuple(p*(1+.025*N3(p*60))))
    for k in range(nz):
        for i in range(na): j=(i+1)%na;F.append((k*na+i,k*na+j,k*na+na+j,k*na+na+i))
    F.append(tuple(range(na))[::-1]);F.append(tuple(range(nz*na,nz*na+na)));M=Matrix.LocRotScale(Vector(loc),Euler(rot),Vector((s,)*3));O=[]
    a=obj(mesh(V,F),m,'sb');a.matrix_world=M;O.append(a);sd=Mat('seed',col='#e6b64a',rough=.4,coat=.3);sv=[];
    for p in pos:
        if p.z<.0015 or p.z>.0275: continue
        n=Vector((p.x,p.y,(p.z/.030-.5)*.012)).normalized();o=obj(ico(1,1),sd,'sd');o.matrix_world=M@Matrix.LocRotScale(p-n*.00030,n.to_track_quat('Z','Y'),Vector((.00042,.00066,.00036)));O.append(o)
    if sugar:
        su=Mat('su',col='#ffffff',rough=.9)
        for p in pos:
            for _ in range(sugar):
                q=p+Vector((lib.R.gauss(0,.0011),lib.R.gauss(0,.0011),lib.R.gauss(0,.0011)));t=q.z/.030
                if t<.1 or t>.62: continue
                q.xy=q.xy.normalized()*(prof(t)+.00012);o=obj(ico(lib.R.uniform(.00012,.00028),1),su,'su');o.matrix_world=M@Matrix.Translation(q);O.append(o)
    return O
TAU=math.tau
def cream(): m=Mat('crm',rough=.42,sss=.7,sr=(.004,.0036,.003),ss=1,coat=.15);m.to(m.ramp(m.noise(30,4),[(.3,'#fff8ec'),(.7,'#fffdf7')]),'Base Color');m.bump(m.noise(120,5,.6),.22,.0008);return m
def shellpipe(loc,rz,m,s=1):
    """짜 올린 생크림 한 덩이: 골이 진 조개 모양"""
    V=[];F=[];nu,nv=70,96
    for i in range(nu+1):
        t=i/nu;x=-.013+.030*t;r=.0112*math.sin(math.pi*min(1,t*.985+.012)**.62)**.62*(1-.25*t);z=.0055*math.sin(math.pi*t)*(1-t*.6)+.004*(1-t)
        for j in range(nv): a=j/nv*TAU;g=1+.20*math.cos(a*9+t*2.6)*min(1,t*6)*min(1,(1-t)*5);V.append((x*s,r*g*math.cos(a)*s,(z+r*g*.88*math.sin(a))*s))
    for i in range(nu):
        for j in range(nv): k=(j+1)%nv;F.append((i*nv+j,i*nv+k,i*nv+nv+k,i*nv+nv+j))
    F.append(tuple(range(nv))[::-1]);F.append(tuple(range(nu*nv,nu*nv+nv)));o=obj(mesh(V,F),m,'sh',loc,(0,0,rz));return o
def cakebody(e=0,chunk=0):
    sp=Mat('spg',rough=.92,sss=.3,sr=(.003,.0022,.001),ss=1);v=sp.vor(520);n=sp.noise(300,4);sp.to(sp.mix(sp.ramp(v,[(.05,.55),(.28,0.)]),sp.ramp(n,[(.3,'#eccb74'),(.7,'#f8e4a4')]),'#cf9f45'),'Base Color');sp.bump(v,.8,.0011);sp.bump(n,.4,.0008);cr=cream();b=.0060;B=[];S=[]
    # 아래부터 시트·크림·딸기·크림·딸기·크림·시트 …
    Y=[(0,.0050,'s'),(.0050,.0208,'c'),(.0208,.0258,'s'),(.0258,.0416,'c'),(.0416,.0468,'s'),(.0468,.0512,'c')]
    for i,(z0,z1,k) in enumerate(Y):
        o=obj(wedge(b+z0,b+z1,.0004 if k=='c' and i<5 else .0010 if k=='c' else 0,.0007 if k=='c' else .0005,i*7),sp if k=='s' else cr,'w');mod(o,'BEVEL',width=.0016 if i==5 else .0005,segments=3,limit_method='ANGLE',angle_limit=.7);[setattr(p,'use_smooth',True) for p in o.data.polygons];B.append(o)
    bk=[] # 둥근 뒷면은 크림을 발랐다
    V=[];F=[]
    for k in range(13):
        for j in range(41):
            q=-HA*1.0+2*HA*j/40;z=b+.0512*k/12;r=LN+.0014+.0009*N3(Vector((q*9,z*160,2)))
            V.append((AP+r*math.cos(q),r*math.sin(q),z))
    for k in range(12):
        for j in range(40): a=k*41+j;F.append((a,a+1,a+42,a+41))
    o=obj(mesh(V,F),cr,'w');mod(o,'SOLIDIFY',thickness=.0042,offset=-1);B.append(o)
    rx,ry,rz=.0128,.0095,.0036;ms=straws(rx,ry,rz);env=[]
    for z in(.0091,.0166,.0299,.0374):
        for s in(-1,1):
            x=.019+R.uniform(-.002,.002);first=1
            while x<.088:
                w=R.uniform(.85,1.12);o=obj(ico(1,4,lambda v:Vector((v.x*rx,v.y*ry,math.copysign(abs(v.z)**.75,v.z)*rz))),ms,'sl');p=Vector((AP+x*math.cos(HA),s*(x*math.sin(HA)),b+z));o.location=p;o.rotation_euler=(0,0,s*HA);o.scale=(w,1,R.uniform(.92,1.05));S.append(o);x+=.0250*w
        for x in(.034,.056,.078): # 속에 든 딸기. 베어 물면 단면이 보인다
            o=obj(ico(1,4,lambda v:Vector((v.x*rx,v.y*ry,math.copysign(abs(v.z)**.75,v.z)*rz))),ms,'sl',(AP+x,R.uniform(-.004,.004)*(x>.05),b+z));S.append(o)
    env=obj(wedge(b-.01,b+.0465,.0011,0),cr,'cut_e');env.hide_render=True
    for o in S: m=o.modifiers.new('i','BOOLEAN');m.object=env;m.operation='INTERSECT';m.solver='EXACT';m.material_mode='INDEX'
    T=[]
    for q in(-.62,0,.62): T.append(shellpipe((AP+(LN-.0085)*math.cos(q*HA),(LN-.0085)*math.sin(q*HA),b+.0535),q*HA+math.pi*0+ .0,cr,.92))
    be=berry((.0085,.004,b+.0500),1.02,(.25,-.95,.5))+berry((.0005,-.0065,b+.0505),.86,(1.25,.1,-.35)) if 0 else berry((.012,-.0085,b+.0508),1.0,(-.18,.12,.2))+berry((.013,.0105,b+.0508),.90,(.22,.05,1.3))
    def cutx(X,sgn):
        V=[];F=[];n=44
        for k in range(2):
            for i in range(n+1):
                for j in range(n+1): y=(i/n-.5)*.14;z=(j/n)*.13-.012;d=.0030*N3(Vector((y*42,z*42,X*99)))+.0012*N3(Vector((y*170,z*170,X*50)))-.0050*math.cos(min(1.5,abs(y)*28));V.append((X+d if k==0 else X-sgn*.12,y,z))
        w=n+1
        for i in range(n):
            for j in range(n): a=i*w+j;F.append((a,a+1,a+w+1,a+w));c=w*w+a;F.append((c,c+w,c+w+1,c+1))
        for i in range(n):
            for a,q in((i,i+1),((n)*w+i+1,n*w+i)): F.append((a,w*w+a,w*w+q,q))
            for a,q in(((i+1)*w,i*w),(i*w+n,(i+1)*w+n)): F.append((a,w*w+a,w*w+q,q))
        import bmesh;me=bpy.data.meshes.new('c');me.from_pydata(V,[],F);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();o=link(bpy.data.objects.new('cut_x',me));o.hide_render=True;return o
    XS=[AP+.030,AP+.050,AP+.070]
    if e or chunk:
        X=XS[(e or chunk)-1];c=cutx(X,1);
        for o in B+S+T:
            m=o.modifiers.new('b','BOOLEAN');m.object=c;m.operation='INTERSECT' if chunk else 'DIFFERENCE';m.solver='EXACT'
        for o in be:
            if chunk or (o.matrix_world.translation.x<X+.006 if len(o.data.vertices)<3000 else o.matrix_world.translation.x<X+.006): o.hide_render=True
        if chunk: [setattr(o,'hide_render',True) for o in T]
def cakeplate(): obj(lathe(crv([(0,.0015),(.040,.0015),(.044,0),(.048,.0),(.052,.0025),(.078,.0080),(.0915,.0135),(.0935,.0155),(.0920,.0170),(.0900,.0165),(.076,.0108),(.050,.0062),(0,.0058)],5),190),speck(),'pl')
def cake():
    e=foods.E;cakeplate()
    if e<4: cakebody(e)
    return dict(pitch=24,yaw=-28)
# ── 타코야키 ──
def dish():
    m=Mat('dish',rough=.42,coat=.3,cr=.25);n=m.noise(60,6,.65,m.co((1,2.2,1)));sp=m.n('ShaderNodeSeparateXYZ');m.l(m.co(),sp.inputs[0]);rim=m.ramp(m.math('ADD',m.math('MULTIPLY',sp.outputs[2],40),m.math('MULTIPLY',n,.10)),[(.70,0.),(.80,1.)]);m.to(m.mix(rim,m.ramp(n,[(.28,'#2c1a10'),(.5,'#4a2f1d'),(.75,'#6e4c30')]),'#b98d5c'),'Base Color');m.bump(n,.4,.0012)
    A,B=.088,.056;V=[];F=[];na=190;pr=[(0,.0035),(.50,.0035),(.80,.0040),(.92,.0070),(.985,.0150),(1.0,.0190),(1.022,.0198),(1.034,.0185),(1.02,.0120),(.95,.0030),(.86,0),(0,0)];pr=crv(pr,5)
    for r,z in pr:
        for i in range(na): a=i/na*TAU;c,s=math.cos(a),math.sin(a);k=1/(abs(c)**2.6+abs(s)**2.6)**(1/2.6);V.append((c*k*A*r,s*k*B*r,z))
    for k in range(len(pr)-1):
        for i in range(na): j=(i+1)%na;F.append((k*na+i,k*na+j,k*na+na+j,k*na+na+i))
    obj(mesh(V,F),m,'dish')
def ballmat():
    m=Mat('ball',rough=.38,coat=.45,cr=.18,sss=.3,sr=(.004,.002,.0008),ss=1);n=m.noise(34,7,.62);f=m.noise(150,5,.6);h=m.math('ADD',m.math('MULTIPLY',n,.82),m.math('MULTIPLY',f,.18));m.to(m.ramp(h,[(.32,'#7a340b'),(.43,'#b86420'),(.54,'#dd9a40'),(.68,'#efc36f'),(.80,'#f6d892')]),'Base Color');m.bump(f,.45,.0014);m.bump(n,.25,.0020);return m
def takoball(c,i,mt,bite=0):
    bm_,sc,my,no,bn=mt;r=.0192;q=Vector((i*3.1,1,0));c=Vector(c);shp=lambda n:r*(1+.045*N3(n*1.9+q)+.012*N3(n*7+q))
    O=[obj(ico(1,6,lambda v:v.normalized()*shp(v.normalized())),bm_,'b',c)]
    def cap(v):
        n=v.normalized();a=math.atan2(n.y,n.x);lim=.42+.34*N3(Vector((math.cos(a)*1.5,math.sin(a)*1.5,q.x)))-.55*max(0,N3(Vector((math.cos(a)*3.4,math.sin(a)*3.4,q.x+5))))**.8*1.6;k=max(0,min(1,(n.z-lim)/.10));e=math.exp(-((n.z-lim-.07)/.07)**2);return n*(shp(n)*(.965+.058*k**.5+.018*e*(n.z>lim)))
    O.append(obj(ico(1,6,cap),sc,'s',c));P=[]
    def on(X,Y,up=1.062): # 공 위에 얹힌 소스의 높이
        d=math.hypot(X,Y);L=r*up
        if d<L*.80: return Vector((X,Y,math.sqrt(L*L-d*d)))
        a=math.atan2(Y,X);g=.927+(d-L*.80)/L;return Vector((math.cos(a)*L*math.sin(g),math.sin(a)*L*math.sin(g),L*math.cos(g)))
    z=[];rot=.35+i*.5;n=96
    for k in range(n): t=k/(n-1);X=(t-.5)*.030;Y=.0155*math.sin(t*TAU*2.75+i)*(1-.35*abs(t-.5)*2);X,Y=X*math.cos(rot)-Y*math.sin(rot),X*math.sin(rot)+Y*math.cos(rot);p=on(X,Y);z.append((*p,1+.22*math.sin(k*.9+i)+(.5 if k in(0,n-1) else 0)))
    o=tube([z],.00195,my,res=5);o.location=c;O.append(o)
    for k in range(64):
        a=R.random()*TAU;b=abs(R.gauss(0,.42));n=Vector((math.sin(b)*math.cos(a),math.sin(b)*math.sin(a),math.cos(b)));O.append(obj(ico(1,1),no,'n',c+n*r*1.085,(R.random()*3,R.random()*3,R.random()*3),(R.uniform(.0007,.0016),.0005,.00018)))
    for k in range(9 if not bite else 5): # 하늘하늘한 가다랑어포
        V=[];F=[];L=R.uniform(.012,.024);W=R.uniform(.005,.0105);ph=R.random()*6;cu=R.uniform(-1,1)*1.5;nu,nv=20,8
        for u in range(nu+1):
            for v in range(nv+1):
                s=u/nu-.5;w=v/nv-.5;an=s*cu*1.6;e=1-.30*abs(N3(Vector((s*7,ph,w>0)))) ;V.append((math.sin(an)/(cu*1.6 or 1)*L if abs(cu)>.05 else s*L,w*W*e*(1+.25*math.sin(u*.7+ph)),(1-math.cos(an))*L*.45+.0016*math.sin(u*.75+ph)*w*2+.0009*math.sin(u*1.5+v)))
        for u in range(nu):
            for v in range(nv): b=u*(nv+1)+v;F.append((b,b+1,b+nv+2,b+nv+1))
        a=R.random()*TAU;d=R.uniform(0,.010);O.append(obj(mesh(V,F),bn,'k',c+Vector((math.cos(a)*d,math.sin(a)*d,r*1.09-d*.28+.0011*k)),(R.uniform(-.75,.75),R.uniform(-.75,.75),R.random()*TAU)))
    return O
def tmats():
    sc=Mat('sauce',rough=.09,coat=1.,cr=.04,sss=.12,sr=(.003,.0006,.0002),ss=1);sc.to(sc.ramp(sc.noise(30,3),[(.3,'#2b0a03'),(.7,'#55190a')]),'Base Color');my=Mat('mayo',col='#fdf4d8',rough=.24,coat=.5,cr=.12,sss=.6,sr=(.003,.0024,.0012),ss=1);no=Mat('nori',rough=.8);no.to(no.ramp(no.noise(900,2),[(.4,'#23481c'),(.6,'#6b9a3a')]),'Base Color')
    bn=Mat('bon',rough=.38,sss=.6,sr=(.002,.001,.0006),ss=1);bn.to(bn.ramp(bn.noise(120,5,.55,bn.co((1,6,1))),[(.28,'#c07a4c'),(.5,'#e5b487'),(.75,'#f8e0c2')]),'Base Color');bn.bump(bn.noise(120,5,.55,bn.co((1,6,1))),.4,.0006);return ballmat(),sc,my,no,bn
def tpos(i): return ((i%3-1)*.0445+(.006 if i>2 else -.006),(.5-(i//3))*.0430,.0225)
def tako():
    mt=tmats();dish()
    for i in range(6): # 바닥에 고인 소스
        x,y,_=tpos(i);q=i*5.;obj(ico(1,4,lambda v:Vector((v.x*.0215*(1+.3*N3(v*1.6+Vector((q,0,0)))),v.y*.0205*(1+.3*N3(v*1.6+Vector((0,q,0)))),max(0,v.z)*.0011+.0036))),mt[1],'pool',(x+.004,y-.003,0))
    for i in range(6-foods.E): takoball(tpos(i),i,mt)
    return dict(pitch=36,yaw=18)
def takobit():
    mt=tmats();O=takoball((0,0,0),0,mt,1);fl=Mat('flesh',rough=.24,coat=.5,sss=.8,sr=(.004,.003,.0016),ss=1);fl.to(fl.ramp(fl.noise(160,6),[(.3,'#ecc98a'),(.55,'#fbecc6'),(.75,'#fff8e2')]),'Base Color');fl.bump(fl.noise(260,5),.8,.0014);C=(-.003,-.0165,.005,.0150);W=[o for o in O if o.type=='MESH' and len(o.data.vertices)>2000];bitecut(W[:2],[C],fl)
    for o in O[2:]:
        if o.name.startswith('o') or (o.location-Vector(C[:3])).length<C[3]+.003: o.hide_render=True
    my=mt[2];z=[(-.010+.02*k/30,.006+.004*math.sin(k*.7),math.sqrt(max(0,.0204**2-(-.010+.02*k/30)**2-(.006+.004*math.sin(k*.7))**2)),1+.2*math.sin(k)) for k in range(31)];tube([z],.0019,my,res=5)
    oc=Mat('oc',rough=.25,coat=.5,sss=.6,sr=(.003,.001,.001),ss=1);oc.to(oc.ramp(oc.noise(120,4),[(.35,'#8f2f3c'),(.6,'#d98d8c'),(.8,'#fbe9e2')]),'Base Color');obj(ico(.0052,4,lambda v:v*(1+.18*N3(v.normalized()*3))),oc,'oct',(-.004,-.0040,.0015));obj(ico(.0038,4,lambda v:v*(1+.18*N3(v.normalized()*3+Vector((4,0,0))))),oc,'oct',(.005,-.0035,.006))
    return dict(pitch=20,yaw=6)
# ── 핫초코 ──
def snowtex():
    from PIL import Image,ImageDraw
    p='/root/work/food/flake.png';W,H=2048,768;im=Image.new('L',(W,H),0);d=ImageDraw.Draw(im);rr=__import__('random').Random(4)
    def flake(x,y,s,w):
        for k in range(6):
            a=k*math.pi/3+.1*0;ex,ey=x+s*math.cos(a),y+s*math.sin(a);d.line((x,y,ex,ey),fill=255,width=w)
            for t,l in((.42,.30),(.66,.26),(.88,.16)):
                for g in(-1,1): px,py=x+s*t*math.cos(a),y+s*t*math.sin(a);d.line((px,py,px+s*l*math.cos(a+g*.95),py+s*l*math.sin(a+g*.95)),fill=255,width=w)
        d.ellipse((x-w,y-w,x+w,y+w),fill=255)
    for i in range(6): flake((i+.5)*W/6,250+(i%2)*230,102,11)
    for i in range(6): flake((i+1.02)*W/6-20,545-(i%2)*330,48,7)
    for i in range(34): x,y=rr.random()*W,60+rr.random()*620;r=rr.uniform(4,8);d.ellipse((x-r,y-r,x+r,y+r),fill=255)
    im.save(p);return p
MR=lambda z:.0405-.0095*max(0,1-z/.030)**2.2+.0012*(z/.082)
def mug():
    m=Mat('mug',rough=.16,coat=.8,cr=.06);sp=m.n('ShaderNodeSeparateXYZ');m.l(m.co(),sp.inputs[0]);u=m.math('ADD',m.math('DIVIDE',m.math('ARCTAN2',sp.outputs[1],sp.outputs[0]),math.tau),.5);v=m.math('DIVIDE',sp.outputs[2],.082);c=m.n('ShaderNodeCombineXYZ');m.l(u,c.inputs[0]);m.l(v,c.inputs[1]);t=m.n('ShaderNodeTexImage');t.image=bpy.data.images.load(snowtex());t.image.colorspace_settings.name='Non-Color';m.l(c.outputs[0],t.inputs[0])
    dots=m.math('MULTIPLY',m.ramp(m.vor(120),[(.05,1.),(.09,0.)]),m.ramp(m.noise(25,3),[(.45,0.),(.6,.7)]));base=m.mix(dots,m.ramp(m.noise(20,5),[(.3,'#efe6d4'),(.7,'#faf4e8')]),'#8b6a4a');rad=m.n('ShaderNodeVectorMath',operation='LENGTH');cc=m.n('ShaderNodeCombineXYZ');m.l(sp.outputs[0],cc.inputs[0]);m.l(sp.outputs[1],cc.inputs[1]);m.l(cc.outputs[0],rad.inputs[0]);out=m.math('GREATER_THAN',rad.outputs['Value'],.0385)
    fl=m.math('MULTIPLY',t.outputs[0],out);fl=m.math('MULTIPLY',fl,m.ramp(m.noise(160,4),[(.3,.62),(.6,1.)]));rim=m.ramp(m.math('ADD',sp.outputs[2],m.math('MULTIPLY',m.noise(60,3),.0008)),[(.0795,0.),(.0803,1.)]);hd=m.ramp(m.math('SUBTRACT',rad.outputs['Value'],.0455),[(0,0.),(.0012,0.)]);m.to(m.mix(rim,m.mix(fl,base,'#b3202a'),'#b3202a'),'Base Color');m.bump(m.noise(50,3),.06,.0006)
    H=.0835;n=26;pr=[(0,.0025),(.0265,.0025),(.0275,0),(.0300,0),(.0312,.0018)]+[(MR(z)+.0032,z) for z in [.004+(H-.006)*k/n for k in range(n+1)]]+[(MR(H)+.0022,H+.0004),(MR(H)+.0004,H-.0006)]+[(MR(z),z) for z in [H-.003-(H-.0085)*k/n for k in range(n+1)]]+[(.024,.0050),(0,.0048)]
    obj(lathe(pr,190),m,'mug');h=[(math.cos(0)*(MR(.066)+.0015)+dx,0,z,w) for dx,z,w in [(0,.068,1.25),(.010,.0715,1.05),(.021,.0675,1.),(.0265,.055,1.),(.0245,.040,1.),(.0150,.0285,1.05),(.0,.0255,1.3)]]
    P=[Vector(p[:3]) for p in h];Q=[]
    for i in range(len(P)-1):
        a,b_,c_,d_=P[max(0,i-1)],P[i],P[i+1],P[min(len(P)-1,i+2)]
        for k in range(8): t_=k/8;Q.append(tuple(.5*((2*b_)+(c_-a)*t_+(2*a-5*b_+4*c_-d_)*t_*t_+(3*b_-a-3*c_+d_)*t_**3))+(h[i][3]*(1-t_)+h[i+1][3]*t_,))
    Q.append((*P[-1],1.3));tube([Q],.0050,m,res=10)
def whip():
    """별깍지로 짜 올린 휘핑크림"""
    m=cream();import numpy as np;V=[];F=[];nu,nv=520,40;turns=3.35
    def cen(t): a=t*turns*TAU;r=.0212*(1-t)**.80+.0008;return Vector((math.cos(a)*r,math.sin(a)*r,.004+.0345*t**1.02))
    for i in range(nu+1):
        t=i/nu;c=cen(t);d=(cen(min(1,t+.002))-cen(max(0,t-.002))).normalized();sdn=d.cross(Vector((0,0,1))).normalized();up=sdn.cross(d);w=(.0122*(1-t)**.62+.0009)*min(1,(t*26+.15))
        for j in range(nv): a=j/nv*TAU;g=1+.20*math.cos(a*7+t*26);V.append(tuple(c+(sdn*math.cos(a)+up*math.sin(a)*.86)*w*g*(1+.02*N3(c*200))))
    for i in range(nu):
        for j in range(nv): k=(j+1)%nv;F.append((i*nv+j,i*nv+k,i*nv+nv+k,i*nv+nv+j))
    o=obj(mesh(V,F),m,'wp');obj(ico(1,4,lambda v:Vector((v.x*.026,v.y*.026,max(-.3,v.z)*.017))),m,'wp',(0,0,.004));ch=Mat('ch',rough=.45,coat=.2);ch.to(ch.ramp(ch.noise(200,3),[(.3,'#3a1a0c'),(.7,'#7a4022')]),'Base Color')
    dg=bpy.context.evaluated_depsgraph_get();dg.update()
    def down(x,y): h=o.ray_cast(Vector((x,y,.2)),Vector((0,0,-1)));return h[1] if h[0] else None
    for i in range(420):
        a=R.random()*TAU;r=.030*math.sqrt(R.random());p=down(math.cos(a)*r,math.sin(a)*r)
        if p: obj(ico(R.uniform(.00016,.00042),1),ch,'pw',p)
    for i in range(34):
        a=R.random()*TAU;r=.026*math.sqrt(R.random());p=down(math.cos(a)*r,math.sin(a)*r)
        if p: obj(ico(1,1),ch,'pw',p+Vector((0,0,.0004)),(R.random(),R.random(),R.random()*6),(R.uniform(.0014,.0030),.0009,.0004))
def marsh(loc,rot,s=1):
    m=Mat('ms',col='#fffaf3',rough=.62,sss=.8,sr=(.004,.0036,.0032),ss=1);m.bump(m.noise(60,4),.2,.0008);ch=[(0,-.0062),(.0060,-.0062),(.0076,-.0052),(.0080,-.0030),(.0079,.0030),(.0074,.0052),(.0058,.0061),(0,.0062)];obj(lathe(crv(ch,5),60),m,'ms',loc,rot,(s,)*3)
def cane():
    m=Mat('cane',rough=.10,coat=1,cr=.03,sss=.3,sr=(.004,.002,.002),ss=1);P=[(0,0,k*.0035) for k in range(18)];c=(-.0100,.0595);P+=[(c[0]+.0100*math.cos(a),0,c[1]+.0100*math.sin(a)*1.05) for a in [math.pi*k/14*1.08 for k in range(1,15)]];q=tube([[(*p,1) for p in P]],.0033,m,res=10);bpy.context.view_layer.update();me=bpy.data.meshes.new_from_object(q.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(q)
    # 나선 무늬는 길이와 둘레 각도로 색을 정한다
    at=me.color_attributes.new('cc','FLOAT_COLOR','POINT');L=[0]
    for a,b in zip(P,P[1:]): L.append(L[-1]+math.dist(a,b))
    for i,v in enumerate(me.vertices):
        k=min(range(len(P)),key=lambda j:(Vector(P[j])-v.co).length_squared);d=v.co-Vector(P[k]);a=math.atan2(d.y,d.x if k<18 else (d.x*math.cos((k-17)*.242)+d.z*math.sin((k-17)*.242)));at.data[i].color=((L[k]/.0125+a/TAU)%1,0,0,1)
    n=m.n('ShaderNodeAttribute');n.attribute_name='cc';s=m.n('ShaderNodeSeparateColor');m.l(n.outputs['Color'],s.inputs[0]);m.to(m.ramp(s.outputs[0],[(.0,'#fdf8f0'),(.03,'#c5101c'),(.48,'#c5101c'),(.52,'#fdf8f0')]),'Base Color');return obj(smooth(me),m,'cane')
def gman():
    m=Mat('gb',rough=.68,sss=.15,sr=(.003,.0014,.0005),ss=1);n=m.noise(110,7,.65);m.to(m.ramp(n,[(.3,'#8a4a1c'),(.7,'#bd7a3a')]),'Base Color');m.bump(n,.5,.0010);P=[(0,.0207,.0090),(0,.0126,.0066),(0,.0092,.0070),(0,.004,.0074),(0,-.004,.0074),(.0100,.0060,.0043),(.0150,.0085,.0044),(-.0100,.0060,.0043),(-.0150,.0085,.0044),(.0055,-.0135,.0047),(.0078,-.0190,.0046),(-.0055,-.0135,.0047),(-.0078,-.0190,.0046)]
    from skimage import measure;import numpy as np
    S=.00055;x=np.arange(-.022,.022,S);y=np.arange(-.027,.034,S);z=np.arange(-.0045,.0045,S);X,Y,Z=np.meshgrid(x,y,z,indexing='ij');d=None
    for a,b,r in P: q=np.hypot(X-a,Y-b)-r;h=0 if d is None else np.clip(.5+.5*(q-d)/.0042,0,1);d=q if d is None else q*(1-h)+d*h-.0042*h*(1-h)
    e=np.hypot(np.maximum(d+.0016,0),np.maximum(np.abs(Z)-.0012,0))-.0016+np.minimum(np.maximum(d+.0016,np.abs(Z)-.0012),0);v,f,_,_=measure.marching_cubes(e,0,spacing=(S,)*3);v+=np.array([x[0],y[0],z[0]]);obj(mesh([tuple(p) for p in v],[tuple(int(i) for i in t[::-1]) for t in f]),m,'gm');ic=Mat('ic',col='#fffaf0',rough=.3,coat=.4,sss=.3,ss=.001);z0=.0030
    ln=lambda p,r=.0007:tube([[(*q,z0,1) for q in p]],r,ic,res=5)
    ln([(.0042*math.sin(a),.0200-.0034*math.cos(a)) for a in [(-1.1+2.2*k/12) for k in range(13)]]);[obj(ico(1,2),ic,'d',(a,b,z0),(0,0,0),(r,r,.0007)) for a,b,r in((-.0030,.0238,.0010),(.0030,.0238,.0010),(0,.0068,.0011),(0,.0018,.0011),(0,-.0032,.0011))]
    for s in(-1,1): ln([(s*(.0142+.0008*((k%2)*2-1)),.0050+k*.0013) for k in range(6)]);ln([(s*(.0045+.0012*k),-.0170+.0010*((k%2)*2-1)) for k in range(6)])
def cocoa():
    mug();q=Mat('tea',rough=.3);foods.liquid(q,MR(.066),.066,.0006);q.to(q.ramp(q.noise(60),[(.3,'#4a2414'),(.7,'#7a4528')]),'Base Color')
    whip();[o.__setattr__('location',o.location+Vector((-.006,0,.064))) for o in bpy.data.objects if o.name.split('.')[0] in('wp','pw')]
    marsh((.020,-.022,.069),(.4,.3,.2),.95);marsh((.006,-.030,.068),(1.3,.1,.6),.8);n0=set(bpy.data.objects);cane().matrix_world=Matrix.Translation((.012,.022,.046))@Euler((-.28,.30,.4)).to_matrix().to_4x4();n1=set(bpy.data.objects);gman()
    M=Matrix.Translation((.0265,.004,.079))@Euler((1.25,.0,.25)).to_matrix().to_4x4()@Matrix.Rotation(-.22,4,'Z')
    for o in set(bpy.data.objects)-n1: o.matrix_world=M@o.matrix_basis
    return dict(pitch=30,yaw=-20)
if __name__=='__main__':
    res,sam=int(sys.argv[1]),int(sys.argv[2])
    for j in sys.argv[3:]:
        k,e=(j[:-1],int(j[-1])) if j[-1].isdigit() else (j,0);t=time.time();lib.R.seed(7);lib.reset();foods.E=e;o=globals()[k]();o.update(res=res,samples=sam,shadow=True);lib.shoot(f'out/n_{j}.png',**o);print('OK',j,round(time.time()-t),flush=True)
