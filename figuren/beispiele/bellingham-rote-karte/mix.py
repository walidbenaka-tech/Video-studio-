# Tonmischung 01.01.2027 (Zeiten = Originalzeit der Stimme, K kürzt auf 6 % schneller)
import subprocess,numpy as np
from scipy.ndimage import uniform_filter1d
SR=48000;K=1/1.06;D=47.0;N=int(D*SR)
def load(f,af='anull'):
    b=subprocess.run(['ffmpeg','-v','error','-i',f'audio/{f}.mp3','-af',af,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(b,np.float32).reshape(-1,2).copy()
voice=load('v1','atempo=1.06,highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=3dB,loudnorm=I=-15:TP=-1.5:LRA=7')
S={k:load(k) for k in 'amb goal kick whoosh whistle boo heart rewind boom stamp run shutter steps jail'.split()}
for k,v in S.items():S[k]=v/np.abs(v).max()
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
def amb(t0,t1,db,off=0,fi=.05,fo=.05):put('amb',t0,db,(t1-t0)*K,off=off,fi=fi,fo=fo)
# Atmo: Stadion nur dort, wo das Stadion ist; in den Räumen gedämpft
amb(0,10.66,-10,0,.01);amb(13.02,21.45,-10,10);amb(21.4,24.66,-25,2,.1,.1);amb(24.62,31.85,-11,5);amb(37.68,39.9,-12,14);amb(43.1,46.46,-25,8);amb(46.42,D/K,-10,20,.05,.02)
# 1 Hook
put('goal',-.1,-10,2.0,off=.5,fi=.01,fo=.7);put('whistle',.5,-16,align=True);put('whoosh',1.45,-6,align=True);put('boom',2.04,-3,1.5,align=True);put('boo',2.1,-15,1.6,fo=.6)
# 2 Lauf, Totale, Sturz
put('whoosh',3.2,-12,align=True);put('run',3.26,-9,1.7,off=.4,fo=.2);put('kick',4.35,-15,rate=1.3,align=True);put('whoosh',5.44,-12,rate=.9,align=True);put('kick',6.6,-16,rate=1.5,align=True);put('boom',7.2,-15,1,align=True)
put('kick',8.58,-7,rate=1.2,align=True);put('run',9.0,-6,1.0,off=2.3,align=False);put('boo',8.9,-14,.8,fo=.3)
put('whistle',9.50,-14,align=True);put('goal',9.62,-16,3.0,off=.55,fo=1.9);put('boom',9.62,-15,1,align=True)
# 3 VAR
for i,t in enumerate((10.74,10.9,11.06)):tone(t,980+i*220,.08,-24,26)
put('whoosh',10.62,-12,rate=1.2,align=True);put('kick',11.55,-10,rate=1.8,align=True);tone(11.58,1320,.35,-18,10);put('heart',12.0,-10,1.0,align=True)
put('whoosh',13.03,-13,rate=1.2,align=True);put('rewind',13.86,-9,.8);tone(14.6,520,.25,-17,10);put('boom',14.62,-12,1,align=True)
put('whoosh',15.6,-10,align=True);put('boo',15.95,-9,2.6,fo=1.2);put('whistle',16.78,-10,align=True);put('whoosh',16.9,-9,rate=1.3,align=True);put('kick',17.76,-9,align=True);put('boom',17.78,-9,1,align=True)
put('whoosh',18.56,-8,rate=1.4,align=True);put('kick',18.85,-13,rate=1.7,align=True);put('whoosh',19.62,-8,rate=1.4,align=True);put('kick',19.9,-13,rate=1.7,align=True);put('whoosh',20.35,-6,rate=.9,align=True);put('boom',20.70,-1,2,align=True);put('boo',20.75,-12,1.2,fo=.5)
# 4 Tunnel: Schritte, Leuchten gehen aus
put('steps',21.42,-7,3.0,fo=.2)
for i in range(10):put('kick',23.03+i*.0954,-19+i*.4,rate=2.1-.05*i,align=True)
put('boom',23.96,-4,1.4,align=True)
# 5 Zweite Kamera
put('rewind',24.7,-7,1.2);put('whoosh',25.5,-5,rate=.55,align=True);put('heart',26.9,-7,2.2,align=True);tone(28.96,1480,.5,-18,8);put('whoosh',28.3,-13,align=True)
tone(30.34,1320,.2,-20,14);tone(30.98,330,.45,-14,7);put('boom',31.0,-12,1,align=True)
# 6 Komitee
put('whoosh',31.84,-13,align=True);put('stamp',33.14,0,align=True);put('boom',33.14,-9,1,align=True);put('whoosh',33.72,-13,rate=1.5,align=True);put('stamp',34.96,2,align=True);put('boom',34.96,-3,1.5,align=True);put('boo',35.0,-20,1.2)
put('kick',36.1,-16,rate=.8,align=True);put('whoosh',37.68,-12,align=True);put('run',38.6,-8,1.0,off=2.3);tone(38.3,300,.35,-16,9)
# 7 Presse und Gitter
put('shutter',39.9,-9,1.5,off=.45,fo=.4);put('whoosh',41.2,-9,align=True);put('jail',41.53,0,align=True);put('boom',41.54,-7,1,align=True);put('shutter',41.9,-16,1.2,off=.9,fo=.5)
# 8 Tunnel, Schluss
put('heart',43.2,-9,3.0,align=True);put('boom',44.0,-12,1,align=True);put('kick',45.75,-13,rate=.9,align=True)
put('whoosh',46.44,-11,align=True);put('kick',47.2,-7,align=True);put('kick',47.95,-7,align=True);put('goal',48.55,-13,2,off=.35,fi=.5,fo=.02);put('whoosh',48.7,-9,rate=.8,align=True)
v=np.zeros((N,2),np.float32);n=min(N,len(voice));v[:n]=voice[:n];print('voice len',len(voice)/SR,'film',D)
env=np.abs(v).max(1);w=int(.05*SR);env=np.sqrt(np.convolve(env**2,np.ones(w)/w,'same'));g=1/(1+np.clip(env/.09,0,1)*1.1);g=uniform_filter1d(g,int(.12*SR))
sfx*=g[:,None];m=v+sfx*.92
r=lambda x:20*np.log10(np.sqrt(np.mean(x**2))+1e-9);print('rms voice',r(v),'sfx',r(sfx*.92))
m=np.tanh(m*1.02)*.96;m.astype(np.float32).tofile('mix.f32')
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','mix.f32','-af','loudnorm=I=-14:TP=-1.2:LRA=9,aresample=48000','-t',str(D),'mix.wav'])
subprocess.run(['ffmpeg','-v','error','-y','-i','mix.wav','-b:a','256k','Bellingham Penalty to Red - Stimme und Sounds.mp3'])
print(subprocess.run('ffmpeg -i mix.wav -af ebur128=peak=true -f null - 2>&1 | tail -12',shell=True,capture_output=True,text=True).stdout)
print('SNR je s:',' '.join(f"{r(v[i*SR:(i+1)*SR])-r(sfx[i*SR:(i+1)*SR]*.92):.0f}" for i in range(47)))
