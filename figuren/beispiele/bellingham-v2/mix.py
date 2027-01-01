# Tonmischung 01.01.2027 (Zeiten = Originalzeit der Stimme, K kürzt auf 6 % schneller)
import subprocess,numpy as np
from scipy.ndimage import uniform_filter1d
SR=48000;K=1/1.06;D=47.0;N=int(D*SR)
def load(f,af='anull'):
    b=subprocess.run(['ffmpeg','-v','error','-i',f'audio/{f}.mp3','-af',af,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(b,np.float32).reshape(-1,2).copy()
voice=load('v1','atempo=1.06,highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=3dB,loudnorm=I=-15:TP=-1.5:LRA=7')
S={k:load(k) for k in 'amb goal kick whoosh whistle boo heart rewind boom stamp run shutter steps jail brunnen protest alarm gitter'.split()}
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
amb(0,10.66,-10,0,.01);amb(13.02,21.45,-10,10);amb(21.4,22.48,-22,2,.05,.05);amb(24.62,31.85,-11,5);amb(37.68,39.9,-12,14);amb(43.1,46.46,-25,8);amb(46.42,D/K,-10,20,.05,.02)
# 1 Hook
put('goal',-.1,-10,2.0,off=.5,fi=.01,fo=.7);put('whistle',.5,-17,align=True);put('whoosh',1.38,-6,align=True);put('boom',2.0,-2,1.8,align=True);put('kick',2.0,-8,rate=1.2,align=True);put('boo',2.1,-15,1.6,fo=.6)
# 2 Dribbling, Flanke, Seilkamera
put('whoosh',3.18,-9,align=True);put('run',3.26,-8,1.7,off=.4,fo=.2);put('kick',4.05,-13,rate=1.3,align=True);put('run',4.35,-9,.9,off=2.3,fo=.3);put('whoosh',4.5,-12,rate=1.2,align=True)
put('kick',5.50,-5,align=True);put('whoosh',5.6,-12,rate=.7,align=True);put('kick',6.95,-12,rate=1.4,align=True);put('whoosh',7.15,-6,rate=.6,align=True)
# 3 Zweikampf: Zeitlupe, Sturz
put('whoosh',8.42,-9,rate=.6,align=True);put('heart',8.55,-9,.7,align=True);put('kick',8.6,-10,rate=.8,align=True);put('run',9.02,-5,.9,off=2.3);put('boom',9.03,-11,.9,align=True);put('boo',9.0,-15,.7,fo=.3)
put('whistle',9.50,-14,align=True);put('goal',9.62,-16,1.6,off=.55,fo=.6);put('goal',10.14,-11,1.2,off=.55,fi=.05,fo=.7);put('boom',9.76,-14,1,align=True)
# 4 VAR-Raum
put('whoosh',10.60,-9,rate=1.2,align=True);put('kick',11.25,-15,rate=.8,align=True);put('kick',11.56,-4,rate=1.1,align=True);put('boom',11.57,-7,1.2,align=True);put('alarm',11.62,-13,1.3,align=True);put('jail',11.62,-20,.5,align=True,rate=1.9);put('whoosh',12.4,-5,rate=.65,align=True)
put('run',13.06,-9,.8,off=.4,fo=.15);put('rewind',13.93,-10,.7);put('whoosh',14.35,-11,rate=.8,align=True);tone(14.6,520,.25,-17,10);put('boom',14.62,-11,1,align=True)
# 5 Zurückgenommen, Gelb, Gelb+Gelb
put('whoosh',15.56,-7,align=True);put('protest',15.62,-11,3.0,fo=.8);put('boo',15.95,-12,2.4,fo=1.2);put('whistle',16.86,-12,align=True);put('whoosh',16.9,-7,rate=1.3,align=True);put('boom',17.0,-11,.9,align=True);put('kick',17.76,-7,align=True);put('boom',17.78,-7,1.2,align=True)
put('whoosh',18.55,-6,rate=1.4,align=True);put('kick',18.92,-11,rate=1.7,align=True);put('whoosh',19.62,-6,rate=1.4,align=True);put('kick',19.98,-11,rate=1.7,align=True);put('protest',19.3,-18,1.2,off=1.5,fo=.3);put('whoosh',20.25,-4,rate=.7,align=True);put('jail',20.64,-8,1,align=True);put('boom',20.66,0,2,align=True);put('boo',20.75,-12,1.2,fo=.5);put('heart',20.95,-7,.6,align=True)
# 6 Tunnel, Platz: zehn Lichter
put('steps',21.42,-6,1.1,fo=.15);put('whoosh',22.38,-9,align=True);put('brunnen',22.46,-15,2.1,fi=.05,fo=.15)
for i in range(10):put('kick',23.0+i*.092,-15+i*.5,rate=2.1-.05*i,align=True);tone(23.0+i*.092,1900-i*130,.06,-25,40)
put('boom',23.96,-5,1.4,align=True)
# 7 Zurückspulen, Zeit steht
put('rewind',24.66,-5,1.0);put('boom',25.30,-9,1.5,align=True);put('whoosh',25.6,-4,rate=.42,align=True);put('heart',26.9,-6,2.2,align=True);put('whoosh',28.2,-13,align=True)
for i in range(2):tone(29.2+i*.53,1480,.4,-20,9)
tone(30.34,1320,.2,-20,14);tone(30.98,330,.45,-14,7);put('boom',31.0,-12,1,align=True);put('kick',31.36,-8,rate=2,align=True);tone(31.36,180,.3,-14,12)
# 8 Komitee
put('whoosh',31.80,-9,align=True);put('whoosh',32.0,-14,rate=1.6,align=True);put('whoosh',32.95,-10,rate=1.3,align=True);put('stamp',33.14,1,align=True);put('boom',33.14,-7,1,align=True);put('whoosh',33.68,-11,rate=1.5,align=True);put('whoosh',34.72,-7,rate=1.2,align=True);put('stamp',34.96,3,align=True);put('boom',34.96,-1,1.8,align=True);put('jail',35.0,-19,.6,align=True);put('boo',35.0,-21,1.2)
put('brunnen',36.0,-21,1.3,off=1.5,fi=.1,fo=.5,rate=.7);put('kick',36.1,-16,rate=.8,align=True);put('whoosh',37.68,-10,align=True);put('whoosh',38.2,-11,rate=.6,align=True);tone(38.3,300,.35,-16,9);put('run',39.25,-4,.6,off=2.35);put('boom',39.28,-9,.9,align=True);put('boo',39.3,-18,.6)
# 9 Presse, Gitter
put('shutter',39.9,-8,1.3,off=.45,fo=.3);put('kick',40.42,-3,rate=.8,align=True);put('boom',40.43,-11,.8,align=True);put('whoosh',41.14,-6,align=True);put('jail',41.53,2,align=True);put('boom',41.54,-4,1.4,align=True);put('gitter',41.96,-9,1.0,fo=.25);put('heart',42.5,-10,.7,align=True)
# 10 Tunnel, zwei Lager, Schleife
put('whoosh',43.2,-10,rate=.7,align=True);put('heart',43.3,-10,2.6,align=True);put('boom',44.0,-10,1,align=True);put('kick',45.42,-9,rate=.9,align=True);tone(45.5,1480,.5,-20,8)
put('whoosh',46.40,-7,align=True);put('protest',46.5,-15,2.1,off=.5,fi=.05,fo=.4);put('kick',47.2,-5,align=True);put('kick',47.95,-5,align=True);put('goal',48.55,-13,2,off=.35,fi=.5,fo=.02);put('whoosh',48.7,-9,rate=.8,align=True)
v=np.zeros((N,2),np.float32);n=min(N,len(voice));v[:n]=voice[:n];print('voice len',len(voice)/SR,'film',D)
env=np.abs(v).max(1);w=int(.05*SR);env=np.sqrt(np.convolve(env**2,np.ones(w)/w,'same'));g=1/(1+np.clip(env/.09,0,1)*1.1);g=uniform_filter1d(g,int(.12*SR))
sfx*=g[:,None];m=v+sfx*.92
r=lambda x:20*np.log10(np.sqrt(np.mean(x**2))+1e-9);print('rms voice',r(v),'sfx',r(sfx*.92))
m=np.tanh(m*1.02)*.96;m.astype(np.float32).tofile('mix.f32')
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','mix.f32','-af','loudnorm=I=-14:TP=-1.2:LRA=9,aresample=48000','-t',str(D),'mix.wav'])
subprocess.run(['ffmpeg','-v','error','-y','-i','mix.wav','-b:a','256k','Bellingham V2 - Stimme und Sounds.mp3'])
print(subprocess.run('ffmpeg -i mix.wav -af ebur128=peak=true -f null - 2>&1 | tail -12',shell=True,capture_output=True,text=True).stdout)
print('SNR je s:',' '.join(f"{r(v[i*SR:(i+1)*SR])-r(sfx[i*SR:(i+1)*SR]*.92):.0f}" for i in range(47)))
