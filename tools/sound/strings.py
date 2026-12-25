# 원본 녹음은 docs/SOUNDS.md의 출처에서 받아 src/에 둔다
import os,subprocess,numpy as np
SR=44100
def load(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout;return np.frombuffer(r,'<f4').astype(float)
D='src/'
import os
from scipy.signal import butter,sosfilt,fftconvolve
I='src/';O='../../public/audio/';F=['Ds2','Fs2','Gs2','b2','Cs3','Ds3','Fs3','Gs3','B3','Cs4','Ds4','Fs4'];M=[51,54,56,59,61,63,66,68,71,73,75,78];LEN=5.2;out=[]
def f0(x,m):
    q=x[int(.2*SR):int(1.5*SR)];q=q*np.hanning(len(q));A=np.abs(np.fft.rfft(q,2**20));f=np.fft.rfftfreq(2**20,1/SR);t=440*2**((m-69)/12);S=0;W=0
    for h in(1,2): b=(f>t*h*.955)&(f<t*h*1.047);k=int(np.argmax(A*b));S+=1200*np.log2(f[k]/h/t)*A[k];W+=A[k]
    return S/W
for n,m in zip(F,M):
    x=load(I+n+'_mf_1.wav');i=max(0,int(np.argmax(abs(x)>.04*abs(x).max()))-int(.003*SR));x=x[i:];c=f0(x,m);r=2**(-c/1200);k=int(len(x)/r);x=np.interp(np.arange(k)*r,np.arange(len(x)),x);c2=f0(x,m)
    N=int(LEN*SR);y=np.zeros(N);y[:min(N,len(x))]=x[:N];y=sosfilt(butter(2,55,'highpass',fs=SR,output='sos'),y)
    t=np.arange(N)/SR;fl=np.sqrt((y[int(4.2*SR):int(4.6*SR)]**2).mean())/(np.sqrt((y[int(.1*SR):int(.4*SR)]**2).mean())+1e-9)
    # 여운을 길게: 천천히 사그라들게 하고, 뜯는 순간의 딱딱한 끝만 살짝 누른다
    k_=int(.16*SR);w_=np.hanning(k_);w_/=w_.sum();ev=np.sqrt(np.maximum(fftconvolve(y**2,w_,'same'),1e-14));j_=int(.14*SR);tg=ev[j_]*np.exp(-(.95 if m<64 else 1.15)*(t-.14));gn=np.clip(tg/ev,.45,7. if m<70 else 9.);gn[:j_]=1;w2=np.hanning(int(.30*SR));w2/=w2.sum();gn=fftconvolve(np.pad(gn,(len(w2),len(w2)),mode='edge'),w2,'same')[len(w2):-len(w2)];y*=gn;y*=1-.28*np.exp(-t*90);y*=np.clip((LEN-.04-t)/2.6,0,1)**1.2;e=np.sqrt((y[int(.03*SR):int(.9*SR)]**2).mean());y*=.115/e;y=np.tanh(y/.8)*.8;out.append(y);print(m,'cents %.1f → %.1f'%(c,c2),'floor %.4f'%fl,'pk %.2f'%abs(y).max(),'env',[round(float(np.sqrt((y[int(a*SR):int((a+.2)*SR)]**2).mean())),3) for a in(0,.5,1,2,3)])
x=np.concatenate(out).astype(np.float32);p=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','1','-ar',str(SR),'-i','-','-map_metadata','-1','-b:a','96k',O+'string.mp3'],input=x.tobytes(),capture_output=True);print(p.stderr,os.path.getsize(O+'string.mp3')//1024)
