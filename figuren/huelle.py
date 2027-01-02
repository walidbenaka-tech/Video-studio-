# Lautstärke der Stimme je Bild (60/s) für die Mundbewegung: python3 huelle.py audio/v1.mp3 1.10
import subprocess,sys,json,numpy as np
b=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-af',f'atempo={sys.argv[2]},highpass=f=120','-ac','1','-ar','24000','-f','f32le','-'],capture_output=True).stdout
x=np.frombuffer(b,np.float32);n=400;e=np.array([np.sqrt(np.mean(x[i:i+n]**2)) for i in range(0,len(x)-n,n)]);e=np.convolve(e,[.25,.5,.25],'same');e=np.clip(e/np.percentile(e,92),0,1)
json.dump([round(float(q),3) for q in e],open('assets/stimme.json','w'));print(len(e)/60)
