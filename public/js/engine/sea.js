// 바다: 해안선까지의 거리(SDF)를 구워 두고, 그 값으로 수심·색·부서지는 파도·거품·젖은 모래를 모두 계산한다.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { U, NOISE, GLINT, frame } from './glsl.js';

/** 해안선 곡선 → 거리장 텍스처. 바다 쪽이 +, 육지 쪽이 - (m) */
export function bakeShore(points, box, N = 256) {
  const px = new Uint16Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = box.x0 + (box.x1 - box.x0) * (i + .5) / N, z = box.z0 + (box.z1 - box.z0) * (j + .5) / N; let best = 1e9, sg = 1;
    for (let k = 0; k < points.length - 1; k++) { const a = points[k], b = points[k + 1], ex = b.x - a.x, ez = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * ex + (z - a.z) * ez) / (ex * ex + ez * ez))), dx = x - a.x - ex * t, dz = z - a.z - ez * t, d = dx * dx + dz * dz; if (d < best) { best = d; sg = -ez * dx + ex * dz > 0 ? -1 : 1; } }
    px[j * N + i] = THREE.DataUtils.toHalfFloat(sg * Math.min(900, Math.sqrt(best)));
  }
  const t = new THREE.DataTexture(px, N, N, THREE.RedFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
/** 거품 결: 보로노이 경계를 겹쳐 레이스 모양을 만든다 (타일링) */
export function foamTexture(N = 512) {
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N); let s = 5; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const lay = [9, 17, 34].map((n) => ({ n, p: Array.from({ length: n * n }, () => [R(), R()]) }));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const o = lay.map(({ n, p }) => { const u = x / N * n, v = y / N * n, i = Math.floor(u), j = Math.floor(v); let a = 9, b = 9; for (let q = -1; q < 2; q++) for (let w = -1; w < 2; w++) { const e = p[((j + q + n) % n) * n + (i + w + n) % n], d = Math.hypot(i + w + e[0] - u, j + q + e[1] - v); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return Math.max(0, 1 - (b - a) * 3.2); });
    im.data.set([o[0] * 255, o[1] * 255, o[2] * 255, 255], (y * N + x) * 4);
  }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
export const SHORE = /* glsl */`
uniform sampler2D uSdf,uFoamT;uniform vec4 uBox;
float shore(vec2 p){return texture2D(uSdf,(p-uBox.xy)/uBox.zw).r;}
// 밀려왔다 물러나는 물 끝선
float swash(vec2 p,float t){float n=vn(p*.045);float a=t*.42+n*5.;return -5.6+4.6*sin(a)+1.3*sin(t*.93+p.x*.05)+(vn(p*.22+t*.05)-.5)*2.4;}
`;
const WAVES = /* glsl */`
// 큰 너울 다섯 개. 높이와 기울기를 함께 돌려준다.
vec3 swell(vec2 p,float t,float amp){vec3 r=vec3(0.);
  #define W(dx,dz,L,A,S) {vec2 d=normalize(vec2(dx,dz));float k=6.2832/L;float a=dot(d,p)*k-t*sqrt(9.8*k)*S;float s=sin(a),c=cos(a);float e=exp(s-1.);r+=vec3(e*A,d*(e*c*k*A));}
  W(.25,1.,64.,1.05,.8) W(-.35,1.,41.,.72,.85) W(.7,.75,27.,.44,.9) W(-.85,.6,19.,.26,.9) W(.1,1.,13.,.16,1.)
  return r*amp;}
// 해변으로 말려 들어오는 파도: 얕아질수록 간격이 좁아지고 마루가 날카로워진다
vec2 breaker(float d,vec2 p,float t){float w=vn(p*.018)*4.2+vn(p*.06+3.)*1.2;float ph=6.6*log(max(d,1.)+9.)+t*.62+w;
  float f=fract(ph/6.2832);float zone=smoothstep(78.,26.,d)*smoothstep(1.,9.,d);float brk=smoothstep(40.,17.,d);
  float lip=mix(.5+.5*cos(f*6.2832),exp(-f*6.)*smoothstep(0.,.05,f)+exp(-(1.-f)*22.),brk);
  float alive=.45+.55*vn(vec2(p.x*.03+floor(ph/6.2832)*7.1,floor(ph/6.2832)));return vec2(lip*zone*alive,f);}
`;
export function makeSea({ sdf, box, level, foamTex, res = 1024, hide, fogK, wakes, span = 2.35, mid = 0 }) {
  const RN = 330, AN = Math.round(230 * Math.max(1, span / 2.9)), pos = new Float32Array(RN * AN * 3), idx = [];
  for (let i = 0; i < RN; i++) { const r = 18 * Math.pow(520, i / (RN - 1)); for (let j = 0; j < AN; j++) { const a = (j / (AN - 1) - .5) * span + mid; pos.set([Math.sin(a) * r, Math.cos(a) * r, 0], (i * AN + j) * 3); if (i < RN - 1 && j < AN - 1) { const k = i * AN + j; idx.push(k, k + 1, k + AN, k + 1, k + AN + 1, k + AN); } } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx);
  const shader = { name: 'ChangaSea', uniforms: { tDiffuse: { value: null }, color: { value: null }, textureMatrix: { value: null } },
    vertexShader: `uniform mat4 textureMatrix;uniform float uTime,uWind;uniform vec3 uDip;varying vec4 vR;varying vec3 vW;varying vec2 vB;${NOISE}${SHORE}${WAVES}
      void main(){vR=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);vB=w.xz;float d=shore(w.xz);float dist=length(position.xy);
        float amp=smoothstep(8.,120.,d)*smoothstep(1500.,300.,dist)*(.55+.5*uWind);w.y+=(swell(w.xz,uTime,1.).x-.9)*amp;
        float dk=1.-uDip.z*(1.-smoothstep(7.,24.,length(w.xz-uDip.xy)));w.y=mix(modelMatrix[3].y+.03,w.y,dk);w.y+=breaker(d,w.xz,uTime).x*1.55*dk;w.y=mix(w.y,modelMatrix[3].y+.05,smoothstep(4.,-3.,d));vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform sampler2D tDiffuse;uniform vec3 uTop,uHor,uSunCol,uLightDir,uFogCol;uniform float uTime,uNight,uGlow,uOver,uRain,uWind,uFogK;uniform float uRes;uniform vec3 uDip;uniform vec4 uWake[6];uniform vec2 uWakeV[6];
      varying vec4 vR;varying vec3 vW;varying vec2 vB;${NOISE}${GLINT}${SHORE}${WAVES}
      float lace(vec2 p,float k){vec3 a=texture2D(uFoamT,p).rgb,b=texture2D(uFoamT,p*.53+.37).rgb;float n=a.r*.42+a.g*.34*b.r+b.g*.34+a.b*.16;return smoothstep(1.02-k,1.22-k*.72,n+k*.42);}
      void main(){
        float d=shore(vB),t=uTime;float edge=swash(vB,t);if(d<edge&&uDip.z*smoothstep(46.,12.,length(vB-uDip.xy))<.5)discard;if(uDip.z>.5&&length(vB-uDip.xy)<7.2+(vn(vB*.8)-.5)*1.6)discard;
        vec3 V=cameraPosition-vW;float dist=length(V);V/=dist;float px=dist*.0011/max(V.y,.035);
        // 바람이 스치는 자리와 잔잔한 자리
        float gust=smoothstep(.32,.72,fbm(vB*vec2(.006,.013)+t*vec2(.012,.02)));float shal=smoothstep(3.,70.,d);
        vec3 sw=swell(vB,t,mix(.1,.62,shal)*(.6+.5*uWind)*smoothstep(1600.,260.,dist));vec2 g=sw.yz;
        vec2 p=vB*.42;float a=.62,fr=1.,h=0.;mat2 R=mat2(.8,.6,-.6,.8);vec2 dir=vec2(.35,.95);
        for(int i=0;i<7;i++){float f=smoothstep(1.,.10,fr*px*.42);if(f<=.0)break;vec3 n=noised(p*fr+dir*t*(.5+.30*float(i)));g+=n.yz*a*f*mix(.22,.56,gust)*(.6+.6*uWind);h+=(n.x-.5)*a;p=R*p;dir=dir*R;a*=.56;fr*=1.87;}
        vec2 b=breaker(d,vB,t);float e=.9;vec2 gs=vec2(shore(vB+vec2(e,0.))-d,shore(vB+vec2(0.,e))-d)/e;
        float db=(breaker(d+.8,vB,t).x-b.x)/.8;g+=gs*db*1.25*smoothstep(500.,120.,dist);
        if(uRain>.01){vec2 q=vW.xz*2.2;vec2 id=floor(q);vec2 r=h22(id);float tt=fract(t*(.9+.5*r.x)+r.y);vec2 v=fract(q)-(.3+.4*r);float l=length(v);g+=v/(l+.01)*sin((l-tt*.4)*50.)*exp(-abs(l-tt*.4)*20.)*(1.-tt)*uRain*smoothstep(160.,30.,dist);}
        float rd=length(vB-uDip.xy),dz=uDip.z*smoothstep(46.,12.,rd);g*=1.-.72*dz;
        vec3 N=normalize(vec3(-g.x,1.,-g.y));float nv=max(dot(N,V),0.);
        float rough=clamp(px*.35,0.,1.);float F=.02+.98*pow(1.-max(nv,mix(.05,.26,rough)),5.);F=min(F,.72);
        vec2 uv=vR.xy/vR.w+N.xz*vec2(.045,.12)*(1.-.4*rough);vec3 refl=min(texture2D(tDiffuse,clamp(uv,.002,.998)).rgb,vec3(4.));
        float day=dot(uHor,vec3(.3,.4,.3));float lit=day*.95+.035;
        // 수심에 따른 빛의 흡수: 모래빛 → 에메랄드 → 청록 → 남색
        float depth=max(d-edge*.3,0.)*.047+max(h,0.)*.30;vec3 absb=exp(-depth*vec3(1.05,.30,.20));
        vec3 sand=vec3(.62,.53,.38)*(.82+.3*vn(vB*.7+N.xz*2.));vec3 deepc=mix(vec3(.006,.085,.14),vec3(.012,.15,.20),gust);
        vec3 body=sand*absb+mix(vec3(.02,.40,.40),deepc,smoothstep(6.,80.,d))*(1.-absb);
        float caus=pow(1.-abs(noised(vB*.55+N.xz*1.5+t*.25).x*2.-1.),6.);body+=vec3(.45,.6,.45)*caus*absb.g*.34*smoothstep(52.,2.,d)*(1.-uOver);
        body*=1.-.24*smoothstep(.45,.75,fbm(vB*.0021+t*.004))*(1.-uOver)*(1.-uNight); // 구름 그림자
        // 마루를 뚫고 비치는 빛
        float back=pow(max(dot(-V,normalize(uLightDir+N*.45)),0.),2.);float cr=clamp(sw.x*.55+b.x*1.2,0.,1.4);
        body+=vec3(.05,.62,.52)*cr*(.10+.65*back+b.x*.30)*smoothstep(.0,.6,1.-abs(N.y-.86));
        {float cq=pow(1.-abs(noised(vB*1.1+N.xz*2.+t*.3).x*2.-1.),5.);vec3 aq=mix(vec3(.17,.60,.53),vec3(.03,.36,.42),smoothstep(8.,40.,rd))+vec3(.22,.26,.20)*cq*smoothstep(34.,8.,rd)*(1.-uOver);body=mix(body,aq,dz);F=mix(F,min(F,.42),dz);}
        F*=mix(.46,1.,smoothstep(8.,120.,d));body*=1.+.10*smoothstep(60.,4.,d)*(1.-uNight);vec3 c=mix(body*lit,refl,F); // 맑은 물: 얕은 곳은 비친 하늘보다 바닥의 모래와 물빛이 먼저 보인다
        // 윤슬: 멀수록 넓게 번지고, 가까이는 낱낱이 반짝인다
        vec3 H=normalize(uLightDir+V);float nh=max(dot(N,H),0.);float tight=mix(1300.,240.,rough);
        float gl=pow(nh,tight)*mix(16.,4.2,rough)+pow(nh,90.)*.42;float spark=.72+.30*smoothstep(.45,.85,vn(vB*vec2(1.3,1.9)+t*.9))*(1.-rough);
        c+=uSunCol*gl*spark*mix(.40,.20,smoothstep(.10,.45,uLightDir.y))*(1.-uOver*.96)*mix(1.,.20,uNight)*(1.+uGlow*.9);
        {float lb=sunLobe(V,sw.yz*.8+gs*db*.9,mix(.30,.42,gust)+.05*b.x);lb=clamp(lb*1.35+.10*smoothstep(-.05,.25,uLightDir.y),0.,1.)*(.50+.55*gust+.4*b.x)*mix(.35,1.,smoothstep(6.,34.,d));
        c+=uSunCol*glint(vB+N.xz*.05,lb,t)*1.1*smoothstep(.34,.08,uLightDir.y)*(1.-uOver*.97)*mix(1.,.30,uNight)*smoothstep(2600.,900.,dist)*(1.-dz*.55);}
        // 거품: 말려 부서지는 마루, 뒤따르는 레이스, 물 끝선, 먼바다 흰 물결, 배가 지나간 자리
        vec2 fp=vB*.075+N.xz*.02;float f=b.y;float zone=smoothstep(36.,15.,d);
        float roll=zone*smoothstep(.17,.0,f)*smoothstep(.12,.5,b.x+.25)+zone*smoothstep(.93,1.,f)*.8;
        float trail=smoothstep(38.,6.,d)*pow(1.-f,1.7)*.72;float rim=smoothstep(3.4,.0,d-edge);float wash=smoothstep(15.,.0,d-edge)*.62;
        float cap=smoothstep(.62,1.05,sw.x*.55+h*.55+uWind*.18)*gust*smoothstep(50.,140.,d)*smoothstep(1300.,200.,dist);
        float k=clamp(max(max(roll*1.05,trail),max(wash,cap*.75)),0.,1.);
        for(int i=0;i<6;i++){vec2 v=vB-uWake[i].xy;float s=-dot(v,uWakeV[i])-uWake[i].w;float l=abs(dot(v,vec2(-uWakeV[i].y,uWakeV[i].x)));float L=uWake[i].z*15.;
          if(s>0.&&s<L){float q=1.-s/L;float arm=smoothstep(1.4+s*.03,.0,abs(l-s*.17-uWake[i].z*.32));float mid=smoothstep(uWake[i].z*.36+s*.018,0.,l);k=max(k,(arm*.50+mid*.72)*q*q);}}
        float fo=clamp(lace(fp,k)*step(.02,k)+rim*(.55+.45*vn(vB*1.7))+roll*.55*vn(vB*vec2(1.2,.8)+t*.6),0.,1.);
        fo*=smoothstep(1700.,260.,dist)*(1.-.94*dz);vec3 fc=vec3(.96,.98,1.)*(day*1.02+.05)+uSunCol*max(uLightDir.y,.1)*.16*(1.-uOver)*(1.-uNight);
        c=mix(c,fc*(.80+.24*h+.2*N.z),fo*.93);
        // 물 끝은 얇아지며 모래가 비친다
        float thin=max(smoothstep(0.,3.2,d-edge),dz);c=mix(sand*.62*lit+refl*.22,c,max(thin,fo*.95));
        c=mix(c,uFogCol,1.-exp(-dist*uFogK));gl_FragColor=vec4(c,1.);}` };
  const w = new Reflector(geo, { shader, textureWidth: res, textureHeight: res, clipBias: .003, multisample: 0 }); w.rotation.x = -Math.PI / 2; w.position.y = level; w.frustumCulled = false;
  Object.assign(w.material.uniforms, U, { uSdf: { value: sdf }, uFoamT: { value: foamTex }, uBox: { value: new THREE.Vector4(box.x0, box.z0, box.x1 - box.x0, box.z1 - box.z0) }, uFogK: { value: fogK }, uWake: { value: wakes.p }, uWakeV: { value: wakes.v } });
  guard(w, hide); return w;
}
/** 반사는 프레임당 한 번, 실내는 빼고 그린다 */
export function guard(w, hide = []) {
  const orig = w.onBeforeRender; let last = -1; w.onBeforeRender = function (r, s, c) { if (last === frame.id || (last > 0 && frame.id - last < Math.max(w.userData.every || 1, frame.calm || 0))) return; last = frame.id; const l = hide.concat(w.userData.tiny || []).filter((o) => o.visible); l.forEach((o) => { o.visible = false; }); orig.call(this, r, s, c); l.forEach((o) => { o.visible = true; }); };
}
/** 파도가 적시고 지나간 모래 */
export function sandMaterial({ sdf, box, foamTex }) {
  const m = new THREE.MeshStandardMaterial({ color: '#d9c39c', roughness: .96, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, { uSdf: { value: sdf }, uFoamT: { value: foamTex }, uBox: { value: new THREE.Vector4(box.x0, box.z0, box.x1 - box.x0, box.z1 - box.z0) } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vS;').replace('#include <project_vertex>', '#include <project_vertex>\nvS=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vS;uniform float uTime,uWet,uSnowAcc,uOut;uniform vec3 uHor,uTop;float gWetS=0.;uniform vec3 uDip,uSunCol;uniform float uNight,uOver;${NOISE}${SHORE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {float d=shore(vS.xz);float r=fbm(vS.xz*.16);float gr=vn(vS.xz*9.);float rip=.5+.5*sin(vS.x*2.1+vS.z*3.4+fbm(vS.xz*.35)*9.);
        diffuseColor.rgb*=.80+.26*r+.07*gr+.06*rip*smoothstep(-60.,-14.,d);
        // 방금 물러난 자리일수록 더 젖어 있다
        float now=swash(vS.xz,uTime),was=max(max(swash(vS.xz,uTime-1.8),swash(vS.xz,uTime-3.6)),swash(vS.xz,uTime-5.4));gWetS=max(smoothstep(min(now,was)-13.,-10.2,d),uWet);
        float hi=smoothstep(-15.5,-11.,d);gWetS=max(gWetS*hi,uWet*.8);diffuseColor.rgb*=mix(vec3(1.),vec3(.50,.47,.45),gWetS);
        float line=smoothstep(.9,.0,abs(d+11.6+vn(vS.xz*.14)*2.6))*texture2D(uFoamT,vS.xz*.11).g;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9),line*.32);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.90,.96),uSnowAcc*smoothstep(-11.,-17.,d)*.95);}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.16,gWetS);
        if(uDip.z>.5){ // 발밑 얕은 물속: 물결 자국이 난 모래, 조개 부스러기, 일렁이는 빛그물
          vec2 q0=vS.xz;float r0=length(q0-uDip.xy);if(r0<34.){float k=1.-smoothstep(22.,34.,r0);float w=fbm(q0*.9)*5.;float rp=.5+.5*sin(q0.x*7.5+q0.y*13.+w);float gn=vn(q0*150.)*.6+vn(q0*330.)*.4;
          vec3 sc=mix(vec3(.60,.47,.31),vec3(.80,.68,.49),.30+.45*rp+.35*(vn(q0*2.3)-.5))*(.80+.36*gn);vec2 sh=q0*9.,si=floor(sh);vec2 r=h22(si);float sd=length((fract(sh)-.3-.4*r)*vec2(1.,1.+r.x*1.5));sc=mix(sc,mix(vec3(.93,.88,.82),vec3(.62,.40,.34),step(.6,r.y)),(1.-smoothstep(.06+.08*r.x,.09+.08*r.x,sd))*step(.82,fract(r.x*7.3+r.y*3.1)));
          vec2 p=mod(q0*3.7,6.28318)-250.,q=p;float c=1.,t=uTime*.55;for(int n=0;n<4;n++){float tt=t*(1.-3.5/float(n+1));q=p+vec2(cos(tt-q.x)+sin(tt+q.y),sin(tt-q.y)+cos(tt+q.x));c+=1./length(vec2(p.x/(sin(q.x+tt)/.005),p.y/(cos(q.y+tt)/.005)));}c=1.17-pow(c/4.,1.4);c=clamp(pow(abs(c),8.),0.,1.5);
          float dep=smoothstep(-.05,.9,-27.-vS.y+r0*.05);sc*=mix(vec3(.86,.98,.92),vec3(.26,.80,.76),dep);sc*=.66+c*vec3(1.05,1.10,.95)*(1.-uOver*.8)*(1.-uNight*.8);diffuseColor.rgb=mix(diffuseColor.rgb,sc,k);gWetS*=1.-k;roughnessFactor=mix(roughnessFactor,.9,k);}}`)
      .replace('#include <opaque_fragment>', `{vec3 V=normalize(cameraPosition-vS);float F=.05+.95*pow(1.-max(V.y,0.),4.);outgoingLight+=mix(uHor,uTop,V.y)*F*gWetS*.62;}\n#include <opaque_fragment>`)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse*=uOut;');
  };
  return m;
}
