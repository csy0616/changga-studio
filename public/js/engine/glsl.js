// 여러 셰이더가 함께 쓰는 GLSL 조각과 공용 유니폼.
// U 안의 객체를 모든 재질이 "참조"로 공유하므로, 값 하나만 바꾸면 하늘·바다·바위가 동시에 반응한다.
import * as THREE from 'three';

export const U = {
  uShop: { value: 0 }, // 가게와 창문 불빛의 세기
  uTime: { value: 0 },
  uTop: { value: new THREE.Color() },
  uHor: { value: new THREE.Color() },
  uSunCol: { value: new THREE.Color() },
  uSunDir: { value: new THREE.Vector3(0, 1, 0) },
  uMoonDir: { value: new THREE.Vector3(-0.3, 0.42, -0.86).normalize() },
  uLightDir: { value: new THREE.Vector3(0, 1, 0) },
  uGlow: { value: 0 },
  uNight: { value: 0 },
  uCloud: { value: 0.35 },
  uOver: { value: 0 },
  uDisc: { value: 1 },
  uRainbow: { value: 0 },
  uRain: { value: 0 },
  uSnow: { value: 0 },
  uSnowAcc: { value: 0 },
  uWet: { value: 0 },
  uOut: { value: 2.2 },
  uCity: { value: 0 },
  uMoonR: { value: .024 },
  uFlash: { value: new THREE.Color(0, 0, 0) },
  uFree: { value: new THREE.Vector3() },
  uWind: { value: 0.4 },
  uFogCol: { value: new THREE.Color() },
};
/** 한 프레임에 반사를 한 번만 그리기 위한 프레임 번호 */
export const frame = { id: 0 };

export const NOISE = /* glsl */`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h22(vec2 p){float n=h21(p);return vec2(n,h21(p+n+17.3));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
// 값 노이즈 + 해석적 기울기 (물결 법선을 샘플 한 번으로 얻기 위함)
vec3 noised(vec2 x){vec2 i=floor(x),f=fract(x);vec2 u=f*f*(3.-2.*f),du=6.*f*(1.-f);
  float a=h21(i),b=h21(i+vec2(1,0)),c=h21(i+vec2(0,1)),d=h21(i+vec2(1,1));
  return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y,du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx));}
`;
