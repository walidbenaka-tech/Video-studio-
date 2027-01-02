// WM-Stadion am Abend: Himmel, Flutlicht, geschlossene Tribünen, Logen, Rasen, Tor, Fans, Fahnen, Pyrorauch.
import * as THREE from 'three';
import { rng, canvasTex, rbox, cloth, plain } from './figuren.js';
import { U, NOISE, kino } from './kino.js';
import { Cloth } from './bewegung.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const SUN=new THREE.Vector3(-.50,.70,-.52).normalize();U.sunW.value.copy(SUN);   // Hauptlicht = Flutlichtgruppe hinter dem Tor
const GLOW=new THREE.Vector3(.35,.06,.93).normalize();                                  // Abendrot in Blickrichtung
export const LAMPS=[];

// Interior Mapping: Zimmer hinter Scheiben entstehen nur im Shader (Attribute org, dirx)
export const fensterMat=()=>new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{t:U.t,fogC:{value:new THREE.Color('#3a4468')}},vertexShader:`varying vec3 lp,cl;varying float dist;flat varying float sd;attribute vec3 org;attribute vec2 dirx;void main(){vec3 X=vec3(dirx.x,0.,dirx.y),Z=vec3(-dirx.y,0.,dirx.x);vec3 q=position-org;lp=vec3(dot(q,X),q.y,dot(q,Z));q=cameraPosition-org;cl=vec3(dot(q,X),q.y,dot(q,Z));sd=org.x*.37+org.z*.61;vec4 m=viewMatrix*vec4(position,1.);dist=-m.z;gl_Position=projectionMatrix*m;}`,
    fragmentShader:`varying vec3 lp,cl;varying float dist;flat varying float sd;uniform float t;uniform vec3 fogC;${NOISE}void main(){float sg=sign(cl.z);vec3 L=vec3(lp.x,lp.y,0.),Cc=vec3(cl.x,cl.y,abs(cl.z));vec3 d=normalize(L-Cc);vec3 R=vec3(2.8,2.9,3.4);vec3 cell=vec3(floor(L.x/R.x)*R.x,0.,-R.z);vec3 a=(cell-L)/d,b=(cell+R-L)/d;vec3 m=max(a,b);float k=min(m.x,min(m.y,m.z));vec3 h=L+d*k-cell;float id=h21(vec2(floor(L.x/R.x)+sd,3.1));vec3 wall=mix(vec3(.85,.52,.26),vec3(.38,.44,.62),step(.6,id));vec3 c=wall;if(k==m.y)c=d.y<0.?vec3(.20,.11,.07):vec3(1.3,1.1,.85);else if(k==m.x)c=wall*.7;else{float pic=step(.7,h.x)*step(h.x,2.1)*step(1.2,h.y)*step(h.y,2.1);c=mix(wall,vec3(.2,.55,.25)*(1.2+.5*sin(t*2.+id*20.+h.x*4.)),pic);}
      for(int i=0;i<2;i++){float zz=-.8-float(i)*.9;float kp=(zz-L.z)/d.z;vec3 pp=L+d*kp;if(kp>0.&&kp<k){float cx=floor((pp.x+float(i)*.4)/.8);float bb=.05*abs(sin(t*5.+cx*3.));vec2 g=vec2(mod(pp.x+float(i)*.4,.8)-.4,pp.y-bb);float hd=step(max(abs(g.x),abs(g.y-1.5)),.17),bd=step(abs(g.x),.24)*step(abs(g.y-.9),.42);float hh=h21(vec2(cx+float(i)*7.,sd));if(hh>.35){vec3 bc=hh>.7?vec3(.75,.12,.14):vec3(.14,.25,.65);c=mix(c,mix(bc,vec3(.75,.48,.33),hd),max(hd,bd));k=kp;}}}
      float on=.35+.65*step(.18,id);c*=on*(.7+.9*L.y/R.y)*vec3(1.5,1.12,.74)*1.35;float F=.04+.5*pow(1.-abs(d.z),4.);c=mix(c,vec3(.25,.3,.5),F);gl_FragColor=vec4(mix(c,fogC,smoothstep(90.,360.,dist)),1.);}`});
export const fensterGeo=(a,b,y,h)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([a[0],y,a[1],b[0],y,b[1],a[0],y+h,a[1],b[0],y+h,b[1]]),3));g.setIndex([0,1,2,2,1,3]);const L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;g.setAttribute('org',new THREE.BufferAttribute(new Float32Array(Array(4).fill([a[0],y,a[1]]).flat()),3));g.setAttribute('dirx',new THREE.BufferAttribute(new Float32Array(Array(4).fill([dx,dz]).flat()),2));return g;};
// Thema je Spiel: Nacht, Farben der Fans, Bandentexte, Fahnen, Rauch. Ohne Angabe: WM-Abend Portugal gegen Kroatien.
export const THEMA={nacht:0,words:['PORTUGAL','ROUND OF 32','CROATIA','TORONTO'],led:['#a3121f','#0d6b45','#143a9c','#c2830e'],fansA:['#b3121f','#b3121f','#f1ece2','#0f7a40','#8c0f1c','#d8b23a'],fansB:['#1f4fd0','#e0202c','#f6f3ee','#1f4fd0','#e0202c','#17348c'],schals:['vec3(.02,.32,.10)','vec3(.75,.05,.07)'],istB:(x,z,q)=>x+z*.10+q>4,
  flaggen:[(g,w,h)=>{for(let i=0;i<6;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#ffffff':'#e0202c';g.fillRect(i*16,j*16,16,16);}},(g,w,h)=>{g.fillStyle='#0f7a40';g.fillRect(0,0,38,h);g.fillStyle='#d01c28';g.fillRect(38,0,58,h);}],rauch:[[1.5,.10,.08],[.16,.35,1.6],[1.45,.12,.10],[.12,1.0,.32]],key:['#fff1dc','#dbe6ff','#ffd9b4'],keyI:[2.9,1.35,1.5],env:.62};
export function buildStadium(R,scene,thema={}){
  const TH={...THEMA,...thema};if(TH.sonne){SUN.set(...TH.sonne).normalize();U.sunW.value.copy(SUN);}const S={TH},r=rng(9),v=(x,y,z)=>new THREE.Vector3(x,y,z);
  // ---------- Himmel: Streuung (Rayleigh/Mie), Wolken aus Rauschen, erste Sterne
  const sky=new THREE.Mesh(new THREE.SphereGeometry(500,40,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{g:{value:GLOW},t:U.t,nt:{value:TH.nacht},tg:{value:TH.tag||0}},
    vertexShader:`varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 d;uniform vec3 g;uniform float t,nt,tg;${NOISE}
    void main(){vec3 D=normalize(d);float y=max(D.y,0.);float mu=dot(D,g);
      vec3 bR=vec3(5.8,13.5,33.1)*.022;float bM=.30;float m=1./(y+.10*pow(1.02-y,8.)+.05);vec3 ext=exp(-(bR*.8+bM*.30)*m);vec3 sunL=vec3(5.2,2.5,1.0);
      vec3 inS=sunL*(bR*.75*(1.+mu*mu)*.55+bM*.119*.4224/pow(1.5776-1.52*mu,1.5)*3.)/(bR+bM)*(1.-ext);
      vec3 zen=mix(vec3(.12,.24,.62),vec3(.028,.070,.27),smoothstep(.08,.8,y));vec3 c=mix(zen*1.25+inS*.40*exp(-y*5.2)+vec3(1.7,.50,.12)*pow(max(mu,0.),3.)*exp(-y*4.6)*.75,mix(vec3(.055,.085,.27),vec3(.006,.014,.07),smoothstep(0.,.55,y))+vec3(.24,.14,.28)*exp(-y*7.)*.6,nt);
      vec2 p=D.xz/(y+.22)*1.7+t*.006;float f=fbm(p+fbm(p*1.3)*.7);f=smoothstep(.44,.74,f)*smoothstep(.02,.18,y);float und=pow(max(mu,0.),1.5);
      c=mix(c,mix(vec3(.13,.15,.30),mix(vec3(1.65,.62,.34),vec3(.16,.15,.30),nt),und*exp(-y*1.6)),f*mix(.8,.5,nt));
      vec2 sp=vec2(atan(D.x,D.z)*70.,D.y*100.);vec2 sf=fract(sp)-.5;float st=step(.985,h21(floor(sp)))*smoothstep(.13,.02,length(sf*vec2(max(.3,1.-y),1.)))*smoothstep(.2,.55,y)*(1.-f);c+=vec3(.8,.9,1.1)*st*(.4+.6*sin(t*3.+floor(sp.x)));
      if(tg>.5){float sg=max(dot(D,normalize(vec3(-.50,.70,-.52))),0.);vec3 dy=mix(vec3(1.05,1.02,.92),vec3(.16,.42,.95),smoothstep(0.,.55,y));dy+=vec3(1.3,1.,.6)*(pow(sg,24.)*.5+pow(sg,400.)*6.);float cu=smoothstep(.46,.72,fbm(p+fbm(p*1.3)*.7))*smoothstep(.03,.2,y);c=mix(dy,vec3(1.35,1.28,1.18)*(.78+.35*fbm(p*2.)),cu*.85);}
      if(D.y<0.)c=mix(c,vec3(.03,.05,.03),smoothstep(0.,-.06,D.y));gl_FragColor=vec4(c,1.);}`}));
  sky.frustumCulled=false;scene.add(sky);
  // ---------- IBL: Himmel plus Ring aus Flutlichtern
  {const es=new THREE.Scene();es.add(sky.clone());for(let i=0;i<14;i++){const a=i/14*6.283;const m=new THREE.Mesh(new THREE.PlaneGeometry(26,7),new THREE.MeshBasicMaterial({color:new THREE.Color(13,12.4,11.4),side:THREE.DoubleSide}));m.position.set(Math.cos(a)*70,42,Math.sin(a)*70);m.lookAt(0,0,0);es.add(m);}
    const g=new THREE.Mesh(new THREE.CircleGeometry(120,30).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(.16,.34,.07)}));g.position.y=-6;es.add(g);
    const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(es,.015,.1,1000).texture;scene.environmentIntensity=TH.env;}
  const light=(col,int,dir,size,rad)=>{const l=new THREE.DirectionalLight(col,int);l.castShadow=true;l.shadow.mapSize.set(size,size);l.shadow.bias=size>1024?-.0007:-.0016;l.shadow.normalBias=size>1024?.035:.06;l.shadow.radius=rad;l.userData.dir=dir.clone().normalize();scene.add(l,l.target);return l};
  // vier Masten wie im echten Stadion: Haupt-, Gegen- und zwei Seitenlichter (weiche Mehrfachschatten)
  const Lk=[light(TH.key[0],TH.keyI[0],SUN,2048,3.0),light(TH.key[1],TH.keyI[1],v(.72,.62,-.30),1024,3.5),light(TH.key[2],TH.keyI[2],v(.30,.55,.78),1024,3.5)];S.sun=Lk[0];S.licht=Lk;
  S.focusSun=(x,z,ext=16)=>{for(const l of Lk){const c=l.shadow.camera;c.left=-ext;c.right=ext;c.top=ext;c.bottom=-ext;c.near=1;c.far=120;c.updateProjectionMatrix();l.target.position.set(x,0,z);l.position.set(x,0,z).addScaledVector(l.userData.dir,60);l.target.updateMatrixWorld();}};
  scene.fog=new THREE.Fog(TH.dunst||'#3a4468',70,330);

  // ---------- Rasen
  const gt=canvasTex(1024,1024,(g,w,h)=>{g.fillStyle='#4c8a2a';g.fillRect(0,0,w,h);for(let i=0;i<52000;i++){const x=r()*w,y=r()*h,l=5+r()*9,a=(r()-.5)*1.1;g.strokeStyle=['#5fa036','#3f7a20','#74b545','#2f6418','#8bc457','#4c8a2a'][Math.floor(r()*6)];g.globalAlpha=.55;g.lineWidth=1+r();for(const ox of[0,w])for(const oy of[0,h]){g.beginPath();g.moveTo(x-(ox?w:0),y-(oy?h:0));g.lineTo(x-(ox?w:0)+Math.sin(a)*l,y-(oy?h:0)-Math.cos(a)*l);g.stroke();}}});
  gt.wrapS=gt.wrapT=THREE.RepeatWrapping;gt.anisotropy=8;
  const GU=S.GU={uT:U.t,sW:U.sunW,kSun:U.sunV};
  const patchGround=(m,disp)=>{m.customProgramCacheKey=()=>'ground3'+disp;m.onBeforeCompile=s=>{Object.assign(s.uniforms,GU);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;'+NOISE).replace('#include <begin_vertex>',`#include <begin_vertex>
      vW=(modelMatrix*vec4(position,1.)).xyz;${disp?'float eg=smoothstep(9.,6.5,length(position.xz));float rl=(fbm(vW.xz*1.3)-.5)*.06+(vn(vW.xz*7.)-.5)*.018-.012;transformed.y+=rl*eg+.004*eg;vW.y=transformed.y;':''}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform float uT;uniform vec3 sW,kSun;'+NOISE)
    .replace('#include <map_fragment>',`vec2 q=vW.xz;float dst=length(cameraPosition-vW);vec3 g1=texture2D(map,q*.55).rgb,g2=texture2D(map,q*.137+.3).rgb;vec3 lush=mix(mix(g1,g2,.35),vec3(.095,.245,.030),smoothstep(12.,46.,dst)*.85);
    // Texture Splatting: sattes Gras, trockenes Gras, aufgerissene Erde
    float n1=fbm(q*.35),n2=fbm(q*2.3+5.),n3=vn(q*21.);float wear=exp(-pow(length(q*vec2(.55,1.)-vec2(0.,1.2))/2.2,2.))*.85+exp(-dot(q-vec2(0.,11.),q-vec2(0.,11.))*2.)*.8;float dirtM=smoothstep(.55,.80,wear*.72+n2*.5+n3*.10);
    vec3 dry=lush*vec3(1.5,1.12,.7),dirt=vec3(.17,.10,.055)*(.6+.8*n3);diffuseColor.rgb*=mix(mix(lush,dry,smoothstep(.48,.78,n1)*.45),dirt,dirtM*.8);
    // Mähstreifen: Halme liegen abwechselnd zum Betrachter hin oder von ihm weg
    vec2 vd=normalize(cameraPosition.xz-q);float st=smoothstep(-.05,.05,sin(q.y*.5712))*2.-1.;diffuseColor.rgb*=1.03+st*(.10+.13*vd.y);diffuseColor.rgb*=1.+.06*st*vec3(.6,.2,-.3);
    float w=.055,Ln=0.;
    #define SEG(a,b) (1.-smoothstep(w,w+.02+dst*.0009,abs((a)-(b))))
    vec2 q0=q;q.y=min(q.y,105.-q.y);float ax=abs(q.x);
    Ln=max(Ln,SEG(q.y,0.)*step(ax,34.));Ln=max(Ln,SEG(ax,34.)*step(0.,q.y)*step(q.y,105.));Ln=max(Ln,SEG(q.y,105.)*step(ax,34.));
    Ln=max(Ln,SEG(q.y,16.5)*step(ax,20.2));Ln=max(Ln,SEG(ax,20.16)*step(0.,q.y)*step(q.y,16.5));
    Ln=max(Ln,SEG(q.y,5.5)*step(ax,9.2));Ln=max(Ln,SEG(ax,9.16)*step(0.,q.y)*step(q.y,5.5));
    Ln=max(Ln,1.-smoothstep(.125,.15,length(q-vec2(0.,11.))));Ln=max(Ln,SEG(length(q-vec2(0.,11.)),9.15)*step(16.5,q.y));
    Ln=max(Ln,SEG(q.y,52.5)*step(ax,34.));Ln=max(Ln,SEG(length(q-vec2(0.,52.5)),9.15));Ln=max(Ln,SEG(length(q-vec2(-sign(-q.x)*34.,0.)),1.)*step(ax,34.)*step(0.,q.y));
    q=q0;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.90,.86),Ln*(.74+.26*n3)*(1.-dirtM*.6));
    // Stollenabdrücke
    vec2 sc=q*3.1,si=floor(sc),sf=fract(sc)-.5;float sh=h21(si);if(sh>.62){float a=sh*40.;mat2 rm=mat2(cos(a),-sin(a),sin(a),cos(a));vec2 so=rm*(sf-(vec2(h21(si+3.),h21(si+7.))-.5)*.4);vec2 sg=vec2(abs(so.x)-.045,mod(so.y+.15,.10)-.05);float sm=(1.-smoothstep(.014,.028,length(sg)))*step(abs(so.y),.15);diffuseColor.rgb*=1.-.45*sm*smoothstep(16.,5.,dst);}`)
    .replace('#include <opaque_fragment>',`vec3 kv=normalize(vViewPosition);float bk=pow(max(dot(-kv,kSun),0.),3.);outgoingLight+=diffuseColor.rgb*vec3(1.4,1.2,.4)*bk*.5;
      #include <opaque_fragment>`);};};
  const gm=new THREE.MeshStandardMaterial({map:gt,roughness:.92});patchGround(gm,0);
  const ground=S.ground=new THREE.Mesh(new THREE.PlaneGeometry(190,240).rotateX(-Math.PI/2),gm);ground.position.set(0,-.012,52);ground.receiveShadow=true;scene.add(ground);
  const gm2=new THREE.MeshStandardMaterial({map:gt,roughness:.92});patchGround(gm2,1);const near=S.near=new THREE.Mesh(new THREE.PlaneGeometry(18,18,160,160).rotateX(-Math.PI/2),gm2);near.receiveShadow=true;near.frustumCulled=false;scene.add(near);
  // Halme: kurz und dicht wie WM-Rasen, zwei Stufen, Wind, Durchleuchtung
  const blades=(N,rad0,rad1,w,h,vary)=>{const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-w,0,0,w,0,0,-w*.55,h*.6,h*.10,w*.55,h*.6,h*.10,0,h,h*.32]),3));bg.setAttribute('normal',new THREE.BufferAttribute(new Float32Array([0,1,0,0,1,0,0,1,.1,0,1,.1,0,1,.3]),3));bg.setIndex([0,1,2,2,1,3,2,3,4]);
    const gi=new THREE.InstancedMesh(bg,new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.7,side:THREE.DoubleSide}),N);const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),c=new THREE.Color();
    for(let i=0;i<N;i++){const a=r()*6.283,d=Math.sqrt(rad0*rad0+(rad1*rad1-rad0*rad0)*r());e.set((r()-.5)*.55,r()*6.28,(r()-.5)*.55);const s=.65+r()*.6;m.compose(v(Math.cos(a)*d,-.012,Math.sin(a)*d),q.setFromEuler(e),v(1.1,s,1));gi.setMatrixAt(i,m);c.setHSL(.242+r()*.04,.52+r()*.12,vary[0]+r()*vary[1]);gi.setColorAt(i,c);}
    gi.material.customProgramCacheKey=()=>'blade';gi.material.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:S.wind,kSun:U.sunV});s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0')).replace('#include <common>','#include <common>\nvarying float vH;varying float vL;uniform vec3 kSun;').replace('#include <opaque_fragment>',`vec3 kv=normalize(vViewPosition);outgoingLight+=diffuseColor.rgb*vec3(1.6,1.35,.35)*pow(max(dot(-kv,kSun),0.),2.)*vH*1.4+diffuseColor.rgb*vec3(1.1,1.1,.5)*vH*vH*.30;outgoingLight*=.50+.62*vH;outgoingLight=mix(outgoingLight,vec3(.80,.82,.78)*(.4+.6*vH)*1.1,vL);if(!(outgoingLight.x>=0.&&outgoingLight.x<50.&&outgoingLight.y<50.&&outgoingLight.z<50.))outgoingLight=vec3(.08,.2,.02);
      #include <opaque_fragment>`);
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;varying float vH;varying float vL;'+NOISE).replace('#include <begin_vertex>',`#include <begin_vertex>
      vec4 gw=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float ph=gw.x*1.7+gw.z*1.1;vH=clamp(position.y/${h.toFixed(3)},0.,1.);transformed.x+=position.y*(.25*sin(uT*2.4+ph)+.6*(vn(gw.xz*.6+uT*.9)-.4));
      float wear=exp(-pow(length(gw.xz*vec2(.55,1.)-vec2(0.,1.2))/2.2,2.))*.85+exp(-dot(gw.xz-vec2(0.,11.),gw.xz-vec2(0.,11.))*2.)*.8;float dm=smoothstep(.50,.72,wear*.72+fbm(gw.xz*2.3+5.)*.5);transformed*=1.-dm*.85;transformed*=step(.15,length(gw.xz-vec2(0.,11.)));transformed*=step(-3.6,gw.z);
      vec2 q=gw.xz;q.y=min(q.y,105.-q.y);float ax=abs(q.x);float L=0.;
      #define SG(a,b) step(abs((a)-(b)),.062)
      L=max(L,SG(q.y,0.));L=max(L,SG(q.y,16.5)*step(ax,20.2));L=max(L,SG(ax,20.16)*step(q.y,16.5));L=max(L,SG(q.y,5.5)*step(ax,9.2));L=max(L,SG(ax,9.16)*step(q.y,5.5));L=max(L,step(length(q-vec2(0.,11.)),.12));L=max(L,SG(length(q-vec2(0.,11.)),9.15)*step(16.5,q.y));vL=L*.85;`);};
    gi.receiveShadow=true;gi.frustumCulled=false;return gi};
  S.wind={value:0};S.grass=new THREE.Group();S.grass.add(blades(96000,0,5.4,.0065,.050,[.175,.085]),blades(80000,4.4,14,.012,.042,[.20,.06]));scene.add(S.grass);

  // Tor
  const goal=new THREE.Group(),pm2=plain('#fbfbf6',.35);const post=(a,b)=>{const d=b.clone().sub(a),g=new THREE.CylinderGeometry(.07,.07,d.length(),12);const m=new THREE.Mesh(g,pm2);m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());m.castShadow=true;goal.add(m)};
  post(v(-3.66,0,0),v(-3.66,2.5,0));post(v(3.66,0,0),v(3.66,2.5,0));post(v(-3.72,2.5,0),v(3.72,2.5,0));for(const s of[-1,1]){post(v(s*3.66,0,-2),v(s*3.66,2.1,-1.6));}
  scene.add(goal);
  // Netz: Gitter, das sich beim Treffer beult
  const nx=46,ny=16,nz=12;const pts=[],idx=[];const add=(f,a,b)=>{const o=pts.length;for(let j=0;j<=b;j++)for(let i=0;i<=a;i++)pts.push(f(i/a,j/b));for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){const k=o+j*(a+1)+i;if(i<a)idx.push(k,k+1);if(j<b)idx.push(k,k+a+1);}};
  add((u,w)=>v(-3.66+u*7.32,w*2.2,-2+.35*w),nx,ny);add((u,w)=>v(-3.66+u*7.32,2.2+w*.3,-1.65+1.65*w),nx,nz);for(const s of[-1,1])add((u,w)=>v(s*3.66,w*(2.2+.3*u),(-2+.35*w)*(1-u)),nz,ny);
  const ng=new THREE.BufferGeometry();ng.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pts.flatMap(p=>[p.x,p.y,p.z])),3));ng.setIndex(idx);
  const net=new THREE.LineSegments(ng,new THREE.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:.55}));scene.add(net);
  {const g2=goal.clone();g2.rotation.y=Math.PI;g2.position.z=105;scene.add(g2);const n2=new THREE.LineSegments(ng.clone(),net.material);n2.rotation.y=Math.PI;n2.position.z=105;scene.add(n2);}
  S.netC=new Cloth(nx,ny,pts.slice(0,(nx+1)*(ny+1)).map(p=>[p.x,p.y,p.z]),i=>{const a=i%(nx+1),b=Math.floor(i/(nx+1));return a===0||a===nx||b===0||b===ny});
  S.netStep=(p,vz,t)=>{S.netC.step(1/60,(i,x,y)=>[0,-1.2,.35*Math.sin(t*2.1+x*1.5+y)],{damp:.965,it:5,back:26,sphere:p?{x:p.x,y:p.y,z:p.z,r:.26}:null});const a=ng.attributes.position;for(let i=0;i<S.netC.rest.length;i++)a.setXYZ(i,S.netC.p[i*3],S.netC.p[i*3+1],S.netC.p[i*3+2]);a.needsUpdate=true;};
  S.netHit=(p,k,t)=>{const a=ng.attributes.position;pts.forEach((q,i)=>{const d=Math.hypot(q.x-p.x,q.y-p.y);const m=k*Math.exp(-d*d*1.1)*(q.z<-1?1:.3)+k*.05*Math.sin(d*5-t*14)*Math.exp(-d*.5);a.setXYZ(i,q.x,q.y,q.z-m*.75+.012*Math.sin(t*2+q.x*2+q.y));});a.needsUpdate=true;};S.netHit(v(0,1,0),0,0);


  // ---------- Tribünen als geschlossene Schüssel. Stationen laufen um ein Rechteck mit runden Ecken
  const HX=37.5,HZ=57.5,CZ=52.5,R0=11;const segs=[];{const x=HX-R0,z=HZ-R0;const C=[[x,z,0],[-x,z,1],[-x,-z,2],[x,-z,3]];for(let k=0;k<4;k++){const[cx,cz,q]=C[k],a0=q*Math.PI/2;segs.push({c:[cx,cz],a0,arc:true});const[nx,nz]=C[(k+1)%4];const a=a0+Math.PI/2;segs.push({p:[cx,cz],q:[nx,nz],n:[Math.cos(a),Math.sin(a)],len:Math.hypot(nx-cx,nz-cz)});}}
  const at=(sg,u,off)=>{if(sg.arc){const a=sg.a0+u*Math.PI/2,n=[Math.cos(a),Math.sin(a)];return[sg.c[0]+n[0]*(R0+off),sg.c[1]+n[1]*(R0+off)+CZ,n]}return[sg.p[0]+(sg.q[0]-sg.p[0])*u+sg.n[0]*(R0+off),sg.p[1]+(sg.q[1]-sg.p[1])*u+sg.n[1]*(R0+off)+CZ,sg.n]};
  const len=(sg,off)=>sg.arc?Math.PI/2*(R0+off):sg.len;
  const strip=(prof,uv=false)=>{const P=[],N=[],UV=[],I=[];let run=0;for(const sg of segs){const n=sg.arc?14:Math.ceil(sg.len/3);for(let j=0;j<n;j++){const u0=j/n,u1=(j+1)/n,L=len(sg,prof[0][0])/n;for(let k=0;k<prof.length-1;k++){const[o0,y0]=prof[k],[o1,y1]=prof[k+1];const a=at(sg,u0,o0),b=at(sg,u1,o0),c=at(sg,u0,o1),d=at(sg,u1,o1);const dl=Math.hypot(o1-o0,y1-y0)||1,ny=(o1-o0)/dl,nr=-(y1-y0)/dl;const o=P.length/3;for(const[q,y,uu,vv]of[[a,y0,run,0],[b,y0,run+L,0],[c,y1,run,1],[d,y1,run+L,1]]){P.push(q[0],y,q[1]);N.push(q[2][0]*nr,ny,q[2][1]*nr);UV.push(uu,vv);}I.push(o,o+1,o+2,o+2,o+1,o+3);}run+=L;}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(N),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(UV),2));g.setIndex(I);return g;};
  const rowsL=13,rowsU=16,rowD=.92,rowU=.90;const lo=i=>[3.4+i*rowD,1.25+i*.56],up=j=>[16.4+j*rowU,12.6+j*.74];
  const prof=[[3.0,0],[3.0,lo(0)[1]]];for(let i=0;i<rowsL;i++){const[d,y]=lo(i);prof.push([d-.4,y],[d+rowD-.4,y]);if(i<rowsL-1)prof.push([d+rowD-.4,lo(i+1)[1]]);}prof.push([lo(rowsL)[0]-.4,8.55]);
  const prof2=[[up(0)[0]-.9,11.75],[up(0)[0]-.9,12.95],[up(0)[0]-.8,12.95],[up(0)[0]-.8,up(0)[1]]];for(let j=0;j<rowsU;j++){const[d,y]=up(j);prof2.push([d-.45,y],[d+rowU-.45,y]);if(j<rowsU-1)prof2.push([d+rowU-.45,up(j+1)[1]]);}
  // Beton: triplanare Struktur
  const conc=new THREE.MeshStandardMaterial({color:'#8d8f99',roughness:.85,side:THREE.DoubleSide});conc.customProgramCacheKey=()=>'conc3';conc.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 tW,tN;').replace('#include <begin_vertex>','#include <begin_vertex>\ntW=(modelMatrix*vec4(position,1.)).xyz;tN=mat3(modelMatrix)*normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 tW,tN;'+NOISE).replace('#include <map_fragment>','vec3 bw=pow(abs(normalize(tN)),vec3(6.));bw/=bw.x+bw.y+bw.z;float tp=fbm(tW.zy*1.6)*bw.x+fbm(tW.xz*1.6)*bw.y+fbm(tW.xy*1.6)*bw.z;diffuseColor.rgb*=.55+.85*tp;');};
  const st=new THREE.Mesh(mergeGeometries([strip(prof),strip(prof2)]),conc);scene.add(st);
  // ---------- Formgrammatik für das Logenband: Band -> Abschnitt -> Loge | Pfeiler | Banner
  const boxes=[],facade=[];const yB=8.55,hB=3.2,dB=15.3;
  const panel=(sg,u0,u1,off,y,w0,h,d,list)=>{const a=at(sg,u0,off),b=at(sg,u1,off);const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);const rot=Math.atan2(-dz,dx);const g=new THREE.BoxGeometry(L*w0,h,d);g.rotateY(rot);g.translate((a[0]+b[0])/2,y,(a[1]+b[1])/2);list.push(g);};
  for(const sg of segs){const L=len(sg,dB),n=Math.round(L/8.4);for(let i=0;i<n;i++){const u0=i/n,u1=(i+1)/n,kind=r();panel(sg,u0,u0+.055*8/L*1,dB-.15,yB+hB/2,1,hB,.5,facade);
      if(kind<.12&&!sg.arc){panel(sg,u0,u1,dB,yB+hB/2,1,hB,.2,facade);continue;}
      const m=3;for(let k=0;k<m;k++){const a=u0+(u1-u0)*k/m,b=u0+(u1-u0)*(k+1)/m;panel(sg,a,a+.10/L,dB-.05,yB+hB/2,1,hB,.14,facade);const A=at(sg,b,dB),B=at(sg,a,dB);boxes.push([A,B,yB+.15,hB-.3]);}
      panel(sg,u0,u1,dB-.35,yB+.08,1,.16,.8,facade);panel(sg,u0,u1,dB-.72,yB+.95,1,.05,.05,facade);panel(sg,u0,u1,dB-.30,yB+hB-.08,1,.18,.9,facade);}}
  const fac=new THREE.Mesh(mergeGeometries(facade),plain('#cfd3dc',.5));scene.add(fac);
  // Interior Mapping: Zimmer hinter den Scheiben entstehen nur im Shader
  const im=fensterMat();
  {const gs=boxes.map(([a,b,y,h])=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([a[0],y,a[1],b[0],y,b[1],a[0],y+h,a[1],b[0],y+h,b[1]]),3));g.setIndex([0,1,2,2,1,3]);const L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;g.setAttribute('org',new THREE.BufferAttribute(new Float32Array(Array(4).fill([a[0],y,a[1]]).flat()),3));g.setAttribute('dirx',new THREE.BufferAttribute(new Float32Array(Array(4).fill([dx,dz]).flat()),2));return g});scene.add(new THREE.Mesh(mergeGeometries(gs),im));}
  // LED-Band (leuchtendes Material)
  const words=TH.words;
  const bt=canvasTex(4096,64,(g,w,h)=>{const cs=TH.led;for(let i=0;i<8;i++){g.fillStyle=cs[i%4];g.fillRect(i*512,0,512,h);g.fillStyle='#fffaf0';g.font='700 44px Lora, serif';g.textAlign='center';g.textBaseline='middle';g.fillText(words[i%4],i*512+256,34);}});bt.wrapS=THREE.RepeatWrapping;bt.anisotropy=8;
  const ledG=strip([[up(0)[0]-.93,11.85],[up(0)[0]-.93,12.85]]);{const uv=ledG.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)/64);}
  const ledM=new THREE.MeshBasicMaterial({map:bt,color:new THREE.Color(1.7,1.7,1.7),side:THREE.DoubleSide});scene.add(new THREE.Mesh(ledG,ledM));
  for(const[L,rot,x,z]of[[72,0,0,-4.7],[108,Math.PI/2,-36.6,52.5],[108,-Math.PI/2,36.6,52.5],[72,Math.PI,0,109.7]]){const g=new THREE.PlaneGeometry(L,.95);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*L/64);const m=new THREE.Mesh(g,ledM);m.position.set(x,.5,z);m.rotation.y=rot;scene.add(m);const b=new THREE.Mesh(new THREE.BoxGeometry(L,1.02,.14),plain('#22242b'));b.position.set(x-Math.sin(rot)*.09,.5,z-Math.cos(rot)*.09);b.rotation.y=rot;b.castShadow=true;scene.add(b);}

  // ---------- Fans auf jedem Platz
  const part=(w,h,d,x,y,z,c)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);const n=g.attributes.position.count;const a=new Float32Array(n);a.fill(c);g.setAttribute('pt',new THREE.BufferAttribute(a,1));return g};
  const fan=mergeGeometries([part(.46,.55,.28,0,.55,0,0),part(.33,.32,.31,0,1.0,0,1),part(.36,.13,.34,0,1.17,-.01,2),part(.12,.45,.14,-.30,.6,.05,3),part(.12,.45,.14,.30,.6,.05,3),part(.05,.07,.01,-.075,1.0,.16,4),part(.05,.07,.01,.075,1.0,.16,4),part(.36,.09,.33,0,.83,0,5)]);
  const seat=[];const rows=[...Array(rowsL).keys()].map(lo).concat([...Array(rowsU).keys()].map(up));
  for(const[d,y]of rows)for(const sg of segs){const L=len(sg,d),n=Math.floor(L/.74);for(let j=0;j<n;j++){const u=(j+.5)/n;const w=sg.arc?u*4:u*sg.len/12.5;if(Math.abs(w-Math.round(w))<(sg.arc?.035:.045))continue;if(r()<.045)continue;const p=at(sg,u,d+.02);seat.push([p[0],y,p[1],Math.atan2(-p[2][0],-p[2][1])]);}}
  const FN=seat.length,fm=new THREE.MeshStandardMaterial({roughness:.8});const crowd=new THREE.InstancedMesh(fan,fm,FN);S.crowdN=FN;S.crowdU={t:{value:0},blue:{value:0},white:{value:0}};const kind=new Float32Array(FN*2);
  {const m=new THREE.Matrix4(),q=new THREE.Quaternion(),c=new THREE.Color(),Y=v(0,1,0);seat.forEach(([x,y,z,rot],i)=>{q.setFromAxisAngle(Y,rot+(r()-.5)*.35);const s=.95+r()*.2;m.compose(v(x+(r()-.5)*.1,y,z),q,v(s,s,s));crowd.setMatrixAt(i,m);const cro=TH.istB(x,z,(r()-.5)*22);const pal=cro?TH.fansB:TH.fansA;c.set(pal[Math.floor(r()*6)]);crowd.setColorAt(i,c);kind[i*2]=cro?1:0;kind[i*2+1]=r()*100;});}
  fan.setAttribute('kd',new THREE.InstancedBufferAttribute(kind,2));
  fm.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:S.crowdU.t,uB:S.crowdU.blue,uW:S.crowdU.white});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float pt;attribute vec2 kd;uniform float uT,uB,uW;varying float vP,vR,vK;').replace('#include <begin_vertex>',`#include <begin_vertex>
      vP=pt;vK=kd.x;vR=fract(kd.y*.137);float e=mix(uW,uB,kd.x);float ph=kd.y*6.;float up=max(e*(.6+.4*fract(kd.y*.77)),step(.90,fract(kd.y*.531))*.8);
      if(pt>2.5&&pt<3.5){float a=up*(2.5+.3*sin(uT*9.+ph));float yy=transformed.y-.8;float zz=transformed.z;transformed.y=.8+yy*cos(a)+zz*sin(a);transformed.z=zz*cos(a)-yy*sin(a);}
      transformed.y+=.035*sin(uT*2.5+ph)+up*.28*abs(sin(uT*7.+ph));transformed.x+=.035*sin(uT*1.7+ph);`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vP,vR,vK;').replace('#include <color_fragment>',`vec3 sk=mix(vec3(.78,.48,.32),vec3(.28,.14,.08),step(.72,vR));vec3 hr=mix(vec3(.05,.03,.02),vec3(.36,.20,.07),step(.6,fract(vR*7.)));vec3 sf=mix(${TH.schals[0]},${TH.schals[1]},step(.5,fract(vR*13.)));
      diffuseColor.rgb=vP<.5?vColor.rgb:vP<1.5?sk:vP<2.5?hr:vP<3.5?mix(vColor.rgb,sk,.35):vP<4.5?vec3(.02):mix(sf,vec3(.8),step(.5,fract(vR*29.)));`);};
  crowd.frustumCulled=false;scene.add(crowd);
  // Handylichter
  {const n=520,p=new Float32Array(n*3),ph=new Float32Array(n);for(let i=0;i<n;i++){const q=seat[Math.floor(r()*FN)];p.set([q[0],q[1]+1.35,q[2]],i*3);ph[i]=r()*100;}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('ph',new THREE.BufferAttribute(ph,1));const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:U.t},vertexShader:`attribute float ph;uniform float t;varying float a;void main(){float k=fract(ph*.37+t*.21);a=smoothstep(0.,.04,k)*smoothstep(.5,.3,k);vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(520./-m.z,3.,26.);gl_Position=projectionMatrix*m;}`,fragmentShader:`varying float a;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);float s=pow(max(0.,1.-r),3.);gl_FragColor=vec4(vec3(3.2,3.3,3.6)*s*a,s*a);}`});const P=new THREE.Points(g,m);P.frustumCulled=false;scene.add(P);}

  // ---------- Dachring mit Fachwerk und Flutlichtgruppen
  const roofM=new THREE.MeshStandardMaterial({color:'#aab2c4',roughness:.55,side:THREE.DoubleSide});const roof=new THREE.Mesh(strip([[32.5,24.5],[32.5,29.2],[10,27.6],[10,26.9],[32.5,28.4]]),roofM);scene.add(roof);
  {const tr=[],bar=(a,b,w)=>{const d=v(...b).sub(v(...a));const g=new THREE.BoxGeometry(w,w,d.length());const m=new THREE.Matrix4().lookAt(v(...a),v(...b),v(0,1,0));g.applyMatrix4(m);g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);tr.push(g)};const lamps=[];
    for(const sg of segs){const n=sg.arc?3:Math.round(sg.len/9);for(let i=0;i<n;i++){const u=(i+.5)/n;const a=at(sg,u,10),b=at(sg,u,32);bar([a[0],26.6,a[1]],[b[0],27.6,b[1]],.28);bar([a[0],25.2,a[1]],[b[0],26.6,b[1]],.18);for(let k=0;k<6;k++){const p=at(sg,u,10+k*3.6),q=at(sg,u,11.8+k*3.6);bar([p[0],25.2+k*.23,p[1]],[q[0],26.75+k*.16,q[1]],.12);}
        const n2=a[2];for(let k=-2;k<=2;k++)for(let j=0;j<2;j++){const g=new THREE.BoxGeometry(.78,.5,.18);g.rotateX(.75);g.rotateY(Math.atan2(-n2[0],-n2[1]));g.translate(a[0]-n2[1]*k*.92-n2[0]*.2,25.0+j*.62,a[1]+n2[0]*k*.92-n2[1]*.2);lamps.push(g);}
        if(i%2===(sg.arc?1:0))LAMPS.push([a[0],25.3,a[1]]);}}
    scene.add(new THREE.Mesh(mergeGeometries(tr),plain('#6c7488',.4)));scene.add(new THREE.Mesh(mergeGeometries(lamps),new THREE.MeshBasicMaterial({color:new THREE.Color(9,8.7,8.0)})));}

  // ---------- Fahnen (Verlet-Stoff, vom Flutlicht durchleuchtet)
  const flagT=TH.flaggen.map(f=>canvasTex(96,64,f));
  const flagM=flagT.map(t=>{const m=new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:'#ffffff',emissiveIntensity:.32,side:THREE.DoubleSide,roughness:.75});return m});
  S.flags=[];for(let i=0;i<44;i++){const NX=9,NY=6;const g=new THREE.PlaneGeometry(2.6,1.7,NX,NY);const far=i<30;const sg=far?segs[[1,0,2,3,1,7][i%6]]:segs[5];const row=2+Math.floor(r()*10);const[d,y]=lo(row);const p=at(sg,.06+.88*r(),d);const cro=TH.istB(p[0],p[1],0);const m=new THREE.Mesh(g,flagM[cro?0:1]);m.position.set(p[0],y+2.7,p[1]);m.rotation.y=Math.atan2(-p[2][0],-p[2][1])+(r()-.5)*.5;const rest=[];for(let j=0;j<=NY;j++)for(let k=0;k<=NX;k++)rest.push([k/NX*2.6,.85-j/NY*1.7,0]);
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,3.4,6),plain('#e8e4da',.4));pole.position.y=-.85;m.add(pole);m.frustumCulled=false;S.flags.push({m,ph:r()*9,c:new Cloth(NX,NY,rest,q=>q%(NX+1)===0)});scene.add(m);}
  const flagStep=(t)=>{for(const f of S.flags){const a=Math.sin(t*2.4+f.ph);f.c.step(1/60,(i,x,y,z)=>[8+5*Math.sin(t*1.3+f.ph)+4*a,-6.5+2*Math.sin(x*3-t*8+f.ph),15*Math.sin(x*3.1-t*7.5+f.ph+y)+5*Math.sin(t*2.1+f.ph)],{damp:.97,it:3});}};
  let lastT=-9;S.sim=(t)=>{const d=t-lastT;if(d<-.0001||d>.05){for(const f of S.flags)f.c.reset();for(let i=80;i>0;i--)flagStep(t-i/60);}if(Math.abs(d)>.0001)flagStep(t);lastT=t;for(const f of S.flags){const p=f.m.geometry.attributes.position;p.array.set(f.c.p);p.needsUpdate=true;f.m.geometry.computeVertexNormals();f.m.rotation.z=.45*Math.sin(t*2.4+f.ph);}};

  // ---------- Pyrorauch im Fanblock: weiche Partikel, von einer Flow Map verwirbelt (eigener Durchgang im Post)
  S.parts=new THREE.Scene();{const N=90,g=new THREE.InstancedBufferGeometry();const q=new THREE.PlaneGeometry(1,1);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);const o=new Float32Array(N*3),c=new Float32Array(N*3),k=new Float32Array(N*2);
    const src=[[at(segs[1],.30,9),TH.rauch[0]],[at(segs[1],.72,8),TH.rauch[1]],[at(segs[7],.62,8),TH.rauch[2]],[at(segs[3],.32,8),TH.rauch[3]]];S.pyro=src.map(([p,c])=>[p[0],6.2,p[1],c]);
    for(let i=0;i<N;i++){const[p,cc]=src[i%src.length];o.set([p[0],6.2,p[1]],i*3);c.set(cc,i*3);k.set([Math.floor(i/src.length)/(N/src.length),r()],i*2);}g.setAttribute('o',new THREE.InstancedBufferAttribute(o,3));g.setAttribute('c',new THREE.InstancedBufferAttribute(c,3));g.setAttribute('k',new THREE.InstancedBufferAttribute(k,2));g.instanceCount=N;
    S.partM=new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{D:{value:null},n:{value:.1},f:{value:700},res:{value:new THREE.Vector2()},t:U.t},blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor,
      vertexShader:`attribute vec3 o,c;attribute vec2 k;varying vec2 u;varying vec3 cc;varying float a,z,sd;uniform float t;void main(){float l=fract(k.x+t*.085);vec3 p=o+vec3(4.*l*l+sin(k.y*40.+t*.5)*1.6*l,13.*l,sin(k.y*70.)*2.5*l);float s=1.6+9.*l;vec4 m=viewMatrix*vec4(p,1.);float r=k.y*6.28+t*.15*(k.y-.5);vec2 q=mat2(cos(r),-sin(r),sin(r),cos(r))*position.xy;m.xy+=q*s;u=uv;cc=c;sd=k.y;a=smoothstep(0.,.08,l)*pow(1.-l,1.4);z=-m.z;gl_Position=projectionMatrix*m;}`,
      fragmentShader:`varying vec2 u;varying vec3 cc;varying float a,z,sd;uniform sampler2D D;uniform float n,f,t;uniform vec2 res;${NOISE}void main(){float d=texture2D(D,gl_FragCoord.xy/res).r;d=n*f/(f-d*(f-n));float soft=clamp((d-z)/2.5,0.,1.);vec2 q=u*2.-1.;vec2 fl=vec2(vn(q*1.4+sd*30.)-.5,vn(q*1.4+sd*30.+9.)-.5);float p0=fract(t*.18+sd),p1=fract(t*.18+sd+.5);float w=abs(p0*2.-1.);float nn=mix(fbm(q*1.6+sd*20.-fl*p0*1.6),fbm(q*1.6+sd*20.+3.-fl*p1*1.6),w);float r=length(q);float al=smoothstep(1.,.2,r)*smoothstep(.25,.72,nn+.25*(1.-r))*a*soft*.62;vec3 lit=mix(vec3(.42,.42,.50),cc*.75,.62)*(.55+.8*nn);gl_FragColor=vec4(lit*al,al);}`});
    const m=new THREE.Mesh(g,S.partM);m.frustumCulled=false;S.parts.add(m);
    for(const[x,y,z,c]of S.pyro){const b=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),new THREE.MeshBasicMaterial({color:new THREE.Color(...c).multiplyScalar(9)}));b.position.set(x,y,z);scene.add(b);}}
  // alles Sichtbare außer Himmel und Licht, damit Innenräume das Stadion ausblenden können
  {const A=S.all=new THREE.Group();for(const o of scene.children.slice())if((o.isMesh||o.isGroup||o.isPoints||o.isLineSegments)&&o!==sky)A.add(o);scene.add(A);S.sky=sky;}
  S.netCool=0;
  S.update=(t)=>{S.wind.value=t;S.crowdU.t.value=t;U.t.value=t;bt.offset.x=t*.02;S.sim(t);};
  return S;
}
export function ballTexture(){return canvasTex(1024,512,(g,w,h)=>{g.fillStyle='#f7f5ef';g.fillRect(0,0,w,h);const c=['#1d4fbf','#d6402b','#1f8a56','#e0a020'];
  for(let i=0;i<4;i++){const x=i*w/4;g.fillStyle=c[i];g.beginPath();g.moveTo(x,h*.2);g.bezierCurveTo(x+w*.10,h*.32,x+w*.02,h*.62,x+w*.13,h*.8);g.bezierCurveTo(x+w*.04,h*.74,x-w*.03,h*.5,x,h*.2);g.fill();g.strokeStyle='#cfcabd';g.lineWidth=4;g.beginPath();g.moveTo(x+w*.06,0);g.bezierCurveTo(x+w*.18,h*.3,x+w*.02,h*.65,x+w*.15,h);g.stroke();}
  g.fillStyle='rgba(60,50,40,.05)';for(let i=0;i<5000;i++)g.fillRect((i*7919)%w,(i*104729)%h,2,2);});}
