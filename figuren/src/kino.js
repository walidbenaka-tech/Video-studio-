// Gemeinsame Material-Erweiterungen: Rim Light (Fresnel), Hautstreuung, Stoffschimmer, Haarglanz (anisotrop), Wasser-Kaustik.
import * as THREE from 'three';
export const U={sunV:{value:new THREE.Vector3(0,1,0)},sunW:{value:new THREE.Vector3(0,1,0)},t:{value:0},cau:{value:new THREE.Vector4(0,0,0,0)},bio:{value:new THREE.Vector4(0,0,0,0)},bioR:{value:0},pud:{value:new THREE.Vector4(0,0,0,0)}};
export const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.03+7.1)*.27+vn(p*4.1+3.3)*.15+vn(p*8.3+1.7)*.08;}
float caustic(vec2 p,float t){p=mod(p,6.28318)-250.;float m=1.;vec2 i=p;for(int n=0;n<3;n++){float a=t*(1.-3.5/float(n+4));i=p+vec2(cos(a-i.x)+sin(a+i.y),sin(a-i.y)+cos(a+i.x));m+=1./length(vec2(p.x/(sin(i.x+a)/.012),p.y/(cos(i.y+a)/.012)));}m/=3.;m=1.17-pow(m,1.4);return pow(abs(m),9.);}
float puddle(vec2 q,vec4 P){float d=length((q-P.xy)*vec2(1.,1.25))/max(P.z,.001);float n=fbm(q*1.1+P.xy);return P.w*smoothstep(.0,.055,1.02-d-(n-.45)*1.35);}`;
export function kino(m,kind){ // kind: skin | cloth | hair | hard
  if(m.userData.kino)return m;m.userData.kino=kind;m.customProgramCacheKey=()=>'kino'+kind;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{kSun:U.sunV,kT:U.t,kC:U.cau});
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nvarying vec3 kW,kNw;${kind==='hair'?'attribute vec3 tg;varying vec3 kTg;':''}`)
      .replace('#include <project_vertex>',`#include <project_vertex>\nkW=(modelMatrix*vec4(transformed,1.)).xyz;kNw=normalize(mat3(modelMatrix)*normal);${kind==='hair'?'kTg=normalize(normalMatrix*tg);':''}`);
    const add={skin:`float nl=dot(normal,kSun);float wr=max(0.,(nl+.55)/1.55);float sc=wr-max(0.,nl);outgoingLight+=diffuseColor.rgb*vec3(1.,.30,.16)*sc*.62*kLit;outgoingLight+=vec3(1.,.25,.1)*diffuseColor.rgb*pow(max(dot(-kV,kSun),0.),3.)*pow(1.-kNV,2.)*1.6;outgoingLight+=vec3(1.,.8,.6)*fr*.5*kBack;`,
      cloth:`outgoingLight+=diffuseColor.rgb*pow(1.-kNV,2.2)*.55;outgoingLight+=vec3(1.,.8,.58)*fr*.42*kBack;`,
      hair:`vec3 T=normalize(kTg+normal*(vn(kW.xz*90.+kW.y*70.)-.5)*.35);vec3 Hh=normalize(kSun+kV);float th=dot(T,Hh),st=sqrt(max(0.,1.-th*th));float kd=smoothstep(-.2,.6,dot(normal,kSun));float s1=pow(st,70.),th2=dot(normalize(T+normal*.22),Hh),s2=pow(sqrt(max(0.,1.-th2*th2)),16.);outgoingLight+=(vec3(1.,.86,.66)*s1*(.015+diffuseColor.rgb*1.1)*.6+diffuseColor.rgb*s2*.7)*(kd*.8+.12);outgoingLight+=(diffuseColor.rgb*1.8+.01)*vec3(1.,.72,.45)*fr*.7*kBack;`,
      hard:`outgoingLight+=vec3(1.,.82,.6)*fr*.28*kBack;`}[kind];
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 kW,kNw;uniform vec3 kSun;uniform float kT;uniform vec4 kC;${kind==='hair'?'varying vec3 kTg;':''}${NOISE}`)
      .replace('#include <opaque_fragment>',`vec3 kV=normalize(vViewPosition);float kNV=clamp(dot(normal,kV),0.,1.);float fr=pow(1.-kNV,4.);float kBack=.35+.65*smoothstep(-.4,.8,dot(-kV,kSun));float kLit=1.;${add}
      if(kC.w>0.){float cm=exp(-dot(kW.xz-kC.xy,kW.xz-kC.xy)/(kC.z*kC.z))*exp(-max(kW.y,0.)*.9)*(.65-.35*kNw.y);vec2 cp=vec2(kW.x+kW.z*.6,kW.y*1.3-kW.z*.5)*5.;outgoingLight+=vec3(1.,.86,.62)*caustic(cp,kT*1.3)*cm*kC.w;}
      #include <opaque_fragment>`);};
  return m;}
