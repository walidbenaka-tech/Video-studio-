// Kleine Bildfolge der Frontkamera für die Bildschirme im Film: 30 Bilder, 6x5, je 480x300
import{open}from'./lib.mjs';import fs from'fs';const{b,p,srv}=await open();fs.mkdirSync('assets',{recursive:true});
const d=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=2880;c.height=1500;const g=c.getContext('2d'),s=document.getElementById('c');for(let i=0;i<30;i++){draw((13.92+1.66*i/29)*K,true);g.drawImage(s,0,560,1080,675,(i%6)*480,Math.floor(i/6)*300,480,300);}return c.toDataURL('image/jpeg',.9).split(',')[1]});
fs.writeFileSync('assets/front.jpg',Buffer.from(d,'base64'));await b.close();srv.close();
