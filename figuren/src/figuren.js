// Klötzchenfiguren: matt-weiches Spielzeug, ca. 4 Köpfe hoch, Gesicht flach aufgemalt.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { kino } from './kino.js';

export function rng(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const geoCache={};
export function rbox(w,h,d,r=0.04,seg=3){const k=[w,h,d,r,seg].join();return geoCache[k]??=new RoundedBoxGeometry(w,h,d,seg,Math.min(r,w/2.01,h/2.01,d/2.01));}
export function canvasTex(w,h,fn,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}

// Stoff: Webstruktur + weiche Falten als Normalmap
let _fab;
function fabricNormal(){
  if(_fab)return _fab;
  const n=256,H=new Float32Array(n*n),r=rng(5),w=[];
  for(let i=0;i<9;i++)w.push([Math.floor(r()*3)+1,Math.floor(r()*4)-2,r()*6.28,.5+r()]);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    let h=0;for(const[a,b,p,q]of w)h+=q*Math.pow(.5+.5*Math.sin((x*a+y*b)/n*6.283+p),3);
    h=h*1.6+.35*((x>>1)+(y>>1)&1)+.25*Math.sin(x*1.57)*Math.sin(y*1.57);H[y*n+x]=h;}
  _fab=canvasTex(n,n,(g)=>{const im=g.createImageData(n,n);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=H[y*n+(x+1)%n]-H[y*n+(x+n-1)%n],dy=H[((y+1)%n)*n+x]-H[((y+n-1)%n)*n+x];
      const l=Math.hypot(dx,dy,1.6),i=(y*n+x)*4;im.data[i]=128-dx/l*127;im.data[i+1]=128+dy/l*127;im.data[i+2]=128+1.6/l*127;im.data[i+3]=255;}
    g.putImageData(im,0,0)},false);
  _fab.wrapS=_fab.wrapT=THREE.RepeatWrapping;return _fab;}
const matCache={};
let _rough,_pore;
function roughTex(){return _rough??=(()=>{const r=rng(12);const t=canvasTex(256,256,(g,w,h)=>{const im=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=205+28*Math.sin(x*.0982+2*Math.sin(y*.0491))*Math.sin(y*.0736)+r()*34;const i=(y*w+x)*4;im.data[i]=255;im.data[i+1]=Math.min(255,v);im.data[i+2]=0;im.data[i+3]=255;}g.putImageData(im,0,0)},false);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();}
function poreNormal(){return _pore??=(()=>{const r=rng(8);const t=canvasTex(256,256,(g,w,h)=>{const H=new Float32Array(w*h);for(let i=0;i<w*h;i++)H[i]=r();const im=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=H[y*w+(x+1)%w]-H[y*w+x],b=H[((y+1)%h)*w+x]-H[y*w+x],l=Math.hypot(a,b,3),i=(y*w+x)*4;im.data[i]=128-a/l*127;im.data[i+1]=128+b/l*127;im.data[i+2]=128+3/l*127;im.data[i+3]=255;}g.putImageData(im,0,0)},false);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1.5,1.5);return t})();}
export function cloth(color,rough=.88){const k='c'+color+rough;return matCache[k]??=kino(new THREE.MeshStandardMaterial({color,roughness:rough,roughnessMap:roughTex(),normalMap:fabricNormal(),normalScale:new THREE.Vector2(.6,.6)}),'cloth');}
// Längsstreifen auf dem Trikot (nur Farbe, gleicher Stoff)
export function streifen(a,b,n=5){const k='st'+a+b+n;return matCache[k]??=(()=>{const t=canvasTex(256,64,(g,w,h)=>{for(let i=0;i<n;i++){g.fillStyle=i%2?b:a;g.fillRect(Math.round(i*w/n),0,Math.ceil(w/n)+1,h);}});return kino(new THREE.MeshStandardMaterial({map:t,roughness:.88,roughnessMap:roughTex(),normalMap:fabricNormal(),normalScale:new THREE.Vector2(.6,.6)}),'cloth');})();}
export function plain(color,rough=.6){const k='p'+color+rough;return matCache[k]??=kino(new THREE.MeshStandardMaterial({color,roughness:rough,roughnessMap:roughTex()}),'hard');}
export function skinMat(color){const k='s'+color;return matCache[k]??=kino(new THREE.MeshStandardMaterial({color,roughness:.62,roughnessMap:roughTex(),normalMap:poreNormal(),normalScale:new THREE.Vector2(.18,.18)}),'skin');}

// Gesichter: stufenlos gemischte Mimik. b Brauenhöhe, t Brauenneigung, e Augenöffnung, mw Mundbreite, mo Mundöffnung, mc Mundbogen (+ Lächeln)
export const MIMIK={neutral:{b:0,t:0,e:1,mw:44,mo:0,mc:12},happy:{b:-14,t:-4,e:1,mw:70,mo:72,mc:20},joy:{b:-30,t:-8,e:1.12,mw:80,mo:108,mc:22},shock:{b:-36,t:-8,e:1.24,mw:30,mo:80,mc:0},sad:{b:-12,t:22,e:.9,mw:48,mo:0,mc:-26},angry:{b:14,t:-24,e:.88,mw:58,mo:38,mc:-20},rage:{b:18,t:-30,e:.84,mw:76,mo:92,mc:-12},
  focus:{b:10,t:-15,e:.92,mw:38,mo:0,mc:0},talk:{b:0,t:-8,e:1,mw:46,mo:44,mc:4},plead:{b:-24,t:26,e:1.14,mw:44,mo:48,mc:-14},cry:{b:-6,t:30,e:.42,mw:58,mo:66,mc:-26},smirk:{b:-6,t:-10,e:.72,mw:52,mo:0,mc:18},pain:{b:12,t:10,e:.12,mw:66,mo:46,mc:-8}};
export const mimik=(x)=>{if(typeof x==='string')return MIMIK[x]||MIMIK.neutral;if(Array.isArray(x)){const a=mimik(x[0]),b=mimik(x[1]),k=Math.min(1,Math.max(0,x[2])),o={};for(const q in a)o[q]=a[q]+(b[q]-a[q])*k;return o;}return{...MIMIK.neutral,...x};};
function malGesicht(g,m,lid,look,mouth,tear,seed){
  g.clearRect(0,0,512,512);g.lineCap='round';g.lineJoin='round';const ey=250,lx=look[0]*15,ly=look[1]*15,e=m.e*(1-lid),big=Math.max(1,m.e);
  for(const x of[158,354]){if(e<.2){const up=m.mc>14&&lid<.5?-1:1;g.strokeStyle='#24150f';g.lineWidth=13;g.beginPath();g.moveTo(x-34,ey+8);g.quadraticCurveTo(x,ey+8+20*up,x+34,ey+8);g.stroke();}
    else{const h=44*Math.min(1.24,e);g.save();g.fillStyle='#1b1210';g.beginPath();g.ellipse(x+lx,ey+ly,31*big,h,0,0,7);g.fill();g.clip();g.fillStyle='#fff';g.beginPath();g.ellipse(x+lx+11,ey+ly-17*Math.min(1,e),11*big,13*big*Math.min(1,e+.1),0,0,7);g.fill();g.globalAlpha=.7;g.beginPath();g.arc(x+lx-11,ey+ly+17*Math.min(1,e),5,0,7);g.fill();g.restore();}}
  g.strokeStyle='#33201a';g.lineWidth=17;for(const s of[-1,1]){const cx=256+s*98;g.beginPath();g.moveTo(cx+s*42,172+m.b+m.t);g.quadraticCurveTo(cx,158+m.b-4,cx-s*42,172+m.b-m.t);g.stroke();}
  const mo=Math.max(0,m.mo*(mouth==null?1:0)+(mouth==null?0:mouth*(m.mo+46))),w=m.mw*(1+(mouth||0)*.12),y=384-mo*.34,c=m.mc;
  g.strokeStyle='#4a1f18';g.lineWidth=12;
  if(mo<9){g.beginPath();g.moveTo(256-w,y-c*.5);g.quadraticCurveTo(256,y+c*1.2,256+w,y-c*.5);g.stroke();}
  else{const neg=c<0,L=256-w,R=256+w,yc=neg?y+mo*.38:y-c*.5,up=neg?y-mo*.75+c*.7:y+c*.35,lo=neg?y+mo*.72:y+c*.35+mo*1.35;const path=()=>{if(w<37&&c>-5){g.beginPath();g.ellipse(256,y+mo*.34,w*.95,mo*.52,0,0,7);return;}if(neg){g.beginPath();g.moveTo(L,yc);const a=(up*4-yc)/3,b=(lo*4-yc)/3;g.bezierCurveTo(256-w*.72,a,256+w*.72,a,R,yc);g.bezierCurveTo(256+w*.72,b,256-w*.72,b,L,yc);g.closePath();return;}g.beginPath();g.moveTo(L,yc);g.quadraticCurveTo(256,up,R,yc);g.bezierCurveTo(R+4,yc+mo*.5,256+w*.55,lo,256,lo);g.bezierCurveTo(256-w*.55,lo,L-4,yc+mo*.5,L,yc);g.closePath();};
    g.save();path();g.fillStyle='#4e1513';g.fill();g.clip();if(mo>34){g.fillStyle='#d5605a';g.beginPath();g.ellipse(256,(neg?lo:lo)-mo*.05,w*.55,mo*.34,0,0,7);g.fill();}if(mo>18&&w>37){g.fillStyle='#fff';if(neg){g.beginPath();g.moveTo(L,yc+4);const a=(up*4-yc)/3+Math.min(26,mo*.34);g.bezierCurveTo(256-w*.72,a,256+w*.72,a,R,yc+4);g.lineTo(R,up-40);g.lineTo(L,up-40);g.fill();}else g.fillRect(L+6,Math.min(yc,up)-14,2*w-12,14+Math.min(20,mo*.24)+Math.abs(up-yc)*.5);}g.restore();path();g.lineWidth=7;g.stroke();}
  g.globalAlpha=.16+.10*Math.max(0,-m.b/40);g.fillStyle='#e0523a';for(const x of[96,416]){g.beginPath();g.ellipse(x,336,40,26,0,0,7);g.fill();}g.globalAlpha=1;
  if(m.b>10&&m.t<-18){g.strokeStyle='rgba(80,30,20,.35)';g.lineWidth=7;for(const s of[-1,1]){g.beginPath();g.moveTo(256+s*12,150);g.lineTo(256+s*10,186);g.stroke();}}
  if(tear>0)for(const[x,o]of[[146,0],[368,.43]]){const k=(tear+o)%1;g.fillStyle='rgba(190,232,255,.85)';g.strokeStyle='rgba(110,180,230,.55)';g.lineWidth=9;g.beginPath();g.moveTo(x,ey+46);g.lineTo(x-4,ey+46+150*k);g.stroke();g.beginPath();g.ellipse(x-4,ey+54+150*k,12,17,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x-8,ey+48+150*k,4,0,7);g.fill();}
}
function neuesGesicht(){const c=document.createElement('canvas');c.width=c.height=512;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return{c,t,g:c.getContext('2d'),k:'',m:new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2})};}

const HW=.47,HH=.46,HD=.44;       // Kopf
const TW=.66,TH=.62,TD=.34;       // Oberkörper
const LEG=.56,SHOE=.15;           // Beine
export const DIM={HW,HH,HD,TW,TH,TD,LEG,SHOE,HEADTOP:SHOE+LEG+TH+.02+HH};

function tuftGeo(len,w){ // gebogene, unten breite, oben spitze Strähne
  const g=new THREE.ConeGeometry(w,len,7,4);g.translate(0,len/2,0);g.scale(1,1,.62);
  const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/len;p.setZ(i,p.getZ(i)+y*y*len*.42);const b=1+.35*Math.sin(y*3.1);p.setX(i,p.getX(i)*b);}
  g.computeVertexNormals();const n=p.count,tg=new Float32Array(n*3);for(let i=0;i<n;i++){const y=p.getY(i)/len,l=Math.hypot(1,y*.84);tg[i*3+1]=1/l;tg[i*3+2]=y*.84/l;}g.setAttribute('tg',new THREE.BufferAttribute(tg,3));return g;}
function tan0(g){const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a[i*3+2]=1;g.setAttribute('tg',new THREE.BufferAttribute(a,3));return g;}
// Haarstil -> Kappe + Strähnenliste
function hairDef(style,seed){
  const r=rng(seed),T=[];const cap=[];
  const box=(w,h,d,x,y,z,rad=.07)=>{const g=new RoundedBoxGeometry(w,h,d,4,rad);g.translate(x,y,z);cap.push(g)};
  const long=style==='long',buzz=style==='buzz';
  box(HW+.05,.12,HD+.05,0,HH-.0,0);                                   // Oberkopf
  box(HW+.05,(long?.46:.30),.12,0,HH-(long?.21:.13),-HD/2+.035,.05);     // Hinterkopf
  for(const s of[-1,1])box(.065,(long?.36:.2),HD*.62,s*(HW/2+.008),HH-(long?.16:.09),-.075,.03);
  if(!buzz){
    const rows=8,cols=8;
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
      const u=(i+.5)/rows-.5+(r()-.5)*.05,v=(j+.5)/cols-.5+(r()-.5)*.05;
      const up=style==='spike';
      T.push({p:[u*(HW+.01),HH+.02,v*(HD+.01)],tilt:up?.25+.5*v:.95+.3*r(),yaw:(up?Math.atan2(u,.4+v):(style==='side'?1.25:0)+u*1.6)+(r()-.5)*.5,l:(up?.17:.15)+r()*.06,w:.042+r()*.014});
    }
    for(let j=0;j<9;j++){const u=(j+.5)/9-.5;T.push({p:[u*HW,HH+.005,HD/2+.0],tilt:style==='spike'?.75:1.7+r()*.35,yaw:u*.9+(r()-.5)*.3,l:.11+r()*.05,w:.04});}
    if(style==='spike')for(let j=0;j<11;j++){const u=(j+.5)/11-.5;T.push({p:[u*(HW+.02),HH+.045,HD/2+.012],tilt:2.45+r()*.4,yaw:u*.8+(r()-.5)*.5,l:.1+r()*.06,w:.036});}
    for(const s of[-1,1])for(let j=0;j<6;j++){T.push({p:[s*(HW/2+.036),HH+.02-.02*r(),-.18+j*.062],tilt:2.75,yaw:s*1.5+(r()-.5)*.4,l:(long?.3:.14)+r()*.05,w:.042});}
    for(const yy of[.0,-.13])for(let j=0;j<8;j++){const u=(j+.5)/8-.5+(yy?.03:0);T.push({p:[u*HW,HH+.01+yy,-HD/2-.06],tilt:2.9,yaw:Math.PI+(r()-.5)*.4,l:(long?.42:.24)+r()*.05,w:.046});}
  }
  return{cap,T};}
const Q=new THREE.Quaternion(),Eu=new THREE.Euler(),M4=new THREE.Matrix4(),V=new THREE.Vector3(),ONE=new THREE.Vector3(1,1,1);
function hairMat(color){const k='h'+color;return matCache[k]??=kino(new THREE.MeshStandardMaterial({color,roughness:.55}),'hair');}

export class Figur{
  constructor(o){
    this.o=o={skin:'#e9b48c',hair:'#4a2c1a',style:'side',shirt:'#2456c8',sleeve:null,shorts:'#2456c8',sock:'#2456c8',shoe:'#f4f4f4',trim:'#d3202c',long:false,seed:1,...o};
    const root=this.root=new THREE.Group(),body=this.body=new THREE.Group();root.add(body);
    const mk=(g,m,p,x=0,y=0,z=0)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;p.add(q);return q};
    const hipY=SHOE+LEG;
    // Torso
    const torso=this.torso=new THREE.Group();torso.position.y=hipY;body.add(torso);
    const hemd=o.stripes?streifen(...o.stripes,5):cloth(o.shirt),arm=o.stripes?streifen(...o.stripes,3):cloth(o.sleeve||o.shirt);mk(rbox(TW,TH,TD,.055,4),hemd,torso,0,TH/2,0);
    mk(rbox(TW+.012,.05,TD+.012,.02),cloth(o.trim),torso,0,.035,0);
    mk(rbox(.26,.035,TD+.02,.015),cloth(o.trim),torso,0,TH-.012,0);
    if(o.num){const nt=canvasTex(256,256,(g)=>{g.font='900 190px Lora, serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=14;g.strokeStyle=o.trim;g.fillStyle=o.numc||'#fff';g.strokeText(o.num,128,140);g.fillText(o.num,128,140);});
      const m=new THREE.MeshStandardMaterial({map:nt,transparent:true,roughness:.8,polygonOffset:true,polygonOffsetFactor:-2});
      const b=new THREE.Mesh(new THREE.PlaneGeometry(.42,.42),m);b.position.set(0,TH*.52,-TD/2-.004);b.rotation.y=Math.PI;torso.add(b);
      const f=new THREE.Mesh(new THREE.PlaneGeometry(.17,.17),m);f.position.set(.13,TH*.66,TD/2+.004);torso.add(f);}
    if(o.suit){mk(rbox(.17,.4,.02,.008),plain('#f4f1ea',.8),torso,0,TH-.2,TD/2);mk(rbox(.055,.34,.02,.01),cloth(o.tie||'#a8182a'),torso,0,TH-.2,TD/2+.012);
      for(const s of[-1,1]){const l=mk(rbox(.09,.4,.025,.01),cloth(o.shirt),torso,s*.1,TH-.2,TD/2+.008);l.rotation.z=s*.17;}}
    // Arme (gerade Quader, Hand = Armende mit Daumen)
    this.arms=[];for(const s of[-1,1]){const a=new THREE.Group();a.position.set(s*(TW/2+.105),TH-.05,0);torso.add(a);
      const L=.6,sl=o.long?.46:.25;
      mk(rbox(.195,sl,.225,.05,4),arm,a,0,.05-sl/2,0);
      mk(rbox(.2,.035,.23,.015),cloth(o.trim),a,0,.05-sl+.012,0);
      mk(rbox(.165,L-sl+.02,.19,.045,4),skinMat(o.skin),a,0,.05-sl-(L-sl)/2+.01,0);
      mk(rbox(.06,.1,.075,.025),skinMat(o.skin),a,-s*.085,.05-L+.09,.07);this.arms.push(a);}
    // Beine
    this.legs=[];for(const s of[-1,1]){const l=new THREE.Group();l.position.set(s*.165,hipY,0);body.add(l);
      const sh=o.long?LEG-.02:.27;
      mk(rbox(.31,sh,.32,.045,4),cloth(o.shorts),l,0,.03-sh/2,0);
      if(!o.long){mk(rbox(.235,.2,.25,.04),skinMat(o.skin),l,0,-.27,0);
        mk(rbox(.265,.25,.28,.045),cloth(o.sock),l,0,-LEG+.14,0);mk(rbox(.272,.035,.287,.015),cloth(o.trim),l,0,-LEG+.235,0);}
      mk(rbox(.29,.17,.42,.075,5),plain(o.shoe,.45),l,0,-LEG-.065,.055);
      mk(rbox(.295,.045,.43,.02),plain('#dcdcdc',.6),l,0,-LEG-.13,.055);this.legs.push(l);}
    // Kopf
    const head=this.head=new THREE.Group();head.position.y=TH+.012;torso.add(head);
    mk(rbox(HW,HH,HD,.06,5),skinMat(o.skin),head,0,HH/2,0);
    for(const s of[-1,1])mk(rbox(.05,.1,.09,.02),skinMat(o.skin),head,s*(HW/2+.012),HH*.43,-.01);
    this.G=neuesGesicht();this.face=new THREE.Mesh(new THREE.PlaneGeometry(HW*.93,HH*.93),this.G.m);this.face.position.set(0,HH*.47,HD/2+.004);head.add(this.face);
    const hm=hairMat(o.hair),hd=hairDef(o.style,o.seed*7+3);
    const capG=mergeGeometries(hd.cap.map(g=>tan0(g.index?g.toNonIndexed():g)));mk(capG,hm,head);
    if(hd.T.length){if(o.dyn){this.tufts=hd.T.map(t=>{const q=mk(tuftGeo(t.l,t.w),hm,head,...t.p);q.userData=t;q.rotation.order='YXZ';q.rotation.set(t.tilt,t.yaw,0);return q});}
      else{const gs=hd.T.map(t=>{const g=tuftGeo(t.l,t.w).toNonIndexed();Eu.set(t.tilt,t.yaw,0,'YXZ');M4.compose(V.set(...t.p),Q.setFromEuler(Eu),ONE);g.applyMatrix4(M4);const T=g.attributes.tg,q=new THREE.Vector3();for(let i=0;i<T.count;i++){q.fromBufferAttribute(T,i).transformDirection(M4);T.setXYZ(i,q.x,q.y,q.z);}return g});mk(mergeGeometries(gs),hm,head);}}
    if(o.beard){const b=[];const add=(w,h,d,x,y,z)=>{const g=new RoundedBoxGeometry(w,h,d,3,.025);g.translate(x,y,z);b.push(g)};
      add(HW+.03,.075,.1,0,.022,HD/2-.03);for(const s of[-1,1])add(.045,.2,.17,s*(HW/2),.1,HD/2-.1);mk(mergeGeometries(b.map(g=>tan0(g))),hm,head);}
    this.pose({});
  }
  // alle Winkel in rad
  pose({x=0,y=0,z=0,ry=0,tiltX=0,tiltZ=0,lean=0,twist=0,aL=[0,0],aR=[0,0],lL=0,lR=0,hy=0,hp=0,hr=0,bob=0,expr='neutral',blink=0,look=[0,0],spread=.04,spin=0,sq=0,breath=0,mouth=null,tear=0}){
    const r=this.root;r.rotation.order='YXZ';r.position.set(x,y,z);r.rotation.set(tiltX,ry,tiltZ);
    this.body.position.y=bob;this.body.rotation.y=spin;this.body.scale.set(1+sq*.5,1-sq,1+sq*.5);this.torso.scale.set(1+breath*.6,1+breath,1+breath);this.torso.rotation.set(lean,twist,0);
    this.arms[0].rotation.set(aL[0],0,-aL[1]-.05);this.arms[1].rotation.set(aR[0],0,aR[1]+.05);
    // Gelenk rückt beim Abspreizen in den Rumpf, sonst klafft eine Lücke zwischen Ärmel und Schulter
    [aL[1],aR[1]].forEach((q,i)=>{const o=Math.sin(Math.min(1.57,Math.max(0,q+.05)));this.arms[i].position.x=(i?1:-1)*(TW/2+.105-.13*o);});
    this.legs[0].rotation.set(lL,0,-spread);this.legs[1].rotation.set(lR,0,spread);
    this.head.rotation.set(hp,hy,hr,'YXZ');{const G=this.G,m=mimik(expr),L=blink===true?1:(+blink||0),q=x=>Math.round(x*40)/40;const key=[...Object.values(m).map(x=>Math.round(x*4)/4),q(m.e),q(L),q(look[0]),q(look[1]),mouth==null?'-':q(mouth),q(tear)].join();if(key!==G.k){G.k=key;malGesicht(G.g,m,L,look,mouth,tear,0);G.t.needsUpdate=true;}}
  }
  run(ph,amp=1){return{aL:[Math.sin(ph)*1.0*amp,.08],aR:[-Math.sin(ph)*1.0*amp,.08],lL:-Math.sin(ph)*.95*amp,lR:Math.sin(ph)*.95*amp,bob:Math.abs(Math.cos(ph))*.07*amp,lean:.16*amp,twist:Math.sin(ph)*.12*amp}}
  idle(t,s=0){return{aL:[Math.sin(t*2+s)*.08,.06],aR:[-Math.sin(t*2+s)*.08,.06],bob:Math.sin(t*3+s)*.012,hy:Math.sin(t*.9+s)*.18,hp:Math.sin(t*1.3+s)*.04,lean:.03,blink:((t*1+s*1.7)%3.1)<.12}}
  // Haare reagieren auf eine Kugel (Weltkoordinaten)
  hairHit(ball,rad,dir,amount){if(!this.tufts)return;this.root.updateMatrixWorld(true);const inv=M4.copy(this.head.matrixWorld).invert();const b=ball.clone().applyMatrix4(inv),d=dir.clone().transformDirection(inv);
    for(const q of this.tufts){const t=q.userData,dist=Math.hypot(b.x-t.p[0],b.y-t.p[1]-t.l*.5,b.z-t.p[2]);const k=Math.max(0,1-dist/(rad+.24))*amount;
      q.rotation.set(t.tilt+d.z*k*1.1,t.yaw,-d.x*k*1.3);}}
}
