// 바깥 풍경용 재질 패치: 눈 쌓임, 젖음, 바람, 건물 창문 불빛을 표준 PBR 재질에 덧붙인다.
import * as THREE from 'three';
import { U, NOISE } from './glsl.js';

export function outdoor(mat, { windows = 0, wind = 0, snow = 1, cell = [3.4, 3.3], lit = .5, fx = '', k = 0, glow = 0 } = {}) {
  const K = { value: new THREE.Vector4(snow, wind, glow, windows) }, KF = { value: k }; // 숫자만 다른 재질은 셰이더를 새로 만들지 않고 값만 바꿔 쓴다
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, { uK4: K, uFxK: KF });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      uniform vec4 uK4;varying vec3 vWp,vWn,vLp,vLn;varying float vSeed;uniform float uTime,uWind;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 oP=vec3(0.);float sway=1.;
      #ifdef USE_INSTANCING
        oP=instanceMatrix[3].xyz;
      #endif
      ${wind ? `{float k=uK4.y*(.35+uWind);
        transformed.x+=sin(uTime*1.3+oP.x*1.7+oP.y*.9)*k*(.3+position.y);transformed.z+=cos(uTime*1.7+oP.z*2.1+oP.y)*k*.6*(.3+position.y);}` : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
      {vec4 w=vec4(transformed,1.);vec3 n=objectNormal;vLp=position;vLn=normal;vSeed=0.;
      #ifdef USE_INSTANCING
        w=instanceMatrix*w;n=mat3(instanceMatrix)*n;vSeed=fract(oP.x*.137+oP.z*.311);
        vLp=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      #endif
      vWp=(modelMatrix*w).xyz;vWn=normalize(mat3(modelMatrix)*n);}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform vec4 uK4;uniform float uFxK;varying vec3 vWp,vWn,vLp,vLn;varying float vSeed;uniform float uTime,uNight,uSnowAcc,uWet,uOut,uGlow,uRain,uShop;uniform vec3 uTop,uHor;${NOISE}
      float gWin=0.,gLit=0.,gSn=0.;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      ${windows ? `if(abs(vLn.y)<.5){vec2 f=(abs(vLn.x)>.5?vLp.zy:vLp.xy)/vec2(${cell[0].toFixed(2)},${cell[1].toFixed(2)})+vec2(.5+vSeed*3.,.5);
        vec2 id=floor(f),q=fract(f);float fw=max(fwidth(f.x),fwidth(f.y));
        float m=smoothstep(.10-fw,.14+fw,q.x)*smoothstep(.90+fw,.86-fw,q.x)*smoothstep(.20-fw,.24+fw,q.y)*smoothstep(.88+fw,.84-fw,q.y);
        m=mix(m,.46,smoothstep(.16,.5,fw));gWin=m;
        float r=h21(id+floor(vSeed*997.+.5)*.37+floor(vLn.xz*3.+.5)*17.);gLit=mix(step(${(1 - lit).toFixed(2)},r)*(.45+.9*fract(r*17.3)),${(lit * .62).toFixed(2)},smoothstep(.16,.5,fw)*.72);
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.10,.14,.19),uHor*.42+uTop*.10,.35+.25*fract(r*5.)),m*.88);}` : ''}
      ${fx}
      ${snow ? `gSn=smoothstep(.30,.72,vWn.y+(vn(vWp.xz*5.)-.5)*.45)*uSnowAcc*uK4.x;
        diffuseColor.rgb=mix(diffuseColor.rgb*(1.-uWet*.38),vec3(.86,.90,.96),gSn);` : ''}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      roughnessFactor=mix(roughnessFactor,roughnessFactor*.34,uWet*(1.-gSn)*step(.0,vWn.y));roughnessFactor=mix(roughnessFactor,.12,gWin*.9);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      ${glow ? `totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.80,.55)*(.10+uShop)*uK4.z;` : ''}
      ${windows ? `totalEmissiveRadiance+=mix(vec3(1.,.66,.34),vec3(.85,.92,1.),step(.86,fract(gLit*7.7+vSeed)))*gWin*gLit*smoothstep(.12,.7,uNight)*uK4.w;` : ''}`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      reflectedLight.indirectDiffuse*=uOut;`);
  };
  mat.customProgramCacheKey = () => `out${!!windows}|${!!wind}|${!!snow}|${windows ? [cell, lit] : ''}|${!!glow}|${fx}`;
  return mat;
}

/** 비 오는 날의 유리: three의 굴절 패스 위에 흐르는 빗방울 법선과 김 서림을 얹는다 */
export function glassMaterial() {
  const m = new THREE.MeshPhysicalMaterial({ transmission: 1, roughness: 0, thickness: .12, ior: 1.45, metalness: 0, color: 0xffffff, depthWrite: false, envMapIntensity: .25, specularIntensity: .35 });
  m.userData.fog = { value: 0 }; m.userData.wet = { value: 0 }; m.userData.frost = { value: 0 };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uTime: U.uTime, uFogG: m.userData.fog, uWetG: m.userData.wet, uFrostG: m.userData.frost });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vG,vGu;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=(modelMatrix*vec4(position,1.)).xy;vGu=uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vG,vGu;uniform float uTime,uFogG,uWetG,uFrostG;float gFr=0.;${NOISE}
      vec3 gD=vec3(0.);
      // 맺혀 있는 작은 물방울
      vec3 still(vec2 p,float s){p*=s;vec2 i=floor(p);vec2 r=h22(i+s);vec2 c=.25+.5*r;vec2 d=fract(p)-c;
        float life=fract(uTime*.05*(.5+r.x)+r.y);float R=(.09+.17*r.x)*smoothstep(0.,.15,life)*(1.-smoothstep(.8,1.,life))*step(.45,h21(i+9.));
        R=max(R,.012);float l=length(d*vec2(1.,.86));float m=(1.-smoothstep(R*.55,R,l))*step(.02,R);return vec3(d/R*m,m);}
      // 흘러내리는 물방울과 지나간 자국
      vec3 run(vec2 p,float s,float o){p.x*=s;p.x+=o;float col=floor(p.x);float rc=h21(vec2(col,o+2.));
        float t=uTime*(.10+.12*rc)+rc*20.;p.y=p.y*1.1+t;float row=floor(p.y);vec2 r=h22(vec2(col,row+o));
        float fy=fract(p.y),fx=fract(p.x)-.5;
        float wig=sin(p.y*9.+rc*20.)*.10+sin(p.y*23.)*.04;float cx=(r.x-.5)*.45+wig;
        float cy=.22+.10*sin(uTime*.9+r.y*30.);
        vec2 d=vec2(fx-cx,(fy-cy)*s*.92);float on=step(.35,r.y);
        float m=smoothstep(.17,.10,length(d*vec2(1.,.8)))*on;
        float tr=smoothstep(.085,.03,abs(fx-cx))*smoothstep(cy,cy+.04,fy)*smoothstep(1.,cy,fy)*on;
        float bead=smoothstep(.5,.2,abs(fract(p.y*11.)-.5))*tr;
        return vec3(d/.15*m+vec2((fx-cx)*8.*tr,0.)*.5*bead,max(m,tr*.85));}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        gD=still(vG,26.)+still(vG+3.3,15.)*.9+run(vG,9.,0.)+run(vG+.37,5.5,4.7);gD*=uWetG;
        roughnessFactor=mix(uFogG*(.8+.3*fbm(vG*2.3)),.03,clamp(gD.z,0.,1.));
        // 창 가장자리부터 자라는 성에
        if(uFrostG>.01){vec2 e=min(vGu,1.-vGu);float ed=min(e.x*1.1,e.y);vec2 q=vG*7.;float cr=0.;for(int k=0;k<4;k++){vec2 w=noised(q*.6).yz;cr+=pow(1.-abs(noised(q+w*.8).x*2.-1.),5.)/float(k+1);q=mat2(1.5,1.3,-1.3,1.5)*q;}
          gFr=clamp((smoothstep(.20,.0,ed+(fbm(vG*3.)-.5)*.16)*(.40+.8*cr))*uFrostG,0.,1.);roughnessFactor=mix(roughnessFactor,.62,gFr);}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal=normalize(normal+vec3(gD.xy*.62,0.));`)
      .replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,outgoingLight*.55+vec3(.42,.47,.54)*(.25+.5*dot(outgoingLight,vec3(.33))),gFr*.75);\n#include <opaque_fragment>');
  };
  return m;
}
