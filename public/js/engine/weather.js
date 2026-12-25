// 비·눈·수증기. 위치 계산은 모두 버텍스 셰이더에서 처리해 CPU 부담이 없다.
import * as THREE from 'three';
import { U, NOISE } from './glsl.js';

const hash = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

export function makeRain(count, min, max) {
  const pos = new Float32Array(count * 6), end = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    // 가까운 쪽에 빗줄기를 더 많이 두어 거리감을 만든다
    const k = hash(i + .3) ** 2;
    const p = [min.x + (max.x - min.x) * hash(i + .1), min.y + (max.y - min.y) * hash(i + .2), max.z + (min.z - max.z) * k];
    pos.set([...p, ...p], i * 6); end[i * 2 + 1] = 1;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aEnd', new THREE.BufferAttribute(end, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { ...U, uMinY: { value: min.y }, uH: { value: max.y - min.y }, uB: { value: new THREE.Vector4(min.x, min.z, max.x - min.x, max.z - min.z) } },
    vertexShader: `attribute float aEnd;uniform float uTime,uMinY,uH,uWind;uniform vec3 uFree;uniform vec4 uB;varying float vA;
      void main(){vec3 p=position;if(uFree.z>.5){vec2 c=uFree.xy;p.xz=c+mod(p.xz-uB.xy-c,uB.zw)-uB.zw*.5;}float sp=9.+4.*fract(p.x*13.7);
        p.y=uMinY+mod(p.y-uMinY-uTime*sp,uH);float L=.34;
        p.y+=aEnd*L;p.x+=(p.y-uMinY)*-.06*(1.+uWind);
        vec4 m=modelViewMatrix*vec4(p,1.);vA=(1.-aEnd*.9)*smoothstep(26.,2.,-m.z)*smoothstep(.1,.8,-m.z);gl_Position=projectionMatrix*m;}`,
    fragmentShader: `uniform float uRain;uniform vec3 uHor;varying float vA;
      void main(){gl_FragColor=vec4(uHor*1.1+vec3(.10,.11,.13),vA*uRain*.42);}`,
  });
  const m = new THREE.LineSegments(g, mat); m.frustumCulled = false; m.renderOrder = 5;
  return m;
}

export function makeSnow(count, min, max) {
  const pos = new Float32Array(count * 3), s = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const k = hash(i + .3) ** 1.7;
    pos.set([min.x + (max.x - min.x) * hash(i + .1), min.y + (max.y - min.y) * hash(i + .2), max.z + (min.z - max.z) * k], i * 3);
    s[i] = (.5 + hash(i + .7)) * (i % 9 === 0 ? 1.75 : 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aS', new THREE.BufferAttribute(s, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { ...U, uMinY: { value: min.y }, uH: { value: max.y - min.y }, uB: { value: new THREE.Vector4(min.x, min.z, max.x - min.x, max.z - min.z) }, uPx: { value: 900 } },
    vertexShader: `attribute float aS;uniform float uTime,uMinY,uH,uWind,uPx;uniform vec3 uFree;uniform vec4 uB;varying float vA;
      void main(){vec3 p=position;if(uFree.z>.5){vec2 c=uFree.xy;p.xz=c+mod(p.xz-uB.xy-c,uB.zw)-uB.zw*.5;}float f=aS*6.28;
        p.y=uMinY+mod(p.y-uMinY-uTime*(.36+.24*aS),uH);
        p.x+=sin(uTime*.6+f*3.)*.28+sin(uTime*.23+p.y)*.3*uWind;p.z+=cos(uTime*.5+f*2.)*.2;p.x+=sin(uTime*.9*aS+f*5.)*.10;
        vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;
        gl_PointSize=clamp(uPx*.023*aS/-m.z,1.7,30.);vA=smoothstep(.2,1.2,-m.z)*smoothstep(uMinY,uMinY+.6,p.y);}`,
    fragmentShader: `uniform float uSnow;uniform vec3 uHor;varying float vA;
      void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.12,d);
        gl_FragColor=vec4(mix(vec3(.62,.68,.8),vec3(1.),clamp(uHor.g*1.6,0.,1.))*.95,a*vA*uSnow*.9);}`,
  });
  const m = new THREE.Points(g, mat); m.frustumCulled = false; m.renderOrder = 5;
  return m;
}

/** 부드러운 김. 각 판은 수명 동안 떠오르며 퍼지고 사라진다. */
export function makeSteam({ count = 30, area = [1, 1], height = 1, size = .5, speed = .15, alpha = .2, origin = [0, 0, 0] }) {
  const base = new THREE.PlaneGeometry(1, 1);
  const g = new THREE.InstancedBufferGeometry(); g.index = base.index;
  g.setAttribute('position', base.attributes.position); g.setAttribute('uv', base.attributes.uv);
  const a = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) a.set([(hash(i + .1) - .5) * area[0], (hash(i + .5) - .5) * area[1], hash(i + .9), hash(i + .4)], i * 4);
  g.setAttribute('aI', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = count;
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { ...U, uP: { value: new THREE.Vector4(height, size, speed, alpha) }, uK: { value: 1 }, uWarm: { value: new THREE.Color(0, 0, 0) } },
    vertexShader: `attribute vec4 aI;uniform vec4 uP;uniform float uTime,uWind;varying vec2 vU;varying float vL,vS,vZ;
      void main(){float l=fract(aI.z+uTime*uP.z*(.7+.6*aI.w));vL=l;vS=aI.w;vU=uv;
        vec3 p=vec3(aI.x,l*uP.x,aI.y);p.x+=sin(uTime*.3+aI.z*20.+l*3.)*uP.y*.35+l*l*uWind*uP.y*.9;
        vec4 m=modelViewMatrix*vec4(p,1.);vZ=-m.z;m.xy+=position.xy*uP.y*(.45+l*1.25)*vec2(1.,1.15);gl_Position=projectionMatrix*m;}`,
    fragmentShader: `uniform vec4 uP;uniform float uTime,uK;uniform vec3 uHor,uWarm;varying vec2 vU;varying float vL,vS,vZ;${NOISE}
      void main(){vec2 q=vU-.5;float d=length(q);float n=fbm(q*3.2+vec2(vS*30.,-uTime*.12+vL*1.4+vS*9.));
        float a=smoothstep(.5,.0,d+(.5-n)*.42)*smoothstep(.5,.30,d)*smoothstep(0.,.22,vU.y)*sin(3.1416*pow(vL,.6))*uP.w*uK*smoothstep(.8,2.6,vZ/max(uP.y,.12));
        gl_FragColor=vec4(uHor*.75+vec3(.16,.17,.19)+uWarm,a);}`,
  });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.position.set(...origin); m.renderOrder = 6;
  return m;
}
