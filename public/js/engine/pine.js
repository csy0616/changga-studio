// 소나무: 거북 등처럼 갈라진 껍질, 꿈틀대며 오르는 줄기, 층층이 뻗은 가지 끝에 부챗살로 핀 솔잎 다발
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { inst } from './props.js';
import { draw, noise, rnd } from './textures.js';
import { outdoor } from './materials.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z); let needleT, barkT, barkM, geoHi, geoLo;
/** 솔잎 한 다발: 한 점에서 부채처럼 퍼지는 가는 바늘 */
const needles = () => (needleT ||= (() => { const t = draw(256, 256, (c, W, H) => { c.clearRect(0, 0, W, H); c.lineCap = 'round'; const X = W / 2, Y = H * .93; for (let k = 0; k < 230; k++) { const f = k / 230, a = -Math.PI / 2 + (rnd() - .5) * (2.75 - f * .5), L = H * (.52 + rnd() * .36) * (1 - Math.abs(a + 1.57) * .16), x = X + (rnd() - .5) * 20, y = Y - rnd() * H * .20, l = .42 + .58 * f; const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L, g = c.createLinearGradient(x, y, ex, ey); g.addColorStop(0, `rgb(${70 * l | 0},${84 * l | 0},${44 * l | 0})`); g.addColorStop(.45, `rgb(${120 * l | 0},${172 * l | 0},${84 * l | 0})`); g.addColorStop(1, `rgb(${196 * l | 0},${232 * l | 0},${134 * l | 0})`); c.strokeStyle = g; c.lineWidth = 3.2 - f * .9; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * L * .5, y + Math.sin(a) * L * .56, ex, ey); c.stroke(); } }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 8; return t; })());
/** 껍질: 세로로 길쭉한 조각이 어긋나게 붙고 틈은 깊고 어둡다 */
const bark = () => (barkM ||= (() => { barkT = draw(512, 512, (c, W, H) => { c.fillStyle = '#3a2c24'; c.fillRect(0, 0, W, H); for (let q = 0; q < 330; q++) { const x = rnd() * W, y = rnd() * H, w = 13 + rnd() * 24, h = 26 + rnd() * 62, p = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; p.push([Math.cos(a) * w * (.62 + rnd() * .42), Math.sin(a) * h * (.62 + rnd() * .42)]); } const v = 120 + rnd() * 90; for (const [ox, oy] of [[0, 0], [W, 0], [-W, 0], [0, H], [0, -H]]) { const P = (k, dx, dy) => { c.beginPath(); p.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](x + ox + a * k + dx, y + oy + b * k + dy)); c.closePath(); }; P(1.06, 3, 4); c.fillStyle = 'rgba(24,16,12,.75)'; c.fill(); P(1, 0, 0); c.fillStyle = `rgb(${v},${v * .88 | 0},${v * .78 | 0})`; c.fill(); P(.66, -2, -3); c.fillStyle = `rgba(${v + 34 | 0},${v * .98 + 18 | 0},${v * .86 + 12 | 0},.55)`; c.fill(); } } for (let i = 0; i < 1500; i++) { c.fillStyle = rnd() < .5 ? 'rgba(28,18,12,.35)' : 'rgba(226,206,180,.20)'; c.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 2, 4 + rnd() * 16); } }); barkT.anisotropy = 8; return outdoor(new THREE.MeshStandardMaterial({ map: barkT, bumpMap: barkT, bumpScale: 5, roughness: .96, vertexColors: true }), { snow: .55 }); })());
/** 카드 몇 장을 교차한 다발. 법선을 둥글게 두어 솜사탕처럼 부드럽게 빛을 받는다 */
function tuftGeo(n) { const p = [], nn = [], u = [], ix = []; for (let k = 0; k < n; k++) { const a = k / n * Math.PI + .3, cx = Math.cos(a), cz = Math.sin(a), b = p.length / 3, tl = (k % 2 ? 1 : -1) * .16; for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { p.push(cx * x * .62 - cz * y * tl, y * 1.05 - .12, cz * x * .62 + cx * y * tl); nn.push(cx * x * .55, .35 + y * .75, cz * x * .55); u.push(x * .5 + .5, y); } ix.push(b, b + 1, b + 2, b, b + 2, b + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); return g; }
function limb(P, R, seg, rad, seed, col, flare = 0) {
  const c = new THREE.CatmullRomCurve3(P), len = c.getLength(), p = [], n = [], u = [], k = [], ix = [], fr = c.computeFrenetFrames(seg, false), a = V(), d = V();
  for (let i = 0; i <= seg; i++) { const t = i / seg; c.getPointAt(t, a); for (let j = 0; j <= rad; j++) { const w = j / rad * 6.2832, lob = flare ? flare * Math.exp(-t * 15) * (.55 + .9 * Math.abs(Math.sin(w * 2.5 + seed)) ** 2) : 0, r = R(t) * (1 + .13 * (noise(Math.cos(w) * 1.6 + seed * 3 + 20, Math.sin(w) * 1.6 + t * len * 2.2 + 20) - .5) * 2 + lob); d.copy(fr.normals[i]).multiplyScalar(Math.cos(w)).addScaledVector(fr.binormals[i], Math.sin(w)); p.push(a.x + d.x * r, a.y + d.y * r * (flare && t < .1 ? .8 : 1), a.z + d.z * r); n.push(d.x, d.y, d.z); u.push(j / rad * Math.max(1, Math.round(R(.3) * 9)), t * len * .85); const q = col(t); k.push(...q); if (i < seg && j < rad) { const b = i * (rad + 1) + j; ix.push(b, b + 1, b + rad + 1, b + 1, b + rad + 2, b + rad + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(k, 3)); g.setIndex(ix); return g;
}
/** 소나무 한 그루의 뼈대와 솔잎 자리. h 키, lean 기우는 정도와 방향, dens 솔잎의 촘촘함 */
export function pineShape(h, lean, seed, dens = 1) {
  const wood = [], tuft = [], S = (k) => noise(seed * 7.3 + k * 3.1 + 11, k * 1.7 + seed + 5), low = [.78, .70, .62], red = [1.02, .66, .46], mixc = (t) => low.map((v, i) => v + (red[i] - v) * Math.min(1, Math.max(0, t * 1.7 - .35)));
  // 줄기: 크게 휘었다가 되돌아오는 S자
  const wob = (.075 + S(1) * .05) * h, at = (t) => V(lean * h * (.20 * Math.sin(t * 2.5) + .05 * t) + wob * Math.sin(t * 6.1 + seed) * t * (1.15 - t * .5), h * (t - .035 * Math.sin(t * 6.3)), wob * .8 * Math.cos(t * 4.7 + seed * 2) * t), R = (t) => h * (.034 * (1.12 - t) ** .85 + .004);
  wood.push(limb([-.035, .08, .2, .33, .46, .58, .70, .81, .91, 1].map(at), R, dens > .6 ? 44 : 16, dens > .6 ? 16 : 8, seed, mixc, 1.05));
  const puff = (c, r, k) => { const n = Math.max(4, Math.round(17 * dens)), sun = .72 + .28 * k; for (let i = 0; i < n; i++) { const a = i * 2.39996 + S(i) * 3, q = Math.sqrt((i + .35) / n), up = Math.sqrt(Math.max(0, 1 - q * q)), s = h * (.052 + rnd() * .020) * (dens > .6 ? 1 : 1.55), l = (.50 + .50 * up) * sun * (.84 + rnd() * .32); tuft.push([c.x + Math.cos(a) * q * r, c.y + up * r * .40 - r * .10, c.z + Math.sin(a) * q * r, s, s * (.92 + rnd() * .3), s, a, q * 1.02 + (rnd() - .5) * .3, 0, new THREE.Color(l * .74, l * .84, l * .62)]); } };
  const N = 9; for (let k = 0; k < N; k++) {
    const f = k / (N - 1), t = .40 + f * .55, o = at(t), a = k * 2.55 + seed * 2.1, L = h * (.36 * (1 - f) ** .8 + .13) * (.82 + S(k + 20) * .5), dx = Math.cos(a), dz = Math.sin(a), sx = -dz, sz = dx, w = (S(k + 40) - .5) * L * .5, r0 = R(t) * .52, up = h * (.015 + .05 * f);
    const P = [o, V(o.x + dx * L * .24 + sx * w * .5, o.y + up * 1.3, o.z + dz * L * .24 + sz * w * .5), V(o.x + dx * L * .55 + sx * w, o.y + up * .5, o.z + dz * L * .55 + sz * w), V(o.x + dx * L * .80 + sx * w * .5, o.y + up * .9, o.z + dz * L * .80 + sz * w * .5), V(o.x + dx * L, o.y + up * 1.5, o.z + dz * L)];
    wood.push(limb(P, (q) => r0 * (1 - q * .72) + h * .0022, dens > .6 ? 18 : 6, dens > .6 ? 8 : 4, seed + k, () => mixc(.55 + f * .4))); const c = new THREE.CatmullRomCurve3(P);
    // 잔가지마다 솔잎 다발 한 무더기
    const m = 5 + Math.round((1 - f) * 3); for (let j = 0; j < m; j++) { const q = .46 + .54 * (j + .5) / m, b = c.getPoint(q), sd = j % 2 ? 1 : -1, ln = L * (.10 + .16 * S(k * 5 + j)) * (j === m - 1 ? .2 : 1), e = V(b.x + sx * sd * ln + dx * ln * .35, b.y + h * (.020 + .012 * S(j + k)), b.z + sz * sd * ln + dz * ln * .35); if (dens > .6) wood.push(limb([b, V((b.x + e.x) / 2, (b.y + e.y) / 2 - h * .004, (b.z + e.z) / 2), e], (z) => h * .0036 * (1.2 - z * .7), 4, 4, seed, () => [.72, .56, .44])); puff(e, h * (.058 + S(j * 3 + k) * .030), .55 + .45 * f); }
  }
  const T = at(1); for (let j = 0; j < 6; j++) { const a = j * 2.4 + seed, r = j ? h * .075 : 0; puff(V(T.x + Math.cos(a) * r, T.y + h * (.018 - (j ? .012 : 0)), T.z + Math.sin(a) * r), h * .070, 1); }
  return { wood: mergeGeometries(wood), tuft };
}
export const leafMat = (wind = .035) => outdoor(new THREE.MeshStandardMaterial({ map: needles(), alphaTest: .34, side: THREE.DoubleSide, roughness: .82 }), { wind, snow: .75 });
export const tuftHi = () => (geoHi ||= tuftGeo(4)), tuftLo = () => (geoLo ||= tuftGeo(2));
/** 여러 그루를 한 번에 심는다: [x, y, z, 키, 기울기, 씨앗] */
export function pines(out, list, { near = 14, eye = [0, 0] } = {}) {
  const wood = [], hi = [], lo = []; for (const [x, y, z, h, lean, seed] of list) { const far = Math.hypot(x - eye[0], z - eye[1]) > near * 2, s = pineShape(h, lean, seed, far ? .55 : 1); s.wood.translate(x, y, z); wood.push(s.wood); for (const t of s.tuft) (far ? lo : hi).push([t[0] + x, t[1] + y, t[2] + z, ...t.slice(3)]); }
  const w = new THREE.Mesh(mergeGeometries(wood), bark()); w.castShadow = w.receiveShadow = true; out.add(w); const m = leafMat(); if (hi.length) inst(tuftHi(), m, hi, out, true, 'YXZ'); if (lo.length) inst(tuftLo(), m, lo, out, true, 'YXZ');
}
export { bark as pineBark };
