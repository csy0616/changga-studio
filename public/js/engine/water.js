// 물: 평면 반사(Reflector) + 해석적 노이즈 법선 + 프레넬 + 해 윤슬 + 빗방울 파문
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { U, NOISE, frame } from './glsl.js';

export function makeWater({ geometry, res = 1024, deep, shallow, scale = 1, chop = 1, distort = .05, ripple = 0, foam = 0, glow = 0, fogK = 0, hide, clear = 0, rings = 0 }) {
  const shader = {
    name: 'ChangaWater',
    uniforms: { tDiffuse: { value: null }, color: { value: null }, textureMatrix: { value: null } },
    vertexShader: `uniform mat4 textureMatrix;varying vec4 vUvR;varying vec3 vW;
      void main(){vUvR=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `
      uniform sampler2D tDiffuse;uniform vec3 uTop,uHor,uSunCol,uLightDir,uFogCol,uDeep,uShallow;
      uniform float uTime,uNight,uGlow,uOver,uRain,uWind,uScale,uChop,uDistort,uRipple,uFoam,uGlowW,uFogK;
      varying vec4 vUvR;varying vec3 vW;${rings ? `uniform vec3 uRings[${rings}];` : ''}${NOISE}
      vec2 rings(vec2 p){ // 빗방울이 만든 동심원
        vec2 g=vec2(0.);for(int l=0;l<2;l++){vec2 q=p*(l==0?3.2:5.1)+float(l)*7.3;vec2 i=floor(q);
          vec2 r=h22(i+float(l)*31.);float t=fract(uTime*(.75+.5*r.x)+r.y);
          vec2 v=fract(q)-(.3+.4*r);float d=length(v);float R=t*.42;
          float w=sin((d-R)*62.)*exp(-abs(d-R)*24.)*(1.-t)*smoothstep(.5,.3,d);g+=v/(d+.01)*w;}
        return g;}
      void main(){
        vec3 V=cameraPosition-vW;float dist=length(V);V/=dist;
        vec2 p=vW.xz*uScale;vec2 g=vec2(0.);float h=0.,a=1.,fr=1.;mat2 R=mat2(.8,.6,-.6,.8);
        float t=uTime;vec2 dir=vec2(.6,.9);float px=dist*uScale*.0016/max(V.y,.05);
        for(int i=0;i<6;i++){
          float f=smoothstep(1.,.12,fr*px);
          vec3 n=noised(p*fr+dir*t*(.35+.22*float(i)));g+=n.yz*a*fr*f*.32;h+=n.x*a;
          p=R*p;dir=dir*R;a*=.47;fr*=1.93;}
        g*=uChop*(.7+.6*uWind);
        if(uRipple>0.&&uRain>.01)g+=rings(vW.xz)*uRain*uRipple;
        ${rings ? `for(int i=0;i<${rings};i++){float a0=uTime-uRings[i].z;if(a0<5.){vec2 v=vW.xz-uRings[i].xy;float d=length(v),R=a0*.42;g+=v/(d+.02)*sin((d-R)*34.)*exp(-abs(d-R)*7.)*exp(-a0*.9)*.30;}}` : ''}
        vec3 N=normalize(vec3(-g.x,1.,-g.y));
        float fre=.025+.975*pow(1.-max(dot(N,V),0.),5.);fre=min(fre,.86);
        vec2 uv=vUvR.xy/vUvR.w+N.xz*vec2(uDistort,uDistort*2.2);
        vec3 refl=min(texture2D(tDiffuse,clamp(uv,.002,.998)).rgb,vec3(5.));
        float day=dot(uHor,vec3(.33));
        vec3 body=mix(uDeep,uShallow,clamp(h*.55-.12+pow(max(V.y,0.),1.5)*.35,0.,1.))*(day*.95+.05);
        body+=uShallow*uGlowW;
        vec3 c=mix(body,refl,fre);
        // 윤슬: 물결마다 해를 바라보는 면만 반짝인다
        vec3 H=normalize(uLightDir+V);float nh=max(dot(N,H),0.);
        float sp=pow(nh,900.)*9.+pow(nh,140.)*.55;
        c+=uSunCol*sp*(1.-uOver*.95)*mix(1.,.22,uNight)*(1.+uGlow);
        if(uFoam>0.){float fo=smoothstep(1.20,1.42,h+uWind*.12)*smoothstep(.35,.75,vn(vW.xz*vec2(1.3,.6))*.6+vn(vW.xz*3.1)*.4);c=mix(c,vec3(1.)*(day*.9+.05),fo*uFoam*smoothstep(900.,120.,dist));}
        c=mix(c,uFogCol,1.-exp(-dist*uFogK));
        ${clear ? `float al=1.-(1.-fre)*(1.-${clear.toFixed(3)})*exp(-dist*.030);vec3 cc=refl*fre+body*max(al-fre,0.)+(c-mix(body,refl,fre));gl_FragColor=vec4(cc/max(al,.05),al);` : 'gl_FragColor=vec4(c,1.);'}
      }`,
  };
  const w = new Reflector(geometry, { shader, textureWidth: res, textureHeight: res, clipBias: .003, multisample: 0 });
  Object.assign(w.material.uniforms, U, {
    uDeep: { value: new THREE.Color(deep) }, uShallow: { value: new THREE.Color(shallow) }, uScale: { value: scale },
    uChop: { value: chop }, uDistort: { value: distort }, uRipple: { value: ripple }, uFoam: { value: foam },
    uGlowW: { value: glow }, uFogK: { value: fogK },
  });
  if (rings) w.material.uniforms.uRings = { value: Array.from({ length: rings }, () => new THREE.Vector3(0, 0, -99)) };
  if (clear) { w.material.transparent = true; w.material.depthWrite = false; w.renderOrder = 1; }
  const orig = w.onBeforeRender; let last = -1;
  w.onBeforeRender = function (r, s, c) {
    if (last === frame.id) return;            // 유리 굴절 패스가 다시 부르는 경우를 막는다
    last = frame.id;
    const list = (hide || []).filter((o) => o.visible); list.forEach((o) => { o.visible = false; });
    orig.call(this, r, s, c);
    list.forEach((o) => { o.visible = true; });
  };
  return w;
}
