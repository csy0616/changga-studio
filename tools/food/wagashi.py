# 붕어빵(타이야키)과 네리키리 화과자
import lib,foods,bpy,math,sys,time,numpy as np
from lib import *
from sweets import field,nz3,crumb,cutc,up
from dagwa3d import U
TAU=math.tau;N3=noise.noise;R=lib.R
def taiyaki(e=None):
    e=foods.E if e is None else e;S=.00065
    def f(X,Y,Z): # +x 꼬리, -x 머리
        sm=lambda a,b,k:(lambda h:b*(1-h)+a*h-k*h*(1-h))(np.clip(.5+.5*(b-a)/k,0,1));w1=nz3(X.shape,9,4)*.0005
        # 몸은 물고기 유선형, 주둥이는 뾰족하고 등이 배보다 높다
        u=np.clip((X+.054)/.084,0,1);up=.0275*np.sin(math.pi*u**.66)**.80;dn=.0235*np.sin(math.pi*u**.74)**.78;y=Y-.0015;d=np.where(y>0,y-up,-y-dn)*.80;d=np.maximum(d,-(X+.0525)*.9);d=np.maximum(d,X-.030)
        v=np.clip((X-.016)/.036,0,1);tw=.0070+.0215*v**1.25;end=.0520-.0100*np.exp(-(y/.0085)**2);d=sm(d,np.maximum(np.maximum(np.abs(y+.0005)-tw,-(X-.014))*.85,(X-end)*.9),.0050)
        fx=X-.002;fl=np.maximum(np.maximum(y-(.0300+.0085*np.clip((fx+.020)/.030,0,1)-.0090*np.clip((fx-.010)/.010,0,1)**2),-(y-.012)),np.maximum(-(fx+.022)+(y-.02)*.55,(fx-.0165)-(y-.026)*.25))*.8;d=sm(d,fl,.0035);fb=np.maximum(np.maximum(-y-.0300+.10*np.abs(X-.004),(y+.012)),np.maximum(-(X+.007)-(y+.02)*.35,X-.0150-(y+.024)*-.3))*.8;d=sm(d,fb,.0035);d+=w1
        body=np.clip(-(np.where(y>0,y-up,-y-dn))/.019,0,1);th=.0046+.0094*np.sin(body*1.45)**.75*(1-.35*v)+.0009*(v>0)
        rel=np.zeros_like(X);k=.0069;gx=(X+.018)/k;row=np.floor(gx);cxs=gx-row;oy=y/(k*1.08)+.5*(row%2);cyy=oy-np.floor(oy)-.5;r=np.hypot(cxs*.95,cyy*1.12);sc=np.clip((X+.020)/.004,0,1)*np.clip((.021-X)/.005,0,1)*np.clip(body*5-.35,0,1);rel+=sc*(.0011*np.clip((.60-r)/.10,0,1)*(1-.55*cxs)-.0006)
        gill=np.hypot((X+.052)*1.05,y)-.0305;rel+=.0013*np.exp(-(gill/.0013)**2)*(np.abs(y)<.019)*(X>-.036)-.0008*np.exp(-((gill+.0026)/.0012)**2)*(np.abs(y)<.019)*(X>-.036);ey=np.hypot(X+.0372,y-.0072);rel+=.0016*np.sqrt(np.clip(1-(ey/.0030)**2,0,1))-.0011*np.exp(-((ey-.0040)/.0008)**2)+.0006*np.exp(-((ey-.0054)/.0009)**2)
        mo=np.abs(y+.0042+.16*(X+.052)+18*(X+.052)**2*0);rel-=.0016*np.exp(-(mo/.0008)**2)*np.clip((-.0415-X)/.003,0,1);ra=np.arctan2(y,X-.004);rel+=.0009*np.cos(ra*30)*np.clip((X-.030)/.007,0,1);rel+=.0009*np.cos((X-.35*(y-.02))*1150)*np.clip((y-up+.001)/.003,0,1);rel+=.0009*np.cos((X+.35*(y+.02))*1150)*np.clip((-y-dn+.001)/.003,0,1);pf=np.hypot((X+.010)/.0085,(y+.0085)/.0046);rel+=sc*0+.0013*np.clip((1-pf)*3,0,1)*(1+.25*np.cos((y+.0085-.3*(X+.01))*1700))
        t=th+rel*.92+.00022*nz3(X.shape,3,7)+.00035*nz3(X.shape,7,8);q=(np.abs(Z)-t)*.8;b=.0020;a=d+b;c=q+b;m=np.minimum(np.maximum(a,c),0)+np.hypot(np.maximum(a,0),np.maximum(c,0))-b;return np.minimum(m,np.maximum((d-.0014+w1)*.9,np.abs(Z)-.00055)) # 틀 사이로 얇게 눌린 테두리
    m=Mat('ty',rough=.62,coat=.06,cr=.4,sss=.28,sr=(.003,.0016,.0006),ss=1);s=m.n('ShaderNodeSeparateXYZ');m.l(m.co(),s.inputs[0]);n=m.noise(26,7,.64);n2=m.noise(150,5,.6);g=m.n('ShaderNodeNewGeometry').outputs['Pointiness'];h=m.math('ADD',m.math('ADD',m.math('MULTIPLY',n,1.05),m.math('MULTIPLY',n2,.22)),m.math('ADD',m.math('MULTIPLY',m.math('SUBTRACT',m.ramp(m.ao(.004),[(.35,0.),(.95,1.)]),.5),.22),m.math('MULTIPLY',m.math('ABSOLUTE',s.outputs[2]),7)))
    m.to(m.ramp(h,[(.52,'#f3d48e'),(.66,'#e6b263'),(.79,'#cd8438'),(.92,'#a65a1c'),(1.05,'#6f3410')]),'Base Color');m.to(m.ramp(n2,[(.3,.52),(.7,.74)]),'Roughness');m.bump(m.noise(330,6,.68),.55,.0008);m.bump(m.ramp(m.vor(240),[(.0,0.),(.22,1.)]),.30,.0006)
    o=obj(field(f,(-.058,.056),(-.036,.044),(-.0165,.0165),S),m,'ty');an=Mat('an',rough=.38,coat=.4,sss=.2,sr=(.002,.0008,.0006),ss=1);an.to(an.ramp(an.noise(170,6),[(.3,'#2e110f'),(.7,'#5a2620')]),'Base Color');an.bump(an.vor(190),.9,.0024);A=obj(ico(1,5,lambda v:Vector((v.x*.0290-.0135,v.y*.0140,v.z*.0072))*(1+.05*N3(v*4))),an,'an');M=Matrix.Rotation(math.radians(-90),4,'Z');C=cutc(e,[[(.012,.048,0,.0195)],[(-.010,.042,0,.0205),(.018,.028,0,.0180)],[(-.022,.026,0,.0170),(.004,.018,0,.0200)],[(-.014,.004,0,.0210),(.016,.002,0,.0190)]]);O=[o,A]
    for q in O: q.matrix_world=Matrix.Translation((0,0,.056))@Matrix.Rotation(math.radians(82),4,'X')@M
    bpy.context.view_layer.update()
    if C:
        T=Matrix.Translation((0,0,.056))@Matrix.Rotation(math.radians(82),4,'X');Q=[(*(T@Vector(c[:3])),c[3]) for c in C];cv=obj(ico(1,4,lambda v:Vector((v.x*.0290-.0135,v.y*.0140,v.z*.0072))*.985),an,'cut');cv.matrix_world=A.matrix_world;cv.hide_render=True;q=o.modifiers.new('c','BOOLEAN');q.object=cv;q.operation='DIFFERENCE';q.solver='EXACT';bitecut([o],Q,crumb('#efcd86','#fbe8b4','#cc9850',sc=420,bump=.0014));bitecut([A],Q,an)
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
