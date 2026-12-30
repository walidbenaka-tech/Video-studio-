// Nachbearbeitung: AO, Tiefenunschärfe, Bloom, Tonemapping, Farblook
import * as THREE from 'three';
const VS=`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export class Post{
  constructor(R,W,H){this.R=R;this.W=W;this.H=H;const o={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false};
    this.main=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:4,depthBuffer:true});this.main.depthTexture=new THREE.DepthTexture(W,H,THREE.UnsignedIntType);
    const rt=(d,t)=>new THREE.WebGLRenderTarget(Math.round(W/d),Math.round(H/d),{...o,...(t||{})});
    this.ao=rt(2);this.half=rt(2);this.dof=rt(2);this.b1=rt(4);this.b2=rt(4);this.c1=rt(12);this.c2=rt(12);
    this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.sc=new THREE.Scene();this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.q.frustumCulled=false;this.sc.add(this.q);
    const M=(fs,u)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 v;\n'+fs,uniforms:u,depthTest:false,depthWrite:false});
    const DZ=`uniform float n,f;float lin(float d){return n*f/(f-d*(f-n));}`;
    const U=v=>({value:v});
    this.mAO=M(DZ+`uniform sampler2D D;uniform vec2 px,tf;vec3 P(vec2 u){float z=lin(texture2D(D,u).r);return vec3((u*2.-1.)*tf*z,-z);}
      void main(){vec3 p=P(v);if(-p.z>45.){gl_FragColor=vec4(1);return;}
      vec3 r=P(v+vec2(px.x,0))-p,l=p-P(v-vec2(px.x,0)),t=P(v+vec2(0,px.y))-p,b=p-P(v-vec2(0,px.y));
      vec3 N=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
      float a=6.283*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))),o=0.;float R=.42;vec2 sr=R/(-p.z*tf)*.5;sr=min(sr,vec2(.12));
      for(int i=0;i<9;i++){float k=(float(i)+.6)/9.;float an=a+float(i)*2.4;vec3 d=P(v+vec2(cos(an),sin(an))*sr*k)-p;float L=length(d);o+=max(0.,dot(d/L,N)-.12)*smoothstep(R*1.6,R*.3,L);}
      gl_FragColor=vec4(vec3(clamp(1.-o/9.*1.9,0.,1.)),1.);}`,{D:U(null),n:U(0),f:U(0),px:U(new THREE.Vector2(2/W,2/H)),tf:U(new THREE.Vector2())});
    this.mHalf=M(DZ+`uniform sampler2D C,D;uniform vec2 px;uniform float fd,ap;void main(){vec3 c=min(texture2D(C,v).rgb,vec3(12.));float z=lin(texture2D(D,v).r);float k=clamp(abs(1./fd-1./z)*ap,0.,1.);if(z<fd)k*=.8;gl_FragColor=vec4(c,k);}`,{C:U(null),D:U(null),n:U(0),f:U(0),fd:U(5),ap:U(1),px:U(new THREE.Vector2(1/W,1/H))});
    this.mDof=M(`uniform sampler2D C;uniform vec2 px;uniform float mx;void main(){vec4 c=texture2D(C,v);vec3 s=c.rgb;float w=1.,kk=c.a;float a0=6.283*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
      if(mx>.5)for(int i=0;i<16;i++){float r=sqrt((float(i)+.5)/16.);float a=a0*.25+float(i)*2.39996;vec4 q=texture2D(C,v+vec2(cos(a),sin(a))*r*mx*px);float g=clamp(q.a*mx-r*mx*min(1.,c.a+.15)+1.5,0.,1.)*(q.a>.04?1.:.02);vec3 h=q.rgb*(1.+dot(q.rgb,vec3(.15)));s+=h*g;w+=g*(1.+dot(q.rgb,vec3(.15)));kk+=0.;}
      gl_FragColor=vec4(s/w,c.a);}`,{C:U(null),px:U(new THREE.Vector2(2/W,2/H)),mx:U(9)});
    this.mBr=M(`uniform sampler2D C;void main(){vec3 c=texture2D(C,v).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.1,2.6,l),1.);}`,{C:U(null)});
    this.mBl=M(`uniform sampler2D C;uniform vec2 d;void main(){vec3 s=texture2D(C,v).rgb*.2;s+=(texture2D(C,v+d*1.4).rgb+texture2D(C,v-d*1.4).rgb)*.18;s+=(texture2D(C,v+d*3.3).rgb+texture2D(C,v-d*3.3).rgb)*.13;s+=(texture2D(C,v+d*5.2).rgb+texture2D(C,v-d*5.2).rgb)*.09;gl_FragColor=vec4(s,1.);}`,{C:U(null),d:U(new THREE.Vector2())});
    this.mOut=M(DZ+`uniform sampler2D C,A,F,B1,B2,D;uniform vec2 px;uniform float ex,aoK,sat,vig,t,cool,flash;
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec3 c=texture2D(C,v).rgb;vec4 f=texture2D(F,v);float k=smoothstep(.04,.3,f.a);c=mix(c,f.rgb,k);
      float a=0.;for(int i=0;i<4;i++)a+=texture2D(A,v+px*2.*(vec2(i==0||i==3?1.:-1.,i<2?1.:-1.))).r;a*=.25;c*=mix(vec3(1.),mix(vec3(.16,.10,.12),vec3(1.),a),aoK);
      c+=texture2D(B1,v).rgb*.35+texture2D(B2,v).rgb*.45;c*=ex;c=aces(c);
      float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=mix(c,c*vec3(.84,.96,1.14),cool);
      c=pow(c,vec3(1./2.2));c=mix(c,smoothstep(vec3(-.03),vec3(1.02),c),.55);
      c+=vec3(.012,.004,-.012)*smoothstep(.4,1.,l);
      vec2 q=v-.5;c*=1.-vig*dot(q,q)*1.3;c+=flash;
      c+=(fract(sin(dot(gl_FragCoord.xy+t*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.014;gl_FragColor=vec4(c,1.);}`,
      {C:U(null),A:U(null),F:U(null),B1:U(null),B2:U(null),D:U(null),n:U(0),f:U(0),px:U(new THREE.Vector2(1/W,1/H)),ex:U(1),aoK:U(.9),sat:U(1.12),vig:U(.42),t:U(0),cool:U(0),flash:U(0)});
  }
  p(m,rt){this.q.material=m;this.R.setRenderTarget(rt);this.R.render(this.sc,this.cam);}
  render(scene,cam,{focus=6,ap=1.2,ex=1,cool=0,sat=1.12,t=0,flash=0}={}){
    const R=this.R;R.setRenderTarget(this.main);R.render(scene,cam);const D=this.main.depthTexture,C=this.main.texture;
    for(const m of[this.mAO,this.mHalf,this.mOut]){m.uniforms.D.value=D;m.uniforms.n.value=cam.near;m.uniforms.f.value=cam.far;}
    const th=Math.tan(cam.fov*Math.PI/360);this.mAO.uniforms.tf.value.set(th*cam.aspect,th);this.p(this.mAO,this.ao);
    let u=this.mHalf.uniforms;u.C.value=C;u.fd.value=focus;u.ap.value=ap;this.p(this.mHalf,this.half);
    this.mDof.uniforms.C.value=this.half.texture;this.p(this.mDof,this.dof);
    this.mBr.uniforms.C.value=this.half.texture;this.p(this.mBr,this.b1);
    const bl=(s,d,x,y)=>{this.mBl.uniforms.C.value=s.texture;this.mBl.uniforms.d.value.set(x/s.width,y/s.height);this.p(this.mBl,d)};
    bl(this.b1,this.b2,1,0);bl(this.b2,this.b1,0,1);bl(this.b1,this.b2,.6,.6);bl(this.b2,this.b1,.6,-.6);bl(this.b1,this.c1,1.5,0);bl(this.c1,this.c2,0,1.5);bl(this.c2,this.c1,2,0);bl(this.c1,this.c2,0,2);
    u=this.mOut.uniforms;u.C.value=C;u.A.value=this.ao.texture;u.F.value=this.dof.texture;u.B1.value=this.b1.texture;u.B2.value=this.c2.texture;u.ex.value=ex;u.cool.value=cool;u.sat.value=sat;u.t.value=t%7;u.flash.value=flash;
    this.p(this.mOut,null);
  }
}
