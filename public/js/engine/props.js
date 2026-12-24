// 여러 공간이 같이 쓰는 소품과 모델링 도우미
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { wood, fabric, draw, rnd } from './textures.js';
import { outdoor, glassMaterial } from './materials.js';
import { makeSteam } from './weather.js';
import { U } from './glsl.js';

export const std = (color, roughness = .6, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
export const M = {
  black: std('#17181a', .45, .6), steel: std('#c9ccd0', .22, 1), brass: std('#c39a58', .3, 1), white: std('#eeeae2', .55),
  ceramic: new THREE.MeshPhysicalMaterial({ color: '#ece5d8', roughness: .35, clearcoat: .6, clearcoatRoughness: .25 }),
};
export function mesh(geo, mat, x = 0, y = 0, z = 0, parent, shadow = true) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = shadow; parent?.add(m); return m;
}
export const box = (w, h, d, mat, x, y, z, p, s) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, p, s);
export const rbox = (w, h, d, r, mat, x, y, z, p, s) => mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2, h / 2, d / 2) * .98), mat, x, y, z, p, s);
export const cyl = (r1, r2, h, mat, x, y, z, p, seg = 28) => mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat, x, y, z, p);
export const ball = (r, mat, x, y, z, p, s = 24) => mesh(new THREE.SphereGeometry(r, s, Math.ceil(s * .7)), mat, x, y, z, p);
export const lathe = (pts, mat, x, y, z, p, seg = 40) => mesh(new THREE.LatheGeometry(pts.map((a) => new THREE.Vector2(...a)), seg), mat, x, y, z, p);
export const tube = (pts, r, mat, p, seg = 40) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((a) => new THREE.Vector3(...a))), seg, r, 8), mat, 0, 0, 0, p);
export function inst(geo, mat, list, parent, shadow = false) { // list: [x,y,z, sx,sy,sz, ry, rx, rz, color]
  const m = new THREE.InstancedMesh(geo, mat, list.length); const o = new THREE.Object3D();
  list.forEach((a, i) => { o.position.set(a[0], a[1], a[2]); o.scale.set(a[3] ?? 1, a[4] ?? a[3] ?? 1, a[5] ?? a[3] ?? 1); o.rotation.set(a[7] || 0, a[6] || 0, a[8] || 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (a[9]) m.setColorAt(i, new THREE.Color(a[9])); });
  m.castShadow = m.receiveShadow = shadow; m.frustumCulled = false; parent?.add(m); return m;
}

export function mug(color, parent, x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  const mat = new THREE.MeshPhysicalMaterial({ color, roughness: .42, clearcoat: .5, clearcoatRoughness: .3, side: THREE.DoubleSide });
  lathe([[0, 0], [.034, 0], [.039, .006], [.041, .03], [.042, .09], [.0405, .092], [.038, .088], [.037, .02], [0, .012]], mat, 0, 0, 0, g);
  const h = mesh(new THREE.TorusGeometry(.024, .0055, 10, 24, Math.PI * 1.15), mat, .040, .048, 0, g); h.rotation.z = -Math.PI * .57;
  const liquid = mesh(new THREE.CircleGeometry(.038, 28), std('#3a2114', .12), 0, .078, 0, g, false); liquid.rotation.x = -Math.PI / 2;
  g.add(makeSteam({ count: 9, area: [.03, .03], height: .24, size: .085, speed: .22, alpha: .2, origin: [0, .085, 0] }));
  return g;
}
export function books(parent, x, y, z, ry, cols) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); let h = 0;
  cols.forEach(([c, t, w = .21, d = .15], i) => {
    const b = new THREE.Group(); b.position.y = h + t / 2; b.rotation.y = (rnd() - .5) * .25; g.add(b);
    rbox(w, t, d, .003, std(c, .7), 0, 0, 0, b); box(w * .98, t * .74, d * .96, std('#efe8d8', .95), .004, 0, .004, b); h += t;
  });
  return g;
}
const rrect = (w, h, r) => { const s = new THREE.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s; };
/** 모서리가 둥근 납작한 판. 윗면 UV는 0~1로 편다 */
const slab = (w, d, t, r, bev = .0008) => { const g = new THREE.ExtrudeGeometry(rrect(w - bev * 2, d - bev * 2, r), { depth: Math.max(.0001, t - bev * 2), bevelSize: bev, bevelThickness: bev, bevelSegments: 3, curveSegments: 10 }), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / d + .5); return g.rotateX(-Math.PI / 2).translate(0, bev, 0); };
const face = (w, h, r) => { const g = new THREE.ShapeGeometry(rrect(w, h, r), 10), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g; };
/** 펼친 공책: 부풀어 오른 책장, 손글씨와 형광펜, 가름끈, 만년필 */
export function openBook(parent, x, y, z, ry, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y + .002, z); g.rotation.y = ry; g.scale.setScalar(s); parent.add(g);
  const page = (sd) => draw(1024, 1400, (c, w, h) => { let q0 = sd > 0 ? 71 : 13; const R = () => { q0 = (q0 * 16807) % 2147483647; return q0 / 2147483647; }; c.fillStyle = '#f6f1e5'; c.fillRect(0, 0, w, h); const gr = c.createLinearGradient(sd > 0 ? 0 : w, 0, sd > 0 ? 150 : w - 150, 0); gr.addColorStop(0, 'rgba(90,70,45,.34)'); gr.addColorStop(1, 'rgba(90,70,45,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(110,125,140,.42)'; for (let i = 110; i < h - 50; i += 44) for (let k = 60; k < w - 40; k += 44) c.fillRect(k, i, 3.4, 3.4);
    const line = (X, Y, len, col = 'rgba(38,46,72,.86)', sz = 1) => { c.strokeStyle = col; c.lineWidth = 3.6 * sz; c.lineCap = 'round'; c.lineJoin = 'round'; let q = X; while (q < X + len) { const n = 2 + R() * 3 | 0; for (let k = 0; k < n; k++) { const a = q, b = Y - 4, t = R(); c.beginPath(); if (t < .35) { c.moveTo(a, b - 22 * sz); c.lineTo(a + 14 * sz, b - 22 * sz); c.lineTo(a + 11 * sz, b - 8 * sz); c.moveTo(a + 20 * sz, b - 26 * sz); c.lineTo(a + 20 * sz, b); } else if (t < .7) { c.arc(a + 8 * sz, b - 16 * sz, 7 * sz, 0, 6.3); c.moveTo(a + 20 * sz, b - 27 * sz); c.lineTo(a + 20 * sz, b + 1); c.moveTo(a + 20 * sz, b - 14 * sz); c.lineTo(a + 26 * sz, b - 14 * sz); } else { c.moveTo(a + 9 * sz, b - 26 * sz); c.lineTo(a, b - 12 * sz); c.moveTo(a + 9 * sz, b - 26 * sz); c.lineTo(a + 19 * sz, b - 12 * sz); c.moveTo(a - 1, b - 4); c.lineTo(a + 22 * sz, b - 5); } c.stroke(); q += 31 * sz; } q += 17 * sz; } };
    if (sd < 0) { c.fillStyle = 'rgba(255,214,92,.55)'; c.fillRect(70, 120, 440, 46); line(80, 160, 400, 'rgba(38,46,72,.92)', 1.25); for (let i = 0; i < 7; i++) line(80, 254 + i * 88, 520 + R() * 300); c.fillStyle = 'rgba(150,214,190,.5)'; c.fillRect(74, 574, 520, 38); for (let i = 0; i < 4; i++) { c.strokeStyle = 'rgba(38,46,72,.8)'; c.lineWidth = 4; c.strokeRect(84, 920 + i * 88, 28, 28); if (i < 2) { c.strokeStyle = '#d2553f'; c.beginPath(); c.moveTo(88, 934 + i * 88); c.lineTo(98, 946 + i * 88); c.lineTo(122, 912 + i * 88); c.stroke(); } line(140, 950 + i * 88, 340 + R() * 260); } }
    else { for (let i = 0; i < 5; i++) line(90, 166 + i * 88, 460 + R() * 330); c.save(); c.translate(500, 800); c.strokeStyle = 'rgba(38,46,72,.85)'; c.lineWidth = 5; c.strokeRect(-250, -180, 500, 330); c.beginPath(); c.moveTo(0, -180); c.lineTo(0, 150); c.moveTo(-250, 60); c.quadraticCurveTo(-120, 20, 0, 58); c.quadraticCurveTo(130, 90, 250, 40); c.stroke(); c.fillStyle = 'rgba(255,178,92,.7)'; c.beginPath(); c.arc(110, -70, 46, 0, 7); c.fill(); c.fillStyle = 'rgba(116,176,196,.45)'; c.fillRect(-246, 70, 492, 76); c.restore(); for (let i = 0; i < 2; i++) line(90, 1070 + i * 88, 380 + R() * 200); } });
  const W = .152, D = .214, pg = new THREE.MeshStandardMaterial({ color: '#efe8d8', roughness: .95 }), cv = std('#2f4640', .62); mesh(slab(W * 2 + .012, D + .010, .003, .005), cv, 0, 0, 0, g); mesh(slab(.014, D + .010, .004, .002), cv, 0, 0, 0, g);
  const bulge = (u) => .0035 + .0125 * Math.pow(Math.sin(Math.min(1, u * 1.05 + .02) * Math.PI), .62) * (1 - .42 * u);
  for (const sd of [-1, 1]) {
    const n = 26, P = [], T = [], I = []; for (let i = 0; i <= n; i++) for (const e of [-1, 1]) { const u = i / n; P.push(sd * u * W, bulge(u), e * D / 2); T.push(sd > 0 ? u : 1 - u, e < 0 ? 1 : 0); if (i < n && e < 0) { const q = i * 2; sd > 0 ? I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2) : I.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
    const top = new THREE.BufferGeometry(); top.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); top.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); top.setIndex(I); top.computeVertexNormals(); mesh(top, new THREE.MeshStandardMaterial({ map: page(sd), roughness: .94, side: THREE.DoubleSide }), 0, .0022, 0, g);
    const sh = new THREE.Shape(); sh.moveTo(0, .002); for (let i = 0; i <= n; i++) sh.lineTo(sd * i / n * (W - .001), bulge(i / n) + .0016); sh.lineTo(sd * (W + .001), .002); const blk = new THREE.ExtrudeGeometry(sh, { depth: D - .002, bevelEnabled: false }); mesh(blk, pg, 0, 0, -D / 2 + .001, g); const ln = []; for (let k = 1; k < 5; k++) ln.push([sd * (W + .0008), .002 + k * .0018, 0, .0006, .0003, D - .004]); inst(new THREE.BoxGeometry(1, 1, 1), std('#c9bfa9', 1), ln, g);
  }
  tube([[.004, .014, -D / 2 + .01], [.012, .012, .02], [.010, .013, D / 2 - .004], [.013, .0035, D / 2 + .016], [.022, .001, D / 2 + .034]], .0011, std('#b2493c', .8), g, 30);
  const pen = new THREE.Group(); pen.position.set(.105, .0225, .030); pen.rotation.set(0, .62, 0); g.add(pen); const lac = new THREE.MeshPhysicalMaterial({ color: '#1c2f3a', roughness: .16, clearcoat: 1, clearcoatRoughness: .05 }), body = lathe([[0, 0], [.0030, .001], [.0046, .008], [.0056, .035], [.0058, .060], [.0052, .062], [.0050, .076], [.0042, .088], [0, .089]], lac, 0, 0, 0, pen, 24); body.rotation.z = Math.PI / 2; body.position.x = .058; for (const q of [-.0035, -.018]) { const r = mesh(new THREE.TorusGeometry(.0056, .0006, 8, 24), M.brass, q, 0, 0, pen); r.rotation.y = Math.PI / 2; } const nib = mesh(new THREE.ConeGeometry(.0036, .021, 14), M.brass, -.041, -.0008, 0, pen); nib.rotation.z = Math.PI / 2; nib.scale.z = .45;
  const cap = lathe([[0, 0], [.0040, .001], [.0062, .008], [.0066, .056], [.0064, .058], [.0056, .058]], lac, .188, .0066, .066, g, 24); cap.rotation.set(0, .5, Math.PI / 2, 'YXZ'); const clip = mesh(new THREE.BoxGeometry(.0018, .036, .0022), M.brass, .0068, .028, 0, cap); void clip; const cr = mesh(new THREE.TorusGeometry(.0066, .0007, 8, 24), M.brass, 0, .054, 0, cap); cr.rotation.x = Math.PI / 2;
  return g;
}
const KEYS = [[['esc', 1.5], ...'F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12'.split(' ').map((k) => [k, 1]), ['', 1]], [...'` 1 2 3 4 5 6 7 8 9 0 - ='.split(' ').map((k) => [k, 1]), ['delete', 1.5]], [['tab', 1.5], ...['Q ㅂ', 'W ㅈ', 'E ㄷ', 'R ㄱ', 'T ㅅ', 'Y ㅛ', 'U ㅕ', 'I ㅑ', 'O ㅐ', 'P ㅔ', '[', ']', '\\'].map((k) => [k, 1])], [['caps', 1.8], ...['A ㅁ', 'S ㄴ', 'D ㅇ', 'F ㄹ', 'G ㅎ', 'H ㅗ', 'J ㅓ', 'K ㅏ', 'L ㅣ', ';', "'"].map((k) => [k, 1]), ['enter', 1.7]], [['shift', 2.3], ...['Z ㅋ', 'X ㅌ', 'C ㅊ', 'V ㅍ', 'B ㅠ', 'N ㅜ', 'M ㅡ', ',', '.', '/'].map((k) => [k, 1]), ['shift', 2.2]], [['fn', 1], ['ctrl', 1], ['opt', 1], ['cmd', 1.25], ['', 5.05], ['cmd', 1.25], ['한/영', 1], ['‹', 1], ['⌃', 1], ['›', .95]]];
/** 화면에 실제 타이머가 비치는 노트북: 알루미늄 통몸체, 한글 자판, 스피커 타공, 유리 화면 */
export function laptop(parent, x, y, z, ry, screenTex, s = 1, { mat = '#46544d', matW = .98, matD = .40, ox = .235, oz = .10 } = {}) {
  if (mat) { const f = fabric(mat, [16, 7]); f.roughness = .96; mesh(slab(matW * s, matD * s, .0024, .018, .0009), f, x + ox * s, y, z + oz * s, parent); const rim = std('#2c332f', .9), st = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rrect((matW - .016) * s, (matD - .016) * s, .014).getPoints(24).map((p) => new THREE.Vector3(p.x, 0, p.y)), true), 220, .0007, 5); mesh(st, rim, x + ox * s, y + .0026, z + oz * s, parent, false); }
  const g = new THREE.Group(); g.position.set(x, y + (mat ? .0024 : 0), z); g.rotation.y = ry; g.scale.setScalar(s); parent.add(g);
  const W = .312, D = .221, al = new THREE.MeshPhysicalMaterial({ color: '#b4b7bb', roughness: .40, metalness: .92, envMapIntensity: 1.25 }), blk = std('#0c0d0f', .55), H = .0125;
  for (const a of [-1, 1]) for (const b of [-1, 1]) cyl(.007, .007, .002, std('#1a1a1a', .9), a * .135, .001, b * .090, g, 16);
  mesh(slab(W, D, .0108, .0125, .0016), al, 0, .0016, 0, g);
  // 상판: 자판 자리와 스피커 타공을 한 장의 그림으로 붙인다
  const kw = .2745, kd = .1085, kz = -.0375, deck = draw(2048, 1450, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#17181a'; const px = w / W; for (const sd of [-1, 1]) for (let r = 0; r < 66; r++) for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(w / 2 + sd * (.1445 + k * .0018 - .0008) * px, h / 2 + (kz - kd / 2 + .003 + r * .00158) * px, 2.3, 0, 7); c.fill(); } }); const dm = new THREE.MeshStandardMaterial({ map: deck, alphaTest: .5, roughness: .8 }), dp = mesh(new THREE.PlaneGeometry(W, W * 1450 / 2048), dm, 0, H + .00005, 0, g, false); dp.rotation.x = -Math.PI / 2; dp.receiveShadow = true;
  const well = mesh(face(kw, kd, .004), blk, 0, H + .0001, kz, g, false); well.rotation.x = -Math.PI / 2;
  // 자판: 줄마다 폭이 다른 키 78개. 글자는 한 장의 캔버스에서 잘라 쓴다
  const at = draw(2048, 1024, (c, w, h) => { c.fillStyle = '#1b1c1f'; c.fillRect(0, 0, w, h); c.fillStyle = '#e4e6ea'; c.textBaseline = 'middle'; c.textAlign = 'center'; KEYS.forEach((r, j) => { let q = 0; const sum = r.reduce((a, b) => a + b[1], 0); r.forEach(([k, u]) => { const X = q / sum * w, U1 = u / sum * w, Y = j * h / 6; c.save(); c.translate(X + U1 / 2, Y + h / 12); if (k.includes(' ')) { const [a, b] = k.split(' '); c.font = '600 58px sans-serif'; c.fillText(a, -26, -16); c.font = '500 46px "Malgun Gothic",sans-serif'; c.fillText(b, 30, 24); } else { c.font = `500 ${k.length > 1 ? 34 : 60}px "Malgun Gothic",sans-serif`; c.fillText(k, 0, 0); } c.restore(); q += u; }); }); });
  const KG = []; KEYS.forEach((r, j) => { const sum = r.reduce((a, b) => a + b[1], 0), gap = .0022, rh = j ? .0178 : .0105, zz = kz - kd / 2 + .002 + (j ? .0125 + (j - 1) * .0188 + .0089 : .00525); let q = 0; r.forEach(([, u]) => { const w = u / sum * (kw - .003) - gap, X = -(kw - .003) / 2 + (q + u / 2) / sum * (kw - .003), k = new RoundedBoxGeometry(w, .0016, rh - gap * .6, 2, .0007), p = k.attributes.position, uv = k.attributes.uv, n = k.attributes.normal; for (let i = 0; i < p.count; i++) { const on = n.getY(i) > .6 ? 1 : .02; uv.setXY(i, (q + u * (.5 + (p.getX(i) / w) * .96 * on)) / sum, 1 - (j + .5 + p.getZ(i) / rh * .92 * on) / 6); } k.translate(X, H + .0010, zz); KG.push(k); q += u; }); }); mesh(mergeGeometries(KG), new THREE.MeshStandardMaterial({ map: at, roughness: .62, emissive: '#fff3df', emissiveMap: at, emissiveIntensity: .10 }), 0, 0, 0, g);
  // 트랙패드
  const tw = .124, td = .072, tz = .0625, tr = mesh(face(tw + .0012, td + .0012, .0056), std('#5d6064', .6, .5), 0, H + .0001, tz, g, false), tp = mesh(face(tw, td, .005), new THREE.MeshPhysicalMaterial({ color: '#b9bcc0', roughness: .24, metalness: .75, clearcoat: .3 }), 0, H + .0002, tz, g, false); tr.rotation.x = tp.rotation.x = -Math.PI / 2; mesh(slab(.052, .006, .0012, .002, .0004), blk, 0, H - .0009, D / 2 - .0025, g, false);
  for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) mesh(new THREE.BoxGeometry(.0006, .0030, .009), blk, sd * (W / 2 + .0001), .0072, -.075 + i * .017, g, false);
  // 덮개
  const hg = cyl(.0052, .0052, .232, std('#26282b', .5, .6), 0, .0118, -D / 2 + .0062, g, 18); hg.rotation.z = Math.PI / 2;
  const lid = new THREE.Group(); lid.position.set(0, .0125, -D / 2 + .0062); lid.rotation.x = -.30; g.add(lid); const LH = .212, back = slab(W, LH, .0046, .0125, .0014); back.rotateX(Math.PI / 2); mesh(back, al, 0, LH / 2 + .002, 0, lid); mesh(face(W - .0036, LH - .0036, .0112), new THREE.MeshPhysicalMaterial({ color: '#050607', roughness: .10, clearcoat: 1 }), 0, LH / 2 + .002, .00475, lid, false);
  const sw = .2985, sh = sw * .625, sc = mesh(face(sw, sh, .0055), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }), 0, LH / 2 + .0050, .00490, lid, false); sc.material.color.setScalar(.80);
  const gls = mesh(face(W - .004, LH - .004, .011), new THREE.MeshPhysicalMaterial({ color: '#000', transparent: true, opacity: .06, roughness: .06, envMapIntensity: 1.6, depthWrite: false }), 0, LH / 2 + .002, .0052, lid, false); gls.renderOrder = 4; mesh(new THREE.CircleGeometry(.0013, 14), std('#1c2430', .1), 0, LH - .0010, .0050, lid, false);
  // 이어폰 케이스
  const ec = new THREE.Group(); ec.position.set(x + (ox + matW / 2 - .055) * s, y + (mat ? .0024 : 0), z + (oz - matD / 2 + .060) * s); ec.rotation.y = -.35; parent.add(ec); const wp = new THREE.MeshPhysicalMaterial({ color: '#f1efe9', roughness: .18, clearcoat: 1, clearcoatRoughness: .08 }); rbox(.060, .0215, .046, .0105, wp, 0, .0108, 0, ec); box(.0602, .0006, .0462, std('#a9a7a1', .5), 0, .0140, 0, ec, false); cyl(.0011, .0011, .0006, new THREE.MeshBasicMaterial({ color: '#8fe3a6' }), 0, .0095, .0231, ec, 10).rotation.x = Math.PI / 2;
  return g;
}
/** 천 커튼: 주름은 정점 셰이더에서, 창이 열리면 바람에 부푼다 */
export function curtain(w, h, color, folds, open) {
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 1, side: THREE.DoubleSide, transparent: true, opacity: .8, emissive: color, emissiveIntensity: .1 });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uTime: U.uTime, uWind: U.uWind, uOpenC: open });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime,uWind,uOpenC;')
      .replace('#include <beginnormal_vertex>', `float fk=${(folds * Math.PI * 2 / w).toFixed(3)};float ph=position.x*fk+sin(position.x*5.)*.8;
        float drop=pow(1.-uv.y,1.4);float blow=uOpenC*(.3+uWind)*drop;
        float amp=.045+.02*drop;float dz=cos(ph+blow*sin(uTime*1.1))*fk*amp;vec3 objectNormal=normalize(vec3(-dz,0.,1.));`)
      .replace('#include <begin_vertex>', `vec3 transformed=position;transformed.z+=sin(ph+blow*sin(uTime*1.1))*amp
        +blow*(.20+.13*sin(uTime*.8+position.x*1.5)+.05*sin(uTime*2.1+uv.y*5.));
        transformed.x+=blow*.10*sin(uTime*.6+uv.y*2.)+drop*sin(uTime*.4+position.x)*.008;`);
  };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, Math.round(folds * 12), 22), mat); m.castShadow = false; m.receiveShadow = true; m.renderOrder = 3; return m;
}
/** 창틀 단면: 바깥 틀, 단차, 고무 패킹, 유리 누름대까지 겹쳐 만든다 */
function sash(g, w, h, { frame, bar, bead = frame, muntin = [0, 0], depth = .05 }) {
  const gas = M.gasket, iw = w - bar * 2, ih = h - bar * 2;
  for (const s of [-1, 1]) {
    rbox(bar, h, depth, .006, frame, s * (w / 2 - bar / 2), 0, 0, g); rbox(w, bar, depth, .006, frame, 0, s * (h / 2 - bar / 2), 0, g);
    for (const f of [-1, 1]) { rbox(.012, ih + .02, .012, .003, bead, s * (iw / 2 + .002), 0, f * (depth / 2 - .008), g); rbox(iw + .02, .012, .012, .003, bead, 0, s * (ih / 2 + .002), f * (depth / 2 - .008), g); }
    box(.006, ih, .020, gas, s * (iw / 2 - .002), 0, 0, g); box(iw, .006, .020, gas, 0, s * (ih / 2 - .002), 0, g);
    box(.009, ih - .02, .010, M.spacer, s * (iw / 2 - .011), 0, 0, g); box(iw - .02, .009, .010, M.spacer, 0, s * (ih / 2 - .011), 0, g);
  }
  for (let i = 1; i <= muntin[0]; i++) { const x = -iw / 2 + iw * i / (muntin[0] + 1); rbox(.020, ih, .030, .005, frame, x, 0, 0, g); rbox(.009, ih, .042, .003, bead, x, 0, 0, g); }
  for (let i = 1; i <= muntin[1]; i++) { const y = -ih / 2 + ih * i / (muntin[1] + 1); rbox(iw, .020, .030, .005, frame, 0, y, 0, g); rbox(iw, .009, .042, .003, bead, 0, y, 0, g); }
}
M.gasket = std('#0c0c0d', .85); M.spacer = std('#b9bdc0', .35, .8);
function pullHandle(g, x, y, z, mat) { rbox(.022, .20, .008, .004, mat, x, y, z + .004, g); for (const s of [-1, 1]) cyl(.0055, .0055, .026, mat, x, y + s * .075, z + .019, g, 12).rotation.x = Math.PI / 2; const b = mesh(new THREE.CapsuleGeometry(.0075, .165, 6, 14), mat, x, y, z + .034, g); cyl(.0035, .0035, .004, M.black, x, y - .092, z + .009, g, 10).rotation.x = Math.PI / 2; return b; }
/** 창: 미닫이(slide)와 여닫이(swing). open(0~1)에 따라 움직인다 */
export function slidingWindow({ xs, w, h, y, frame, bar = .045, parent, moving = [], muntin, handle = M.brass, trim, swing = 0, depth = .05 }) {
  const glass = glassMaterial(); const clear = new THREE.MeshPhysicalMaterial({ color: '#dfeef2', transparent: true, opacity: .05, roughness: .02, depthWrite: false, envMapIntensity: 1.1, clearcoat: 1 });
  const panes = [], x0 = Math.min(...xs) - w / 2, x1 = Math.max(...xs) + w / 2, W = x1 - x0, cx = (x0 + x1) / 2, F = trim || frame;
  // 고정 틀: 위아래 레일 홈, 옆 기둥, 물끊기 턱
  const fr = new THREE.Group(); fr.position.set(cx, y, 0); parent.add(fr);
  for (const s of [-1, 1]) { rbox(.07, h + .16, .20, .008, F, s * (W / 2 + .034), 0, .02, fr); rbox(.022, h + .1, .23, .005, F, s * (W / 2 + .004), 0, .02, fr); rbox(W + .14, .07, .20, .008, F, 0, s * (h / 2 + .042), .02, fr); for (const z of [-.04, .026, .092]) rbox(W, .014, .009, .003, M.steel, 0, s * (h / 2 + .004), z, fr); }
  xs.forEach((x, i) => {
    const mv = moving.find((m) => m[0] === i), g = new THREE.Group(), leaf = new THREE.Group(); g.position.set(x, y, mv && !swing ? .062 : 0); parent.add(g); g.add(leaf);
    if (swing && mv) { g.position.x = x - mv[1] * w / 2 * -1; leaf.position.x = mv[1] * -w / 2; }
    sash(leaf, w, h, { frame, bar, muntin, depth });
    if (mv) { pullHandle(leaf, (mv[1] > 0 ? -1 : 1) * (w / 2 - bar / 2), -.12, depth / 2, handle); if (swing) for (const q of [-.36, 0, .36]) cyl(.009, .009, .075, handle, mv[1] * (w / 2 - .004), h * q, depth / 2 + .004, leaf, 12); }
    const pl = new THREE.PlaneGeometry(w - bar * 2, h - bar * 2); const wet = mesh(pl, glass, 0, 0, .004, leaf, false); wet.renderOrder = 1; const dry = mesh(pl, clear, 0, 0, 0, leaf, false); dry.renderOrder = 2;
    panes.push({ g, x, wet, dry, mv });
  });
  return { glass, panes, set(open, wet, fog, quality, frost = 0) {
    glass.userData.wet.value = wet; glass.userData.fog.value = fog; glass.userData.frost.value = frost; const on = quality > 0 && (wet > .02 || fog > .02 || frost > .02);
    panes.forEach((p) => { p.wet.visible = on; if (p.mv) { if (swing) p.g.rotation.y = p.mv[1] * swing * open; else p.g.position.x = p.x + p.mv[1] * open; } });
  } };
}
/** 알전구 줄. 색 목록을 주면 크리스마스 조명이 된다 */
export function bulbs(parent, pts, n, cols, size = .014, sag = .08) {
  const v = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; for (let k = 0; k < 9; k++) { const t = k / 9; v.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t]); } } v.push(pts.at(-1));
  tube(v, .0025, std('#20261f', .9), parent, 160);
  const curve = new THREE.CatmullRomCurve3(v.map((a) => new THREE.Vector3(...a)));
  const list = curve.getSpacedPoints(n - 1).map((p, i) => [p.x, p.y - size, p.z, size, size * 1.35, size, 0, 0, 0, cols[i % cols.length]]);
  const mat = new THREE.MeshBasicMaterial({ color: '#fff' });
  mat.onBeforeCompile = (s) => { s.uniforms.uTime = U.uTime; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vTw;uniform float uTime;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTw=1.+.45*sin(uTime*1.6+instanceMatrix[3].x*9.+instanceMatrix[3].y*13.);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTw;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=vTw*1.7;'); };
  return inst(new THREE.SphereGeometry(1, 10, 8), mat, list, parent);
}
export function xmasTree(parent, x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  const nd = []; for (let i = 0; i < 2600; i++) { const t = Math.pow(rnd(), .72); const h = 1.55 * (1 - t) + .22; const a = rnd() * 6.283; const lay = .86 + .14 * Math.sin(h * 26); const r = t * .52 * lay * (.55 + .45 * rnd()); nd.push([Math.cos(a) * r, h - r * .16, Math.sin(a) * r, .011, .14, .011, -a, 0, -1.15 - rnd() * .5, ['#1f4a33', '#2a5c3d', '#183b2a'][i % 3]]); }
  inst(new THREE.ConeGeometry(1, 1, 4), std('#fff', .85), nd, g, true);
  cyl(.03, .045, .3, std('#4b3423', .9), 0, .12, 0, g); lathe([[0, 0], [.13, 0], [.16, .16], [.145, .17], [0, .15]], fabric('#b9a583', [3, 1]), 0, -.02, 0, g);
  const orn = [], li = []; for (let i = 0; i < 90; i++) { const h = .3 + (i / 90) * 1.35; const r = (1.77 - h) / 1.55 * .52 * .93; const a = i * 2.4; if (i % 3 === 0) orn.push([Math.cos(a) * r, h - .05, Math.sin(a) * r, .026, .026, .026, 0, 0, 0, ['#a5332f', '#d9b36a', '#efe6d6'][i % 9 / 3 | 0]]); else li.push([Math.cos(a) * r, h, Math.sin(a) * r, .0085, .0085, .0085]); }
  inst(new THREE.SphereGeometry(1, 16, 12), std('#fff', .25, .35), orn, g, true); inst(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd59a').multiplyScalar(2.2) }), li, g);
  const st = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .028 : .07, a = i * Math.PI / 5 + Math.PI / 2; st[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  mesh(new THREE.ExtrudeGeometry(st, { depth: .012, bevelEnabled: false }), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd27a').multiplyScalar(1.5) }), 0, 1.84, 0, g);
  const l = new THREE.PointLight('#ffc27a', .5, 2.4, 2); l.position.set(0, .9, .5); g.add(l); return g;
}
/** 잎이 달린 나무 (가로수·단풍) */
export function tree(parent, { x, y, z, h = 6, r = 2, leaves = 2600, cols, leaf = .16, trunk = '#4a3b30' }) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); const bark = outdoor(std(trunk, .95));
  const tips = [], wood3 = [];
  const grow = (p, dir, len, rad, d) => {
    const e = p.clone().addScaledVector(dir, len), mid = p.clone().lerp(e, .5).add(new THREE.Vector3((rnd() - .5) * len * .16, 0, (rnd() - .5) * len * .16));
    wood3.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p, mid, e]), 5, rad, 6));
    if (d === 0) { tips.push(e); return; } if (d < 2) tips.push(e);
    const n = d > 2 ? 4 : 3; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd() * 1.2; grow(e, new THREE.Vector3(Math.cos(a) * .8, .55 + rnd() * .5, Math.sin(a) * .8).normalize(), len * (.55 + rnd() * .16), rad * .58, d - 1); }
  };
  grow(new THREE.Vector3(), new THREE.Vector3((rnd() - .5) * .1, 1, 0).normalize(), h * .42, h * .022, 3);
  mesh(mergeGeometries(wood3), bark, 0, 0, 0, g);
  const L = []; for (let i = 0; i < leaves; i++) { const t = tips[i % tips.length]; const a = rnd() * 6.283, q = Math.pow(rnd(), .5) * r * .42; L.push([t.x + Math.cos(a) * q, t.y + (rnd() - .4) * r * .5, t.z + Math.sin(a) * q, leaf * (.6 + rnd() * .7), leaf * (.6 + rnd() * .7), 1, rnd() * 6.283, (rnd() - .5) * 2.4, rnd() * 3, cols[i % cols.length]]); }
  const lg = new THREE.PlaneGeometry(1, 1, 1, 1); const s = new THREE.Shape(); s.moveTo(0, -.5); s.quadraticCurveTo(.5, 0, 0, .55); s.quadraticCurveTo(-.5, 0, 0, -.5); lg.dispose();
  inst(new THREE.ShapeGeometry(s, 3), outdoor(std('#ffffff', .8, 0, { side: THREE.DoubleSide }), { wind: .10, snow: .8 }), L, g, true); return g;
}
export function rockGeo(seed, detail = 4) {
  const g = new THREE.IcosahedronGeometry(1, detail * 3), p = g.attributes.position, v = new THREE.Vector3(); const n3 = (a, b, c) => Math.sin(a * 1.7 + seed) * Math.cos(b * 2.1 - seed) + Math.sin(c * 1.9 + a * 1.1 + seed * 2) * .7;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let k = 1 + .16 * n3(v.x, v.y, v.z) + .075 * n3(v.x * 3, v.y * 3, v.z * 3) + .028 * n3(v.x * 8, v.y * 8, v.z * 8); v.multiplyScalar(k); v.y = Math.min(v.y, .72 + .05 * n3(v.x * 4, 0, v.z * 4)); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
export { wood };
