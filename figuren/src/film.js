// Drehbuch 01.01.2027: Bellingham, Elfmeter -> Gelb-Rot (Real Madrid gegen Alavés, 28.11.2026)
import * as THREE from 'three';
import { Figur, DIM, canvasTex, rbox, plain, cloth, rng } from './figuren.js';
import { buildStadium, ballTexture, LAMPS } from './stadion.js';
import { buildRaeume } from './raeume.js';
import { Post } from './post.js';
import { rich, stamp, tag, score, replay, caption, at, rr, F as FN, pop } from './overlay.js';
import { U } from './kino.js';
import { gait, mixPose, aimLimb, Cloth } from './bewegung.js';
const W=1080,H=1920,K=1/1.06; // Stimme 6 % schneller
export const DUR=window.DUR=47.0;window.K=K;
const gl=document.createElement('canvas');gl.width=W;gl.height=H;
const R=new THREE.WebGLRenderer({canvas:gl,antialias:false,preserveDrawingBuffer:true});R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.NoToneMapping;R.outputColorSpace=THREE.LinearSRGBColorSpace;
const out=document.getElementById('c');out.width=W;out.height=H;const g2=out.getContext('2d',{willReadFrequently:true});
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,W/H,.08,700);
const WB=(c)=>(g,w,h)=>{g.fillStyle='#fbfaf6';g.fillRect(0,0,w,h);g.fillStyle=c;g.fillRect(0,h*.36,w,h*.28);};
const S=buildStadium(R,scene,{nacht:1,words:['MADRID','MATCHDAY 14','ALAVÉS','BERNABÉU'],led:['#4b4496','#1b2350','#1f55b8','#a9822e'],
  fansA:['#f4f2ee','#dcd8ea','#5a4fb0','#f4f2ee','#3b3590','#1f2552'],fansB:['#1f55b8','#ffffff','#1f55b8','#173f8c','#eef2fb','#1f55b8'],schals:['vec3(.20,.15,.52)','vec3(.75,.55,.16)'],istB:(x,z,q)=>x<-20&&z>78&&z+q*.3<104,
  flaggen:[WB('#5a4fb0'),(g,w,h)=>{for(let i=0;i<6;i++){g.fillStyle=i%2?'#ffffff':'#1f55b8';g.fillRect(i*16,0,16,h);}}].reverse().reverse(),rauch:[[.42,.34,1.3],[1.1,1.1,1.25],[.45,.36,1.3],[.2,.45,1.5]],key:['#fff4e2','#cfdcff','#ffe2c4'],keyI:[3.1,1.55,1.45],env:.58});
const post=new Post(R,W,H,LAMPS.slice(0,12).map(p=>new THREE.Vector3(...p)),S.parts,S.partM);console.log('Lampen',LAMPS.length,'Fans',S.crowdN);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,v3=(a)=>new THREE.Vector3(...a),mv=(a,b,k)=>a.map((q,i)=>mix(q,b[i],k));
const eo=x=>1-Math.pow(1-cl(x),3),mix2=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k)];

// ---- Bildschirm-Inhalt: 30 kleine Bilder der Frontkamera (erzeugt mit `node atlas.mjs`)
const atlas=await new THREE.TextureLoader().loadAsync('/assets/front.jpg').catch(()=>canvasTex(8,8,(g)=>{g.fillStyle='#2c7a3a';g.fillRect(0,0,8,8)}));atlas.colorSpace=THREE.SRGBColorSpace;
const ATL=[];const screenTex=()=>{const t=atlas.clone();t.repeat.set(1/6,1/5);t.needsUpdate=true;ATL.push(t);return t};
const setScreen=(t,k)=>{const i=Math.min(29,Math.max(0,Math.floor(k*30)));t.offset.set((i%6)/6,1-(Math.floor(i/6)+1)/5)};
const Z=buildRaeume(scene,screenTex);
const PL=[0,1,2].map(()=>{const l=new THREE.PointLight('#ffffff',0,9,1.6);scene.add(l);return l});

// ---- Figuren
const RMA={shirt:'#f6f4ee',shorts:'#f6f4ee',sock:'#f6f4ee',trim:'#4b4496',numc:'#2a2f62'},ALA={shirt:'#1f55b8',shorts:'#1a3f8f',sock:'#1f55b8',trim:'#f4f4f4'};
const ANZ=(c,t)=>({shirt:c,shorts:c,trim:c,suit:true,tie:t,long:true,shoe:'#2a1a12'});
const F={
  bel:new Figur({...RMA,num:'5',hair:'#1f130d',style:'side',seed:6,skin:'#b57a50',shoe:'#3fd0c0'}),
  val:new Figur({...ALA,num:'4',hair:'#5a3820',style:'side',seed:8,skin:'#e2a47a',beard:true,shoe:'#f2d13a'}),
  gk:new Figur({shirt:'#39a86b',shorts:'#2c8a56',sock:'#39a86b',trim:'#173d28',hair:'#22150d',style:'side',seed:31,skin:'#dfa67b'}),
  ref:new Figur({shirt:'#17181d',shorts:'#17181d',sock:'#17181d',trim:'#35d0c0',hair:'#4a2c1a',style:'side',seed:33,skin:'#e3a981',shoe:'#22232a'}),
  v1:new Figur({...ANZ('#27406e','#c9a23a'),hair:'#2a1a10',style:'side',seed:41,skin:'#dfa47c'}),
  v2:new Figur({...ANZ('#39455c','#3a86c8'),hair:'#8a5a2c',style:'spike',seed:43,skin:'#c98d62',beard:true}),
  co:new Figur({...ANZ('#22262f','#4b4496'),hair:'#8d8880',style:'side',seed:47,skin:'#dba078'}),
  j1:new Figur({...ANZ('#5a2430','#d9b45a'),hair:'#6d675f',style:'side',seed:51,skin:'#e6b088'}),
  j2:new Figur({...ANZ('#243a5e','#a8242e'),hair:'#8f8a80',style:'side',seed:53,skin:'#e0a47c',beard:true}),
  j3:new Figur({...ANZ('#2f4a3a','#d9b45a'),hair:'#3a2415',style:'long',seed:55,skin:'#c98d62'}),
};
for(const k of['v1','v2']){const h=F[k].head,m=plain('#14161c',.4);const b=new THREE.Mesh(new THREE.TorusGeometry(.30,.022,10,30,Math.PI),m);b.position.set(0,.27,0);b.scale.set(1,1.12,1);h.add(b);for(const s of[-1,1]){const q=new THREE.Mesh(rbox(.07,.15,.15,.03),m);q.position.set(s*.285,.22,0);q.castShadow=true;h.add(q);}const a=new THREE.Mesh(new THREE.CylinderGeometry(.010,.010,.2,8),m);a.position.set(.24,.10,.14);a.rotation.x=1.25;h.add(a);const c=new THREE.Mesh(new THREE.SphereGeometry(.03,12,8),m);c.position.set(.2,.065,.245);h.add(c);}
const EX=[];for(let i=0;i<12;i++){const b=i%2===0;F['x'+i]=new Figur({...(b?RMA:ALA),num:b?['7','11','8','3','14','2'][i/2]:undefined,hair:['#2a1a10','#5a3820','#15100c','#8a5a2c'][i%4],style:['side','spike','buzz','side'][i%4],seed:60+i,skin:['#e2a47a','#7a4a2e','#d79d72','#c98d62'][(i*3)%4],shoe:['#f2f2f2','#ff7a2f','#48c0ff','#f2d13a'][i%4]});EX.push('x'+i);}
for(const f of Object.values(F)){scene.add(f.root);f.root.visible=false;}
const show=(...n)=>{for(const k in F)F[k].root.visible=n.includes(k)};
const BR=.155;const ball=new THREE.Mesh(new THREE.SphereGeometry(BR,40,28),new THREE.MeshStandardMaterial({map:ballTexture(),roughness:.38}));ball.castShadow=true;scene.add(ball);
// Karten, an der Hand befestigt (links) oder frei
const cardM=(c)=>new THREE.MeshStandardMaterial({color:c,roughness:.45,emissive:c,emissiveIntensity:.38});
const YM=cardM('#ffcf1a'),RM=cardM('#e01420');const cardG=rbox(.30,.42,.022,.02);
const mkCard=(m)=>{const q=new THREE.Mesh(cardG,m);q.castShadow=true;return q};
const hand={y:mkCard(YM),r:mkCard(RM)};for(const k in hand){const q=hand[k];q.position.set(0,-.72,.02);F.ref.arms[0].add(q);q.visible=false;}
const free=[mkCard(YM),mkCard(YM),mkCard(RM)];for(const q of free){scene.add(q);q.visible=false;}
// Monitor am Spielfeldrand
const mon=new THREE.Group();{const b=plain('#1c1d22',.5);const add=(g,m,x,y,z)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.castShadow=true;mon.add(q);return q};
  add(rbox(1.5,.98,.12,.03),b,0,1.62,0);add(rbox(.14,1.2,.14,.02),b,0,.6,-.02);add(rbox(.9,.08,.6,.02),b,0,.04,0);add(rbox(1.62,.05,.55,.02),plain('#4b4496'),0,2.16,.14);
  mon.tex=screenTex();const s=add(new THREE.PlaneGeometry(1.38,.86),new THREE.MeshBasicMaterial({map:mon.tex,color:new THREE.Color(1.35,1.35,1.35)}),0,1.62,.064);s.castShadow=false;scene.add(mon);}
// Ring um die strittige Stelle
const ring=new THREE.Mesh(new THREE.RingGeometry(.30,.345,56),new THREE.MeshBasicMaterial({color:new THREE.Color(1.5,.95,.10),transparent:true,depthWrite:false,depthTest:false,side:THREE.DoubleSide}));ring.renderOrder=5;scene.add(ring);
// Staub im Licht
const rd=rng(77),dN=260,dp=new Float32Array(dN*3);for(let i=0;i<dN*3;i++)dp[i]=rd();
const softT=canvasTex(64,64,(g)=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);});
const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(dN*3),3));const dust=new THREE.Points(dg,new THREE.PointsMaterial({map:softT,size:.03,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:new THREE.Color(1.1,.95,.7),opacity:.45}));dust.frustumCulled=false;scene.add(dust);
function setDust(c,t){const p=dg.attributes.position,s=7;for(let i=0;i<dN;i++){const f=(k,q,sp)=>{let u=dp[i*3+k]*s+sp*t;const b=q-s/2;return b+(((u-b)%s)+s)%s};p.setXYZ(i,f(0,c.x,.12),f(1,c.y,.05),f(2,c.z,.08));}p.needsUpdate=true;}
// Gras- und Erdkrümel (Impulsphysik)
const O3=new THREE.Object3D(),sN=220,spr=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.02,0),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.8}),sN);spr.frustumCulled=false;const sr=[];for(let i=0;i<sN;i++)sr.push([rd()*6.28,rd(),rd(),rd()]);scene.add(spr);const cG=new THREE.Color('#5c8a2c'),cE=new THREE.Color('#4a3018');
function spray(src){let i=0;const per=Math.floor(sN/Math.max(1,src.length));for(const[p,age,dir,pw]of src)for(let j=0;j<per;j++,i++){const[a,b,c,e]=sr[i];let s=0;if(age>=0&&age<1.1){const vx=dir[0]*pw*(.4+b)+Math.cos(a)*pw*.45*c,vy=pw*(.5+b*.8),vz=dir[1]*pw*(.4+b)+Math.sin(a)*pw*.45*c;let y=p[1]+vy*age-4.9*age*age;let q=age;if(y<.01){y=.01;q=vy/4.9;}O3.position.set(p[0]+vx*q,y,p[2]+vz*q);s=(.35+e*.9)*(1-age/1.1);}else O3.position.set(0,-5,0);O3.scale.setScalar(Math.max(s,1e-4));O3.rotation.set(a+age*9*b,a,0);O3.updateMatrix();spr.setMatrixAt(i,O3.matrix);spr.setColorAt(i,c<.7?cG:cE);}
  for(;i<sN;i++){O3.position.set(0,-5,0);O3.scale.setScalar(1e-4);O3.updateMatrix();spr.setMatrixAt(i,O3.matrix);}O3.scale.setScalar(1);spr.visible=true;spr.instanceMatrix.needsUpdate=true;spr.instanceColor.needsUpdate=true;}

// ---- Der Zweikampf (Spielzeit q, strittiger Moment bei q=0)
const CX=-1.5,CZ=12.0,VX=.35,VZ=-5.4,DEC=2.6;
const slide=q=>q<0?q:(1-Math.exp(-DEC*q))/DEC;
const Pb=q=>[CX+VX*slide(q),CZ+VZ*slide(q)];
const Pv=q=>{const b=Pb(Math.min(q,0)),f=Math.max(0,-q);const a=slide(Math.max(0,q));return[b[0]+.565+f*1.25+a*.9,b[1]+.20+f*.9-a*3.6]};
const J=(t,c,w,h)=>{const u=(t-c)/w;return u>-1&&u<1?h*(1-u*u):0};
function ballAt(q){if(q<-.12){const b=Pb(q);return v3([b[0]-.05+.06*Math.sin(q*9),BR,b[1]-.85-.25*Math.abs(Math.sin(q*6.2))])}const a=q+.12,b=Pb(-.12),d=(1-Math.exp(-1.1*a))/1.1;return v3([b[0]-.05-2.2*d,BR+Math.max(0,.9*a-4.9*a*a),b[1]-.95-5.6*d]);}
function duel(q,t,{sit=true,extra=true}={}){
  const f=F;show('bel','val','gk',...(extra?['x0','x1','x2','x3','ref']:[]));ball.visible=true;const B=ballAt(q);ball.position.copy(B);ball.rotation.set(-q*12,.6,-q*3);
  {const r=gait(Pb,Math.min(q,.3),{t0:-3.4,ph0:.18});const c=Pb(q),near=ss(-.16,.02,q),k=ss(.03,.60,q);const m={...r};
    m.aL=mix2(r.aL,[-1.9,.35],near);m.aR=mix2(r.aR,[-1.2,.75],near);m.aL=mix2(m.aL,[-2.75,.30],k);m.aR=mix2(m.aR,[-2.6,.42],k);m.lL=mix(r.lL,.55,near);m.lR=mix(r.lR,-.35,near);m.lL=mix(m.lL,.22,k);m.lR=mix(m.lR,-.02,k);
    m.lean=mix(r.lean,.12,near)*(1-k);const u=sit?ss(1.05,1.55,q):0;const hop=.12*Math.sin(cl((q-.05)/.5)*3.14);
    let p={...m,x:c[0],z:c[1],ry:Math.PI-.06,tiltX:1.44*k,y:.22*k+hop,bob:r.bob*(1-near),hp:mix(r.hp||0,-.45,k),expr:q<-.02?'focus':'shock'};
    if(u>0){p.tiltX=mix(1.44,0,u);p.y=mix(.22,-.47,u);p.lL=mix(.22,-1.45,u);p.lR=mix(-.02,-1.5,u);p.spread=mix(.04,.16,u);p.z=c[1]-.85*u;p.aL=mix2([-2.75,.3],[-1.15,.75],u);p.aR=mix2([-2.6,.42],[-1.15,.75],u);p.hp=mix(-.45,-.12,u);p.ry=Math.PI-.06+.25*u;p.expr=u>.6?'angry':'shock';}
    f.bel.pose(p);}
  {const r=gait(Pv,Math.min(q,.9),{t0:-3.4,ph0:.5});const c=Pv(q),n=ss(-.24,-.01,q)*(1-ss(.28,.75,q));const a=ss(.8,1.15,q);
    f.val.pose({...r,x:c[0],z:c[1],ry:Math.PI+.16*(q<0?1:1),tiltZ:.24*n,lR:mix(r.lR,-.50,n),lL:mix(r.lL,.50,n),aR:mix2(mix2(r.aR,[.75,.10],n),[-2.5,.35],a),aL:mix2(mix2(r.aL,[-.6,.95],n),[-2.5,.35],a),lean:mix(r.lean,-.1,n)*(1-a),bob:r.bob*(1-n),expr:q<.1?'focus':'shock',hy:-.3*a});}
  f.gk.pose({...f.gk.idle(t),x:cl(B.x*.3,-1.4,1.4),z:1.3+.4*ss(-1,0,q),ry:0,lean:.22,aL:[-.5,.55],aR:[-.5,.55],spread:.16,expr:'focus'});
  if(extra){[['x0',3.6,17.5,.0,-3.2],['x1',5.4,15.0,-.6,-2.4],['x2',-6.5,17.0,.4,-3.0],['x3',-4.6,13.6,.7,-2.0]].forEach(([n,x,z,a,b],i)=>{const P=e=>[x+a*slide(e+.2),z+b*slide(e+.2)];const g=gait(P,q,{t0:-3,ph0:i*.3}),c=P(q);F[n].pose({...mixPose({...F[n].idle(t,i*2),spread:.05},g,ss(.35,1.3,g.v)),x:c[0],z:c[1],ry:Math.atan2(CX-c[0],9-c[1]),expr:q<.1?'focus':(i%2?'shock':'angry')});});
    const P=e=>[2.6-.5*slide(e+.3),21-4.2*slide(e+.3)];const g=gait(P,q,{t0:-3}),c=P(q);f.ref.pose({...mixPose({...f.ref.idle(t),spread:.05},g,ss(.35,1.3,g.v)),x:c[0],z:c[1],ry:Math.PI+.3,expr:'focus'});}
}
// ---- Hook: gleiche Szene am Anfang (q=Stimmenzeit) und am Ende (q<0), damit die Schleife nahtlos ist
const HC=(q)=>{const k=ss(1.15,1.85,q),z=ss(2.0,3.25,q);return{p:[mix(.30,.10,k)-.04*z,mix(1.42,1.50,k)+.02*z,mix(10.55,9.95,k)+.28*z],l:[mix(.34,.02,k),mix(1.50,1.62,k),14],fov:mix(38,41,k),fo:mix(3.5,3.9,k),ap:1.15}};
function hook(q,t){show('bel','ref');ball.visible=true;ball.position.set(0,BR,11.0);ball.rotation.set(.4,1,0);
  const s=ss(1.72,2.02,q),j=Math.abs(Math.sin(t*6.4))*(1-ss(1.25,1.6,q));const hop=.17*j;
  F.bel.pose({...F.bel.idle(t),x:.50,z:14,ry:Math.PI-.10-.16*s,y:hop,blink:false,aL:mix2([-2.70+.22*Math.sin(t*12.8),.26],[-2.25,.10],s),aR:mix2([-2.62+.22*Math.cos(t*12.8),.26],[-2.2,.14],s),lL:.16*j,lR:-.16*j,hy:-.30*s+.10*Math.sin(t*5)*(1-s),hr:.07*Math.sin(t*6.4)*(1-s),hp:-.06*(1-s)-.05*s,lean:-.06*s,expr:s>.35?'shock':'happy',look:[.7*s,-.35*s]});
  const up=ss(1.38,1.95,q),ov=.14*Math.sin(cl((q-1.9)/.35)*6.28)*Math.exp(-Math.max(0,q-1.9)*6);hand.r.visible=q>1.36;hand.r.rotation.set(0,0,0);
  F.ref.pose({...F.ref.idle(t+1),x:-.56,z:14.35,ry:Math.PI+.16,aL:[mix(-.95,-2.95-ov,up),mix(.02,.02,up)],aR:[.1,.08],expr:up>.4?'angry':'focus',hy:-.12,blink:false});if(up<1)aimLimb(F.ref,'aL',v3([0,0,11.2]),1-up);}
const RAUM=(r,o)=>({room:r,den:.0012,beam:0,am:.7,...o});
const SCO={a:1,b:2,na:'RMA',nb:'ALA',ca:'#4b4496',cb:'#1f55b8',min:"86'"};
const camF=(q)=>({p:mv([-4.15,1.15,7.0],[-3.95,1.2,7.25],q),l:[-1.32,1.05,12.0],fov:36,fo:5.5,ap:.7});   // Frontkamera
const camB=(q)=>({p:mv([-.35,1.05,16.2],[-.55,1.0,15.5],q),l:[-1.22,.86,12.0],fov:34,fo:3.9,ap:.7});     // Kamera hinter dem Tatort
const talk=(t,o='neutral')=>(Math.sin(t*17)+Math.sin(t*11.3+1))>.15?'talk':o;

// ---- Einstellungen (Zeiten in Originalzeit der Stimme)
const SH=[
 {a:0,b:3.22,f(u,t,s){hook(s,t);return{...HC(s),cb:1-.0*s,ov(g){const a=cl((3.2-s)/.12);rich(g,'He WON a *penalty…*',W/2,300,104,{w:700,max:1060,stroke:.15,a});rich(g,'and got a *RED CARD*',W/2,425,98,{w:700,max:1060,stroke:.15,a,key:s>2.0?'#ff4a4a':'#ffc93c'});},flash:0}}},
 {a:3.22,b:5.46,f(u,t,s){const k=u;show('bel','val','x1','x2');const vz=6.6,x=-3,T0=3.22*K,z=44-(t-T0)*vz;const run=(p,m)=>gait(e=>[0,-(e-T0)*vz*(m||1)],t,{t0:T0-.5,ph0:p});
   F.bel.pose({...run(.1),x,z,ry:Math.PI+.05*Math.sin(t*3),expr:'focus',look:[0,.25]});F.val.pose({...run(.62,1.05),x:x+1.35,z:z+1.9-.7*k,ry:Math.PI+.2,expr:'angry'});F.x1.pose({...run(.3),x:x-2.2,z:z+4.4,ry:Math.PI-.1,expr:'focus'});F.x2.pose({...run(.8),x:x+3.6,z:z+6.5,ry:Math.PI,expr:'focus'});
   const ph=(t-T0)*vz/1.75*3.1416;ball.visible=true;ball.position.set(x+.1*Math.sin(ph*.5),BR+.04*Math.abs(Math.sin(ph)),z-.62-.4*Math.abs(Math.sin(ph*.5)));ball.rotation.set(-z*-4,.4,0);{const ev=[],st=1.75/vz,n0=Math.floor((t-T0)/st);for(let i=0;i<4;i++){const te=T0+(n0-i)*st,zz=44-(te-T0)*vz;ev.push([[x+(((n0-i)%2)?.16:-.16),.04,zz-.1],t-te,[0,1],1.5]);}spray(ev);}
   return{p:mv([x-1.3,.55,z-4.5],[x-.7,1.0,z-3.1],ss(0,1,k)),l:[x+.25,1.2,z],fov:46,fo:mix(4.6,3.2,k),ap:1.1,tags:[['bel','Bellingham']]}}},
 {a:5.46,b:8.16,f(u,t,s){const q=mix(-2.5,-.45,u);duel(q,t);
   const Q=[[9,27,-.8,-2.4],[14,22,-.9,-2.2],[-11,24,.4,-2.8],[-15,20,.9,-1.8],[2,30,-.2,-2.6],[-4,26,.2,-2.9],[20,26,-1.2,-2.2],[-20,30,1,-2.6]];Q.forEach(([a,b,c,d],i)=>{const n='x'+(i+4);const P=e=>[a+c*(e+2.5),b+d*(e+2.5)];F[n].root.visible=true;const g=gait(P,q,{t0:-3.5,ph0:i*.17}),c0=P(q);F[n].pose({...g,x:c0[0],z:c0[1],ry:Math.atan2(c,d),expr:'focus'});});
   let m=[0,0,0],w=0;for(let i=0;i<16;i++){const b=ballAt(q-i*.06),e=Math.exp(-i*.22);m=m.map((o,n)=>o+[b.x,b.y,b.z][n]*e);w+=e;}m=m.map(o=>o/w);const z=ss(0,1,u);
   return{p:[31,mix(18,15.5,z),mix(36,31,z)],l:[mix(-16,m[0],ss(0,.55,u)),mix(8,1,ss(0,.6,u)),mix(10,m[2]+1,ss(0,.55,u))],fov:mix(62,25,z),fo:38,ap:.05,am:3,den:.0042,wide:1,ov(g){score(g,W,SCO);}}}},
 {a:8.16,b:9.56,f(u,t,s){const q=mix(-.55,1.0,u);duel(q,t);const e=[];e.push([[Pb(.02)[0]+.2,.05,Pb(.02)[1]],q-.02,[.1,-1],2.1],[[Pb(.5)[0],.05,Pb(.5)[1]-1.2],q-.52,[0,-1],2.2]);spray(e);const c=Pb(cl(q,-.55,.9));
   return{p:mv([-5.0,.75,9.2],[-5.1,.75,7.4],ss(0,1,u)),l:[mix(c[0],-1.3,.3)+.1,mix(1.05,.72,ss(.35,.7,u)),c[1]-1.15*ss(.3,.8,u)],fov:mix(45,50,ss(.3,.8,u)),fo:4.1,ap:1.0,ov(g){score(g,W,SCO);}}}},
 {a:9.56,b:10.64,f(u,t,s){duel(1.9,t,{extra:false});show('bel','val','gk','ref','x0','x1');F.x0.pose({...F.x0.idle(t),x:-.9,z:15.6,ry:Math.PI-.4,aL:[-2.7,.3],aR:[-2.6,.3],y:.2*Math.abs(Math.sin(t*7)),expr:'happy'});F.x1.pose({...F.x1.idle(t),x:3.1,z:14.6,ry:Math.PI+.5,aL:[-2.2,.3],aR:[-2.2,.3],expr:'shock'});
   const r=ss(0,.22,u);F.ref.pose({...F.ref.idle(t),x:1.05,z:13.6,ry:Math.PI-.15,lean:.10*r,aL:[-.1,.1],aR:[0,.1],expr:'angry',blink:false});aimLimb(F.ref,'aR',v3([0,.1,11]),r);
   return{p:mv([.55,.72,9.5],[.35,.95,10.1],eo(u)),l:[.90,1.35,13.6],fov:46,fo:3.6,ap:1.0,cb:1,ov(g){stamp(g,W/2,430,'PENALTY!',cl((s-9.62)/.2),'#1e8a4c',-.06,138);}}}},
 {a:10.64,b:13.06,f(u,t,s){const R=Z.var;show('v1','v2');ball.visible=false;setScreen(R.big,(t*.62)%1);const pr=J(s,11.55,.3,1);const a=R.w(.92,0,.72),b=R.w(-.92,0,.72);
   F.v1.pose({...F.v1.idle(t),x:a.x,z:a.z,y:.06,ry:Math.PI-.12,lean:.10+.14*pr,hy:-.25*ss(11,11.4,s)+.05*Math.sin(t*3),expr:talk(t,'focus'),blink:(t%1.9)<.1});aimLimb(F.v1,'aR',R.w(0,1.02,-.28),ss(11.1,11.5,s));F.v1.arms[0].rotation.x=-.9;
   F.v2.pose({...F.v2.idle(t+1),x:b.x,z:b.z,y:.06,ry:Math.PI+.15,lean:.12,hy:.35,aR:[-.9,.06],aL:[-.75,.05],expr:'shock',blink:(t%2.3)<.1});
   const k=ss(0,1,u);R.btn[0].position.y=.99-.03*pr;return RAUM('var',{p:R.w(mix(-.75,.45,k),mix(1.95,1.78,k),mix(-3.9,-2.75,k)).toArray(),l:R.w(mix(.0,.78,k),mix(1.72,1.52,k),1.0).toArray(),fov:44,fo:mix(4.5,3.3,k),ap:.8,ex:1.12,cool:.22,key:['#cfe0ff',1.45,.35,.45],env:.34,pts:[[...R.w(0,2.0,-.9).toArray(),'#6fa8ff',5],[...R.w(-2.1,2.4,2.1).toArray(),'#4f7dff',7],[...R.w(1.8,2.6,-.6).toArray(),'#ffd09a',5]],ov(g){stamp(g,W/2,330,'VAR CHECK',cl((s-11.28)/.2),'#1b2350',-.04,104);}})}},
 {a:13.06,b:13.90,f(u,t,s){show('ref');ball.visible=false;const x=-30,z=24;mon.visible=true;mon.position.set(x-.12,0,z+1.35);mon.rotation.y=Math.PI;setScreen(mon.tex,.2+u*.55);F.ref.pose({...F.ref.idle(t),x:x+.50,z,ry:.28,lean:.14,aL:[-.2,.1],aR:[-.2,.1],hy:-.15,expr:'focus'});
   return{p:mv([x-.55,1.6,z-3.1],[x-.35,1.62,z-2.3],ss(0,1,u)),l:[x+.10,1.58,z+1.3],fov:42,fo:mix(4.3,3.5,u),ap:.9,cw:1,ov(g){}}}},
 {a:13.90,b:15.60,f(u,t,s){const q=mix(-.30,.07,eo(u*.9));duel(q,t,{extra:false});show('bel','val');return{...camF(u),sat:.86,cool:.35,ov(g){replay(g,t,'CAMERA 1 · FRONT',H);stamp(g,W/2,470,'NO CONTACT SEEN',cl((s-14.6)/.2),'#33363f',-.03,74);}}}},
 {a:15.60,b:18.50,f(u,t,s){const yel=s>16.72;if(!yel){const v=(s-15.6)/1.12;show('ref','x0','x2');ball.visible=false;const x=2,z=19;const c=Math.sin(cl(v*1.6)*3.14*2);F.ref.pose({...F.ref.idle(t),x,z,ry:Math.PI,aL:[-1.25,mix(.9,-.25,ss(.05,.45,v))],aR:[-1.25,mix(.9,-.25,ss(.05,.45,v))],expr:'angry',blink:false});
     F.x0.pose({...F.x0.idle(t),x:x+1.5,z:z+1.5,ry:Math.PI+.5,aL:[-2.2,.2],aR:[-2.2,.2],expr:'shock'});F.x2.pose({...F.x2.idle(t),x:x-1.6,z:z+1.9,ry:Math.PI-.5,aL:[-1.3,.6],aR:[-1.3,.6],expr:'angry'});
     return{p:mv([x+.5,1.0,z-4.2],[x+.15,1.25,z-3.3],eo(v)),l:[x,1.42,z],fov:42,fo:3.6,ap:1.0,cw:1,ov(g){stamp(g,W/2,420,'PENALTY CANCELLED',cl((s-15.98)/.2),'#33363f',-.05,86);}}}
   const v=(s-16.72)/1.78;show('bel','ref');ball.visible=false;const x=-1,z=10.5;const up=ss(.02,.2,v);hand.y.visible=true;
   F.bel.pose({...F.bel.idle(t),x:x+.55,z,ry:Math.PI-.3,y:-.47,lL:-1.45,lR:-1.5,spread:.16,aL:[-1.25+.12*Math.sin(t*7),.75],aR:[-1.25-.12*Math.sin(t*7),.75],hp:-.22,hy:-.45,expr:v>.25?'shock':'angry',look:[.6,-.4],blink:false});
   F.ref.pose({...F.ref.idle(t),x:x-.55,z:z+.55,ry:Math.PI+.32,aL:[mix(-.4,-2.95,up),.03],aR:[.05,.08],expr:'angry',hy:-.15,hp:.14,blink:false});
   return{p:mv([x+.25,1.02,z-3.7],[x+.1,1.15,z-3.05],ss(0,1,v)),l:mv([x-.02,1.28,z+.3],[x-.02,1.32,z+.3],v),fov:46,fo:3.5,ap:1.0,cw:1,ov(g){stamp(g,W/2,310,'DIVE',cl((s-17.76)/.18),'#e6a800',-.05,128,'#2a1a08');}}}},
 {a:18.50,b:21.42,f(u,t,s){show('bel','ref');ball.visible=false;const x=-1,z=10.5;const m=ss(20.1,20.66,s),red=s>20.66;
   F.ref.pose({...F.ref.idle(t),x:x-.42,z:z+.5,ry:Math.PI+.1,aL:[mix(-.35,-2.95,ss(20.42,20.74,s)),.02],aR:[.05,.08],expr:'angry',blink:false});hand.r.visible=red;
   const h=ss(20.75,21.2,s);F.bel.pose({...F.bel.idle(t),x:x+.62,z:z+.1,ry:Math.PI-.22,aL:mix2([-.3,.25],[-2.2,.12],h),aR:mix2([-.3,.25],[-2.2,.12],h),hy:-.35,hp:.25*h,expr:s<19.6?'angry':'shock',blink:false});
   // zwei Gelbe schweben vor der Kamera und werden zur Roten
   const C=[x+.1,1.62,z-1.2];free[0].visible=s>18.56&&!red;free[1].visible=s>19.62&&!red;const a=eo((s-18.56)/.35),b=eo((s-19.62)/.35);
   free[0].position.set(mix(C[0]+2,C[0]+mix(.27,0,m),a),C[1]+.02*Math.sin(t*3),C[2]);free[0].rotation.set(0,mix(3,.12,a)+m*6.28,mix(.5,.12,a)*(1-m));free[1].position.set(mix(C[0]-2,C[0]-mix(.27,0,m),b),C[1]+.02*Math.cos(t*3),C[2]-.03);free[1].rotation.set(0,mix(-3,-.12,b)-m*6.28,-mix(.5,.12,b)*(1-m));free[0].scale.setScalar(1.35);free[1].scale.setScalar(1.35);
   const k=ss(20.5,21.3,s);return{p:mv([x+.1,1.45,z-3.3],[x+.05,1.35,z-3.75],k),l:mv([x+.1,1.5,z],[x+.08,1.55,z],k),fov:44,fo:mix(2.25,3.9,ss(20.3,20.75,s)),ap:mix(.8,1.0,k),cw:1,sh:red?s-20.72:-1,flash:.5*Math.exp(-Math.pow((s-20.70)/.06,2)),ov(g){if(!red){for(const[q,X,T]of[[s-18.8,300,"74'"],[s-19.85,780,"88'"]])if(q>0)at(g,T==="74'"?745-0*X:335,960,0,0,()=>{});if(s>18.8&&m<.2)rich(g,'1st: *74′* dissent',W/2,330,76,{w:700,a:cl((s-18.8)*6)*(1-m*5)});if(s>19.85&&m<.2)rich(g,'2nd: *88′* diving',W/2,430,76,{w:700,a:cl((s-19.85)*6)*(1-m*5)});}else stamp(g,W/2,390,'SENT OFF!',cl((s-20.72)/.18),'#d3121f',-.06,128);}}}},
 {a:21.42,b:24.64,f(u,t,s){const R=Z.tun;show('bel');ball.visible=false;const v0=1.2,d=(s-21.42)*K*v0,zz=6.2-d;const P=e=>[0,-(e)*v0];const g0=gait(P,t,{t0:21.42*K-1,ph0:.1});const w=R.w(0,0,zz);
   const n=cl((s-23.0)/.9)*10;R.lamps.forEach((m,i)=>{const on=cl((i<5?i*2+1:(9-i)*2)>=0?1:0);const o=9-i;const q=cl((n-o)*3);m.color.set('#ffd9a0').multiplyScalar(mix(2.6,.05,q));});const dark=cl((n-4)/6);
   F.bel.pose({...g0,x:w.x,z:w.z,ry:Math.PI,hp:.34,hy:.05*Math.sin(t*1.5),lean:.10,aL:[g0.aL[0]*.6,.03],aR:[g0.aR[0]*.6,.03],expr:'sad',blink:(t%1.7)<.13});
   return RAUM('tun',{p:R.w(mix(.55,.25,u),mix(.85,1.15,u),zz-mix(4.2,3.1,ss(0,1,u))).toArray(),l:R.w(0,1.28,zz).toArray(),fov:45,fo:mix(4.2,3.1,ss(0,1,u)),ap:.9,ex:mix(1.1,1.02,dark),key:['#ffdcae',mix(1.35,1.15,dark),mix(.5,.35,dark),mix(1.3,1.0,dark)],env:mix(.36,.30,dark),pts:[[...R.w(0,3.0,zz-1.0).toArray(),'#ffc98a',mix(9,1.6,dark)],[...R.w(0,3.0,zz+2.6).toArray(),'#ffc98a',mix(10,.4,dark)],[...R.w(0,1.9,zz+5).toArray(),'#a9bcff',9]],ov(g){if(s<22.5)score(g,W,{...SCO,min:'FT'});else if(s>23.94)stamp(g,W/2,345,'GONE',cl((s-23.94)/.2),'#33363f',-.08,150);else{const c=Math.max(0,10-Math.floor(n+.001));at(g,W/2,330,1,0,()=>{rich(g,`*${c}*`,0,0,210,{stroke:.11});rich(g,'wins in a row',0,145,70,{w:700});});}}})}},
 {a:24.64,b:28.20,f(u,t,s){const sw=ss(25.3,27.15,s);const q=mix(.05,0,cl(u*3));duel(q,t,{extra:false});show('bel','val');const A=camF(1),B=camB(0);const a0=Math.atan2(A.p[0]-CX,A.p[2]-CZ),a1=Math.atan2(B.p[0]-CX,B.p[2]-CZ);let d=a1-a0;while(d>0)d-=6.283;while(d<-6.283)d+=6.283;const an=a0+d*sw,rA=Math.hypot(A.p[0]-CX,A.p[2]-CZ),rB=Math.hypot(B.p[0]-CX,B.p[2]-CZ),rr0=mix(rA,rB,sw);
   const push=ss(27.1,28.2,s);return{p:mv([CX+Math.sin(an)*rr0,mix(1.2,1.05,sw)+.35*Math.sin(sw*3.14),CZ+Math.cos(an)*rr0],camB(1).p,push*.6),l:mv(A.l,B.l,sw),fov:mix(36,34,sw),fo:mix(rA,rB,sw)*.99,ap:.6,sat:mix(.86,1.1,sw),cool:.3*(1-sw),ov(g){replay(g,t,sw<.5?'CAMERA 1 · FRONT':'CAMERA 2 · BEHIND',H,sw<.5?'#e5322d':'#ffc93c');}}}},
 {a:28.20,b:30.26,f(u,t,s){const q=mix(-.05,.05,u);duel(q,t,{extra:false});show('bel','val');const k=ss(0,.8,u);const on=ss(28.95,29.3,s);ring.visible=on>0;ring.position.set(Pb(q)[0]+.31,.58,Pb(q)[1]+.22);ring.scale.setScalar((1+.06*Math.sin(t*8))*mix(2.2,1,on));ring.material.opacity=on;
   return{p:mv(camB(.6).p,[-.95,.80,14.35],k),l:mv(camB(0).l,[-1.16,.66,12.1],k),fov:34,fo:mix(3.6,2.3,k),ap:.9,ex:1.05,ov(g,h){replay(g,t,'CAMERA 2 · BEHIND',H,'#ffc93c');if(on>0)rich(g,'Contact *here?*',W/2,470,92,{w:700,a:on,max:940});}}}},
 {a:30.26,b:31.82,f(u,t,s){show('ref');ball.visible=false;const x=-30,z=24;mon.visible=true;mon.position.set(x+.95,0,z+.75);mon.rotation.y=Math.PI-.35;setScreen(mon.tex,.52);F.ref.pose({...F.ref.idle(t),x:x-.45,z,ry:Math.PI+.1,aR:[-2.35,.12],aL:[-.15,.1],hy:.30*Math.sin(t*2.2),hr:.08,expr:'focus'});
   return{p:mv([x+.35,1.45,z-4.4],[x+.2,1.5,z-3.6],ss(0,1,u)),l:[x+.06,1.45,z+.2],fov:50,fo:3.9,ap:.8,cw:1,ov(g){rich(g,'Camera 1: *shown*',W/2,330,80,{w:700,a:cl((s-30.3)*8),key:'#7ee08a'});rich(g,'Camera 2: *not shown*',W/2,435,80,{w:700,a:cl((s-30.95)*8),key:'#ff5a4f'});}}}},
 {a:31.82,b:36.02,f(u,t,s){const R=Z.kom;show('j1','j2','j3');ball.visible=false;const h1=33.14,h2=34.96;const pz=-.06,w=(x)=>R.w(x,1.056,pz);const s1=ss(33.66,34.0,s),s2=ss(33.72,34.2,s);R.p1.position.set(mix(-.22,1.5,s1)+.0,1.058,pz);R.p1.rotation.y=.04+.5*s1;R.p2.position.set(mix(-1.5,-.22,s2),1.060,pz);R.p2.rotation.y=mix(-.5,-.05,s2);R.p1.visible=s<34.1;R.p2.visible=s>33.7;R.p1.userData.s.visible=s>h1;R.p2.userData.s.visible=s>h2;
   const H0=.27;const hit=(h)=>{const a=s-h;return a<-.16?1:a<0?1-Math.pow((a+.16)/.16,2):a<.14?0:ss(.14,.45,a)};const y=Math.min(s<33.9?hit(h1):1,s>33.9?hit(h2):1);R.st.visible=true;R.st.position.set(-.20-.07*y,1.07+H0*y,pz+.02+.12*y);R.st.rotation.set(-.25*y,.16,0);
   const mid=R.w(0,0,.66);F.j2.pose({...F.j2.idle(t),x:mid.x+.27,z:mid.z,y:.12,ry:Math.PI+.10,lean:.32-.12*y,hp:.10,aL:[-.9,.12],aR:[-1.2,0],expr:'angry',blink:false});const c=R.w(-.20-.07*y,1.07+H0*y+.36,pz+.02+.12*y);aimLimb(F.j2,'aR',c,1);
   [['j1',1.15,.25],['j3',-1.15,-.25]].forEach(([n,x,r],i)=>{const p=R.w(x,0,.8);F[n].pose({...F[n].idle(t+i*2),x:p.x,z:p.z,y:.08,ry:Math.PI-r,aL:[-1.0,.05],aR:[-1.0,.05],hy:.2*Math.sin(t*1.6+i*2),hp:.1,expr:'neutral'});});
   const im=Math.max(s>h1?Math.exp(-(s-h1)*9):0,s>h2?1.6*Math.exp(-(s-h2)*8):0);const k=ss(33.9,35.0,s);return RAUM('kom',{p:R.w(mix(-.35,.25,u),mix(2.22,2.05,k)+.03*im*Math.sin(t*90),mix(-2.55,-2.05,k)).toArray(),l:R.w(0,mix(1.28,1.24,k),.15).toArray(),fov:45,fo:mix(2.75,2.3,k),ap:.55,ex:1.06,key:['#ffe6c8',1.55,.45,.6],env:.34,pts:[[...R.w(-1.05,1.45,-.75).toArray(),'#ffc27a',1.5],[...R.w(1.05,1.45,-.75).toArray(),'#ffc27a',1.5],[...R.w(0,3.2,-.6).toArray(),'#ffd0a0',6]],ov(g){if(s>h1&&s<33.75)stamp(g,W/2,360,'REJECTED',cl((s-h1)/.16),'#c4121f',-.06,120);if(s>h2)stamp(g,W/2,360,'REJECTED AGAIN',cl((s-h2)/.16),'#c4121f',.05,104);else if(s>33.8)rich(g,'Appeal *No. 2*',W/2,360,104,{w:700,a:cl((s-33.8)*6)});else if(s<h1)rich(g,'Appeal *No. 1*',W/2,360,104,{w:700,a:cl((s-32.05)*6)});}})}},
 {a:36.02,b:37.70,f(u,t,s){const R=Z.kom;show('j1','j2','j3');ball.visible=false;R.p1.visible=false;R.st.visible=true;R.st.position.set(.55,1.06,-.1);R.st.rotation.set(0,.4,0);R.p2.visible=true;R.p2.position.set(-.22,1.06,-.06);R.p2.userData.s.visible=true;const m=R.w(0,0,.72);F.j2.pose({...F.j2.idle(t),x:m.x,z:m.z,y:.10,ry:Math.PI-.05,lean:.08,aL:[-.95,.05],aR:[mix(-1,-2.55,ss(.1,.35,u))+.12*Math.sin(t*9),.18],hy:.1*Math.sin(t*2.4),expr:talk(t,'neutral'),blink:(t%1.9)<.1});[['j1',1.12,.3],['j3',-1.12,-.3]].forEach(([n,x,r],i)=>{const p=R.w(x,0,.9);F[n].pose({...F[n].idle(t+i*2),x:p.x,z:p.z,y:.08,ry:Math.PI-r,aL:[-1.0,.05],aR:[-1.0,.05],hy:(i?1:-1)*.35,hp:.12*Math.sin(t*6),expr:'neutral'});});
   return RAUM('kom',{p:R.w(mix(.55,.3,u),1.55,mix(-2.25,-1.75,ss(0,1,u))).toArray(),l:R.w(0,1.72,.7).toArray(),fov:42,fo:mix(2.95,2.5,u),ap:1.1,ex:1.06,key:['#ffe6c8',1.55,.45,.6],env:.34,pts:[[...R.w(-1.05,1.45,-.75).toArray(),'#ffc27a',1.3],[...R.w(1.05,1.45,-.75).toArray(),'#ffc27a',1.3],[...R.w(0,3.2,-.6).toArray(),'#ffd0a0',6]],ov(g){rich(g,s>36.3?'*Why?*':'',W/2,360,170,{w:700,a:cl((s-36.1)*8)*cl((37.6-s)*8)});}})}},
 {a:37.70,b:39.88,f(u,t,s){const q=mix(-.10,.62,u);duel(q,t,{extra:false});show('bel','val');return{p:mv([-5.3,.95,11.6],[-5.0,.8,10.4],u),l:mv([-1.3,1.05,12.0],[-1.3,.95,9.3],u),fov:50,fo:3.9,ap:.9,ov(g){rich(g,'contact',W/2-255,330,104,{w:700,a:cl((s-37.8)*8)});if(s>38.3)at(g,W/2,334,pop(cl((s-38.28)/.35))||.01,0,()=>rich(g,'*≠*',0,0,150,{key:'#ff5a4f'}));rich(g,'foul',W/2+200,330,104,{w:700,a:cl((s-38.4)*8)});}}}},
 {a:39.88,b:43.16,f(u,t,s){const R=Z.pk;show('co','bel');ball.visible=false;const pan=ss(41.18,41.62,s);const c=R.w(.95,0,.34),b=R.w(-.95,0,.42);
   F.co.pose({...F.co.idle(t),x:c.x,z:c.z,ry:Math.PI+.10+.35*pan,aL:[-1.35+.35*Math.sin(t*7),.25],aR:[mix(-.85,-1.5,pan),mix(.08,.55,pan)],lean:.08,hy:.15*Math.sin(t*2.3)+.3*pan,hr:.05*Math.sin(t*3),expr:talk(t,'angry'),blink:(t%2.1)<.1});
   const q=s-41.54,y=q<-.3?3.4:q<0?3.4*(1-Math.pow((q+.3)/.3,2)):.10*Math.abs(Math.sin(q*16))*Math.exp(-q*9);R.bars.visible=s>41.2;const bp=[-.95,y,-.14];R.bars.position.set(...bp);
   const g0=ss(41.75,42.15,s);F.bel.pose({...F.bel.idle(t),x:b.x,z:b.z-.05,ry:Math.PI,aL:[-.1,.05],aR:[-.1,.05],hp:.10,hy:.18*Math.sin(t*1.8),expr:q<.0?'focus':q<.35?'shock':'sad',y:q>0&&q<.3?.12*Math.sin(q/.3*3.14):0,blink:(t%1.6)<.12});if(g0>0){aimLimb(F.bel,'aL',R.w(-.95+.45,1.2,-.16),g0);aimLimb(F.bel,'aR',R.w(-.95-.45,1.2,-.16),g0);}
   R.fl.forEach(o=>o.visible=false);const fl=[40.05,40.5,40.95,41.9,42.5].reduce((a,x)=>a+(s>x?Math.exp(-(s-x)*16):0),0);const sh=q>0&&q<.35?Math.sin(q*80)*.04*(1-q/.35):0;
   return RAUM('pk',{p:R.w(mix(.75,-.93,pan),mix(1.52,1.45,pan)+sh,mix(-2.55,-3.0,pan)+.35*ss(41.7,43.1,s)).toArray(),l:R.w(mix(.95,-.95,pan),mix(1.45,1.35,pan),.3).toArray(),fov:42,fo:mix(2.9,3.3,pan),ap:.9,ex:1.0+.06*fl,key:['#fff0dc',2.1+.8*fl,.6,.8],env:.40,pts:[[...R.w(1.8,2.9,-.9).toArray(),'#ffe2ba',6],[...R.w(-1.8,2.9,-.9).toArray(),'#ffe2ba',6],[...R.w(0,1.4,-3).toArray(),'#e8f0ff',12*fl]],ov(g){if(pan<.5)tag(g,h_.co,'Mourinho');else if(s>41.95)rich(g,'“…in jail, and *not guilty*”',W/2,370,78,{w:700,max:1040,a:cl((s-41.95)*6)});},tags:[['co','']]})}},
 {a:43.16,b:46.44,f(u,t,s){const R=Z.tun;show('bel');ball.visible=false;const w=R.w(0,0,4);R.lamps.forEach(m=>m.color.set('#ffd9a0').multiplyScalar(2.4));const d=ss(45.5,45.8,s);const k=ss(0,1,u);
   F.bel.pose({...F.bel.idle(t),x:w.x,z:w.z,ry:Math.PI+.12,hp:mix(-.02,.06,d),hy:.08*Math.sin(t*2.6)-.1,hr:.03*Math.sin(t*3.1),aL:[-.2,.08],aR:[mix(-1.25,-.42,d)+.10*Math.sin(t*8),mix(.35,-.03,d)],lean:.06,expr:s<43.95?'focus':talk(t,'focus'),blink:(t%1.9)<.1});
   return RAUM('tun',{p:R.w(mix(-.5,-.2,k),mix(1.45,1.5,k),4-mix(3.1,2.25,k)).toArray(),l:R.w(0,mix(1.42,1.50,k),4).toArray(),fov:42,fo:mix(2.95,2.1,k),ap:1.1,ex:1.1,key:['#ffe2bd',1.9,.6,1.3],env:.38,pts:[[...R.w(0,3.0,2.8).toArray(),'#ffc98a',8],[...R.w(0,3.0,6.5).toArray(),'#ffc98a',10],[...R.w(0,1.9,9).toArray(),'#a9bcff',9]],ov(g){const q=cl((s-44.0)/.3);if(q>0)at(g,W/2,345,pop(q)||.01,0,()=>{rich(g,`*${Math.round(100*cl((s-44)/.75))}%*`,0,0,210,{stroke:.11});rich(g,'sure there was contact',0,145,70,{w:700});});}})}},
 {a:46.44,b:48.62,f(u,t,s){const q=mix(-.03,.13,u);duel(q,t,{extra:false});show('bel','val');const a=mix(2.55,3.75,ss(0,1,u));const rr1=mix(4.3,3.7,u);return{p:[CX+.3+Math.sin(a)*rr1,mix(.95,1.25,u),CZ+Math.cos(a)*rr1],l:[CX+.25,1.38,CZ],fov:46,fo:mix(4.2,3.6,u),ap:.8,ov(g){const card=(x,T,c,k,tt)=>{if(k<=0)return;at(g,x,330,(pop(k)||.01)*(1+.12*Math.exp(-Math.pow((s-tt)/.14,2))),x<W/2?-.05:.05,()=>{g.fillStyle=c;g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=26;rr(g,-215,-105,430,210,30);g.fill();g.shadowColor='transparent';g.lineWidth=12;g.strokeStyle='#fff';g.stroke();g.fillStyle='#fff';g.font=FN(700,112);g.textAlign='center';g.textBaseline='middle';g.fillText(T,0,8);});};card(290,'FOUL','#1e8a4c',cl((s-47.05)/.35),47.3);card(790,'DIVE','#d3121f',cl((s-47.78)/.35),48.05);if(s>47.7)rich(g,'or',W/2,330,80,{a:cl((s-47.7)*9),w:700});}}}},
 {a:48.62,b:DUR/K+.02,f(u,t,s){const E=DUR/K,q=s-E;const loopT=t-DUR;hook(q,loopT);const h=HC(0),k=ss(0,1,u);return{...h,p:mv([-1.6,1.1,9.2],h.p,k),l:mv([.1,1.35,14],h.l,k),fo:mix(5.0,h.fo,k),cb:1,camT:loopT,ov(g){const o=cl((E-.06-s)/.1);if(u<.55)rich(g,'Foul or *dive?*',W/2,330,120,{w:700,a:cl((.5-u)*10)});}}}},
];
window.CUTS=SH.map(s=>s.a);
// Untertitel [Start, Ende, Text] mit *Schlüsselwort*
const CAP=[[3.36,4.5,'*Jude Bellingham.*'],[4.6,5.44,'Real Madrid,'],[5.5,7.14,'losing *2–1* to Alavés,'],[7.18,8.14,'final *minutes.*'],[8.2,9.52,'He goes *down* in the box.'],[9.6,10.5,'*PENALTY!*'],[10.58,11.2,'But then,'],[11.26,13.0,'*VAR* calls the referee over.'],[13.06,13.6,'They show him'],[13.62,14.5,'the *FRONT* angle.'],[14.55,15.5,'*No* contact.'],[15.62,16.7,'Penalty *cancelled!*'],[16.78,18.48,'Yellow card, for *DIVING!*'],[18.52,19.4,'And he was *already*'],[19.42,20.2,'on a *yellow…*'],[20.26,21.38,'so he’s *OFF!*'],[21.44,22.45,'Madrid *lose.*'],[22.5,23.9,'*Ten* wins in a row…'],[23.95,24.6,'*gone.*'],[24.7,26.85,'But then, *another angle* shows up.'],[26.9,28.18,'From *BEHIND.*'],[28.22,30.24,'Madrid say it’s *thigh* against thigh.'],[30.28,30.95,'And the referee'],[30.98,31.78,'*never saw it.*'],[31.84,33.05,'So they *appeal.*'],[33.1,33.7,'*Rejected.*'],[33.72,34.86,'They appeal *again.*'],[34.92,36.0,'*REJECTED!*'],[36.7,37.75,'Because *even with*'],[37.78,38.25,'*contact…*'],[38.28,39.85,'it can still be a *dive.*'],[39.92,41.08,'*Mourinho* compared it'],[41.1,41.82,'to sitting in *jail*'],[41.84,43.14,'when you’re *not guilty.*'],[43.2,43.95,'Bellingham?'],[44.0,45.38,'*One hundred percent* sure'],[45.42,46.42,'he was *touched.*'],[46.48,47.0,'So…'],[47.06,48.6,'*foul,* or *dive?*'],[48.66,49.8,'Because *either way…*']];
let h_={};
const LK0=S.licht.map(l=>({c:l.color.clone(),i:l.intensity})),ENV0=scene.environmentIntensity,V0=post.mOut.uniforms.vig.value;
window.draw=function(T,raw){const s=T/K,t=T;
  for(const k in Z)Z[k].G.visible=false;for(const o of[mon,ring,spr,hand.y,hand.r,...free])o.visible=false;
  const sh=SH.find(q=>s>=q.a&&s<q.b)||SH.at(-1);const u=(s-sh.a)/(sh.b-sh.a);const c=sh.f(u,t,s);const ct=c.camT??t;
  const n=(a,f)=>Math.sin(ct*f+a)*.5+Math.sin(ct*f*2.3+a*3)*.25;const am=.012*(c.am||1);
  cam.position.set(c.p[0]+n(1,1.7)*am,c.p[1]+n(2,1.9)*am,c.p[2]+n(3,1.5)*am);cam.fov=c.fov;cam.lookAt(c.l[0]+n(4,1.3)*am,c.l[1]+n(5,1.6)*am,c.l[2]);
  if(c.sh>0&&c.sh<.3)cam.position.y+=Math.sin(c.sh*75)*.035*(1-c.sh/.3);
  cam.updateProjectionMatrix();cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();if(ring.visible)ring.quaternion.copy(cam.quaternion);
  const room=c.room;S.all.visible=!room;S.parts.visible=!room;if(room)Z[room].G.visible=true;
  S.licht.forEach((l,i)=>{l.color.copy(LK0[i].c);l.intensity=LK0[i].i;if(c.key){l.intensity=c.key[i+1];if(i===0)l.color.set(c.key[0]);}});scene.environmentIntensity=c.env??ENV0;
  PL.forEach((l,i)=>{const p=c.pts?.[i];l.intensity=p?p[4]:0;if(p){l.position.set(p[0],p[1],p[2]);l.color.set(p[3]);}});
  S.crowdU.blue.value=c.cb||0;S.crowdU.white.value=c.cb||0;if(c.cw)S.crowdU.white.value=.55;S.update(ct);
  if(c.wide)S.focusSun(-2,16,30);else S.focusSun(c.l[0],c.l[2],room?7:11);
  const d=new THREE.Vector3();cam.getWorldDirection(d);const gd=Math.min(c.fo,4.2);S.grass.position.set(cam.position.x+d.x*gd,0,cam.position.z+d.z*gd);S.grass.visible=cam.position.y<5;
  setDust(cam.position,ct);for(const f of Object.values(F))f.root.updateMatrixWorld(true);
  U.sunV.value.copy(U.sunW.value).transformDirection(cam.matrixWorldInverse);S.near.visible=S.grass.visible;S.near.position.set(Math.round((cam.position.x+d.x*gd)*8)/8,0,Math.round((cam.position.z+d.z*gd)*8)/8);
  post.render(scene,cam,{den:c.den??.0028,beam:c.beam??.42,focus:c.fo,ap:c.ap,cool:c.cool||0,sat:(c.sat||1.14)*1.1,t:((ct%7)+7)%7,ex:(c.ex||1)*.82,flash:c.flash||0});
  g2.drawImage(gl,0,0);if(raw)return;
  const prj=(p)=>{const q=p.clone().project(cam);return[(q.x*.5+.5)*W,(-q.y*.5+.5)*H,q.z]};
  h_=Object.fromEntries((c.tags||[]).map(([k])=>[k,prj(F[k].head.localToWorld(new THREE.Vector3(0,.78,0)))]));
  g2.save();c.ov?.(g2,h_);for(const[k,nm]of c.tags||[])if(nm)tag(g2,h_[k],nm);if(s>3.3)caption(g2,CAP,s,W);g2.restore();
};
window.lineup=function(names,ex){draw(5/1.06*0+4.0,true);show(...names);ball.visible=false;spr.visible=false;names.forEach((n,i)=>F[n].pose({x:(i-(names.length-1)/2)*-1.25,z:30,ry:Math.PI+(i%2?.35:-.2),...F[n].run(i*1.3,.4),expr:ex[i]||'neutral'}));
  cam.position.set(0,1.3,30-3.6-names.length*1.1);cam.fov=48;cam.lookAt(0,1.0,30);cam.updateProjectionMatrix();cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();S.focusSun(0,30,8);S.grass.position.set(0,0,28.5);post.render(scene,cam,{focus:3.1+names.length*.75,ap:.8,ex:.82,den:.003});g2.drawImage(gl,0,0);};
window.dbg={S,F,scene,Z};window.ready=true;
