import * as THREE from 'three';
import { Figur, DIM, canvasTex, rbox, plain, cloth, rng } from './figuren.js';
import { buildStadium, ballTexture, LAMPS } from './stadion.js';
import { Post } from './post.js';
import { overlay } from './overlay.js';
import { U, kino } from './kino.js';
import { gait, mixPose, aimLimb, shot, warp } from './bewegung.js';
const W=1080,H=1920,K=1/1.06; // Stimme 6 % schneller
export const DUR=window.DUR=46.1;
const gl=document.createElement('canvas');gl.width=W;gl.height=H;
const R=new THREE.WebGLRenderer({canvas:gl,antialias:false,preserveDrawingBuffer:true});R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.NoToneMapping;R.outputColorSpace=THREE.LinearSRGBColorSpace;
const out=document.getElementById('c');out.width=W;out.height=H;const g2=out.getContext('2d',{willReadFrequently:true});
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,W/H,.08,700);
const S=buildStadium(R,scene),post=new Post(R,W,H,LAMPS.slice(0,12).map(p=>new THREE.Vector3(...p)),S.parts,S.partM);console.log('Lampen',LAMPS.length,'Fans',S.crowdN);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,v3=(a)=>new THREE.Vector3(...a),mv=(a,b,k)=>a.map((q,i)=>mix(q,b[i],k));
const eo=x=>1-Math.pow(1-cl(x),3);

// ---- Figuren
const BLUE={shirt:'#1b45b0',shorts:'#1c47b2',sock:'#1b45b0',trim:'#d3202c'},WHT={shirt:'#f3f1ea',shorts:'#f3f1ea',sock:'#f3f1ea',trim:'#6f7a3a'};
const F={
  mat:new Figur({...BLUE,num:'20',hair:'#6b4220',style:'spike',seed:3,dyn:true,skin:'#e2a47a'}),
  pas:new Figur({...BLUE,num:'15',hair:'#3a2415',style:'side',seed:5,skin:'#dc9c70',shoe:'#e8482f'}),
  gva:new Figur({...BLUE,hair:'#7a4a25',style:'side',seed:8,beard:true,skin:'#e0a276',shoe:'#f2d13a'}),
  per:new Figur({...BLUE,hair:'#2b1a10',style:'spike',seed:11,beard:true,skin:'#e4ad84',shoe:'#3adf9a'}),
  cap:new Figur({...BLUE,num:'10',hair:'#c9994f',style:'long',seed:14,skin:'#e5ab82'}),
  vei:new Figur({...WHT,hair:'#1a110c',style:'spike',seed:21,skin:'#7a4a2e',shoe:'#ff7a2f'}),
  d2:new Figur({...WHT,hair:'#26170e',style:'side',seed:23,skin:'#d79d72',beard:true,shoe:'#48c0ff'}),
  d3:new Figur({...WHT,hair:'#3b2413',style:'spike',seed:25,skin:'#e3ab80',shoe:'#e94fa0'}),
  d4:new Figur({...WHT,hair:'#130d0a',style:'buzz',seed:27,skin:'#5b3521',shoe:'#f2f2f2'}),
  gk:new Figur({shirt:'#f28a1c',shorts:'#d9730f',sock:'#f28a1c',trim:'#3a2a18',long:false,hair:'#22150d',style:'side',seed:31,skin:'#dfa67b',beard:true}),
  ref:new Figur({shirt:'#17181d',shorts:'#17181d',sock:'#17181d',trim:'#f2d13a',hair:'#8a6a45',style:'side',seed:33,skin:'#e3a981',shoe:'#22232a'}),
  o1:new Figur({shirt:'#23407e',shorts:'#1d356a',trim:'#1a2f5e',suit:true,tie:'#c3202c',long:true,hair:'#8d8781',style:'side',seed:37,skin:'#dfa47c',shoe:'#3a2216'}),
  o2:new Figur({shirt:'#3a3d46',shorts:'#30333b',trim:'#2a2c33',suit:true,tie:'#2c7a68',long:true,hair:'#2a1d14',style:'side',seed:39,skin:'#c98d62',shoe:'#1c1512'}),
};
// weitere Feldspieler für die TV-Totale
const EX=[];for(let i=0;i<11;i++){const b=i%2===0,f=F['x'+i]=new Figur({...(b?BLUE:WHT),hair:['#2a1a10','#5a3820','#15100c','#8a5a2c'][i%4],style:['side','spike','buzz','side'][i%4],seed:50+i,skin:['#e2a47a','#7a4a2e','#d79d72','#c98d62'][(i*3)%4],shoe:['#f2f2f2','#ff7a2f','#48c0ff','#f2d13a'][i%4]});EX.push('x'+i);}
for(const f of Object.values(F)){scene.add(f.root);f.root.visible=false;}
const show=(...n)=>{for(const k in F)F[k].root.visible=n.includes(k)};
const BR=.155;const ball=new THREE.Mesh(new THREE.SphereGeometry(BR,40,28),new THREE.MeshStandardMaterial({map:ballTexture(),roughness:.38}));ball.castShadow=true;scene.add(ball);

// ---- Requisiten
const props={};
{ // Ball mit Sensor
  const G=props.chip=new THREE.Group(),r=.62,m=ball.material.clone();m.side=THREE.DoubleSide;const a0=1.15,a1=2.0,t0=1.12,t1=1.92;
  const sph=(p0,pl,th0,tl)=>new THREE.SphereGeometry(r,48,40,p0,pl,th0,tl);
  // Kugel mit Fenster: vier Teilstücke
  const fix=(g,p0,pl,th0,tl)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(p0+u.getX(i)*pl)/6.2832,1-(th0+(1-u.getY(i))*tl)/3.14159);return g};
  for(const q of[[0,6.2832,0,t0],[0,6.2832,t1,Math.PI-t1],[a1,6.2832-(a1-a0),t0,t1-t0]]){const s=new THREE.Mesh(fix(sph(...q),...q),m);s.castShadow=true;G.add(s);}
  const q=[a0,a1-a0,t0,t1-t0];const lid=props.lid=new THREE.Mesh(fix(sph(...q),...q),m);lid.castShadow=true;G.add(lid);
  const n=new THREE.Vector3().setFromSphericalCoords(1,(t0+t1)/2,0);const pc=(a0+a1)/2;n.set(-Math.cos(pc)*Math.sin((t0+t1)/2),Math.cos((t0+t1)/2),Math.sin(pc)*Math.sin((t0+t1)/2));props.lidN=n;
  const inner=new THREE.Mesh(new THREE.SphereGeometry(r*.86,40,28),plain('#23252d',.8));G.add(inner);
  const chip=new THREE.Group();chip.position.copy(n).multiplyScalar(r*.88);chip.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),n);G.add(chip);
  const brd=new THREE.Mesh(rbox(.34,.34,.03,.012),plain('#0d5a40',.45));chip.add(brd);
  const gold=new THREE.MeshStandardMaterial({color:'#e8b84a',metalness:.7,roughness:.3});const core=new THREE.Mesh(rbox(.14,.14,.045,.012),plain('#14161c',.35));core.position.z=.022;chip.add(core);
  for(let i=0;i<5;i++)for(const[s,h]of[[1,0],[-1,0],[1,1],[-1,1]]){const p=new THREE.Mesh(new THREE.BoxGeometry(h?.012:.05,h?.05:.012,.008),gold);const o=(i-2)*.027;p.position.set(h?o:s*.092,h?s*.092:o,.019);chip.add(p);}
  props.led=new THREE.MeshBasicMaterial({color:new THREE.Color(0,3,5)});const led=new THREE.Mesh(rbox(.05,.05,.02,.006),props.led);led.position.z=.045;chip.add(led);
  const tr=new THREE.MeshBasicMaterial({color:new THREE.Color(.1,1.3,1.0)});props.tr=tr;for(let i=0;i<8;i++){const a=i*.785+.39,p=new THREE.Mesh(new THREE.BoxGeometry(.045,.004,.004),tr);p.position.set(Math.cos(a)*.145,Math.sin(a)*.145,.018);p.rotation.z=a;chip.add(p);}
  props.rings=[];for(let i=0;i<4;i++){const rr=new THREE.Mesh(new THREE.RingGeometry(.97,1,72),new THREE.MeshBasicMaterial({color:new THREE.Color(.3,2.4,3.2),transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));chip.add(rr);props.rings.push(rr);}
  props.pl=new THREE.PointLight('#39d8ff',3,2.2);props.pl.position.z=.2;chip.add(props.pl);
  scene.add(G);
}
{ // Monitor am Spielfeldrand
  const G=props.mon=new THREE.Group();const b=plain('#1c1d22',.5);const add=(g,m,x,y,z)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.castShadow=true;G.add(q);return q};
  add(rbox(1.15,.75,.12,.03),b,0,1.42,0);add(rbox(.12,1.1,.12,.02),b,0,.55,-.02);add(rbox(.8,.08,.5,.02),b,0,.04,0);add(rbox(1.25,.05,.5,.02),plain('#c5202c'),0,1.86,.12);
  props.monC=document.createElement('canvas');props.monC.width=512;props.monC.height=320;props.monT=new THREE.CanvasTexture(props.monC);props.monT.colorSpace=THREE.SRGBColorSpace;
  const s=add(new THREE.PlaneGeometry(1.03,.63),new THREE.MeshBasicMaterial({map:props.monT,color:new THREE.Color(1.25,1.25,1.25)}),0,1.42,.064);s.castShadow=false;scene.add(G);
}
{ // Interview
  const G=props.wall=new THREE.Group();const t=canvasTex(1024,768,(g,w,h)=>{g.fillStyle='#e9eef8';g.fillRect(0,0,w,h);const c=['#1b45b0','#d3202c'];for(let i=0;i<6;i++)for(let j=0;j<5;j++){g.fillStyle=c[(i+j)%2];g.globalAlpha=.9;const x=i*175+(j%2)*70+30,y=j*155+45;g.beginPath();g.roundRect(x,y,96,34,17);g.fill();g.globalAlpha=1;g.fillStyle='#fff';g.font='700 21px Lora,serif';g.textAlign='center';g.fillText((i+j)%2?'2 – 1':'ROUND 32',x+48,y+24);}});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(4.6,3.4),new THREE.MeshStandardMaterial({map:t,roughness:.7}));m.position.set(0,1.7,-1.3);m.receiveShadow=true;G.add(m);
  const mic=props.mic=new THREE.Group();const c=new THREE.Mesh(new THREE.CylinderGeometry(.035,.028,.34,14),plain('#1b1c20',.4));const hd=new THREE.Mesh(new THREE.SphereGeometry(.075,20,14),plain('#2c2d33',.95));hd.position.y=.2;const cube=new THREE.Mesh(rbox(.13,.12,.13,.02),plain('#e0a020',.5));cube.position.y=.07;const hnd=new THREE.Mesh(rbox(.17,.17,.19,.045),plain('#d79d72'));hnd.position.y=-.12;const arm=new THREE.Mesh(rbox(.2,.2,.9,.05),cloth('#5a4636'));arm.position.set(0,-.18,.5);arm.rotation.x=.12;mic.add(c,hd,cube,hnd,arm);mic.traverse(o=>o.castShadow=true);G.add(mic);scene.add(G);
}
{ // Tablet
  const G=props.tab=new THREE.Group();G.add(new THREE.Mesh(rbox(.5,.36,.035,.02),plain('#15161b',.4)));const s=new THREE.Mesh(new THREE.PlaneGeometry(.45,.31),new THREE.MeshBasicMaterial({map:props.monT,color:new THREE.Color(1.3,1.3,1.3)}));s.position.z=.019;G.add(s);G.traverse(o=>o.castShadow=true);scene.add(G);
  const p=props.plinth=new THREE.Mesh(rbox(.6,.9,.6,.04),plain('#f1ece2',.5));p.castShadow=p.receiveShadow=true;scene.add(p);
}
// Abseitslinie, Ringe
const lineM=new THREE.MeshBasicMaterial({color:new THREE.Color(2.4,.18,.12),transparent:true,depthWrite:false});const line=new THREE.Mesh(new THREE.PlaneGeometry(1,.11).rotateX(-Math.PI/2).translate(.5,0,0),lineM);
const wallM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{k:{value:1},t:{value:0}},vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 u;uniform float k,t;void main(){float a=(1.-u.y)*.32+.10*step(.92,fract(u.y*9.-t*.6));gl_FragColor=vec4(vec3(1.5,.16,.10),a*k);}`});
const wall=new THREE.Mesh(new THREE.PlaneGeometry(1,2.3).translate(.5,1.15,0),wallM);scene.add(line,wall);
const ring=new THREE.Mesh(new THREE.RingGeometry(.52,.64,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(2.6,.2,.12),transparent:true,depthWrite:false}));scene.add(ring);
const spark=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,uniforms:{k:{value:0},t:{value:0}},vertexShader:`varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 u;uniform float k,t;void main(){float r=length(u),a=atan(u.y,u.x);float s=pow(max(0.,1.-r),3.)*1.2;s+=pow(max(0.,1.-r),2.)*pow(abs(sin(a*4.+t)),30.)*1.4;s+=smoothstep(.05,.0,abs(r-k*.8))*.5*(1.-k);gl_FragColor=vec4(vec3(1.6,1.15,.45)*s,1.)*min(1.,k*6.)*(1.-k*k);}`}));scene.add(spark);
// Staub im Gegenlicht + Konfetti
const rd=rng(77),dN=260,dp=new Float32Array(dN*3);for(let i=0;i<dN*3;i++)dp[i]=rd();
const softT=canvasTex(64,64,(g)=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);});
const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(dN*3),3));const dust=new THREE.Points(dg,new THREE.PointsMaterial({map:softT,size:.035,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:new THREE.Color(1.3,.95,.55),opacity:.55}));dust.frustumCulled=false;scene.add(dust);
function setDust(c,t){const p=dg.attributes.position,s=7;for(let i=0;i<dN;i++){const f=(k,q,sp)=>{let u=dp[i*3+k]*s+sp*t;const b=q-s/2;return b+(((u-b)%s)+s)%s};p.setXYZ(i,f(0,c.x,.12),f(1,c.y,.05),f(2,c.z,.08));}p.needsUpdate=true;}
const cN=520,conf=new THREE.InstancedMesh(new THREE.PlaneGeometry(.07,.045),new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.5}),cN);conf.frustumCulled=false;const cs=[];for(let i=0;i<cN;i++){cs.push([rd()*14-7,rd()*7,rd()*12-6,rd()*9,1+rd()]);conf.setColorAt(i,new THREE.Color(['#d8262f','#ffffff','#2b57c4','#ffd04a'][i&3]));}scene.add(conf);
const O3=new THREE.Object3D();function setConf(cx,cz,t){cs.forEach(([x,y,z,p,s],i)=>{O3.position.set(cx+x+.3*Math.sin(t*2+p),(((y-t*1.3*s)%7)+7)%7,cz+z+.3*Math.cos(t*1.7+p));O3.rotation.set(t*5*s+p,t*3+p,p);O3.updateMatrix();conf.setMatrixAt(i,O3.matrix)});conf.instanceMatrix.needsUpdate=true;}

const sN=260,spr=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.02,0),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.25,transparent:true,opacity:.85}),sN);spr.frustumCulled=false;const sr=[];for(let i=0;i<sN;i++)sr.push([rd()*6.28,rd(),rd(),rd()]);scene.add(spr);const cW=new THREE.Color('#e8f4ff'),cG=new THREE.Color('#5c8a2c'),cE=new THREE.Color('#4a3018');
// Quellen: [Ort, Alter in s, Richtung, Stärke, Wasseranteil]
function spray(src){let i=0;const per=Math.floor(sN/Math.max(1,src.length));for(const[p,age,dir,pw,wet]of src)for(let j=0;j<per;j++,i++){const[a,b,c,e]=sr[i];let s=0;if(age>=0&&age<1.1){const vx=dir[0]*pw*(.4+b)+Math.cos(a)*pw*.45*c,vy=pw*(.5+b*.8),vz=dir[1]*pw*(.4+b)+Math.sin(a)*pw*.45*c;let y=p[1]+vy*age-4.9*age*age;let q=age;if(y<.01){y=.01;q=vy/4.9;}O3.position.set(p[0]+vx*q,y,p[2]+vz*q);s=(.35+e*.9)*(1-age/1.1);}else O3.position.set(0,-5,0);O3.scale.set(s,s*(1+.8*(age<.3?1:0)),s);O3.rotation.set(a+age*9*b,a,0);O3.updateMatrix();spr.setMatrixAt(i,O3.matrix);spr.setColorAt(i,b<wet?cW:(c<.6?cG:cE));}
  for(;i<sN;i++){O3.position.set(0,-5,0);O3.scale.setScalar(0);O3.updateMatrix();spr.setMatrixAt(i,O3.matrix);}O3.scale.setScalar(1);spr.visible=true;spr.instanceMatrix.needsUpdate=true;spr.instanceColor.needsUpdate=true;}
// Flugbahn des Balls als Leuchtspur (macht den Magnus-Effekt sichtbar)
const TN=34,tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(TN*6),3));{const a=new Float32Array(TN*2),I=[];for(let i=0;i<TN;i++){a[i*2]=a[i*2+1]=1-i/(TN-1);if(i<TN-1)I.push(i*2,i*2+1,i*2+2,i*2+2,i*2+1,i*2+3);}tg.setAttribute('a',new THREE.BufferAttribute(a,1));{const e=new Float32Array(TN*2);for(let i=0;i<TN;i++){e[i*2]=-1;e[i*2+1]=1;}tg.setAttribute('e',new THREE.BufferAttribute(e,1));}tg.setIndex(I);}
const trail=new THREE.Mesh(tg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{k:{value:1}},vertexShader:`attribute float a,e;varying float b,c;void main(){b=a;c=e;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:`varying float b,c;uniform float k;void main(){float s=pow(b,1.4)*k*pow(max(0.,1.-c*c),1.5)*smoothstep(1.,.93,b);gl_FragColor=vec4(vec3(1.5,1.15,.55)*s*.75,s);}`}));trail.frustumCulled=false;scene.add(trail);
function setTrail(tau,cp,dt=.022,w=.10,k=1){const p=tg.attributes.position,V=new THREE.Vector3();for(let i=0;i<TN;i++){const a=ballAt(Math.max(.6,tau-i*dt)),b=ballAt(Math.max(.6,tau-i*dt)+.01);const d=b.sub(a);V.copy(cp).sub(a).cross(d).normalize().multiplyScalar(w*(1-i/TN));p.setXYZ(i*2,a.x+V.x,a.y+V.y,a.z+V.z);p.setXYZ(i*2+1,a.x-V.x,a.y-V.y,a.z-V.z);}p.needsUpdate=true;trail.material.uniforms.k.value=k;trail.visible=tau>.62;}
// ---- Der Spielzug (echte Zeit tau). Kontakt am Haar bei tau=2.0
const J=(t,c,w,h)=>{const u=(t-c)/w;return u>-1&&u<1?h*(1-u*u):0};
const HT=DIM.HEADTOP;const HAIR=[.3,HT+.52+.15+BR-.045,10.0];
const KEY=[[.6,[-20,.16,16]],[2.0,HAIR],[2.13,[1.75,HT+.42+.14,8.95]],[2.78,[4.0,1.15,6.55]],[3.12,[2.7,.16,5.5]],[3.38,[1.75,.16,4.75]],[3.78,[-2.3,1.25,-1.55]],[4.3,[-2.3,.16,-1.3]],[9,[-2.25,.16,-1.2]]];
const SPIN=[[4,46,10],[0,0,0],[6,0,8],[30,0,0],[20,0,0],[10,-34,0]];const SEG=[];for(let i=0;i<6;i++){const[a,p]=KEY[i],[b,q]=KEY[i+1];SEG.push([a,b,shot(p,q,b-a,SPIN[i])]);}
// nach dem Tor: Impulsphysik mit Aufprall am Boden
const FALL=[];{let p=[...KEY[6][1]],v=[-.5,.4,.5];for(let i=0;i<400;i++){FALL.push([...p]);v[1]-=9.81/120;for(let k=0;k<3;k++)p[k]+=v[k]/120;if(p[1]<.16){p[1]=.16;v[1]=Math.abs(v[1])*.56;v[0]*=.78;v[2]*=.78;if(v[1]<.25)v[1]=0;}v[0]*=.998;v[2]*=.998;}}
function ballAt(t){if(t<=KEY[0][0])return v3(KEY[0][1]);for(const[a,b,f]of SEG)if(t<=b)return v3(f(t-a));return v3(FALL[Math.min(399,Math.floor((t-KEY[6][0])*120))]);}
let REP=false;
function play(t,wt=t){ // stellt alle Figuren für Spielzeit t
  show('mat','pas','gva','per','vei','d2','d3','d4','gk');const f=F;ball.visible=true;ball.scale.setScalar(1);
  const G=(path,o)=>gait(path,t,o),ID=q=>q.idle(wt,q.o.seed),face=(path,def)=>{const p=path(t-.03),q=path(t+.03),dx=q[0]-p[0],dz=q[1]-p[1];return Math.hypot(dx,dz)>.03?Math.atan2(dx,dz):def};
  const blendIdle=(q,g)=>mixPose({...ID(q),spread:.05},g,ss(.35,1.3,g.v));
  // Flankengeber
  {const k=t-.6;const st=cl((t+.5)/1.1);const P=q=>{const e=cl((q+.5)/1.1);return[-20.35+(e-1)*3.2+cl(q-.6,0,2)*.8,16.55-(e-1)*-.8]};const p={...blendIdle(f.per,G(P,{ph0:.3}))};if(Math.abs(k)<.32){const u=k/.32;p.lL=-.35;p.lR=u<0?mix(1.15,-.1,eo((u+1))):mix(-.1,-1.5,eo(u));p.lean=-.12;p.aL=[-.9,.7];p.aR=[.7,.5];p.bob=0;}
    f.per.pose({...p,x:-20.35+(st-1)*3.2+cl(k,0,2)*.8,z:16.55-(st-1)*-.8,ry:Math.atan2(2.4,-.9)+.35,expr:'focus'});const kk=Math.exp(-Math.pow(k/.05,2));if(kk>.02)aimLimb(f.per,'lL',ballAt(.6),kk);}
  // Matanović
  {const h=J(t,2.0,.44,.52),b=ballAt(t),near=ss(1.5,1.9,t)*(1-ss(2.05,2.4,t));const P=q=>[.3+Math.min(0,(q-1.6))*.6,10+Math.max(0,1.6-q)*4.4-Math.max(0,q-2.45)*1.6];const r=blendIdle(f.mat,G(P,{ph0:.1}));const W=warp(t,2.0,.3,[0,.03,0]);
    const m={...r};if(near>0){m.aL=mix2(r.aL,[-.5,.75],near);m.aR=mix2(r.aR,[-.55,.7],near);m.lL=mix(r.lL,.45,near);m.lR=mix(r.lR,.25,near);m.lean=mix(r.lean,-.10,near);}
    f.mat.pose({...m,blink:near>.3?false:m.blink,spread:mix(.05,.12,near),x:P(t)[0]+W[0],y:h+W[1]-.03*(near>.98?1:near),z:P(t)[1],bob:r.bob*(1-near),ry:mix(Math.PI,-2.62,near),hp:-.20*near,hy:-.12*near,expr:t<2.05?'focus':'shock',look:[.35*near,-.5*near]});
    const d=v3([1,.05,-.25]).normalize();f.mat.hairHit(b,BR,d,REP?0:t<2.0?1:Math.max(0,1-(t-2.0)*6));if(t>2.0&&t<2.6){}}
  // Veiga
  {const h=J(t,2.12,.42,.42);const P=q=>[1.72,9.0+Math.max(0,1.65-q)*2.6-Math.max(0,q-2.5)*2.6];const r=blendIdle(f.vei,G(P,{ph0:.45}));const n=ss(1.6,1.95,t)*(1-ss(2.2,2.5,t));f.vei.pose({...r,x:1.72,y:h,z:P(t)[1],bob:r.bob*(1-n),ry:mix(Math.PI,-1.1,n),aL:mix2(r.aL,[-.4,.9],n),aR:mix2(r.aR,[-.3,.9],n),lL:mix(r.lL,.4,n),lR:mix(r.lR,.3,n),lean:mix(r.lean,-.05,n),hp:-.15*n,expr:t<2.2?'focus':'shock'});}
  // Pašalić
  {const n=ss(2.45,2.75,t)*(1-ss(2.9,3.15,t));const P=q=>[4.15+Math.min(0,q-2.5)*.35,6.35+Math.max(0,2.5-q)*3.0];const r=blendIdle(f.pas,G(P,{ph0:.2}));f.pas.pose({...r,x:4.15+Math.min(0,t-2.5)*.35,z:6.35+Math.max(0,2.5-t)*3.0-0*t,y:J(t,2.78,.2,.12),ry:mix(Math.PI-.3,5.28,ss(1.9,2.5,t)),aL:mix2(r.aL,[-.3,1.1],n),aR:mix2(r.aR,[-.3,1.1],n),lean:mix(r.lean,-.28,n),expr:t>3.4?'happy':'focus'});}
  // Gvardiol: Grätsche
  {const s=ss(2.95,3.25,t);const P=q=>[1.55-Math.max(0,3.0-q)*3.1,5.35+Math.max(0,3.0-q)*6.2];const r=G(P,{ph0:.35});f.gva.pose({...r,x:1.55-Math.max(0,3.0-t)*3.1-Math.max(0,t-3.0)*.35*(1-ss(3.4,4,t)),z:5.35+Math.max(0,3.0-t)*6.2-.9*ss(3.0,3.8,t),y:.0+.0*s,ry:Math.PI-.42*(1-s)+.1*s,tiltX:-1.05*s,lean:mix(r.lean,.5,s),lL:mix(r.lL,-.25,s),lR:mix(r.lR,-.75,s),aL:mix2(r.aL,[.5,1.0],s),aR:mix2(r.aR,[.6,.9],s),bob:mix(r.bob,-.2,s),expr:t>3.6?'happy':'focus'});}
  // Abwehr + Torwart
  for(const[q,x,z,p]of[[f.d2,-6.2,9.5,1],[f.d3,6.9,9.5,2.4],[f.d4,-9.5,9.6,4]]){const P=e=>[x+Math.max(0,e-2.4)*(q===f.d3?-.7:.7),z+Math.max(0,1.7-e)*2.2-Math.max(0,e-2.3)*2.6];const r=blendIdle(q,G(P,{ph0:p*.21}));q.pose({...r,x:P(t)[0],z:P(t)[1],ry:Math.PI+(t>2.2?-.15:-.5),expr:t<2.4?'focus':'shock'});}
  {const s=ss(3.38,3.72,t);const b=ballAt(t);f.gk.pose({...f.gk.idle(wt),x:mix(cl(b.x*.22+.9,-1,1.5),.35,s),y:.35*Math.sin(cl((t-3.38)/.6)*3.14),z:mix(1.4,.7,s),ry:mix(.25,0,s),tiltZ:1.25*s,aL:[mix(-.35,-2.7,s),.45],aR:[mix(-.35,-2.8,s),.45],spread:.16,lean:mix(.22,0,s),expr:s>.5?'shock':'focus'});}
  const b=ballAt(t);if(REP){b.y+=.085*Math.exp(-Math.pow((t-2)/.12,2));}ball.position.copy(b);ball.rotation.set(-t*9,t*3.3+.6,-t*4);S.netHit(b,t>3.7?Math.exp(-(t-3.72)*2.3)*Math.max(0,Math.cos((t-3.72)*9))*1.0:0,wt);
}
const mix2=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k)];
function mon(t,done){const g=props.monC.getContext('2d'),w=512,h=320;g.fillStyle='#07131c';g.fillRect(0,0,w,h);g.strokeStyle='#12405a';g.lineWidth=1;for(let i=1;i<10;i++){g.beginPath();g.moveTo(i*w/10,0);g.lineTo(i*w/10,h);g.stroke();}for(let i=1;i<6;i++){g.beginPath();g.moveTo(0,i*h/6);g.lineTo(w,i*h/6);g.stroke();}
  g.strokeStyle='#4df0ff';g.lineWidth=6;g.lineJoin='round';g.beginPath();const p=((t*.35)%1);for(let i=0;i<=200;i++){const x=i/200;let y=.62+.012*Math.sin(i*.9+t*9);const d=(x-.56)/.018;y-=.46*Math.exp(-d*d)-.16*Math.exp(-Math.pow((x-.60)/.016,2));g.lineTo(x*w,y*h);}g.stroke();
  g.fillStyle='#ffd04a';g.beginPath();g.arc(.56*w,.17*h,10+3*Math.sin(t*8),0,7);g.fill();g.fillStyle='#eafcff';g.font='700 34px Lora,serif';g.fillText('BALL SENSOR',20,300);props.monT.needsUpdate=true;}

// ---- Einstellungen (Zeiten in Originalzeit der Stimme)
const L0=v3(HAIR);
const hookCam=(k)=>({p:mv([-1.35,2.02,7.35],[-.85,2.22,8.05],k),l:mv([-.02,2.42,10],[.16,2.42,10],k),fov:36,fo:2.55,ap:1.6});
const SH=[
 {a:0,b:2.55,f(u,t){const tau=mix(1.952,2.018,u<.72?u/.72*.72:u);play(tau,t);const c=hookCam(eo(u*1.1));sparkAt(tau);return{...c,tags:[]}}},
 {a:2.55,b:6.2,f(u,t,s){
   if(s<4.42){const k=(s-2.55)/1.87;const ta=mix(-.75,1.35,k);play(ta,t);
     // übrige Feldspieler verschieben sich mit dem Spiel
     const Q=[[-6,22,-1.5,-2.4],[-15,20,-.6,-1.6],[8,20,-1.2,-3.0],[12,17,-1.6,-2.2],[-3,27,-1,-2.6],[2,24,-1.4,-2.0],[16,24,-1.8,-2.6],[-25,24,-1.2,-3.2],[-12,30,-.8,-2.4],[20,15,-1.2,-1.2],[5,32,-.6,-2.8]];EX.forEach((n,i)=>{const[a,b,c,d]=Q[i];const P=e=>[a+c*(e+.8)*1.1,b+d*(e+.8)*1.1];const g=gait(P,ta,{t0:-2.2,ph0:i*.17});F[n].root.visible=true;const q=P(ta);F[n].pose({...g,x:q[0],z:q[1],ry:Math.atan2(c,d),expr:'focus'});});
     // Kameramann auf der Tribüne: folgt dem Ball verzögert, zoomt heran
     let q=[0,0,0],w=0;for(let i=0;i<16;i++){const b=ballAt(ta-i*.05),e=Math.exp(-i*.22);const me=mv([b.x,b.y,b.z],[-3,1.2,13],.45);q=q.map((o,n)=>o+me[n]*e);w+=e;}q=q.map(o=>o/w);const zk=ss(.0,1,k);
     return{p:[31,mix(17.5,15.5,zk),mix(39,37,zk)],l:[mix(-20,q[0]+1,ss(0,.55,k)),mix(8.5,q[1]*.4+1.1,ss(0,.6,k)),mix(8,q[2],ss(0,.55,k))],fov:mix(64,30,zk),fo:44,ap:.05,am:3,den:.0045,wide:1,tags:[]}}
   const k=(s-4.42)/1.78;show('per','d2','vei','gva');const Z=q=>42-((q/K-0)*0);const vz=7.0,x=-20,T0=4.42*K,z=42-(t-T0)*vz,ph=(t-T0)*vz/1.75*3.1416;const run=(q,p,zz)=>gait(e=>[0,-(e-T0)*vz*(zz||1)],t,{t0:T0-.5,ph0:p});
   F.per.pose({...run(F.per,.1),x,z,ry:Math.PI+.05*Math.sin(t*3),expr:'focus',look:[0,.35]});
   F.d2.pose({...run(F.d2,.62,1.06),x:x+1.25,z:z+1.7-.7*k,ry:Math.PI+.22,expr:'angry'});F.vei.pose({...run(F.vei,.3,1.1),x:x+3.4,z:z+4.6-1.2*k,ry:Math.PI+.2,expr:'focus'});F.gva.pose({...run(F.gva,.85),x:x-1.9,z:z+5.4,ry:Math.PI-.1,expr:'focus'});
   const d=Math.abs(Math.sin(ph*.5));ball.visible=true;ball.scale.setScalar(1);ball.position.set(x+.12*Math.sin(ph*.5),.16+.05*d,z-.55-.5*d);ball.rotation.set(-z*-4,.4,0);{const ev=[];const st=1.75/vz;const n0=Math.floor((t-T0)/st);for(let i=0;i<5;i++){const te=T0+(n0-i)*st,zz=42-(te-T0)*vz;ev.push([[x+(((n0-i)%2)?.16:-.16),.04,zz-.1],(t-te),[0,-1],1.5,0]);}spray(ev);}
   return{p:mv([x-1.5,.62,z-4.6],[x-1.0,.95,z-3.5],ss(0,1,k)),l:[x+.35,1.12,z],fov:47,fo:mix(4.8,3.7,k),ap:1.1,tags:s<4.86?[['per','Perišić']]:[]}}},
 {a:6.2,b:7.52,f(u,t,s){if(s<6.84){const k=(s-6.2)/.64;const tau=mix(.30,.76,k);play(tau,t);spray([[[-20.1,.05,16.05],(tau-.6)*1.6,[.75,-.35],2.9,0]]);return{p:mv([-17.7,.5,12.7],[-18.0,.6,12.4],k),l:mv([-20.2,1.15,16.4],[-19.7,1.4,16.2],ss(.6,1,k)),fov:47,fo:4.4,ap:.9,tags:[['per','Perišić']]}}
   const k=(s-6.84)/.68,tau=mix(.80,1.90,k);play(tau,t);const b=ballAt(tau),c=ballAt(tau-.17);const n=ballAt(tau+.12);trail.userData.tau=tau;return{p:[c.x-.35,c.y+.34+.15*k,c.z+.55],l:[mix(n.x,1.2,.45),mix(n.y,2.0,.5),mix(n.z,9,.45)],fov:mix(62,52,k),fo:mix(3.2,3.6,k),ap:.45,am:1.5,trail:[tau,.016,.07,1.1],tags:k>.55?[['mat','Matanović']]:[]}}},
 {a:7.52,b:9.0,f(u,t){const tau=mix(1.86,3.1,u);play(tau,t);const b=ballAt(tau);return{p:mv([2.2,1.15,1.6],[1.7,.95,2.0],u),l:mv([3.0,1.75,8.2],[3.65,1.1,6],ss(0,.6,u)),fov:52,fo:mix(6,4.2,u),ap:1.0,tags:[['pas','Pašalić']]}}},
 {a:9.0,b:10.3,f(u,t){const tau=mix(3.02,4.05,u);play(tau,t);{const b=ballAt(tau);if(tau<3.03)S.netC.reset();S.netStep(tau>3.6?b:null,0,t);spray([[[1.5,.05,4.6],(tau-3.05)*1.2,[-.1,-1],2.6,0],[[1.75,.05,4.5],(tau-3.3)*1.2,[-.2,-1],3.0,0]]);}return{p:mv([-2.9,1.15,-3.9],[-2.6,1.35,-3.7],u),l:mv([1.6,.8,4.6],[-.2,.95,2],ss(.2,.8,u)),fov:52,fo:mix(8,5,u),ap:.7,cb:ss(.55,.9,u),tags:[['gva','Gvardiol']]}}},
 {a:10.3,b:13.0,f(u,t,s){const RF=s>11.28;show('mat','pas','gva','per','cap','ref');ball.visible=true;ball.position.set(-2.3,.16,-1.2);const cx=-13,cz=9;
   ['gva','pas','mat','per','cap'].forEach((n,i)=>{const q=F[n],ph=s*8.2+i*1.3,ji=Math.abs(Math.sin(ph))*.42;const P=[[0,0],[-1.0,-.5],[1.05,-.55],[-1.75,-1.5],[1.9,-1.45]][i];q.pose({x:cx+P[0],z:cz-P[1]*-1-0,y:ji,ry:Math.sin(s*3+i)*.25+Math.PI,aL:[-2.7+.3*Math.sin(ph*1.3),.25],aR:[-2.65+.3*Math.cos(ph*1.2),.25],lL:.3*Math.sin(ph),lR:-.3*Math.sin(ph),hy:Math.sin(ph*.5)*.2,expr:'happy'});});F.mat.hairHit(v3([99,99,99]),BR,v3([1,0,0]),0);
   const pt=ss(11.3,11.75,s);F.ref.pose({...F.ref.idle(t),x:cx+.4,z:cz-6.2,ry:Math.PI-.35,aL:[-.2,mix(.1,1.45,pt)],twist:.15*pt,expr:'focus'});if(RF){const v=(s-11.28)/1.72;return{p:mv([cx+.1,1.15,cz-10.3],[cx+.5,1.35,cz-9.5],eo(v)),l:[cx+.25,1.5,cz-6.2],fov:44,fo:3.9,ap:.9,cb:1,conf:[cx,cz-6],tags:[]}}
   const a=mix(-.55,.45,u);return{p:[cx+Math.sin(a)*4.3,mix(.55,1.3,u),cz-Math.cos(a)*4.3],l:[cx,1.55,cz],fov:mix(50,44,u),fo:4.3,ap:.7,cb:1,conf:[cx,cz-1],tags:[]}}},
 {a:13.0,b:17.45,f(u,t,s){play(2.0,t);ball.rotation.y=t*.4;const k=ss(0,1,u);const tt=s-13;const on=ss(2.75,3.35,tt);sparkAt(2.0,(tt*.55)%1);
   line.visible=wall.visible=on>0;line.position.set(-12,.02,8.78);line.scale.set(26*on,1,1);wall.position.set(-12,0,8.78);wall.scale.set(26*on,1,1);wallM.uniforms.k.value=on;ring.visible=on>0;ring.position.set(F.pas.root.position.x,.03,F.pas.root.position.z);ring.scale.setScalar(1+.12*Math.sin(t*7));
   return{p:mv([-5.6,2.9,5.6],[-7.2,4.6,3.6],k),l:mv([.6,2.0,9.6],[2.5,1.1,7.7],ss(.25,.85,u)),fov:mix(34,42,k),fo:mix(7.6,10.5,k),ap:.5,tags:tt<2.7?[['mat','Matanović']]:[['mat','Matanović'],['pas','Pašalić']],off:on}}},
 {a:17.45,b:19.75,f(u,t){const tau=mix(1.80,2.16,u);REP=true;play(tau,t);REP=false;return{p:mv([-3.4,1.75,5.1],[-3.0,1.75,5.3],u),l:[.55,2.05,9.8],fov:29,ex:1.05,fo:5.7,ap:.5,sat:.8,cool:.6,rep:1,tags:[]}}},
 {a:19.75,b:22.0,f(u,t){const tau=mix(1.84,2.14,u);REP=true;play(tau,t);REP=false;return{p:mv([5.2,1.95,13.2],[4.8,1.9,13.6],u),l:[.55,2.15,9.9],fov:28,ex:1.12,fo:5.8,ap:.5,sat:.8,cool:.6,rep:2,tags:[]}}},
 {a:22.0,b:27.0,f(u,t,s){show();ball.visible=false;const G=props.chip;G.visible=true;G.position.set(0,1.35,30);const op=ss(.28,.46,u);G.rotation.set(.05*Math.sin(t),mix(-2.9,.14,eo(u*2.2))+Math.PI,0);const o2=ss(.36,.62,u);props.lid.position.copy(props.lidN).multiplyScalar(op*.2);props.lid.position.y+=o2*1.15;props.lid.position.x-=o2*.25;props.lid.rotation.set(-o2*.6,0,o2*.4);
   const pu=.5+.5*Math.sin(t*22);props.led.color.setRGB(.2,3+3*pu,5+4*pu);props.tr.color.setRGB(.1,.7+1.1*pu,.6+.8*pu);props.rings.forEach((r,i)=>{const q=((t*.9+i/4)%1);r.scale.setScalar(.1+q*.75);r.position.z=.05+q*.25;r.material.opacity=op*(1-q)*.8;});props.pl.intensity=.9*op;
   const k=ss(.25,.9,u);return{p:mv([.5,1.5,27.6],[-.32,1.45,28.55],k),l:mv([0,1.42,30],[-.03,1.37,30],k),fov:mix(44,42,k),fo:mix(2.0,.95,k),ap:mix(1.4,.55,k),chip:s,tags:[]}}},
 {a:27.0,b:29.62,f(u,t,s){const k=cl((s-27)/2.2);const tau=mix(1.962,2.02,k);play(tau,t);sparkAt(tau);return{p:mv([-1.0,2.62,8.75],[-.72,2.66,8.98],eo(u)),l:[.12,2.5,10],fov:30,fo:1.65,ap:1.5,graph:k,cool:.25,tags:[]}}},
 {a:29.62,b:31.8,f(u,t,s){show('ref');ball.visible=false;props.mon.visible=true;mon(t);const x=-30,z=24;props.mon.position.set(x+1.25,0,z+.35);props.mon.rotation.y=Math.PI+.3;const r=ss(.02,.22,u);F.ref.pose({...F.ref.idle(t),x,z,ry:Math.PI+mix(-1.2,.08,r),aR:[mix(-.4,-3.0,ss(.1,.3,u)),.12],aL:[-.1,.1],expr:'angry',bob:-.05*Math.exp(-u*9)*Math.cos(u*40),blink:false});
   return{p:mv([x-.5,1.15,z-5.6],[x-.1,1.4,z-4.9],eo(u)),l:[x+.28,1.28,z],fov:44,fo:4.4,ap:1.1,cw:1,stamp:s-29.95,sh:1,tags:[]}}},
 {a:31.8,b:34.3,f(u,t){show('cap','d2','d3','d4','pas');ball.visible=true;const x=2,z=30;ball.position.set(x+.75,.155,z+.35);F.cap.pose({x,z,ry:.1+Math.PI,hp:.42,hy:.1*Math.sin(t),aL:[-.05,.02],aR:[-.05,.02],lean:.13,bob:Math.sin(t*2)*.008,expr:'sad',blink:(t%2.3)<.13});F.pas.pose({x:x-2.3,z:z+3.4,ry:Math.PI-.7,hp:.35,aL:[-2.2,.25],aR:[-2.2,.25],expr:'sad'});
   [F.d2,F.d3,F.d4].forEach((q,i)=>{const ph=t*8+i;q.pose({x:x+2.3+i*.95,z:z+6+i%2*.5,y:Math.abs(Math.sin(ph))*.35,ry:Math.PI+Math.sin(t*2+i)*.6,aL:[-2.7,.2],aR:[-2.6,.25],expr:'happy'});});
   return{p:mv([x-.7,1.05,z-4.4],[x-.2,1.3,z-2.8],ss(0,1,u)),l:mv([x+.05,1.12,z],[x,1.52,z],ss(0,1,u)),fov:42,fo:mix(4.7,3.0,ss(.1,1,u)),ap:1.7,cool:.3,sat:.95,cw:1,tags:[]}}},
 {a:34.3,b:38.95,f(u,t,s){show('o1','o2');const x=0,z=30;props.plinth.visible=true;props.plinth.position.set(x,.45,z);ball.visible=true;ball.position.set(x,.9+.24,z);ball.scale.setScalar(1.55);ball.rotation.set(.3,t*.9,0);const w=ss(.42,.6,u);mon(t);
   const sh=(s*3.2)|0;F.o1.pose({...F.o1.idle(t),x:x+1.12,z:z+.1,ry:Math.PI+.42,aL:[-.5,.1],aR:[-1.35-.28*Math.sin(t*9)*(1-w),.12],lean:.1*(1-w),expr:'angry',hy:.35*(w)});
   F.o2.pose({...F.o2.idle(t+2),x:x-1.12,z:z+.1,ry:Math.PI-.42,aL:[-1.2,0],aR:[-1.2,0],expr:w>.5?'neutral':'focus',hy:-.2*(1-w)});props.tab.visible=true;props.tab.position.set(x-1.12+.41*.72,1.17,z+.1-.91*.72);props.tab.rotation.set(-.12,Math.PI-.25,0,'YXZ');{const c=props.tab.position;aimLimb(F.o2,'aL',v3([c.x+.27,c.y,c.z+.02]),1);aimLimb(F.o2,'aR',v3([c.x-.27,c.y,c.z-.05]),1);}
   const k=ss(.34,.62,u);return{p:mv([x-.55,1.45,z-3.35],[x+.45,1.5,z-3.35],k),l:mv([x+.72,1.35,z],[x-.78,1.35,z],k),fov:45,fo:3.4,ap:1.2,vs:[1-k,k],tags:[]}}},
 {a:38.95,b:43.5,f(u,t,s){show('mat');ball.visible=false;const x=0,z=62;props.wall.visible=true;props.wall.position.set(x,0,z);props.wall.rotation.y=Math.PI;const h=ss(41.6,42.35,s);props.mic.position.set(-.34,1.02+.012*Math.sin(t*3),.62);props.mic.rotation.set(-.35,-.3,.12);
   F.mat.pose({...F.mat.idle(t),x,z,ry:Math.PI+.05,aR:[mix(-.05,-2.86,h),mix(.05,-.17,h)],hy:mix(.12,-.08,h)+.06*Math.sin(t*2.2),hr:-.1*h,hp:.05*Math.sin(t*4.1)*(1-h*.5),expr:s<41.2?'sad':(h>.6?'shock':'neutral'),look:[.2*h,-.7*h]});if(h>.05)aimLimb(F.mat,'aR',v3([x-.30,2.05+.03*Math.sin(t*9),z-.10]),h);F.mat.hairHit(v3([x-.22,2.0+.02*Math.sin(t*9),z-.12]),.14,v3([.4+.3*Math.sin(t*9),0,.6]),h);
   const k=ss(41.4,43.2,s);return{p:mv([x+.55,1.5,z-3.0],[x+.1,1.95,z-2.25],k),l:mv([x,1.42,z],[x-.06,1.86,z],k),fov:40,fo:mix(3,1.7,k),ap:1.0,tags:[]}}},
 {a:43.5,b:DUR/K+.01,f(u,t,s){const tau=mix(1.80,1.952,1-Math.pow(1-u,1.6));play(tau,t);const h=hookCam(0),k=ss(0,1,u);return{p:mv([-3.6,1.5,5.6],h.p,k),l:mv([-.3,2.2,10],h.l,k),fov:mix(40,36,k),fo:mix(5.6,2.55*1.08,k),ap:mix(.9,1.6,k),end:s,tags:[]}}},
];
function sparkAt(tau,loop){spark.visible=true;const k=loop??cl((tau-1.9985)/.02);spark.position.set(HAIR[0]-.02,HAIR[1]-BR,HAIR[2]);spark.scale.setScalar(loop!=null?.9:.62);spark.material.uniforms.k.value=k;spark.quaternion.copy(cam.quaternion);if(k<=0)spark.visible=false;}

window.draw=function(T){const s=T/K,t=T;
  for(const k of['chip','mon','wall','tab','plinth'])props[k].visible=false;for(const o of[line,wall,ring,spark,conf,spr,trail])o.visible=false;props.pl.intensity=0;
  let sh=SH.find(q=>s>=q.a&&s<q.b)||SH.at(-1);const u=(s-sh.a)/(sh.b-sh.a);const c=sh.f(u,t,s);
  const n=(a,f)=>Math.sin(t*f+a)*.5+Math.sin(t*f*2.3+a*3)*.25;const am=.012*(c.am||(c.fo>8?2:1));
  cam.position.set(c.p[0]+n(1,1.7)*am,c.p[1]+n(2,1.9)*am,c.p[2]+n(3,1.5)*am);cam.fov=c.fov;cam.lookAt(c.l[0]+n(4,1.3)*am,c.l[1]+n(5,1.6)*am,c.l[2]);
  if(c.sh){const q=c.stamp;if(q>0&&q<.35)cam.position.y+=Math.sin(q*70)*.05*(1-q/.35);}
  cam.updateProjectionMatrix();cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();if(spark.visible)spark.quaternion.copy(cam.quaternion);
  S.crowdU.blue.value=c.cb||0;S.crowdU.white.value=c.cw||0;S.update(t);
  const fx=c.l[0],fz=c.l[2],near=sh===SH[1];if(c.wide)S.focusSun(-2,16,32);else S.focusSun(fx,fz,sh===SH[2]?13:11);
  const d=new THREE.Vector3();cam.getWorldDirection(d);const gd=Math.min(c.fo,4.2);S.grass.position.set(cam.position.x+d.x*gd,0,cam.position.z+d.z*gd);S.grass.visible=cam.position.y<5&&!(c.graph!=null);
  setDust(cam.position,t);if(c.conf){conf.visible=true;setConf(c.conf[0],c.conf[1],t);}
  for(const f of Object.values(F))f.root.updateMatrixWorld(true);
  U.sunV.value.copy(U.sunW.value).transformDirection(cam.matrixWorldInverse);S.near.visible=S.grass.visible;S.near.position.set(Math.round((cam.position.x+d.x*gd)*8)/8,0,Math.round((cam.position.z+d.z*gd)*8)/8);if(c.trail)setTrail(c.trail[0],cam.position,c.trail[1],c.trail[2],c.trail[3]);
  post.render(scene,cam,{den:c.den??.0030,beam:c.beam??1,focus:c.fo,ap:c.ap,cool:c.cool||0,sat:(c.sat||1.16)*1.13,t,ex:(c.ex||1)*.80});
  g2.drawImage(gl,0,0);
  const prj=(p)=>{const q=p.clone().project(cam);return[(q.x*.5+.5)*W,(-q.y*.5+.5)*H,q.z]};
  overlay(g2,{T,s,c,u,W,H,shot:SH.indexOf(sh),prj,heads:Object.fromEntries((c.tags||[]).map(([k])=>[k,prj(F[k].head.localToWorld(new THREE.Vector3(0,.78,0)))])),ballP:prj(ball.position)});
};
// Prüfbild der Figuren
window.lineup=function(names,ex){show(...names);for(const k of['chip','mon','wall','tab','plinth'])props[k].visible=false;for(const o of[line,wall,ring,spark,conf,ball,spr,trail])o.visible=false;
  names.forEach((n,i)=>F[n].pose({x:(i-(names.length-1)/2)*-1.25,z:30,ry:Math.PI+(i%2?.35:-.2),...F[n].run(i*1.3,.4),expr:ex[i]||'neutral'}));cam.position.set(0,1.3,30-3.6-names.length*1.1);cam.fov=48;cam.lookAt(0,1.0,30);cam.updateProjectionMatrix();cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();U.sunV.value.copy(U.sunW.value).transformDirection(cam.matrixWorldInverse);S.update(1);S.focusSun(0,30,8);S.grass.position.set(0,0,28.5);S.grass.visible=true;setDust(cam.position,1);post.render(scene,cam,{focus:3.1+names.length*.75,ap:.8,ex:.98,den:.0065});g2.drawImage(gl,0,0);};
window.dbg={S,F,scene,ball,dust,spr,conf,trail,props};window.ready=true;
