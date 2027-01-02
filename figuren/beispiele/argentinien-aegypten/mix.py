# Tonmischung 02.01.2027 Ägypten gegen Argentinien (Zeiten = Originalzeit der Stimme, K kürzt auf 10 % schneller)
import subprocess,numpy as np
from scipy.ndimage import uniform_filter1d
SR=48000;K=1/1.10;D=46.6;N=int(D*SR)
def load(f,af='anull'):
    b=subprocess.run(['ffmpeg','-v','error','-i',f'audio/{f}.mp3','-af',af,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(b,np.float32).reshape(-1,2).copy()
voice=load('v1','atempo=1.10,highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=3dB,loudnorm=I=-15:TP=-1.5:LRA=7')
S={k:load(k) for k in 'amb goal kick whoosh whistle boo heart rewind boom stamp run shutter jail protest alarm net'.split()}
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
# Atmo nur im Stadion, in den Räumen gedämpft
amb(0,13.62,-11,0,.01);amb(13.58,14.97,-25,3);amb(14.93,25.8,-12,8);amb(25.74,27.66,-21,2);amb(27.62,40.08,-11,10);amb(40.04,47.12,-28,4);amb(47.08,D/K,-11,18,.05,.02)
# 0 Hook: Stempel vom Himmel
put('goal',-.05,-13,1.1,off=.6,fi=.01,fo=.4);put('whoosh',.55,-5,rate=.75,align=True);put('stamp',.90,2,align=True);put('boom',.90,0,2,align=True);put('kick',.91,-6,rate=.7,align=True);put('boo',1.05,-13,1.7,fo=.7);put('whoosh',1.45,-10,rate=.9,align=True);put('whoosh',2.5,-9,align=True);put('heart',2.9,-11,.7,align=True)
# 1 Ziko
put('whoosh',3.66,-8,align=True);put('run',3.74,-8,2.0,off=.2,fo=.2);put('kick',4.1,-14,rate=1.35,align=True);put('kick',4.75,-14,rate=1.3,align=True);put('kick',5.35,-14,rate=1.35,align=True)
# 2 Ecke, Kopfball, 1:0
put('whoosh',5.78,-6,rate=.45,align=True);put('whistle',6.1,-19,align=True);put('kick',6.48,-8,align=True);put('whoosh',6.75,-11,rate=.7,align=True);put('kick',7.80,-7,rate=1.3,align=True);put('net',8.16,-4,1.2,align=True);put('goal',8.2,-10,1.5,off=.55,fo=.6)
# 3 Elfmeter
put('heart',9.12,-7,1.0,align=True);put('run',9.25,-9,.9,off=.5,fo=.1);put('kick',10.13,-1,align=True);put('whoosh',10.2,-9,rate=.8,align=True);put('kick',10.66,-5,rate=.85,align=True);put('boom',10.67,-9,1,align=True);put('goal',10.72,-13,1.2,off=.6,fo=.5)
# 4 Ziko 2:0
put('whoosh',11.37,-8,align=True);put('run',11.42,-9,.8,off=.3,fo=.1);put('kick',12.12,-2,align=True);put('whoosh',12.2,-9,rate=.8,align=True);put('net',12.70,-3,1.2,align=True);put('goal',12.72,-9,1.4,off=.55,fo=.4);put('run',12.86,-9,.8,off=2.35)
# 5 VAR, Rückspulen
put('whoosh',13.56,-7,align=True);put('kick',14.0,-5,rate=1.1,align=True);put('alarm',14.02,-12,1.1,align=True);put('boom',14.01,-9,1,align=True);put('whoosh',14.7,-6,rate=.7,align=True);put('rewind',14.95,-5,2.4,fo=.3);put('whoosh',15.5,-7,rate=.38,align=True);put('whoosh',16.9,-8,rate=.6,align=True)
# 6 Foul, Tor weg
put('kick',17.62,-3,rate=.8,align=True);put('boom',17.76,-9,1,align=True);tone(17.74,1320,.3,-20,10);put('goal',18.40,-15,.75,off=.7,fo=.08);put('stamp',19.10,-5,align=True);put('boom',19.10,-7,1.5,align=True);put('boo',19.15,-15,1.1,fo=.5);put('whistle',18.62,-17,align=True)
# 7 Nochmal Ziko
put('whoosh',20.02,-6,align=True);put('run',20.12,-10,.7,off=.3,fo=.1);put('kick',20.85,-1,align=True);put('whoosh',20.95,-7,rate=.8,align=True);put('net',21.35,-1,1.5,align=True);put('boom',21.36,-7,1.2,align=True);put('goal',21.38,-9,1.4,off=.55,fo=.7)
# 8 Uhr und Koffer
for i in range(12):put('kick',22.32+i*.072,-19,rate=2.2,align=True);tone(22.32+i*.072,1500,.05,-27,45)
put('boom',23.16,-10,1.1,align=True);put('boo',22.9,-20,2.8,off=.2,fi=.3,fo=.8)
for x in(23.95,24.5,25.05,25.5):put('kick',x,-16,rate=.75,align=True)
# 9 Messi hebt den Kopf
put('heart',25.85,-5,1.6,align=True);put('whoosh',26.35,-9,rate=.45,align=True);put('boom',26.82,-4,1.6,align=True)
# 10 2:1
put('whoosh',27.60,-7,align=True);put('kick',27.86,-3,align=True);put('whoosh',28.0,-8,rate=.6,align=True);put('kick',28.74,-4,rate=1.25,align=True);put('net',29.08,-4,1,align=True);put('goal',29.05,-9,1.2,off=.55,fo=.5)
# 11 2:2
put('kick',29.66,0,align=True);put('whoosh',29.72,-7,rate=.9,align=True);put('kick',30.03,-9,rate=1.3,align=True);put('net',30.20,-1,1.2,align=True);put('goal',30.2,-8,1.2,off=.55,fo=.4)
# 12 3:2
put('whoosh',30.85,-8,align=True);put('kick',31.05,-3,align=True);put('whoosh',31.15,-7,rate=.5,align=True);put('run',31.1,-12,1.0,off=.3,fo=.2);put('heart',31.5,-9,.6,align=True);put('kick',32.34,-1,rate=1.1,align=True);put('net',32.64,-2,1.3,align=True);put('goal',32.62,-6,2.2,off=.5,fo=.9);put('boom',33.34,-5,1.2,align=True)
# 13 Protest, Zupfer
put('whoosh',34.22,-6,rate=.8,align=True);put('protest',34.35,-13,.9,fo=.2);put('rewind',34.95,-9,.6);put('whoosh',35.3,-8,rate=.42,align=True);put('heart',35.9,-8,2.2,align=True);put('run',35.3,-13,.9,off=.3,fo=.3);tone(36.2,1480,.4,-21,9);put('kick',37.0,-14,rate=.7,align=True)
# 14 Zählt
put('whoosh',38.20,-7,align=True);put('protest',38.25,-15,1.5,off=.4,fo=.4);put('whistle',39.22,-15,.35,align=True);put('stamp',39.56,-13,.2,align=True);put('boom',39.56,-13,.8,align=True)
# 15 Mikrofone
put('whoosh',40.02,-8,align=True);put('shutter',40.08,-7,2.0,off=.4,fo=.3);put('kick',40.72,-3,rate=.8,align=True);put('boom',40.74,-12,.8,align=True)
# 16 und 17 Saal, Stempel, fünf Spiele
put('whoosh',42.02,-13,rate=.7,align=True);put('kick',43.3,-15,rate=.7,align=True);put('whoosh',44.8,-14,rate=1.5,align=True);put('whoosh',45.2,-9,rate=1.2,align=True);put('stamp',45.42,-5,align=True);put('boom',45.42,-9,1.6,align=True)
for i in range(5):put('stamp',45.92+i*.13,-10+i,.25,align=True,rate=1.5)
# 18 Zwei Lager, Schleife
put('whoosh',47.06,-7,align=True);put('protest',47.15,-15,2.4,off=.5,fi=.05,fo=.4);put('kick',48.3,-5,align=True);put('kick',49.25,-4,align=True);put('boom',49.25,-9,1,align=True);put('goal',49.8,-13,1.4,off=.3,fi=.3,fo=.02);put('whoosh',49.82,-9,rate=.8,align=True)
v=np.zeros((N,2),np.float32);n=min(N,len(voice));v[:n]=voice[:n];print('voice len',len(voice)/SR,'film',D)
env=np.abs(v).max(1);w=int(.05*SR);env=np.sqrt(np.convolve(env**2,np.ones(w)/w,'same'));g=1/(1+np.clip(env/.09,0,1)*1.7);g=uniform_filter1d(g,int(.12*SR))
sfx*=g[:,None];m=v+sfx*.92
r=lambda x:20*np.log10(np.sqrt(np.mean(x**2))+1e-9);print('rms voice',r(v),'sfx',r(sfx*.92))
m=np.tanh(m*1.02)*.96;m.astype(np.float32).tofile('mix.f32')
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','mix.f32','-af','loudnorm=I=-14:TP=-1.2:LRA=9,aresample=48000','-t',str(D),'mix.wav'])
subprocess.run(['ffmpeg','-v','error','-y','-i','mix.wav','-b:a','256k','Argentinien Aegypten - Stimme und Sounds.mp3'])
print(subprocess.run('ffmpeg -i mix.wav -af ebur128=peak=true -f null - 2>&1 | tail -12',shell=True,capture_output=True,text=True).stdout)
print('SNR je s:',' '.join(f"{r(v[i*SR:(i+1)*SR])-r(sfx[i*SR:(i+1)*SR]*.92):.0f}" for i in range(46)))
# Verständlichkeit je Untertitel im Sprachband 300-4000 Hz
import re
from scipy.signal import butter,sosfilt
sos=butter(4,[300,4000],'band',fs=SR,output='sos');a=sosfilt(sos,v.mean(1));b=sosfilt(sos,(sfx*.92).mean(1))
c=re.search(r'const CAP=\[(.*?)\];',open('src/film.js').read(),re.S).group(1)
for p,q,x in re.findall(r"\[([\d.]+),([\d.]+),'(.*?)'\]",c)+[('.16','3.56','HOOK')]:
    i,j=int(float(p)*K*SR),int(float(q)*K*SR);e=r(a[i:j])-r(b[i:j])
    if e<12:print(f'{e:.0f} dB',x)
