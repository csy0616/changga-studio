# 궁중 다과: 개성주악, 꽃 양갱, 잣강정, 매작과, 다식 두 가지, 청포도 양갱, 주홍 단자
import lib,foods,bpy,math,sys,time
import numpy as np
from lib import *
from sweets import field,nz3,crumb,soft,TAU,N3
R=lib.R
def jelly(a,b,rough=.10,sr=(.006,.002,.002)): m=Mat('jel',rough=rough,coat=.8,cr=.05,sss=.7,sr=sr,ss=1);m.to(m.ramp(m.noise(50,4),[(.3,a),(.7,b)]),'Base Color');m.bump(m.noise(90,4),.10,.0005);return m
def juak():
    m=Mat('jk',rough=.12,coat=1,cr=.04,sss=.4,sr=(.005,.002,.0005),ss=1);s=m.n('ShaderNodeSeparateXYZ');m.l(m.co(),s.inputs[0]);n=m.noise(60,6,.6);m.to(m.ramp(m.math('ADD',m.math('MULTIPLY',s.outputs[2],-14),m.math('ADD',m.math('MULTIPLY',n,.55),.42)),[(.30,'#f3b558'),(.52,'#e08a2c'),(.75,'#b75f16')]),'Base Color');m.bump(n,.14,.0010);m.bump(m.vor(180),.12,.0005)
    def f(v): n=v.normalized();h=math.hypot(n.x,n.y);r=.0182*(1+.018*N3(n*2.2));return Vector((n.x*r,n.y*r,.0112+n.z*.0112-(.0068*math.exp(-h*h*16) if n.z>0 else 0)))
    O=[obj(ico(1,6,f),m,'jk')];j=Mat('jj',col='#6d130e',rough=.35,coat=.5);g=Mat('gs',col='#5f9a2c',rough=.4,coat=.3);O.append(obj(lathe([(0,0),(.0026,0),(.0026,.0010),(0,.0012)],30),j,'x',(0,.0006,.0172)))
    for s,a in((1,.5),(-1,-.6)): O.append(obj(ico(1,3,lambda v:Vector((v.x*.0040,v.y*.0016*(1-.35*v.x),v.z*.0007))),g,'x',(s*.0036,.0008,.0178),(0,-.25*s,a)))
    return O,crumb('#f0d5a0','#fff0cd','#dcb673',sc=360,bump=.0012)
def flower():
    def f(X,Y,Z):
        a=np.arctan2(Y,X);r=np.hypot(X,Y);u=np.abs(((a/TAU*5+.25)%1)-.5)*2;Rr=.0192*(.80+.20*np.cos((u)*math.pi)**1.0*1.0);Rr=.0190*(.74+.26*(1-u**2.2))-.0016*np.exp(-(u/.10)**2);h=.0098-.0030*np.exp(-((1-u)*r/.0011)**2)*(r>.002)-.0012*(r/.019)**3-.0009*np.exp(-((u)*r/.0007)**2)*np.clip((r-.006)/.004,0,1);b=.0019;p=(r-Rr)*.80+b;q=np.maximum(Z-h,-Z)+b;return np.minimum(np.maximum(p,q),0)+np.hypot(np.maximum(p,0),np.maximum(q,0))-b
    O=[obj(field(f,(-.022,.022),(-.022,.022),(-.002,.0125),.00032),jelly('#ec8f96','#f6b0b0'),'fl')];y=Mat('yk',rough=.75);y.to(y.ramp(y.noise(500,3),[(.4,'#e3a81c'),(.6,'#f8d25a')]),'Base Color')
    for i in range(46): a=i*2.4;r=.0026*math.sqrt(i/46);O.append(obj(ico(.00055,1),y,'x',(math.cos(a)*r,math.sin(a)*r,.0092+.0007*(1-(r/.0026)**2))))
    return O,jelly('#e98189','#f5a7a9',.22)
def jat():
    m=Mat('jn',rough=.16,coat=.9,cr=.06,sss=.4,sr=(.004,.0024,.0010),ss=1);m.to(m.ramp(m.noise(120,4),[(.3,'#e2b868'),(.7,'#f7e0a8')]),'Base Color');s=Mat('sy',rough=.06,coat=1,sss=.4,sr=(.004,.002,.0006),ss=1);s.to(s.ramp(s.noise(80,3),[(.3,'#c98b35'),(.7,'#e6b860')]),'Base Color');nut=ico(1,4,lambda v:Vector((v.x*.0046,v.y*.0021*(1-.42*v.x),v.z*.0020*(1-.42*v.x))))
    O=[obj(ico(1,5,lambda v:Vector((math.copysign(abs(v.x)**.28,v.x)*.0148,math.copysign(abs(v.y)**.28,v.y)*.0120,.0052+math.copysign(abs(v.z)**.45,v.z)*.0046))),s,'sy')]
    for z in(.0024,.0060,.0096):
        for i in range(4):
            for j in range(5):
                if R.random()<.05: continue
                O.append(obj(nut.copy(),m,'x',(-.0112+i*.0075+R.gauss(0,.0007),-.0098+j*.0049+R.gauss(0,.0005),z+R.gauss(0,.0006)),(R.gauss(0,.4),R.gauss(0,.25),R.choice((0,math.pi))+R.gauss(0,.45))))
    return O,m
def maejak():
    O=[]
    for k,(a,b,x,rz) in enumerate((('#7d9a35','#a9bf62',-.0105,.16),('#e8b53c','#f8d878',0,-.06),('#dd8f92','#f3bdb9',.0105,-.20))):
        m=Mat('mj',rough=.24,coat=.7,cr=.12,sss=.3,sr=(.003,.0016,.0008),ss=1);n=m.noise(110,5,.6);m.to(m.ramp(n,[(.3,a),(.7,b)]),'Base Color');m.bump(m.vor(150),.25,.0010);m.bump(n,.2,.0008)
        for s in(-1,1): # 가운데 칼집으로 뒤집혀 꼬인 두 갈래
            V=[];F=[];nu,nv=70,8
            for i in range(nu+1):
                t=i/nu*2-1;mid=math.exp(-(t/.55)**4);tw=mid*s*2.6*math.sin((t+1)*1.57)*(1 if t<0 else 1);cx=s*(.0021*(1-mid)+.0018*mid);w=.0021*(1-.18*mid)*(1+.35*(abs(t)>.8)*(abs(t)-.8)*5)
                for j in range(nv+1): v=j/nv*2-1;V.append((cx+v*w*math.cos(tw)+s*.0004,t*.0150,.0045+v*w*math.sin(tw)+.0016*mid*s*math.cos(t*3)+.0010*N3(Vector((t*3,s,k)))+.0014*t*t))
            for i in range(nu):
                for j in range(nv): c=i*(nv+1)+j;F.append((c,c+1,c+nv+2,c+nv+1))
            o=obj(mesh(V,F),m,'mj',(x,0,.001*k),(0,0,rz));mod(o,'SOLIDIFY',thickness=.0010,offset=0);mod(o,'BEVEL',width=.0003,segments=2);O.append(o)
    return O,m
def dasik(kind,a,b):
    def f(X,Y,Z):
        ag=np.arctan2(Y,X);r=np.hypot(X,Y);Ro=.0170
        if kind==0: # 여섯 잎이 도톰한 꽃
            h=np.zeros_like(X)+.0070
            for k in range(6): c=(math.cos(k*TAU/6)*.0096,math.sin(k*TAU/6)*.0096);d=np.hypot(X-c[0],Y-c[1])/.0056;h=np.maximum(h,.0070+.0052*np.sqrt(np.clip(1-d*d,0,1)))
            d=r/.0044;h=np.maximum(h,.0070+.0050*np.sqrt(np.clip(1-d*d,0,1)));Rr=Ro*(.93+.07*np.cos(ag*6))
        elif kind==1: # 소용돌이 태극
            u=((ag/TAU+r/.052)*5)%1;w=np.sin(u*math.pi);h=.0082+.0034*w**.7*np.clip(r/.005,0,1)*np.clip((.0158-r)/.0018,0,1);Rr=np.full_like(X,Ro)
        b_=.0014;p=(r-Rr)+b_;q=np.maximum(Z-h,-Z)*.85+b_;return np.minimum(np.maximum(p,q),0)+np.hypot(np.maximum(p,0),np.maximum(q,0))-b_+.00007*nz3(X.shape,1.5,3)
    m=Mat('ds',rough=.68,sss=.35,sr=(.002,.0015,.001),ss=1,sheen=.2);n=m.noise(240,6,.68);m.to(m.ramp(n,[(.3,a),(.7,b)]),'Base Color');m.bump(n,.4,.0007);return [obj(field(f,(-.019,.019),(-.019,.019),(-.002,.0145),.00030),m,'ds')],crumb(a,b,a,sc=700,bump=.0008)
def grape():
    O=[]
    for x,y,rz,a,b in((-.0088,.002,.18,'#8fcf9c','#bfe7bd'),(.0095,-.003,-.24,'#3f9468','#5fb283')):
        m=jelly(a,b,.12,(.004,.007,.004));o=obj(ico(1,5,lambda v:Vector((math.copysign(abs(v.x)**.16,v.x),math.copysign(abs(v.y)**.16,v.y),math.copysign(abs(v.z)**.16,v.z)))*.0078),m,'gr',(x,y,.0080),(0,0,rz));O.append(o)
    return O,m
def danja():
    m=Mat('dj',rough=.46,coat=.15,sss=.6,sr=(.006,.002,.0006),ss=1);n=m.noise(160,5,.6);m.to(m.ramp(n,[(.3,'#e8622a'),(.7,'#f58a48')]),'Base Color');m.bump(n,.3,.0006)
    def f(v): n=v.normalized();a=math.atan2(n.y,n.x);h=math.hypot(n.x,n.y);g=abs(math.sin(a*4+.3));r=.0172*(1-.085*math.exp(-(g/.13)**2)*min(1,h*2));return Vector((n.x*r,n.y*r,.0112+n.z*.0112*(1-.35*math.exp(-h*h*14)*(n.z>0))-.0014*math.exp(-(g/.13)**2)*h*(n.z>0)))
    g=Mat('gd',col='#e8c050',metal=0,rough=.22,coat=1);V=[];F=[]
    for i in range(26):
        for j in range(7): u=i/25;v=j/6*2-1;w=.0030*math.sin(math.pi*min(1,u*.9+.08))**.6*(1+.3*N3(Vector((u*14,v>0,1))));V.append((v*w,(u-.4)*.0165,.0205-.10*((u-.4)*.0165)**2*160*.12+.0010*abs(N3(Vector((u*16,v*3,4))))+.0012*(1-abs(v))))
    for i in range(25):
        for j in range(6): q=i*7+j;F.append((q,q+1,q+8,q+7))
    return [obj(ico(1,6,f),m,'dj'),obj(mesh(V,F),g,'x',(0,0,-.0002),(0,0,.5))],crumb('#f3a066','#fbc393','#e8813e',sc=500,bump=.0008)
U=[juak,flower,jat,maejak,lambda:dasik(0,'#4e7d34','#7fa85a'),lambda:dasik(1,'#7a1636','#a83454'),grape,danja]
def unit(i,bit=0):
    O,fl=U[i]()
    if bit:
        C=[(.0155,-.0070,.005,.0145),(.0025,-.0195,.005,.0125)];B=[o for o in O if not o.name.startswith('x')];bitecut(B,C,fl)
        for o in O:
            if o.name.startswith('x') and any((o.matrix_basis.translation-Vector(c[:3])).length<c[3]+.0005 for c in C): o.hide_render=True
    return dict(pitch=38,yaw=10)
def sheet():
    for i in range(8):
        n0=set(bpy.data.objects);unit(i,0);T=Matrix.Translation((i%4*.045,-(i//4)*.05,0))
        for o in set(bpy.data.objects)-n0: o.matrix_world=T@o.matrix_basis
    return dict(pitch=50,yaw=8)
def bits():
    for i in range(8):
        n0=set(bpy.data.objects);O,fl=U[i]();T=Vector((i%4*.045,-(i//4)*.05,0));C=[(.0155,-.0070,.005,.0145),(.0025,-.0195,.005,.0125)]
        for o in O: o.location+=T
        bitecut([o for o in O if not o.name.startswith('x')],[(c[0]+T.x,c[1]+T.y,c[2],c[3]) for c in C],fl)
    return dict(pitch=50,yaw=8)
if __name__=='__main__':
    for j in sys.argv[1:]: t=time.time();lib.R.seed(7);lib.reset();o=globals()[j]();o.update(res=800,samples=14,shadow=False);lib.shoot(f'out/n_dg_{j}.png',**o);print('OK',j,round(time.time()-t),flush=True)
