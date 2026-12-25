// 라떼 표면: 황금빛 크레마 위에 두툼한 우유 거품으로 띄운 로제타. 마시는 잔과 책상 위 잔이 같은 그림을 쓴다
import * as THREE from 'three';
import { mesh, lathe } from './props.js';

const rand = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
export function latteArt(c, n) {
  const R = rand(4127), H = n / 2, q = c.createRadialGradient(H, H * .96, n * .04, H, H, H); q.addColorStop(0, '#c98d52'); q.addColorStop(.55, '#b97a40'); q.addColorStop(.86, '#a3642e'); q.addColorStop(.95, '#8a4f22'); q.addColorStop(1, '#c79a68'); c.fillStyle = q; c.fillRect(0, 0, n, n);
  // 크레마의 결: 잔을 돌리며 부을 때 생기는 옅은 소용돌이와 고운 기포
  c.lineCap = 'round'; for (let i = 0; i < 150; i++) { const r = H * (.30 + R() * .64), a = R() * 6.28, l = .3 + R() * 1.1; c.strokeStyle = R() < .5 ? `rgba(236,190,128,${.03 + R() * .06})` : `rgba(96,48,16,${.03 + R() * .06})`; c.lineWidth = n * (.004 + R() * .012); c.beginPath(); c.arc(H, H, r, a, a + l); c.stroke(); }
  for (let i = 0; i < 2600; i++) { const a = R() * 6.28, r = H * Math.sqrt(R()), e = r / H; if (R() > .25 + e * .75) continue; c.fillStyle = R() < .6 ? `rgba(248,222,178,${.05 + R() * .16})` : `rgba(88,42,14,${.05 + R() * .13})`; c.beginPath(); c.arc(H + Math.cos(a) * r, H + Math.sin(a) * r, n * (.0006 + R() ** 3 * .0034), 0, 7); c.fill(); }
  // 잎 전체 모양을 따라 흰 거품을 겹겹이 놓는다. 겹 사이로 크레마가 가늘게 비친다
  const s = document.createElement('canvas'); s.width = s.height = n; const g = s.getContext('2d'), k = n / 1000, X = (x) => H + x * k, Y = (y) => H + y * k, N = 10, W = (u) => 330 * Math.sin(Math.min(1, .20 + u * .92) * 2.55) ** .9 * (1 - u * .16);
  for (let i = 0; i < N; i++) { const u = i / (N - 1), w = W(1 - u) * (.97 + R() * .06), y = -205 + u * 420, th = 27 + 15 * u, dr = 74 + 34 * u, sk = (R() - .5) * 8; g.fillStyle = `hsl(${36 + R() * 4},${64 + R() * 8}%,${93 + R() * 3}%)`; g.beginPath(); g.moveTo(X(-w), Y(y - dr + sk)); g.bezierCurveTo(X(-w * .86), Y(y + th * .4), X(-w * .34), Y(y + th * 1.5), X(0), Y(y + th * 1.55)); g.bezierCurveTo(X(w * .34), Y(y + th * 1.5), X(w * .86), Y(y + th * .4), X(w), Y(y - dr - sk)); g.bezierCurveTo(X(w * .98), Y(y - dr * .42), X(w * .46), Y(y - th * .10), X(0), Y(y + th * .10)); g.bezierCurveTo(X(-w * .46), Y(y - th * .10), X(-w * .98), Y(y - dr * .42), X(-w), Y(y - dr + sk)); g.fill(); }
  // 맨 위의 하트와 가운데를 가르는 줄기
  g.fillStyle = '#fbf3e4'; g.beginPath(); g.moveTo(X(0), Y(-168)); g.bezierCurveTo(X(-34), Y(-206), X(-122), Y(-232), X(-112), Y(-300)); g.bezierCurveTo(X(-102), Y(-362), X(-24), Y(-356), X(0), Y(-306)); g.bezierCurveTo(X(24), Y(-356), X(102), Y(-362), X(112), Y(-300)); g.bezierCurveTo(X(122), Y(-232), X(34), Y(-206), X(0), Y(-168)); g.fill();
  g.beginPath(); g.moveTo(X(-9), Y(-250)); g.quadraticCurveTo(X(-5), Y(80), X(-1.5), Y(318)); g.lineTo(X(1.5), Y(318)); g.quadraticCurveTo(X(5), Y(80), X(9), Y(-250)); g.fill();
  c.save(); c.shadowColor = 'rgba(246,216,168,.9)'; c.shadowBlur = n * .011; c.globalAlpha = .97; c.drawImage(s, 0, n * .012); c.restore();
  // 거품이 살짝 도드라져 보이게 가장자리에 옅은 음영
  const m = document.createElement('canvas'); m.width = m.height = n; const z = m.getContext('2d'); z.drawImage(s, 0, n * .012); z.globalCompositeOperation = 'source-in'; z.fillStyle = 'rgba(176,120,66,.34)'; z.fillRect(0, 0, n, n); z.globalCompositeOperation = 'destination-out'; z.filter = `blur(${n * .004}px)`; z.drawImage(s, 0, n * .007); c.drawImage(m, 0, 0);
}

/** 잔 안쪽 벽의 반지름 */
export const cupProf = (y) => .0180 + .0262 * Math.min(1, Math.max(0, (y - .0125) / .045)) ** .62;
/** 두툼한 도자기 라떼 잔. 손잡이는 +x 쪽. dish를 주면 받침까지 */
export function latteCup(parent, { color = '#efe6d8', dish = false } = {}) {
  const g = new THREE.Group(); parent?.add(g); const m = new THREE.MeshPhysicalMaterial({ color, roughness: .30, clearcoat: .55, clearcoatRoughness: .22, side: THREE.DoubleSide }), out = [], inn = [], H = .060, wall = (u) => .0046 - .0020 * u;
  for (let i = 0; i <= 22; i++) { const u = i / 22, y = .0105 + (H - .0105) * u; out.push([cupProf(Math.max(.0125, y)) + wall(u) - .0010 * (1 - u) ** 6, y]); } for (let i = 22; i >= 0; i--) { const u = i / 22, y = .0125 + (H - .0125) * u; inn.push([cupProf(y), y]); }
  const R = out[22][0], r = inn[0][0], lip = []; for (let i = 1; i < 8; i++) { const a = i / 8 * Math.PI; lip.push([(R + r) / 2 + Math.cos(a) * (R - r) / 2, H + Math.sin(a) * .0013]); }
  const foot = [[0, .0056], [.0150, .0056], [.0160, .0050], [.0166, .0034], [.0174, .0030], [.0196, .0030], [.0203, .0037], [.0205, .0056], [.0211, .0082], [.0220, .0096]]; const c = lathe([...foot, ...out, ...lip, ...inn, [.010, .0121], [0, .0120]], m, 0, 0, 0, g, 96); c.castShadow = c.receiveShadow = true;
  // 손잡이: 위는 납작하게 눌러 엄지를 얹고, 아래로 갈수록 가늘어지는 귀 모양
  { const cv = new THREE.CatmullRomCurve3([[.0425, .0490], [.0500, .0512], [.0600, .0500], [.0672, .0420], [.0650, .0315], [.0555, .0245], [.0440, .0225], [.0355, .0232]].map(([x, y]) => new THREE.Vector3(x, y, 0))), nu = 64, nv = 20, p = [], ix = [], T = new THREE.Vector3(), N = new THREE.Vector3(), q = new THREE.Vector3(); for (let i = 0; i <= nu; i++) { const u = i / nu; cv.getPoint(u, q); cv.getTangent(u, T); N.set(-T.y, T.x, 0); const a = .0030 - .0004 * u + .0016 * Math.exp(-((u / .10) ** 2)) + .0012 * Math.exp(-(((1 - u) / .09) ** 2)), b = .0050 - .0010 * u + .0022 * Math.exp(-((u / .10) ** 2)) + .0016 * Math.exp(-(((1 - u) / .09) ** 2)); for (let j = 0; j <= nv; j++) { const k = j / nv * 6.28319, cs = Math.cos(k), sn = Math.sin(k); p.push(q.x + N.x * cs * a, q.y + N.y * cs * a, sn * b); if (i < nu && j < nv) { const o = i * (nv + 1) + j; ix.push(o, o + nv + 1, o + 1, o + 1, o + nv + 1, o + nv + 2); } } } const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); h.setIndex(ix); h.computeVertexNormals(); const o = mesh(h, m, 0, 0, 0, g); o.castShadow = o.receiveShadow = true; }
  if (dish) { const d = lathe([[0, 0], [.028, 0], [.030, .0014], [.046, .0040], [.066, .0098], [.0725, .0128], [.0738, .0140], [.0726, .0148], [.064, .0116], [.045, .0062], [.0235, .0042], [.0222, .0034], [0, .0034]], m, 0, -.0006, 0, g, 96); d.receiveShadow = true; }
  return g;
}
/** 책상에 놓아 둔 한 잔 */
export function latteSet(parent, x, y, z, ry = 0) {
  const g = latteCup(parent, { color: '#ab9c89', dish: true }); g.position.set(x, y + .0006, z); g.rotation.y = ry; g.scale.setScalar(1.12); const c = document.createElement('canvas'); c.width = c.height = 768; latteArt(c.getContext('2d'), 768); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = mesh(new THREE.CircleGeometry(cupProf(.0515) + .0004, 64), new THREE.MeshPhysicalMaterial({ map: t, color: '#b39878', roughness: .62 }), 0, .0515, 0, g, false); m.rotation.x = -Math.PI / 2; m.rotation.z = -.5; m.receiveShadow = true; return g;
}
