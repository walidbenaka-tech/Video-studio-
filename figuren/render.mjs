import{open,grab}from'./lib.mjs';import{spawn}from'child_process';import fs from'fs';
const FPS=60,K=1/1.06,DUR=46.1,N=Math.round(DUR*FPS);const cut=[0,2.55,6.2,7.52,9.0,10.3,13.0,17.45,19.75,22.0,27.0,29.62,31.8,34.3,38.95,43.5].map(s=>Math.ceil(s*K*FPS-1e-6)).concat(N);
const list=process.argv.slice(2).map(Number);fs.mkdirSync('seg',{recursive:true});let o=await open();
for(const i of list){const a=cut[i],b=cut[i+1];const tmp=`seg/tmp${i}.mp4`;
 const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',60,'-i','-','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','fast','-crf','17','-maxrate','14M','-bufsize','24M','-g','120','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-r',60,tmp].map(String),{stdio:['pipe','inherit','inherit']});
 const t0=Date.now();for(let n=a;n<b;n++){const B=await grab(o.p,n/FPS,.95);if(!ff.stdin.write(B))await new Promise(r=>ff.stdin.once('drain',r));if((n-a)%60==0)console.log(i,n-a,b-a,((Date.now()-t0)/(n-a+1)|0)+'ms');}
 ff.stdin.end();const c=await new Promise(r=>ff.on('close',r));if(c===0){fs.renameSync(tmp,`seg/s${String(i).padStart(2,'0')}.mp4`);console.log('done',i);}else console.log('FAIL',i);}
await o.b.close();o.srv.close();
