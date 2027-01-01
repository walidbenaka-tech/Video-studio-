// Kleine Bildfolgen für die Bildschirme im Film: je 30 Bilder, 6x5, 480x300. Aufruf: node atlas.mjs 0 (vorn) und node atlas.mjs 1 (hinten)
import{open}from'./lib.mjs';import fs from'fs';const w=+process.argv[2]||0;const{b,p,srv}=await open();fs.mkdirSync('assets',{recursive:true});
const d=await p.evaluate(w=>{const c=document.createElement('canvas');c.width=2880;c.height=1500;const g=c.getContext('2d'),s=document.getElementById('c');for(let i=0;i<30;i++){atlasBild(w,i/29);g.drawImage(s,0,w?620:640,1080,675,(i%6)*480,Math.floor(i/6)*300,480,300);}return c.toDataURL('image/jpeg',.9).split(',')[1]},w);
fs.writeFileSync(w?'assets/hinten.jpg':'assets/front.jpg',Buffer.from(d,'base64'));await b.close();srv.close();
