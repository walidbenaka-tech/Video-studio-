# Tonmischung 04.01.2027 Messi gegen Ronaldo, Wäscheleine (Zeiten = Originalzeit der Stimme, OFF = abgeschnittener Vorlauf)
import subprocess,numpy as np
from scipy.ndimage import uniform_filter1d
SR=48000;K=1/1.13;D=72.7;OFF=.25;N=int(D*SR)
def load(f,af='anull'):
    b=subprocess.run(['ffmpeg','-v','error','-i',f'audio/{f}.mp3','-af',af,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(b,np.float32).reshape(-1,2).copy()
voice=load('m1','atrim=start=0.25,asetpts=PTS-STARTPTS,atempo=1.13,highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=3dB,loudnorm=I=-15:TP=-1.5:LRA=7')
S={k:load(k) for k in 'amb goal kick whoosh whistle boo heart rewind boom stamp run shutter jail protest alarm net wet roll brunnen'.split()}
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
    x[:,0]*=min(1,1-pan);x[:,1]*=min(1,1+pan);s=int((t-OFF)*K*SR)
    if s<0:x=x[-s:];s=0
    e=min(N,s+len(x));sfx[s:e]+=x[:e-s]
def tone(t,f,d,db,dec=8):
    n=int(d*SR);q=np.arange(n)/SR;y=(np.sin(2*np.pi*f*q)+.3*np.sin(4*np.pi*f*q))*np.exp(-q*dec)*10**(db/20);y[:200]*=np.linspace(0,1,200);s=int((t-OFF)*K*SR);e=min(N,s+n);sfx[s:e]+=y[:e-s,None]
def amb(t0,t1,db,off=0,fi=.05,fo=.05):put('amb',t0,db,(t1-t0)*K,off=off,fi=fi,fo=fo)
# Atmo: Brunnen auf dem Platz, Stadion bei den Runden
def platz(a,b):
    t=a
    while t<b:put('brunnen',t,-15,min(3.6,(b-t)*K),fi=.12,fo=.15);t+=3.4/K
for a,b in((.25,10.4),(23.88,27.2),(32.44,34.3),(56.76,59.76),(69.98,72.88),(76.52,82.6)):platz(a,b)
q=0
for a,b in((10.36,23.92),(27.16,32.48),(34.28,56.8),(59.72,70.02),(72.84,76.56)):amb(a,b,-12,q%12);q+=5
# 0 Hook: auf der Leine
for x in(.3,1.15,2.1,2.9):put('wet',x,-9 if x<1 else -14,1.0,align=True,rate=1+.1*x)
put('whoosh',.3,-10,rate=.7,align=True);put('whoosh',1.7,-14,rate=.6,align=True);put('boom',3.15,-7,1.2,align=True)
# 1, 2
put('whoosh',4.08,-7,rate=.6,align=True);put('kick',4.25,-9,rate=.8,align=True);put('whoosh',7.62,-8,align=True);put('whoosh',8.6,-12,rate=.8,align=True);put('wet',9.26,1,align=True);put('stamp',9.3,-13,.3,align=True,rate=1.5)
# 3 Tore
put('whoosh',10.34,-7,align=True);put('roll',11.2,-5,1.3);put('roll',11.9,-9,.6,off=.5,rate=1.15);put('whoosh',12.72,-7,align=True);put('roll',12.95,-5,1.2);put('roll',13.6,-8,.7,off=.4,rate=1.15);put('goal',14.05,-11,1.0,off=.55,fo=.4)
# 4 Geschenke
put('whoosh',14.58,-7,align=True)
for i in range(3):put('kick',15.95+i*.13,-10,rate=.9+.1*i,align=True)
put('whoosh',16.1,-8,align=True)
for i in range(12):put('kick',16.72+i*.055,-15+.4*(i%3),rate=.8+.05*i,align=True)
put('goal',17.0,-14,.7,off=.6,fo=.25)
# 5 Chancen
put('whoosh',17.44,-7,align=True)
for i in range(9):tone(18.7+i*.07,700+i*60,.12,-23,18)
put('whoosh',19.45,-8,align=True)
for i in range(18):tone(19.78+i*.068,620+i*55,.14,-23,16)
put('whoosh',19.9,-9,rate=.45,align=True);put('goal',21.0,-15,.7,off=.6,fo=.25)
# 6 Grosschancen
put('whoosh',21.44,-7,align=True)
for i in range(6):tone(22.72+i*.06,1500+i*40,.18,-27,16)
put('whoosh',22.86,-13,align=True)
for i in range(13):tone(23.22+i*.05,1400+i*50,.18,-22,16)
# 7 Leine
put('whoosh',23.86,-8,align=True)
for x in(23.94,24.10,24.26,24.42):put('wet',x,-3,.7,align=True,rate=1.05+(x-23.9)*.4)
# 8 Atmen
put('boo',24.95,-18,1.1,fo=.4);put('whoosh',25.55,-12,rate=.5,align=True);put('whoosh',26.45,-9,rate=.38,align=True)
# 9 Abschluss
put('whoosh',27.14,-8,align=True);put('run',27.5,-10,1.2,off=.3,fo=.15);put('kick',28.95,-1,align=True);put('whoosh',29.05,-7,rate=.8,align=True);put('net',29.78,-2,1.2,align=True);put('goal',29.8,-11,.9,off=.55,fo=.3)
put('whoosh',30.42,-8,align=True);put('run',30.5,-11,.55,off=.3,fo=.1);put('kick',31.18,-2,align=True);put('jail',31.84,-7,.9,align=True,rate=1.5);put('boo',31.88,-14,.7,fo=.3)
# 10
put('whoosh',32.42,-8,align=True);put('goal',32.5,-12,1.5,off=.5,fo=.5);put('wet',33.02,-1,align=True)
# 11 Elfmeter
put('whoosh',34.26,-8,align=True);put('heart',34.5,-8,1.0,align=True);put('run',35.0,-11,.9,off=.3,fo=.1);put('kick',35.98,-1,align=True);put('kick',36.5,-4,rate=.85,align=True);put('boom',36.5,-9,1,align=True);put('boo',36.55,-14,.8,fo=.3);put('whoosh',37.28,-8,align=True);put('kick',37.92,-1,align=True);put('net',38.36,-3,1,align=True);put('goal',38.4,-12,.7,off=.55,fo=.2);put('stamp',38.93,-9,.3,align=True)
# 12 Leuchtwand
put('whoosh',38.96,-8,align=True)
for i in range(11):tone(40.12+i*.066,440+i*30,.08,-20,25);put('kick',40.12+i*.066,-21,rate=2.2,align=True)
put('whoosh',40.8,-8,align=True)
for i in range(12):tone(41.02+i*.062,440+i*42,.08,-20,25);put('kick',41.02+i*.062,-21,rate=2.2,align=True)
# 13 Zielfoto
put('whoosh',41.93,-8,align=True);put('run',42.0,-7,2.3,off=.1,fo=.2);put('run',43.9,-7,1.1,off=.4,fo=.2);put('heart',43.9,-9,1.0,align=True);put('shutter',44.95,-5,.7,off=.45,fo=.2);put('boom',44.95,-7,1.2,align=True);put('goal',45.0,-13,1.2,off=.55,fo=.4);put('stamp',45.4,-9,.3,align=True)
# 14 Dribblings
put('whoosh',46.4,-8,align=True);put('run',46.5,-9,1.3,off=.2,fo=.1);put('whoosh',47.92,-7,align=True);put('run',48.0,-9,1.3,off=.2,fo=.1)
for i in range(14):put("kick",48.05+i*.09,-15+i%3,rate=1.5+.08*(i%5),align=True)
# 15 bis 17
put('whoosh',49.46,-8,align=True);put('protest',49.6,-15,1.7,fo=.3);put('whoosh',51.2,-6,rate=.8,align=True);put('run',51.45,-8,.5,off=2.35);put('whoosh',51.9,-8,align=True);put('run',52.0,-10,1.0,off=.3,fo=.1);put('run',53.0,-5,.9,off=2.3);put('kick',53.14,-4,rate=.9,align=True);put('whoosh',54.06,-8,align=True);put('roll',54.75,-9,.8,rate=1.1);tone(54.8,110,.9,-20,2);put('whoosh',55.4,-8,align=True);put('roll',55.6,-5,1.1,rate=1.1);tone(55.6,95,1.1,-18,2);put('goal',56.35,-14,.6,off=.6,fo=.2)
# 18 Leine voll
put('whoosh',56.74,-8,align=True)
for i,x in enumerate((56.82,57.0,57.18,57.36,57.54,57.72)):put('wet',x,-4,.6,align=True,rate=1+.06*i)
put('boo',58.0,-17,1.5,fo=.6)
# 19 bis 21 Titel
put('whoosh',59.7,-8,align=True);put('heart',59.9,-6,1.6,align=True);put('whoosh',61.1,-13,rate=.8,align=True);put('boom',61.68,-11,1.2,align=True);tone(61.68,880,.5,-20,8);put('whoosh',61.86,-9,align=True);put('goal',62.4,-13,1.1,off=.55,fo=.4);tone(62.4,1320,.5,-20,8);put('whoosh',63.9,-7,rate=.5,align=True);put('boo',64.0,-11,1.4,fo=.5)
put('whoosh',65.46,-8,align=True);put('boom',66.55,-8,1,align=True);put('jail',66.56,-15,.5,align=True,rate=1.6);put('goal',66.6,-13,1.1,off=.55,fo=.5);put('boom',68.95,-4,1.4,align=True);put('jail',68.96,-13,.5,align=True,rate=1.5);put('goal',69.0,-10,1.1,off=.5,fo=.4)
# 22 bis 26
put('whoosh',69.96,-8,align=True);put('wet',70.9,-4,.8,align=True);put('goal',71.0,-15,1.4,off=.6,fo=.7);put('whoosh',72.82,-9,align=True);put('kick',73.95,-6,rate=1.2,align=True);tone(73.95,990,.4,-19,9);put('kick',75.6,-6,rate=1.2,align=True);tone(75.6,780,.4,-19,9)
put('whoosh',76.5,-9,align=True);put('wet',76.7,-12,.9,rate=.9);put('whoosh',78.1,-12,rate=.7,align=True);put('whoosh',79.38,-8,align=True);put('protest',79.45,-13,1.3,off=.5,fo=.2);put('whoosh',80.82,-8,align=True);put('wet',80.95,-10,.9,align=True);put('kick',81.0,-9,align=True);put('kick',81.82,-9,align=True)
v=np.zeros((N,2),np.float32);n=min(N,len(voice));v[:n]=voice[:n];print('voice len',len(voice)/SR,'film',D)
env=np.abs(v).max(1);w=int(.05*SR);env=np.sqrt(np.convolve(env**2,np.ones(w)/w,'same'));g=1/(1+np.clip(env/.09,0,1)*1.7);g=uniform_filter1d(g,int(.12*SR))
sfx*=g[:,None];m=v+sfx*.92
r=lambda x:20*np.log10(np.sqrt(np.mean(x**2))+1e-9);print('rms voice',r(v),'sfx',r(sfx*.92))
m=np.tanh(m*1.02)*.96;m.astype(np.float32).tofile('mix.f32')
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','mix.f32','-af','loudnorm=I=-14:TP=-1.2:LRA=9,aresample=48000','-t',str(D),'mix.wav'])
subprocess.run(['ffmpeg','-v','error','-y','-i','mix.wav','-b:a','256k','Messi Ronaldo - Stimme und Sounds.mp3'])
print(subprocess.run('ffmpeg -i mix.wav -af ebur128=peak=true -f null - 2>&1 | tail -12',shell=True,capture_output=True,text=True).stdout)
print('SNR je s:',' '.join(f"{r(v[i*SR:(i+1)*SR])-r(sfx[i*SR:(i+1)*SR]*.92):.0f}" for i in range(72)))
# Verständlichkeit je Untertitel im Sprachband 300-4000 Hz
import re
from scipy.signal import butter,sosfilt
sos=butter(4,[300,4000],'band',fs=SR,output='sos');a=sosfilt(sos,v.mean(1));b=sosfilt(sos,(sfx*.92).mean(1))
c=re.search(r'const CAP=\[(.*?)\];',open('src/film.js').read(),re.S).group(1)
for p,q,x in re.findall(r'\[([\d.]+), ([\d.]+), "(.*?)"\]',c)+[('.40','3.72','HOOK')]:
    i,j=int((float(p)-OFF)*K*SR),int((float(q)-OFF)*K*SR);e=r(a[i:j])-r(b[i:j])
    if e<12:print(f'{e:.0f} dB',x)
