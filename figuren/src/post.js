// Nachbearbeitung: GTAO + Kontaktschatten, Höhennebel mit Lichtstrahlen, Tiefenunschärfe, Bloom, ACES, Kino-Finish
import * as THREE from 'three';
import { U as KU, NOISE } from './kino.js';
const VS=`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export class Post{
  constructor(R,W,H,lamps,parts,partM){this.parts=parts;this.partM=partM;this.R=R;this.W=W;this.H=H;const o={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false};
    this.main=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:4,depthBuffer:true});this.main.depthTexture=new THREE.DepthTexture(W,H,THREE.UnsignedIntType);
    const rt=(d)=>new THREE.WebGLRenderTarget(Math.round(W/d),Math.round(H/d),o);
    this.ao=rt(2);this.ao2=rt(2);this.half=rt(2);this.ldr=rt(1);this.g1=rt(4);this.g2=rt(4);this.pv=new THREE.Matrix4();this.dof=rt(2);this.b1=rt(4);this.b2=rt(4);this.c1=rt(12);this.c2=rt(12);this.fl=rt(12);this.pt=rt(2);this.vo=rt(4);this.vo2=rt(4);
    this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.sc=new THREE.Scene();this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.q.frustumCulled=false;this.sc.add(this.q);
    const M=(fs,u)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 v;\n'+fs,uniforms:u,depthTest:false,depthWrite:false});
    const DZ=`uniform float n,f;float lin(float d){return n*f/(f-d*(f-n));}`;const U=v=>({value:v}),V2=(a,b)=>U(new THREE.Vector2(a,b));
    // Ground Truth AO: Horizontwinkel in 2 Schnitten, analytisch integriert. Grün = Kontaktschatten (Strahl zur Sonne im Tiefenbild)
    this.mAO=M(DZ+`
const int BY[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);float bay(){ivec2 p=ivec2(gl_FragCoord.xy)&3;return (float(BY[p.y*4+p.x])+.5)/16.;}
uniform sampler2D D;uniform vec2 px,tf;uniform vec3 sun;vec3 P(vec2 u){float z=lin(texture2D(D,u).r);return vec3((u*2.-1.)*tf*z,-z);}
      void main(){vec3 p=P(v);if(-p.z>45.){gl_FragColor=vec4(1);return;}
      vec3 r=P(v+vec2(px.x,0))-p,l=p-P(v-vec2(px.x,0)),t=P(v+vec2(0,px.y))-p,b=p-P(v-vec2(0,px.y));vec3 N=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
      vec3 V=normalize(-p);float ns=bay();float R=.55,vis=0.;vec2 sr=min(R/(-p.z*tf)*.5,vec2(.14));
      for(int s=0;s<2;s++){float a=3.14159*(float(s)+ns)*.5;vec2 d=vec2(cos(a),sin(a));vec3 dv=vec3(d,0.);vec3 ax=normalize(cross(dv,V));vec3 pn=N-ax*dot(N,ax);float ln=length(pn);vec3 tn=normalize(dv-V*dot(dv,V));float cn=clamp(dot(pn,V)/max(ln,1e-4),-1.,1.);float na=sign(dot(tn,pn))*acos(cn);
        float h0=-1.,h1=-1.;for(int i=0;i<4;i++){float k=(float(i)+.35+.6*fract(ns*7.+float(i)*.618))/4.;k*=k;vec2 o=d*sr*k;vec3 q=P(v+o)-p;float L=length(q);h0=max(h0,mix(-1.,dot(q/L,V),smoothstep(R*1.4,R*.35,L)));q=P(v-o)-p;L=length(q);h1=max(h1,mix(-1.,dot(q/L,V),smoothstep(R*1.4,R*.35,L)));}
        float H1=na+max(-acos(clamp(h1,-1.,1.))-na,-1.5708),H0=na+min(acos(clamp(h0,-1.,1.))-na,1.5708);vis+=ln*.25*((-cos(2.*H1-na)+cn+2.*H1*sin(na))+(-cos(2.*H0-na)+cn+2.*H0*sin(na)));}
      vis=mix(clamp(vis*.5,0.,1.),1.,smoothstep(22.,42.,-p.z));
      float cs=1.;if(-p.z<14.){vec3 q=p+N*.012*(1.-p.z*.12);float len=.20+.02*-p.z;for(int i=0;i<8;i++){vec3 w=q+sun*len*(float(i)+.4+.6*ns)/8.;vec2 u=w.xy/(-w.z*tf)*.5+.5;float z=-P(u).z,dz=-w.z-z;if(dz>.012&&dz<.16){cs=min(cs,float(i)/8.*.55+.25);}}cs=mix(cs,1.,smoothstep(-.05,.12,-dot(N,sun)));}
      gl_FragColor=vec4(vis,cs,0.,1.);}`,{D:U(null),n:U(0),f:U(0),px:V2(2/W,2/H),tf:V2(0,0),sun:KU.sunV});
    this.mAB=M(DZ+`uniform sampler2D A,D;uniform vec2 px;void main(){float z=lin(texture2D(D,v).r),w=0.;vec2 s=vec2(0);for(int y=-2;y<=1;y++)for(int x=-2;x<=1;x++){vec2 u=v+(vec2(x,y)+.5)*px;float k=max(0.,1.-abs(lin(texture2D(D,u).r)-z)/(z*.03+z*z*.004+.02))+.001;s+=texture2D(A,u).rg*k;w+=k;}gl_FragColor=vec4(s/w,0.,1.);}`,{A:U(null),D:U(null),n:U(0),f:U(0),px:V2(2/W,2/H)});
    // Volumen: echte Lichtkegel der Flutlichtgruppen, durch Dunst mit Höhenverlauf und Rauschen marschiert
    this.mVo=M(DZ+NOISE+`
const int BY[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);float bay(){ivec2 p=ivec2(gl_FragCoord.xy)&3;return (float(BY[p.y*4+p.x])+.5)/16.;}
#define NL 12
      uniform sampler2D D;uniform vec2 tf;uniform mat4 cw;uniform vec3 LP[NL],LD[NL];uniform vec4 LC[NL];uniform vec3 amb;uniform float t,den,beam;void main(){float z=min(lin(texture2D(D,v).r),130.);vec3 dv=vec3((v*2.-1.)*tf,-1.);vec3 o=cw[3].xyz,d=mat3(cw)*dv;float len=length(d);vec3 dn=d/len;float L=z*len;float ns=bay();
      float T=1.;vec3 S=vec3(0);float st=L/14.;
      for(int i=0;i<14;i++){vec3 p=o+dn*st*(float(i)+ns);float h=.35+.65*exp(-max(p.y,0.)*.10);float n=.55+.9*vn(p.xz*.13+vec2(t*.35,p.y*.2))*(.6+.8*vn(p.xy*.31+t*.2));float dd=den*h*n;vec3 li=amb;
        for(int k=0;k<NL;k++){vec3 q=p-LP[k];float r2=dot(q,q);if(LC[k].w<=0.)continue;vec3 ax=LD[k];float r=sqrt(r2),c=dot(q/r,ax);float cone=smoothstep(1.-.055*LC[k].w,1.-.008*LC[k].w,c);cone*=cone;float str=.55+.45*sin(atan(q.x,q.z)*18.+float(k)*5.);li+=LC[k].rgb*(cone*str*3600./(r2+120.)+3./(r2+3.))*beam;}
        float e=exp(-dd*st);S+=T*(1.-e)*li;T*=e;}
      gl_FragColor=vec4(S,T);}`,{D:U(null),n:U(0),f:U(0),tf:V2(0,0),cw:U(new THREE.Matrix4()),LP:U(lamps.map(p=>p.clone())),LD:U(lamps.map(()=>new THREE.Vector3())),LC:U(lamps.map(()=>new THREE.Vector4())),amb:U(new THREE.Vector3(.012,.022,.06)),t:U(0),den:U(.02),beam:U(1)});
    this.mVB=M(DZ+`uniform sampler2D C,D;uniform vec2 px;void main(){float z=lin(texture2D(D,v).r),w=0.;vec4 s=vec4(0);for(int y=-2;y<=1;y++)for(int x=-2;x<=1;x++){vec2 u=v+(vec2(x,y)+.5)*px;float k=1./(1.+abs(lin(texture2D(D,u).r)-z)*6./(1.+z*.15));s+=texture2D(C,u)*k;w+=k;}gl_FragColor=s/w;}`,{C:U(null),D:U(null),n:U(0),f:U(0),px:V2(4/W,4/H)});
    this.mHalf=M(DZ+`uniform sampler2D C,D;uniform float fd,ap;void main(){vec3 c=min(texture2D(C,v).rgb,vec3(12.));if(!(c.x>=0.&&c.y>=0.&&c.z>=0.))c=vec3(.08,.2,.02);float z=lin(texture2D(D,v).r);float k=clamp(abs(1./fd-1./z)*ap,0.,1.);if(z<fd)k*=.8;gl_FragColor=vec4(c,k);}`,{C:U(null),D:U(null),n:U(0),f:U(0),fd:U(5),ap:U(1)});
    this.mDof=M(`uniform sampler2D C;uniform vec2 px;uniform float mx;void main(){vec4 c=texture2D(C,v);vec3 s=c.rgb;float w=1.;float a0=6.283*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
      for(int i=0;i<18;i++){float r=sqrt((float(i)+.5)/18.);float a=a0*.25+float(i)*2.39996;vec4 q=texture2D(C,v+vec2(cos(a),sin(a))*r*mx*px);float g=clamp(q.a*mx-r*mx*min(1.,c.a+.15)+1.5,0.,1.)*(q.a>.04?1.:.02);float e=1.+dot(q.rgb,vec3(.15));s+=q.rgb*e*g;w+=g*e;}gl_FragColor=vec4(s/w,c.a);}`,{C:U(null),px:V2(2/W,2/H),mx:U(9)});
    this.mBr=M(`uniform sampler2D C;void main(){vec3 c=texture2D(C,v).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.1,2.6,l),1.);}`,{C:U(null)});
    this.mBl=M(`uniform sampler2D C;uniform vec2 d;void main(){vec3 s=texture2D(C,v).rgb*.2;s+=(texture2D(C,v+d*1.4).rgb+texture2D(C,v-d*1.4).rgb)*.18;s+=(texture2D(C,v+d*3.3).rgb+texture2D(C,v-d*3.3).rgb)*.13;s+=(texture2D(C,v+d*5.2).rgb+texture2D(C,v-d*5.2).rgb)*.09;gl_FragColor=vec4(s,1.);}`,{C:U(null),d:V2(0,0)});
    this.mOut=M(DZ+`uniform sampler2D D,C,A,F,B1,B2,FL,VO,PT,GR;uniform vec3 grC,tL,tR;uniform vec4 pul;uniform float shk;uniform vec2 px;uniform float ex,aoK,sat,vig,t,cool,flash;
      vec3 aces(vec3 x){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777);const mat3 b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(b*x,0.,1.);}
      void main(){vec2 q=v-.5;float r2=dot(q,q);vec2 ca=q*r2*.0045;vec3 c=vec3(texture2D(C,v+ca).r,texture2D(C,v).g,texture2D(C,v-ca).b);if(!(c.x>=0.&&c.y>=0.&&c.z>=0.&&c.x<1e4))c=vec3(.08,.2,.02);vec4 f=texture2D(F,v);float k=smoothstep(.04,.3,f.a);c=mix(c,f.rgb,k);
      vec2 a=texture2D(A,v).rg;vec3 al=clamp(c/(c+.6),0.,1.);vec3 mb=max(vec3(a.r),((a.r*(2.0404*al-.3324)-(4.7951*al-.6417))*a.r+(2.7552*al+.6903))*a.r);c*=mix(vec3(1.),mb*mix(vec3(.80,.74,.86),vec3(1.),a.r),aoK);c*=mix(vec3(.50,.52,.66),vec3(1.),a.g);
      vec4 pt=texture2D(PT,v);c=c*(1.-pt.a)+pt.rgb;float z0=lin(texture2D(D,v).r),wv=0.;vec4 vo=vec4(0);for(int i=0;i<4;i++){vec2 u=v+px*vec2(i==0||i==3?2.:-2.,i<2?2.:-2.);float kz=1./(.002+abs(lin(texture2D(D,u).r)-z0)*6./(1.+z0*.15));vo+=texture2D(VO,u)*kz;wv+=kz;}vo/=wv;c=c*vo.a+vo.rgb;
      c+=texture2D(B1,v).rgb*.32+texture2D(B2,v).rgb*vec3(.52,.42,.36)+texture2D(FL,v).rgb*vec3(.10,.20,.42);c+=texture2D(GR,v).rgb*grC*mix(.22,1.,smoothstep(4.5,15.,z0));{float h=smoothstep(.44,.56,v.x+.10*(v.y-.5));c*=mix(tL,tR,h);}c=aces(c*ex*1.75);
      float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=mix(c,c*vec3(.84,.96,1.14),cool);c=mix(c*vec3(.95,1.0,1.07),c*vec3(1.04,1.,.95),smoothstep(.05,.6,l));
      c=pow(max(c,0.),vec3(1./2.2));c=mix(c,smoothstep(vec3(.0),vec3(1.),c),.55);
      c*=1.-vig*r2*1.3;c=mix(c,pul.rgb,pul.a*smoothstep(.10,.55,r2*1.5));c+=flash;float gr=fract(sin(dot(gl_FragCoord.xy+t*61.,vec2(12.9898,78.233)))*43758.5453)-.5;c+=gr*.020*(1.-l*.6);gl_FragColor=vec4(c,1.);}`,
      {C:U(null),A:U(null),F:U(null),B1:U(null),B2:U(null),FL:U(null),VO:U(null),PT:U(null),GR:U(null),grC:U(new THREE.Vector3()),tL:U(new THREE.Vector3(1,1,1)),tR:U(new THREE.Vector3(1,1,1)),pul:U(new THREE.Vector4()),shk:U(0),D:U(null),n:U(0),f:U(0),px:V2(1/W,1/H),ex:U(1),aoK:U(.95),sat:U(1.12),vig:U(.42),t:U(0),cool:U(0),flash:U(0)});
    this._gr(M,U,V2);this.lamps=lamps.map(p=>p.clone());
  }
  // Radiale Lichtschächte: helle Lampen strahlen an Figuren vorbei, Verdeckung ergibt sich von selbst
  _gr(M,U,V2){this.mGr=M(`uniform sampler2D C;uniform vec2 L;void main(){vec2 d=(L-v)/30.*.92;float j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));vec2 p=v+d*j;vec3 s=vec3(0);float w=1.,a=0.;for(int i=0;i<30;i++){if(p.x>0.&&p.x<1.&&p.y>0.&&p.y<1.)s+=min(texture2D(C,p).rgb,vec3(6.))*w;a+=w;w*=.955;p+=d;}gl_FragColor=vec4(s/a,1.);}`,{C:U(null),L:V2(.5,.8)});
    // Kamera-Bewegungsunschärfe aus Tiefe und voriger Kamera
    this.mMB=M(`uniform sampler2D C,D;uniform mat4 R;uniform float k,fd,wi,n,f;float lin(float d){return n*f/(f-d*(f-n));}float schutz(float z){return max(wi,smoothstep(.55,1.5,abs(z-fd)/(1.+fd*.05)));}void main(){float d=texture2D(D,v).r;float pz=schutz(lin(d));vec4 q=R*vec4(v*2.-1.,d*2.-1.,1.);vec2 o=q.xy/q.w*.5+.5;vec2 vel=clamp((v-o)*k,vec2(-.07),vec2(.07))*pz;float l=length(vel*vec2(1080.,1920.));vec3 s=texture2D(C,v).rgb;if(l>1.2){float j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;float w=1.;for(int i=0;i<12;i++){vec2 u=v+vel*((float(i)+.5+j)/12.-.5);if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)continue;float q2=max(.02,schutz(lin(texture2D(D,u).r)));s+=texture2D(C,u).rgb*q2;w+=q2;}s/=w;}gl_FragColor=vec4(s,1.);}`,{C:U(null),D:U(null),R:U(new THREE.Matrix4()),k:U(.5),fd:U(4),wi:U(0),n:U(.1),f:U(700)});}
  p(m,rt){this.q.material=m;this.R.setRenderTarget(rt);this.R.render(this.sc,this.cam);}
  render(scene,cam,{focus=6,ap=1.2,ex=1,cool=0,sat=1.12,t=0,flash=0,den=.02,beam=1,rays=null,gp=null,gr=0,grc=[1,.92,.8],tL=[1,1,1],tR=[1,1,1],pul=[0,0,0,0],prevVP=null,mb=.55,wisch=0,amb=[.012,.022,.06]}={}){
    const R=this.R;R.setRenderTarget(this.main);R.render(scene,cam);const D=this.main.depthTexture,C=this.main.texture;
    for(const m of[this.mAO,this.mAB,this.mHalf,this.mVo,this.mVB,this.mOut]){m.uniforms.D.value=D;m.uniforms.n.value=cam.near;m.uniforms.f.value=cam.far;}
    const th=Math.tan(cam.fov*Math.PI/360);this.mAO.uniforms.tf.value.set(th*cam.aspect,th);this.mVo.uniforms.tf.value.set(th*cam.aspect,th);this.p(this.mAO,this.ao);this.mAB.uniforms.A.value=this.ao.texture;this.p(this.mAB,this.ao2);
    let u=this.mVo.uniforms;u.cw.value.copy(cam.matrixWorld);u.t.value=t;u.den.value=den;u.beam.value=beam;u.amb.value.set(...amb);for(let i=0;i<12;i++){const P=u.LP.value[i],Dv=u.LD.value[i],Cc=u.LC.value[i];if(rays){const q=rays[i];if(q){P.set(...q[0]);Dv.set(...q[1]).normalize();Cc.set(q[2][0]*q[3],q[2][1]*q[3],q[2][2]*q[3],q[4]||1);}else Cc.set(0,0,0,0);}else{P.copy(this.lamps[i]);Dv.set(-P.x*.75,-25,(48-P.z)*.55).normalize();Cc.set(1,.94,.84,1);}}this.p(this.mVo,this.vo);this.mVB.uniforms.C.value=this.vo.texture;this.p(this.mVB,this.vo2);
    {const pm=this.partM.uniforms;pm.D.value=D;pm.n.value=cam.near;pm.f.value=cam.far;pm.res.value.set(this.pt.width,this.pt.height);R.setRenderTarget(this.pt);const cc=new THREE.Color();R.getClearColor(cc);const ca=R.getClearAlpha();R.setClearColor(0,0);R.clear();R.render(this.parts,cam);R.setClearColor(cc,ca);}
    u=this.mHalf.uniforms;u.C.value=C;u.fd.value=focus;u.ap.value=ap;this.p(this.mHalf,this.half);
    this.mDof.uniforms.C.value=this.half.texture;this.p(this.mDof,this.dof);
    this.mBr.uniforms.C.value=this.half.texture;this.p(this.mBr,this.b1);
    let gk=0;if(gp&&gr>0){const q=new THREE.Vector3(...gp).project(cam);if(q.z<1&&Math.abs(q.x)<3&&Math.abs(q.y)<3)gk=gr;this.mGr.uniforms.L.value.set(q.x*.5+.5,q.y*.5+.5);this.mGr.uniforms.C.value=this.b1.texture;this.p(this.mGr,this.g1);}
    const bl=(s,d,x,y)=>{this.mBl.uniforms.C.value=s.texture;this.mBl.uniforms.d.value.set(x/s.width,y/s.height);this.p(this.mBl,d)};
    bl(this.b1,this.b2,1,0);bl(this.b2,this.b1,0,1);bl(this.b1,this.b2,.6,.6);bl(this.b2,this.b1,.6,-.6);bl(this.b1,this.c1,1.5,0);bl(this.c1,this.c2,0,1.5);bl(this.c2,this.c1,2,0);bl(this.c1,this.c2,0,2);bl(this.c2,this.c1,2.4,0);bl(this.c1,this.fl,5,0);
    if(gk>0){bl(this.g1,this.g2,1.2,0);bl(this.g2,this.g1,0,1.2);}
    u=this.mOut.uniforms;u.GR.value=this.g1.texture;u.grC.value.set(grc[0]*gk,grc[1]*gk,grc[2]*gk);u.tL.value.set(...tL);u.tR.value.set(...tR);u.pul.value.set(...pul);u.C.value=C;u.A.value=this.ao2.texture;u.F.value=this.dof.texture;u.B1.value=this.b1.texture;u.B2.value=this.c2.texture;u.FL.value=this.fl.texture;u.VO.value=this.vo2.texture;u.PT.value=this.pt.texture;u.ex.value=ex;u.cool.value=cool;u.sat.value=sat;u.t.value=t%7;u.flash.value=flash;
    if(prevVP&&mb>0){this.p(this.mOut,this.ldr);const vp=new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).invert();u=this.mMB.uniforms;u.C.value=this.ldr.texture;u.D.value=D;u.R.value.multiplyMatrices(prevVP,vp);u.k.value=mb;u.fd.value=focus;u.wi.value=wisch;u.n.value=cam.near;u.f.value=cam.far;this.p(this.mMB,null);}else this.p(this.mOut,null);
  }
}
