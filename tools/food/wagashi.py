# 붕어빵(타이야키)과 네리키리 화과자
import lib,foods,bpy,math,sys,time,numpy as np
from lib import *
from sweets import field,nz3,crumb,cutc,up
from dagwa3d import U
TAU=math.tau;N3=noise.noise;R=lib.R
def taiyaki(e=None):
    e=foods.E if e is None else e;S=.00065
    def f(X,Y,Z): # +x 꼬리, -x 머리. 쇠틀에서 갓 나온 반듯한 물고기: 통통한 몸, 부채꼴 꼬리, 겹친 비늘
        smn=lambda a,b,k:(lambda h:b*(1-h)+a*h-k*h*(1-h))(np.clip(.5+.5*(b-a)/k,0,1));w1=nz3(X.shape,5,4)*.00022;cx=-.0125;A=.0415
        # 몸: 머리 쪽이 둥글고 꼬리 쪽으로 매끈하게 가늘어진다
        u=np.clip((X-cx)/A,-1,1);hf=.0268*np.sqrt(np.clip(1-u*u,0,1))*(1-.10*u-.05*u*u);d=np.where(np.abs(X-cx)<A*.999,np.abs(Y)-hf,np.hypot((X-cx)*np.sign(X-cx)-A,Y))*np.where(np.abs(u)>.8,.62,.90);d=np.maximum(d,-(X-cx+A)*.9)
        # 꼬리: 잘록한 목에서 위아래로 갈라지는 두 잎
        for s_ in(-1,1):
            ax,ay,bx,by=.0205,s_*.0020,.0428,s_*.0180;px,py=X-ax,Y-ay;vx,vy=bx-ax,by-ay;L=vx*vx+vy*vy;t_=np.clip((px*vx+py*vy)/L,0,1);r_=.0062+.0050*np.sin(math.pi*np.clip(t_*.62+.30,0,1))+.0012*t_;lobe=np.hypot(px-vx*t_,py-vy*t_)-r_;d=smn(d,lobe,.0045)
        # 등지느러미와 배지느러미: 끝이 둥근 낮은 산
        def fin(d,x0,x1,y0,h,lean,sg):
            q=np.clip((X-x0)/(x1-x0),0,1);top=y0+h*np.sin(math.pi*q**lean)**.72;return smn(d,np.maximum(np.maximum(sg*Y-top,-(sg*Y-y0+.010)),np.maximum(x0-X,X-x1))*.75,.0030)
        d=fin(d,-.0300,.0095,.0212,.0142,1.30,1);d=fin(d,-.0150,.0085,.0212,.0105,1.10,-1);d+=w1
        body=np.clip(1-np.sqrt(np.clip(((X-cx)/A)**2+(Y/.0268)**2,0,4)),0,1);th=.0056+.0098*np.sin(np.clip(body*1.9,0,1)*1.5708)**.82
        rel=np.zeros_like(X);inn=np.clip(-d/.0022,0,1)
        # 비늘: 머리 쪽이 볼록한 반달을 한 칸씩 어긋나게
        k=.0088;kx=.0070;gx=(X+.0165)/kx;row=np.floor(gx);sc=np.zeros_like(X);reg=np.clip((X+.0170)/.0015,0,1)*np.clip((.0205-X)/.004,0,1)*np.clip(body*9-.9,0,1)
        for o in(0,1):
            rw=row-o;xx=(gx-rw)*kx;yy=Y/k+.5*(np.mod(rw,2));yy=(yy-np.floor(yy)-.5)*k;rr=np.hypot(xx-.0002,yy*1.02);e_=.0062
            sc=np.maximum(sc,np.exp(-((rr-e_)/.00072)**2)*(xx>0)*(rw>=0)*(1.0 if o==0 else .95))
        rel+=reg*sc*.00125
        # 아가미 두 겹, 눈, 웃는 입
        gr=np.hypot((X+.0495)*1.0,Y*.92);gm=(np.abs(Y)<.0200)*(X>-.040)*inn
        rel+=gm*(.00165*np.exp(-((gr-.0285)/.00120)**2)-.0009*np.exp(-((gr-.0262)/.0011)**2))
        ey=np.hypot(X+.0375,Y-.0070);rel+=.0021*np.sqrt(np.clip(1-(ey/.0030)**2,0,1))-.0010*np.exp(-((ey-.0037)/.0007)**2)+.0010*np.exp(-((ey-.0050)/.0008)**2)
        my=-.0060+130*(X+.0440)**2*.35;rel-=.0017*np.exp(-((Y-my)/.00085)**2)*np.clip((-.0365-X)/.0025,0,1)
        # 가슴지느러미와 꼬리, 지느러미의 살
        fx=X+.0185;fy=Y+.0085;ca,sa=math.cos(-.30),math.sin(-.30);px=fx*ca+fy*sa;py=-fx*sa+fy*ca;ql=np.clip(px/.0205,0,1);wd=.0074*np.sin(math.pi*np.clip(ql*.80+.08,0,1))**.75;pd=np.where((px>0)&(px<.0205),np.abs(py)-wd,.004);inside=np.clip(-pd/.0016,0,1);near=np.clip(1-pd/.0016,0,1)
        rel=rel*(1-near)+inside*(.0022+.00075*np.cos(np.arctan2(py,px+.006)*24)*np.clip((ql-.18)*5,0,1))
        ta=np.arctan2(Y,X-.0100);rel+=inn*.00105*np.cos(ta*36)*np.clip((X-.0290)/.004,0,1);oy=np.abs(Y)-.0268*np.sqrt(np.clip(1-u*u,0,1));rel+=inn*.0009*np.cos((X-.25*np.abs(Y))*1500)*np.clip((oy+.0004)/.0025,0,1)*(X<.012)
        t=th+rel+.00012*nz3(X.shape,3,7)+.00016*nz3(X.shape,7,8);q=(np.abs(Z)-t)*.8;b=.0024;a=d+b;c=q+b;m=np.minimum(np.maximum(a,c),0)+np.hypot(np.maximum(a,0),np.maximum(c,0))-b;return np.minimum(m,np.maximum((d-.0010+w1)*.9,np.abs(Z)-.00050)) # 틀 사이로 얇게 눌린 테두리
    m=Mat('ty',rough=.62,coat=.06,cr=.4,sss=.28,sr=(.003,.0016,.0006),ss=1);s=m.n('ShaderNodeSeparateXYZ');m.l(m.co(),s.inputs[0]);n=m.noise(26,7,.64);n2=m.noise(150,5,.6);g=m.n('ShaderNodeNewGeometry').outputs['Pointiness'];h=m.math('ADD',m.math('ADD',m.math('MULTIPLY',n,1.05),m.math('MULTIPLY',n2,.22)),m.math('ADD',m.math('MULTIPLY',m.math('SUBTRACT',m.ramp(m.ao(.004),[(.35,0.),(.95,1.)]),.5),.22),m.math('MULTIPLY',m.math('ABSOLUTE',s.outputs[2]),7)))
    m.to(m.ramp(h,[(.50,'#f2cf86'),(.66,'#e7b05c'),(.82,'#d08a3a'),(.97,'#b06624'),(1.12,'#7c3f14')]),'Base Color');m.to(m.ramp(n2,[(.3,.52),(.7,.74)]),'Roughness');m.bump(m.noise(330,6,.68),.32,.0006);m.bump(m.ramp(m.vor(240),[(.0,0.),(.22,1.)]),.16,.0005)
    o=obj(field(f,(-.0585,.056),(-.038,.042),(-.0205,.0205),S),m,'ty');an=Mat('an',rough=.38,coat=.4,sss=.2,sr=(.002,.0008,.0006),ss=1);an.to(an.ramp(an.noise(170,6),[(.3,'#2e110f'),(.7,'#5a2620')]),'Base Color');an.bump(an.vor(190),.9,.0024);A=obj(ico(1,5,lambda v:Vector((v.x*.0310-.0135,v.y*.0165,v.z*.0105))*(1+.05*N3(v*4))),an,'an');M=Matrix.Rotation(math.radians(-90),4,'Z');C=cutc(e,[[(.013,.050,0,.0200)],[(.0,.136,0,.1000),(-.015,.044,0,.0170),(.017,.034,0,.0175)],[(.0,.118,0,.1000),(-.020,.026,0,.0165),(.004,.025,0,.0170),(.024,.018,0,.0165)],[(.0,.097,0,.1000),(-.022,.012,0,.0185),(-.002,.004,0,.0170),(.018,.004,0,.0180),(.034,.014,0,.0150)]]);O=[o,A]
    for q in O: q.matrix_world=Matrix.Translation((0,0,.056))@Matrix.Rotation(math.radians(82),4,'X')@M
    bpy.context.view_layer.update()
    if C:
        T=Matrix.Translation((0,0,.056))@Matrix.Rotation(math.radians(82),4,'X');Q=[(*(T@Vector(c[:3])),c[3]) for c in C];cv=obj(ico(1,4,lambda v:Vector((v.x*.0310-.0135,v.y*.0165,v.z*.0105))*.985),an,'cut');cv.matrix_world=A.matrix_world;cv.hide_render=True;q=o.modifiers.new('c','BOOLEAN');q.object=cv;q.operation='DIFFERENCE';q.solver='EXACT';bitecut([o],Q,crumb('#efcd86','#fbe8b4','#cc9850',sc=420,bump=.0014));bitecut([A],Q,an)
    else: A.hide_render=True
    return dict(pitch=10,yaw=8)
def neri(kind):
    c={0:('#ee7f92','#f9b0b8'),1:('#8fae58','#c4d48e'),2:('#f6e9ec','#fff8f6')}[kind];m=Mat('nk',rough=.5,coat=.12,sss=.7,sr=(.005,.003,.0028),ss=1);s=m.n('ShaderNodeSeparateXYZ');m.l(m.co(),s.inputs[0]);n=m.noise(120,5,.6);m.to(m.ramp(m.math('ADD',m.math('MULTIPLY',s.outputs[2],24),m.math('MULTIPLY',n,.4)),[(.2,c[0]),(.75,c[1])]) if kind<2 else m.ramp(m.math('ADD',m.math('MULTIPLY',s.outputs[2],26),m.math('MULTIPLY',n,.35)),[(.25,'#f2a0b4'),(.70,'#fff6f4')]),'Base Color');m.bump(m.noise(420,4),.2,.0003);k=[20,1,5][kind]
    def f(v):
        n=v.normalized();a=math.atan2(n.y,n.x);h=math.hypot(n.x,n.y);r=.0212
        if kind==1: # 잎사귀
            x=n.x*1.25;w=.80*(1-.45*max(0,n.x)**1.5);y=n.y*w;vein=math.exp(-(n.y/.05)**2)*.0016+sum(math.exp(-((n.x-(-.6+i*.3)-abs(n.y)*.55)/.035)**2) for i in range(5))*.0010*(abs(n.y)>.06)*(h<.93);return Vector((x*r,y*r,.0100+n.z*.0100-(vein if n.z>0 else 0)))
        g=abs(math.sin(a*k/2+(.5*h*3 if kind==2 else 0)));d=(1-g)**3*(.0024 if kind==0 else .0040)*min(1,h*2.4);q=r*(1-d/r);return Vector((n.x*q,n.y*q,.0135+n.z*.0135-(d*.9 if n.z>0 else 0)-(.0030*math.exp(-h*h*28) if n.z>0 else 0)))
    O=[obj(ico(1,6,f),m,'nk')];y=Mat('yk',rough=.7);y.to(y.ramp(y.noise(500,3),[(.4,'#efc23a'),(.6,'#fbe27a')]),'Base Color')
    if kind!=1: [O.append(obj(ico(.00095,2),y,'x',(math.cos(i*2.4)*.0011*i**.5,math.sin(i*2.4)*.0011*i**.5,.0246))) for i in range(11)]
    return O
POS=[(-.040,.006,0),(.002,-.010,0),(.042,.008,0)]
def wagashi():
    from foods import woodmat
    w=Mat('wd',rough=.42,coat=.35,cr=.25);n=w.noise(6,7,.62,w.co((4,46,4)),1.2);w.to(w.ramp(n,[(.28,'#5a2f17'),(.5,'#8a4f2a'),(.75,'#ad7142')]),'Base Color');w.bump(n,.25,.0008);V=[];F=[];na=200;Q=[(.86,.0045),(.90,.0050),(.955,.0105),(.975,.0135),(.99,.0140),(1.0,.0125),(.985,.0060),(.94,0)];A,B=.088,.052
    pr=crv([(0,.0045)]+Q+[(0,0)],5)
    for r,z in pr:
        for i in range(na): a=i/na*TAU;c,s=math.cos(a),math.sin(a);k=1/(abs(c)**6+abs(s)**6)**(1/6);V.append((c*k*A*r,s*k*B*r,z))
    for k in range(len(pr)-1):
        for i in range(na): j=(i+1)%na;F.append((k*na+i,k*na+j,k*na+na+j,k*na+na+i))
    obj(mesh(V,F),w,'tray');p=Mat('pap',col='#efe7d6',rough=.9);p.bump(p.noise(200,4),.3,.0004);o=obj(mesh([(-.070,-.036,0),(.070,-.036,0),(.070,.036,0),(-.070,.036,0)],[(0,1,2,3)]),p,'pp',(.002,0,.0054),(0,0,.10));mod(o,'SOLIDIFY',thickness=.0004)
    for i in range(3-foods.E):
        for o in neri(i): o.location+=Vector(POS[i])+Vector((0,0,.0060))
    return dict(pitch=36,yaw=12)
def neribit():
    O=neri(0);bean=Mat('bn',rough=.5);bean.to(bean.ramp(bean.noise(260,5),[(.3,'#f3e3c0'),(.7,'#fff6e0')]),'Base Color');bean.bump(bean.noise(260,5),.6,.0010);q=O[0].modifiers.new('r','REMESH');q.mode='VOXEL';q.voxel_size=.0004;q.use_smooth_shade=True;C=[(.0165,-.0100,.012,.0140),(.0010,-.0225,.011,.0125)];bitecut(O[:1],C,bean)
    for o in O[1:]:
        if any((o.location-Vector(c[:3])).length<c[3] for c in C): o.hide_render=True
    return dict(pitch=30,yaw=8)
if __name__=='__main__':
    for j in sys.argv[1:]:
        k,e=(j[:-1],int(j[-1])) if j[-1].isdigit() else (j,0);t=time.time();lib.R.seed(7);lib.reset();foods.E=e;o=globals()[k]();o.update(res=420,samples=14,shadow=False);lib.shoot(f'out/n_{j}.png',**o);print('OK',j,round(time.time()-t),flush=True)
