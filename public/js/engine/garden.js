// 고궁 정원: 맑은 연못과 비단잉어, 연꽃, 장대석, 장독대를 만든다. 그림 파일 없이 전부 코드로 그린다.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { std, mesh, inst, tube, lathe } from './props.js';
import { draw, plaster, noise, rnd } from './textures.js';
import { outdoor } from './materials.js';
import { makeWater } from './water.js';
import { U, NOISE } from './glsl.js';

const V2 = (a) => a.map((p) => new THREE.Vector2(...p));
/** 손으로 다듬은 돌: 모서리가 둥글고 면이 조금씩 울퉁불퉁하다 */
export function hewn(seed = 1, r = .07) {
  const g = new RoundedBoxGeometry(1, 1, 1, 2, r), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = noise(v.x * 5 + 40 + seed * 7, v.y * 4 + v.z * 5 + 40) - .5; v.multiplyScalar(1 + n * .07); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
/** 화강암: 검은 운모 점, 빗물 자국, 틈마다 낀 이끼 */
export const granite = (rep = [1, 1], moss = .5) => outdoor(plaster('#b3ada0', rep, 22), { fx: `{float g=vn(vWp.xz*90.+vWp.y*70.);diffuseColor.rgb*=.80+.34*vn(vWp.xz*1.7+vWp.y*2.3)+.12*(g-.5);diffuseColor.rgb*=1.-.35*step(.86,g);
  float m=smoothstep(.52,.78,fbm(vWp.xz*1.9+vWp.y*3.1+7.)+(1.-abs(vWn.y))*.10-.02);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.19,.07)*(.7+.7*vn(vWp.xz*22.)),m*${moss.toFixed(2)}*.85);}` });
/** 마사토 마당: 굵은 모래알, 발길에 다져진 자리, 가장자리의 이끼 */
export const earth = () => outdoor(plaster('#ab9670', [26, 26], 24), { fx: `{float a=fbm(vWp.xz*.23),b=fbm(vWp.xz*1.7+9.),c=vn(vWp.xz*46.),d=h21(floor(vWp.xz*70.));
  diffuseColor.rgb*=.66+.44*a+.22*b;diffuseColor.rgb*=.90+.20*c;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.58,.50)*(.5+.8*h21(floor(vWp.xz*70.)+3.)),step(.93,d)*.6);
  float m=smoothstep(.56,.72,fbm(vWp.xz*.55+3.)+.10*b);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.20,.08)*(.6+.9*vn(vWp.xz*31.)),m*.62);}` });

/** 풀포기: 잎 다섯 장이 부채처럼 벌어진다 */
export function tuft(blades = 6, spread = .5) {
  const G = []; for (let i = 0; i < blades; i++) { const a = i / blades * 6.283 + i, l = .75 + (i * .37 % 1) * .4, g = new THREE.PlaneGeometry(.075, l, 1, 5), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const t = p.getY(k) / l + .5, bend = spread * t * t; p.setXYZ(k, p.getX(k) * (1 - t * .96), t * l * (1 - bend * .3), bend * l); } g.rotateY(a); G.push(g); } const g = mergeGeometries(G); g.computeVertexNormals(); return g;
}
export const leafy = (col = '#fff', o = {}) => outdoor(new THREE.MeshStandardMaterial({ color: col, roughness: .72, side: THREE.DoubleSide }), { wind: .06, fx: 'diffuseColor.rgb*=.62+.6*smoothstep(0.,.8,vLp.y);', ...o });

// ── 비단잉어 ─────────────────────────────
function koiGeo() {
  const G = [], N = 26, M = 16, pos = [], ix = [], part = [];
  const w = (t) => .098 * Math.pow(Math.sin(Math.PI * Math.min(1, t * .93 + .045)), .72) * (1 - .42 * t) + .006, h = (t) => .112 * Math.pow(Math.sin(Math.PI * Math.min(1, t * .90 + .05)), .66) * (1 - .30 * t) + .010;
  for (let i = 0; i <= N; i++) { const t = i / N, z = .5 - t * .84; for (let j = 0; j <= M; j++) { const a = j / M * 6.2832; pos.push(Math.cos(a) * w(t), Math.sin(a) * h(t) * (Math.sin(a) > 0 ? 1 : .85), z); part.push(0); if (i < N && j < M) { const q = i * (M + 1) + j; ix.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1); } } }
  const add = (P, I, k) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aP', new THREE.Float32BufferAttribute(k, 1)); g.setIndex(I); g.computeVertexNormals(); G.push(g); }; add(pos, ix, part);
  // 지느러미: 뿌리(0)에서 끝(1)으로 갈수록 얇고 비친다
  const fin = (f, nu = 7, nv = 5) => { const P = [], I = [], K = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { P.push(...f(i / nu, j / nv)); K.push(1 + j / nv * .999); if (i < nu && j < nv) { const q = i * (nv + 1) + j; I.push(q, q + 1, q + nv + 1, q + 1, q + nv + 2, q + nv + 1); } } add(P, I, K); };
  for (const s of [-1, 1]) {
    fin((u, v) => { const a = .25 + u * 1.15, r = .035 + v * (.16 - .05 * Math.abs(u - .4)); return [s * (.066 + Math.sin(a) * r), -.045 - v * .02, .265 - Math.cos(a) * r * .95 + .03]; });
    fin((u, v) => { const a = .35 + u * .9, r = .02 + v * .085; return [s * (.045 + Math.sin(a) * r), -.055 - v * .02, .0 - Math.cos(a) * r]; }, 5, 4);
    fin((u, v) => { const a = .10 + u * .62, r = v * (.25 - .10 * (1 - u) ** 2); return [s * (.006 + Math.sin(a) * r * .8), s * .012 + (u - .3) * v * .06, -.325 - Math.cos(a) * r]; }, 6, 6);
  }
  fin((u, v) => [0, .080 + v * .075 * Math.sin(Math.min(1, u * 2.4 + .25) * 1.57) * (1 - u * .55), .16 - u * .32 - v * .05], 9, 3);
  return mergeGeometries(G.map((g) => { if (!g.attributes.aP) throw 0; return g; }));
}
/** 홍백·삼색·황금·쇼와·아사기·주황 무늬는 몸통 좌표에서 바로 계산해 한 마리도 같지 않다 */
export function makeKoi(paths, y, parent) {
  const n = paths.length, g = koiGeo(), k = new Float32Array(n * 4); paths.forEach((p, i) => k.set([i * 1.7, p.type, 5.4 + p.v * 4, i * 13.7 + 3], i * 4)); g.setAttribute('aK', new THREE.InstancedBufferAttribute(k, 4));
  const m = new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: .34, clearcoat: .6, clearcoatRoughness: .25, side: THREE.DoubleSide }); const T = { value: 0 };
  m.onBeforeCompile = (s) => {
    s.uniforms.uT = T; s.uniforms.uOut = U.uOut;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aP;attribute vec4 aK;uniform float uT;varying vec3 vO;varying float vP;varying vec4 vK;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vO=position;vP=aP;vK=aK;{float s=.5-position.z;float w=sin(position.z*5.2+uT*aK.z+aK.x);transformed.x+=w*(.012+.115*s*s);
      if(aP>=1.&&position.z>-.2)transformed.y+=sin(uT*2.2+aK.x)*.03*fract(aP);if(aP>=1.&&position.z<-.3)transformed.x+=sin(uT*aK.z+aK.x-1.4)*.05*fract(aP);}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO;varying float vP;varying vec4 vK;uniform float uOut;${NOISE}`).replace('#include <color_fragment>', `#include <color_fragment>
      {float t=vK.y,sd=vK.w;vec2 q=vec2(vO.x*7.+vO.y*2.,vO.z*4.6)+sd;float n1=vn(q)*.7+vn(q*2.3+4.)*.3,n2=vn(q*1.9+31.)*.75+vn(q*5.+8.)*.25;float top=smoothstep(-.03,.03,vO.y);
      vec3 W=vec3(.94,.92,.87),R=vec3(.80,.10,.025),K=vec3(.018,.020,.026),c=W;float r=smoothstep(.50,.53,n1),b=smoothstep(.60,.63,n2);
      if(t<.5)c=mix(W,R,r*top);else if(t<1.5){c=mix(W,R,r*top);c=mix(c,K,b*top);}else if(t<2.5)c=mix(vec3(.95,.62,.10),vec3(1.,.78,.26),n1);else if(t<3.5){c=mix(K,R,smoothstep(.46,.49,n1)*top);c=mix(c,W,smoothstep(.62,.65,n2));}
      else if(t<4.5){c=mix(vec3(.76,.30,.10),vec3(.27,.31,.35),smoothstep(-.01,.03,vO.y));}else c=mix(vec3(.92,.30,.05),vec3(.98,.46,.10),n1);
      vec2 sc=vec2(vO.x*34.+vO.y*18.,vO.z*30.);sc.x+=mod(floor(sc.y),2.)*.5;float e=length(fract(sc)-vec2(.5,.35));if(vP<.5){c*=.86+.20*smoothstep(.62,.25,e);if(t>4.4||(t>3.5&&t<4.5))c*=.8+.35*smoothstep(.7,.3,e);
        // 눈과 아가미
        vec2 ey=vec2(abs(vO.x)-.050,vO.z-.405);c=mix(c,vec3(.01),smoothstep(.014,.010,length(ey*vec2(.9,1.)))*step(.0,vO.y));float gl=abs(vO.z-.30+abs(vO.x)*.35);c*=1.-.28*smoothstep(.010,.0,gl)*step(.03,abs(vO.x));}
      else{float f=fract(vP);c=mix(c,W,.45+.2*f);c*=.80+.25*sin(vO.x*190.+vO.z*70.);if(f>.90)c*=1.1;}
      diffuseColor.rgb=c;}`).replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse*=uOut*1.25;');
  };
  const im = new THREE.InstancedMesh(g, m, n); im.frustumCulled = false; im.castShadow = true; im.receiveShadow = true; parent.add(im); const o = new THREE.Object3D(); o.rotation.order = 'YXZ';
  const at = (p, f) => { const a = f, x = p.cx + Math.cos(a) * p.rx + Math.sin(a * 2.0 + p.ph) * p.rx * .16, z = p.cz + Math.sin(a) * p.rz + Math.cos(a * 3.0 + p.ph) * p.rz * .10; return [x, z]; };
  return { mesh: im, update(t, onRise) { T.value = t; paths.forEach((p, i) => { const f = t * p.v * p.d + p.ph, [x, z] = at(p, f), [x2, z2] = at(p, f + p.d * .02), d = Math.sin(t * .21 + i * 2.1), up = d > .86; o.position.set(x, y - .12 - .13 * (.5 - .5 * d), z); o.rotation.set((d > 0 ? -1 : 1) * .03, Math.atan2(x2 - x, z2 - z), 0); o.scale.setScalar(p.s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); if (up && !p.up) onRise?.(x2, z2, t); p.up = up; }); im.instanceMatrix.needsUpdate = true; } };
}

// ── 연잎과 연꽃 ───────────────────────────
const leafTex = () => draw(512, 512, (c) => { const g = c.createRadialGradient(256, 256, 10, 256, 256, 256); g.addColorStop(0, '#c3d79a'); g.addColorStop(.12, '#6f9a52'); g.addColorStop(.7, '#4c7a40'); g.addColorStop(.93, '#3c6636'); g.addColorStop(1, '#7a7a3c'); c.fillStyle = g; c.fillRect(0, 0, 512, 512); c.globalAlpha = .16; for (let i = 0; i < 700; i++) { c.fillStyle = i % 2 ? '#24421f' : '#a9c77a'; c.beginPath(); c.ellipse(rnd() * 512, rnd() * 512, 3 + rnd() * 18, 2 + rnd() * 8, rnd() * 6, 0, 7); c.fill(); } c.globalAlpha = .62; c.strokeStyle = '#a5c283'; for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; c.lineWidth = 3; c.beginPath(); c.moveTo(256, 256); c.lineTo(256 + Math.cos(a) * 236, 256 + Math.sin(a) * 236); c.stroke(); c.lineWidth = 1.4; for (const s of [-1, 1]) for (const r of [90, 140, 190]) { c.beginPath(); c.moveTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); c.lineTo(256 + Math.cos(a + s * .14) * (r + 46), 256 + Math.sin(a + s * .14) * (r + 46)); c.stroke(); } } });
function padGeo(bowl, notch, seed) { const R = 7, A = 40, P = [], T = [], I = []; for (let i = 0; i <= R; i++) for (let j = 0; j <= A; j++) { const r = i / R, a = notch / 2 + (6.2832 - notch) * j / A, k = 1 + .035 * Math.sin(a * 5 + seed) + .02 * Math.sin(a * 11), y = bowl * (r * r * .42 - .05) + r * r * (bowl ? .10 : .018) * Math.sin(a * (bowl ? 4 : 7) + seed * 2) + (!bowl && i === R ? .022 : 0); P.push(Math.cos(a) * r * k, y, Math.sin(a) * r * k); T.push(.5 + Math.cos(a) * r * .49, .5 + Math.sin(a) * r * .49); if (i < R && j < A) { const q = i * (A + 1) + j; I.push(q, q + 1, q + A + 1, q + 1, q + A + 2, q + A + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }
/** 연꽃잎 한 장: 숟가락처럼 오목하고 끝이 뾰족하며 끝으로 갈수록 분홍빛이 짙다 */
export function petalGeo(w = .36, tip = [.93, .36, .52], root = [1, .93, .90]) { const g = new THREE.PlaneGeometry(1, 1, 6, 8), p = g.attributes.position, C = []; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, t = p.getY(i) + .5, W = w * Math.pow(Math.sin(Math.min(1, t * .86 + .14) * Math.PI), .75) * (1 - .15 * t); p.setXYZ(i, u * W, t, -(1 - u * u) * W * .42 + Math.sin(t * 2.4) * .16); const k = t * t; C.push(...root.map((a, j) => a + (tip[j] - a) * k)); } g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g; }
export function lotuses(parent, wy, { pads, leaves, flowers }) {
  const tex = leafTex(), mk = (o) => outdoor(new THREE.MeshPhysicalMaterial({ map: tex, bumpMap: tex, bumpScale: 1.6, roughness: .46, clearcoat: .25, clearcoatRoughness: .4, side: THREE.DoubleSide }), { snow: .7, ...o });
  const tint = ['#ffffff', '#dfeccf', '#f2f0c8', '#c9dcc0', '#e9d9a8']; for (let k = 0; k < 2; k++) inst(padGeo(0, .30, k * 2.3), mk({}), pads.filter((_, i) => i % 2 === k).map(([x, z, r], i) => [x, wy + .012 + (i % 4) * .003, z, r, 1.0 * r + .5, r, rnd() * 6.28, 0, 0, tint[i % 5]]), parent, true);
  const stem = [], hi = [[], []]; leaves.forEach(([x, z, r, h], i) => { const tx = (rnd() - .5) * .5, tz = (rnd() - .5) * .5; hi[i % 2].push([x, wy + h, z, r, r, r, rnd() * 6, tx, tz, tint[(i * 3) % 4]]); stem.push([x, wy + h / 2 - .25, z, .011, h + .5, .011]); });
  hi.forEach((l, k) => inst(padGeo(1, .02, k * 3.1 + 1), mk({ wind: .05 }), l, parent, true));
  const pet = [], pg = petalGeo(), pod = [], bud = []; flowers.forEach(([x, z, h, s, open, white]) => { stem.push([x, wy + h / 2 - .25, z, .012, h + .5, .012]); const Y = wy + h; if (!open) { bud.push([x, Y, z, s * .34, s * .95, s * .34]); return; } for (const [n, tl, l, of] of [[9, 1.22, 1.0, 0], [8, .86, .98, .3], [7, .50, .90, .1]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283 + of + rnd() * .1; pet.push([x + Math.sin(a) * s * .10, Y + (1.3 - tl) * s * .10, z + Math.cos(a) * s * .10, s * l, s * l, s * l, a, tl * open, 0, white ? '#fff6ee' : '#ffffff']); } pod.push([x, Y + s * .14, z, s * .17, s * .22, s * .17]); });
  const pm = outdoor(new THREE.MeshStandardMaterial({ color: '#fff', vertexColors: true, roughness: .62, side: THREE.DoubleSide, emissive: '#ff9db4', emissiveIntensity: .05 }), { snow: .4, wind: .012 }), pi = inst(pg, pm, pet, parent, true); pi.geometry.attributes.color; inst(new THREE.CylinderGeometry(1, .6, 1, 16), std('#d9bb4c', .8), pod, parent); if (bud.length) inst(new THREE.SphereGeometry(1, 14, 12).translate(0, .3, 0), outdoor(std('#e8829c', .6), { wind: .012 }), bud, parent, true); inst(new THREE.CylinderGeometry(1, 1.1, 1, 7), outdoor(std('#5d7f42', .8)), stem, parent, true);
}

/** 네모난 연못(방지)과 둥근 섬(원도). 물은 맑아서 가까이서는 바닥과 잉어가 비치고 멀리서는 전각이 거꾸로 비친다 */
export function makePond(out, { x, z, w, d, ground, level = .34, depth = .95, isle, hide, koi }) {
  const wy = ground - level, by = wy - depth, st = granite([1, .5], 1), H = [hewn(1), hewn(4)];
  const bottom = mesh(new THREE.PlaneGeometry(w + 1, d + 1), outdoor(plaster('#6a7a58', [6, 6], 34), { snow: 0, fx: '{float c=0.;vec2 q=vWp.xz*1.7;for(int i=0;i<3;i++){q+=vec2(sin(q.y*1.6+uTime*.5),cos(q.x*1.7-uTime*.43))*.42;}c=pow(abs(sin(q.x*1.3+q.y)),14.);float peb=vn(vWp.xz*9.);diffuseColor.rgb*=.55+.75*peb;diffuseColor.rgb+=vec3(.30,.34,.20)*c*.55*(1.-uRain);}' }), x, by, z, out); bottom.rotation.x = -Math.PI / 2; bottom.castShadow = false;
  // 장대석 쌓기: 길고 짧은 돌을 엇갈려 네 단으로 쌓는다
  const L = [[], []], course = (ax, len, fx, k) => { let q = -len / 2, i = k; const h = (level + depth) / 4, yy = ground - h * (k + .5) - .02; while (q < len / 2 - .05) { let l = .75 + rnd() * .95; if (q + l > len / 2 - .4) l = len / 2 - q; const c = q + l / 2, col = ['#ffffff', '#e2ddd2', '#cfcabf', '#f3ead9'][rnd() * 4 | 0], j = (rnd() - .5) * .03; L[i++ % 2].push(ax ? [x + c, yy, z + fx + j, l - .018, h - .012, .42, 0, 0, 0, col] : [x + fx + j, yy, z + c, .42, h - .012, l - .018, 0, 0, 0, col]); q += l; } };
  for (let k = 0; k < 4; k++) { for (const s of [-1, 1]) { course(true, w + .8, s * (d / 2 + .20), k); course(false, d, s * (w / 2 + .20), k); } }
  for (const s of [-1, 1]) { let q = -w / 2 - .45; while (q < w / 2 + .45) { const l = Math.min(1.3 + rnd() * .9, w / 2 + .46 - q); L[rnd() * 2 | 0].push([x + q + l / 2, ground + .045, z + s * (d / 2 + .24), l - .02, .15, .52, 0, 0, 0, '#ffffff']); q += l; } q = -d / 2; while (q < d / 2) { const l = Math.min(1.3 + rnd() * .9, d / 2 - q); L[rnd() * 2 | 0].push([x + s * (w / 2 + .24), ground + .045, z + q + l / 2, .52, .15, l - .02, 0, 0, 0, '#ffffff']); q += l; } }
  L.forEach((l, i) => inst(H[i], st, l, out, true));
  if (isle) { const [ix, iz, r] = isle, ring = [[], []]; for (let k = 0; k < 4; k++) { const n = 17, h = (level + depth + .10) / 4; for (let i = 0; i < n; i++) { const a = (i + k * .5) / n * 6.283; ring[i % 2].push([ix + Math.sin(a) * r, ground + .10 - h * (k + .5), iz + Math.cos(a) * r, 6.283 * r / n * .99, h - .012, .36, a, 0, 0, ['#fff', '#ddd8cd', '#efe6d6'][rnd() * 3 | 0]]); } } ring.forEach((l, i) => inst(H[i], st, l, out, true)); const mg = new THREE.SphereGeometry(1, 40, 14, 0, 6.3, 0, Math.PI / 2), p = mg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) * (1 + (noise(p.getX(i) * 4 + 30, p.getZ(i) * 4 + 30) - .5) * .6)); mg.computeVertexNormals(); const m = mesh(mg, outdoor(plaster('#5d6b38', [4, 3], 40), { fx: 'diffuseColor.rgb*=.55+.9*vn(vWp.xz*17.)*vn(vWp.xz*4.);' }), ix, ground + .04, iz, out); m.scale.set(r * .97, r * .24, r * .97); }
  const water = makeWater({ geometry: new THREE.PlaneGeometry(w + .1, d + .1), res: 1024, deep: '#12302a', shallow: '#4d7d62', scale: .95, chop: .085, distort: .020, ripple: .55, hide, clear: .32, rings: 6 }); water.rotation.x = -Math.PI / 2; water.position.set(x, wy, z); out.add(water);
  const fish = makeKoi(koi, wy, out); let r = 0; const rings = water.material.uniforms.uRings.value;
  return { water, wy, update(t) { fish.update(t, (a, b, c) => { rings[r++ % 6].set(a, b, c); }); } };
}

// ── 장독대 ───────────────────────────────
/** 옹기 겉면: 물레 자국, 손가락으로 그은 물결무늬(환치기), 흘러내린 잿물 */
const onggi = (k) => draw(1024, 512, (c, W, H) => {
  const im = c.createImageData(W, H), rgb = [[104, 58, 33], [84, 45, 27], [122, 70, 38]][k]; const dr = Array.from({ length: 26 }, () => [rnd(), .02 + rnd() * .035, .35 + rnd() * .5]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = 1 - y / H; let s = .74 + noise(u * 14, v * 9, 14) * .30 + noise(u * 90, v * 60, 90) * .10 + Math.sin(v * 260 + noise(u * 6, v * 4, 6) * 5) * .045; const ash = Math.max(0, noise(u * 7 + 3, v * 6, 7) - .60) * 1.5 * v;
    for (const [a, w, l] of dr) { let q = Math.abs(u - a); q = Math.min(q, 1 - q); if (v > l) { s *= 1 - .34 * Math.max(0, 1 - q / w) * Math.min(1, (v - l) * 9); } else if (q < w && l - v < .02) s *= .72; }
    const g = [rgb[0] * s + ash * 95, rgb[1] * s + ash * 78, rgb[2] * s + ash * 40]; im.data.set([...g, 255], (y * W + x) * 4); }
  c.putImageData(im, 0, 0); const y0 = H * .27; c.lineCap = 'round';
  if (k !== 1) { for (const [w, al, col] of [[15, .34, '#2a130a'], [8, .52, '#c48a55']]) { c.lineWidth = w; c.globalAlpha = al; c.strokeStyle = col; for (let i = 0; i < 8; i++) { const x = i * 128; c.beginPath(); c.moveTo(x, y0 + 34); c.bezierCurveTo(x + 34, y0 - 46, x + 60, y0 - 40, x + 66, y0 + 18); c.bezierCurveTo(x + 72, y0 + 52, x + 100, y0 + 44, x + 128, y0 + 34); c.stroke(); if (k === 2) { c.beginPath(); c.moveTo(x + 20, y0 + 74); c.quadraticCurveTo(x + 64, y0 + 40, x + 108, y0 + 74); c.stroke(); } } } }
  c.globalAlpha = .5; for (const q of [.13, .155, .45, .47]) { c.fillStyle = '#28120a'; c.fillRect(0, H * q, W, 5); c.fillStyle = '#b98352'; c.fillRect(0, H * q + 5, W, 2.5); } c.globalAlpha = 1;
});
export function jangdok(out, G, { x, z, w, d }) {
  const st = granite([1, .5], .9), H = [hewn(2), hewn(5)], L = [[], []], step = .30, d1 = d * .46, tiers = [[z + d / 2 - d1 / 2, d1, step], [z - d / 2 + (d - d1) / 2, d - d1, step * 2]];
  const run = (cx, cz, len, ax, y, h) => { let q = -len / 2; while (q < len / 2 - .02) { let l = .55 + rnd() * .75; if (q + l > len / 2 - .3) l = len / 2 - q; L[rnd() * 2 | 0].push(ax ? [cx + q + l / 2, y, cz, l - .015, h, .32, 0, 0, 0, ['#fff', '#ddd8ce', '#eee3d0'][rnd() * 3 | 0]] : [cx, y, cz + q + l / 2, .32, h, l - .015, 0, 0, 0, '#e8e2d6']); q += l; } };
  const soil = outdoor(plaster('#8f8672', [3, 2], 30), { fx: 'diffuseColor.rgb*=.6+.7*vn(vWp.xz*13.);' }); tiers.forEach(([cz, dd, h]) => { mesh(new THREE.BoxGeometry(w - .2, h - .02, dd), soil, x, G + h / 2 - .01, cz, out); for (let k = 0; k < Math.round(h / .30); k++) { const y = G + .15 + k * .30; if (k === Math.round(h / .30) - 1) run(x, cz + dd / 2 - .04, w, true, y, .29); for (const s of [-1, 1]) run(x + s * w / 2, cz, dd, false, y, .29); } }); L.forEach((l, i) => inst(H[i], st, l, out, true));
  const gp = []; for (let i = 0; i < 900; i++) { const [cz, dd, h] = tiers[i % 2]; gp.push([x + (rnd() - .5) * (w - .5), G + h + .004, cz + (rnd() - .5) * (dd - .4), .028 + rnd() * .038, .018 + rnd() * .014, .028 + rnd() * .038, rnd() * 6, 0, 0, ['#b8b1a3', '#8d877c', '#d2cbbb', '#a08f78'][i % 4]]); } inst(new THREE.IcosahedronGeometry(1, 0), outdoor(std('#fff', .8)), gp, out);
  // 독 셋: 배부른 큰 독, 둥근 항아리, 귀 달린 작은 단지
  const shape = [[[0, 0], [.225, 0], [.25, .012], [.285, .10], [.345, .28], [.405, .48], [.435, .66], [.425, .80], [.375, .92], [.318, .985], [.306, 1.0], [.322, 1.012], [.346, 1.022], [.350, 1.04], [.335, 1.052], [.30, 1.045], [.286, 1.0], [.32, .9], [.36, .7]],
    [[0, 0], [.215, 0], [.24, .012], [.32, .10], [.42, .26], [.468, .42], [.462, .56], [.40, .70], [.318, .785], [.292, .805], [.300, .822], [.326, .832], [.330, .850], [.315, .860], [.28, .852], [.268, .80], [.35, .68]],
    [[0, 0], [.20, 0], [.225, .012], [.30, .12], [.372, .32], [.385, .48], [.35, .63], [.285, .72], [.264, .742], [.272, .756], [.298, .766], [.300, .782], [.284, .790], [.252, .782], [.24, .73], [.31, .6]]].map((s) => new THREE.LatheGeometry(new THREE.SplineCurve(V2(s)).getPoints(38), 36)), top = [1.05, .858, .788];
  const lidG = new THREE.LatheGeometry(new THREE.SplineCurve(V2([[.350, -.012], [.372, -.008], [.376, .012], [.360, .030], [.30, .050], [.20, .082], [.10, .102], [.052, .106], [.044, .122], [.060, .146], [.054, .164], [.028, .172], [0, .172]])).getPoints(22), 32);
  const T = [0, 1, 2].map(onggi), mk = (k) => outdoor(new THREE.MeshPhysicalMaterial({ map: T[k], bumpMap: T[k], bumpScale: 1.4, roughness: .36, clearcoat: .42, clearcoatRoughness: .34, side: THREE.DoubleSide, envMapIntensity: 1.25 }), { snow: .3 }), J = [[], [], []], LID = [], EAR = [], at = [], snow = [];
  const put = (px, tier, dz, k, s) => { const [cz, , h] = tiers[tier], X = x + px, Y = G + h, Z = cz + dz, sy = s * (.97 + rnd() * .08), c = ['#ffffff', '#e6d6cc', '#f7e4d2', '#cfc0b8'][rnd() * 4 | 0], hy = top[k] * sy; J[k].push([X, Y, Z, s, sy, s, rnd() * 6.28, 0, 0, c]); LID.push([X, Y + hy, Z, s * [1, .95, .86][k], s, s * [1, .95, .86][k], rnd() * 6, (rnd() - .5) * .03, (rnd() - .5) * .03, c]); if (k === 2 || s < .62) for (const e of [-1, 1]) { const a = .4 + rnd(); EAR.push([X + Math.cos(a) * e * s * .37, Y + sy * .52, Z - Math.sin(a) * e * s * .37, s * .085, s * .085, s * .10, a, 0, 0, c]); } at.push([X, Y, Z, s, hy]); snow.push([X, Y + hy, Z, s]); };
  const row = (tier, dz, list) => { const tw = list.reduce((a, b) => a + b[1] * .90 + .07, 0); let q = -tw / 2; for (const [k, s] of list) { const ww = s * .90 + .07; put(q + ww / 2, tier, dz + (rnd() - .5) * .08, k, s); q += ww; } };
  row(1, -d * .13, [[0, 1.06], [0, 1.14], [1, 1.04], [0, 1.18], [0, 1.02]]); row(1, d * .13, [[1, .80], [0, .84], [1, .86], [1, .76], [0, .80], [1, .72]]); row(0, -d * .10, [[1, .66], [2, .62], [1, .70], [0, .62], [2, .58], [1, .68], [2, .54]]); row(0, d * .10, [[2, .42], [1, .40], [2, .46], [1, .44], [2, .38], [2, .44], [1, .36], [2, .40]]);
  J.forEach((l, k) => inst(shape[k], mk(k), l, out, true)); inst(lidG, mk(1), LID, out, true); inst(new THREE.TorusGeometry(1, .26, 8, 14, Math.PI).rotateZ(Math.PI / 2), mk(1), EAR, out, true);
  // 금줄: 왼새끼에 붉은 고추와 숯, 흰 종이를 꽂는다
  const rope = [], chili = [], paper = [], coal = []; at.forEach(([X, Y, Z, s, h], i) => { if (i !== 1 && i !== 3 && i !== 8) return; const R = s * (i === 8 ? .37 : .365), yy = Y + h * (i === 8 ? .90 : .895); for (let k = 0; k < 46; k++) { const a = k / 46 * 6.283; rope.push([X + Math.sin(a) * R, yy + Math.sin(a * 3) * .008, Z + Math.cos(a) * R, .017, .034, .017, a, .0, 1.05]); } for (let k = 0; k < 9; k++) { const a = -1.3 + k * .32, q = [X + Math.sin(a) * (R + .022), yy - .055, Z + Math.cos(a) * (R + .022)]; if (k % 3 === 0) chili.push([...q, .013, .055, .013, a, 0, (rnd() - .5) * .3]); else if (k % 3 === 1) paper.push([q[0], yy - .075, q[2], .030, .115, .004, a, 0, (rnd() - .5) * .2]); else coal.push([...q, .014, .032, .014, a]); } });
  inst(new THREE.SphereGeometry(1, 7, 6), std('#c6a663', 1), rope, out); inst(new THREE.ConeGeometry(1, 2, 9).rotateX(Math.PI), std('#c02a18', .35), chili, out); inst(new THREE.BoxGeometry(1, 1, 1), std('#f6f1e4', .95), paper, out); inst(new THREE.IcosahedronGeometry(1, 0), std('#1b1a1a', .9), coal, out);
  // 바가지 하나와 채반에 말리는 고추
  { const [X, Y, Z, s, h] = at[7], b = lathe([[0, -.09], [.07, -.075], [.115, -.03], [.125, .02], [.118, .02], [.108, -.025], [.06, -.066], [0, -.08]], outdoor(std('#d2a55e', .6, 0, { side: THREE.DoubleSide }), { snow: .5 }), X + .03, Y + h + s * .20, Z, out); b.rotation.set(2.6, .4, .3); }
  { const X = x + w * .36, Y = G + step + .10, Z = tiers[0][0] + .1; lathe([[0, 0], [.30, .0], [.34, .05], [.33, .055], [.29, .012], [0, .012]], outdoor(std('#c49a5a', .9, 0, { side: THREE.DoubleSide })), X, Y, Z, out); const q = []; for (let i = 0; i < 130; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * .27; q.push([X + Math.cos(a) * r, Y + .025 + rnd() * .02, Z + Math.sin(a) * r, .011, .05, .011, rnd() * 6, 1.5, rnd() * 6, ['#b5210f', '#8f1a10', '#cf3a1c'][i % 3]]); } inst(new THREE.ConeGeometry(1, 2, 7), outdoor(std('#fff', .3), { snow: .8 }), q, out, true); }
  return { at, snow };
}
/** 키 낮은 꽃: 줄기, 잎, 겹꽃을 한 번에 심는다 */
export function flowers(out, spots, cols, { h = .34, r = .045, petals = 9 } = {}) {
  const p = [], c = [], l = [], e = new THREE.Euler(), v = new THREE.Vector3(); spots.forEach(([x, y, z], i) => { const H = h * (.7 + rnd() * .6), tx = (rnd() - .3) * 1.0, tz = (rnd() - .5) * .8, a0 = rnd() * 6; e.set(tx + .5, 0, tz); l.push([x, y, z, .7 * H, H, .7 * H, a0, 0, 0, ['#5a7a3c', '#6f8c48', '#48683a'][i % 3]]); for (let k = 0; k < petals; k++) { const a = k / petals * 6.283 + a0; v.set(Math.sin(a) * r * .55, 0, Math.cos(a) * r * .55).applyEuler(e); p.push([x + v.x, y + H + v.y, z + v.z, r * .42, r * .16, r * .72, a, .3, 0, cols[i % cols.length]]); } c.push([x, y + H + r * .1, z, r * .3]); });
  inst(new THREE.SphereGeometry(1, 6, 4), outdoor(std('#fff', .75), { snow: .5 }), p, out); inst(new THREE.SphereGeometry(1, 6, 4), std('#d8a838', .7), c, out); inst(tuft(6, .7), leafy(), l, out);
}
