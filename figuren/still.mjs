import{open,grab}from'./lib.mjs';import fs from'fs';const a=process.argv.slice(2);const{b,p,srv}=await open();fs.mkdirSync('st',{recursive:true});
if(a[0]==='line'){await p.evaluate(()=>lineup(['mat','pas','gva','vei'],['happy','focus','angry','shock']));fs.writeFileSync('st/line1.jpg',await grab(p,null));await p.evaluate(()=>lineup(['cap','ref','o1','gk'],['sad','neutral','angry','happy']));fs.writeFileSync('st/line2.jpg',await grab(p,null));}
else for(const s of a){const T=+s/1.06;const t0=Date.now();fs.writeFileSync(`st/s${s}.jpg`,await grab(p,T));console.log(s,Date.now()-t0,'ms');}
await b.close();srv.close();
