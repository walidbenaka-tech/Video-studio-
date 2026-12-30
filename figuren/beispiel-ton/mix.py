import subprocess,numpy as np,re,json
SR=48000;K=1/1.06;D=46.1;N=int(D*SR)
def load(f,af='anull'):
    b=subprocess.run(['ffmpeg','-v','error','-i',f'audio/{f}.mp3','-af',af,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(b,np.float32).reshape(-1,2).copy()
voice=load('v1','atempo=1.06,highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=3dB,loudnorm=I=-15:TP=-1.5:LRA=7')
S={k:load(k) for k in 'amb goal kick whoosh whistle boo heart rewind net boom splash slide'.split()}
for k,v in S.items():S[k]=v/np.abs(v).max()
for k in S: 
    a=np.abs(S[k]).max(1);i=np.argmax(a>.25);print(k,len(S[k])/SR,'onset',i/SR)
sfx=np.zeros((N,2),np.float32)
def onset(k,th=.25):return int(np.argmax(np.abs(S[k]).max(1)>th))
def put(k,t,db,dur=None,off=0,fi=.005,fo=.15,pan=0,rate=1,align=False):
    x=S[k]
    if rate!=1:
        i=np.arange(0,len(x)-1,rate);x=np.stack([np.interp(i,np.arange(len(x)),x[:,c]) for c in(0,1)],1).astype(np.float32)
    if align:off=max(0,onset(k)/SR/rate-.03)
    x=x[int(off*SR):]
    if dur:x=x[:int(dur*SR)]
    x=x.copy()*10**(db/20);n=len(x);a=min(n,int(fi*SR));b=min(n,int(fo*SR))
    x[:a]*=np.linspace(0,1,a)[:,None];x[n-b:]*=np.linspace(1,0,b)[:,None]
    x[:,0]*=min(1,1-pan);x[:,1]*=min(1,1+pan);s=int(t*K*SR)
    if s<0:x=x[-s:];s=0
    e=min(N,s+len(x));sfx[s:e]+=x[:e-s]
def tone(t,f,d,db,dec=8):
    n=int(d*SR);q=np.arange(n)/SR;y=(np.sin(2*np.pi*f*q)+.3*np.sin(4*np.pi*f*q))*np.exp(-q*dec)*10**(db/20);y[:200]*=np.linspace(0,1,200);s=int(t*K*SR);e=min(N,s+n);sfx[s:e]+=y[:e-s,None]
# Atmo durchgehend, Schleife passt am Ende zum Anfang
put('amb',0,-15,30,fi=.01,fo=1.5);put('amb',30,-15,None,fi=1.4,fo=.05)
put('whoosh',-.2,-6,fo=.4);put('heart',.35,-9,2.0,align=True);put('whoosh',1.55,-3,align=True);put('boom',1.72,-8,1.4,align=True)
put('whoosh',2.55,-12,align=True);put('boom',4.1,-14,1.2,align=True)
put('kick',6.95,-1,align=True);put('whoosh',7.1,-8,align=True)
for t in(4.5,4.95,5.4,5.85):put('kick',t,-16,rate=1.4,align=True)
put('splash',4.45,-11,1.75,fi=.05,fo=.2,align=True);put('slide',9.12,-9,.9,fo=.3,align=True)
put('kick',7.72,-9,rate=1.3,align=True);put('kick',8.68,-7,rate=.85,align=True)
put('kick',9.45,-2,align=True);put('net',9.93,-2,align=True);put('goal',9.85,-9,4.0,fo=1.8,align=True)
put('whistle',11.75,-12,align=True)
put('boom',13.05,-9,1.6,align=True);put('heart',13.9,-9,2.2,align=True);put('whoosh',15.85,-9,align=True);put('boom',16.4,-9,1.4,align=True)
put('rewind',17.45,-7,1.1);put('whoosh',18.55,-10,rate=.8,align=True);put('kick',19.12,-15,rate=1.7,align=True);put('rewind',19.8,-7,.9);put('whoosh',20.75,-10,rate=.8,align=True);put('kick',20.96,-15,rate=1.7,align=True)
put('boom',22.1,-7,1.8,align=True);put('heart',22.5,-6,2.4,align=True);put('whoosh',23.6,-11,align=True)
for i in range(14):tone(24.96+i*.055,1500+i*40,.05,-27,40)
put('heart',27.0,-3,1.7,align=True)
for i in range(6):tone(27.02+i*.24,880,.07,-26,30)
tone(28.62,1760,.7,-15,7);put('whoosh',28.45,-7,align=True)
put('whistle',29.6,-9,align=True);put('boom',29.95,-3,1.8,align=True);put('boo',30.0,-13,4.6,fo=2.5)
put('boom',34.35,-11,1.2,align=True);put('whoosh',36.55,-10,align=True);tone(37.0,1320,.3,-22,10)
put('whoosh',38.95,-13,align=True);put('heart',41.2,-10,2.0,align=True);put('whoosh',42.35,-9,rate=1.3,align=True);tone(42.85,1760,.5,-20,8)
put('kick',44.55,-15,rate=1.7,align=True);tone(46.05,1760,.5,-18,8);put('boom',46.85,-10,1.2,align=True);put('kick',47.4,-12,align=True);put('kick',48.05,-12,align=True);put('whoosh',48.1,-10,fo=.05)
# Ducking: Sounds weichen der Stimme
v=np.zeros((N,2),np.float32);n=min(N,len(voice));v[:n]=voice[:n];print('voice len',len(voice)/SR)
env=np.abs(v).max(1);w=int(.05*SR);env=np.sqrt(np.convolve(env**2,np.ones(w)/w,'same'));g=1/(1+np.clip(env/.09,0,1)*1.1)
from scipy.ndimage import uniform_filter1d
g=uniform_filter1d(g,int(.12*SR))
sfx*=g[:,None];m=v+sfx*.95
r=lambda x:20*np.log10(np.sqrt(np.mean(x**2))+1e-9);print('rms voice',r(v),'sfx',r(sfx*.95))
m=np.tanh(m*1.02)*.96;m.astype(np.float32).tofile('mix.f32')
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','mix.f32','-af','loudnorm=I=-14:TP=-1.2:LRA=9,aresample=48000','-t',str(D),'mix.wav'])
subprocess.run(['ffmpeg','-v','error','-y','-i','mix.wav','-b:a','256k','Croatia vs Portugal - Stimme und Sounds.mp3'])
print(subprocess.run('ffmpeg -i mix.wav -af ebur128=peak=true -f null - 2>&1 | tail -12',shell=True,capture_output=True,text=True).stdout)
