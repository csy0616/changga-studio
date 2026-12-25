# 원본 녹음은 docs/SOUNDS.md의 출처에서 받아 src/에 둔다
import os,subprocess,numpy as np
SR=44100
def load(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout;return np.frombuffer(r,'<f4').astype(float)
D='src/'
import os
from scipy.signal import butter,sosfilt
rng=np.random.default_rng(5);O='../../public/audio/'
hp=lambda x,f,o=3:sosfilt(butter(o,f,'highpass',fs=SR,output='sos'),x)
lp=lambda x,f,o=3:sosfilt(butter(o,f,'lowpass',fs=SR,output='sos'),x)
def rate(x,r): n=int(len(x)/r);return np.interp(np.arange(n)*r,np.arange(len(x)),x)
def fade(x,a=.002,b=.06): x=x.copy();n=int(a*SR);m=min(int(b*SR),len(x)//2);x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m)**1.5;return x
nm=lambda x,p=1:x*p/(abs(x).max()+1e-9)
C=int(2.2*SR)
def mix(L): # [(소리, 시작, 크기)]
    o=np.zeros(C)
    for x,t,g in L: i=int(t*SR);m=min(len(x),C-i);o[i:i+m]+=x[:m]*g
    return o
def loud(x,r,pk=.62): # 들리는 크기를 맞춘다
    k=int(.35*SR);e=np.sqrt(np.convolve(x**2,np.ones(k)/k,'same').max());x=x*r/(e+1e-9);return np.tanh(x/pk)*pk
AP=load(D+'sounds_apple_bite.ogg');e=np.convolve(AP**2,np.ones(300)/300,'same');B=nm(AP)
# 사과를 깨무는 녹음에서 바삭한 알갱이만 잘게 떼어 낸다
pk=[];q=e.copy()
for _ in range(16): i=int(q.argmax());pk.append(i);q[max(0,i-900):i+900]=0
GR=[fade(hp(B[max(0,i-60):i+int(.030*SR)],900),.0006,.02) for i in pk];GR=[nm(g) for g in GR]
def grains(n,L,r0,r1,dec=3.5,f=9000): 
    o=np.zeros(int((L+.1)*SR))
    for k in range(n): t=L*rng.random()**1.7;g=rate(GR[rng.integers(len(GR))],rng.uniform(r0,r1));i=int(t*SR);m=min(len(g),len(o)-i);o[i:i+m]+=g[:m]*np.exp(-dec*t/L)*rng.uniform(.35,1)
    return lp(o,f,2)
def chew(v,f=1900,r=.72): x=fade(lp(hp(rate(B[int(.02*SR):int(.24*SR)],r+v*.05),260),f,2),.012,.12);return nm(x)
bite=lambda r,f,L=.42:nm(fade(lp(hp(rate(B,r)[:int(L*SR)],260),f,2),.001,.22))
pour={n:load(D+n) for n in('5-215634-A-17.wav','1-118559-A-17.wav','3-108451-A-17.wav')}
def slur(n,t,L,r,f0=320,f1=5200): x=pour[n][int(t*SR):int((t+L*r)*SR)];return nm(fade(lp(hp(rate(x,r),f0),f1,2),.05,.22))
def ting(F,L,d): t=np.arange(int(L*SR))/SR;return nm(fade(sum(a*np.sin(6.2832*f*t+p)*np.exp(-t*d*(1+.35*i)) for i,(f,a,p) in enumerate(F)),.0015,.05))
ice=lambda v:ting([(3150*(1+.06*v),1,0),(5230*(1+.04*v),.55,1),(7990,.3,2)],.22,34)
def fizz(L=1.1):
    n=int(L*SR);o=np.zeros(n)
    for _ in range(420): i=int(n*rng.random()**1.4);m=min(int(rng.uniform(.0012,.004)*SR),n-i-1)
        # 기포가 터지는 짧고 높은 소리
    return o
def fizz(L=1.1):
    n=int(L*SR);o=np.zeros(n+400)
    for _ in range(620):
        i=int(n*rng.random()**1.5);m=int(rng.uniform(.0014,.0045)*SR);t=np.arange(m)/SR;o[i:i+m]+=np.sin(6.2832*rng.uniform(4200,10500)*t)*np.exp(-t*1500)*rng.uniform(.2,1)*np.exp(-2.2*i/n)
    return nm(fade(o,.02,.3))
K=[]
for v in range(3): K.append(loud(mix([(bite([1.06,1.0,1.12][v],9500,.46),0,1),(grains(16,.30,1.2,1.8),.005,.55),(chew(v,2600,.8),.62,.16),(chew(v+1,2200,.76),.95,.10)]),.115))        # crack 사탕 껍질
for v in range(3): K.append(loud(mix([(bite([1.22,1.15,1.3][v],8000,.20),0,.55),(grains(34,.34,.95,1.6,2.4,7800),.004,.9),(grains(12,.16,.9,1.3,2.5,5200),.52,.34),(grains(9,.14,.85,1.2,2.5,4200),.84,.2)]),.095))  # crunch 바사삭
for v in range(3): K.append(loud(mix([(chew(v,2300,.80),0,1),(chew(v+1,1700,.70),.40,.42),(chew(v,1500,.68),.76,.24)]),.050))                                                          # soft 폭신, 쫀득
for v in range(3): K.append(loud(mix([(grains(15,.16,.9,1.4,2.2,6000),0,.75),(chew(v,2400,.82),.02,.8),(chew(v+1,1700,.72),.44,.34)]),.066))                                         # tako 겉은 바삭
for v,(n,t,L,r) in enumerate((('5-215634-A-17.wav',.72,.50,1.22),('1-118559-A-17.wav',2.05,.46,1.30),('5-215634-A-17.wav',1.25,.48,1.34))): K.append(loud(mix([(slur(n,t,L,r,420,4200),0,1)]),.036))        # sip 조르륵
for v,(n,t,L,r) in enumerate((('3-108451-A-17.wav',1.2,.42,1.25),('1-118559-A-17.wav',2.3,.40,1.35),('3-108451-A-17.wav',2.4,.42,1.2))): K.append(loud(mix([(fizz(),.0,1),(slur(n,t,L,r,600,6500),.04,.35),(ice(v),.10+.05*v,.30),(ice(v+1.6),.31,.18)]),.040))   # fizz 톡톡
old=load(O+'eat.mp3') if not os.path.exists('/tmp/eat_old.npy') else np.load('/tmp/eat_old.npy');np.save('/tmp/eat_old.npy',old);cell=lambda i:old[int(i*2.2*SR):int(i*2.2*SR)+C]
for v in range(3): x=cell(18+(v if v<2 else 0));i=int(np.argmax(abs(x)>.08*abs(x).max()));K.append(loud(mix([(fade(lp(hp(rate(x[i:i+int(.80*SR)],[1,1,1.08][v]),480),7000,2),.05,.25),0,1)]),.052))   # slurp 후룩
for i in(21,22): y=np.zeros(C);x=cell(i);y[:len(x)]=x;K.append(y*.8)
for v in range(3): K.append(loud(mix([(bite([.94,.98,.90][v],6800,.40),0,1),(grains(12,.22,.9,1.3,2.6,6500),.01,.42),(chew(v,2300,.78),.50,.20),(chew(v+1,1900,.72),.84,.12)]),.086))      # crisp 아삭
K.append(loud(mix([(ting([(1480,1,0),(2790,.5,1),(4320,.28,2)],.30,30),0,1),(ting([(1480,1,0),(2790,.4,1)],.2,46),.055,.28)]),.018))   # 도자기 잔 내려놓기
K.append(loud(mix([(ting([(2350,1,0),(4180,.6,1),(6900,.3,2)],.34,24),0,1)]),.016))                                                              # 유리잔
x=np.concatenate(K).astype(np.float32);p=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','1','-ar',str(SR),'-i','-','-map_metadata','-1','-b:a','96k',O+'eat.mp3'],input=x.tobytes(),capture_output=True);assert not p.returncode,p.stderr
N=['crack','crunch','soft','tako','sip','fizz','slurp']
for i,k in enumerate(K):
    F=np.abs(np.fft.rfft(k))**2;q=np.fft.rfftfreq(len(k),1/SR);a=np.where(abs(k)>.06*abs(k).max())[0];print(i,(N+['coin/pop..'])[min(7,i//3)],'cent',int((F*q).sum()/F.sum()),'low%',int(100*F[q<300].sum()/F.sum()),'len',round((a[-1]-a[0])/SR,2),'pk %.2f'%abs(k).max())
print(os.path.getsize(O+'eat.mp3')//1024,'KB')
