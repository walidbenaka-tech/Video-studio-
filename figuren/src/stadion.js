// Stadion bei Abendsonne: Rasen, Tor, Tribünen, Klötzchen-Fans, Flutlicht, Banden.
import * as THREE from 'three';
import { rng, canvasTex, rbox, cloth, plain } from './figuren.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const SUN=new THREE.Vector3(-.58,.46,-.56).normalize();

export function buildStadium(R,scene){
  const S={};
  // Himmel
  const sky=new THREE.Mesh(new THREE.SphereGeometry(400,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{sun:{value:SUN}},
    vertexShader:`varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 d;uniform vec3 sun;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec3 D=normalize(d);float y=max(D.y,0.);vec3 c=mix(vec3(1.05,.62,.36),vec3(.30,.46,.82),smoothstep(0.,.55,y));float s=max(dot(D,sun),0.);c+=vec3(1.3,.7,.3)*pow(s,6.)*.5+vec3(3.,2.2,1.4)*pow(s,200.);
    vec2 p=D.xz/(y+.18)*2.2;float f=n(p)*.5+n(p*2.1)*.25+n(p*4.3)*.13+n(p*8.7)*.06;f=smoothstep(.42,.75,f)*smoothstep(.02,.2,y);c=mix(c,mix(vec3(.62,.5,.6),vec3(1.5,1.0,.75),pow(s,2.)*.6+.35),f*.75);
    if(D.y<0.)c=mix(c,vec3(.10,.16,.06),smoothstep(0.,-.08,D.y));gl_FragColor=vec4(c,1.);}`}));
  sky.frustumCulled=false;scene.add(sky);
  const es=new THREE.Scene();es.add(sky.clone());const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(es,.02,.1,1000).texture;scene.environmentIntensity=.42;
  const sun=S.sun=new THREE.DirectionalLight('#ffd4ab',3.7);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;sun.shadow.radius=3.2;scene.add(sun,sun.target);
  S.focusSun=(x,z,ext=16)=>{const c=sun.shadow.camera;c.left=-ext;c.right=ext;c.top=ext;c.bottom=-ext;c.near=1;c.far=120;c.updateProjectionMatrix();sun.target.position.set(x,0,z);sun.position.set(x,0,z).addScaledVector(SUN,60);sun.target.updateMatrixWorld();};
  const fill=new THREE.DirectionalLight('#bcd2ff',.75);fill.position.set(30,40,-10);scene.add(fill);
  const front=new THREE.DirectionalLight('#ffe6cc',.3);front.position.set(10,14,-40);scene.add(front);
  scene.fog=new THREE.Fog('#d99a72',60,420);

  // Rasen
  const r=rng(9);
  const gt=canvasTex(1024,1024,(g,w,h)=>{const im=g.createImageData(w,h);for(let i=0;i<w*h;i++){const k=.72+r()*.42,b=r();im.data[i*4]=78*k+b*22;im.data[i*4+1]=134*k+b*8;im.data[i*4+2]=40*k;im.data[i*4+3]=255;}g.putImageData(im,0,0);
    g.globalAlpha=.35;for(let i=0;i<9000;i++){g.strokeStyle=['#8fbf4a','#3c7a22','#a9cf60','#2c6218'][i&3];g.lineWidth=1.3;const x=r()*w,y=r()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*7,y-5-r()*9);g.stroke();}});
  gt.wrapS=gt.wrapT=THREE.RepeatWrapping;gt.anisotropy=8;
  const gm=new THREE.MeshStandardMaterial({map:gt,roughness:.95});
  const stripe=`float st=smoothstep(-.06,.06,sin(vW.z*.5712));vec3 gc=mix(vec3(.82,.88,.80),vec3(1.16,1.14,1.04),st);
    float mac=sin(vW.x*.7+sin(vW.z*.31)*2.)*sin(vW.z*.53+sin(vW.x*.23)*2.);gc*=1.+.07*mac;`;
  gm.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <map_fragment>',`vec3 g1=texture2D(map,vW.xz*.45).rgb,g2=texture2D(map,vW.xz*.093+.3).rgb;diffuseColor.rgb*=mix(g1,g2,.4);${stripe}diffuseColor.rgb*=gc;
    // Linien
    vec2 q=vW.xz;float w=.06,L=0.;
    #define SEG(a,b) (1.-smoothstep(w,w+.025,abs((a)-(b))))
    float ax=abs(q.x);
    L=max(L,SEG(q.y,0.)*step(ax,34.));L=max(L,SEG(ax,34.)*step(0.,q.y));
    L=max(L,SEG(q.y,16.5)*step(ax,20.2));L=max(L,SEG(ax,20.16)*step(0.,q.y)*step(q.y,16.5));
    L=max(L,SEG(q.y,5.5)*step(ax,9.2));L=max(L,SEG(ax,9.16)*step(0.,q.y)*step(q.y,5.5));
    L=max(L,1.-smoothstep(.11,.14,length(q-vec2(0.,11.))));
    L=max(L,SEG(length(q-vec2(0.,11.)),9.15)*step(16.5,q.y));
    L=max(L,SEG(q.y,52.5)*step(ax,34.));L=max(L,SEG(length(q-vec2(0.,52.5)),9.15));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.94,.9),L*.9);`);};
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(130,160).rotateX(-Math.PI/2),gm);ground.position.z=45;ground.receiveShadow=true;scene.add(ground);
  // Grashalme nahe am Geschehen, mit Wind
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-.008,0,0,.008,0,0,.003,.07,.012]),3));bg.setAttribute('normal',new THREE.BufferAttribute(new Float32Array([0,1,0,0,1,0,0,1,.2]),3));
  const N=52000,gi=S.grass=new THREE.InstancedMesh(bg,new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.8,side:THREE.DoubleSide}),N);
  {const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),c=new THREE.Color();for(let i=0;i<N;i++){const a=r()*6.283,d=Math.sqrt(r())*5.5;e.set((r()-.5)*.5,r()*6.28,(r()-.5)*.5);const s=.55+r()*.85;m.compose(new THREE.Vector3(Math.cos(a)*d,0,Math.sin(a)*d),q.setFromEuler(e),new THREE.Vector3(1.1,s,1));gi.setMatrixAt(i,m);c.setHSL(.235+r()*.035,.5+r()*.1,.2+r()*.07);gi.setColorAt(i,c);}}
  S.wind={value:0};gi.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'));s.uniforms.uT=S.wind;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;').replace('#include <begin_vertex>','#include <begin_vertex>\nfloat ph=instanceMatrix[3].x*1.7+instanceMatrix[3].z*1.1;transformed.x+=position.y*.3*sin(uT*2.4+ph);');};
  gi.receiveShadow=true;gi.frustumCulled=false;scene.add(gi);

  // Tor
  const goal=new THREE.Group(),pm2=plain('#fbfbf6',.35);const post=(a,b)=>{const d=b.clone().sub(a),g=new THREE.CylinderGeometry(.07,.07,d.length(),12);const m=new THREE.Mesh(g,pm2);m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());m.castShadow=true;goal.add(m)};
  const v=(x,y,z)=>new THREE.Vector3(x,y,z);post(v(-3.66,0,0),v(-3.66,2.5,0));post(v(3.66,0,0),v(3.66,2.5,0));post(v(-3.72,2.5,0),v(3.72,2.5,0));for(const s of[-1,1]){post(v(s*3.66,0,-2),v(s*3.66,2.1,-1.6));}
  scene.add(goal);
  // Netz: Gitter, das sich beim Treffer beult
  const nx=46,ny=16,nz=12;const pts=[],idx=[];const add=(f,a,b)=>{const o=pts.length;for(let j=0;j<=b;j++)for(let i=0;i<=a;i++)pts.push(f(i/a,j/b));for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){const k=o+j*(a+1)+i;if(i<a)idx.push(k,k+1);if(j<b)idx.push(k,k+a+1);}};
  add((u,w)=>v(-3.66+u*7.32,w*2.2,-2+.35*w),nx,ny);add((u,w)=>v(-3.66+u*7.32,2.2+w*.3,-1.65+1.65*w),nx,nz);for(const s of[-1,1])add((u,w)=>v(s*3.66,w*(2.2+.3*u),(-2+.35*w)*(1-u)),nz,ny);
  const ng=new THREE.BufferGeometry();ng.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pts.flatMap(p=>[p.x,p.y,p.z])),3));ng.setIndex(idx);
  const net=new THREE.LineSegments(ng,new THREE.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:.55}));scene.add(net);
  S.netHit=(p,k,t)=>{const a=ng.attributes.position;pts.forEach((q,i)=>{const d=Math.hypot(q.x-p.x,q.y-p.y);const m=k*Math.exp(-d*d*1.1)*(q.z<-1?1:.3)+k*.05*Math.sin(d*5-t*14)*Math.exp(-d*.5);a.setXYZ(i,q.x,q.y,q.z-m*.75+.012*Math.sin(t*2+q.x*2+q.y));});a.needsUpdate=true;};S.netHit(v(0,1,0),0,0);

  // Tribünen (Schüssel) mit Fans
  const steps=[];const seat=[];const conc=plain('#8f8a88',.9),rows=26;
  const side=(ax,len,rot,ox,oz)=>{for(let i=0;i<rows;i++){const up=i>=13;const y=1.1+i*.62+(up?2.6:0),d=4+i*.95+(up?.4:0);const g=new THREE.BoxGeometry(len+d*.0+i*1.7,.62,.98);g.translate(0,y-.31,-d);g.rotateY(rot);g.translate(ox,0,oz);steps.push(g);
      const n=Math.floor((len+i*1.7)/.78);for(let j=0;j<n;j++){if(r()<.07)continue;const x=(j+.5)/n*(len+i*1.7)-(len+i*1.7)/2+(r()-.5)*.14;if(Math.abs(((x+200)%14)-7)<.55)continue;const p=v(x,y,-d+.1).applyAxisAngle(v(0,1,0),rot).add(v(ox,0,oz));seat.push([p,rot]);}}
    const w=new THREE.BoxGeometry(len+24,2.5,.5);w.translate(0,1.1+13*.62+1,-4-12.6*.95-.2);w.rotateY(rot);w.translate(ox,0,oz);steps.push(w);};
  side(0,74,0,0,-3.5);side(0,104,Math.PI/2,-37,48);side(0,104,-Math.PI/2,37,48);side(0,74,Math.PI,0,100);
  const st=new THREE.Mesh(mergeGeometries(steps),conc);st.receiveShadow=true;scene.add(st);
  // Fan = Körper+Kopf+Arme+Haar in einem Mesh, Farbe per Instanz, Bewegung im Vertexshader
  const part=(w,h,d,x,y,z,c)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);const n=g.attributes.position.count;const a=new Float32Array(n);a.fill(c);g.setAttribute('pt',new THREE.BufferAttribute(a,1));return g};
  const fan=mergeGeometries([part(.44,.55,.26,0,.55,0,0),part(.32,.32,.3,0,1.0,0,1),part(.35,.12,.33,0,1.17,-.01,2),part(.12,.45,.14,-.29,.6,.05,3),part(.12,.45,.14,.29,.6,.05,3),part(.05,.07,.01,-.075,1.0,.155,4),part(.05,.07,.01,.075,1.0,.155,4)]);
  const F=seat.length,fm=new THREE.MeshStandardMaterial({roughness:.85});const crowd=new THREE.InstancedMesh(fan,fm,F);
  S.crowdU={t:{value:0},blue:{value:0},white:{value:0}};
  const kind=new Float32Array(F*2);{const m=new THREE.Matrix4(),q=new THREE.Quaternion(),c=new THREE.Color();seat.forEach(([p,rot],i)=>{q.setFromAxisAngle(v(0,1,0),rot+(r()-.5)*.3);const s=.92+r()*.2;m.compose(p,q,v(s,s,s));crowd.setMatrixAt(i,m);
      const cro=p.x+p.z*.12+(r()-.5)*16>3;const pal=cro?['#2b57c4','#d8262f','#f3f0ea','#2b57c4','#d8262f','#1b3a8c']:['#a81f2c','#a81f2c','#f0ece2','#1f6b3c','#8c1722','#f0ece2'];c.set(pal[Math.floor(r()*6)]);crowd.setColorAt(i,c);kind[i*2]=cro?1:0;kind[i*2+1]=r()*100;});}
  fan.setAttribute('kd',new THREE.InstancedBufferAttribute(kind,2));
  fm.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:S.crowdU.t,uB:S.crowdU.blue,uW:S.crowdU.white});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float pt;attribute vec2 kd;uniform float uT,uB,uW;varying float vP,vR;').replace('#include <begin_vertex>',`#include <begin_vertex>
      vP=pt;vR=fract(kd.y*.137);float e=mix(uW,uB,kd.x);float ph=kd.y*6.;float up=e*(.6+.4*fract(kd.y*.77));
      if(pt>2.5&&pt<3.5){float a=up*(2.5+.3*sin(uT*9.+ph));float yy=transformed.y-.8;float zz=transformed.z;transformed.y=.8+yy*cos(a)+zz*sin(a);transformed.z=zz*cos(a)-yy*sin(a);}
      transformed.y+=.03*sin(uT*2.5+ph)+up*.3*abs(sin(uT*7.+ph));transformed.x+=.03*sin(uT*1.7+ph);`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vP,vR;').replace('#include <color_fragment>',`vec3 sk=mix(vec3(.80,.52,.36),vec3(.32,.17,.10),step(.72,vR));vec3 hr=mix(vec3(.10,.06,.04),vec3(.45,.28,.10),step(.6,fract(vR*7.)));
      diffuseColor.rgb=vP<.5?vColor.rgb:vP<1.5?sk:vP<2.5?hr:vP<3.5?mix(vColor.rgb,sk,.35):vec3(.03);`);};
  crowd.frustumCulled=false;scene.add(crowd);

  // Dach + Flutlicht + Lichtkegel
  const roofM=new THREE.MeshStandardMaterial({color:'#e9e4dc',roughness:.6,side:THREE.DoubleSide});
  const lampM=new THREE.MeshBasicMaterial({color:new THREE.Color(5,4.6,3.9)});
  const coneM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,vertexShader:`varying vec2 u;varying vec3 nn,vv;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);nn=normalize(normalMatrix*normal);vv=normalize(-p.xyz);gl_Position=projectionMatrix*p;}`,fragmentShader:`varying vec2 u;varying vec3 nn,vv;void main(){float a=pow(abs(dot(nn,vv)),2.2)*pow(u.y,2.4)*.10;gl_FragColor=vec4(vec3(1.,.9,.72)*a,a);}`});
  const roof=(len,rot,ox,oz)=>{const G=new THREE.Group();G.position.set(ox,0,oz);G.rotation.y=rot;const m=new THREE.Mesh(new THREE.BoxGeometry(len+50,.5,17),roofM);m.position.set(0,24.5,-22);m.rotation.x=.12;G.add(m);
    const tr=new THREE.Mesh(new THREE.BoxGeometry(len+30,.7,.5),plain('#5b5a60',.5));tr.position.set(0,23,-13.6);G.add(tr);
    for(let i=0;i<7;i++){const x=(i-3)*len/6.6;const l=new THREE.Mesh(new THREE.BoxGeometry(4.4,.75,.3),lampM);l.position.set(x,22.4,-13.3);l.rotation.x=-.5;G.add(l);
      if(i%2){const c=new THREE.Mesh(new THREE.CylinderGeometry(1.4,8,30,24,1,true),coneM);c.position.set(x,10,-3);c.rotation.x=-.62;G.add(c);}}
    scene.add(G);};
  roof(74,0,0,-3.5);roof(104,Math.PI/2,-37,48);roof(104,-Math.PI/2,37,48);roof(74,Math.PI,0,100);
  // Banden
  const words=['ROUND OF 32','PORTUGAL  v  CROATIA','TORONTO','WHAT A NIGHT'];
  const bt=canvasTex(4096,64,(g,w,h)=>{const cs=['#0f3d8f','#8f1522','#0b6b4a','#c98a12'];for(let i=0;i<8;i++){g.fillStyle=cs[i%4];g.fillRect(i*512,0,512,h);g.fillStyle='#fff8ea';g.font='700 40px Lora, serif';g.textAlign='center';g.textBaseline='middle';g.fillText(words[i%4],i*512+256,34);}});bt.wrapS=THREE.RepeatWrapping;
  const bm=new THREE.MeshStandardMaterial({map:bt,emissiveMap:bt,emissive:'#fff',emissiveIntensity:.55,roughness:.4});S.band=bt;
  for(const[len,rot,x,z]of[[66,0,0,-5.2],[96,Math.PI/2,-37.6,48],[96,-Math.PI/2,37.6,48]]){const g=new THREE.PlaneGeometry(len,1.0);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*len/64);const m=new THREE.Mesh(g,bm);m.position.set(x,.5,z);m.rotation.y=rot;scene.add(m);const b=new THREE.Mesh(new THREE.BoxGeometry(len,1.02,.12),plain('#33343a'));b.position.set(x-Math.sin(rot)*.08,.5,z-Math.cos(rot)*.08);b.rotation.y=rot;b.castShadow=true;scene.add(b);}
  // Fahnen im Oberrang
  const flagT=[canvasTex(96,64,(g,w,h)=>{g.fillStyle='#d8262f';g.fillRect(0,0,w,22);g.fillStyle='#fff';g.fillRect(0,21,w,22);g.fillStyle='#2146a8';g.fillRect(0,43,w,21);}),canvasTex(96,64,(g,w,h)=>{g.fillStyle='#1f6b3c';g.fillRect(0,0,38,h);g.fillStyle='#c5202c';g.fillRect(38,0,58,h);})];
  S.flags=[];for(let i=0;i<26;i++){const cro=i%2;const g=new THREE.PlaneGeometry(2.3,1.5,8,1);g.translate(1.15,0,0);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:flagT[cro?0:1],side:THREE.DoubleSide,roughness:.8}));const x=cro?6+r()*30:-6-r()*30;const row=3+Math.floor(r()*8);m.position.set(x,1.1+row*.62+2.1,-3.5-4-row*.95+.3);m.userData.ph=r()*9;S.flags.push(m);scene.add(m);}
  S.update=(t)=>{S.wind.value=t;S.crowdU.t.value=t;bt.offset.x=t*.02;for(const f of S.flags){f.rotation.z=.35*Math.sin(t*2.6+f.userData.ph);const p=f.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.16*p.getX(i)*Math.sin(t*7+p.getX(i)*2.6+f.userData.ph));p.needsUpdate=true;}};
  return S;
}
export function ballTexture(){return canvasTex(1024,512,(g,w,h)=>{g.fillStyle='#f7f5ef';g.fillRect(0,0,w,h);const c=['#1d4fbf','#d6402b','#1f8a56','#e0a020'];
  for(let i=0;i<4;i++){const x=i*w/4;g.fillStyle=c[i];g.beginPath();g.moveTo(x,h*.2);g.bezierCurveTo(x+w*.10,h*.32,x+w*.02,h*.62,x+w*.13,h*.8);g.bezierCurveTo(x+w*.04,h*.74,x-w*.03,h*.5,x,h*.2);g.fill();g.strokeStyle='#cfcabd';g.lineWidth=4;g.beginPath();g.moveTo(x+w*.06,0);g.bezierCurveTo(x+w*.18,h*.3,x+w*.02,h*.65,x+w*.15,h);g.stroke();}
  g.fillStyle='rgba(60,50,40,.05)';for(let i=0;i<5000;i++)g.fillRect((i*7919)%w,(i*104729)%h,2,2);});}
