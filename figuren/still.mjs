import{open,grab}from'./lib.mjs';import fs from'fs';const a=process.argv.slice(2);const{b,p,srv}=await open();fs.mkdirSync('st',{recursive:true});
if(a[0]==='line'){const n=a.slice(1);await p.evaluate(n=>lineup(n,['happy','focus','angry','shock']),n);fs.writeFileSync('st/line.jpg',await grab(p,null));}
else for(const s of a){const T=+s/1.10;const t0=Date.now();fs.writeFileSync(`st/s${s}.jpg`,await grab(p,T));console.log(s,Date.now()-t0,'ms');}
await b.close();srv.close();
