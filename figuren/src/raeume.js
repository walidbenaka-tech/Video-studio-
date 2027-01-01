// Innenräume neben dem Platz: VAR-Raum, Spielertunnel, Sitzungssaal, Pressekonferenz. Kamera schaut immer Richtung +z, Figuren stehen mit ry=PI.
import * as THREE from 'three';
import { canvasTex, rbox, cloth, plain, rng } from './figuren.js';
import { NOISE } from './kino.js';
const glow=(c,k=1)=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k)});
// Triplanares Material mit Rauschen: Holz, Beton, Putz, Teppich
function tri(color,kind,rough=.7){const m=new THREE.MeshStandardMaterial({color,roughness:rough});m.customProgramCacheKey=()=>'tri'+kind;m.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 tW,tN;').replace('#include <begin_vertex>','#include <begin_vertex>\ntW=(modelMatrix*vec4(position,1.)).xyz;tN=mat3(modelMatrix)*normal;');
  const F={holz:`float pl=floor((abs(tN.z)>.5?tW.x:abs(tN.x)>.5?tW.z:tW.x)*2.2);vec2 w=(abs(tN.y)>.5?tW.xz:vec2(tW.x+tW.z,tW.y));float g=fbm(vec2(w.x*9.+pl*7.,w.y*.9+pl*3.));float l=abs(sin((w.x*26.+g*9.)));diffuseColor.rgb*=.62+.42*g+.16*l+.12*h21(vec2(pl,2.));`,
    beton:`vec3 b=pow(abs(normalize(tN)),vec3(6.));b/=b.x+b.y+b.z;float n=fbm(tW.zy*1.7)*b.x+fbm(tW.xz*1.7)*b.y+fbm(tW.xy*1.7)*b.z;float f=vn(tW.xy*19.+tW.z*13.);diffuseColor.rgb*=.62+.62*n+.12*f;`,
    teppich:`float n=vn(tW.xz*70.)*.5+vn(tW.xz*31.+4.)*.5;diffuseColor.rgb*=.72+.5*n;`}[kind];
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 tW,tN;'+NOISE).replace('#include <map_fragment>',F);};return m;}
export function buildRaeume(scene,screenTex){
  const Z={},r=rng(41);
  const room=(x)=>{const G=new THREE.Group();G.position.set(x,0,-260);G.visible=false;scene.add(G);const add=(g,m,px,py,pz,cast=true)=>{const q=new THREE.Mesh(g,m);q.position.set(px,py,pz);q.castShadow=cast;q.receiveShadow=true;G.add(q);return q};return{G,add,o:G.position};};
  const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
  { // ---------- VAR-Raum: dunkel, Monitorwand, Pult
    const R=Z.var=room(-90),{add}=R;add(box(9,.1,9),tri('#3a4052','teppich',.95),0,-.05,0);add(box(9,4.2,.2),tri('#4a5470','beton',.8),0,2.1,3,false);for(const s of[-1,1])add(box(.2,4.2,9),tri('#465070','beton',.8),s*3.2,2.1,0,false);add(box(9,.15,9),plain('#1e2230',.9),0,4.05,0,false);
    for(let i=0;i<3;i++)add(box(6,.05,.12),glow('#5fa8ff',2.2),0,3.95,1.9-i*1.5,false);
    for(const s of[-1,1])add(box(.06,3.4,.05),glow('#3f7cff',2.0),s*2.15,1.9,2.88,false);
    // Monitorwand: 3x3, in der Mitte groß
    const fr=plain('#0c0e14',.4);R.big=screenTex();add(rbox(3.0,1.86,.1,.03),fr,0,2.45,2.84);const S=add(new THREE.PlaneGeometry(2.86,1.72),new THREE.MeshBasicMaterial({map:R.big,color:new THREE.Color(1.15,1.15,1.2)}),0,2.45,2.785,false);S.rotation.y=Math.PI;
    const mini=canvasTex(512,320,(g,w,h)=>{g.fillStyle='#1f7a33';g.fillRect(0,0,w,h);for(let i=0;i<8;i+=2){g.fillStyle='rgba(255,255,255,.07)';g.fillRect(i*w/8,0,w/8,h);}g.strokeStyle='#dfeee0';g.lineWidth=5;g.strokeRect(24,24,w-48,h-48);g.beginPath();g.moveTo(w/2,24);g.lineTo(w/2,h-24);g.stroke();g.beginPath();g.arc(w/2,h/2,46,0,7);g.stroke();g.strokeRect(24,92,84,136);g.strokeRect(w-108,92,84,136);for(let i=0;i<18;i++){g.fillStyle=i%2?'#ffffff':'#2f6bff';g.fillRect(60+r()*390,50+r()*210,13,17);}});
    for(const s of[-1,1])for(let j=0;j<3;j++){add(rbox(1.0,.62,.08,.02),fr,s*2.2,1.0+j*.72+.75,2.8);const q=add(new THREE.PlaneGeometry(.92,.54),new THREE.MeshBasicMaterial({map:mini,color:new THREE.Color(.8,.85,1)}),s*2.2,1.0+j*.72+.75,2.755,false);q.rotation.y=Math.PI;}
    // Pult mit Knöpfen
    add(rbox(4.4,.1,1.1,.03),tri('#6a4a30','holz',.5),0,.92,-.15);add(box(4.3,.86,.12),plain('#2a2f3d',.6),0,.44,.3);
    for(const s of[-1,1]){const m=add(rbox(.8,.36,.05,.02),fr,s*.92,1.17,-.42);m.rotation.x=.12;add(rbox(.34,.035,.34,.01),fr,s*.92,.985,-.4);}
    const kn=[['#ff3b30',0],['#ffc93c',.16],['#36d67a',-.16]];R.btn=kn.map(([c,x])=>{const q=add(new THREE.CylinderGeometry(.055,.06,.05,20),glow(c,1.3),x,.99,-.3,false);return q});
    add(rbox(.5,.03,.3,.01),plain('#333a4d',.5),0,.975,-.3);}
  { // ---------- Tunnel: Betongang, zehn Deckenleuchten, Ausgang zum hellen Stadion
    const R=Z.tun=room(-30),{add,G}=R;add(box(4.4,.1,34),tri('#8c8a92','beton',.35),0,-.05,10);for(const s of[-1,1]){add(box(.2,3.6,34),tri('#d9cdb8','beton',.8),s*2.05,1.8,10,false);add(box(.06,.5,34),plain('#4b4496',.5),s*1.93,1.15,10,false);add(box(.05,.07,34),plain('#d6b45a',.4),s*1.925,1.45,10,false);add(new THREE.CylinderGeometry(.05,.05,34,10).rotateX(Math.PI/2),plain('#b9bcc6',.4),s*1.75,3.15,10,false);}
    add(box(4.4,.15,34),plain('#6c6872',.9),0,3.55,10,false);
    R.lamps=[];for(let i=0;i<10;i++){const z=1.2+i*1.75;const m=glow('#ffd9a0',1);const q=add(rbox(1.5,.09,.3,.03),m,0,3.38,z,false);add(box(1.7,.06,.42),plain('#3a3a44',.5),0,3.45,z,false);R.lamps.push(m);for(const s of[-1,1])add(box(.12,3.3,.18),tri('#b9ab95','beton',.8),s*1.9,1.65,z+.85,false);}
    // Ausgang: helles Stadion als leuchtende Fläche mit Verlauf
    const ex=canvasTex(256,320,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#26335e');q.addColorStop(.42,'#8ea2dc');q.addColorStop(.62,'#e8ecff');q.addColorStop(.70,'#7fb45c');q.addColorStop(1,'#3e7f2b');g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=['#fff','#cfd3ea','#5a5190','#e8dfc8'][i&3];g.globalAlpha=.6;g.fillRect(r()*w,h*(.3+r()*.34),3,4);}g.globalAlpha=1;for(let i=0;i<5;i++){g.fillStyle='#fff';g.fillRect(20+i*48,h*.14,30,12);}});
    const E=add(new THREE.PlaneGeometry(4.2,3.6),new THREE.MeshBasicMaterial({map:ex,color:new THREE.Color(1.9,1.9,2.0)}),0,1.8,26.9,false);E.rotation.y=Math.PI;}
  { // ---------- Sitzungssaal des Komitees: Holz, Pult, Stempel
    const R=Z.kom=room(30),{add,G}=R;add(box(10,.1,10),tri('#6e2f2c','teppich',.95),0,-.05,0);add(box(10,4.4,.2),tri('#8a5a34','holz',.55),0,2.2,2.6,false);for(const s of[-1,1])add(box(.2,4.4,10),tri('#7c5030','holz',.55),s*3.4,2.2,0,false);add(box(10,.15,10),plain('#57402c',.9),0,4.3,0,false);
    for(let i=-2;i<=2;i++){add(rbox(1.05,2.1,.08,.02),tri('#9a683e','holz',.5),i*1.35,2.35,2.48,false);add(box(.14,3.6,.14),tri('#6b4224','holz',.5),i*1.35+.675,1.9,2.46,false);}
    for(const s of[-1,1]){add(new THREE.CylinderGeometry(.02,.02,.6,8),plain('#c9a04a',.3),s*1.5,3.9,1.0,false);add(new THREE.CylinderGeometry(.13,.27,.26,20),glow('#ffcf8a',1.8),s*1.5,3.5,1.0,false);}
    // Pult
    add(rbox(4.6,.1,1.5,.03),tri('#7a4a28','holz',.4),0,1.0,-.25);add(box(4.5,.95,.12),tri('#6a3f22','holz',.5),0,.48,-.9);for(let i=-2;i<=2;i++)add(rbox(.72,.6,.05,.02),tri('#8c5a34','holz',.5),i*.88,.5,-.975);
    for(const s of[-1,1]){add(new THREE.CylinderGeometry(.09,.11,.03,18),plain('#b98f3c',.3),s*1.05,1.065,-.55);add(new THREE.CylinderGeometry(.013,.013,.3,8),plain('#b98f3c',.3),s*1.05,1.2,-.55);const q=add(rbox(.36,.1,.14,.045),plain('#1f6b48',.35),s*1.05,1.36,-.55);add(rbox(.3,.02,.1,.005),glow('#ffe2a8',2.2),s*1.05,1.308,-.55,false);}
    for(let i=0;i<7;i++)add(rbox(.3,.035,.42,.008),plain(['#8f2430','#274a7c','#d9cba6'][i%3],.7),1.72,1.07+i*.037,-.2).rotation.y=(r()-.5)*.3;
    const pap=(n)=>{const t=canvasTex(512,680,(g,w,h)=>{g.fillStyle='#f8f2e2';g.fillRect(0,0,w,h);g.strokeStyle='#8f7a52';g.lineWidth=6;g.strokeRect(22,22,w-44,h-44);g.fillStyle='#2a2320';g.textAlign='center';g.font='700 84px Lora, serif';g.fillText('APPEAL',w/2,140);g.font='italic 700 56px Lora, serif';g.fillStyle='#7c2a2a';g.fillText('No. '+n,w/2,215);g.fillStyle='#b7ab92';for(let i=0;i<8;i++)g.fillRect(70,275+i*42,i%3===2?250:370,11);});
      const P=new THREE.Group();const q=new THREE.Mesh(rbox(.62,.012,.82,.004),new THREE.MeshStandardMaterial({color:'#f8f2e2',roughness:.9}));const f=new THREE.Mesh(new THREE.PlaneGeometry(.62,.82).rotateX(-Math.PI/2).rotateY(Math.PI),new THREE.MeshStandardMaterial({map:t,color:'#d2ccc0',roughness:.9}));f.position.y=.0075;q.castShadow=q.receiveShadow=f.receiveShadow=true;
      const st=canvasTex(640,240,(g,w,h)=>{g.strokeStyle=g.fillStyle='#c4121f';g.lineWidth=16;g.beginPath();g.roundRect(14,14,w-28,h-28,24);g.stroke();g.font='700 112px Lora, serif';g.textAlign='center';g.textBaseline='middle';g.fillText('REJECTED',w/2,h/2+8,w-80);g.globalCompositeOperation='destination-out';for(let i=0;i<420;i++){g.globalAlpha=.55;g.fillRect(r()*w,r()*h,r()*7,r()*4);}});
      const s=new THREE.Mesh(new THREE.PlaneGeometry(.58,.218).rotateX(-Math.PI/2).rotateY(Math.PI),new THREE.MeshStandardMaterial({map:st,transparent:true,roughness:.8,polygonOffset:true,polygonOffsetFactor:-4}));s.position.set(0,.011,.02);s.rotation.y=.16;P.add(q,f,s);P.userData.s=s;G.add(P);return P;};
    R.p1=pap(1);R.p2=pap(2);const T=R.st=new THREE.Group();const a=new THREE.Mesh(rbox(.5,.1,.24,.02),tri('#7a4322','holz',.4)),b=new THREE.Mesh(new THREE.CylinderGeometry(.045,.06,.2,18),tri('#8a4f2a','holz',.35)),c=new THREE.Mesh(new THREE.SphereGeometry(.085,20,14),tri('#8a4f2a','holz',.3)),d=new THREE.Mesh(rbox(.48,.03,.22,.01),plain('#b8121e',.6));a.position.y=.08;b.position.y=.22;c.position.y=.34;d.position.y=.018;T.add(a,b,c,d);T.traverse(o=>o.castShadow=true);G.add(T);}
  { // ---------- Pressekonferenz mit Gitter, das herunterfällt
    const R=Z.pk=room(90),{add,G}=R;add(box(10,.1,10),tri('#39405c','teppich',.95),0,-.05,0);
    const w=canvasTex(1024,768,(g,W,H)=>{const q=g.createLinearGradient(0,0,W,H);q.addColorStop(0,'#e9edfb');q.addColorStop(1,'#cfd6f0');g.fillStyle=q;g.fillRect(0,0,W,H);for(let i=-4;i<14;i++){g.fillStyle=i%2?'rgba(75,68,150,.20)':'rgba(214,180,90,.28)';g.beginPath();g.moveTo(i*130,H);g.lineTo(i*130+60,H);g.lineTo(i*130+460,0);g.lineTo(i*130+400,0);g.fill();}});
    const m=add(box(8,3.9,.1),new THREE.MeshStandardMaterial({map:w,roughness:.75}),0,1.95,1.7,false);add(box(10,.15,10),plain('#2b2f42',.9),0,4.1,0,false);for(const s of[-1,1])add(box(.2,4.2,10),tri('#3d4564','beton',.8),s*4,2.1,0,false);
    for(const s of[-1,0,1])add(rbox(.7,.08,.5,.02),glow('#ffe7c4',1.7),s*1.8,3.98,-.3,false);
    add(rbox(2.2,.9,.7,.03),tri('#4b4496','beton',.6),-.95*-1,.45,-.25);add(rbox(2.3,.06,.8,.02),tri('#7a4a28','holz',.4),.95,.92,-.25);
    for(let i=0;i<4;i++){const x=.5+i*.28;const c=add(new THREE.CylinderGeometry(.012,.012,.26,8),plain('#1b1c20',.4),x,1.06,-.42);const h=add(new THREE.SphereGeometry(.045,14,10),plain(['#2c2d33','#c03030','#2f62c0','#d8a030'][i],.9),x+.0,1.21,-.44);}
    const B=R.bars=new THREE.Group(),bm=new THREE.MeshStandardMaterial({color:'#7d8494',metalness:.75,roughness:.35});for(let i=0;i<9;i++){const q=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,2.9,14),bm);q.position.set((i-4)*.225,1.45,0);B.add(q);}for(const y of[.25,1.0,2.7]){const q=new THREE.Mesh(rbox(1.95,.09,.09,.02),bm);q.position.y=y;B.add(q);}B.traverse(o=>{o.castShadow=o.receiveShadow=true});G.add(B);
    R.fl=[];for(let i=0;i<5;i++){const q=add(new THREE.SphereGeometry(.05,8,6),glow('#ffffff',1),-1.6+i*.8,1.3+.25*(i%2),-4.5,false);R.fl.push(q);}}
  for(const k in Z){const C=Z[k];C.w=(x,y,z)=>new THREE.Vector3(C.o.x+x,y,C.o.z+z);}
  return Z;}
