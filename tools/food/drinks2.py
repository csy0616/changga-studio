# 광안리 블루 에이드와 말차: 새 모형
import lib,foods,bpy,math,sys,time
from lib import *
from foods import clear,bowl,shell,liquid
def sky():
    # 유리를 지나가는 빛은 맑은 하늘빛으로. 잔 속이 어두워지지 않는다
    t=bpy.context.scene.world.node_tree;lp=t.nodes.new('ShaderNodeLightPath');bg=t.nodes['Background'];b2=t.nodes.new('ShaderNodeBackground');b2.inputs[0].default_value=(.86,.96,1,1);b2.inputs[1].default_value=1.05;m=t.nodes.new('ShaderNodeMixShader');t.links.new(lp.outputs['Is Transmission Ray'],m.inputs[0]);t.links.new(bg.outputs[0],m.inputs[1]);t.links.new(b2.outputs[0],m.inputs[2]);t.links.new(m.outputs[0],t.nodes['World Output'].inputs[0])
def ade():
    E=foods.E;R=lib.R;bpy.context.scene['card']=1;sky()
    g=Mat('glass',col='#ffffff',rough=.0,trans=1,ior=1.45);clear(g);bowl(g,[(0,.0),(.0285,.0),(.0308,.0012),(.0318,.005),(.0340,.1330),(.0337,.1352),(.0329,.1352),(.0325,.1330),(.0304,.013),(.0282,.0095),(0,.009)])
    TP=.1185-.0252*E;wall=lambda z:.0300+.0022*(z-.013)/.12
    # 층: 레몬청(노랑) 위로 짙은 바다색, 하늘색, 옅은 물빛
    if E<4:
        q=Mat('juice',rough=.0,trans=1,ior=1.33);sp=q.n('ShaderNodeSeparateXYZ');q.l(q.co(),sp.inputs[0]);h=q.math('ADD',sp.outputs[2],q.math('MULTIPLY',q.math('SUBTRACT',q.noise(26,5,.6,q.co((1,1,.45)),1.2),.5),.020));clear(q,'#ffffff');q.to(q.ramp(q.math('DIVIDE',h,.12),[(.17,'#9be07a'),(.24,'#0a8ad8'),(.40,'#1b9fec'),(.60,'#45bdf5'),(.80,'#7fd6fb'),(1.,'#b4ecff')]),'Base Color')
        obj(lathe([(0,.0225),(wall(.0225)-.0004,.0225),(wall(TP),TP),(wall(TP)-.0007,TP-.0007),(0,TP-.0011)],128),q,'j')
        y=Mat('curd',rough=.22,sss=.8,sr=(.006,.005,.001),ss=1,coat=.4,trans=.12);n=y.vor(260);y.to(y.mix(y.ramp(n,[(.05,.8),(.3,0.)]),y.ramp(y.noise(60,5),[(.3,'#e8b81c'),(.7,'#f7dc56')]),'#fff2a6'),'Base Color')
        def top(v): return v
        V=[(0,.0096),(.0275,.0100),(.0298,.0135)]+[(wall(.0232)-.0003,.0226),(wall(.0232)-.0020,.0236),(0,.0232)];o=obj(lathe(crv(V,4),150),y,'cu')
        for v in o.data.vertices:
            if v.co.z>.020: v.co.z+=.0016*noise.noise(v.co*90)+.0008*noise.noise(v.co*260)
        for i in range(26): a=R.random()*6.28;r=R.uniform(.004,.027);obj(ico(1,3,lambda v,s=R.uniform(.0010,.0021):Vector((v.x*s*1.8,v.y*s,v.z*s))),y,'pu',(math.cos(a)*r,math.sin(a)*r,.0245+R.random()*.006),(R.random()*3,R.random()*3,R.random()*3))
    ic=clear(Mat('ice',col='#ffffff',rough=.06,trans=1,ior=1.13));ic.bump(ic.noise(55,3),.35,.0016);cr=Mat('crk',col='#ffffff',rough=.25,trans=.6,ior=1.1)
    base=[(-.013,-.009,.112,.4,.3,.2),(.013,.006,.114,1.1,.5,.9),(.002,-.016,.093,.2,.9,.5),(-.013,.010,.090,.7,.2,1.4),(.014,-.005,.074,.3,1.2,.1),(-.010,-.007,.066,.9,.4,.6),(.004,.013,.055,.5,.1,1.1),(-.004,.004,.124,.5,.5,.5),(.010,-.012,.048,1.3,.2,.4)]
    for i,(x,y_,z,a,b,c) in enumerate(base):
        if i>8-E*2 : continue
        z=.030+(z-.030)*(1-.235*E);bpy.ops.mesh.primitive_cube_add(size=.0178);o=bpy.context.object;o.data.materials.append(ic.m);o.location=(x,y_,z);o.rotation_euler=(a,b,c);mod(o,'BEVEL',width=.0032,segments=5);mod(o,'SUBSURF',levels=1,render_levels=1);smooth(o.data)
    pe=Mat('peel',rough=.34,coat=.35);pe.to(pe.ramp(pe.noise(60),[(.3,'#f0b90d'),(.7,'#ffd93b')]),'Base Color');pe.bump(pe.vor(620),.35,.0005)
    pu=Mat('pulp',rough=.12,coat=.7,sss=.7,sr=(.006,.005,.001),ss=1,trans=.25);sp=pu.n('ShaderNodeSeparateXYZ');pu.l(pu.co(),sp.inputs[0]);an=pu.math('ARCTAN2',sp.outputs[1],sp.outputs[0]);seg=pu.math('ABSOLUTE',pu.math('SINE',pu.math('MULTIPLY',an,4.5)));ln=pu.n('ShaderNodeVectorMath',operation='LENGTH');pu.l(pu.co(),ln.inputs[0]);rd=ln.outputs['Value'];f=pu.math('MULTIPLY',pu.ramp(seg,[(.08,0.),(.17,1.)]),pu.math('MULTIPLY',pu.ramp(rd,[(.0018,0.),(.0032,1.)]),pu.ramp(rd,[(.0180,1.),(.0192,0.)])));fib=pu.noise(9,5,.6,pu.co((55,55,8)));pu.to(pu.mix(f,'#fdf9dc',pu.ramp(fib,[(.3,'#f2c51d'),(.7,'#fde67a')])),'Base Color');pu.bump(f,.5,.0007);pu.bump(fib,.25,.0004)
    def slice(loc,rot,s=1):
        for m,p in((pe,[(.0205,-.0020),(.0222,-.0018),(.0227,0),(.0222,.0018),(.0205,.0020)]),(pu,[(0,-.0019),(.0206,-.0019),(.0206,.0019),(0,.0019)])): o=obj(lathe(p,110),m,'p',loc,rot);o.scale=(s,)*3
    slice((.0300,-.007,.1405),(1.40,.0,.55))
    if E<3: slice((-.012,-.0225,.030+.052*(1-.26*E)),(1.50,.05,-.30),.82)
    # 로즈마리 한 줄기
    lf=Mat('rm',rough=.45,sss=.3,sr=(.001,.003,.0005),ss=1);lf.to(lf.ramp(lf.noise(140),[(.3,'#2f6a35'),(.7,'#7fb06a')]),'Base Color');stm=Mat('stem',col='#7d6a3f',rough=.7);dz=-.018*E*.4
    P=[Vector((-.004,.008,.070+dz)),Vector((-.010,.004,.105+dz)),Vector((-.017,.000,.140+dz)),Vector((-.018,-.004,.176+dz))]
    def at(t): t*=3;i=min(2,int(t));u=t-i;return P[i].lerp(P[i+1],u)
    tube([[tuple(at(k/20)) for k in range(21)]],.00085,stm)
    for i in range(96):
        t=.04+i/96*.96;p=at(t);a=i*2.4;L=.0115*(1-.45*t)+.002;d=Vector((math.cos(a)*.80,math.sin(a)*.80,.62)).normalized();o=obj(ico(1,2,lambda v:Vector((v.x*.00085,v.y*.00055,v.z*L/2))),lf,'l',tuple(p+d*L*.5));o.rotation_mode='QUATERNION';o.rotation_quaternion=d.to_track_quat('Z','Y')
    bb=Mat('bub',col='#ffffff',rough=0,trans=1,ior=1/1.33)
    if E<4:
        for i in range(330): a=R.random()*6.28;z=.026+R.random()**1.2*(TP-.028);r=(wall(z)-.0009)*R.uniform(.86,.995);obj(ico(R.uniform(.00022,.00085)*(1.4 if z>TP-.012 else 1),2),bb,'b',(math.cos(a)*r,math.sin(a)*r,z))
    dr=Mat('dew',col='#ffffff',rough=0,trans=1,ior=1.33)
    for i in range(230): a=R.random()*6.28;z=.007+R.random()*.112;r=.0319+.0021*(z/.13);s=abs(R.gauss(0,.00062))+.0003;obj(ico(s,2),dr,'d',(math.cos(a)*r,math.sin(a)*r,z),(0,0,0),(1,1,1.25))
    return dict(pitch=12,yaw=10)
def matcha():
    E=foods.E;m=Mat('chawan',rough=.20,coat=.75,cr=.10,sss=.12,sr=(.002,.002,.002),ss=1);sp=m.n('ShaderNodeSeparateXYZ');m.l(m.co(),sp.inputs[0]);n=m.noise(30,7,.62);h=m.math('ADD',m.math('DIVIDE',sp.outputs[2],.064),m.math('MULTIPLY',m.math('SUBTRACT',m.noise(34,6,.6,m.co((1,1,.35)),1.0),.5),.42))
    sk=m.ramp(m.vor(210),[(.045,1.),(.10,0.)]);sk2=m.math('MULTIPLY',sk,m.ramp(m.noise(22,3),[(.45,0.),(.60,1.)]))
    glaze=m.mix(m.ramp(h,[(.34,0.),(.62,.75),(.92,1.)]),m.ramp(n,[(.3,'#e5d9c0'),(.7,'#f6efdf')]),m.ramp(n,[(.3,'#6f9c72'),(.65,'#a9cba0')]));glaze=m.mix(m.math('MULTIPLY',sk2,.8),glaze,'#7c4e26')
    rim=m.ramp(m.math('ADD',m.math('DIVIDE',sp.outputs[2],.064),m.math('MULTIPLY',n,.03)),[(1.005,0.),(1.035,1.)]) if 0 else m.ramp(m.math('SUBTRACT',m.math('ADD',sp.outputs[2],m.math('MULTIPLY',n,.0016)),.0605),[(0.,0.),(.0022,1.)]);foot=m.ramp(sp.outputs[2],[(.0045,1.),(.0070,0.)]);m.to(m.mix(foot,m.mix(rim,glaze,'#8a5a2a'),'#a77b52'),'Base Color');m.to(m.mix(foot,(.2,.2,.2,1),(.75,.75,.75,1)) if 0 else m.ramp(sp.outputs[2],[(.0045,.75),(.0070,.20)]),'Roughness');m.bump(m.noise(60,5,.6,m.co((1,1,3.2))),.30,.0014);m.bump(sk2,.3,.0004)
    o=shell([(0,.0045),(.0205,.0045),(.0212,0),(.0258,0),(.0262,.0062),(.0345,.0105),(.0470,.0270),(.0512,.0470),(.0518,.0620),(.0506,.0641),(.0488,.0625),(.0478,.0470),(.0438,.0290),(.0320,.0150),(0,.0110)],m,7,170)
    for v in o.data.vertices: a=math.atan2(v.co.y,v.co.x);v.co.xy*=1+.008*math.sin(a*2+.5)+.004*math.sin(v.co.z*900)+.004*math.sin(a*5+v.co.z*60);v.co.z*=1+.010*math.sin(a*3)
    T=.0520-.0098*E;r=[.0482,.0468,.0425,.0345,.0][E]
    if E<4:
        q=Mat('tea',rough=.10,coat=.6,cr=.05,sss=.7,sr=(.002,.004,.0005),ss=1);ln=q.n('ShaderNodeVectorMath',operation='LENGTH');c=q.n('ShaderNodeCombineXYZ');s2=q.n('ShaderNodeSeparateXYZ');q.l(q.co(),s2.inputs[0]);q.l(s2.outputs[0],c.inputs[0]);q.l(s2.outputs[1],c.inputs[1]);q.l(c.outputs[0],ln.inputs[0]);k=q.math('DIVIDE',ln.outputs['Value'],r);fo=q.math('MULTIPLY',q.ramp(q.math('ADD',k,q.math('MULTIPLY',q.math('SUBTRACT',q.noise(45,4),.5),.30)),[(.80,0.),(.95,1.)]),q.ramp(q.vor(700),[(.10,.25),(.45,1.)]));q.to(q.mix(fo,q.ramp(q.noise(28,5,.6,None,1.5),[(.3,'#5f8f12'),(.7,'#86b322')]),'#c5dc7e'),'Base Color');q.bump(q.math('MULTIPLY',fo,q.vor(700)),.5,.0006);liquid(q,r,T,.0009)
    return dict(pitch=33,yaw=14)
if __name__=='__main__':
    res,sam=int(sys.argv[1]),int(sys.argv[2])
    for j in sys.argv[3:]:
        k,e=j[:-1],int(j[-1]);t=time.time();lib.R.seed(7);lib.reset();foods.E=e;bpy.context.scene['mode']='cup';o=globals()[k]();bpy.context.scene['mode']='cup';o.update(tray=1,shadow=False,res=res,samples=sam);lib.shoot(f'out/{k}_cup{e}.png',**o);print('OK',j,round(time.time()-t),flush=True)
