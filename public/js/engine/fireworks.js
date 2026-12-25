// 불꽃놀이. 별 하나가 꼬리 여러 점을 끌고 다니며, 위치 계산은 모두 GPU에서 한다.
import * as THREE from 'three';
import { NOISE } from './glsl.js';

const STARS = 216, TAIL = 24, N = STARS * TAIL;
// 종류: 국화(긴 꼬리), 모란(둥근 점), 버들(금빛으로 흘러내림), 고리, 야자, 반짝이, 나비 모양
const KIND = {
  kiku: { r: 1, tail: .62, life: 2.9, drag: 1.55, g: 5, tw: 0 }, botan: { r: .95, tail: .12, life: 2.2, drag: 1.9, g: 6, tw: 0 }, yanagi: { r: .92, tail: 1.5, life: 5.2, drag: 1.35, g: 8.5, tw: .7 },
  ring: { r: .85, tail: .16, life: 2.3, drag: 1.8, g: 6, tw: 0 }, palm: { r: 1.05, tail: 1.0, life: 3.3, drag: 1.3, g: 9, tw: 0 }, kira: { r: 1.0, tail: .30, life: 3.6, drag: 1.7, g: 5, tw: 1 }, heart: { r: .8, tail: .14, life: 2.6, drag: 1.8, g: 4, tw: 0 },
};
const PAL = [['#ff5a4a', '#ffd28a'], ['#5ab4ff', '#e8f6ff'], ['#ffcf5e', '#ff8a3a'], ['#62e6a2', '#f0ffd0'], ['#c98bff', '#ffc4ea'], ['#ff86b4', '#fff0c4'], ['#ffe6a8', '#ffb24a'], ['#4ee0e0', '#b0a0ff']];
const rnd = (a = 1, b = 0) => b + Math.random() * (a - b);

function shell() {
  const dir = new Float32Array(N * 3), a = new Float32Array(N * 4), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(dir, 3)); g.setAttribute('aS', new THREE.BufferAttribute(a, 4));
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uT: { value: -1 }, uR: { value: 30 }, uP: { value: new THREE.Vector4() }, uC1: { value: new THREE.Color() }, uC2: { value: new THREE.Color() }, uC3: { value: new THREE.Color() }, uTw: { value: 0 }, uPx: { value: 700 }, uSize: { value: 1 } },
    vertexShader: `attribute vec4 aS;uniform float uT,uR,uTw,uPx,uSize;uniform vec4 uP;uniform vec3 uC1,uC2,uC3;varying vec4 vC;
      void main(){float lag=aS.x*uP.x;float t=uT-lag;float life=uP.y*(.78+.32*aS.y);float k=uP.z;
        vec3 p=position*uR*(1.-exp(-k*max(t,0.)))*(.94+.12*aS.z);p.y-=uP.w*(max(t,0.)/k-(1.-exp(-k*max(t,0.)))/(k*k))*1.25;p.x+=.5*max(t,0.)*max(t,0.)*.25;
        float q=clamp(t/life,0.,1.);float al=step(0.,t)*smoothstep(1.,.62,q);
        vec3 k0=aS.w<.25?uC1:aS.w<.75?uC3:vec3(1.35,1.15,.72);vec3 c=mix(vec3(1.7,1.55,1.3),k0,smoothstep(.0,.14,q));c=mix(c,aS.w<.25?uC2:mix(k0,uC2,.35),smoothstep(.38,.72,q));
        float tw=mix(1.,.15+1.7*step(.55,fract(sin(aS.y*91.+floor(uT*17.)*7.3)*437.5)),uTw*smoothstep(.3,.65,q));
        float head=1.-aS.x;al*=mix(.05+.42*head*head,1.,step(.98,head))*tw;vC=vec4(c*(1.1+2.2*exp(-uT*3.)),al);
        vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(uSize*uPx*(.24+.44*head*head)/-m.z,1.,26.);}`,
    fragmentShader: 'varying vec4 vC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=exp(-d*d*4.5)*smoothstep(1.,.6,d);gl_FragColor=vec4(vC.rgb*a*vC.a*1.55,a*vC.a);}' });
  const m = new THREE.Points(g, mat); m.frustumCulled = false; m.visible = false; return m;
}
export class Fireworks {
  constructor({ parent, origin, spread, height, depth, onBoom }) {
    this.o = origin; this.spread = spread; this.h = height; this.depth = depth; this.onBoom = onBoom; this.shells = Array.from({ length: 14 }, () => { const m = shell(); parent.add(m); return { m, t: -1, on: false }; }); this.flash = new THREE.Color(0, 0, 0); this.dir = new THREE.Vector3(0, 1, 0); this.wait = .3; this.n = 0; this.on = false;
    // 올라가는 불씨
    this.up = Array.from({ length: 14 }, () => ({ l: 0 })); const K = 14 * 26; this.up.p = new Float32Array(K * 3).fill(-999); this.up.a = new Float32Array(K); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.up.p, 3)); g.setAttribute('aA', new THREE.BufferAttribute(this.up.a, 1));
    this.trail = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uPx: { value: 700 } }, vertexShader: 'attribute float aA;uniform float uPx;varying float vA;void main(){vA=aA;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(uPx*(.25+.35*aA)/-m.z,1.,9.);}', fragmentShader: 'varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.9,1.2,.55)*vA*exp(-d*d*4.),vA*exp(-d*d*4.));}' })); this.trail.frustumCulled = false; parent.add(this.trail);
    // 터진 뒤 남는 연기는 다음 불꽃 빛을 받는다
    const SG = new THREE.PlaneGeometry(1, 1); this.smoke = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(SG, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uL: { value: 1 }, uS: { value: Math.random() * 40 }, uC: { value: new THREE.Color() } }, vertexShader: 'varying vec2 v;void main(){v=uv;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);m.xy+=position.xy*vec2(length(modelMatrix[0].xyz));gl_Position=projectionMatrix*m;}', fragmentShader: `varying vec2 v;uniform float uL,uS;uniform vec3 uC;${NOISE}void main(){vec2 q=v-.5;float n=fbm(q*3.4+uS+vec2(uL*.6,-uL*.3));float a=smoothstep(.5,.05,length(q)+(.5-n)*.55)*sin(3.14*pow(uL,.45))*.20;gl_FragColor=vec4(vec3(.035,.04,.06)+uC*(.35+n),a);}` })); m.visible = false; m.renderOrder = -1; parent.add(m); return { m, l: 1, v: new THREE.Vector3() }; }); this.si = 0;
  }
  fire({ x = rnd(1, -1), y = rnd(1, .55), kind, pal, size, delay = 0 } = {}) { const i = this.up.findIndex((u) => u.l <= 0); if (i < 0) return; const T = new THREE.Vector3(this.o.x + x * this.spread, this.o.y + y * this.h, this.o.z + rnd(1, -1) * this.depth); Object.assign(this.up[i], { l: 1, d: delay, t: 0, dur: 1.25 + y * .5, a: new THREE.Vector3(T.x * .82 + this.o.x * .18, this.o.y, T.z), b: T, kind: kind || pickK(), pal: pal || PAL[Math.random() * PAL.length | 0], size: size || rnd(1.2, .72), w: Math.random() * 6 }); this.onBoom?.('up', T); }
  burst(u) {
    const s = this.shells.find((q) => !q.on) || this.shells.reduce((a, b) => (a.t > b.t ? a : b)); const k = KIND[u.kind], U = s.m.material.uniforms, dir = s.m.geometry.attributes.position.array, at = s.m.geometry.attributes.aS.array, tilt = new THREE.Euler(rnd(.9, -.9), rnd(3), rnd(.7, -.7));
    const count = { palm: 34, ring: 110, heart: 120, yanagi: 150 }[u.kind] || STARS, v = new THREE.Vector3(); for (let i = 0; i < STARS; i++) { const f = i / count, gold = i * 2.39996; let inner = 0; if (i >= count) v.set(0, 0, 0); else if (u.kind === 'ring') v.set(Math.cos(f * 6.283), 0, Math.sin(f * 6.283)).applyEuler(tilt); else if (u.kind === 'heart') { const a = f * 6.283; v.set(.0625 * 16 * Math.sin(a) ** 3, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 + .12, rnd(.05, -.05)); } else { const y = 1 - 2 * (i + .5) / count, r = Math.sqrt(1 - y * y); v.set(Math.cos(gold) * r, y, Math.sin(gold) * r); if (u.kind === 'kiku' || u.kind === 'botan' || u.kind === 'kira') { inner = i % 6 === 0 ? 1 : i % 3 === 1 ? .5 : 0; v.multiplyScalar(inner === 1 ? .28 : inner ? .60 : 1); } v.multiplyScalar(rnd(1.04, .95)); if (u.kind === 'palm') { v.y = Math.abs(v.y) * .8 + .1; } }
      const s1 = Math.random(), s2 = Math.random(); for (let j = 0; j < TAIL; j++) { const o = i * TAIL + j; dir.set([v.x, v.y, v.z], o * 3); at.set([j / (TAIL - 1), s1, s2, inner], o * 4); } }
    s.m.geometry.attributes.position.needsUpdate = s.m.geometry.attributes.aS.needsUpdate = true; s.m.geometry.setDrawRange(0, count * TAIL); s.m.position.copy(u.b); s.t = 0; s.on = true; s.life = k.life * 1.12 + k.tail; s.m.visible = true; s.size = u.size;
    U.uR.value = 27 * u.size * k.r; U.uP.value.set(k.tail, k.life, k.drag, k.g); const [a, b] = u.kind === 'yanagi' ? ['#ffd489', '#d98a38'] : u.kind === 'palm' ? ['#ffe2a0', '#e8923c'] : u.pal; U.uC1.value.set(a); U.uC2.value.set(b).multiplyScalar(.9); U.uC3.value.set(u.pal[1]); U.uTw.value = k.tw; U.uSize.value = 1.05 + u.size * .35; s.col = new THREE.Color(a).lerp(new THREE.Color(b), .3);
    const q = this.smoke[this.si = (this.si + 1) % this.smoke.length]; q.l = 0; q.m.visible = true; q.m.position.copy(u.b); q.size = 30 * u.size; q.v.set(rnd(2.6, 1.4), rnd(.2, -.5), 0); this.onBoom?.('boom', u.b, u.size);
  }
  /** 한 판의 흐름: 한 발씩 → 짝지어 → 잠깐 쉼 → 연발 */
  next() { const n = this.n++ % 26; if (n < 7) { this.fire(); return rnd(2.4, 1.3); } if (n < 11) { const y = rnd(.9, .65), pal = PAL[Math.random() * PAL.length | 0], kind = ['kiku', 'botan', 'ring'][Math.random() * 3 | 0]; this.fire({ x: -.62, y, pal, kind }); this.fire({ x: .62, y, pal, kind, delay: .1 }); return rnd(2.8, 2); } if (n === 11) { this.fire({ x: 0, y: .95, kind: 'heart', pal: PAL[5], size: 1.1 }); return 3; } if (n < 15) { this.fire({ kind: 'yanagi', y: rnd(1, .85), size: rnd(1.35, 1.1) }); return 2.1; } if (n < 22) { this.fire({ y: rnd(.8, .4), size: rnd(.8, .55), kind: ['botan', 'kira', 'kiku'][n % 3] }); return rnd(.55, .28); } if (n < 25) { for (let i = -2; i <= 2; i++) this.fire({ x: i * .45, y: .95 - Math.abs(i) * .09, kind: n === 24 ? 'yanagi' : 'kiku', size: n === 24 ? 1.35 : 1.05, delay: Math.abs(i) * .16 }); return 1.5; } return 4.5; }
  update(dt, px) {
    if (this.on) { this.wait -= dt; if (this.wait < 0) this.wait = this.next(); } const P = this.up.p, A = this.up.a; this.trail.material.uniforms.uPx.value = px;
    this.up.forEach((u, i) => { if (u.l > 0) { if (u.d > 0) u.d -= dt; else { u.t += dt / u.dur; if (u.t >= 1) { u.l = 0; this.burst(u); } } } for (let k = 0; k < 26; k++) { const o = i * 26 + k, t = u.l > 0 && !(u.d > 0) ? u.t - k * .016 : -1; if (t > 0) { const e = 1 - (1 - t) ** 2.1; P[o * 3] = u.a.x + (u.b.x - u.a.x) * e + Math.sin(t * 34 + u.w) * .16; P[o * 3 + 1] = u.a.y + (u.b.y - u.a.y) * e - k * k * .006; P[o * 3 + 2] = u.a.z; A[o] = (1 - k / 26) ** 2 * (.5 + .5 * Math.random()) * (1 - t * .5); } else { A[o] = 0; P[o * 3 + 1] = -999; } } }); this.trail.geometry.attributes.position.needsUpdate = this.trail.geometry.attributes.aA.needsUpdate = true;
    this.flash.setRGB(0, 0, 0); let w = 0; this.dir.set(0, .001, 0); for (const s of this.shells) if (s.on) { s.t += dt; s.m.material.uniforms.uT.value = s.t; s.m.material.uniforms.uPx.value = px; const k = (Math.exp(-s.t * 2.4) * 1.1 + Math.exp(-s.t * .9) * .34) * s.size; this.flash.r += s.col.r * k; this.flash.g += s.col.g * k; this.flash.b += s.col.b * k; this.dir.addScaledVector(s.m.position, k); w += k; if (s.t > s.life) { s.on = false; s.m.visible = false; } } if (w > .001) this.dir.multiplyScalar(1 / w); this.power = Math.min(1.6, w);
    for (const q of this.smoke) if (q.m.visible) { q.l += dt / 9; if (q.l >= 1) { q.m.visible = false; continue; } q.m.position.addScaledVector(q.v, dt); q.m.scale.setScalar(q.size * (1.1 + q.l * 1.5)); q.m.material.uniforms.uL.value = q.l; q.m.material.uniforms.uC.value.copy(this.flash).multiplyScalar(.42); }
  }
}
const pickK = () => { const r = Math.random(); return r < .36 ? 'kiku' : r < .56 ? 'botan' : r < .70 ? 'yanagi' : r < .82 ? 'kira' : r < .91 ? 'ring' : 'palm'; };
