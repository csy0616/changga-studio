# 당고: 팥앙금, 삼색, 미타라시. 거리장(SDF)으로 떡끼리 눌러 붙은 모양과 흘러내린 소스를 만든다
import lib,numpy as np,math
from lib import *
from skimage import measure
from scipy import ndimage as N
E=0;ST=.00055
def grid(L=.050,W=.024):
    x=np.arange(-L,L,ST,'f4');y=np.arange(-W,W,ST,'f4');return np.meshgrid(x,y,y,indexing='ij')
def nz(sh,s,sd): a=N.gaussian_filter(np.random.RandomState(sd).randn(*sh).astype('f4'),s,mode='wrap');return a/a.std()
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def surf(d,mat,name,loc,rot,sm=.7):
    v,f,_,_=measure.marching_cubes(N.gaussian_filter(d,sm),0,spacing=(ST,)*3);v=v-np.array([d.shape[0]*ST/2,d.shape[1]*ST/2,d.shape[2]*ST/2]);me=mesh([tuple(p) for p in v],[tuple(int(i) for i in t[::-1]) for t in f]);return obj(me,mat,name,loc,rot)
def balls(P,R,sq,X,Y,Z,sd,k=.0016,grow=0):
    D=None
    for i,x in enumerate(P):
        r=np.random.RandomState(sd*9+i);j=r.randn(3)*.0004;q=np.sqrt(((X-x)/(R*sq))**2+((Y-j[1])/R)**2+((Z-j[2])/(R*.955))**2);d=(q-1)*R-grow;D=d if D is None else smin(D,d,k)
    return D
def mochi(col,sr,fleck=None):
    m=Mat('mo',rough=.40,sss=.9,sr=sr,ss=1,coat=.18,cr=.26,spec=.4);n=m.noise(60,5);c=m.mix(m.ramp(n,[(.3,.0),(.7,.55)]),col,'#fffaf2')
    c=m.mix(.12,col,c)
    if fleck: c=m.mix(m.ramp(m.noise(420,4,.6),[(.60,0.),(.68,.75)]),c,fleck)
    m.to(c,'Base Color');m.to(m.ramp(m.noise(90,4),[(.3,.36),(.7,.52)]),'Roughness');m.bump(m.noise(130,5,.6),.16,.0008);return m.bump(m.noise(900,2),.07,.00015) if 0 else m
def skewer(kind,loc,an,eaten=0,name='b'):
    X,Y,Z=grid();R=.0146;P=[-.0262,0,.0262] if kind=='tri' else [-.0250,0,.0250];rot=(0,0,an);w=woodmat('#e6cb98','#b58f58');keep=P[eaten:]
    if kind=='tri':
        C=[mochi('#ec8fa6',(.005,.0024,.002)),mochi('#f8f1e2',(.0055,.0042,.003)),mochi('#8fa650',(.003,.0045,.0015),'#4d6a2a')]
        for i in range(eaten,3): surf(balls([P[i]],R,.93,X,Y,Z,3+i),C[i],'b',loc,rot)
    elif keep:
        d=balls(keep,R,.96,X,Y,Z,20 if kind=='an' else 30,.0030)
        lo=(keep[0]-R*1.3)
        if kind=='an':
            surf(d,mochi('#f6eedd',(.0055,.0042,.003)),'b',loc,rot)
            g=balls(keep,R,.99,X,Y,Z,20,.0034,.0036)+.00016*nz(d.shape,9,4)+.00005*nz(d.shape,2,5);cut=.0012+.0016*nz(d.shape[:2],6,8)[...,None]-Z;g=-smin(-g,-cut,.0022);g=np.maximum(g,-(d+.0002))
            a=Mat('an',rough=.46,coat=.22,cr=.30,sss=.25,sr=(.002,.0007,.0005),ss=1,spec=.5);n=a.noise(210,7,.62);a.to(a.mix(a.ramp(a.ao(.003),[(.2,1.),(.8,0.)]),a.ramp(n,[(.28,'#3f1a17'),(.52,'#552722'),(.74,'#6a342d')]),'#200b0a'),'Base Color');a.bump(a.noise(300,4,.55),.22,.0004);surf(g,a,'b',loc,rot,.8)
        else:
            b=Mat('mt',rough=.42,sss=.7,sr=(.005,.003,.0014),ss=1,coat=.2);co=b.co();sp=b.n('ShaderNodeSeparateXYZ');b.l(co,sp.inputs[0]);nn=b.noise(130,5,.6)
            b.to(b.mix(b.ramp(nn,[(.35,0.),(.7,.8)]),'#f4e4c2','#ecce98'),'Base Color');b.bump(nn,.2,.0008);surf(d,b,'b',loc,rot)
            g=balls(keep,R,.99,X,Y,Z,30,.0052,.0026)+.00022*nz(d.shape,9,14);cut=-.0052+.0034*nz(d.shape[:2],7,18)[...,None]-Z;lip=np.exp(-(cut/.0022)**2)*.0010;g=-smin(-(g-lip),-cut,.0024);g=np.maximum(g,-(d-.0001))
            z=Mat('gz',rough=.10,coat=1.,cr=.035,sss=.55,sr=(.0050,.0018,.0004),ss=1,spec=.6);sp=z.n('ShaderNodeSeparateXYZ');z.l(z.co(),sp.inputs[0]);n1=z.noise(150,5,.6);n2=z.noise(55,3)
            # 석쇠에 그을린 자리는 봉우리마다 하나씩, 소스는 골과 아래로 갈수록 짙다
            px=z.math('MULTIPLY',z.math('ADD',z.math('COSINE',z.math('MULTIPLY',sp.outputs[0],251.33)),1),.5);yo=z.math('MULTIPLY',z.math('ADD',sp.outputs[1],z.math('ADD',.0030,z.math('MULTIPLY',z.math('SUBTRACT',n2,.5),.010))),115);sv=z.math('SUBTRACT',z.math('ADD',px,z.math('MULTIPLY',z.math('SUBTRACT',n1,.5),.55)),z.math('MULTIPLY',yo,yo));sv=z.math('MULTIPLY',sv,z.math('GREATER_THAN',sp.outputs[2],.004))
            base=z.mix(z.ramp(z.ao(.0045),[(.15,1.),(.75,0.)]),z.mix(z.ramp(z.math('MULTIPLY_ADD',sp.outputs[2],1),[(0,0.),(1,1.)]) if 0 else z.ramp(n2,[(.3,0.),(.7,.7)]),'#d9851f','#eea64a'),'#8d3f0a');z.to(z.mix(z.ramp(sv,[(.60,0.),(.74,.6),(.90,1.)]),base,'#2b1109'),'Base Color');z.bump(n2,.10,.0006);surf(g,z,'b',loc,rot,.9)
    c,s=math.cos(an),math.sin(an);T=lambda x,h=0:(loc[0]+x*c,loc[1]+x*s,loc[2]+h);tube([[(*T(-.0435),.62),(*T(-.040),1),(*T(0),1),(*T(.086,-.0006),1),(*T(.0875,-.0006),.9)]],.00150,w)
def plate():
    c=Mat('gl',rough=.30,coat=.5,cr=.12,sss=.1,sr=(.002,.002,.002),ss=1);n=c.noise(26,7,.6);sk=c.ramp(c.vor(150),[(.05,1.),(.11,0.)]);c.to(c.mix(c.math('MULTIPLY',sk,.55),c.ramp(n,[(.3,'#e6ddcb'),(.6,'#f3ecdd')]),'#8a6a48'),'Base Color');c.bump(c.noise(45,4),.22,.0015)
    V=[];F=[];nx,ny=110,56
    for j in range(ny+1):
        for i in range(nx+1):
            u,w=i/nx*2-1,j/ny*2-1;k=(abs(u)**6+abs(w)**6)**(1/6);r=1+.018*noise.noise(Vector((u*2.2,w*2.2,1)))+.006*noise.noise(Vector((u*9,w*9,3)));V.append((u*.098*r,w*.054*r,.0040+.011*max(0,k-.70)**1.7+.0005*noise.noise(Vector((u*5,w*4,5)))))
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i;F.append((a,a+1,a+nx+2,a+nx+1))
    o=obj(mesh(V,F),c,'pl');mod(o,'SOLIDIFY',thickness=.0050,offset=-1);mod(o,'BEVEL',width=.0018,segments=4,limit_method='ANGLE',angle_limit=.7)
def bloom(x,y,z,s,rz,tilt=.0):
    p=Mat('pt',rough=.55,sss=.8,sr=(.003,.0015,.0015),ss=1);co=p.co();q=p.n('ShaderNodeVectorMath',operation='LENGTH');p.l(co,q.inputs[0]);p.to(p.ramp(p.math('MULTIPLY',q.outputs['Value'],1/s),[(.05,'#e2789a'),(.35,'#f8d3dd'),(.9,'#fdeef0')]),'Base Color');V=[];F=[]
    for k in range(5):
        a0=k*1.2566+rz;b=len(V)
        for i in range(13):
            for j in range(11):
                u=i/12;v=j/10*2-1;wd=.44*math.sin(min(1,u*1.05)**.8*2.75)**.75 if u>0 else .02;L=u*(1-.13*math.exp(-(v/.22)**2)*(u>.7)*((u-.7)/.3));yv=v*wd;h=.10+.30*u*u*.7+.14*v*v*u;X,Yy=L*math.cos(a0)-yv*math.sin(a0),L*math.sin(a0)+yv*math.cos(a0);V.append((X*s,Yy*s,h*s+.02*s*noise.noise(Vector((X*3,Yy*3,k)))))
        for i in range(12):
            for j in range(10): a=b+i*11+j;F.append((a,a+1,a+12,a+11))
    obj(mesh(V,F),p,'pt',(x,y,z),(tilt,tilt*.5,0));st=Mat('st',col='#f4d774',rough=.5)
    for i in range(14): a=i*.449*2;r=s*(.16+.10*(i%3));tube([[(x,y,z+.1*s),(x+math.cos(a)*r,y+math.sin(a)*r,z+s*.42)]],.00016,st);obj(ico(.00055,2),st,'pt',(x+math.cos(a)*r,y+math.sin(a)*r,z+s*.42))
ROW=[('an',.0275,.05),('tri',-.0030,-.035),('mi',-.0335,.03)]
def dango():
    e=__import__('foods').E;plate()
    for i,(k,y,an) in list(enumerate(ROW))[e:]: skewer(k,(-.018,y,.0205),an)
    for a in((-.074,.008,.0062,.0105,.3),(-.060,-.0010,.0060,.0070,1.2)): bloom(*a)
    return dict(pitch=36,yaw=20)
def held(e): # 0~3 팥, 4~7 삼색, 8~11 미타라시
    skewer(('an','tri','mi')[e//4],(0,0,0),0,e%4);return dict(pitch=30,yaw=14,frame=[(-.046,-.019,-.019),(.090,.019,.019)])
if __name__=='__main__':
    import sys,foods,time;res,sam,*J=sys.argv[1:]
    for j in J:
        t=time.time();lib.R.seed(7);lib.reset();e=int(j[1:])
        if j[0]=='h': o=held(e);out=f'out/dango_h{e}.png'
        else: foods.E=e;o=dango();out=f'out/dango_cup{e}.png'
        o.update(shadow=False,res=int(res),samples=int(sam));lib.shoot(out,**o);print('OK',j,round(time.time()-t),flush=True)
