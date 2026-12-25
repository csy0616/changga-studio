# 카페와 뉴욕의 디저트: 조각 케이크 4종, 이단 케이크, 체리 컵케이크, 와플, 머핀, 하트 잼 쿠키, 시나몬롤
import lib,foods,bpy,math,sys,time
import numpy as np
from lib import *
from foods import ceramic
import new3d as W
from new3d import wedge,berry,straws,shellpipe,AP,LN,HA,TAU,N3,whip,speck
from skimage import measure
R=lib.R
def crumb(a,b,c=None,sc=420,bump=.0016,rough=.9):
    m=Mat('crb',rough=rough,sss=.12,sr=(.002,.001,.0006),ss=1);v=m.vor(sc);n=m.noise(260,6,.65);m.to(m.mix(m.ramp(v,[(.04,.8),(.30,0.)]),m.ramp(n,[(.3,a),(.7,b)]),c or a),'Base Color');m.bump(m.ramp(v,[(0,0.),(.4,1.)]),.85,bump);m.bump(n,.6,bump*.8);return m
def soft(a,b,rough=.45,bump=.0008,specks=None):
    """무스와 크림. specks는 안에 박힌 조각"""
    m=Mat('sft',rough=rough,sss=.5,sr=(.003,.0026,.002),ss=1,coat=.12);c=m.ramp(m.noise(40,5),[(.3,a),(.7,b)]);n=m.noise(170,6,.62)
    for sc,th,col in specks or []:
        q=m.n('ShaderNodeTexVoronoi');q.inputs['Scale'].default_value=sc;m.l(m.co((1,1,1.5)),q.inputs['Vector']);s=m.n('ShaderNodeSeparateColor');m.l(q.outputs['Color'],s.inputs[0]);k=m.math('MULTIPLY',m.math('LESS_THAN',m.math('ADD',q.outputs['Distance'],m.math('MULTIPLY',m.math('SUBTRACT',n,.5),.22)),.30),m.math('LESS_THAN',s.outputs[0],th));c=m.mix(k,c,col)
    m.to(c,'Base Color');m.bump(n,.5,bump);m.bump(m.noise(45,4),.3,bump*2);return m
def gloss(a='#2a120a',b='#4a2212',rough=.12): m=Mat('gl_',rough=rough,coat=.9,cr=.06,sss=.1,sr=(.002,.0008,.0004),ss=1);m.to(m.ramp(m.noise(20,3),[(.3,a),(.7,b)]),'Base Color');m.bump(m.noise(26,3),.18,.0016);return m
def chrome(): return Mat('chrome',col='#e8e4e2',metal=1,rough=.08)
def cherry(loc,rot=(0,0,0),s=1,stem=1,col=('#5e0410','#a10a1c'),ch=None):
    m=ch or Mat('chy',rough=.06,coat=1,cr=.02,sss=.35,sr=(.006,.0008,.0008),ss=1)
    if not ch: m.to(m.ramp(m.noise(70,3),[(.3,col[0]),(.7,col[1])]),'Base Color')
    M=Matrix.LocRotScale(Vector(loc),Euler(rot),Vector((s,)*3));O=[]
    def f(v): n=v.normalized();h=math.hypot(n.x,n.y);r=.0092*(1+.03*math.cos(math.atan2(n.y,n.x)*2));return Vector((n.x*r*1.06,n.y*r*1.02,n.z*r*.95-.0036*math.exp(-h*h*9)*(n.z>0)+.0008*math.exp(-h*h*9)*(n.z<0)))
    o=obj(ico(1,5,f),m,'cy');o.matrix_world=M;O.append(o)
    if stem:
        t=ch or Mat('stm',rough=.5,coat=.2)
        if not ch: t.to(t.ramp(t.noise(90,3),[(.3,'#5a2a14'),(.7,'#7f8a35')]),'Base Color')
        q=tube([[(0,0,.0050,1.1),(.0008,0,.0130,.9),(.0042,.001,.0215,.8),(.0100,.0015,.0285,.85),(.0125,.0016,.0302,1.5),(.0138,.0016,.0308,1.7)]],.00075,t);q.matrix_world=M;O.append(q)
    return O
def rosette(loc,m,s=1,n=6,tw=1.6,h=.017,r=.0165):
    """별깍지로 한 번 돌려 짠 크림"""
    V=[];F=[];nu,nv=60,150
    for i in range(nu+1):
        t=i/nu;q=r*(math.sin(math.pi*min(1,.18+t*.82))**.75 if t<.45 else math.sin(math.pi*(.18+.45*.82))**.75*(1-((t-.45)/.55)**1.35))+.0002
        for j in range(nv): a=j/nv*TAU;g=1+.24*abs(math.cos((a+t*tw)*n/2))**1.4-.12;V.append((math.cos(a)*q*g*s,math.sin(a)*q*g*s,(t**.9*h)*s))
    for i in range(nu):
        for j in range(nv): k=(j+1)%nv;F.append((i*nv+j,i*nv+k,i*nv+nv+k,i*nv+nv+j))
    F.append(tuple(range(nv))[::-1]);F.append(tuple(range(nu*nv,nu*nv+nv)));return obj(mesh(V,F),m,'rs',loc,(0,0,R.random()*6))
def shave(loc,m,s=1):
    V=[];F=[];L=R.uniform(.004,.008)*s;w=R.uniform(.0022,.0046)*s;cu=R.uniform(.5,2.2);nu,nv=7,3
    for i in range(nu+1):
        for j in range(nv+1): u=i/nu-.5;v=j/nv-.5;an=u*cu;V.append((math.sin(an)/cu*L,v*w*(1+.35*N3(Vector((i*.9,j,loc[0]*900)))),(1-math.cos(an))/cu*L))
    for i in range(nu):
        for j in range(nv): b=i*(nv+1)+j;F.append((b,b+1,b+nv+2,b+nv+1))
    o=obj(mesh(V,F),m,'shv',loc,(R.uniform(-.9,.9),R.uniform(-.9,.9),R.random()*6));mod(o,'SOLIDIFY',thickness=.0005);return o
def inw(rmin=.012,mar=.0):
    """조각 케이크 윗면의 아무 자리"""
    while 1:
        r=LN*math.sqrt(R.random());q=R.uniform(-HA,HA)*.96
        if r>rmin: return AP+r*math.cos(q),r*math.sin(q)
b0=.0060
def slab(z0,z1,m,ex=0,wob=.0006,sd=0,bev=.0006,nz=5):
    o=obj(wedge(b0+z0,b0+z1,ex,wob,sd,nz),m,'w');mod(o,'BEVEL',width=bev,segments=3,limit_method='ANGLE',angle_limit=.7);[setattr(p,'use_smooth',True) for p in o.data.polygons];return o
def backw(h,m,th=.0042,ov=.0014):
    V=[];F=[]
    for k in range(13):
        for j in range(41): q=-HA+2*HA*j/40;z=b0+h*k/12;r=LN+ov+.0009*N3(Vector((q*9,z*160,2)));V.append((AP+r*math.cos(q),r*math.sin(q),z))
    for k in range(12):
        for j in range(40): a=k*41+j;F.append((a,a+1,a+42,a+41))
    o=obj(mesh(V,F),m,'w');mod(o,'SOLIDIFY',thickness=th,offset=-1);return o
def cookie(loc,rot):
    """반으로 자른 초코 샌드 쿠키(무늬는 창작)"""
    m=crumb('#1a1311','#2c211d',sc=900,bump=.0005);fr=soft('#f6c2d4','#fbdbe5');r0=.0165;O=[]
    def disc(z,up):
        V=[];F=[];nr,na=34,170
        for i in range(nr+1):
            for j in range(na): a=j/na*math.pi;q=r0*(1+.018*math.cos(a*70)*(i==nr))*i/nr;u=i/nr;h=.0024+(.0004 if u>.80 and math.cos(a*70)>0 else 0)+(.00045*max(0,math.cos(a*12)*math.cos(u*15)) if u<.74 else 0)+(.0004 if .74<u<.79 else 0);V.append((q*math.cos(a),q*math.sin(a),z+(h if up else -h)))
        n0=len(V);V+=[(x,y,z) for x,y,_ in V]
        for i in range(nr):
            for j in range(na-1): b=i*na+j;f=(b,b+na,b+na+1,b+1);F+= [f if up else f[::-1],tuple(q+n0 for q in (f[::-1] if up else f))]
        for j in range(na-1): b=nr*na+j;F.append((b,b+n0,b+n0+1,b+1))
        for i in range(nr):
            for j in(0,na-1): b=i*na+j;F.append((b,b+n0,b+na+n0,b+na))
        import bmesh;me=mesh(V,F);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=2e-5);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();return obj(me,m,'ck')
    O+=[disc(.0012,1),disc(-.0012,0)];V=[(0,0,-.0013),(0,0,.0013)];F=[];n=60
    for j in range(n+1): a=j/n*math.pi;V+=[(r0*.93*math.cos(a),r0*.93*math.sin(a),-.0013),(r0*.93*math.cos(a),r0*.93*math.sin(a),.0013)]
    for j in range(n): q=2+j*2;F+=[(q,q+2,q+3,q+1),(0,q+2,q),(1,q+1,q+3)]
    F.append((0,2,3,1));F.append((0,1,2+2*n+1,2+2*n));O.append(obj(mesh(V,F),fr,'ck'));M=Matrix.LocRotScale(Vector(loc),Euler(rot),None)
    for o in O: o.matrix_world=M
    return O
def body(kind,e=0,chunk=0):
    B=[];S=[];T=[];X=[]
    if kind=='choco':
        sp=crumb('#2a120c','#452018','#170806',sc=500);mo=soft('#a57a62','#b98d74',specks=[(230,.16,'#3a1c12')]);ga=gloss();H=.0540
        for z0,z1,m,ex,w in[(0,.0110,sp,0,.0011),(.0110,.0195,mo,.0002,.0009),(.0195,.0300,sp,0,.0011),(.0300,.0385,mo,.0002,.0009),(.0385,.0480,sp,0,.0011),(.0480,.0498,mo,.0003,.0006)]: B.append(slab(z0,z1,m,ex,w,z0*999))
        B.append(slab(.0496,H,ga,.0014,.0006,5,.0020));B.append(backw(H-.0005,ga,.0036,.0018));T.append(rosette((.012,0,b0+H-.0010),W.cream(),1.02,9,1.1,.0085,.0185));T+=berry((.012,0,b0+H+.0045),.98,(.06,.10,1))
        for i in range(3): X.append(tube([[(-.020+i*.024,-.018+i*.004,b0+H,1),(-.010+i*.022,-.004,b0+H+.0007,1.3),(-.004+i*.020,.010+i*.004,b0+H,1)]],.0011,ga))
    if kind=='mint':
        ba=crumb('#27120d','#42201a','#140705',sc=480);mi=soft('#a9ccd4','#bfdde2',.5,.0011,[(150,.20,'#2b1510'),(330,.10,'#3a1e16')]);H=.0520;B+=[slab(0,.0100,ba,.0002,.0013,3),slab(.0098,H,mi,0,.0008,9,.0010,9)];sh=Mat('shv',rough=.55,coat=.1);sh.to(sh.ramp(sh.noise(120,4),[(.3,'#3a1d15'),(.7,'#6b4236')]),'Base Color')
        for i in range(330): x,y=inw(.004);T.append(shave((x,y,b0+H+.0006+R.random()*.0036),sh,.95))
        T.append(rosette((.012,0,b0+H+.0010),W.cream(),1.05,6,.5,.0075,.0200));T+=cherry((.012,0,b0+H+.0150),(.1,-.15,2.6),1.05,1,('#3d030d','#7c0a1c'))
    if kind=='oreo':
        ba=crumb('#16100e','#2a1f1b','#0a0706',sc=380,bump=.0022);pk=soft('#e88bab','#f3a9c2',.5,.0012,[(190,.34,'#2a1a18'),(420,.30,'#3a2523')]);H=.0500;B+=[slab(0,.0080,ba,.0004,.0016,3),slab(.0078,.0385,pk,0,.0010,9,.0010,8),slab(.0380,H,ba,.0006,.0020,6,.0016,6),backw(H,ba,.0030,.0012)]
        for i in range(260): x,y=inw(.004);T.append(obj(ico(R.uniform(.0006,.0019),2,lambda v:v*(1+.35*N3(v*900+Vector((i,0,0))))),ba,'crm',(x,y,b0+H+.0004)))
        for i in range(150): # 옆면으로 흘러내린 부스러기
            t=R.random();r=LN*t;s=R.choice((-1,1));T.append(obj(ico(R.uniform(.0004,.0013),1),ba,'crm',(AP+r*math.cos(HA),s*(r*math.sin(HA)+.0004),b0+.038-abs(R.gauss(0,.009)))))
        T.append(rosette((.014,0,b0+H),soft('#f28db2','#f9b3cb',.4,.0004),1.08,8,1.5,.0145,.0185));T+=cookie((.0135,-.004,b0+H+.0075),(.45,.35,.3))
    if kind=='basque':
        mt=soft('#7c9a3c','#93ae52',.7,.0014,[(260,.10,'#5e7a28')]);wc=soft('#f6ecc6','#fbf4d8',.5,.0008);H=.0460;B+=[slab(0,.0195,mt,0,.0008,3,.0010,6),slab(.0194,.0345,wc,0,.0004,5),slab(.0344,H,mt,0,.0008,8,.0008)]
        sk=Mat('skin',rough=.22,coat=.6,cr=.15,sss=.2,sr=(.003,.0012,.0004),ss=1);n=sk.noise(38,6,.62);s=sk.n('ShaderNodeSeparateXYZ');sk.l(sk.co(),s.inputs[0]);h=sk.math('ADD',sk.math('MULTIPLY',n,.85),sk.math('MULTIPLY',s.outputs[0],4.2));sk.to(sk.ramp(h,[(.25,'#edbd58'),(.45,'#d98f30'),(.62,'#a85516'),(.80,'#5f240a')]),'Base Color');sk.bump(sk.noise(90,5),.4,.0016)
        V=[];F=[];nu,nv=64,44
        for i in range(nu+1):
            for j in range(nv+1): u=i/nu;q=(j/nv*2-1)*HA;r=max(.0004,u*(LN+.0016));rise=.0075*max(0,(u-.70)/.30)**1.3*(1+.5*N3(Vector((q*9,u*9,1))));V.append((AP-.0006+r*math.cos(q),r*math.sin(q)*1.01,b0+H+rise+.0016*N3(Vector((r*70,q*7,4)))))
        for i in range(nu):
            for j in range(nv): a=i*(nv+1)+j;F.append((a,a+nv+1,a+nv+2,a+1))
        o=obj(mesh(V,F),sk,'w');mod(o,'SOLIDIFY',thickness=.0024,offset=0);B.append(o);B.append(slab(H-.001,H+.0006,mt,0));bk=backw(H+.006,crumb('#8a4a16','#bb7830','#6a330c',sc=300),.0026,.0012);B.append(bk)
        rx,ry,rz=.0110,.0090,.0078;ms=straws(rx,ry,rz);f=lambda v:Vector((v.x*rx*(1-.42*max(-.6,v.z)),v.y*ry,(v.z+.05)*rz))
        for z in(.0265,):
            for s_ in(-1,1):
                for k in range(3): x=.026+k*.0240;S.append((AP+x*math.cos(HA),s_*x*math.sin(HA),b0+z,s_*HA,f,ms))
            for x in(.034,.054,.075): S.append((AP+x,0,b0+z,.3,f,ms))
        env=obj(wedge(b0-.01,b0+H-.002,.0005,0),wc,'cut_e');env.hide_render=True;Q=[]
        for x,y,z,rz_,f,m in S:
            o=obj(ico(1,4,f),m,'sl',(x,y,z),(0,0,rz_));q=o.modifiers.new('i','BOOLEAN');q.object=env;q.operation='INTERSECT';q.solver='EXACT';q.material_mode='INDEX';Q.append(o)
        S=Q
    if e or chunk:
        Xc=[AP+.030,AP+.050,AP+.070][(e or chunk)-1];c=cutx(Xc)
        for o in B+S:
            m=o.modifiers.new('b','BOOLEAN');m.object=c;m.operation='INTERSECT' if chunk else 'DIFFERENCE';m.solver='EXACT'
        for o in T+X:
            o.hide_render=o.hide_render or ((lambda p:(p>Xc-.004) if chunk else (p<Xc+.003 if len(o.data.vertices if o.type=='MESH' else [])<900 else p<Xc-.004))(o.matrix_world.translation.x if o.type=='MESH' else .02))
def cutx(X):
    import bmesh;V=[];F=[];n=44;w=n+1
    for k in range(2):
        for i in range(w):
            for j in range(w): y=(i/n-.5)*.14;z=(j/n)*.13-.012;d=.0030*N3(Vector((y*42,z*42,X*99)))+.0012*N3(Vector((y*170,z*170,X*50)))-.0050*math.cos(min(1.5,abs(y)*28));V.append((X+d if k==0 else X-.12,y,z))
    for i in range(n):
        for j in range(n): a=i*w+j;F.append((a,a+1,a+w+1,a+w));c=w*w+a;F.append((c,c+w,c+w+1,c+1))
    for i in range(n):
        for a,q in((i,i+1),(n*w+i+1,n*w+i),((i+1)*w,i*w),(i*w+n,(i+1)*w+n)): F.append((a,w*w+a,w*w+q,q))
    me=bpy.data.meshes.new('c');me.from_pydata(V,[],F);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();o=link(bpy.data.objects.new('cut_x',me));o.hide_render=True;return o
def slice_(k):
    e=foods.E;W.cakeplate()
    if e<4: body(k,e)
    return dict(pitch=24,yaw=-28)
choco=lambda:slice_('choco');mint=lambda:slice_('mint');oreo=lambda:slice_('oreo');basque=lambda:slice_('basque')
# ── 손에 들고 먹는 것: 베어 문 자리는 불리언으로 ──
def liner(m,r0,r1,h,n=34,am=.0014,wave=.0006):
    V=[];F=[];na=n*10;nz=24
    for k in range(nz+1):
        t=k/nz
        for i in range(na): a=i/na*TAU;r=r0+(r1-r0)*t+am*(.35+.65*t)*math.copysign(abs(math.cos(a*n))**.7,math.cos(a*n));V.append((math.cos(a)*r,math.sin(a)*r,h*t+(wave*math.cos(a*n) if k==nz else 0)+.0012*t*N3(Vector((math.cos(a)*2,math.sin(a)*2,1)))))
    for k in range(nz):
        for i in range(na): j=(i+1)%na;F.append((k*na+i,k*na+j,k*na+na+j,k*na+na+i))
    F.append(tuple(range(na))[::-1]);o=obj(mesh(V,F),m,'ln');mod(o,'SOLIDIFY',thickness=.0003);return o
def dome(r,h,z,m,rg=.05,sd=0,skirt=.0,sub=6):
    def f(v):
        n=v.normalized();k=1+rg*N3(n*2.6+Vector((sd,0,0)))+rg*.55*N3(n*7+Vector((0,sd,0)))+rg*.25*N3(n*18);x,y,q=n.x*r*k,n.y*r*k,(n.z if n.z>0 else n.z*.55)*h*k;return Vector((x,y,q))
    return obj(ico(1,sub,f),m,'dm',(0,0,z))
CC=[[(.020,-.012,.050,.0165)],[(-.012,-.014,.054,.0185)],[(.016,.014,.050,.020),(-.020,.012,.050,.017)],[(0,0,.050,.030),(0,0,.036,.024)]]
def cutc(e,C=CC): return [c for q in C[:e] for c in q]
def star(loc,rot,s,m):
    V=[(0,0,.42*s),(0,0,-.2*s)];F=[]
    for i in range(10): a=i*TAU/10+math.pi/2;r=s*(1 if i%2==0 else .45);V.append((r*math.cos(a),r*math.sin(a),0))
    for i in range(10): j=(i+1)%10;F+=[(0,2+i,2+j),(1,2+j,2+i)]
    o=obj(mesh(V,F),m,'star',loc,rot);[setattr(p,'use_smooth',False) for p in o.data.polygons];return o
def cupcake(e=None):
    """은빛 체리를 올린 레드벨벳 컵케이크"""
    e=foods.E if e is None else e;c=chrome();liner(c,.0215,.0300,.0330,30,.0016,.0010);rv=crumb('#4a0a12','#7a1420','#2e060b',sc=620,bump=.0012);D=[dome(.0305,.0185,.0320,rv,.09,3)];D.append(obj(lathe(crv([(0,.002),(.0176,.002),(.0235,.020),(.0262,.0325),(0,.0335)],6),120),rv,'dm'));C=cutc(e)
    if C: bitecut(D,C,crumb('#6a0f1c','#9a2030','#40080f',sc=420,bump=.0018))
    hit=lambda p,pad=.001:any((Vector(p)-Vector(q[:3])).length<q[3]+pad for q in C);dg=bpy.context.evaluated_depsgraph_get();dg.update();o=D[0]
    if e<1: cherry((0,0,.0585),(.05,.12,.5),1.35,1,ch=c);star((.0095,-.0085,.0615),(1.1,0,.7),.0019,c)
    for i in range(110):
        a=R.random()*TAU;r=.029*math.sqrt(R.random());h=o.ray_cast(Vector((math.cos(a)*r,math.sin(a)*r,.2)),Vector((0,0,-1)))
        if not h[0]: continue
        p=h[1]+Vector((0,0,.0320));
        if hit(p) or r<.010 and e<1: continue
        q=h[2].to_track_quat('Z','Y').to_euler()
        if i<13: star(p+h[2]*.0002,q,R.uniform(.0012,.0027),c)
        else: obj(ico(R.uniform(.0002,.0005),1),c,'dot',p)
    return dict(pitch=16,yaw=10)
def muffin(e=None):
    e=foods.E if e is None else e;pp=Mat('pp',rough=.75,sss=.2,sr=(.002,.0016,.001),ss=1);pp.to(pp.ramp(pp.noise(60,4),[(.3,'#d9a860'),(.7,'#f3e0ba')]),'Base Color');liner(pp,.0205,.0290,.0300,26,.0013,.0008)
    m=Mat('mf',rough=.72,sss=.3,sr=(.003,.002,.0008),ss=1);n=m.noise(42,6,.62);s=m.n('ShaderNodeSeparateXYZ');m.l(m.co(),s.inputs[0]);m.to(m.ramp(m.math('ADD',m.math('MULTIPLY',n,.9),m.math('MULTIPLY',m.noise(9,2),.25)),[(.36,'#f0cd76'),(.52,'#e2a03f'),(.66,'#bb661c'),(.80,'#8a3f0e')]),'Base Color');m.bump(m.noise(180,6,.65),.6,.0016);m.bump(n,.4,.0030)
    in_=crumb('#edc877','#fbe6a8','#cf9d4c',sc=380);D=[dome(.0345,.0230,.0290,m,.15,8),obj(lathe(crv([(0,.002),(.0170,.002),(.0225,.018),(.0254,.030),(0,.031)],6),120),in_,'dm')];C=cutc(e,[[(.022,-.012,.047,.0175)],[(-.012,-.016,.052,.0185)],[(.016,.014,.048,.021),(-.022,.012,.048,.018)]])
    bl=Mat('bl',rough=.22,coat=.5,sss=.3,sr=(.002,.0006,.002),ss=1);bl.to(bl.ramp(bl.noise(200,4),[(.3,'#170c2a'),(.7,'#3d2356')]),'Base Color');bl.bump(bl.noise(110,4),.5,.0012);ju=Mat('ju',rough=.4,col='#4b1650',sss=.3,ss=.001);dg=bpy.context.evaluated_depsgraph_get();dg.update()
    for i in range(12):
        a=i*2.4;r=.029*math.sqrt((i+.6)/12);h=D[0].ray_cast(Vector((math.cos(a)*r,math.sin(a)*r,.2)),Vector((0,0,-1)));p=h[1]+Vector((0,0,.029))
        if any((p-Vector(q[:3])).length<q[3]+.0045 for q in C): continue
        obj(ico(R.uniform(.0040,.0054),4,lambda v:v*(1+.08*N3(v*300))),bl,'bl',p-h[2]*.0022);obj(ico(1,3,lambda v:Vector((v.x*.0062*(1+.4*N3(v*2+Vector((i,0,0)))),v.y*.0062*(1+.4*N3(v*2+Vector((0,i,0)))),v.z*.0016))),ju,'ju',p-h[2]*.0004,h[2].to_track_quat('Z','Y').to_euler())
    if C:
        bitecut(D,C,in_)
        for q in C:
            for i in range(3): d=Vector((R.gauss(0,1),R.gauss(0,1),-abs(R.gauss(0,1)))).normalized();obj(ico(.0036,3),bl,'bl',Vector(q[:3])+d*q[3]*1.02)
    return dict(pitch=16,yaw=10)
def field(fn,x,y,z,S):
    X,Y,Z=np.meshgrid(np.arange(*x,S),np.arange(*y,S),np.arange(*z,S),indexing='ij');v,f,_,_=measure.marching_cubes(fn(X,Y,Z),0,spacing=(S,)*3);v+=np.array([x[0],y[0],z[0]]);return mesh([tuple(p) for p in v],[tuple(int(i) for i in t[::-1]) for t in f])
def nz3(sh,s,sd):
    from scipy import ndimage as N
    a=N.gaussian_filter(np.random.RandomState(sd).randn(*sh).astype('f4'),s,mode='wrap');return a/a.std()
H0=.052
def up(objs,z=H0): # 손에 세워 든다
    for o in objs: o.matrix_world=Matrix.Translation((0,0,z))@Matrix.Rotation(math.radians(80),4,'X')@o.matrix_basis
def waffle(e=None):
    """진주 설탕이 녹아 바삭한 리에주 와플"""
    e=foods.E if e is None else e
    def f(X,Y,Z):
        a=np.arctan2(Y,X);r=np.hypot(X,Y);Rr=.0440*(1+.035*np.cos(a*5+1)+.03*np.cos(a*9)+.02*np.cos(a*14+2));p=.0190;gx=np.abs(((X+.004)/p+.5)%1-.5)*2;gy=np.abs(((Y+.002)/p+.5)%1-.5)*2;m=np.maximum(gx,gy);well=1/(1+np.exp((m-.68)*22));t=.0090-.0062*well*np.clip((Rr-r)/.004,0,1);d=np.maximum(r-Rr+.003,np.abs(Z)-t+.003);dd=np.minimum(d,0)+np.sqrt(np.maximum(r-Rr+.003,0)**2+np.maximum(np.abs(Z)-t+.003,0)**2)-.003;return dd+.00035*nz3(X.shape,5,4)+.00016*nz3(X.shape,2,5)
    m=Mat('wf',rough=.42,coat=.35,cr=.25,sss=.25,sr=(.003,.0016,.0006),ss=1);s=m.n('ShaderNodeSeparateXYZ');m.l(m.co(),s.inputs[0]);n=m.noise(45,6,.6);d=m.math('ADD',m.math('MULTIPLY',m.math('ABSOLUTE',s.outputs[2]),28),m.math('MULTIPLY',n,1.0));m.to(m.ramp(d,[(.42,'#99480f'),(.56,'#bf6d1e'),(.70,'#d88f35'),(.86,'#ecbb60')]),'Base Color');m.bump(m.noise(230,5),.5,.0010)
    o=obj(field(f,(-.052,.052),(-.052,.052),(-.0115,.0115),.0007),m,'wf');O=[o];C=cutc(e,[[(.036,.036,0,.0190)],[(.006,.046,0,.0200)],[(-.026,.038,0,.0190),(-.034,.018,0,.012)],[(.030,.012,0,.0200),(.004,.020,0,.019),(-.020,.012,0,.018)]]);up(O);bpy.context.view_layer.update()
    if C: M=o.matrix_world;bitecut(O,[(*(M@Vector(c[:3])),c[3]) for c in C],crumb('#edc46e','#fbe5a6','#cf9a48',sc=300,bump=.0020))
    return dict(pitch=10,yaw=8)
def heart(e=None):
    """하트 창으로 라즈베리 잼이 보이는 쿠키"""
    e=foods.E if e is None else e
    def hd(X,Y,s): # 하트의 정확한 부호 거리
        k=s*1.62;x=np.abs(X)/k;y=Y/k+.56;A=np.sqrt((x-.25)**2+(y-.75)**2)-math.sqrt(2)/4;q=.5*np.maximum(x+y,0);B=np.sqrt(np.minimum(x*x+(y-1)**2,(x-q)**2+(y-q)**2))*np.sign(x-y);return np.where(x+y>1,A,B)*k
    def ck(z0,z1,hole):
        def f(X,Y,Z):
            d=hd(X,Y,.0325)-.0022-.00035*np.cos(np.arctan2(Y,X)*52)
            if hole: d=np.maximum(d,-(hd(X,Y+.0002,.0155)-.0010))
            c=(z0+z1)/2;h=(z1-z0)/2;r=.0016;a=d+r;b=np.abs(Z-c)-h+r;return np.minimum(np.maximum(a,b),0)+np.hypot(np.maximum(a,0),np.maximum(b,0))-r+.00014*nz3(X.shape,2.2,abs(int(z1*99999)))
        return field(f,(-.040,.040),(-.044,.036),(z0-.003,z1+.003),.0005)
    m=Mat('ck',rough=.72,sss=.2,sr=(.003,.0016,.0006),ss=1);n=m.noise(60,6,.62);s=m.n('ShaderNodeSeparateXYZ');m.l(m.co(),s.inputs[0]);gn=m.n('ShaderNodeNewGeometry');ns=m.n('ShaderNodeSeparateXYZ');base=m.ramp(n,[(.3,'#c98840'),(.5,'#e0ab62'),(.75,'#edc88c')])
    pw=m.math('MULTIPLY',m.ramp(m.noise(210,6,.75),[(.46,0.),(.56,1.)]),m.ramp(m.math('MULTIPLY',s.outputs[2],100),[(.985,0.),(1.0,1.)]));m.to(m.mix(pw,base,'#fffdf8'),'Base Color');m.bump(m.noise(260,6,.7),.5,.0010)
    ja=Mat('ja',rough=.06,coat=1,cr=.03,sss=.5,sr=(.005,.0006,.0006),ss=1);ja.to(ja.ramp(ja.noise(120,4),[(.3,'#6a0313'),(.7,'#b50f24')]),'Base Color');ja.bump(ja.vor(230),.7,.0018)
    def jf(X,Y,Z): d=hd(X,Y,.0325)-.0010;c=-.0002;h=np.where(hd(X,Y,.0165)<.0012,.0052,.0014);b=np.maximum(Z-h,-.0014-Z);return np.maximum(d,b)+.00022*nz3(X.shape,2.5,7)
    A=[obj(ck(-.0066,-.0012,0),m,'ck'),obj(ck(.0012,.0066,1),m,'ck'),obj(field(jf,(-.040,.040),(-.044,.036),(-.004,.008),.0005),ja,'jam')]
    # 윗면 슈거 파우더는 법선 대신 높이로 가른다
    [x for x in m.t.nodes if x.type=='VALTORGB'][-1].color_ramp.elements[0].position=.60;[x for x in m.t.nodes if x.type=='VALTORGB'][-1].color_ramp.elements[1].position=.64
    C=cutc(e,[[(.026,.022,0,.0165)],[(-.024,.024,0,.0170)],[(.026,-.004,0,.0165),(0,.022,0,.0130)],[(-.024,-.004,0,.0170),(0,.004,0,.0170)]]);up(A,.050);bpy.context.view_layer.update()
    if C:
        M=A[0].matrix_world;Q=[(*(M@Vector(c[:3])),c[3]) for c in C];bitecut(A[:2],Q,crumb('#dfb06c','#f3d59c','#b98646',sc=520,bump=.0012));bitecut(A[2:],Q,ja)
    return dict(pitch=10,yaw=8)
def rollmesh(m,s=1,sd=0):
    """돌돌 만 시나몬롤"""
    V=[];F=[];nu,nv=300,28;T=2.6
    def c(t): a=t*T*TAU;r=(.0035+.0265*t)*s;return Vector((math.cos(a)*r*(1+.04*N3(Vector((a,sd,0)))),math.sin(a)*r*(1+.04*N3(Vector((a,sd,3)))),(.010*(1-t)**.8)*s))
    for i in range(nu+1):
        t=i/nu;p=c(t);d=(c(min(1,t+.002))-c(max(0,t-.002))).normalized();sdn=d.cross(Vector((0,0,1))).normalized();w=.0062*s*(min(1,(1-t)*14+.10)**.5);h=.0125*s*(min(1,(1-t)*14+.2)**.5)
        for j in range(nv): a=j/nv*TAU;V.append(tuple(p+sdn*math.copysign(abs(math.cos(a))**.8,math.cos(a))*w+Vector((0,0,1))*math.sin(a)*h*(1+.07*N3(Vector((t*30,a,sd))))))
    for i in range(nu):
        for j in range(nv): k=(j+1)%nv;F.append((i*nv+j,i*nv+k,i*nv+nv+k,i*nv+nv+j))
    F.append(tuple(range(nv))[::-1]);F.append(tuple(range(nu*nv,nu*nv+nv)));return mesh(V,F)
def rollmat():
    m=Mat('rl',rough=.36,coat=.5,cr=.2,sss=.3,sr=(.004,.002,.0006),ss=1);n=m.noise(60,6,.6);a=m.ao(.006);s=m.n('ShaderNodeSeparateXYZ');m.l(m.co(),s.inputs[0]);h=m.math('ADD',m.math('MULTIPLY',s.outputs[2],24),m.math('MULTIPLY',n,.55));m.to(m.mix(m.ramp(a,[(.25,1.),(.75,0.)]),m.ramp(h,[(.25,'#f0cf8c'),(.52,'#dda04a'),(.78,'#a9591b')]),'#4a200c'),'Base Color');m.bump(n,.4,.0014);return m
def onroll(loc,rot,s=1,sd=0,cut=None):
    m=rollmat();o=obj(rollmesh(m,s,sd),m,'roll');M=Matrix.LocRotScale(Vector(loc),Euler(rot),None);o.matrix_world=M;su=Mat('su',col='#fffdf8',rough=.45,sss=.5,ss=.001);bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();dg.update();O=[o]
    for i in range(46):
        a=R.gauss(sd,1.1);r=.024*s*math.sqrt(R.random());h=o.ray_cast(Vector((math.cos(a)*r,math.sin(a)*r,.2)),Vector((0,0,-1)))
        if h[0]:
            p=M@(h[1]+Vector((0,0,.0006)))
            if cut and any((p-Vector(q[:3])).length<q[3]+.001 for q in cut): continue
            O.append(obj(ico(R.uniform(.0009,.0016),2,lambda v:v*(1+.2*N3(v*900+Vector((i,0,0))))),su,'su',p))
    if cut: q=o.modifiers.new('r','REMESH');q.mode='VOXEL';q.voxel_size=.0006;q.use_smooth_shade=True;bitecut([o],cut,crumb('#efce88','#fbe9b8','#c98f48',sc=300,bump=.0020))
    return O
def bag():
    p=Mat('bag',rough=.78,sss=.15,sr=(.002,.0016,.001),ss=1);p.to(p.ramp(p.noise(20,5),[(.3,'#d6c3aa'),(.7,'#e9dcc8')]),'Base Color');v=p.vor(26,None,'DISTANCE_TO_EDGE');p.bump(p.noise(28,4,.5,None,1.2),.6,.0040);p.bump(p.ramp(v,[(0,0.),(.12,1.)]),.35,.0014);V=[];F=[];na=200;Q=[(.046,.030,0,0),(.0475,.0315,.020,0),(.0480,.0325,.045,0),(.0470,.0325,.066,0),(.0465,.0325,.079,0),(.0490,.0350,.0835,0),(.0520,.0380,.0810,0),(.0528,.0388,.0680,0),(.0520,.0380,.0590,0)];K=[]
    for i in range(len(Q)-1):
        for k in range(7): t=k/7;K.append([Q[i][j]*(1-t)+Q[i+1][j]*t for j in range(3)])
    K.append(Q[-1][:3])
    for a_,b_,z in K:
        for i in range(na):
            a=i/na*TAU;c,s=math.cos(a),math.sin(a);k=1/(abs(c)**5+abs(s)**5)**.2;x,y=c*k*a_,s*k*b_;g=.0022*N3(Vector((x*45,y*45,z*38)))+.0014*(1-abs(N3(Vector((x*80,y*80,z*70))))*3);V.append((x*(1+g*16),y*(1+g*22),z+.0030*N3(Vector((c*2,s*2,7)))*(z>.05)))
    for k in range(len(K)-1):
        for i in range(na): j=(i+1)%na;F.append((k*na+i,k*na+j,k*na+na+j,k*na+na+i))
    F.append(tuple(range(na))[::-1]);o=obj(mesh(V,F),p,'bag');mod(o,'SOLIDIFY',thickness=.0004)
def rolls():
    bag();E=foods.E
    if E<2: onroll((.018,.004,.0700),(1.0,.12,.3),.98,1.2)
    if E<1: onroll((-.020,-.006,.0730),(.95,-.12,-.2),1.0,.2)
    return dict(pitch=24,yaw=14)
def rollbit():
    onroll((0,0,0),(1.05,0,0),1,.2,[(.022,-.004,.020,.0175),(.004,-.008,.028,.0150)]);return dict(pitch=10,yaw=8)
# ── 이단 케이크 (가게 장식) ──
def tier(col=('#ee7f9f','#f7a3ba'),swag=1,white=0):
    m=soft(col[0],col[1],.42,.0004);cr=m if not white else W.cream();wt=W.cream()
    for r,z0,h in((.105,0,.070),(.072,.070,.066)):
        obj(lathe(crv([(0,z0),(r,z0),(r,z0+h-.006),(r-.006,z0+h),(0,z0+h+.0006)],6),160),cr,'t')
        n=int(TAU*r/.0170)
        for i in range(n): a=i/n*TAU;o=shellpipe((math.cos(a)*(r+.001),math.sin(a)*(r+.001),z0+.0055),a+math.pi/2+.25,cr,1.05)
        q=r-.008;n=int(TAU*q/.0165)
        if z0>0:
            for i in range(n): a=i/n*TAU;shellpipe((math.cos(a)*q,math.sin(a)*q,z0+h+.004),a+math.pi/2+.25,cr,1.0)
        if swag: # 늘어뜨린 레이스 크림
            k=8 if r>.09 else 6
            V=[];F=[];nu=k*70;nv=7
            for i in range(nu):
                a=i/nu*TAU;s=(a*k/TAU)%1;d=math.sin(math.pi*s)**.8;z=z0+h*.93-h*.30*d;ru=math.sin(i*TAU/14)
                for j in range(nv): v=j/(nv-1);V.append((math.cos(a)*(r+.0010+.0060*math.sin(v*2.6)+.0032*ru*v),math.sin(a)*(r+.0010+.0060*math.sin(v*2.6)+.0032*ru*v),z-.0145*v+.0012*ru*v))
            for i in range(nu):
                for j in range(nv-1): a=i*nv+j;b=((i+1)%nu)*nv+j;F.append((a,b,b+1,a+1))
            o=obj(mesh(V,F),cr,'sw');mod(o,'SOLIDIFY',thickness=.0016)
        else:
            n=int(TAU*r/.024)
            for i in range(n): a=i/n*TAU;o=rosette((math.cos(a)*r,math.sin(a)*r,z0+h*.52),cr,.72,8,1.4,.010,.0165);o.rotation_euler=Vector((math.cos(a),math.sin(a),0)).to_track_quat('Z','Y').to_euler()
    for i in range(5): a=i*TAU/5;d=.024;rosette((math.cos(a)*d,math.sin(a)*d,.1365),wt,.75);cherry((math.cos(a)*d,math.sin(a)*d,.152),(R.uniform(-.2,.2),R.uniform(-.2,.2),a),1.18,1,('#8f0512','#c70e20'))
    if white:
        for i in range(5): a=i*TAU/5+.4;d=.090;cherry((math.cos(a)*d,math.sin(a)*d,.082),(0,.1,a),1.15,1,('#8f0512','#c70e20'))
    obj(lathe(crv([(0,-.002),(.118,-.002),(.124,-.001),(.124,.0005),(.118,.0010),(0,.0010)],3),120),speck(),'pl');return dict(pitch=16,yaw=10)
if __name__=='__main__':
    res,sam=int(sys.argv[1]),int(sys.argv[2])
    for j in sys.argv[3:]:
        k,e=(j[:-1],int(j[-1])) if j[-1].isdigit() else (j,0);t=time.time();lib.R.seed(7);lib.reset();foods.E=e;o=globals()[k]();o.update(res=res,samples=sam,shadow=False);lib.shoot(f'out/n_{j}.png',**o);print('OK',j,round(time.time()-t),flush=True)
