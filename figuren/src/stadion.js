// Stadion bei Abendsonne: Rasen, Tor, Tribünen, Klötzchen-Fans, Flutlicht, Banden.
import * as THREE from 'three';
import { rng, canvasTex, rbox, cloth, plain } from './figuren.js';
import { U, NOISE, kino } from './kino.js';
import { Cloth } from './bewegung.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const SUN=new THREE.Vector3(-.58,.46,-.56).normalize();U.sunW.value.copy(SUN);

export function buildStadium(R,scene){
  const S={};
  // Himmel
  const sky=new THREE.Mesh(new THREE.SphereGeometry(400,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{sun:{value:SUN}},
    vertexShader:`varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 d;uniform vec3 sun;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec3 D=normalize(d);float y=max(D.y,0.);vec3 bR=vec3(5.8,13.5,33.1)*.03,bM=vec3(.42);float mu=dot(D,normalize(sun));float m=1./(y+.12*pow(1.02-y,9.)+.06);vec3 ext=exp(-(bR*.55+bM*.22)*m);float pR=.75*(1.+mu*mu),pM=.119*(1.-.5776)/pow(1.5776-1.52*mu,1.5);vec3 sL=exp(-(bR*.9+bM*.3)*1.6)*vec3(4.6,3.9,3.5);vec3 sc=sL*(bR*pR*.62+bM*pM*2.)/(bR+bM)*(1.-ext);vec3 c=mix(vec3(1.05,.62,.36),vec3(.26,.44,.86),smoothstep(0.,.5,y))*.72+sc*.75;float s=max(dot(D,sun),0.);c+=vec3(1.3,.7,.3)*pow(s,6.)*.5+vec3(3.,2.2,1.4)*pow(s,200.);
    vec2 p=D.xz/(y+.18)*2.2;float f=n(p)*.5+n(p*2.1)*.25+n(p*4.3)*.13+n(p*8.7)*.06;f=smoothstep(.42,.75,f)*smoothstep(.02,.2,y);c=mix(c,mix(vec3(.62,.5,.6),vec3(1.5,1.0,.75),pow(s,2.)*.6+.35),f*.75);
    if(D.y<0.)c=mix(c,vec3(.10,.16,.06),smoothstep(0.,-.08,D.y));gl_FragColor=vec4(c,1.);}`}));
  sky.frustumCulled=false;scene.add(sky);
  const es=new THREE.Scene();es.add(sky.clone());const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(es,.02,.1,1000).texture;scene.environmentIntensity=.42;
  const sun=S.sun=new THREE.DirectionalLight('#ffd4ab',3.7);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;sun.shadow.radius=3.2;scene.add(sun,sun.target);
  S.focusSun=(x,z,ext=16)=>{const c=sun.shadow.camera;c.left=-ext;c.right=ext;c.top=ext;c.bottom=-ext;c.near=1;c.far=120;c.updateProjectionMatrix();sun.target.position.set(x,0,z);sun.position.set(x,0,z).addScaledVector(SUN,60);sun.target.updateMatrixWorld();};
  const fill=new THREE.DirectionalLight('#bcd2ff',.75);fill.position.set(30,40,-10);scene.add(fill);
  const front=new THREE.DirectionalLight('#ffe6cc',.3);front.position.set(10,14,-40);scene.add(front);
  scene.fog=new THREE.Fog('#d9a688',90,520);

  // Rasen
  const r=rng(9);
  const gt=canvasTex(1024,1024,(g,w,h)=>{const im=g.createImageData(w,h);for(let i=0;i<w*h;i++){const k=.72+r()*.42,b=r();im.data[i*4]=78*k+b*22;im.data[i*4+1]=134*k+b*8;im.data[i*4+2]=40*k;im.data[i*4+3]=255;}g.putImageData(im,0,0);
    g.globalAlpha=.35;for(let i=0;i<9000;i++){g.strokeStyle=['#8fbf4a','#3c7a22','#a9cf60','#2c6218'][i&3];g.lineWidth=1.3;const x=r()*w,y=r()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*7,y-5-r()*9);g.stroke();}});
  gt.wrapS=gt.wrapT=THREE.RepeatWrapping;gt.anisotropy=8;
  const gm=new THREE.MeshStandardMaterial({map:gt,roughness:.95});
  const stripe=`float st=smoothstep(-.06,.06,sin(vW.z*.5712));vec3 gc=mix(vec3(.82,.88,.80),vec3(1.16,1.14,1.04),st);
    float mac=sin(vW.x*.7+sin(vW.z*.31)*2.)*sin(vW.z*.53+sin(vW.x*.23)*2.);gc*=1.+.07*mac;`;
  S.refl=new THREE.WebGLRenderTarget(540,960,{type:THREE.HalfFloatType});const GU=S.GU={tR:{value:S.refl.texture},mR:{value:new THREE.Matrix4()},pud:U.pud,uT:U.t,bio:U.bio,bioR:U.bioR,sW:U.sunW,disp:{value:0}};
  const patchGround=(m,disp)=>{m.customProgramCacheKey=()=>'ground'+disp;m.onBeforeCompile=s=>{Object.assign(s.uniforms,GU);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec4 vR;uniform mat4 mR;uniform vec4 pud;'+NOISE).replace('#include <begin_vertex>',`#include <begin_vertex>
      vW=(modelMatrix*vec4(position,1.)).xyz;${disp?'float rl=(fbm(vW.xz*1.7)-.5)*.055-.006;rl=mix(rl,-.004,puddle(vW.xz,pud));float eg=smoothstep(9.,6.5,length(position.xz));transformed.y+=rl*eg+.004*eg;':''}vR=mR*vec4(vW.x,0.,vW.z,1.);`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec4 vR;uniform sampler2D tR;uniform vec4 pud,bio;uniform float uT,bioR;uniform vec3 sW;float gPud,gDirt;'+NOISE)
    .replace('#include <map_fragment>',`vec2 q=vW.xz;vec3 g1=texture2D(map,q*.45).rgb,g2=texture2D(map,q*.093+.3).rgb;vec3 lush=mix(g1,g2,.4);
    // Texture Splatting: sattes Gras, trockenes Gras, Erde an stark bespielten Stellen
    float n1=fbm(q*.35),n2=fbm(q*1.9+5.);float wear=exp(-pow(length(q*vec2(.55,1.)-vec2(0.,1.2))/2.2,2.))*.9+exp(-dot(q-vec2(0.,11.),q-vec2(0.,11.))*2.)*.8;gDirt=smoothstep(.52,.78,wear*.75+n2*.55);
    vec3 dry=lush*vec3(1.45,1.12,.75),dirt=vec3(.20,.125,.075)*(.7+.7*n2);diffuseColor.rgb*=mix(mix(lush,dry,smoothstep(.45,.75,n1)*.55),dirt,gDirt*.75);
    float st=smoothstep(-.06,.06,sin(q.y*.5712));diffuseColor.rgb*=mix(vec3(.80,.87,.80),vec3(1.18,1.15,1.04),st)*(1.+.07*sin(q.x*.7+sin(q.y*.31)*2.)*sin(q.y*.53+sin(q.x*.23)*2.));
    float w=.06,Ln=0.;
    #define SEG(a,b) (1.-smoothstep(w,w+.025,abs((a)-(b))))
    float ax=abs(q.x);
    Ln=max(Ln,SEG(q.y,0.)*step(ax,34.));Ln=max(Ln,SEG(ax,34.)*step(0.,q.y));
    Ln=max(Ln,SEG(q.y,16.5)*step(ax,20.2));Ln=max(Ln,SEG(ax,20.16)*step(0.,q.y)*step(q.y,16.5));
    Ln=max(Ln,SEG(q.y,5.5)*step(ax,9.2));Ln=max(Ln,SEG(ax,9.16)*step(0.,q.y)*step(q.y,5.5));
    Ln=max(Ln,1.-smoothstep(.11,.14,length(q-vec2(0.,11.))));Ln=max(Ln,SEG(length(q-vec2(0.,11.)),9.15)*step(16.5,q.y));
    Ln=max(Ln,SEG(q.y,52.5)*step(ax,34.));Ln=max(Ln,SEG(length(q-vec2(0.,52.5)),9.15));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.94,.9),Ln*(.72+.28*n2)*(1.-gDirt*.6));gPud=puddle(q,pud);diffuseColor.rgb*=1.-.62*smoothstep(0.,1.,puddle(q,vec4(pud.xy,pud.z*1.12,pud.w)));`)
    .replace('#include <opaque_fragment>',`if(gPud>.01){
      // Flow Map: zwei versetzte Phasen treiben die Wellen
      vec2 fl=vec2(vn(q*.8+3.)-.5,vn(q*.8+11.)-.5)*1.4+vec2(.25,.1);float p0=fract(uT*.45),p1=fract(uT*.45+.5),wm=abs(p0*2.-1.);
      vec2 e=vec2(.03,0.);
      #define HH(x) mix(vn((x)*7.-fl*p0*2.)+.5*vn((x)*17.-fl*p0*4.),vn((x)*7.+4.-fl*p1*2.)+.5*vn((x)*17.+4.-fl*p1*4.),wm)
      float h0=HH(q);vec2 gr=vec2(HH(q+e.xy)-h0,HH(q+e.yx)-h0)/e.x;vec3 Nw=normalize(vec3(-gr.x*.010,1.,-gr.y*.010));vec3 Vw=normalize(cameraPosition-vW);
      float F=.04+.96*pow(1.-max(dot(Nw,Vw),0.),5.);F=mix(F,1.,.18);vec2 ru=vR.xy/vR.w+Nw.xz*.22;vec3 rf=texture2D(tR,clamp(ru,.002,.998)).rgb;vec3 bed=outgoingLight*.55+vec3(1.,.85,.6)*caustic(q*2.6+Nw.xz,uT)*.35;vec3 hv=normalize(sW+Vw);
      vec3 wc=mix(bed,rf,clamp(F*1.25,0.,.92))+vec3(3.2,2.5,1.7)*pow(max(dot(Nw,hv),0.),420.);outgoingLight=mix(outgoingLight,wc,gPud);}
      if(bio.w>0.){float d=length(q-bio.xy);float rg=exp(-pow((d-bioR)*3.2,2.))+.35*exp(-pow((d-bioR+1.1)*3.,2.));float sp=smoothstep(.62,.8,vn(q*9.));outgoingLight+=vec3(.10,1.1,1.25)*(rg*.5+sp*exp(-d*.45)*.55)*bio.w;}
      #include <opaque_fragment>`);};};
  patchGround(gm,0);
  const ground=S.ground=new THREE.Mesh(new THREE.PlaneGeometry(150,170).rotateX(-Math.PI/2),gm);ground.position.set(0,-.012,45);ground.receiveShadow=true;scene.add(ground);
  const gm2=new THREE.MeshStandardMaterial({map:gt,roughness:.95});patchGround(gm2,1);const near=S.near=new THREE.Mesh(new THREE.PlaneGeometry(18,18,150,150).rotateX(-Math.PI/2),gm2);near.receiveShadow=true;near.frustumCulled=false;scene.add(near);
  // Grashalme nahe am Geschehen, mit Wind
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-.008,0,0,.008,0,0,.003,.07,.012]),3));bg.setAttribute('normal',new THREE.BufferAttribute(new Float32Array([0,1,0,0,1,0,0,1,.2]),3));
  const N=52000,gi=S.grass=new THREE.InstancedMesh(bg,new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.8,side:THREE.DoubleSide}),N);
  {const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),c=new THREE.Color();for(let i=0;i<N;i++){const a=r()*6.283,d=Math.sqrt(r())*5.5;e.set((r()-.5)*.5,r()*6.28,(r()-.5)*.5);const s=.55+r()*.85;m.compose(new THREE.Vector3(Math.cos(a)*d,0,Math.sin(a)*d),q.setFromEuler(e),new THREE.Vector3(1.1,s,1));gi.setMatrixAt(i,m);c.setHSL(.235+r()*.035,.5+r()*.1,.2+r()*.07);gi.setColorAt(i,c);}}
  S.wind={value:0};gi.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0')).replace('#include <common>','#include <common>\nvarying float vH;varying vec3 gW;uniform vec3 kSun;uniform vec4 bio;uniform float bioR;'+NOISE).replace('#include <opaque_fragment>',`vec3 kv=normalize(vViewPosition);outgoingLight+=diffuseColor.rgb*vec3(1.5,1.25,.35)*pow(max(dot(-kv,kSun),0.),2.)*vH*1.3+diffuseColor.rgb*vec3(1.2,1.1,.5)*vH*vH*.35;outgoingLight*=.62+.5*vH;
    if(bio.w>0.){float d=length(gW.xz-bio.xy);float rg=exp(-pow((d-bioR)*2.6,2.))+.4*exp(-pow((d-bioR+1.1)*2.6,2.));float sp=step(.86,h21(floor(gW.xz*31.)));outgoingLight+=vec3(.10,1.25,1.45)*vH*vH*(rg*1.1+sp*exp(-d*.4)*1.6)*bio.w;}
    #include <opaque_fragment>`);Object.assign(s.uniforms,{uT:S.wind,pud:U.pud,bio:U.bio,bioR:U.bioR,kSun:U.sunV});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;uniform vec4 pud;varying float vH;varying vec3 gW;'+NOISE).replace('#include <begin_vertex>','#include <begin_vertex>\nfloat ph=instanceMatrix[3].x*1.7+instanceMatrix[3].z*1.1;transformed.x+=position.y*(.3*sin(uT*2.4+ph)+.5*(vn(instanceMatrix[3].xz*.6+uT*.9)-.4));vec4 gw=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);transformed*=1.-puddle(gw.xz,pud);vH=position.y/.07;gW=gw.xyz;');};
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
  S.netC=new Cloth(nx,ny,pts.slice(0,(nx+1)*(ny+1)).map(p=>[p.x,p.y,p.z]),i=>{const a=i%(nx+1),b=Math.floor(i/(nx+1));return a===0||a===nx||b===0||b===ny});
  S.netStep=(p,vz,t)=>{S.netC.step(1/60,(i,x,y)=>[0,-1.2,.35*Math.sin(t*2.1+x*1.5+y)],{damp:.965,it:5,back:26,sphere:p?{x:p.x,y:p.y,z:p.z,r:.26}:null});const a=ng.attributes.position;for(let i=0;i<S.netC.rest.length;i++)a.setXYZ(i,S.netC.p[i*3],S.netC.p[i*3+1],S.netC.p[i*3+2]);a.needsUpdate=true;};
  S.netHit=(p,k,t)=>{const a=ng.attributes.position;pts.forEach((q,i)=>{const d=Math.hypot(q.x-p.x,q.y-p.y);const m=k*Math.exp(-d*d*1.1)*(q.z<-1?1:.3)+k*.05*Math.sin(d*5-t*14)*Math.exp(-d*.5);a.setXYZ(i,q.x,q.y,q.z-m*.75+.012*Math.sin(t*2+q.x*2+q.y));});a.needsUpdate=true;};S.netHit(v(0,1,0),0,0);

  // Tribünen (Schüssel) mit Fans
  const steps=[];const seat=[];const conc=new THREE.MeshStandardMaterial({color:'#b5aca3',roughness:.9});conc.customProgramCacheKey=()=>'conc';conc.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 tW,tN;').replace('#include <begin_vertex>','#include <begin_vertex>\ntW=(modelMatrix*vec4(position,1.)).xyz;tN=mat3(modelMatrix)*normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 tW,tN;'+NOISE).replace('#include <map_fragment>','vec3 bw=pow(abs(normalize(tN)),vec3(6.));bw/=bw.x+bw.y+bw.z;float tp=fbm(tW.zy*1.6)*bw.x+fbm(tW.xz*1.6)*bw.y+fbm(tW.xy*1.6)*bw.z;float jt=smoothstep(.03,.0,abs(fract(tW.x*bw.z*.25+tW.z*bw.x*.25)-.5)-.47);diffuseColor.rgb*=.62+.75*tp-.18*jt;');};
  const boxes=[],facade=[],rows=26;
  const side=(ax,len,rot,ox,oz)=>{for(let i=0;i<rows;i++){const up=i>=13;const y=1.1+i*.62+(up?2.6:0),d=4+i*.95+(up?.4:0);const g=new THREE.BoxGeometry(len+d*.0+i*1.7,.62,.98);g.translate(0,y-.31,-d);g.rotateY(rot);g.translate(ox,0,oz);steps.push(g);
      const n=Math.floor((len+i*1.7)/.78);for(let j=0;j<n;j++){if(r()<.07)continue;const x=(j+.5)/n*(len+i*1.7)-(len+i*1.7)/2+(r()-.5)*.14;if(Math.abs(((x+200)%14)-7)<.55)continue;const p=v(x,y,-d+.1).applyAxisAngle(v(0,1,0),rot).add(v(ox,0,oz));seat.push([p,rot]);}}
    const w=new THREE.BoxGeometry(len+24,2.5,.5);w.translate(0,1.1+13*.62+1,-4-12.6*.95-.2);w.rotateY(rot);w.translate(ox,0,oz);steps.push(w);
    // Formgrammatik: Wand -> Felder; Feld -> Pfeiler | Loge | Treppe; Loge -> Rahmen + Brüstung
    const put=(bw,bh,bd,x,y,z)=>{const g=new THREE.BoxGeometry(bw,bh,bd);g.translate(x,y,z);g.rotateY(rot);g.translate(ox,0,oz);facade.push(g)};
    const zz=-4-12.6*.95+.16,y0=1.1+13*.62-.25,Hh=2.5;const split=(x,wd,lv)=>{if(wd>7.2){const k=.42+.16*r();split(x,wd*k,lv+1);split(x+wd*k,wd*(1-k),lv+1);return;}put(.42,Hh+.5,.5,x,y0+Hh/2,zz+.06);if(r()<.16&&wd>4){put(wd-.5,Hh,.2,x+wd/2,y0+Hh/2,zz+.05);return;}const m=Math.max(2,Math.round(wd/2));for(let i=1;i<m;i++)put(.09,Hh,.12,x+wd*i/m,y0+Hh/2,zz+.03);put(wd,.12,.55,x+wd/2,y0+.1,zz+.25);put(wd,.05,.05,x+wd/2,y0+.85,zz+.5);boxes.push([x+.2,wd-.4,y0,Hh,zz+.02,rot,ox,oz]);};split(-(len+22)/2,len+22,0);put(len+24,.3,.7,0,y0+Hh+.12,zz+.15);};
  side(0,74,0,0,-3.5);side(0,104,Math.PI/2,-37,48);side(0,104,-Math.PI/2,37,48);side(0,74,Math.PI,0,100);
  for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const a=sx*52,b=sz<0?-18:116;for(let i=0;i<6;i++){const g=new THREE.BoxGeometry(20-i*.7,2.6,20-i*.7);g.translate(a,1.3+i*2.75,b);steps.push(g);const c=new THREE.BoxGeometry(20.6-i*.7,.25,20.6-i*.7);c.translate(a,2.75+i*2.75,b);facade.push(c);}}
  const fac=new THREE.Mesh(mergeGeometries(facade),plain('#e8e1d6',.6));fac.receiveShadow=true;scene.add(fac);
  // Interior Mapping: Räume hinter den Logenfenstern, nur im Shader berechnet
  const im=new THREE.ShaderMaterial({uniforms:{t:U.t,fogC:{value:new THREE.Color('#d9a688')}},vertexShader:`varying vec3 lp,cl;varying float dist;attribute vec3 org;attribute float ang;varying float sd;void main(){float c=cos(ang),s=sin(ang);vec3 q=position-org;lp=vec3(c*q.x-s*q.z,q.y,s*q.x+c*q.z);q=cameraPosition-org;cl=vec3(c*q.x-s*q.z,q.y,s*q.x+c*q.z);sd=org.x*.37+org.z*.61;vec4 m=viewMatrix*vec4(position,1.);dist=-m.z;gl_Position=projectionMatrix*m;}`,
    fragmentShader:`varying vec3 lp,cl;varying float dist,sd;uniform float t;uniform vec3 fogC;${NOISE}void main(){vec3 d=normalize(lp-cl);vec3 R=vec3(2.6,2.5,3.2);vec3 cell=vec3(floor(lp.x/R.x)*R.x,0.,-R.z);vec3 a=(cell-lp)/d,b=(cell+R-lp)/d;vec3 m=max(a,b);m.z=max(a.z,b.z);float k=min(m.x,min(m.y,m.z));vec3 h=lp+d*k-cell;float id=h21(vec2(floor(lp.x/R.x)+sd,3.1));vec3 wall=mix(vec3(.75,.45,.25),vec3(.30,.36,.55),id);vec3 c=wall;if(k==m.y)c=d.y<0.?vec3(.22,.12,.08):vec3(1.,.9,.72);else if(k==m.x)c=wall*.75;else{float pic=step(.8,h.x)*step(h.x,1.8)*step(1.1,h.y)*step(h.y,1.8);c=mix(wall,vec3(.15,.3,.5)*(1.+sin(t*3.+id*20.)*.3),pic);}
      float kp=(-1.1-lp.z)/d.z;vec3 pp=lp+d*kp;if(kp>0.&&kp<k){vec2 g=vec2(mod(pp.x,.9)-.45+.05*sin(t*2.+floor(pp.x/.9)*3.),pp.y);float hd=step(max(abs(g.x),abs(g.y-1.45)),.17),bd=step(abs(g.x),.25)*step(abs(g.y-.85),.42);if(h21(vec2(floor(pp.x/.9),sd))>.35)c=mix(c,mix(vec3(.25,.12,.3),vec3(.6,.4,.28),hd),max(hd,bd));}
      float on=step(.25,id);c*=(.5+2.6*on*(.55+.45*h.y/R.y))*vec3(1.15,.92,.68);float F=.05+.6*pow(1.-abs(d.z),4.);c=mix(c,vec3(.75,.62,.62),F);gl_FragColor=vec4(mix(c,fogC,smoothstep(60.,420.,dist)),1.);}`});
  const bg2=boxes.map(([x,wd,y,h,z,rot,ox,oz])=>{const g=new THREE.PlaneGeometry(wd,h);g.translate(x+wd/2,y+h/2,z);g.rotateY(rot);g.translate(ox,0,oz);const o=new THREE.Vector3(x,y,z).applyAxisAngle(new THREE.Vector3(0,1,0),rot);o.x+=ox;o.z+=oz;const n=4;g.setAttribute('org',new THREE.BufferAttribute(new Float32Array(Array(n).fill([o.x,o.y,o.z]).flat()),3));g.setAttribute('ang',new THREE.BufferAttribute(new Float32Array(n).fill(rot),1));return g});
  scene.add(new THREE.Mesh(mergeGeometries(bg2),im));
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
  S.flags=[];for(let i=0;i<26;i++){const cro=i%2;const NX=9,NY=6;const g=new THREE.PlaneGeometry(2.3,1.5,NX,NY);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:flagT[cro?0:1],side:THREE.DoubleSide,roughness:.8}));const x=cro?6+r()*30:-6-r()*30;const row=3+Math.floor(r()*8);m.position.set(x,1.1+row*.62+2.1,-3.5-4-row*.95+.3);const rest=[];for(let j=0;j<=NY;j++)for(let k=0;k<=NX;k++)rest.push([k/NX*2.3,.75-j/NY*1.5,0]);
    m.frustumCulled=false;S.flags.push({m,ph:r()*9,c:new Cloth(NX,NY,rest,q=>q%(NX+1)===0)});scene.add(m);}
  const flagStep=(t)=>{for(const f of S.flags){const a=Math.sin(t*2.4+f.ph);f.c.step(1/60,(i,x,y,z)=>[7+5*Math.sin(t*1.3+f.ph)+3*a,-5.5+2*Math.sin(x*3-t*8+f.ph),13*Math.sin(x*3.1-t*7.5+f.ph+y)+4*Math.sin(t*2.1+f.ph)],{damp:.97,it:3});}};
  let lastT=-9;S.sim=(t)=>{const d=t-lastT;if(d<-.0001||d>.05){for(const f of S.flags)f.c.reset();for(let i=70;i>0;i--)flagStep(t-i/60);S.netC.reset();}if(Math.abs(d)>.0001)flagStep(t);lastT=t;for(const f of S.flags){const p=f.m.geometry.attributes.position;p.array.set(f.c.p);p.needsUpdate=true;f.m.rotation.z=.42*Math.sin(t*2.4+f.ph);}};
  S.update=(t)=>{S.wind.value=t;S.crowdU.t.value=t;bt.offset.x=t*.02;S.sim(t);U.t.value=t;};
  const vc=new THREE.PerspectiveCamera();S.reflect=(cam,look)=>{vc.copy(cam,false);vc.position.set(cam.position.x,-cam.position.y,cam.position.z);vc.up.set(0,-1,0);vc.lookAt(look.x,-look.y,look.z);vc.updateMatrixWorld();vc.projectionMatrix.copy(cam.projectionMatrix);vc.matrixWorldInverse.copy(vc.matrixWorld).invert();GU.mR.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
    const v=[ground.visible,near.visible,gi.visible];ground.visible=near.visible=gi.visible=false;const sv=U.sunV.value.clone();U.sunV.value.copy(SUN).transformDirection(vc.matrixWorldInverse);const au=R.shadowMap.autoUpdate;R.setRenderTarget(S.refl);R.render(scene,vc);R.shadowMap.autoUpdate=au;U.sunV.value.copy(sv);[ground.visible,near.visible,gi.visible]=v;};
  return S;
}
export function ballTexture(){return canvasTex(1024,512,(g,w,h)=>{g.fillStyle='#f7f5ef';g.fillRect(0,0,w,h);const c=['#1d4fbf','#d6402b','#1f8a56','#e0a020'];
  for(let i=0;i<4;i++){const x=i*w/4;g.fillStyle=c[i];g.beginPath();g.moveTo(x,h*.2);g.bezierCurveTo(x+w*.10,h*.32,x+w*.02,h*.62,x+w*.13,h*.8);g.bezierCurveTo(x+w*.04,h*.74,x-w*.03,h*.5,x,h*.2);g.fill();g.strokeStyle='#cfcabd';g.lineWidth=4;g.beginPath();g.moveTo(x+w*.06,0);g.bezierCurveTo(x+w*.18,h*.3,x+w*.02,h*.65,x+w*.15,h);g.stroke();}
  g.fillStyle='rgba(60,50,40,.05)';for(let i=0;i<5000;i++)g.fillRect((i*7919)%w,(i*104729)%h,2,2);});}
