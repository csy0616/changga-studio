import sys;sys.path.insert(0,__import__('os').path.dirname(__file__))
from lib import *
E=0
N=dict(apple=5,popcorn=6,cake=4,cocoa=4,dango=3,yakgwa=5,omija=4,ramen=5,ade=4,tako=6,ramune=4,cola=4,hotdog=5,matcha=4,egg=3,latte=4,ginger=5,chicken=4,hotteok=5)
def apple():
    def f(v):
        r=v.length;n=v/r;h=math.hypot(n.x,n.y);a=math.atan2(n.y,n.x);k=.040*(1+.030*math.cos(a*5+.4)*(1-max(0,n.z)))*(1+.035*noise.noise(n*1.6))
        z=n.z*.94-(.30*math.exp(-h*h*7) if n.z>0 else -.24*math.exp(-h*h*8));return Vector((n.x*k*1.03,n.y*k*1.03,z*k))
    m=Mat('candy',rough=.05,coat=1,cr=.015,sss=.28,sr=(.012,.002,.001),ss=1,spec=.7);c=m.co((1,1,.35));st=m.noise(120,6,.6,c,.6);b=m.noise(22,3)
    col=m.ramp(st,[(.3,'#6d0207'),(.55,'#a30710'),(.78,'#c81a17')]);m.to(m.mix(m.ramp(b,[(.52,0.),(.72,.62)]),col,'#d2551c'),'Base Color');m.bump(m.noise(38,3,.5),.10,.0009);m.bump(m.ramp(m.vor(300),[(.0,1.),(.09,0.)]),.10,.0004)
    A=obj(ico(.04,6,f),m,'a',(0,0,.128));w=woodmat('#ead0a0','#c39a60')
    tube([[(0,0,.0),(.0004,0,.05),(0,0,.105)]],.0031,w)
    drip=[(0,-.012),(.012,-.0115),(.0215,-.006),(.0235,-.001),(.020,.004),(.010,.007),(0,.008)];p=lathe(crv(drip,6),96)
    for v in p.vertices:
        a=math.atan2(v.co.y,v.co.x);v.co.xy*=1+.14*math.sin(a*3+1)+.07*math.sin(a*7)
    obj(p,m,'d',(0,0,.0965));t=lathe(crv([(0,-.010),(.0045,-.0085),(.0055,-.004),(.0042,.004),(.0036,.012)],6),32);obj(t,m,'t',(0,0,.089))
    fl=Mat('flesh',rough=.30,coat=.25,sss=.6,sr=(.004,.003,.0014),ss=1);fl.to(fl.ramp(fl.noise(210,6,.6,fl.co((1,1,.5))),[(.3,'#ead79a'),(.6,'#fbf1cf')]),'Base Color');fl.bump(fl.noise(420,4),.5,.0008)
    if E: bitecut([A],[(-.036,-.026,.141,.021),(-.008,-.040,.146,.021),(.020,-.036,.137,.022),(-.030,-.024,.118,.022)][:E],fl)
    if E>=5: A.hide_render=True
    bpy.context.view_layer.update()
    for o in list(bpy.data.objects):
        if o.type in('MESH','CURVE') and o.parent is None: o.matrix_world=Matrix.Rotation(math.radians(13),4,'Y')@o.matrix_world
    return dict(pitch=9,yaw=10,shadow=False)
def kernel(seed):
    q=Vector((seed*3.1,seed*7.7,seed*1.3));L=[(Vector((0,0,0)),1.)]+[(Vector((math.sin(i*2.4+seed),math.cos(i*2.4+seed*1.7),math.sin(i*1.7+seed)*.9)).normalized()*.80,.60+.20*math.sin(i*3+seed)) for i in range(6)]
    def f(v):
        n=v.normalized();t=0
        for c,r in L:
            b=n.dot(c);d=b*b-c.length_squared+r*r
            if d>0: t=max(t,b+math.sqrt(d))
        t=max(t,.55);w=noise.fractal(n*2.1+q,1.0,2.0,3);cell=noise.voronoi(n*3.4+q)[0][0];return n*t*(1-.34*max(0,.42-cell)*0+.16*w-.05*math.exp(-((noise.voronoi(n*1.5+q*.7)[0][1]-noise.voronoi(n*1.5+q*.7)[0][0])/.10)**2)+.035*noise.noise(n*7+q))
    return ico(1,6,f)
def popmat():
    m=Mat('pop',rough=.62,sss=.75,sr=(1,.62,.30),ss=.05,spec=.35);p=m.ao(.35);c=m.ramp(p,[(.10,'#c07a22'),(.42,'#f6d27c'),(.78,'#fff4da')]);y=m.ramp(m.noise(1.3,3),[(.50,0.),(.72,.55)]);m.to(m.mix(y,c,'#f4cf75'),'Base Color');m.bump(m.noise(9,5),.25,.03);return m
def popcorn():
    pm=popmat();K=[kernel(i+1) for i in range(6)]
    n=0
    for lay,(z,rad,num) in enumerate([(.098,.046,20),(.107,.050,26),(.117,.046,22),(.127,.036,16),(.136,.023,9),(.143,.008,3)]):
        for i in range(num):
            n+=0
            if E and z>.143-.0085*E*1.0-(.004*((i*7)%5)/5) : R.random();continue
            if E>=6: continue
            a=i*2.39996+lay;r=rad*math.sqrt((i+.5)/num);o=obj(K[n%6].copy(),pm,'k',(math.cos(a)*r+R.uniform(-.002,.002),math.sin(a)*r+R.uniform(-.002,.002),z+R.uniform(-.004,.004)),(R.random()*6,R.random()*6,R.random()*6),R.uniform(.0062,.0082));n+=1
    m=Mat('pbox',rough=.55,coat=.12);uv=m.n('ShaderNodeTexCoord').outputs['UV'];w=m.n('ShaderNodeSeparateXYZ');m.l(uv,w.inputs[0]);s=m.math('FRACT',m.math('MULTIPLY',w.outputs[0],10));st=m.math('GREATER_THAN',s,.5);m.to(m.mix(st,'#f4ecdc','#b3140f'),'Base Color');m.bump(m.noise(90,6),.12,.0005);m.bump(m.noise(9,2),.35,.002)
    pr=[(.0465,.0),(.0475,.0005)]+[(.0475+.0155*t/14,.0005+.1085*t/14) for t in range(1,15)];pr+=[(.0642,.1095),(.0642,.1112),(.0626,.1117),(.0615,.1105)]+[(.0612-.0155*t/14,.109-.1085*t/14) for t in range(15)];b=lathe(pr,200)
    for v in b.vertices:
        a=math.atan2(v.co.y,v.co.x);v.co.xy*=1+.0045*math.sin(a*3+v.co.z*22)+.003*math.sin(a*7+1)*v.co.z*8
    obj(b,m,'b');obj(lathe([(0,.002),(.046,.002)],64),m)
    if E: obj(lathe([(0,.150-.0175*E-.030),(.056-.0024*E,.150-.0175*E-.030)],64),pm);[obj(K[i%6].copy(),pm,'k',(math.cos(i*2.4)*.050*math.sqrt(i/26)*(1-.035*E),math.sin(i*2.4)*.050*math.sqrt(i/26)*(1-.035*E),.150-.0175*E-.027),(i,i*2,i*3),.0074) for i in range(26 if E<6 else 5)]
    for (x,y,r) in [(.070,-.040,1.1),(-.074,-.036,2.3),(.045,-.068,4.4),(.088,-.010,.4)]: obj(K[int(r*2)%6].copy(),pm,'k',(x,y,.0068),(r,r*2,r*3),.0078)
    return dict(pitch=20,yaw=14)
def sponge(a='#f0cd82',b='#d9a24e'):
    m=Mat('sp',rough=.92,sss=.35,sr=(.003,.0018,.0008),ss=1,spec=.15);v=m.vor(330);v2=m.vor(820);n=m.noise(60,8,.7);m.to(m.mix(m.ramp(v,[(.05,.85),(.30,0.)]),m.ramp(n,[(.3,b),(.6,a),(.8,'#f8e0a6')]),'#a86c28'),'Base Color');m.bump(m.ramp(v,[(.0,0.),(.36,1.)]),.95,.0016);m.bump(m.ramp(v2,[(.0,0.),(.4,1.)]),.6,.0006);return m
def cream(): m=Mat('cr',col='#fdf7ec',rough=.34,sss=.85,sr=(.004,.003,.002),ss=1,spec=.4);m.bump(m.noise(120,4),.10,.0006);return m
def straw(seed=1,L=.024):
    P=[];n=150;pr=[]
    for k in range(17):
        z=-1+2*k/16
        for i in range(max(1,int(26*math.sqrt(max(0,1-z*z*.96))))): pass
    pts=[]
    for i in range(150): z=1-2*(i+.5)/150;a=i*2.39996;pts.append(Vector((math.cos(a)*math.sqrt(1-z*z),math.sin(a)*math.sqrt(1-z*z),z)))
    def f(v):
        nn=v.normalized();z=nn.z;r=(1-.44*max(0,-z)**1.2)*(1+.03*noise.noise(nn*2+Vector((seed,0,0))));d=max(nn.dot(p) for p in pts);dim=math.exp(-((1-d)/.0032));return Vector((nn.x*r*.62,nn.y*r*.62,z*.80-.18*math.exp(-(nn.x**2+nn.y**2)*6)*(z>0)))*L*(1-.055*dim)
    m=Mat('st',rough=.24,coat=.55,cr=.08,sss=.35,sr=(.006,.0012,.0006),ss=1,spec=.6);c=m.n('ShaderNodeTexCoord').outputs['Generated'];s=m.n('ShaderNodeSeparateXYZ');m.l(c,s.inputs[0]);m.to(m.ramp(s.outputs[2],[(.1,'#9b0410'),(.70,'#c40f14'),(.93,'#e2562f'),(1,'#f3b98a')]),'Base Color');b=obj(ico(1,6,f),m,'straw');sm=Mat('seed',col='#e0b04c',rough=.35);sd=ico(1,2)
    e=bpy.data.objects.new('g',None);link(e);b.parent=e
    for p in pts:
        if p.z>.93: continue
        q=f(p);o=obj(sd.copy(),sm,'s',q*1.0,(0,0,0),(.00052,.00028,.00085));o.rotation_euler=p.to_track_quat('Y','Z').to_euler();o.parent=e
    lm=Mat('leaf',col='#3f7a26',rough=.5,sss=.25,sr=(.001,.002,.0005),ss=1);lm.bump(lm.noise(260),.3,.0004)
    for i in range(9):
        a=i*.698+R.random()*.3;l=.012+R.random()*.004;V=[];F=[]
        for k in range(9):
            t=k/8;w=.0032*math.sin(math.pi*min(1,t*.9+.12))**.8*(1-t*.55);r=t*l
            for s in(-1,0,1): V.append((r*math.cos(a)-s*w*math.sin(a),r*math.sin(a)+s*w*math.cos(a),L*.66+.0045*math.sin(t*2.6)*(1 if i%2 else .4)-abs(s)*.0006-.006*t*t*(i%3)))
        for k in range(8):
            for s in(0,1): q=k*3+s;F.append((q,q+1,q+4,q+3))
        o=obj(mesh(V,F),lm);mod(o,'SOLIDIFY',thickness=.0004);sub(o,1);o.parent=e
    return e
def cake():
    pl=[(0,.0),(.050,.0),(.056,.0025),(.082,.0085),(.088,.0115),(.0885,.0128),(.0868,.0128),(.080,.0100),(.056,.0055),(.050,.0045),(0,.0045)];obj(lathe(crv(pl,5),160),ceramic('#f1ede4',True),'pl')
    def wedge(z0,z1,ex=0,wav=0,cap=.003):
        V=[];F=[];O=[]
        A=(-.058-ex,0);n=14
        out=[(A[0]+ (.036+ex-A[0])*t/n*1.0,-(.0335+ex)*t/n) for t in range(n)]+[(.036+ex+.016*math.cos(q),(.0335+ex)*math.sin(q)/1.0) for q in [(-math.pi/2)+math.pi*k/16*1.0 for k in range(17)]][0:17]+[(A[0]+(.036+ex-A[0])*(1-t/n),(.0335+ex)*(1-t/n)) for t in range(1,n)]
        nz=8;N=len(out)
        for k in range(nz+1):
            t=k/nz;z=z0+(z1-z0)*t
            for i,(x,y) in enumerate(out):
                g=noise.noise(Vector((x*90,y*90,z*110)))*wav;V.append((x*(1+g),y*(1+g),z+noise.noise(Vector((x*60,y*60,3+k)))*wav*.02*(1 if 0<k<nz else 1)))
        for k in range(nz):
            for i in range(N): j=(i+1)%N;F.append((k*N+i,k*N+j,k*N+N+j,k*N+N+i))
        F.append(tuple(range(N))[::-1]);F.append(tuple(range(nz*N,nz*N+N)));me=bpy.data.meshes.new('w');me.from_pydata(V,[],F);me.update()
        for p in me.polygons: p.use_smooth=False
        return me
    sp=sponge();cr=cream();b=.0052
    for a,c,m,ex,w in [(0,.0175,sp,0,.010),(.0175,.0262,cr,.0004,.022),(.0262,.0432,sp,0,.010),(.0432,.0520,cr,.0014,.022)]:
        o=obj(wedge(b+a,b+c,ex,w),m);mod(o,'BEVEL',width=.0016 if m is cr else .0006,segments=4,limit_method='ANGLE',angle_limit=.6);mod(o,'WEIGHTED_NORMAL')
        if m is cr:
            for p in o.data.polygons: p.use_smooth=True
    WC=[o for o in bpy.data.objects if o.name.startswith('o') and o.type=='MESH']
    # 단면의 딸기 조각
    im=Mat('cut',rough=.25,coat=.5,sss=.4,sr=(.005,.002,.001),ss=1);co=im.co();d=im.n('ShaderNodeVectorMath');d.operation='LENGTH';im.l(co,d.inputs[0]);im.to(im.ramp(d.outputs[1],[(.0,'#fbd9cf'),(.0030,'#f0928a'),(.0060,'#d8252c'),(.0085,'#b30a16')]),'Base Color')
    for t,s in [(.30,.8),(.50,1),(.70,.95),(.88,1.05)]:
        for sd in(-1,1):
            x=-.058+.094*t;y=sd*.0335*t;o=obj(ico(.0066*s,4),im,'c',(x,y-sd*.0021,b+.0218),(0,0,sd*.343),(1.25,.45,.62))
    # 옆면을 감싼 생크림과 윗면 짤주머니 크림
    V=[];F=[];n=26
    for k in range(9):
        z=b+.0004+.0515*k/8
        for i in range(n+1): q=-math.pi/2*.98+math.pi*.98*i/n;rr=1+.012*noise.noise(Vector((i*.5,k*.9,1)));V.append((.036+.0185*math.cos(q)*rr,.0349*math.sin(q)*rr,z))
    for k in range(8):
        for i in range(n): a=k*(n+1)+i;F.append((a,a+1,a+n+2,a+n+1))
    o=obj(mesh(V,F),cr);mod(o,'SOLIDIFY',thickness=.0026,offset=1);sub(o,1)
    def swirl(x,y,z,s):
        P=[];Fc=[];st=8;H=46;W=st*6
        for k in range(H+1):
            t=k/H;r=(.0098*(1-t)**.75*(.55+.45*math.sin(min(1,t*5+.35)*1.57)))*s+.0002
            for i in range(W): a=i/W*6.2832;q=1+.17*math.cos(a*st);P.append((x+math.cos(a+t*2.6)*r*q+.0012*t*t,y+math.sin(a+t*2.6)*r*q,z+.0135*s*t))
        for k in range(H):
            for i in range(W): j=(i+1)%W;Fc.append((k*W+i,k*W+j,k*W+W+j,k*W+W+i))
        obj(mesh(P,Fc),cr)
    for y,x in [(-.021,.036),(0,.0425),(.021,.036)]: swirl(x,y,b+.0515,.92)
    swirl(.008,0,b+.0515,1.18);e=straw(2,.0205);e.location=(.008,0,b+.0515+.0205);e.rotation_euler=(.10,.16,.4)
    lf=Mat('mint',rough=.45,sss=.3,sr=(.001,.003,.0005),ss=1,col='#4c9a35');lf.bump(lf.noise(130,3),.6,.0012)
    for a in(.5,1.5):
        V=[];F=[]
        for k in range(11):
            t=k/10;w=.0062*math.sin(math.pi*t**.8)*(1+.10*(k%2))
            for s in range(-3,4): V.append((-.0045-t*.018*math.cos(a-1),(t*.018)*math.sin(a-1)+s/3*w,b+.0545+.006*math.sin(t*2.7)+abs(s)*.0006))
        for k in range(10):
            for s in range(6): q=k*7+s;F.append((q,q+1,q+8,q+7))
        o=obj(mesh(V,F),lf);sub(o,1);mod(o,'SOLIDIFY',thickness=.0003)
    sg=Mat('ic',col='#ffffff',rough=.9,sss=.4,ss=.0005)
    for i in range(130): a=R.random()*6.28;r=.045+R.random()*.038;x,y=math.cos(a)*r,math.sin(a)*r;obj(ico(.00026+R.random()*.0002,1),sg,'s',(x,y,.0062+max(0,(r-.056))*.21))
    if E:
        cf=sponge('#f4d890','#e2ad58');lim=-.058+.094*[0,.34,.62,.86,9][E]
        for o in list(bpy.data.objects):
            if o.name.startswith('cut') or o.name.startswith('pl') or o.type not in('MESH','CURVE','EMPTY'): continue
            if o in WC: continue
            x=o.location.x if o.parent is None else o.parent.location.x
            if x<lim+(.013 if o.name.startswith('c') else .002) and not (o.name.startswith('s.') and o.parent is None) : o.hide_render=True
        if E>=4:
            for o in WC: o.hide_render=True
        else:
            for k,(z0,z1,mm) in enumerate(((-.01,.0229,cf),(.0229,.0312,cr),(.0312,.0482,cf),(.0482,.09,cr))):
                pass
            for o in WC: bitecut([o],[(lim-.012+.003*j,-.024+.024*j,b+.026,.0300) for j in range(3)]+[(lim-.040,0,b+.026,.046)],cr if o.data.materials[0].name.startswith('cr') else cf)
    return dict(pitch=24,yaw=-34)

def bowl(mat,pr,seg=160): return obj(lathe(crv(pr,6),seg),mat,'bowl')
def liquid(mat,r,z,rip=0):
    V=[(0,0,z)];F=[];n=90;K=24
    for k in range(1,K+1):
        for i in range(n): a=i/n*6.28318;q=r*k/K;V.append((q*math.cos(a),q*math.sin(a),z+(.0006*max(0,(k-K+3)/3) )+rip*noise.noise(Vector((q*math.cos(a)*60,q*math.sin(a)*60,0)))))
    for i in range(n): F.append((0,1+i,1+(i+1)%n))
    for k in range(K-1):
        for i in range(n): j=(i+1)%n;F.append((1+k*n+i,1+k*n+n+i,1+k*n+n+j,1+k*n+j))
    return obj(mesh(V,F),mat,'liq')
def mug(mat):
    bowl(mat,[(0,.0),(.030,.0),(.034,.0012),(.0365,.004),(.0378,.012),(.0380,.045),(.0382,.080),(.0378,.0838),(.0366,.0848),(.0354,.0838),(.0350,.078),(.0347,.020),(.0325,.009),(.024,.0062),(0,.006)])
    P=[(.0365,0,.070),(.046,0,.0725),(.0585,0,.066),(.0625,0,.050),(.0585,0,.032),(.049,0,.0215),(.0368,0,.0205)];c=tube([[(*p,1.25 if i in(0,6) else 1) for i,p in enumerate(P)]],.0052,mat,res=16);c.scale=(1,1.28,1);return c
def cocoa():
    m=Mat('enam',col='#b01510',rough=.20,coat=.75,cr=.05,spec=.5);m.bump(m.noise(14,3),.10,.0015);mug(m);ch=Mat('ch',rough=.20,coat=.5,sss=.25,sr=(.003,.001,.0004),ss=1);b=ch.vor(560);ch.to(ch.mix(ch.ramp(ch.noise(60,5),[(.38,0.),(.7,1.)]),'#2c0f05','#5a2a12'),'Base Color');ch.bump(ch.ramp(b,[(.0,0.),(.12,1.)]),.5,.0005);LV=.0745-.0150*E;liquid(ch,.0350,LV)
    mm=Mat('mm',col='#fff7f0',rough=.75,sss=.9,sr=(.005,.0038,.003),ss=1,spec=.2);mm.bump(mm.noise(700,5),.16,.0003);pk=Mat('mmp',col='#fbd3d6',rough=.75,sss=.9,sr=(.005,.003,.003),ss=1,spec=.2);pk.bump(pk.noise(700,5),.16,.0003)
    pr=crv([(0,-.0068),(.0055,-.0066),(.0078,-.0048),(.0080,0),(.0078,.0048),(.0055,.0066),(0,.0068)],6);pos=[(-.017,.004,.0790,.2,.1),(.001,-.018,.0785,.3,1.4),(.017,.001,.0795,.9,.4),(.002,.018,.0785,1.3,.2),(-.001,.001,.0830,.5,2.0),(-.018,-.014,.0775,1.45,1),(.018,-.015,.0775,.2,2.4),(-.014,.019,.0775,.8,.7),(.019,.017,.0775,1.2,1.8),(.008,-.006,.0885,1.1,.9)]
    for i,(x,y,z,a,b) in enumerate(pos):
        if i>=10-E*2.6: continue
        z=z-.0150*E;o=obj(lathe(pr,48),pk if i%4==1 else mm,'m',(x,y,z),(a,b*.4,b),1+.10*math.sin(i*5))
    cc=Mat('cc',col='#4a1f0c',rough=.95)
    for i in range(0 if E else 170): a=R.random()*6.28;r=abs(R.gauss(0,.011));x,y=math.cos(a)*r+.002,math.sin(a)*r; o=obj(ico(R.uniform(.00012,.00034),1),cc,'d',(x,y,(.0921-r*.42 if E==0 else -1)+R.uniform(-.0006,.0004)))
    return dict(pitch=31,yaw=24)
def dango():
    pl=Mat('gl',rough=.28,coat=.45,cr=.1);n=pl.noise(24,8,.62);v=pl.vor(260);pl.to(pl.mix(pl.ramp(v,[(.08,.8),(.18,0.)]),pl.ramp(n,[(.3,'#25404a'),(.55,'#3c6470'),(.75,'#6e979c')]),'#1c2c33'),'Base Color');pl.bump(pl.noise(40,4),.2,.0015)
    V=[];F=[];nx,ny=60,28
    for j in range(ny+1):
        for i in range(nx+1):
            u,w=i/nx*2-1,j/ny*2-1;k=(abs(u)**7+abs(w)**7)**(1/7);V.append((u*.098*(1+.01*noise.noise(Vector((u*3,w*3,1)))),w*.043,.004+.0075*max(0,k-.72)**1.6*9*.35+.0006*noise.noise(Vector((u*6,w*4,5)))))
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i;F.append((a,a+1,a+nx+2,a+nx+1))
    o=obj(mesh(V,F),pl);mod(o,'SOLIDIFY',thickness=.004,offset=-1);mod(o,'BEVEL',width=.0014,segments=3,limit_method='ANGLE',angle_limit=.7);w=woodmat('#e3c48d','#b08a50')
    C=[('#f0a3b0',(.0055,.0022,.002)),('#fbf4e6',(.0055,.004,.003)),('#a7c277',(.003,.0045,.0015))]
    M=[]
    for c,sr in C: m=Mat('mo',col=c,rough=.36,sss=.8,sr=sr,ss=1,coat=.35,cr=.18,spec=.45);m.bump(m.noise(70,4),.12,.0008);m.bump(m.noise(520,3),.06,.0002);M.append(m)
    gz=Mat('gz',rough=.10,coat=.8,cr=.04,sss=.4,sr=(.004,.0015,.0004),ss=1);gz.to(gz.ramp(gz.noise(70,5),[(.3,'#5b2406'),(.6,'#a2500f'),(.8,'#d08a2c')]),'Base Color');gz.bump(gz.noise(50,3),.15,.0008)
    for r,(y,z,an,kind) in list(enumerate([(-.020,.0195,.07,0),(.0065,.0195,-.03,1),(.0275,.0195,.05,0)]))[E:]:
        for i in range(3):
            sd=r*5+i
            def f(v,sd=sd): n=v.normalized();return Vector((n.x*.0128,n.y*.0150,n.z*.0143))*(1+.045*noise.noise(n*1.4+Vector((sd,0,0))))
            x=-.028+i*.0262;o=obj(ico(1,5,f),gz if kind else M[i],'b',(x,y+x*math.tan(an),z),(0,0,an))
        t=math.tan(an);tube([[(-.075,y-.075*t,z),(0,y,z),(.088,y+.088*t,z-.001)]],.00155,w)
    sy=Mat('sy',rough=.06,coat=1,trans=.3,col='#8a3d0a',ior=1.45);
    for x,y,r in [(-.012,.0035,.017),(.018,.0085,.014)]: o=obj(ico(1,5,lambda v:Vector((v.x*r*(1+.2*noise.noise(v*2+Vector((x*90,0,0)))),v.y*r*.62,max(v.z,-.2)*.0011))),sy,'p',(x,y,.0046))
    return dict(pitch=36,yaw=22)
def yakgwa():
    c=ceramic('#dfe6df',True);bowl(c,[(0,.0),(.034,.0),(.037,.004),(.036,.008),(.050,.0125),(.078,.0175),(.084,.0205),(.0845,.0218),(.0825,.0218),(.076,.0190),(.050,.0145),(0,.0135)]);H=.0136
    y=Mat('yk',rough=.16,coat=.85,cr=.07,sss=.35,sr=(.004,.0016,.0005),ss=1,spec=.6);n=y.noise(150,8,.65);y.to(y.mix(y.ramp(y.ao(.004),[(.25,1.),(.75,0.)]),y.ramp(n,[(.28,'#4b1d06'),(.5,'#7c3a10'),(.72,'#a95c1f')]),'#381303'),'Base Color');y.bump(n,.35,.0009);y.bump(y.vor(330),.22,.0005)
    pn=Mat('pn',col='#f1dfb0',rough=.32,coat=.3,sss=.6,sr=(.002,.0015,.0008),ss=1)
    def flower(r,h,p=8,d=.14):
        V=[];F=[];N=192;Pz=[(.0,1),(.35,1),(.62,.985),(.80,.965),(.92,.90),(.985,.74),(1,.5),(.985,.26),(.92,.08),(.8,0),(0,0)];K=len(Pz)
        for i in range(N):
            a=i/N*6.28318;q=1-d+d*abs(math.cos(a*p/2))**.55
            for s,z in Pz:
                groove=-.10*math.exp(-((abs(math.sin(a*p/2)))/.12)**2)*0+(-.10*math.exp(-(abs(math.cos(a*p/2))/.16)**2) if s>.3 and z>.5 else 0);ring=-.13*math.exp(-((s-.56)/.05)**2) if z>.9 else 0
                V.append((math.cos(a)*r*s*(q if s>.4 else 1),math.sin(a)*r*s*(q if s>.4 else 1),h*(z+groove+ring)))
        for i in range(N):
            for k in range(K-1): j=(i+1)%N;F.append((i*K+k,j*K+k,j*K+k+1,i*K+k+1))
        o=mesh(V,F);import bmesh;bm=bmesh.new();bm.from_mesh(o);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o);bm.free();return smooth(o)
    for x,y0,z,ro,tl in [(-.027,-.008,H,.2,(0,0)),(.016,-.030,H,.5,(0,0)),(.026,.012,H,.1,(0,0)),(-.012,.030,H,.7,(0,0)),(.002,-.004,H+.0122,.35,(.07,-.05))][:5-E]:
        e=bpy.data.objects.new('e',None);link(e);e.location=(x,y0,z);e.rotation_euler=(*tl,ro);o=obj(flower(.0205,.0125),y,'yk');sub(o,1);o.parent=e
        for i in range(5): a=i*1.2566;q=obj(ico(1,3,lambda v:Vector((v.x*.0011*(1-.35*v.y),v.y*.0026,v.z*.0009))),pn,'pn',(math.cos(a)*.0042,math.sin(a)*.0042,.0126),(0,.1,a-1.57));q.parent=e
        q=obj(ico(.0011,3),pn,'pn',(0,0,.0128));q.parent=e
    for (x,y0,cl) in [(-.050,.022,'#e8a3a8'),(.052,-.014,'#e6cd6c'),(.046,.032,'#8fae6b'),(-.046,-.034,'#5b463b')]:
        m=Mat('ds',col=cl,rough=.75,sss=.3,sr=(.001,.0008,.0006),ss=1);m.bump(m.noise(900,4),.25,.0003);o=obj(flower(.0108,.0072,12,.05),m,'ds',(x,y0,H+.0016),(0,0,.3));o2=obj(flower(.0066,.0024,6,.24),m,'ds',(x,y0,H+.0078),(0,0,.1));q=obj(ico(.0013,3),m,'c',(x,y0,H+.0104))
    return dict(pitch=36,yaw=14)
def omija():
    c=ceramic('#f4f1ea');bowl(c,[(0,.0012),(.017,.0012),(.018,.0),(.0205,.0),(.0212,.0055),(.0205,.0075),(.032,.0165),(.0435,.0335),(.0470,.0480),(.0473,.0500),(.0462,.0504),(.0450,.0480),(.0415,.0345),(.030,.0192),(.015,.0115),(0,.0105)])
    t=Mat('tea',col='#c20f22',rough=.03,trans=.55,ior=1.34,coat=.6,cr=.02,sss=.0);t.to(t.ramp(t.noise(18,2),[(.3,'#a30a1a'),(.7,'#d3203a')]),'Base Color');z=.0418-[0,.0075,.0150,.0225,.0300][E]*.92;liquid(t,[.0446,.0416,.0370,.0295,.012][E],z)
    pn=Mat('pn',col='#f3e2b4',rough=.32,coat=.4,sss=.6,sr=(.002,.0015,.0008),ss=1)
    for x,y,a in [(-.012,.006,.4),(.004,.013,1.9),(.013,-.004,2.8)][:3-max(0,E-1)]: obj(ico(1,3,lambda v:Vector((v.x*.0021*(1-.35*v.y),v.y*.0050,v.z*.0017))),pn,'p',(x,y,z+.0008),(0,.1,a))
    pt=Mat('pt',col='#f6c1cd',rough=.55,sss=.5,sr=(.002,.001,.001),ss=1);pt.bump(pt.noise(300),.2,.0003)
    def petal(cx,cy,cz,s,n=5,ro=0,cup=.35):
        for i in range(n):
            a=i/n*6.283+ro;V=[];F=[];K=9
            for k in range(K+1):
                t=k/K;w=.62*math.sin(math.pi*min(1,t*.88+.08))**.75
                for q in range(-3,4): u=q/3;rr=t*s*(1-.10*(abs(u)<.2)*(t>.9));V.append((cx+math.cos(a)*rr-math.sin(a)*u*w*s*.62,cy+math.sin(a)*rr+math.cos(a)*u*w*s*.62,cz+s*(cup*t*t+.10*u*u*w)))
            for k in range(K):
                for q in range(6): b=k*7+q;F.append((b,b+1,b+8,b+7))
            o=obj(mesh(V,F),pt);mod(o,'SOLIDIFY',thickness=.0002);sub(o,1)
        ys=Mat('ys',col='#e2a92c',rough=.6)
        for i in range(12): a=i*.55;r=s*.22;obj(ico(s*.035,2),ys,'y',(cx+math.cos(a)*r,cy+math.sin(a)*r,cz+s*.16));tube([[(cx,cy,cz),(cx+math.cos(a)*r,cy+math.sin(a)*r,cz+s*.16)]],s*.010,pt)
    petal(-.010*(1-.2*E),-.013*(1-.2*E),z+.0004,.0105)
    bowl(c,[(0,-.0042),(.030,-.0042),(.034,-.0030),(.060,.0030),(.0665,.0065),(.0668,.0076),(.0650,.0072),(.058,.0046),(.030,-.0010),(0,-.0010)]);petal(.049,-.026,.0040,.0118,5,.5,.5)
    return dict(pitch=36,yaw=16)
def ramen():
    m=Mat('ni',col='#d9a41c',metal=1,rough=.24);m.bump(m.noise(30,3),.12,.0012);m.to(m.ramp(m.noise((60),4),[(.3,.18),(.7,.34)]),'Roughness')
    bowl(m,[(0,.0),(.052,.0),(.060,.002),(.0665,.008),(.070,.018),(.0725,.046),(.0745,.0490),(.0765,.0496),(.0768,.0508),(.0738,.0510),(.0710,.0480),(.0685,.020),(.064,.010),(.055,.0052),(0,.0045)])
    for s in(-1,1):
        tube([[(s*.0725,-.016,.041),(s*.083,-.014,.0425),(s*.0905,-.008,.0435),(s*.0915,0,.0435),(s*.0905,.008,.0435),(s*.083,.014,.0425),(s*.0725,.016,.041)]],.0021,m)
        for y in(-.016,.016): obj(ico(.0028,3),m,'r',(s*.0722,y,.041),(0,0,0),(.7,1,1))
    z=.0400-.0062*E;s=Mat('soup',rough=.05,coat=.9,cr=.03,trans=.10,sss=.3,sr=(.004,.0012,.0003),ss=1);n=s.noise(34,5);v=s.vor(150);s.to(s.mix(s.ramp(v,[(.10,.7),(.16,0.)]),s.ramp(n,[(.3,'#8f2406'),(.55,'#bf400c'),(.75,'#d9661a')]),'#e58a1e'),'Base Color');s.bump(s.ramp(v,[(.08,1.),(.17,0.)]),.35,.0005);liquid(s,.0706-.0011*E,z,.0004)
    nm=Mat('nm',col='#f3cb63',rough=.16,coat=.9,cr=.06,sss=.75,sr=(.003,.002,.0008),ss=1);P=[]
    for i in range([92,72,52,32,14,0][E]):
        cx,cy=R.gauss(0,.016),R.gauss(.002,.016);a0=R.random()*6.28;r=R.uniform(.014,.036);p=[];wig=R.uniform(2.6,3.6);ph=R.random()*6;nK=30;dr=R.choice([-1,1])
        for k in range(nK):
            a=a0+dr*k*.17;w=.0030*math.sin(k*wig*.5+ph);x=cx+math.cos(a)*(r+w);y=cy*.8+math.sin(a)*(r+w)*.9;q=math.hypot(x,y)
            if q>.063: x*=.063/q;y*=.063/q
            h=max(0,1-(math.hypot(x,y)/.066)**2);p.append((x,y,z-.0045+.0155*h*(i/92)**.7+.0018*math.sin(k*1.3+ph)))
        P.append(p)
    P and tube(P,.00165,nm,res=6)
    w=Mat('eggw',col='#fbf7ee',rough=.25,coat=.5,sss=.8,sr=(.004,.003,.002),ss=1);yk=Mat('yolk',col='#f08a0c',rough=.10,coat=.9,cr=.03,sss=.8,sr=(.005,.0018,.0003),ss=1);top=z+.0098-.0015*E
    if E<3: obj(ico(1,6,lambda v:Vector((v.x*.0225*(1+.16*noise.noise(Vector((v.x*1.8,v.y*1.8,3)))),v.y*.0195*(1+.16*noise.noise(Vector((v.x*1.8,v.y*1.8,9)))),v.z*.0042+.0012*noise.noise(v*3)))),w,'w',(.018,-.016,top),(.12,.10,.3));obj(ico(1,5,lambda v:Vector((v.x*.0095,v.y*.0095,v.z*.0068))),yk,'y',(.0185,-.0165,top+.0030),(.12,.10,0))
    gr=[Mat('sc',col=c,rough=.35,coat=.3,sss=.4,sr=(.001,.002,.0004),ss=1) for c in('#6c9c34','#b9d67c','#3f7a22')]
    for i in range(46):
        a=R.random()*6.28;r=.052*math.sqrt(R.random());x,y=math.cos(a)*r-.006,math.sin(a)*r+.004
        if math.hypot(x-.018,y+.016)<.022: continue
        q=R.uniform(.0019,.0031);h=.0022;o=obj(lathe([(q*.72,0),(q,0),(q,h),(q*.72,h),(q*.72,0)],24),gr[i%3],'s',(x,y,z+.0030+.0130*max(0,1-(r/.066)**2)),(R.uniform(-.6,.6),R.uniform(-.6,.6),0))
    ch=Mat('chili',col='#a3130a',rough=.3,coat=.4)
    for i in range(60): a=R.random()*6.28;r=.062*math.sqrt(R.random());obj(ico(1,1),ch,'c',(math.cos(a)*r,math.sin(a)*r,z+.0036+.0125*max(0,1-(r/.066)**2)),(R.random()*3,R.random()*3,0),(.0011,.0007,.0003))
    cw=Mat('chop',rough=.32,coat=.4);cw.to(cw.ramp(cw.noise(6,6,.6,cw.co((3,90,90))),[(.3,'#3a1a0b'),(.7,'#6d3a1a')]),'Base Color')
    for y0,y1 in((.030,.020),(.040,.0245)): tube([[(-.086,y0,.0545,1.0),(0,(y0+y1)/2,.0570,1.15),(.100,y1+.006,.0600,1.6)]],.0017,cw)
    return dict(pitch=40,yaw=12)
def ade():
    bpy.context.scene['card']=1
    g=Mat('glass',col='#ffffff',rough=.0,trans=1,ior=1.45);pr=[(0,.0),(.0275,.0),(.0300,.0012),(.0312,.005),(.0345,.1290),(.0341,.1312),(.0333,.1312),(.0329,.1290),(.0297,.012),(.0275,.0085),(0,.008)];clear(g);bowl(g,pr)
    q=Mat('juice',col='#f3f0a4',rough=.0,trans=1,ior=1.33);clear(q,'#f3f0b0')
    TP=.1125-.0245*E;rr=.0295+.0031*(TP-.0122)/.1003;pj=[(0,.0083),(.0272,.0088),(.0295,.0122),(rr,TP),(rr-.0007,TP-.0007),(0,TP-.0011)];E<4 and obj(lathe(pj,128),q,'j')
    ic=clear(Mat('ice',col='#ffffff',rough=.03,trans=1,ior=1.31));ic.bump(ic.noise(60,3),.35,.002)
    for x,y,z,a,b,c in [(p[0],p[1],.019+(p[2]-.019)*(1-.235*E)) + tuple(p[3:]) for p in [(-.012,-.008,.106,.4,.3,.2),(.013,.007,.108,1.1,.5,.9),(.004,-.014,.086,.2,.9,.5),(-.012,.010,.084,.7,.2,1.4),(.013,-.004,.066,.3,1.2,.1),(-.007,-.004,.120,.5,.5,.5)]]:
        bpy.ops.mesh.primitive_cube_add(size=.0185);o=bpy.context.object;o.data.materials.append(ic.m);o.location=(x,y,z);o.rotation_euler=(a,b,c);mod(o,'BEVEL',width=.0030,segments=5);smooth(o.data)
    pe=Mat('peel',rough=.35,coat=.3);pe.to(pe.ramp(pe.noise(60),[(.3,'#2f7a1e'),(.7,'#5ba032')]),'Base Color');pe.bump(pe.vor(700),.3,.0004)
    pu=Mat('pulp',rough=.12,coat=.6,sss=.6,sr=(.004,.005,.001),ss=1,trans=.25);co=pu.co();sp=pu.n('ShaderNodeSeparateXYZ');pu.l(co,sp.inputs[0]);an=pu.math('ARCTAN2',sp.outputs[1],sp.outputs[0]);seg=pu.math('ABSOLUTE',pu.math('SINE',pu.math('MULTIPLY',an,4.5)));ln=pu.n('ShaderNodeVectorMath');ln.operation='LENGTH';pu.l(co,ln.inputs[0]);rd=ln.outputs[1];f=pu.math('MULTIPLY',pu.ramp(seg,[(.10,0.),(.20,1.)]),pu.math('MULTIPLY',pu.ramp(rd,[(.0018,0.),(.0030,1.)]),pu.ramp(rd,[(.0172,1.),(.0184,0.)])));fib=pu.noise(9,5,.6,pu.co((55,55,8)));pu.to(pu.mix(f,'#f3f5d8',pu.ramp(fib,[(.3,'#8fb52a'),(.7,'#cfe06a')])),'Base Color');pu.bump(f,.5,.0007);pu.bump(fib,.25,.0004)
    def slice(loc,rot):
        a=obj(lathe([(.0196,-.0019),(.0212,-.0017),(.0216,0),(.0212,.0017),(.0196,.0019)],96),pe,'p',loc,rot);b=obj(lathe([(0,-.0018),(.0197,-.0018),(.0197,.0018),(0,.0018)],96),pu,'u',loc,rot)
    slice((.031,-.006,.1345),(1.42,.0,.55));slice((-.004,-.0235,.026+.056*(1-.24*E)),(1.50,.05,.05));slice((.006,.021,.028+.028*(1-.24*E)),(1.45,.1,.3))
    lf=Mat('mint',rough=.42,sss=.35,sr=(.001,.003,.0005),ss=1);lf.to(lf.ramp(lf.noise(120),[(.3,'#2c7426'),(.7,'#5aa63e')]),'Base Color');lf.bump(lf.noise(170,3),.7,.0014)
    for i in range(9):
        a=i*2.4;L=.014+.006*(i%3)/2;V=[];F=[];up=.35+.22*(i%3)
        for k in range(13):
            t=k/12;w=L*.36*math.sin(math.pi*t**.72)*(1+.09*(k%2))
            for s in range(-3,4): u=s/3;r=t*L;V.append((-.012+math.cos(a)*r*math.cos(up)-math.sin(a)*u*w,-.002+math.sin(a)*r*math.cos(up)+math.cos(a)*u*w,(.127-.0245*E*.9)+r*math.sin(up)-.35*L*t*t*(i%2)+abs(u)*w*.35))
        for k in range(12):
            for s in range(6): b=k*7+s;F.append((b,b+1,b+8,b+7))
        o=obj(mesh(V,F),lf);mod(o,'SOLIDIFY',thickness=.00025);sub(o,1)
    bb=Mat('bub',col='#ffffff',rough=0,trans=1,ior=1.0/1.33)
    for i in range(150): a=R.random()*6.28;z=.012+R.random()*(TP-.0145);r=(.0290+.0031*(z-.012)/.1)*R.uniform(.80,.985);obj(ico(R.uniform(.00025,.00075),2),bb,'b',(math.cos(a)*r,math.sin(a)*r,z))
    dr=Mat('dew',col='#ffffff',rough=0,trans=1,ior=1.33)
    for i in range(150): a=R.random()*6.28;z=.008+R.random()*.105;r=.0313+.0032*(z/.129);s=abs(R.gauss(0,.0006))+.0003;obj(ico(s,2),dr,'d',(math.cos(a)*r,math.sin(a)*r,z),(0,0,0),(1,1,1.2))
    return dict(pitch=13,yaw=10)

def shell(pr,mat,n=6,seg=140): return obj(lathe(crv(pr,n),seg),mat,'bowl')
def tako():
    w=woodmat('#ecd5a4','#cfae72',.6);o=obj(mesh([(-.098,-.045,0),(.098,-.045,0),(.115,0,0),(.098,.045,0),(-.098,.045,0),(-.115,0,0)],[(0,1,2,3,4,5)]),w,'bt');o.data.polygons[0].use_smooth=False;mod(o,'SOLIDIFY',thickness=.0012,offset=1)
    for s in(-1,1): o=obj(mesh([(-.098,0,0),(.098,0,0),(.098,s*.010,.023),(-.098,s*.010,.023)],[(0,1,2,3)]),w,'sd',(0,s*.045,0));mod(o,'SOLIDIFY',thickness=.0010)
    m=Mat('ball',rough=.42,coat=.35,cr=.2,sss=.25,sr=(.004,.002,.0008),ss=1);n=m.noise(48,6,.6);m.to(m.ramp(n,[(.30,'#5c2a0a'),(.44,'#a5611f'),(.60,'#d69a45'),(.75,'#ecc27a')]),'Base Color');m.bump(m.noise(130,5),.35,.0012)
    sc=Mat('sauce',col='#260b03',rough=.10,coat=.8,cr=.05);my=Mat('mayo',col='#fbf0cf',rough=.25,coat=.4,sss=.6,sr=(.003,.002,.001),ss=1);no=Mat('nori',col='#2d5a26',rough=.85);bn=Mat('bon',rough=.5,sss=.4,sr=(.002,.001,.0006),ss=1,trans=.15);bn.to(bn.ramp(bn.noise(90,4,.5,bn.co((1,7,1))),[(.3,'#b9724c'),(.7,'#ecc3a0')]),'Base Color')
    r=.0208
    for i in range(6-E):
        x,y=(i%3-1)*.0475+(.004 if i>2 else 0),(.5-(i//3))*.0445;q=Vector((i*3,1,0));c=Vector((x,y,r+.0012))
        obj(ico(r,5,lambda v:v*(1+.035*noise.noise(v.normalized()*2.2+q))),m,'b',c,(i,i*2,0))
        def cap(v,q=q): n=v.normalized();a=math.atan2(n.y,n.x);lim=.30+.22*noise.noise(Vector((math.cos(a)*1.6,math.sin(a)*1.6,q.x)));k=max(0,min(1,(n.z-lim)/.16));return n*(r*(.955+.085*k**.5))
        obj(ico(r,5,cap),sc,'s',c)
        z=[]
        for k in range(40): t=k/39;X=(t-.5)*.034;Y=.0088*math.sin(t*22+i);h=math.sqrt(max(0,(r*1.055)**2-X*X-Y*Y));z.append((X,Y,h))
        tube([z],.00115,my).location=c
        for k in range(46): a=R.random()*6.28;b=R.random()*.85;n=Vector((math.sin(b)*math.cos(a),math.sin(b)*math.sin(a),math.cos(b)));obj(ico(1,1),no,'n',c+n*r*1.052,(R.random()*3,R.random()*3,R.random()*3),(.0009,.0005,.00016))
        for k in range(5):
            V=[];F=[];L=R.uniform(.010,.016);W=R.uniform(.005,.008);ph=R.random()*6
            for u in range(13):
                for v in range(4): V.append(((u/12-.5)*L,(v/3-.5)*W*(1+.3*math.sin(u*2+ph)),.0022*math.sin(u*.8+ph)+.0010*math.sin(v*2+u)))
            for u in range(12):
                for v in range(3): b=u*4+v;F.append((b,b+1,b+5,b+4))
            obj(mesh(V,F),bn,'k',c+Vector((R.uniform(-.009,.009),R.uniform(-.009,.009),r*1.08+.002*k)),(R.uniform(-.7,.7),R.uniform(-.7,.7),R.random()*6))
    return dict(pitch=36,yaw=18)
def bottle(pr,liq,tint,E): pass
def ramune():
    bpy.context.scene['card']=1;g=clear(Mat('g',col='#c9f1ee',rough=0,trans=1,ior=1.45),'#d4f4f2');o=[(0,.0),(.0262,.0),(.0290,.0025),(.0296,.010),(.0296,.088),(.0275,.101),(.0215,.110),(.0160,.1165),(.0165,.124),(.0225,.133),(.0240,.142),(.0215,.156),(.0150,.171),(.0138,.180),(.0150,.184),(.0150,.190),(.0136,.193)];i=[(max(0,r-.0026),z) for r,z in o[::-1]][:-3]+[(.0262,.010),(.024,.0055),(0,.0050)];obj(lathe(crv(o,5)+crv(i,5),128),g,'g')
    top=[.170,.108,.074,.040,.0][E]
    if E<4:
        q=clear(Mat('q',col='#eafcfb',rough=0,trans=1,ior=1.33),'#eefdfc');P=[(max(0,r-.0028),z) for r,z in crv(o,5) if .006<z<top];obj(lathe([(0,.0055)]+P+[(0,top)],96),q,'q')
        bb=clear(Mat('b',col='#ffffff',rough=0,trans=1,ior=.76))
        for k in range(120): a=R.random()*6.28;z=.008+R.random()*(min(top,.088)-.010);r=.0262*R.uniform(.7,.99);obj(ico(R.uniform(.0003,.0008),2),bb,'b',(math.cos(a)*r,math.sin(a)*r,z))
    mb=Mat('mb',col='#3aa7de',rough=.02,trans=.7,coat=1);obj(ico(.0086,4),mb,'m',(.004,-.004,.1255))
    lb=Mat('lb',rough=.35,coat=.2);uv=lb.n('ShaderNodeTexCoord').outputs['UV'];sp=lb.n('ShaderNodeSeparateXYZ');lb.l(uv,sp.inputs[0]);u=lb.math('FRACT',lb.math('MULTIPLY',sp.outputs[0],7));du=lb.math('MULTIPLY',lb.math('SUBTRACT',u,.5),.0265);dv=lb.math('MULTIPLY',lb.math('SUBTRACT',sp.outputs[1],.5),.040);d=lb.math('SQRT',lb.math('ADD',lb.math('MULTIPLY',du,du),lb.math('MULTIPLY',dv,dv)));e=lb.math('LESS_THAN',d,.0082);bd=lb.math('GREATER_THAN',lb.math('ABSOLUTE',lb.math('SUBTRACT',sp.outputs[1],.5)),.42);lb.to(lb.mix(bd,lb.mix(e,'#f8fbfa','#e2473c'),'#2378b4'),'Base Color');obj(lathe([(.0300,.034),(.0300,.074)],128),lb,'l')
    c=Mat('cap',col='#2c86c8',rough=.3,coat=.3);shell([(.0,.200),(.0125,.200),(.0158,.1975),(.0165,.192),(.0165,.183),(.0160,.1815)],c)
    dr=clear(Mat('dew',col='#ffffff',rough=0,trans=1,ior=1.33))
    for k in range(170): a=R.random()*6.28;z=.008+R.random()*.090;s=abs(R.gauss(0,.0006))+.0003;obj(ico(s,2),dr,'d',(math.cos(a)*.0303,math.sin(a)*.0303,z),(0,0,0),(1,1,1.25))
    return dict(pitch=8,yaw=8)
def cola():
    bpy.context.scene['card']=1;g=clear(Mat('g',col='#ffffff',rough=0,trans=1,ior=1.45));shell([(0,0),(.0265,0),(.0290,.0015),(.0300,.006),(.0352,.118),(.0350,.1206),(.0341,.1206),(.0336,.118),(.0286,.014),(.0262,.0095),(0,.009)],g);T=.108-.0245*E
    if E<4:
        q=clear(Mat('co',col='#5e1c08',rough=.0,trans=1,ior=1.34),'#7a3216');rr=.0287+.0046*(T-.014)/.1;obj(lathe([(0,.0094),(.0262,.0098),(.0285,.0142),(rr,T),(0,T-.0006)],128),q,'q');bub=clear(Mat('bub',col='#ffe9d0',rough=0,trans=1,ior=1.12));fo=Mat('fo',rough=.3,sss=.5,sr=(.002,.001,.0004),ss=1);fo.to(fo.ramp(fo.vor(700),[(.05,'#7a4a22'),(.3,'#d9b07a')]),'Base Color');fo.bump(fo.vor(700),.6,.0006);ring=[(math.cos(a*.0523)*rr*.93,math.sin(a*.0523)*rr*.93) for a in range(120)];[obj(ico(R.uniform(.0006,.0019),2),bub,'fb',(x*R.uniform(.90,1.04),y*R.uniform(.90,1.04),T+.0006)) for x,y in ring];[obj(ico(R.uniform(.0003,.0010),2),bub,'fb',(math.cos(k*2.4)*rr*.9*math.sqrt(R.random()),math.sin(k*2.4)*rr*.9*math.sqrt(R.random()),.014+R.random()*(T-.016))) for k in range(130)]
    ic=clear(Mat('ice',col='#ffffff',rough=.03,trans=1,ior=1.31));ic.bump(ic.noise(60,3),.3,.002)
    for x,y,a,b,c in [(-.012,-.010,.4,.3,.2),(.013,-.004,1.1,.5,.9),(.002,.014,.2,.9,.5),(-.004,-.002,.7,.8,1.2)][:4-E//2]:
        bpy.ops.mesh.primitive_cube_add(size=.0225);o=bpy.context.object;o.data.materials.append(ic.m);o.location=(x,y,max(.022,T-.004-.017*abs(a-.6)));o.rotation_euler=(a,b,c);mod(o,'BEVEL',width=.0032,segments=5);smooth(o.data)
    s=Mat('st',rough=.35,coat=.2);co=s.n('ShaderNodeTexCoord').outputs['UV'];sp=s.n('ShaderNodeSeparateXYZ');s.l(co,sp.inputs[0]);s.to(s.mix(s.math('GREATER_THAN',s.math('FRACT',s.math('ADD',s.math('MULTIPLY',sp.outputs[1],9),sp.outputs[0])),.5),'#f8f5ee','#c4161a'),'Base Color');me=lathe([(.0031,0),(.0031,.180),(.0026,.180),(.0026,.0)],32);obj(me,s,'s',(-.013,.004,.011),(.0,.20,0))
    dr=clear(Mat('dew',col='#ffffff',rough=0,trans=1,ior=1.33))
    for k in range(190): a=R.random()*6.28;z=.008+R.random()*.100;s2=abs(R.gauss(0,.0006))+.0003;r=.0303+.0050*(z/.118);obj(ico(s2,2),dr,'d',(math.cos(a)*r,math.sin(a)*r,z),(0,0,0),(1,1,1.25))
    return dict(pitch=15,yaw=8)
def bready(a,b,c,rough=.5,coat=.15):
    m=Mat('br',rough=rough,coat=coat,cr=.25,sss=.2,sr=(.004,.002,.0008),ss=1);n=m.noise(20,7,.6);gm=m.n('ShaderNodeNewGeometry');sp=m.n('ShaderNodeSeparateXYZ');m.l(gm.outputs['Normal'],sp.inputs[0]);k=m.math('ADD',m.math('MULTIPLY',sp.outputs[2],.55),m.math('MULTIPLY',n,.65));m.to(m.ramp(k,[(.0,c),(.42,b),(.85,a)]),'Base Color');m.bump(m.noise(160,6,.65),.30,.0009);m.bump(m.noise(26,3),.25,.002);return m
def hotdog():
    pa=Mat('pp',col='#f1ebdf',rough=.8);pa.bump(pa.noise(60,4),.2,.0012)
    V=[];F=[]
    for j in range(25):
        for i in range(41): u,w=i/40*2-1,j/24*2-1;V.append((u*.102,w*.060,.0010+.030*max(0,abs(w)-.42)**1.5*2.0+.0016*noise.noise(Vector((u*5,w*5,1)))))
    for j in range(24):
        for i in range(40): a=j*41+i;F.append((a,a+1,a+42,a+41))
    o=obj(mesh(V,F),pa);mod(o,'SOLIDIFY',thickness=.0004)
    bn=bready('#9a4d14','#cf8a3a','#edc98a',.42,.3);B=[]
    for s in(-1,1): B.append(obj(ico(1,6,lambda v,s=s:Vector((v.x*.080*(1-.06*v.x*v.x),v.y*.0185*(1-.30*v.x**4),v.z*.0205*(1-.35*v.x**4)))*(1+.02*noise.noise(v*2+Vector((s,0,0))))),bn,'bun',(0,s*.0135,.0215),(s*-.20,0,0)))
    sg=Mat('sg',rough=.20,coat=.6,cr=.1,sss=.3,sr=(.004,.0012,.0006),ss=1);n=sg.noise(40,6,.65,sg.co((.35,1,1)));sg.to(sg.ramp(n,[(.3,'#5a170a'),(.5,'#96321a'),(.72,'#bb5230')]),'Base Color');sg.bump(n,.2,.001);S=obj(ico(1,6,lambda v:Vector((math.copysign(abs(v.x)**.55,v.x)*.0855,v.y*.0132,v.z*.0132+.003*v.x*v.x))),sg,'sg',(0,0,.0345))
    G=[]
    for c,ph,a in(('#d99a08',0,.0062),('#a30d08',2.4,.0056)):
        m=Mat('m',col=c,rough=.16,coat=.7,cr=.06,sss=.2,sr=(.002,.001,.0003),ss=1);p=[]
        for k in range(90): t=k/89;x=(t-.5)*.142;y=a*math.sin(t*44+ph);p.append((x,y,.0345+math.sqrt(max(0,.0136**2-y*y))+.003*(x/.0855)**2+.0010,1+.18*math.sin(k*1.3)))
        q=tube([p],.0021,m,res=6);bpy.context.view_layer.update();me=bpy.data.meshes.new_from_object(q.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(q);G.append(obj(smooth(me),m,'z'))
    if E:
        cr=Mat('crumb',rough=.95,sss=.4,sr=(.003,.002,.001),ss=1);v=cr.vor(420);cr.to(cr.ramp(v,[(.0,'#d9b173'),(.35,'#f7e6bf')]),'Base Color');cr.bump(v,.9,.0014);mt=Mat('meat',rough=.45,sss=.4,sr=(.003,.0015,.001),ss=1);mt.to(mt.ramp(mt.noise(330,4),[(.35,'#b9694f'),(.65,'#e3a288')]),'Base Color');mt.bump(mt.noise(330,4),.4,.0008);X=.088-.0345*E;C=[(X+.020,-.016+.016*j,.026,.0225) for j in range(3)]+[(X+.020,0,.043,.021),(X+.062,0,.028,.050),(X+.120,0,.028,.060)]
        if E>=5: [setattr(o,'hide_render',True) for o in B+[S]+G]
        else: bitecut(B,C,cr);bitecut([S],C,mt);bitecut(G,C,mt)
    return dict(pitch=34,yaw=24)
def matcha():
    m=Mat('chawan',rough=.42,coat=.25,cr=.2);n=m.noise(16,8,.65);gm=m.n('ShaderNodeTexCoord').outputs['Object'];sp=m.n('ShaderNodeSeparateXYZ');m.l(gm,sp.inputs[0]);h=m.math('ADD',m.math('MULTIPLY',sp.outputs[2],13),m.math('MULTIPLY',n,.55));m.to(m.mix(m.ramp(h,[(.76,0.),(.82,1.)]),m.ramp(n,[(.3,'#2a211c'),(.55,'#4b3c31'),(.75,'#6f5b48')]),'#d8cdb8'),'Base Color');m.bump(m.noise(90,6),.4,.0010);o=shell([(0,.004),(.022,.004),(.0225,0),(.0275,0),(.0282,.006),(.036,.012),(.050,.034),(.0545,.062),(.0550,.071),(.0535,.0732),(.0515,.071),(.0505,.060),(.046,.035),(.032,.0165),(0,.0125)],m,7,170)
    for v in o.data.vertices: a=math.atan2(v.co.y,v.co.x);v.co.xy*=1+.012*math.sin(a*2+.5)+.007*math.sin(a*5+v.co.z*60);v.co.z*=1+.012*math.sin(a*3)
    T=.058-.0105*E;r=[.0498,.0480,.0445,.0385,.0][E]
    if E<4: q=Mat('tea',rough=.38,coat=.3,cr=.2,sss=.5,sr=(.001,.0025,.0004),ss=1);v=q.vor(620);v2=q.vor(230);q.to(q.mix(q.ramp(v2,[(.03,.7),(.12,0.)]),q.ramp(v,[(.0,'#6f9a2a'),(.35,'#a9c75c')]),'#d3e29a'),'Base Color');q.bump(v,.7,.0007);liquid(q,r,T,.0009)
    w=woodmat('#e6d09a','#c2a265',.7)
    return dict(pitch=38,yaw=14)
def latte():
    c=ceramic('#f6f3ec');shell([(0,.0062),(.018,.0062),(.0185,.005),(.022,.005),(.0225,.008),(.034,.018),(.0435,.040),(.0465,.057),(.0467,.0590),(.0455,.0595),(.0442,.0575),(.0410,.041),(.031,.021),(.018,.0125),(0,.0115)],c);tube([[(.0440,0,.050),(.053,0,.0525),(.0605,0,.047),(.0600,0,.036),(.051,0,.0285),(.0375,0,.0265)]],.0036,c,res=16);shell([(0,.0),(.030,.0),(.034,.0012),(.066,.0078),(.0735,.0118),(.0738,.0130),(.0715,.0128),(.063,.0094),(.030,.0040),(0,.0040)],c)
    T=.0525-.0090*E;r=[.0434,.0412,.0372,.0300,.0][E]
    if E<4:
        q=Mat('lt',rough=.32,coat=.25,cr=.2,sss=.5,sr=(.003,.0018,.001),ss=1);tc=q.n('ShaderNodeTexCoord').outputs['Object'];sp=q.n('ShaderNodeSeparateXYZ');q.l(tc,sp.inputs[0]);k=1/(r/.0434);w=q.noise(30,3);X=q.math('MULTIPLY',q.math('ABSOLUTE',sp.outputs[0]),k);Y=q.math('ADD',q.math('MULTIPLY',sp.outputs[1],k),q.math('MULTIPLY',q.math('SUBTRACT',w,.5),.004))
        wave=q.math('SINE',q.math('MULTIPLY',q.math('ADD',Y,q.math('MULTIPLY',X,-.75)),640));en=q.math('SUBTRACT',.0300,q.math('ABSOLUTE',q.math('ADD',Y,.000)));wd=q.math('LESS_THAN',X,q.math('MULTIPLY',q.math('SUBTRACT',.0290,Y),.46));a=q.math('MULTIPLY',q.math('MULTIPLY',q.ramp(wave,[(.35,0.),(.62,1.)]),wd),q.math('GREATER_THAN',en,0));st=q.math('MULTIPLY',q.math('LESS_THAN',X,.0009),q.math('GREATER_THAN',en,0));v=q.vor(800);br=q.ramp(q.noise(22,4),[(.3,'#7a3f17'),(.7,'#a5622c')]);q.to(q.mix(q.math('MAXIMUM',a,st),br,'#f7e8cf'),'Base Color');q.bump(v,.15,.0003);liquid(q,r,T)
    sp2=Mat('spoon',col='#c9c6c0',metal=1,rough=.16);o=obj(ico(1,5,lambda v:Vector((v.x*.0125,v.y*.0080,v.z*.0016-.0022*(1-v.x*v.x-v.y*v.y)))),sp2,'sp',(-.012,-.0575,.0145),(.10,0,.06));tube([[(0,-.057,.0155,1.2),(.02,-.0555,.0195,.8),(.050,-.052,.0175,1.0),(.070,-.050,.0170,1.7)]],.0016,sp2)
    return dict(pitch=40,yaw=14)
def egg():
    bs=Mat('bs',rough=.7,coat=.1);bs.to(bs.ramp(bs.noise(70,5),[(.3,'#8a5a2a'),(.7,'#cf9f5e')]),'Base Color');Q=[]
    for k in range(13):
        z=.002+k*.0030;r0=.050+.026*(k/12)**.75;p=[]
        for i in range(129): a=i/128*6.28318;p.append((math.cos(a)*(r0+.0016*math.sin(a*32+k*math.pi)),math.sin(a)*(r0+.0016*math.sin(a*32+k*math.pi)),z))
        Q.append(p)
    tube(Q,.0017,bs,res=2);
    for i in range(32): a=i/32*6.28318;tube([[(math.cos(a)*(.050+.026*(t/6)**.75),math.sin(a)*(.050+.026*(t/6)**.75),.002+.036*t/6) for t in range(7)]],.0014,bs,res=2)
    rm=[];[rm.append((math.cos(i/96*6.28318)*.0775,math.sin(i/96*6.28318)*.0775,.0405+.0011*math.sin(i*1.05))) for i in range(97)];tube([rm],.0034,bs,res=3);obj(lathe([(0,.0025),(.051,.0025)],64),bs)
    cl=Mat('cloth',col='#e9e2d2',rough=.95,sheen=.3);cl.bump(cl.noise(900,3),.4,.0004);V=[];F=[]
    for j in range(41):
        for i in range(97): t=j/40;a=i/96*6.28318;r=.072*t;V.append((math.cos(a)*r,math.sin(a)*r,.0075+.024*t**3+.0032*noise.noise(Vector((math.cos(a)*2.4*t*1.5,math.sin(a)*2.4*t*1.5,1)))+.0030*t*t*math.sin(a*9)))
    for j in range(40):
        for i in range(96): b=j*97+i;F.append((b,b+1,b+98,b+97))
    obj(mesh(V,F),cl)
    def es(col,sp=True):
        m=Mat('e',rough=.52,sss=.35,sr=(.003,.002,.0012),ss=1);n=m.noise(8,4);m.to(m.mix(m.ramp(m.vor(300),[(.05,.5 if sp else 0.),(.13,0.)]),col,'#6d4227'),'Base Color');m.bump(m.noise(700,3),.12,.0002);return m
    eg=lambda v:Vector((v.x*.0205*(1-.10*v.z),v.y*.0205*(1-.10*v.z),v.z*.0265))
    for x,y,c,ro in [(-.030,.012,'#b27a50',(1.3,.2,.5)),(.004,.032,'#a56a42',(1.4,.1,1.9)),(.034,.010,'#c08c62',(1.25,-.3,2.7)),(.0,-.002,'#b98055',(1.2,.3,4))]: obj(ico(1,5,eg),es(c),'e',(x,y,.0305),ro)
    wm=Mat('wh',col='#fcf7ec',rough=.24,coat=.4,cr=.12,sss=.8,sr=(.005,.0038,.0026),ss=1);yk=Mat('yk',rough=.18,coat=.8,cr=.06,sss=.8,sr=(.006,.002,.0004),ss=1);yk.to(yk.ramp(yk.noise(60),[(.3,'#e06a04'),(.7,'#f79a1c')]),'Base Color')
    if E<3:
        p=(.006,-.034,.040);W=obj(ico(1,6,eg),wm,'w',p,(1.35,.35,.3))
        if E:
            c=Mat('cutw',col='#fcf7ec',rough=.3,sss=.8,sr=(.004,.003,.002),ss=1);C=[(p[0]-.002,p[1]-.016,p[2]+.012,.0165),(p[0]+.016,p[1]-.010,p[2]+.008,.0170)][:E];bitecut([W],C,c);Y=obj(ico(.0122,5),yk,'y',(p[0],p[1]+.001,p[2]));bitecut([Y],[(a,b,d,r*.86) for a,b,d,r in C],yk)
    sl=Mat('salt',col='#ffffff',rough=.4,trans=.5)
    return dict(pitch=36,yaw=10)
def ginger():
    pl=ceramic('#e8ebe6',True);shell([(0,0),(.052,0),(.057,.0025),(.083,.0070),(.0890,.0095),(.0890,.0108),(.0868,.0108),(.081,.0088),(.057,.0052),(0,.0048)],pl)
    P=[(0,.052,.0215),(0,.014,.0200),(0,-.010,.0195),(.022,.021,.0125),(.036,.026,.0125),(.046,.029,.0120),(-.022,.021,.0125),(-.036,.026,.0125),(-.046,.029,.0120),(.013,-.032,.0135),(.019,-.047,.0135),(.022,-.056,.0125),(-.013,-.032,.0135),(-.019,-.047,.0135),(-.022,-.056,.0125)]
    C=[[(.050,.034,.008,.021),(.031,.036,.008,.013)],[(-.050,.034,.008,.021),(-.031,.036,.008,.013)],[(0,.072,.008,.022),(.016,.056,.008,.018),(-.016,.057,.008,.018),(0,.046,.008,.019)],[(0,.022,.008,.024),(.024,.022,.008,.016),(-.024,.022,.008,.016)]][:E];C=[c for q in C for c in q]
    def sd(x,y):
        d=9
        for a,b,r in P: q=math.hypot(x-a,y-b)-r;h=max(.0055-abs(d-q),0)/.0055;d=min(d,q)-h*h*.0055*.25
        for a,b,_,r in C: d=max(d,r*(1+.05*math.sin(math.atan2(y-b,x-a)*9))-math.hypot(x-a,y-b))
        return d
    V=[];F=[];G=110;S=.0014;ix={}
    for j in range(G):
        for i in range(G):
            x,y=(i-G/2)*S,(j-G/2)*S;d=sd(x,y)
            if d<S*1.0:
                for _ in range(3):
                    if d>0: gx=(sd(x+1e-4,y)-sd(x-1e-4,y))/2e-4;gy=(sd(x,y+1e-4)-sd(x,y-1e-4))/2e-4;x-=gx*d;y-=gy*d;d=sd(x,y)
                ix[i,j]=len(V);e=max(0,min(1,-d/.0042));V.append((x,y,.0085*(1-(1-e)**2.2)**.5+.0002*noise.noise(Vector((x*160,y*160,0)))))
    for (i,j),a in ix.items():
        if (i+1,j) in ix and (i+1,j+1) in ix and (i,j+1) in ix: F.append((a,ix[i+1,j],ix[i+1,j+1],ix[i,j+1]))
    n0=len(V);V+=[(x,y,0) for x,y,z in V];F+=[tuple(q+n0 for q in f[::-1]) for f in F]
    m=Mat('gb',rough=.72,sss=.15,sr=(.003,.0014,.0005),ss=1);co=m.n('ShaderNodeTexCoord').outputs['Object'];sp=m.n('ShaderNodeSeparateXYZ');m.l(co,sp.inputs[0]);n=m.noise(75,7,.65);h=m.math('ADD',m.math('MULTIPLY',sp.outputs[2],75),m.math('MULTIPLY',n,.5));m.to(m.ramp(h,[(.25,'#5e2c0e'),(.62,'#96521f'),(1.,'#b3692e')]),'Base Color');m.bump(n,.45,.0012);m.bump(m.vor(260),.15,.0005)
    me=mesh(V,F);import bmesh;bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=5e-5);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();smooth(me);z0=.0052;O=[obj(me,m,'gb',(0,0,z0))]
    ic=Mat('icing',col='#fffaf0',rough=.35,coat=.2,sss=.6,sr=(.002,.0015,.001),ss=1);ic.bump(ic.noise(300),.1,.0003);H=z0+.0086
    def ice(p,r=.00125): o=tube([[(x,y,H) for x,y in p]],r,ic,res=8);O.append(o)
    ice([(-.010+.020*t/10,.0455-.0060*math.sin(t/10*math.pi)) for t in range(11)])
    for s in(-1,1):
        ice([(s*(.036+.0021*math.sin(k*1.5)),.0175+k*.0021) for k in range(9)]);ice([(s*(.0095+k*.0019),-.0480+.0019*math.sin(k*1.5)) for k in range(9)]);e=Mat('eye',col='#1a0f0a',rough=.15,coat=.8);O.append(obj(ico(.0024,4),e,'e',(s*.0078,.0575,H+.0004),(0,0,0),(1,1,.7)));bl=Mat('bl',col='#e58a86',rough=.6);O.append(obj(ico(.0026,3),bl,'bl',(s*.0135,.0500,H-.0006),(0,0,0),(1.2,.9,.25)))
    for y,c in((.018,'#b3151a'),(.004,'#2c7a3c'),(-.010,'#b3151a')): g=Mat('bt',col=c,rough=.14,coat=.9,sss=.3,sr=(.002,.001,.001),ss=1);O.append(obj(ico(.0034,4),g,'bt',(0,y,H+.0010),(0,0,0),(1,1,.75)))
    if E:
        cr=Mat('cr',rough=.95);cr.to(cr.ramp(cr.vor(420),[(.0,'#7d431a'),(.4,'#c98a4a')]),'Base Color');cr.bump(cr.vor(420),.9,.0014);pass
        for o in O:
            if E>=5: o.hide_render=True
            elif o.type=='MESH' and o.name.startswith('gb'): pass
            else:
                b=Vector((0,0,0));p=o.location if o.type=='MESH' else sum((Vector(q.co[:3]) for q in o.data.splines[0].points),Vector())/len(o.data.splines[0].points)
                if any(math.hypot(p.x-c[0],p.y-c[1])<c[3]+.003 for c in C): o.hide_render=True
    return dict(pitch=52,yaw=8)
def chicken():
    bx=Mat('bx',col='#efe3cc',rough=.8);bx.bump(bx.noise(50,4),.2,.001);rd=Mat('rd',col='#b8231a',rough=.55,coat=.1);V=[(-.080,-.052,0),(.080,-.052,0),(.080,.052,0),(-.080,.052,0),(-.094,-.064,.040),(.094,-.064,.040),(.094,.064,.040),(-.094,.064,.040)];o=obj(mesh(V,[(0,3,2,1),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]),rd,'bx');[setattr(p,'use_smooth',False) for p in o.data.polygons];mod(o,'SOLIDIFY',thickness=.0010);V=[];F=[]
    for j in range(33):
        for i in range(49): u,w=i/48*2-1,j/32*2-1;V.append((u*.092,w*.062,.0030+.044*max(abs(u)**5,abs(w)**5)*.95+.0022*noise.noise(Vector((u*4,w*4,2)))))
    for j in range(32):
        for i in range(48): a=j*49+i;F.append((a,a+1,a+50,a+49))
    pp=Mat('pp',col='#f6f0e2',rough=.75,sss=.2,ss=.001);pp.bump(pp.noise(120,4),.25,.0008);obj(mesh(V,F),pp)
    m=Mat('ck',rough=.40,coat=.45,cr=.22,sss=.35,sr=(.004,.0018,.0006),ss=1,spec=.5);n1=m.noise(46,8,.68);n2=m.noise(190,6,.7);h=m.math('ADD',m.math('MULTIPLY',m.ao(.0045),.62),m.math('ADD',m.math('MULTIPLY',n1,.42),m.math('MULTIPLY',n2,.22)));m.to(m.ramp(h,[(.38,'#5a2407'),(.60,'#a9560f'),(.80,'#d98f2f'),(1.,'#f3c777')]),'Base Color');m.bump(n2,.55,.0011);m.bump(m.vor(620),.25,.0004);rf=m.ramp(n1,[(.35,.28),(.7,.62)]);m.to(rf,'Roughness');bo=Mat('bone',col='#ead9bd',rough=.5,sss=.4,sr=(.002,.0015,.001),ss=1);cr=[]
    def leg(sd):
        q=Vector((sd*5.1,sd,2));
        def f(v):
            t=(v.x+1)/2;r=.0272*(1-t)**.55*(t+.10)**.30*1.45+.0070*t;x=(t-.42)*.098;n=Vector((0,v.y,v.z));n=n.normalized() if n.length>1e-6 else n;k=math.sqrt(max(0,1-v.x*v.x));s=r*(k**.35 if t<.5 else k**.30);p=Vector((x,n.y*s,n.z*s*.86))
            if s<=1e-5: return p
            o=(p-Vector((x,0,0))).normalized();w=p+Vector((noise.noise(p*70+q),noise.noise(p*70+q+Vector((9,0,0))),noise.noise(p*70+q+Vector((0,9,0)))))*.007
            rd=1-abs(noise.noise(w*150+q))*2.3;fl=max(0,rd)**2.2;d=noise.voronoi(w*230+q)[0]
            return p+o*(.0058*fl+.0030*noise.fractal(w*95+q,1,2,4)+.0021*(.5-min(.5,d[0]))+.0012*noise.noise(p*700+q))
        e=bpy.data.objects.new('g',None);link(e);a=obj(ico(1,7,f),m,'ck');a.parent=e
        b=tube([[(.046,0,0),(.056,0,0),(.064,0,0)]],.0045,bo);b.parent=e
        for s in(-1,1): c=obj(ico(.0058,3),bo,'bn',(.0655,s*.0036,0));c.parent=e
        return e
    for i,(x,y,z,ro) in enumerate([(-.040,-.018,.030,(.2,-.15,.5)),(.030,.026,.030,(.1,-.1,2.8)),(.034,-.026,.030,(-.2,-.12,-.35)),(-.022,.028,.031,(.4,-.1,3.7)),(-.004,-.002,.056,(.3,-.12,.95))][:5-E-(E>=4)]): e=leg(i+1);e.location=(x,y,z);e.rotation_euler=ro
    return dict(pitch=36,yaw=16)
def hotteok():
    m=Mat('ht',rough=.30,coat=.6,cr=.16,sss=.3,sr=(.005,.002,.0008),ss=1);n=m.noise(30,7,.62);v=m.noise(9,3);m.to(m.ramp(m.math('ADD',m.math('MULTIPLY',n,.62),m.math('MULTIPLY',v,.42)),[(.32,'#5f2b0a'),(.46,'#a8621f'),(.60,'#d99b47'),(.74,'#efca86')]),'Base Color');m.bump(m.noise(80,6),.35,.0014);m.bump(m.vor(110),.18,.001);H=.098
    D=obj(ico(1,7,lambda q:Vector((q.x*.0475,math.copysign(abs(q.y)**.8,q.y)*.0118*(1+.18*noise.noise(q*2.6)),q.z*.0475))*(1+.025*noise.noise(q*2))),m,'d',(0,0,H))
    pp=Mat('pp',col='#efe6d4',rough=.8,sss=.1,ss=.001);pp.bump(pp.noise(70,4),.25,.0014);V=[];F=[];n1=80
    for k in range(17):
        t=k/16
        for i in range(n1): a=i/n1*6.28318;w=.030+.0225*t;d=.0080+.0085*t;top=.108 if math.sin(a)>0 else .088;V.append((math.cos(a)*w*(1+.01*noise.noise(Vector((math.cos(a)*2,math.sin(a)*2,t*3)))),math.sin(a)*d,.012+(top-.012)*t+.002*noise.noise(Vector((a*2,t,1)))*t))
    for k in range(16):
        for i in range(n1): j=(i+1)%n1;F.append((k*n1+i,k*n1+j,k*n1+n1+j,k*n1+n1+i))
    o=obj(mesh(V,F),pp);mod(o,'SOLIDIFY',thickness=.0005)
    sm=[Mat('s',col=c,rough=.4,coat=.3,sss=.2,sr=(.002,.001,.0005),ss=1) for c in('#ead6a6','#66803a','#2a1c14','#d8a868')];hy=Mat('hy',col='#7a3208',rough=.05,coat=1,sss=.3,sr=(.003,.001,.0002),ss=1);SD=[]
    o=obj(ico(1,5,lambda q:Vector((q.x*.026*(1+.25*noise.noise(q*2)),q.y*.0040,q.z*.0125*(1+.3*noise.noise(q*2.5))))),hy,'hy',(0,-.0105,H+.028));SD.append(o)
    for i in range(80): x=R.gauss(0,.013);z=H+.029+R.gauss(0,.0065);k=i%4;SD.append(obj(ico(1,2),sm[k],'s',(x,-.0138-R.random()*.0022,z),(R.random()*3,R.random()*3,R.random()*3),(.0036,.0012,.0019) if k<2 else (.0022,.0008,.0013) if k==2 else (.0026,.0019,.0016)))
    if E:
        cr=Mat('cr',rough=.4,coat=.4);cr.to(cr.ramp(cr.vor(300),[(.0,'#6e2f0a'),(.25,'#c98c46'),(.5,'#f3dcae')]),'Base Color');cr.bump(cr.vor(300),.8,.0014);C=[[(-.030,0,H+.044,.0205)],[(-.004,0,H+.052,.0215)],[(.026,0,H+.044,.0215),(.006,0,H+.036,.017)],[(-.030,0,H+.022,.021),(.0,0,H+.020,.022),(.032,0,H+.020,.021)]][:E];C=[c for q in C for c in q]
        if E>=5: D.hide_render=True;[setattr(o,'hide_render',True) for o in SD]
        else:
            bitecut([D],C,cr)
            for o in SD:
                if any((o.location-Vector((c[0],o.location.y,c[2]))).length<c[3]+.002 for c in C) or (o.name.startswith('hy') and E>1): o.hide_render=True
    return dict(pitch=10,yaw=12)
