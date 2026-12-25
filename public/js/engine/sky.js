// 시간대별 하늘과 빛. hour(0~24)를 연속값으로 받아 키프레임 사이를 보간한다.
import * as THREE from 'three';
import { U, NOISE } from './glsl.js';

const C = (h) => new THREE.Color(h);
// t, 해 고도(도), 해 방위(창 정면 기준), 천정색, 지평선색, 직사광색, 직사광 세기, 주변광 세기, 노을 번짐, 밤 정도, 조명 켜짐
const KEYS = [
  [0,    -40,  40, '#040817', '#101a36', '#8fa9e0', .55, .20, 0,   1,   1],
  [5,    -14, -60, '#0a1330', '#2a3560', '#8fa9e0', .35, .22, .1,  .9,  .9],
  [6.6,    3, -48, '#49669c', '#f3b7a0', '#ffb48a', 1.6, .50, .8,  .25, .5],
  [8.5,   24, -46, '#1c68c8', '#b4dcf4', '#fff0dc', 3.7, .90, .18, 0,   .05],
  [13,    46, -40, '#0b52bd', '#8ccaf3', '#fff8ec', 4.7, 1.05, .05, 0,   0],
  [16,    25,  -22, '#1a63c0', '#a9d4ee', '#ffe9c8', 3.8, .96, .16, 0,   .05],
  [16.8,  15,   4, '#4f80bb', '#f3cfa2', '#ffcf98', 2.7, .80, .6,  0,   .15],
  [17.6,   8,  13, '#4a639c', '#ffb06a', '#ffa55c', 3.3, .70, 1.0, .05, .35],
  [18.4,   2,  15, '#374a86', '#ff8a5c', '#ff7a40', 1.9, .52, 1.1, .3,  .7],
  [19.1,  -5,  17, '#1b2c61', '#b56a86', '#c07a9a', .30, .38, .6,  .65, .95],
  [20,   -13,  20, '#0a1433', '#2c3a66', '#8fa9e0', .35, .25, .12, .92, 1],
  [21.5, -25,  25, '#050a1d', '#141f3e', '#8fa9e0', .55, .20, 0,   1,   1],
  [24,   -40,  40, '#040817', '#101a36', '#8fa9e0', .55, .20, 0,   1,   1],
].map((k) => k.map((v) => (typeof v === 'string' ? C(v) : v)));

export const env = {
  hour: 13, sunInt: 1, amb: 1, lamp: 0, night: 0,
  lightCol: new THREE.Color(), ambCol: new THREE.Color(), lightDir: new THREE.Vector3(),
};
const dirOf = (elev, az, out) => {
  const e = THREE.MathUtils.degToRad(elev), a = THREE.MathUtils.degToRad(az);
  return out.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e));
};
const grey = new THREE.Color(), tmp = new THREE.Color();

export function setSky(hour, over) {
  hour = ((hour % 24) + 24) % 24;
  let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] <= hour) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  let f = (hour - a[0]) / (b[0] - a[0]); f = f * f * (3 - 2 * f);
  const n = (j) => a[j] + (b[j] - a[j]) * f;
  const elev = n(1);
  dirOf(elev, n(2), U.uSunDir.value);
  U.uTop.value.copy(a[3]).lerp(b[3], f);
  U.uHor.value.copy(a[4]).lerp(b[4], f);
  U.uSunCol.value.copy(a[5]).lerp(b[5], f);
  // 흐릴수록 하늘색을 회색으로 눌러 준다
  const lum = tmp.copy(U.uTop.value).lerp(U.uHor.value, .6); const g = lum.r * .3 + lum.g * .5 + lum.b * .2;
  grey.setRGB(g * .82, g * .9, g * 1.02);
  U.uTop.value.lerp(tmp.copy(grey).multiplyScalar(.72), over * .82);
  U.uHor.value.lerp(tmp.copy(grey).multiplyScalar(1.02), over * .72);
  U.uGlow.value = n(8) * (1 - over * .75);
  U.uNight.value = env.night = n(9);
  U.uOver.value = over;
  env.hour = hour;
  env.amb = n(7) * (1 - over * .12);
  env.lamp = Math.min(1, n(10) + over * .45);
  env.sunInt = n(6) * (1 - over * .88);
  env.lightCol.copy(U.uSunCol.value);
  // 해가 지면 같은 조명을 달빛으로 넘긴다. 바뀌는 순간은 세기를 0으로 낮춰 튀지 않게 한다.
  const sunUp = THREE.MathUtils.smoothstep(elev, -4, 0), moonUp = THREE.MathUtils.smoothstep(-elev, 6, 13);
  env.sunInt *= Math.max(sunUp, moonUp);
  env.lightDir.copy(elev > -5 ? U.uSunDir.value : U.uMoonDir.value);
  env.lightDir.y = Math.max(env.lightDir.y, .07); env.lightDir.normalize();
  U.uLightDir.value.copy(env.lightDir);
  env.ambCol.copy(U.uTop.value).lerp(U.uHor.value, .55);
  const m = Math.max(env.ambCol.r, env.ambCol.g, env.ambCol.b) || 1; env.ambCol.multiplyScalar(1 / m);
  U.uFogCol.value.copy(U.uHor.value).lerp(U.uTop.value, .16);
}

export function makeSky() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U,
    vertexShader: `varying vec3 vD;void main(){vD=(modelMatrix*vec4(position,0.)).xyz;
      vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(vD,1.);gl_Position=p.xyww;}`,
    fragmentShader: `
      varying vec3 vD;uniform vec3 uTop,uHor,uSunCol,uSunDir,uMoonDir;
      uniform float uTime,uGlow,uNight,uCloud,uOver,uDisc,uRainbow,uCity,uMoonR;uniform vec3 uFlash;${NOISE}
      vec3 hue(float h){return clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);}
      void main(){
        vec3 d=normalize(vD);float y=max(d.y,0.);
        vec3 c=mix(uHor,uTop,pow(y,mix(.42,.48,uNight)));
        float sd=max(dot(d,uSunDir),0.);
        // 노을은 해 주변의 지평선을 따라 넓게 번진다
        vec3 fl=normalize(vec3(d.x,d.y*2.6,d.z)),fs=normalize(vec3(uSunDir.x,uSunDir.y*2.6,uSunDir.z));
        float w=max(dot(fl,fs),0.);
        c+=uSunCol*uGlow*(pow(w,5.)*.30+pow(sd,40.)*.45+pow(sd,300.)*.9);
        float low=1.-smoothstep(-.12,-.02,uSunDir.y);
        // 별
        if(uNight>.05){
          vec2 sp=vec2(atan(d.x,-d.z)*2.2,d.y*3.)*46.;vec2 id=floor(sp);vec2 r=h22(id);
          float st=step(.935,h21(id+3.7))*smoothstep(.075,.0,length(fract(sp)-.2-.6*r));
          st*=.55+.45*sin(uTime*(1.+3.*r.x)+r.y*40.);
          c+=vec3(.8,.88,1.)*st*1.5*uNight*uNight*smoothstep(.03,.3,d.y)*(1.-uOver);
          float md=dot(d,uMoonDir);vec3 mx=normalize(cross(vec3(0.,1.,0.),uMoonDir)),my=cross(uMoonDir,mx);vec2 mu=vec2(dot(d,mx),dot(d,my))/uMoonR;float mr=length(mu);
          float disc=smoothstep(1.,.965,mr)*step(0.,md)*low*(1.-uOver*.35);
          // 달의 바다와 분화구, 가장자리로 갈수록 어두워지는 둥근 면
          float mare=smoothstep(.42,.68,fbm(mu*1.5+vec2(4.1,1.7)));float cr=fbm(mu*7.)*.22+vn(mu*19.)*.08;vec3 mc=vec3(1.,.95,.84)*(1.02-.36*mare-cr)*(.62+.38*sqrt(max(0.,1.-mr*mr)));
          c=mix(c,mc*1.75*mix(.25,1.,uDisc),disc);
          float ha=max(0.,mr-1.);c+=low*(1.-uOver*.72)*(1.-disc)*vec3(.62,.66,.80)*(exp(-ha*2.2)*.26+exp(-ha*.42)*.085);
        }
        // 해
        c+=uSunCol*smoothstep(.99955,.9998,sd)*22.*uDisc*(1.-uOver)*step(-.02,uSunDir.y);
        // 구름: 하늘을 평면에 투영한 fbm, 해 쪽 밀도 차이로 테두리 빛을 만든다
        if(d.y>.0){
          vec2 q=d.xz/(d.y+.11)*1.15+vec2(uTime*.006,uTime*.0022);
          float cov=mix(.60-uCloud*.32,.18,uOver);
          float n1=fbm(q*vec2(1.,1.5)+fbm(q*.7)*1.2);
          float den=smoothstep(cov,cov+.34,n1);
          float n2=fbm((q+normalize(uSunDir.xz+1e-4)*.16)*vec2(1.,1.5)+fbm(q*.7)*1.2);
          float lit=clamp((n1-n2)*3.2+.55,0.,1.3);
          vec3 lightc=mix(uHor*1.05+uSunCol*(.10+uGlow*.38),vec3(1.0),(1.-uNight)*(1.-clamp(uGlow,0.,1.))*.72);
          vec3 shade=mix(uTop,uHor,.45)*mix(.95,.7,uGlow*.6);
          vec3 cc=mix(shade,lightc,lit);cc=mix(cc,mix(uTop,uHor,.5)*(.75+.5*n1),uOver*.9);
          cc=mix(cc,mix(uTop,uHor,.7)*1.25,uNight);
          cc+=vec3(1.,.55,.34)*uCity*uNight*(.10+.22*n1)*exp(-d.y*2.6); // 도시 불빛을 머금은 구름
          {float mk=1.;vec3 mdv=d-uMoonDir;mk=mix(1.,.30,smoothstep(uMoonR*2.6,uMoonR*.8,length(mdv))*uNight);c=mix(c,cc,den*smoothstep(.015,.17,d.y)*mix(.82,.95,uOver)*mk);}
          // 지평선 위로 피어오르는 적운
          float az=atan(d.x,-d.z);vec2 k=vec2(az*3.1+uTime*.0011,d.y*7.5);
          if(d.y<.42){vec2 w=vec2(fbm(k*1.7),fbm(k*1.7+5.2));float base=vn(vec2(az*1.7+2.,3.))*.62+vn(vec2(az*4.3,8.))*.38;
            float shp=fbm(k*vec2(1.6,1.9)+w*.95)+.20*vn(k*11.+w*3.);float top=base*1.32-.16;float dn=smoothstep(.0,.16,shp*.95+top-d.y*4.2-.62)*smoothstep(.0,.035,d.y);
            vec2 sdv=normalize(vec2(uSunDir.x-d.x,(uSunDir.y-d.y)*2.+.35));float s2=fbm((k+sdv*.17)*vec2(1.6,1.9)+w*.95);float L=clamp((shp-s2)*3.4+.42+d.y*1.1,0.,1.35);
            vec3 hi=mix(vec3(1.02,1.0,.97),uHor*.7+uSunCol*.78,clamp(uGlow*1.1,0.,1.));vec3 lo=mix(uTop,uHor,.62)*mix(.92,.66,clamp(uGlow,0.,1.));
            vec3 cu=mix(lo,hi,L);cu=mix(cu,mix(uTop,uHor,.75)*(1.05+.5*L)+vec3(.9,.5,.32)*uCity*.09,uNight);c=mix(c,cu,dn*.94*(1.-uOver)*mix(1.,.55,uNight));}
        }
        c+=uFlash*(.030+.10*exp(-y*2.2));
        c+=vec3(1.,.50,.27)*uCity*uNight*.15*exp(-y*6.5);
        if(uRainbow>.01){
          vec3 rc=normalize(vec3(-.42,-.36,-.83));float a=degrees(acos(clamp(dot(d,rc),-1.,1.)));
          float k=(a-39.5)/3.6;float band=smoothstep(0.,.2,k)*smoothstep(1.,.8,k);
          float k2=(a-50.)/5.;float b2=smoothstep(0.,.3,k2)*smoothstep(1.,.7,k2);
          vec3 col=hue(.76*(1.-k))*band*.42+hue(.76*k2)*b2*.09+vec3(.05)*smoothstep(39.5,34.,a);
          c+=col*uRainbow*(1.-uNight)*smoothstep(-.01,.12,d.y);
        }
        gl_FragColor=vec4(c,1.);
      }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), mat);
  m.frustumCulled = false; m.renderOrder = 9000; // 불투명한 것 중 맨 마지막: 가려지지 않은 틈만 칠한다
  return m;
}
