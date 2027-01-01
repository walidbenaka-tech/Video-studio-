// Werkzeuge für Schrift und Einblendungen + Untertitel. Was wann erscheint, steht je Einstellung in film.js (ov).
export const F=(w,s,i)=>`${i?'italic ':''}${w} ${s}px Lora, "Lora Variable", serif`;
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),pop=x=>{x=cl(x);return x>=1?1:1+Math.pow(2,-9*x)*Math.sin((x*9-.75)*2.094)*-1};
export function rich(g,txt,x,y,size,{max=900,w=600,lh=1.18,stroke=.16,a=1,col='#fff',key='#ffc93c'}={}){
  if(a<=0)return 0;const tk=[];txt.split('*').forEach((p,i)=>{p.split(' ').forEach(q=>{if(q)tk.push({t:q,k:i%2===1})})});
  const wd=q=>{g.font=F(q.k?700:w,size,q.k);return g.measureText(q.t).width};const sp=size*.27;const lines=[[]];let cw=0;
  for(const q of tk){q.w=wd(q);const glue=/^[,.…!?”’]+$/.test(q.t);if(cw+q.w>max&&!glue&&lines.at(-1).length){lines.push([]);cw=0;}q.g=glue;lines.at(-1).push(q);cw+=q.w+sp;}
  g.save();g.globalAlpha=a;g.textAlign='left';g.textBaseline='alphabetic';g.lineJoin='round';
  lines.forEach((L,i)=>{const tw=L.reduce((s,q,j)=>s+q.w+(j&&!q.g?sp:0),0);let cx=x-tw/2;const cy=y+(i-(lines.length-1)/2)*size*lh+size*.34;L.forEach((q,j)=>{if(j&&!q.g)cx+=sp;g.font=F(q.k?700:w,size,q.k);
    g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=size*.22;g.shadowOffsetY=size*.05;g.strokeStyle='rgba(24,14,10,.95)';g.lineWidth=size*stroke;g.strokeText(q.t,cx,cy);g.shadowColor='transparent';g.fillStyle=q.k?key:col;g.fillText(q.t,cx,cy);cx+=q.w;});});g.restore();return lines.length;}
export function at(g,x,y,s,r,fn){g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);fn();g.restore();}
export function rr(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r);}
export function score(g,W,{a,b,na,nb,ca,cb,min,y=250}){g.save();g.translate(W/2,y);const w=560,h=84;g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=22;g.fillStyle='#fbf7ee';rr(g,-w/2,-h/2,w,h,20);g.fill();g.shadowColor='transparent';
  g.fillStyle=ca;rr(g,-w/2,-h/2,18,h,[20,0,0,20]);g.fill();g.fillStyle=cb;rr(g,w/2-18,-h/2,18,h,[0,20,20,0]);g.fill();
  g.textBaseline='middle';g.textAlign='center';g.fillStyle='#22201d';g.font=F(700,42);g.fillText(na,-185,3);g.fillText(nb,185,3);g.font=F(700,56);g.fillText(`${a} – ${b}`,0,4);
  rr(g,-62,h/2-4,124,44,12);g.fill();g.fillStyle='#ffc93c';g.font=F(700,30);g.fillText(min,0,h/2+19);g.restore();}
export function tag(g,p,txt,col='#3b3590'){if(!p||p[2]>1||p[0]<-50||p[0]>1130)return;g.save();g.font=F(700,42);const w=g.measureText(txt).width+48;const x=cl(p[0],w/2+30,1050-w/2),y=Math.max(p[1],430);g.fillStyle='rgba(250,246,236,.96)';g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=14;rr(g,x-w/2,y-66,w,60,16);g.fill();g.beginPath();g.moveTo(x-12,y-8);g.lineTo(x+12,y-8);g.lineTo(x,y+8);g.fill();g.shadowColor='transparent';g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,x,y-35);g.restore();}
export function stamp(g,x,y,txt,k,col,rot,size,fg='#fff'){if(k<=0)return;k=cl(k);const s=k<1?2.2-1.2*Math.pow(k,.5):1;at(g,x,y,s,rot,()=>{g.globalAlpha=cl(k*3);g.font=F(700,size);const w=g.measureText(txt).width+80,h=size*1.35;g.lineWidth=12;g.strokeStyle='#fff';g.fillStyle=col;g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=26;rr(g,-w/2,-h/2,w,h,26);g.fill();g.shadowColor='transparent';g.stroke();g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,0,size*.05);});}
export function replay(g,T,label,H,col='#e5322d'){g.save();g.strokeStyle='rgba(255,255,255,.92)';g.lineWidth=7;for(const[x,y,a,b]of[[70,360,1,1],[1010,360,-1,1],[70,1210,1,-1],[1010,1210,-1,-1]]){g.beginPath();g.moveTo(x+a*80,y);g.lineTo(x,y);g.lineTo(x,y+b*80);g.stroke();}
  g.fillStyle='rgba(255,255,255,.03)';for(let y=(T*60)%8;y<H;y+=8)g.fillRect(0,y,1080,3);g.fillStyle=col;if((T*2)%1<.65){g.beginPath();g.arc(112,308,15,0,7);g.fill();}g.font=F(700,46);g.fillStyle='#fff';g.strokeStyle='rgba(20,12,10,.9)';g.lineWidth=8;g.lineJoin='round';g.textBaseline='middle';g.strokeText(label,142,310);g.fillText(label,142,310);g.restore();}
export function caption(g,CAP,s,W){const q=CAP.find(q=>s>=q[0]-.03&&s<q[1]);if(q){const k=cl((s-q[0]+.03)/.13);g.save();g.translate(W/2,1330);const z=.9+.1*k;g.scale(z,z);rich(g,q[2],0,0,74,{a:.25+.75*k,max:960});g.restore();}}
