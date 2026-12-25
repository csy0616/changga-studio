# 음료에 띄우는 것: 금붕어 젤리, 연꽃 젤리, 연잎, 별 젤리, 꽃차의 꽃, 휘핑크림과 체리
import lib,foods,bpy,math,sys,time,numpy as np
from lib import *
from sweets import field,nz3,cherry,rosette
import new3d as W
TAU=math.tau;N3=noise.noise;R=lib.R
def jel(stops,axis=0,sc=1,off=0,n=.15,rough=.07):
    m=Mat('jl',rough=rough,coat=1,cr=.03,sss=.6,sr=(.004,.002,.001),ss=1);s=m.n('ShaderNodeSeparateXYZ');m.l(m.co(),s.inputs[0]);m.to(m.ramp(m.math('ADD',m.math('ADD',m.math('MULTIPLY',s.outputs[axis],sc),off),m.math('MULTIPLY',m.math('SUBTRACT',m.noise(130,4),.5),n)),stops),'Base Color');m.bump(m.noise(150,3),.08,.0005);return m
def fish():
    """금붕어 모양 틀에 부어 굳힌 구미 젤리. 눈도 비늘도 없이 통통하고 둥글다. +x 머리"""
    S=.00030;sm=lambda a,b,k:(lambda h:b*(1-h)+a*h-k*h*(1-h))(np.clip(.5+.5*(b-a)/k,0,1))
    def f(X,Y,Z): # x-z 평면의 납작한 틀 모양, y가 두께
        el=lambda cx,cz,rx,rz,t=0.:(np.sqrt((((X-cx)*math.cos(t)+(Z-cz)*math.sin(t))/rx)**2+((-(X-cx)*math.sin(t)+(Z-cz)*math.cos(t))/rz)**2)-1)*min(rx,rz)
        d=el(.0035,0,.0098,.0076);d=sm(d,el(-.0105,.0052,.0072,.0040,-.62),.0030);d=sm(d,el(-.0105,-.0052,.0072,.0040,.62),.0030);d=sm(d,el(.0010,.0078,.0046,.0030,.25),.0030);d=sm(d,el(.0000,-.0074,.0034,.0024,-.4),.0026)
        r=.0030;h=.0046-.0006*np.clip(-X/.012,0,1);p=d+r;q=np.abs(Y)-h+r;m=np.minimum(np.maximum(p,q),0)+np.hypot(np.maximum(p,0),np.maximum(q,0))-r
        for x0 in(-.0118,-.0092): m=np.maximum(m,.0011-np.sqrt((X-x0+.25*np.abs(Z))**2+(np.abs(Y)-h-.0002)**2)) # 꼬리에 살짝 눌린 줄
        return np.maximum(m,.0010-np.sqrt((X-.0085)**2+(Z-.0018)**2+(np.abs(Y)-h)**2)) # 눈 자리는 옴폭한 점 하나
    m=jel([(.0,'#ffcf3a'),(.30,'#ff9a22'),(.52,'#fb5a24'),(.85,'#ee3420'),(1.,'#f0452a')],0,30,.62,.40,.10);obj(field(f,(-.0200,.0155),(-.0062,.0062),(-.0125,.0130),S),m,'j')
def lotus():
    """세 겹 꽃잎의 연꽃 젤리"""
    m=jel([(.0,'#f7a6b8'),(.35,'#ee5f86'),(.75,'#dd2f66'),(1.,'#c81f58')],2,95,.05,.25)
    for ring,(n,r,t,L) in enumerate(((9,.0026,1.02,.0092),(8,.0018,.66,.0086),(6,.0010,.30,.0076))):
        for i in range(n):
            a=i/n*TAU+ring*.35;V=[];F=[];nu,nv=16,12
            for u in range(nu+1):
                for v in range(nv+1):
                    x=u/nu;w=.0029*math.sin(math.pi*min(1,.10+x*.90)**.85)**.75*(1-.10*ring);y=(v/nv*2-1)*w*(1-.0*x);cup=.0016*(abs(v/nv*2-1))**2*(1-x*.4);lift=L*x;p=Vector((r+math.sin(t)*lift+(-.0016 if 0 else 0)*x*x-cup*math.cos(t)*.9,y,math.cos(t)*lift+.0006+cup*math.sin(t)+.0016*x*x*(t>.8)));V.append((p.x*math.cos(a)-p.y*math.sin(a),p.x*math.sin(a)+p.y*math.cos(a),p.z))
            for u in range(nu):
                for v in range(nv): q=u*(nv+1)+v;F.append((q,q+1,q+nv+2,q+nv+1))
            o=obj(mesh(V,F),m,'j');mod(o,'SOLIDIFY',thickness=.0016,offset=0);sub(o,1)
    y=Mat('jy',col='#ffd86a',rough=.15,coat=.8);obj(ico(1,3,lambda v:Vector((v.x*.0020,v.y*.0020,v.z*.0014))),y,'j',(0,0,.0026))
def leaf():
    m=Mat('lf',rough=.14,coat=.9,cr=.05,sss=.5,sr=(.002,.004,.001),ss=1);s=m.n('ShaderNodeSeparateXYZ');m.l(m.co(),s.inputs[0]);n=m.noise(120,5,.6);m.to(m.ramp(m.math('ADD',n,m.math('MULTIPLY',s.outputs[2],130)),[(.35,'#3f7d17'),(.62,'#6aa526'),(.95,'#a9cf4c')]),'Base Color');m.bump(n,.2,.0006);V=[];F=[];nr,na=22,200
    for i in range(nr+1):
        for j in range(na): a=j/na*TAU;x=i/nr;ruf=1+.045*math.cos(a*11)*x+.03*N3(Vector((math.cos(a)*2,math.sin(a)*2,1)));notch=1-.42*math.exp(-((a-math.pi)/.10)**2)*x;r=.0112*x*ruf*notch;rib=abs(math.cos(a*5.5+.0))**14;z=.0010+.0009*rib*min(1,x*3)*(1-x*.5)+.0016*x**3*math.cos(a*5.5)**2+.0010*x*x-.0008*math.exp(-(x/.12)**2);V.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(nr):
        for j in range(na): k=(j+1)%na;F.append((i*na+j,(i+1)*na+j,(i+1)*na+k,i*na+k))
    o=obj(mesh(V,F),m,'l');mod(o,'SOLIDIFY',thickness=.0016,offset=-1)
def star(c):
    def f(X,Y,Z):
        a=np.arctan2(Y,X);r=np.hypot(X,Y);u=np.abs(((a/TAU*5+.25)%1)-.5)*2;Rr=.0064+.0044*(u)**1.25;p=(r-Rr)*.75+.0018;q=np.abs(Z)-.0034+.0018;return np.minimum(np.maximum(p,q),0)+np.hypot(np.maximum(p,0),np.maximum(q,0))-.0018
    obj(field(f,(-.0125,.0125),(-.0125,.0125),(-.0045,.0045),.00035),jel([(.2,c[0]),(.8,c[1])],0,25,.5,.3,.12),'j')
def bloom(n,r,w,c0,c1,cen,z=.35,dbl=0,curl=.25):
    p=Mat('pt',rough=.48,sss=.7,sr=(.003,.0015,.002),ss=1);L=p.n('ShaderNodeVectorMath',operation='LENGTH');p.l(p.co(),L.inputs[0]);v=p.noise(300,3,.5,p.co((1,1,1)));p.to(p.ramp(p.math('ADD',p.math('MULTIPLY',L.outputs['Value'],1/r),p.math('MULTIPLY',p.math('SUBTRACT',v,.5),.3)),[(.08,cen),(.24,c0),(.9,c1)]),'Base Color');p.bump(v,.25,.0004)
    for d in range(1+dbl):
        s=1-.24*d
        for k in range(n):
            a0=k*TAU/n+d*.45+R.gauss(0,.04);V=[];F=[];nu,nv=12,10
            for i in range(nu+1):
                for j in range(nv+1): u=i/nu;q=j/nv*2-1;wd=r*w*math.sin(math.pi*min(1,.06+u*.90)**.72)**.8;y=q*wd;h=(z*(.5+.6*d)*u*(1-u*.55)+curl*q*q*.35*u+.10*N3(Vector((u*4+k,q*2,d))))*r;x=u*r*s;V.append((x*math.cos(a0)-y*math.sin(a0),x*math.sin(a0)+y*math.cos(a0),h+.0004*d))
            for i in range(nu):
                for j in range(nv): b=i*(nv+1)+j;F.append((b,b+1,b+nv+2,b+nv+1))
            o=obj(mesh(V,F),p,'p');mod(o,'SOLIDIFY',thickness=.00022)
    c=Mat('ct',col='#f2c53c',rough=.6);[obj(ico(.00045,2),c,'p',(math.cos(i*2.4)*.0004*i**.5,math.sin(i*2.4)*.0004*i**.5,.0011)) for i in range(5)]
P=dict(fish=fish,lotus=lotus,leaf=leaf,star_y=lambda:star(('#f8d21e','#ffe65c')),star_p=lambda:star(('#e0418f','#f57ab5')),star_b=lambda:star(('#4f9fe0','#92cdf6')),lilac=lambda:bloom(4,.0072,.40,'#8a4fb0','#c08ad8','#4a2068'),blue=lambda:bloom(5,.0042,.42,'#6fa4ee','#9cc4fa','#fff2b0',.2),pink=lambda:bloom(6,.0068,.38,'#e8387e','#f985b2','#ffe0ea',.5,2),white=lambda:bloom(5,.0080,.30,'#fff6dc','#fffdf4','#e8d98a'),whip=lambda:W.whip() ,cherry=lambda:cherry((0,0,0),(.05,.1,.4),1.05,1,('#a80514','#d8142a')))
if __name__=='__main__':
    if sys.argv[1]=='look':
        lib.reset();lib.R.seed(7)
        for i,k in enumerate(P):
            n0=set(bpy.data.objects);P[k]();T=Matrix.Translation((i%6*.036,-(i//6)*.044,0))
            for o in set(bpy.data.objects)-n0: o.matrix_world=T@o.matrix_basis
        lib.shoot('out/n_jelly.png',res=1100,samples=18,pitch=48,yaw=6,shadow=False)
    else:
        from bake3d import *
        T=[]
        for i,k in enumerate(P):
            fresh(0);P[k]();o=solid(visible());L=flat(o,dict(fish=9000,lotus=7000,leaf=2600,whip=9000,cherry=1500).get(k,2200));fixmats();t=bake(L,dict(fish=640,lotus=512,whip=512).get(k,320),.004,.5);t['base']=i;T.append(t)
        export('jelly',T,list(P))
