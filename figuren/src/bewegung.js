// Bewegung: Foot Locking, Ein-Knochen-IK, einfaches Motion Matching, Motion Warping, Ballphysik (Schwerkraft, Luftwiderstand, Magnus), Stoffsimulation.
import * as THREE from 'three';
import { DIM } from './figuren.js';
const L=DIM.SHOE+DIM.LEG; // Hüfthöhe = Beinlänge
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
// --- Motion Matching: kleine Clip-Datenbank, Merkmale (Tempo, Beschleunigung) -> die zwei nächsten Clips werden gemischt
const CLIPS=[{n:'stand',f:[0,0],step:.45,duty:.95,arm:.05,lean:.03,tw:.02,fly:0,sp:.10},{n:'walk',f:[1.4,0],step:.62,duty:.92,arm:.45,lean:.05,tw:.07,fly:0,sp:.18},{n:'jog',f:[3.4,0],step:1.12,duty:.68,arm:.85,lean:.13,tw:.12,fly:.07,sp:.28},{n:'sprint',f:[6.8,0],step:1.75,duty:.56,arm:1.2,lean:.24,tw:.17,fly:.12,sp:.34},{n:'accel',f:[4,5],step:1.05,duty:.66,arm:1.15,lean:.32,tw:.15,fly:.05,sp:.3},{n:'brake',f:[2.5,-6],step:.9,duty:.8,arm:.6,lean:-.14,tw:.06,fly:.02,sp:.32}];
export function match(v,a){const d=CLIPS.map(c=>[Math.hypot((c.f[0]-v)/2.2,(c.f[1]-a)/5),c]).sort((x,y)=>x[0]-y[0]).slice(0,2);const w0=1/(d[0][0]**2+.02),w1=1/(d[1][0]**2+.02),k=w1/(w0+w1);const o={};for(const q in d[0][1])if(typeof d[0][1][q]==='number')o[q]=d[0][1][q]*(1-k)+d[1][1][q]*k;return o;}
// --- Gangzyklus aus zurückgelegtem Weg: Standfuß bleibt am Boden stehen (Foot Lock), Hüfthöhe folgt aus dem Beinwinkel
export function gait(path,t,{t0=-2,ph0=0,dt=1/30}={}){
  let ph=ph0,v=0;const V=(q)=>{const a=path(q-.015),b=path(q+.015);return Math.hypot(b[0]-a[0],b[1]-a[1])/.03};
  const n=Math.max(1,Math.ceil((t-t0)/dt));const h=(t-t0)/n;for(let i=0;i<n;i++){const vv=V(t0+(i+.5)*h);ph+=vv*h/(2*match(vv,0).step);}
  v=V(t);const acc=(V(t+.06)-V(t-.06))/.12,c=match(v,acc);const D=Math.min(1.05,c.step*c.duty*1.0);const cyc=2*c.step;
  const leg=(k)=>{const u=(((ph+k)%1)+1)%1,s=u*cyc;if(s<D)return{f:D/2-s,st:1,s};const w=(s-D)/(cyc-D);return{f:-D/2+D*(w*w*(3-2*w)),st:0,s:w}};
  const a=leg(0),b=leg(.5);const go=cl(v/.8);const th=q=>-Math.asin(cl(q.f/L,-.85,.85))*go;const A=th(a),B=th(b);
  const hs=q=>L*Math.cos(q)-L;let bob;const end=hs(Math.asin(cl(D/2/L,0,.85)))*go;if(a.st)bob=hs(A);else if(b.st)bob=hs(B);else{const u=(((ph*2)%1)+1)%1,s=u*c.step,w=cl((s-D)/Math.max(.001,c.step-D));bob=end+4*w*(1-w)*c.fly;}
  if(a.st&&b.st)bob=Math.min(hs(A),hs(B));
  const S=Math.sin(ph*6.2832);return{lL:A,lR:B,bob,aL:[(B)*c.arm*1.15,.07],aR:[(A)*c.arm*1.15,.07],lean:c.lean,twist:S*c.tw,hr:S*.03,v,clip:c,ph,strike:[a,b]};}
export const mixPose=(a,b,k)=>{const o={...a};for(const q in b){const x=a[q],y=b[q];if(Array.isArray(y))o[q]=y.map((e,i)=>(x?.[i]??0)*(1-k)+e*k);else if(typeof y==='number')o[q]=(x??0)*(1-k)+y*k;else o[q]=k>.5?y:x;}return o;};
// --- IK: starres Glied (Arm oder Bein) zeigt auf einen Weltpunkt
const v=new THREE.Vector3();
export function aimLimb(fig,limb,world,k=1){fig.root.updateMatrixWorld(true);const g=(limb[0]==='a'?fig.arms:fig.legs)[limb[1]==='L'?0:1];v.copy(world);g.parent.worldToLocal(v);v.sub(g.position).normalize();
  const rx=Math.atan2(-v.z,-v.y),l=Math.hypot(v.y,v.z),rz=Math.atan2(v.x,l);const q0=g.quaternion.clone(),q1=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,-1,0),v);g.quaternion.copy(q0.slerp(q1,k));}
// --- Motion Warping: verschiebt eine Bewegung so, dass sie zum Zeitpunkt tc genau am Ziel ist
export const warp=(t,tc,w,off)=>{const u=cl(1-Math.abs(t-tc)/w);const k=u*u*(3-2*u);return off.map(o=>o*k)};
// --- Ballflug mit Magnus-Effekt: Startgeschwindigkeit wird numerisch gelöst, damit der Ball genau ankommt
export function shot(p0,p1,T,spin=[0,0,0],{kd=.013,km=.0052,g=9.81}={}){
  const N=90,h=T/N;const sim=(v0,rec)=>{let p=[...p0],u=[...v0];const out=rec?[[...p]]:null;for(let i=0;i<N;i++){const s=Math.hypot(...u);const a=[-kd*s*u[0]+km*s*(spin[1]*u[2]-spin[2]*u[1])/5,-g-kd*s*u[1]+km*s*(spin[2]*u[0]-spin[0]*u[2])/5,-kd*s*u[2]+km*s*(spin[0]*u[1]-spin[1]*u[0])/5];for(let k=0;k<3;k++){u[k]+=a[k]*h;p[k]+=u[k]*h;}if(rec)out.push([...p]);}return rec?out:p;};
  let v0=[(p1[0]-p0[0])/T,(p1[1]-p0[1])/T+.5*g*T,(p1[2]-p0[2])/T];for(let it=0;it<12;it++){const e=sim(v0);for(let k=0;k<3;k++)v0[k]+=(p1[k]-e[k])/T*.95;}
  const tr=sim(v0,true);return t=>{const x=cl(t/T)*N,i=Math.min(N-1,Math.floor(x)),f=x-i;return tr[i].map((q,k)=>q+(tr[i+1][k]-q)*f)};}
// --- Stoff: Verlet-Gitter mit Abstandsbedingungen (Fahnen, Tornetz)
export class Cloth{
  constructor(nx,ny,rest,pinned){this.nx=nx;this.ny=ny;this.rest=rest;this.pin=pinned;this.reset();const c=[];const d=(a,b)=>c.push([a,b,Math.hypot(...rest[a].map((q,i)=>q-rest[b][i]))]);const id=(i,j)=>j*(nx+1)+i;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){if(i<nx)d(id(i,j),id(i+1,j));if(j<ny)d(id(i,j),id(i,j+1));}this.con=c;}
  reset(){this.p=new Float32Array(this.rest.flat());this.o=this.p.slice();}
  step(dt,force,{damp=.985,it=4,sphere=null,back=0}={}){const{p,o,rest}=this;for(let i=0;i<rest.length;i++){if(this.pin(i))continue;const f=force(i,p[i*3],p[i*3+1],p[i*3+2]);for(let k=0;k<3;k++){const q=p[i*3+k];let a=f[k]+back*(rest[i][k]-q);p[i*3+k]=q+(q-o[i*3+k])*damp+a*dt*dt;o[i*3+k]=q;}}
    if(sphere)for(let i=0;i<rest.length;i++){if(this.pin(i))continue;const dx=p[i*3]-sphere.x,dy=p[i*3+1]-sphere.y,dz=p[i*3+2]-sphere.z,d=Math.hypot(dx,dy,dz);if(d<sphere.r){const k=sphere.r/Math.max(d,.001);p[i*3]=sphere.x+dx*k;p[i*3+1]=sphere.y+dy*k;p[i*3+2]=Math.min(sphere.z+dz*k,sphere.z-Math.sqrt(Math.max(0,sphere.r**2-dx*dx-dy*dy)));}}
    for(let n=0;n<it;n++)for(const[a,b,l]of this.con){const dx=p[b*3]-p[a*3],dy=p[b*3+1]-p[a*3+1],dz=p[b*3+2]-p[a*3+2],d=Math.hypot(dx,dy,dz)||1e-5,s=(d-l)/d*.5,A=this.pin(a),B=this.pin(b);if(A&&B)continue;const ka=A?0:B?2:1,kb=B?0:A?2:1;p[a*3]+=dx*s*ka;p[a*3+1]+=dy*s*ka;p[a*3+2]+=dz*s*ka;p[b*3]-=dx*s*kb;p[b*3+1]-=dy*s*kb;p[b*3+2]-=dz*s*kb;}}
}
