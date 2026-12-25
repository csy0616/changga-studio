// 여러 셰이더가 함께 쓰는 GLSL 조각과 공용 유니폼.
// U 안의 객체를 모든 재질이 "참조"로 공유하므로, 값 하나만 바꾸면 하늘·바다·바위가 동시에 반응한다.
import * as THREE from 'three';

export const U = { uKickOn: { value: 0 }, uRes: { value: 1080 }, uDip: { value: new THREE.Vector3(0, 0, 0) }, uKicks: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, -99, 0)) }, 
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
// 격자점의 값은 정수로 계산한다. 실수 해시는 그래픽카드마다 반올림이 달라 칸 경계가 어긋나 보일 수 있다
float hi(vec2 p){ivec2 q=ivec2(p);uint n=uint(q.x)*1597334677u^uint(q.y)*3812015801u;n=(n^(n>>15u))*2246822519u;n^=n>>13u;n*=3266489917u;n^=n>>16u;return float(n>>8u)/16777216.;}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hi(i),hi(i+vec2(1,0)),f.x),mix(hi(i+vec2(0,1)),hi(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
// 값 노이즈 + 해석적 기울기 (물결 법선을 샘플 한 번으로 얻기 위함)
vec3 noised(vec2 x){vec2 i=floor(x),f=fract(x);vec2 u=f*f*(3.-2.*f),du=6.*f*(1.-f);
  float a=hi(i),b=hi(i+vec2(1,0)),c=hi(i+vec2(0,1)),d=hi(i+vec2(1,1));
  return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y,du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx));}
`;

/** 윤슬: 물결마다 해를 비추는 각도가 맞는 순간에만 점처럼 켜졌다 꺼진다. 크기는 화면 픽셀로 재서 멀리서도 가까이서도 또렷하다.
 *  p 물 위 자리, lobe 해를 비출 확률(0~1). 큰 빛은 별 모양으로 갈라진다 */
export const GLINT = /* glsl */`
float glint(vec2 p,float lobe,float t){
  vec2 dx=dFdx(p),dy=dFdy(p);float det=dx.x*dy.y-dx.y*dy.x;if(abs(det)<1e-12||lobe<.004)return 0.;mat2 J=mat2(dy.y,-dx.y,-dy.x,dx.x)/det;
  float ax=length(vec2(dx.x,dy.x)),az=length(vec2(dx.y,dy.y)),res=clamp(uRes/900.,.7,2.4),sum=0.;
  for(int k=0;k<3;k++){float f=float(k),N=(k==0?9.:k==1?19.:46.)*res;
    vec2 S=vec2(exp2(floor(log2(ax*N)+.5)),exp2(floor(log2(az*N*.62)+.5)));vec2 q=p/S,id=floor(q);
    vec2 r=h22(id+f*17.3+S.x*3.1),r2=h22(id*1.7+f*5.1+S.y*7.7+9.);
    float ph=t*(.9+1.7*r2.x)+r2.y*61.;float life=pow(max(0.,sin(ph)),k==2?5.:2.6);
    float key=h21(id+floor(ph/6.28318+.25)*7.13+f*3.);float on=smoothstep(1.-lobe*(k==0?.85:k==1?.62:.30),1.-lobe*(k==0?.85:k==1?.62:.30)+.05,key);
    vec2 s=J*((fract(q)-.24-.52*r)*S);float R=(k==0?.80:k==1?1.12:1.55)*res*(.65+.7*r2.x);float d2=dot(s,s)/(R*R);
    float v=exp(-d2)*(k==2?5.:3.2);if(k==2){vec2 u=abs(s)/R,w=abs(vec2(s.x+s.y,s.x-s.y))*.7071/R;v+=1.5*exp(-u.y*2.2-u.x*.34)+1.5*exp(-u.x*2.2-u.y*.34)+.5*exp(-w.y*2.6-w.x*.7)+.5*exp(-w.x*2.6-w.y*.7)+.28*exp(-d2*.03);}
    sum+=v*life*on;}
  return sum;}
/** 해를 비추는 각도에 얼마나 가까운가. s는 물결 거칠기 */
float sunLobe(vec3 V,vec2 g,float s){vec3 H=normalize(uLightDir+V);vec2 d=-H.xz/max(H.y,.08)-g*vec2(1.);return exp(-dot(d,d)/(2.*s*s));}
`;
