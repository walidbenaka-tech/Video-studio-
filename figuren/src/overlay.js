// Untertitel, Namen, Spielstand, Einblendungen
const ST=1; const F=(w,s,i)=>`${i?'italic ':''}${w} ${s}px Lora, "Lora Variable", serif`;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),pop=x=>{x=cl(x);return x>=1?1:1+Math.pow(2,-9*x)*Math.sin((x*9-.75)*2.094)*-1};
// [Start, Ende, Text] mit *Schlüsselwort*
export const CAP=[[2.72,4.05,'Portugal lead Croatia'],[4.1,4.84,'*2–1.*'],[4.88,6.26,'Minute *103.*'],[6.32,7.5,'Perišić *crosses…*'],[7.6,9.0,'Pašalić brings it *down…*'],[9.04,10.3,'Gvardiol *SCORES!*'],[10.4,11.2,'*2–2!*'],[11.25,12.95,'And the referee *gives it!*'],[13.05,13.8,'But *wait.*'],[13.84,15.75,'If Matanović *touched* that cross,'],[15.84,17.4,'Pašalić is *offside.*'],[17.52,19.05,'So they check the *replay.*'],[19.12,19.75,'*Nothing.*'],[19.84,20.92,'Another *angle.*'],[20.96,21.95,'Still *nothing.*'],[22.06,23.85,'But the *ball* felt something.'],[23.89,24.93,'There’s a *chip* inside,'],[24.96,26.9,'reading *500 times* a second.'],[26.98,27.95,'And right there…'],[28.0,29.5,'one tiny *spike.*'],[29.7,30.35,'*NO goal!*'],[30.37,31.8,'Croatia are *out!*'],[31.84,34.25,'Probably Modrić’s *last* World Cup.'],[34.35,36.75,'Croatia called it an *abuse* of technology.'],[36.8,38.92,'FIFA said the data *proved* the touch.'],[39.09,40.5,'And Matanović *himself?*'],[40.56,42.38,'He said he thinks he *felt it…*'],[42.42,43.5,'with his *hair.*'],[43.66,45.18,'The cameras saw *nothing.*'],[45.22,46.75,'The chip felt a *touch.*']];
function rich(g,txt,x,y,size,{max=900,w=600,lh=1.18,stroke=.16,a=1,col='#fff'}={}){
  const tk=[];let it=false;txt.split('*').forEach((p,i)=>{p.split(' ').forEach((q,j,A)=>{if(q)tk.push({t:q,k:i%2===1,sp:0})})});
  const wd=q=>{g.font=F(q.k?700:w,size,q.k);return g.measureText(q.t).width};const sp=size*.27;const lines=[[]];let cw=0;
  for(const q of tk){q.w=wd(q);const glue=/^[,.…!?]$/.test(q.t);if(cw+q.w>max&&!glue){lines.push([]);cw=0;}q.g=glue;lines.at(-1).push(q);cw+=q.w+sp;}
  g.save();g.globalAlpha=a;g.textAlign='left';g.textBaseline='alphabetic';g.lineJoin='round';
  lines.forEach((L,i)=>{const tw=L.reduce((s,q,j)=>s+q.w+(j&&!q.g?sp:0),0);let cx=x-tw/2;const cy=y+(i-(lines.length-1)/2)*size*lh+size*.34;L.forEach((q,j)=>{if(j&&!q.g)cx+=sp;g.font=F(q.k?700:w,size,q.k);
    g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=size*.22;g.shadowOffsetY=size*.05;g.strokeStyle='rgba(24,14,10,.95)';g.lineWidth=size*stroke;g.strokeText(q.t,cx,cy);g.shadowColor='transparent';g.fillStyle=q.k?'#ffc93c':col;g.fillText(q.t,cx,cy);cx+=q.w;});});g.restore();return lines.length;}
function at(g,x,y,s,r,fn){g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);fn();g.restore();}
function rr(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r);}
function score(g,W,a,b,min,hot){g.save();g.translate(W/2,250);const w=560,h=84;g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=22;g.fillStyle='#fbf7ee';rr(g,-w/2,-h/2,w,h,20);g.fill();g.shadowColor='transparent';
  g.fillStyle='#b01f2d';rr(g,-w/2,-h/2,16,h,[20,0,0,20]);g.fill();g.fillStyle='#1f4fc4';rr(g,w/2-16,-h/2,16,h,[0,20,20,0]);g.fill();
  g.textBaseline='middle';g.textAlign='center';g.fillStyle='#22201d';g.font=F(700,42);g.fillText('POR',-190,3);g.fillText('CRO',190,3);g.font=F(700,56);g.fillStyle=hot?'#c4202c':'#22201d';g.save();const k=hot?1+.35*Math.max(0,1-hot*2.5):1;g.scale(k,k);g.fillText(`${a} – ${b}`,0,4);g.restore();
  g.fillStyle='#22201d';rr(g,-62,h/2-4,124,44,12);g.fill();g.fillStyle='#ffc93c';g.font=F(700,30);g.fillText(min,0,h/2+19);g.restore();}
function tag(g,p,txt,red){if(!p||p[2]>1||p[0]<-50||p[0]>1130)return;g.save();g.font=F(700,38);const w=g.measureText(txt).width+44;const x=cl(p[0],w/2+30,1050-w/2),y=Math.max(p[1],430);g.fillStyle=red?'#d3202c':'rgba(250,246,236,.96)';g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=14;rr(g,x-w/2,y-62,w,56,16);g.fill();g.beginPath();g.moveTo(x-12,y-8);g.lineTo(x+12,y-8);g.lineTo(x,y+8);g.fill();g.shadowColor='transparent';g.fillStyle=red?'#fff':'#1f3f9c';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,x,y-33);g.restore();}
function stamp(g,x,y,txt,k,col,rot,size){if(k<=0)return;const s=k<1?2.4-1.4*Math.pow(k,.5):1;at(g,x,y,s,rot,()=>{g.globalAlpha=cl(k*3);g.font=F(700,size);const w=g.measureText(txt).width+80,h=size*1.35;g.lineWidth=12;g.strokeStyle='#fff';g.fillStyle=col;g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=26;rr(g,-w/2,-h/2,w,h,26);g.fill();g.shadowColor='transparent';g.stroke();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,0,size*.05);});}
export function overlay(g,{T,s,c,u,W,H,shot,prj,heads}){
  g.save();
  // Hook
  const hook=(a)=>{rich(g,'Did a *HAIR* save',W/2,300,116,{a,w:700,stroke:.15,max:1040});rich(g,'Ronaldo’s World Cup?',W/2,425,92,{a,w:700,stroke:.15,max:1040});};
  if(shot===0)hook(cl((2.62-s)/.12));
  // Spielstand
  if(shot>=1&&shot<=4)score(g,W,2,1,"103'");
  if(shot===1&&s>4.86)stamp(g,235,440,"103'",cl((s-4.86)/.18),'#22201d',-.07,112);
  if(shot===5)score(g,W,2,2,"103'",cl((s-10.35)/1,0.001,1));
  if(shot===6)score(g,W,2,2,"103'");
  if(shot===11)score(g,W,2,s>30.0?1:2,'VAR',s>30?cl(s-30,.001,1):0);
  if(shot===12&&u>.42)score(g,W,2,1,'FT');
  for(const[k,n]of c.tags||[])tag(g,heads[k],n,k==='pas'&&c.off>0);
  if(shot===4&&s>9.95||shot===5&&s<11.9){const k=(s-9.95)/.22;stamp(g,W/2,500,'GOAL!',Math.min(k,1),'#1f4fc4',-.06,120);}
  if(shot===6){if(c.off>0)stamp(g,W/2,470,'OFFSIDE',cl(c.off*1.6),'#d3202c',-.05,92);else if(s>13.9)rich(g,'Did he *touch* it?',W/2,450,78,{a:cl((s-13.9)*5),w:700});}
  // Wiederholung
  if(c.rep){g.strokeStyle='rgba(255,255,255,.92)';g.lineWidth=7;for(const[x,y,a,b]of[[70,360,1,1],[1010,360,-1,1],[70,1210,1,-1],[1010,1210,-1,-1]]){g.beginPath();g.moveTo(x+a*80,y);g.lineTo(x,y);g.lineTo(x,y+b*80);g.stroke();}
    g.fillStyle='rgba(255,255,255,.035)';for(let y=(T*60)%8;y<H;y+=8)g.fillRect(0,y,W,3);
    g.fillStyle='#e5322d';if((T*2)%1<.65){g.beginPath();g.arc(112,308,15,0,7);g.fill();}g.font=F(700,44);g.fillStyle='#fff';g.strokeStyle='rgba(20,12,10,.9)';g.lineWidth=8;g.lineJoin='round';g.textBaseline='middle';const l=`REPLAY · CAMERA ${c.rep}`;g.strokeText(l,142,310);g.fillText(l,142,310);
    const st=c.rep===1?19.12:20.96;stamp(g,W/2,470,'NO TOUCH SEEN',cl((s-st)/.2),'#33363f',-.03,66);}
  if(shot===9&&s>24.9){const k=cl((s-24.9)/.25);const n=Math.round(500*cl((s-24.96)/.75));at(g,W/2,430,pop(k*1.0)||.01,0,()=>{rich(g,`*${n}×*`,0,0,190,{stroke:.12});rich(g,'per second',0,118,66,{});});}
  // Sensor-Kurve
  if(c.graph!=null){const x0=80,x1=1000,y0=560,w=x1-x0,k=c.graph,pk=.68;g.save();g.fillStyle='rgba(6,20,30,.72)';rr(g,x0-20,330,w+40,330,26);g.fill();g.strokeStyle='rgba(90,220,255,.22)';g.lineWidth=2;for(let i=1;i<10;i++){g.beginPath();g.moveTo(x0+i*w/10,340);g.lineTo(x0+i*w/10,650);g.stroke();}for(let i=0;i<5;i++){g.beginPath();g.moveTo(x0,390+i*56);g.lineTo(x1,390+i*56);g.stroke();}
    g.strokeStyle='#59f1ff';g.lineWidth=8;g.lineJoin='round';g.shadowColor='#36d6ff';g.shadowBlur=20;g.beginPath();let ly=y0,lx=x0;for(let i=0;i<=300;i++){const x=i/300;if(x>k)break;let y=y0+4*Math.sin(i*.8)+3*Math.sin(i*.37);y-=205*Math.exp(-Math.pow((x-pk)/.012,2))-62*Math.exp(-Math.pow((x-pk-.032)/.012,2));lx=x0+x*w;ly=y;g.lineTo(lx,ly);}g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(lx,ly,12,0,7);g.fill();g.shadowColor='transparent';
    g.font=F(600,34);g.fillStyle='#d8f8ff';g.textAlign='left';g.fillText('BALL SENSOR',x0+6,378);if(k>pk+.02){const q=cl((k-pk-.02)*14);g.globalAlpha=q;g.font=F(700,54,1);g.fillStyle='#ffc93c';g.textAlign='right';g.fillText('contact',x0+pk*w-34,440);g.strokeStyle='#ffc93c';g.lineWidth=6;g.beginPath();g.arc(x0+pk*w,y0-202,30+12*Math.sin(T*9),0,7);g.stroke();}g.restore();}
  if(shot===11)stamp(g,W/2,470,'NO GOAL',cl(c.stamp/.18),'#d3202c',-.07,128);
  if(c.vs){const[a,b]=c.vs;const box=(al,t1,t2,col)=>{if(al<=.02)return;g.save();g.globalAlpha=cl(al*1.6-.3);g.fillStyle=col;g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=24;g.font=F(700,78);const w=Math.max(g.measureText(t1).width,560)+90;rr(g,W/2-w/2,270,w,210,28);g.fill();g.shadowColor='transparent';g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(t1,W/2,335);g.font=F(700,52,1);g.fillStyle='#ffd86b';g.fillText(t2,W/2,425);g.restore();};
    box(a,'CROATIA','“abuse of technology”','#1f4fc4');box(b,'FIFA','the data proves it','#23303f');}
  if(shot===14&&s>42.2)rich(g,'“…a slight contact with my *hair*”',W/2,400,74,{a:cl((s-42.2)*5),max:820});
  if(shot===15){const q=cl((s-46.8)/.2),o=cl((DUR0-T)/.14);if(s<46.8){rich(g,s<45.2?'Cameras: *nothing*':'Chip: *touch*',W/2,400,96,{w:700,a:cl((s-(s<45.2?43.65:45.22))*6)});}
    else{const card=(x,t,col,k)=>{if(k<=0)return;at(g,x,420,(pop(k)||.01)*(1+.16*Math.exp(-Math.pow((s-(x<W/2?47.5:48.2))/.16,2))),x<W/2?-.04:.04,()=>{g.globalAlpha=o;g.fillStyle=col;g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=26;rr(g,-215,-90,430,180,30);g.fill();g.shadowColor='transparent';g.lineWidth=10;g.strokeStyle='#fff';g.stroke();g.fillStyle='#fff';g.font=F(700,82);g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,6);});};
      card(300,'GOAL','#1f4fc4',cl((s-46.85)/.4));card(780,'OFFSIDE','#d3202c',cl((s-46.95)/.4));if(s>47)rich(g,'or',W/2,420,74,{a:cl((s-47)*8)*o});}}
  // Untertitel
  const q=CAP.find(q=>s>=q[0]-.03&&s<q[1]);if(q&&shot!==0){const k=cl((s-q[0]+.03)/.13);g.save();g.translate(W/2,1330);const z=.9+.1*k;g.scale(z,z);rich(g,q[2],0,0,72,{a:.25+.75*k,max:860});g.restore();}
  g.restore();
}
const DUR0=46.1;
