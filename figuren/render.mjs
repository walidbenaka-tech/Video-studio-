// Rendert in Stücken von höchstens 90 Bildern. Mehrere Prozesse teilen sich die Arbeit, fertige Stücke bleiben nach Abbruch erhalten.
import{open,grab}from'./lib.mjs';import{spawn}from'child_process';import fs from'fs';
const FPS=60,K=1/1.06,DUR=46.1,N=Math.round(DUR*FPS);const cut=[0,2.55,6.2,7.52,9.0,10.3,13.0,17.45,19.75,22.0,27.0,29.62,31.8,34.3,38.95,43.5].map(s=>Math.ceil(s*K*FPS-1e-6)).concat(N);
const jobs=[];for(let i=0;i<cut.length-1;i++){const L=cut[i+1]-cut[i],k=Math.ceil(L/90);for(let j=0;j<k;j++)jobs.push([`s${String(i).padStart(2,'0')}_${j}`,cut[i]+Math.round(L*j/k),cut[i]+Math.round(L*(j+1)/k)]);}
const only=process.argv.slice(2);fs.mkdirSync('seg',{recursive:true});const o=await open();
for(const[name,a,b]of jobs){if(only.length&&!only.includes(name.slice(1,3)))continue;const out=`seg/${name}.mp4`,lock=`seg/${name}.lock`;if(fs.existsSync(out))continue;try{fs.writeFileSync(lock,String(process.pid),{flag:'wx'});}catch{continue;}
 const tmp=`seg/tmp_${name}.mp4`;const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',60,'-i','-','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','14','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-r',60,tmp].map(String),{stdio:['pipe','inherit','inherit']});
 const t0=Date.now();for(let n=a;n<b;n++){const B=await grab(o.p,n/FPS,.96);if(!ff.stdin.write(B))await new Promise(r=>ff.stdin.once('drain',r));}
 ff.stdin.end();const c=await new Promise(r=>ff.on('close',r));if(c===0)fs.renameSync(tmp,out);fs.unlinkSync(lock);console.log(name,b-a,((Date.now()-t0)/(b-a)|0)+'ms',c?'FAIL':'ok');}
console.log('ENDE');await o.b.close();o.srv.close();
