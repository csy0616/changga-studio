import sys,time,traceback
from bake3d import *
import run3dummy as H
import sakura as K,drinks2,dango2,new3d,sweets,dagwa3d
def put(T,*more):
    b=max(int(t['pid'].max())+t.get('base',0) for t in T)+1
    for t in more: t['base']=b;b+=1
    return T+list(more)
def one(fn,tri,size,ao=.012): fresh(0);fn();L=flat(solid(visible()),tri);fixmats();return bake(L,size,ao)
J={}
def job(f): J[f.__name__]=f;return f
@job
def hotteok(): export('hotteok',states(lambda e:H.held_hotteok(e),5,9000,640,512),['s%d'%i for i in range(5)])
@job
def ginger(): export('ginger',states(lambda e:H.held_ginger(e),5,8000,640,512),['s%d'%i for i in range(5)])
@job
def hotdog(): export('hotdog',states(lambda e:H.held_hotdog(e),5,10000,768,512),['s%d'%i for i in range(5)])
@job
def apple(): export('apple',states(lambda e:foods.apple(),6,8000,640,512),['s%d'%i for i in range(6)])
@job
def egg(): export('egg',states(lambda e:H.held_egg(e),3,8000,512),['s%d'%i for i in range(3)])
@job
def tako(): export('tako',put([units(new3d.tako,6,(5000,3600),1536)],one(new3d.takobit,5000,640)),['base']+['u%d'%i for i in range(6)]+['bit'])
@job
def chicken(): export('chicken',put([units(foods.chicken,4,(12000,7000),1280)],one(lambda:H.held_chicken(0),6000,512),one(lambda:H.held_chicken(1),6000,512)),['base']+['u%d'%i for i in range(4)]+['whole','bit'])
@job
def matcha(): export('matcha',[one(lambda:(drinks2.matcha(),drop('tea')),9000,768,.02)],['bowl'])
def tag(fn,groups,tri,size,ao=.012):
    fresh(0);fn();V=solid(visible());L=[]
    for i,g in enumerate(groups):
        ob=[o for o in V if g(o)]
        for q in flat(ob,tri[i]): q['pid']=i;L.append(q)
    fixmats();return bake(L,size,ao)
mat=lambda *n:(lambda o:any(m and m.name.split('.')[0] in n for m in o.data.materials))
nam=lambda *n:(lambda o:o.name.split('.')[0] in n)
def slices(k,fn):
    T=[one(new3d.cakeplate,2500,512)];T[0]['base']=0
    for e in range(4):
        fresh(e);fn(e);L=flat(solid(visible()),11000 if e==0 else 8000);fixmats();t=bake(L,1024 if e==0 else 768);t['base']=e+1;T.append(t)
    fresh(1);fn(0,1);L=flat(solid(visible()),5000);fixmats();t=bake(L,512);t['base']=5;T.append(t);export(k,T,['plate','s0','s1','s2','s3','bit'])
@job
def cake(): slices('cake',new3d.cakebody)
for _k in('choco','mint','oreo','basque'): J[_k]=(lambda k:lambda:slices(k,lambda e=0,chunk=0:sweets.body(k,e,chunk)))(_k)
def bites(k,fn,n,tri=9000,s0=768,s1=640,metal=0):
    T=[]
    for e in range(n):
        fresh(e);fn(e);V=solid(visible());L=[]
        for g in((0,1) if metal else (0,)):
            for q in flat([o for o in V if (mat('chrome')(o) if metal else 0)==g],tri*(.45 if g else 1)*(1 if e==0 else .8)): q['pid']=e+(n if g else 0);L.append(q)
        fixmats();T.append(bake(L,s0 if e==0 else s1))
    export(k,T,['s%d'%i for i in range(n)]+(['c%d!'%i for i in range(n)] if metal else []))
@job
def cupcake(): bites('cupcake',sweets.cupcake,5,10000,metal=1)
@job
def muffin(): bites('muffin',sweets.muffin,4)
@job
def waffle(): bites('waffle',sweets.waffle,5)
@job
def heart(): bites('heart',sweets.heart,5)
@job
def rolls(): export('rolls',put([units(sweets.rolls,2,(6000,7000),1280)],one(sweets.rollbit,7000,640)),['base','u0','u1','bit'])
@job
def tier(): export('tier',[one(sweets.tier,30000,1536,.02)],['cake'])
@job
def tierw(): export('tierw',[one(lambda:sweets.tier(swag=0,white=1),34000,1536,.02)],['cake'])
@job
def dagwa():
    T=[]
    for b in(0,1):
        for i in range(8): fresh(0);dagwa3d.unit(i,b);L=flat(solid(visible()),4200 if i in(2,3) else 3000);fixmats();t=bake(L,512 if not b else 384,.008);t['base']=i+8*b;T.append(t)
    export('dagwa',T,['u%d'%i for i in range(8)]+['b%d'%i for i in range(8)])
@job
def sakura():
    T=[]
    for e in range(4):
        fresh(e);K.GR=None;K.sakura(e);V=solid(visible());hi=[]
        hi=flat([o for o in V if o.name.split('.')[0]!='lf'],10**12)
        fixmats();bpy.ops.object.select_all(action='DESELECT');[o.select_set(True) for o in hi];bpy.context.view_layer.objects.active=hi[0];bpy.ops.object.join();hi=[bpy.context.view_layer.objects.active];print('  joined',flush=True);lo=lump(hi,.00036,11000 if e==0 else 9000);t=bake([lo],896 if e==0 else 768,high=hi);t['base']=e;T.append(t)
        fresh(e);K.GR=None;K.sakura(e);L=flat([o for o in solid(visible()) if o.name.split('.')[0]=='lf'],9000);fixmats();t=bake(L,640);t['base']=e;T.append(t)
    export('sakura',T,['s%d'%i for i in range(4)])
@job
def dango():
    T=[one(lambda:(dango2.dango(),[setattr(o,'hide_render',True) for o in visible() if not (mat('gl','pt')(o) or o.name.split('.')[0] in('pl','bl','o') and not mat('mo','an','mt','gz')(o)) or mat('mo','an','mt','gz')(o)]),4000,640)];T[0]['base']=0;b=1
    for k in('an','tri','mt'):
        for e in range(4): fresh(0);dango2.skewer(k,(0,0,0),0,e);L=flat(solid(visible()),[6500,5000,3200,500][e]);fixmats();t=bake(L,[640,512,448,192][e]);t['base']=b;b+=1;T.append(t)
    export('dango',T,['base']+[k+str(e) for k in('a','t','m') for e in range(4)])
@job
def popcorn():
    T=[one(lambda:(foods.popcorn(),drop('pop'),[setattr(o,'hide_render',True) for o in visible() if o.name.split('.')[0]=='k']),2500,640)]
    for e in range(6): fresh(e);foods.popcorn();[setattr(o,'hide_render',True) for o in visible() if mat('pbox')(o) or (o.name.split('.')[0]=='k' and o.location.z<.02)];L=flat(solid(visible()),11000);fixmats();t=bake(L,768);t['base']=e+1;T.append(t)
    t=one(lambda:H.held_popcorn(0),2400,384);t['base']=7;T.append(t);export('popcorn',T,['base']+['s%d'%i for i in range(6)]+['bit'])
@job
def ramen():
    T=[tag(foods.ramen,[lambda o:mat('ni')(o)],[6000],512,.02)]
    for e in range(5): fresh(e);foods.ramen();[setattr(o,'hide_render',True) for o in visible() if mat('ni','soup','chop')(o)];L=flat(solid(visible()),15000 if e==0 else 11000);fixmats();t=bake(L,1024 if e==0 else 768);t['base']=e+1;T.append(t)
    t=one(lambda:(H.held_ramen(0),drop('chop')),7000,512);t['base']=6;T.append(t);export('ramen',T,['bowl!']+['s%d'%i for i in range(5)]+['bit'])
@job
def ade(): export('ade',[tag(drinks2.ade,[lambda o:o.name.split('.')[0]=='p' and o.location.z>.12,lambda o:o.name.split('.')[0]=='p' and o.location.z<.12,mat('rm','stem'),mat('curd')],[2600,2200,5200,3600],1024)],['rim','slice','herb','curd'])
@job
def latte():
    big=lambda o:max((o.matrix_world@Vector(c)).z for c in o.bound_box)
    export('latte',[tag(foods.latte,[lambda o:big(o)>.03,lambda o:big(o)<.03 and not mat('spoon')(o)],[5000,1500],640,.02)],['cup','dish'])
@job
def cocoa():
    export('cocoa',[tag(new3d.cocoa,[mat('mug'),nam('wp','pw'),nam('ms'),nam('cane'),lambda o:mat('gb','ic')(o)],[5000,9000,1200,1500,4200],1536)],['mug','whip','marsh','cane','man'])
import wagashi as WG
@job
def taiyaki(): bites('taiyaki',WG.taiyaki,5)
@job
def wagashi(): export('wagashi',put([units(WG.wagashi,3,(3500,4200),1280)],one(WG.neribit,4500,512)),['base','u0','u1','u2','bit'])
if __name__=='__main__':
    for k in sys.argv[1:]:
        t=time.time()
        try: J[k]()
        except Exception: traceback.print_exc()
        print(k,round(time.time()-t),'s',flush=True)
