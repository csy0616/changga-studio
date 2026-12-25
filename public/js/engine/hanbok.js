// 물가에 앉은 사람이 내려다본 자기 몸: 남녀 누구나 입는 흰 한복. 품이 넉넉한 바지와 저고리, 두 손은 소매 속에 포갠다
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { fabric } from './textures.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mixv = (a, b, t) => a + (b - a) * t;
export const HIP = -.648, SEAT = -.728, KZ = -.345, EDGE = -.275;
export const cotton = () => { const m = fabric('#f6f4ef', [5, 9]); m.side = THREE.DoubleSide; m.bumpScale = .55; m.roughness = .94; return m; };
/** 관을 따라 도는 천. path(u)는 [가운데, 너비 반, 높이 반], fold(u, a)는 주름의 높이 */
function sleeve(nr, na) {
  const g = new THREE.BufferGeometry(), n = (nr + 1) * (na + 1), P = new Float32Array(n * 3), N = new Float32Array(n * 3), uv = new Float32Array(n * 2), ix = []; for (let i = 0; i <= nr; i++) for (let j = 0; j <= na; j++) { const k = i * (na + 1) + j; uv[k * 2] = j / na; uv[k * 2 + 1] = i / nr; if (i < nr && j < na) ix.push(k, k + na + 1, k + 1, k + 1, k + na + 1, k + na + 2); }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix);
  const T = V(0, 0, 0), X = V(0, 0, 0), Y = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0), c = V(0, 0, 0);
  g.lay = (path, fold, floor) => {
    const C = []; for (let i = 0; i <= nr; i++) C.push(path(i / nr));
    for (let i = 0; i <= nr; i++) { const [p, rx, ry] = C[i]; T.copy(C[Math.min(nr, i + 1)][0]).sub(C[Math.max(0, i - 1)][0]).normalize(); X.set(1, 0, 0).addScaledVector(T, -T.x).normalize(); Y.crossVectors(X, T).normalize(); for (let j = 0; j <= na; j++) { const A = j / na * 6.28318, f = fold(i / nr, A), o = (i * (na + 1) + j) * 3; a.copy(p).addScaledVector(X, Math.cos(A) * (rx + f)).addScaledVector(Y, Math.sin(A) * (ry + f)); if (floor) floor(a); P[o] = a.x; P[o + 1] = a.y; P[o + 2] = a.z; } }
    for (let i = 0; i <= nr; i++) for (let j = 0; j <= na; j++) { const at = (q, r) => (q * (na + 1) + ((r + na) % na)) * 3, i0 = at(Math.max(0, i - 1), j), i1 = at(Math.min(nr, i + 1), j), j0 = at(i, j - 1), j1 = at(i, j + 1); a.set(P[i1] - P[i0], P[i1 + 1] - P[i0 + 1], P[i1 + 2] - P[i0 + 2]); b.set(P[j1] - P[j0], P[j1 + 1] - P[j0 + 1], P[j1 + 2] - P[j0 + 2]); c.crossVectors(a, b).normalize(); const o = (i * (na + 1) + j) * 3; N[o] = c.x; N[o + 1] = c.y; N[o + 2] = c.z; }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; return g;
  };
  return g;
}
/** 바지 한 짝. set(무릎, 정강이 방향)을 부를 때마다 엉덩이에서 종아리까지 천이 이어진다 */
export function trouser(s, mat) {
  const g = sleeve(54, 48), o = new THREE.Mesh(g, mat), H = V(s * .084, HIP, .10), K = V(0, 0, 0), D = V(0, 0, 0), A = V(0, 0, 0), B = V(0, 0, 0), p = V(0, 0, 0), L1 = .445, L2 = .112, R = .085; o.castShadow = o.receiveShadow = true; o.frustumCulled = false;
  const Z = .5, len = L1 + L2, path = (u) => {
    const d = u * len, w = u * len > L1 - R && u * len < L1 + R; if (w) { A.copy(H).sub(K).setLength(R).add(K); B.copy(K).addScaledVector(D, R); const t = (d - L1 + R) / (2 * R); p.set(0, 0, 0).addScaledVector(A, (1 - t) ** 2).addScaledVector(K, 2 * t * (1 - t)).addScaledVector(B, t * t); } else if (d < L1) p.copy(H).lerp(K, d / L1); else p.copy(K).addScaledVector(D, d - L1);
    const e = len - d; let r = mixv(.112, .084, S(0, .40, d)); r = mixv(r, .079, S(.40, .55, d)); // 밑단은 걷어 올려 두 번 접었다
    if (e < .046) r = mixv(.0705, .0735, S(0, .010, .046 - e)); if (e < .010) r = mixv(.060, .0715, Math.sqrt(Math.max(0, e / .010))); void Z; const b = Math.exp(-(((d - L1) / .07) ** 2)); return [p.clone(), r * (d < .35 ? 1.06 : 1), r * (1 + b * .04)];
  };
  const q = s * 1.7 + 3, fold = (u, a) => { const d = u * len, e = len - d, k = d - L1, cuff = S(.040, .056, e), up = Math.sin(a); let f = Math.sin(a * 3 + d * 26 + q) * .0034 + Math.sin(a * 5 - d * 41 + q * 2) * .0024 + Math.sin(a * 2 + d * 13 + q * 3) * .0040; f += Math.exp(-((k / .10) ** 2)) * Math.sin(k * 118 + Math.cos(a) * 2.6 + q) * .0040 * (.35 + .65 * Math.max(0, -up)); f += Math.exp(-(((e - .062) / .035) ** 2)) * Math.sin(a * 9 + q + Math.sin(d * 50) * .8) * .0042; return f * cuff + (1 - cuff) * (Math.sin(a * 2 + q) * .0012 + (e > .020 && e < .026 ? -.0022 : 0)); };
  o.set = (k, d) => { K.copy(k); D.copy(d); g.lay(path, fold, (v) => { if (v.z > EDGE - .02) { const y = SEAT + .002; if (v.y < y) v.y = y + (v.y - y) * .04; } }); }; return o;
}
/** 무릎을 덮는 두루마기 자락. 팔이나 몸통은 만들지 않는다: 내려다봤을 때 천과 발만 보이게 */
export function jacket(mat) {
  const G = new THREE.Group(), out = [], ZB = .150, R = .124;
  // 허벅지 두 줄기 위에 얹힌 천: 사이는 느슨하게 처지고, 옆은 돌 위로 흘러내려 퍼진다
  const top = (x, z) => { const c = .086 + Math.max(0, -z) * .035, h = (k) => { const d = (x - k) / R; return Math.abs(d) < 1 ? R * Math.sqrt(1 - d * d) : 0; }, a = h(-c), b = h(c), sag = .104 - .016 * S(0, .28, -z), m = Math.max(a, b), w = Math.abs(x) < c ? Math.max(m, sag + .5 * (m - sag) * S(-.02, .03, m - sag)) : m, fall = S(.150, .262, Math.abs(x)); return mixv(HIP + Math.max(w, Math.abs(x) < .2 ? .060 : 0) + .020, SEAT + .006, fall); };
  const crease = (x, z, q) => { const v = Math.max(0, .12 - z), side = S(.15, .26, Math.abs(x)); return (Math.sin(x * 38 + z * 9 + q) * .0026 + Math.sin(x * 23 - z * 21 + q * 2) * .0030 + Math.sin(z * 58 + Math.cos(x * 17 + q) * 2.2) * .0016) * (.35 + v * 1.9) + side * (Math.sin(z * 44 + q + x * 6) * .5 + .5) * .015; };
  const sheet = (x0, x1, lift, q, len) => { const nx = 132, ny = 72, g = new THREE.PlaneGeometry(1, 1, nx, ny), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, v = .5 - p.getY(i), sl = (1 - v) * .045, x = mixv(x0 + (x0 > -.2 ? sl : 0), x1 - (x1 < .2 ? sl : 0), u), hem = len + .010 * Math.sin(x * 19 + q) - .030 * S(.12, .32, Math.abs(x)), z = ZB - v * hem, e = S(.975, 1, v), rim = Math.max(x0 > -.2 ? S(.030, 0, u) : 0, x1 < .2 ? S(.970, 1, u) : 0); p.setXYZ(i, x, top(x, z) + lift * (1 - .6 * rim) + crease(x, z, q) - e * .011 - rim * .002, z); } { const q = g.index.array; for (let i = 0; i < q.length; i += 3) { const t = q[i]; q[i] = q[i + 1]; q[i + 1] = t; } } g.computeVertexNormals(); out.push(g); };
  sheet(-.335, .335, 0, .7, .446); sheet(-.118, .335, .0065, .7, .418);
  const o = new THREE.Mesh(mergeGeometries(out.map((q) => q.toNonIndexed())), mat); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; G.add(o); return G;
}
