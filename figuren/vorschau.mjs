// Vorschau: jedes n-te Bild klein in pv/, aufgeteilt auf mehrere Prozesse: node vorschau.mjs <schritt> <teil> <teile>
import{open}from'./lib.mjs';import fs from'fs';const[st,a,m]=process.argv.slice(2).map(Number);const{b,p,srv}=await open();fs.mkdirSync('pv',{recursive:true});const N=Math.round(await p.evaluate(()=>DUR)*60);
for(let n=0,i=0;n<N;n+=st,i++){if(i%m!==a)continue;const d=await p.evaluate(T=>{draw(T);const c=window.__c??=Object.assign(document.createElement('canvas'),{width:360,height:640});c.getContext('2d').drawImage(document.getElementById('c'),0,0,360,640);return c.toDataURL('image/jpeg',.85).split(',')[1]},n/60);fs.writeFileSync(`pv/${String(i).padStart(4,'0')}.jpg`,Buffer.from(d,'base64'));}
await b.close();srv.close();
