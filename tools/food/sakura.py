# 사쿠라모찌: 도묘지(찹쌀) 벚꽃떡. 소금에 절인 벚잎으로 감싸고 속은 팥앙금
import lib,foods,bpy,math,sys,time,json,os
from lib import *
N3=noise.noise
RX,RY,RZ=.0300,.0252,.0236;AN=.0128
CUT=[[(.022,-.004,.017,.0165)],[(-.004,-.004,.026,.0165)],[(-.025,-.003,.016,.0165),(-.012,-.006,.010,.012)]]
def mats():
    g=Mat('rice',rough=.34,coat=.35,cr=.25,sss=.9,sr=(.006,.0032,.0034),ss=1);n=g.noise(70,4);g.to(g.ramp(n,[(.3,'#ee9db8'),(.55,'#f4b3c8'),(.78,'#f9cbd9')]),'Base Color')
    a=Mat('anko',rough=.36,coat=.35,cr=.25,sss=.25,sr=(.003,.001,.001),ss=1);n=a.noise(150,6);a.to(a.ramp(n,[(.3,'#2a100e'),(.6,'#51221f'),(.8,'#7a3b36')]),'Base Color');a.bump(a.noise(190,6),.9,.0016)
    l=Mat('leaf',rough=.40,coat=.35,cr=.3,sss=.25,sr=(.003,.0022,.0004),ss=1);sp=l.n('ShaderNodeSeparateXYZ');l.l(l.co(1,True),sp.inputs[0]);u=l.math('ABSOLUTE',l.math('SUBTRACT',sp.outputs[0],.5));v=sp.outputs[1]
    w=l.math('ADD',l.math('SUBTRACT',l.math('MULTIPLY',v,11),l.math('MULTIPLY',u,7.5)),l.math('MULTIPLY',l.noise(5,3,.5,l.co(1,True)),.35));fr=l.math('ABSOLUTE',l.math('SUBTRACT',l.math('FRACT',w),.5))
    side=l.ramp(fr,[(.0,1.),(.045,0.)]);mid=l.ramp(u,[(.010,1.),(.024,0.)]);net=l.ramp(l.vor(26,l.co((1,1.7,1),True),'DISTANCE_TO_EDGE'),[(.0,1.),(.09,0.)])
    vein=l.math('MAXIMUM',mid,l.math('MULTIPLY',side,.75));n=l.noise(7,6,.65,l.co(1,True));base=l.ramp(n,[(.28,'#565a20'),(.5,'#73722c'),(.72,'#93873c')])
    l.to(l.mix(l.math('MAXIMUM',l.math('MULTIPLY',vein,.8),l.math('MULTIPLY',net,.16)),base,'#cfc987'),'Base Color');l.bump(l.math('ADD',vein,l.math('MULTIPLY',net,.35)),-.55,.0009);l.bump(l.noise(24,5,.6,l.co(1,True)),.3,.0012)
    r=Mat('grain',rough=.44,coat=.22,cr=.3,sss=.45,sr=(.004,.0022,.0024),ss=1);n=r.noise(46,3);r.to(r.ramp(n,[(.28,'#ef9fba'),(.52,'#f6b9cc'),(.78,'#fbd3df')]),'Base Color');return g,a,l,r
GR=None
def grain(m):
    global GR
    o=obj(ico(1,2,lambda v:Vector((v.x*.00205,v.y*.00150,v.z*.00125))*(1+.06*N3(v*2))),m,'gr0',(0,0,-9));o.hide_render=True;return o.data
def piece(M,e,ms,sd=0,yaw=0.):
    R=lib.R;g,a,l,gm=ms;c=Vector(M);rot=lambda p:Vector((p[0]*math.cos(yaw)-p[1]*math.sin(yaw),p[0]*math.sin(yaw)+p[1]*math.cos(yaw),p[2]));T=lambda p:c+rot(p);cuts=[q for k in CUT[:e] for q in k];inn=lambda p,pad=0:any((Vector(p)-Vector(q[:3])).length<q[3]+pad for q in cuts)
    def sh(d,k=1): # 살짝 눌린 둥근 떡
        z=d.z if d.z>-.6 else -.6+(d.z+.6)*.2
        return Vector((d.x*RX,d.y*RY,(z+.68)*RZ/1.0*1.18))*1+Vector((d.x,d.y,d.z))*(.0011*N3(d*2.4+Vector((sd*5,0,1))))+Vector((0,0,0)) if k==1 else Vector((d.x*RX*k,d.y*RY*k,.0155+((z+.68)*RZ*1.18-.0155)*k))
    ball=obj(ico(1,5,lambda v:rot(sh(v.normalized(),1.0))),g,'b',c);an=None
    me=grain(gm) if GR is None else GR;pts=[]
    G=math.pi*(3-5**.5);N=2400
    for i in range(N):
        z=1-2*(i+.5)/N;r=math.sqrt(1-z*z);d=Vector((math.cos(i*G)*r+R.gauss(0,.03),math.sin(i*G)*r+R.gauss(0,.03),z+R.gauss(0,.03))).normalized();p=sh(d,R.uniform(.978,.996))
        if not inn(p,-.0004): pts.append((p,d))
    if cuts:
        an=obj(ico(AN,5,lambda v:rot(v*(1+.05*N3(v*90)))),a,'an',T((0,0,.0165)));cav=obj(ico(AN*.97,5),g,'cut',T((0,0,.0165)));cav.hide_render=True;m=ball.modifiers.new('c','BOOLEAN');m.object=cav;m.operation='DIFFERENCE';m.solver='EXACT'
        W=[(*T(q[:3]),q[3]) for q in cuts];bitecut([ball],W,g);bitecut([an],W,a)
        for q in cuts:
            for i in range(700):
                z=1-2*(i+.5)/700;r=math.sqrt(1-z*z);d=Vector((math.cos(i*G)*r,math.sin(i*G)*r,z));p=Vector(q[:3])+d*(q[3]+R.uniform(.0002,.0012))
                if inn(p): continue
                k=Vector((p.x/RX,p.y/RY,(p.z-.0165)/.021))
                if k.length<.95 and p.z>.001 and (p-Vector((0,0,.0165))).length>AN+.0002: pts.append((p,-d))
    for p,d in pts:
        t=d.cross(Vector((R.gauss(0,1),R.gauss(0,1),R.gauss(0,1)))).normalized();o=link(bpy.data.objects.new('gr',me));o.location=T(p);q=rot(d+t*R.gauss(0,.14)).normalized();o.rotation_mode='QUATERNION';x=rot(t);x=(x-q*x.dot(q)).normalized();o.rotation_quaternion=Matrix((x,q.cross(x),q)).transposed().to_quaternion();s=R.uniform(.80,1.25);o.scale=(s*R.uniform(.8,1.15),s*R.uniform(.9,1.2),s*R.uniform(.55,.8))
    # 벚잎: 뒤에서 밑을 받치고 올라와 정수리를 넘어 앞으로 뾰족하게 내려온다. 앞과 옆의 분홍 떡이 보인다
    V=[];F=[];UV=[];nu,nv=56,150
    for j in range(nv+1):
        t=j/nv;an_=math.radians(-122+t*(276-(sd*7%5)));Y,Z=math.cos(an_),math.sin(an_)
        half=.0285*(math.sin(math.pi*min(1,(1-t)*.90+.0)**.80)**.80 if t<1 else 0);q=(t*62)%1;tooth=.0010*(1-q)*min(1,half/.006)
        for i in range(nu+1):
            a=i/nu*2-1;w=a*(half+(tooth if abs(a)>.97 else 0));f_=w/RX*.92;d=Vector((math.sin(f_),math.cos(f_)*Y,math.cos(f_)*Z));up=max(0.,Z)
            lift=.0026+.0062*abs(a)**2.8*(.30+.70*up)+.0011*N3(Vector((w*55,t*6,sd)))+.0016*math.sin(a*2.6)*N3(Vector((t*5,sd,1)))+.0065*max(0,(t-.84)/.16)**1.7-.0011*math.exp(-(a/.05)**2)
            p=sh(d)+d*lift;p.z=max(p.z,.0002+.0002*j/nv);V.append(tuple(rot(p)));UV.append((i/nu,1-t))
    for j in range(nv):
        for i in range(nu): k=j*(nu+1)+i;F.append((k,k+1,k+nu+2,k+nu+1))
    me2=mesh(V,F);uv=me2.uv_layers.new(name='UVMap')
    for lp in me2.loops: uv.data[lp.index].uv=UV[lp.vertex_index]
    o=obj(me2,l,'lf',c);mod(o,'SOLIDIFY',thickness=.00034);L_=[o]
    # 절인 벚꽃: 구겨진 꽃잎 여러 겹과 가는 꽃자루
    pk=Mat('flower',rough=.55,sss=.6,sr=(.002,.0010,.0010),ss=1);nn=pk.noise(120,5);pk.to(pk.ramp(nn,[(.3,'#d8708f'),(.55,'#eb93ab'),(.8,'#f8bccb')]),'Base Color');pk.bump(pk.noise(260,4),.6,.0006);sm=Mat('stem',col='#8d6248',rough=.6)
    B=Vector((.0045,-.0085,.0508));ax=Vector((.50,-.80,-.30)).normalized();sdv=ax.cross(Vector((0,0,1))).normalized();nv3=sdv.cross(ax)
    for q in range(11 if e<2 else 0):
        th=q*2.399;rad=.0011+.00033*q;V2=[];F2=[];mu,mv=8,12;ln=.0118*(1-.03*q)
        for j in range(mv+1):
            v=j/mv;wd=.0040*math.sin(math.pi*min(1,v*.80+.12))**.7
            for i in range(mu+1):
                u=i/mu*2-1;an2=th+u*1.0*(.45+.55*v);r_=rad*(.35+1.35*v)+.0007*N3(Vector((u*3+q,v*5,2)))+.0005*math.sin(u*7+q);V2.append(tuple(rot(B+ax*(v*ln-.0025)+sdv*(math.cos(an2)*r_*1.25+u*wd*.18)+nv3*(math.sin(an2)*r_*.72))))
        for j in range(mv):
            for i in range(mu): k=j*(mu+1)+i;F2.append((k,k+1,k+mu+2,k+mu+1))
        f=obj(mesh(V2,F2),pk,'lf.f%d'%q,c);mod(f,'SOLIDIFY',thickness=.00022);L_.append(f)
    if e<2: st=[B-ax*.0020,B-ax*.0060+nv3*.0004+sdv*.0006,B-ax*.0100+nv3*.0012+sdv*.0020,B-ax*.0135+nv3*.0030+sdv*.0042];q_=tube([[tuple(rot(x)) for x in st]],.00042,sm,'lf.s');q_.location=c;L_.append(q_)
    if cuts: bitecut([x for x in L_ if x.type=='MESH'],[(*T(q[:3]),q[3]+.0012) for q in cuts],l)
def sakura(e): piece((0,0,.05),e,mats(),1);return dict(pitch=16,yaw=16)
def plate():
    ms=mats();m=Mat('lac',col='#0d0c0c',rough=.10,coat=1,cr=.03);m.bump(m.noise(20,3),.05,.0004);obj(lathe(crv([(0,-.003),(.062,-.003),(.076,.0035),(.0775,.0045),(.076,.0055),(.062,-.0005),(0,-.0008)],6),180),m,'pl')
    piece((-.030,.016,0),0,ms,1,-.15);piece((.030,.004,0),1,ms,2,-.5);return dict(pitch=30,yaw=6)
if __name__=='__main__':
    res,sam=int(sys.argv[1]),int(sys.argv[2])
    for j in sys.argv[3:]:
        t=time.time();lib.R.seed(7);lib.reset();GR=None
        if j=='p': o=plate();o.update(shadow=False,res=res,samples=sam);lib.shoot('out/sakura_plate.png',**o)
        else:
            e=int(j);o=sakura(e);o.update(shadow=False,res=res,samples=sam,frame=([-.036,-.03,.048],[.036,.03,.102]))

            lib.shoot(f'out/sakura_h{e}.png',**o)

        print('OK',j,round(time.time()-t),flush=True)
