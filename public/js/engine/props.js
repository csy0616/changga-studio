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
export function openBook(parent, x, y, z, ry, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); parent.add(g);
  const page = draw(512, 700, (c, w, h) => { c.fillStyle = '#f5f0e3'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(70,90,120,.16)'; for (let i = 90; i < h - 40; i += 34) { c.beginPath(); c.moveTo(40, i); c.lineTo(w - 40, i); c.stroke(); } c.strokeStyle = 'rgba(40,42,60,.72)'; c.lineWidth = 2.4; for (let i = 84; i < 470; i += 34) { let q = 48; c.beginPath(); while (q < 440 - (i % 5) * 34) { c.moveTo(q, i); const n = 10 + Math.random() * 26; for (let k = 0; k < n; k += 4) c.lineTo(q + k, i - Math.random() * 13); q += n + 11; } c.stroke(); } });
  for (const sd of [-1, 1]) {
    const geo = new THREE.PlaneGeometry(.155, .215, 14, 1); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = (p.getX(i) + .0775) / .155; const u = sd > 0 ? t : 1 - t; p.setZ(i, Math.sin(u * Math.PI * .9) * .010 + .004); } geo.computeVertexNormals();
    const m = mesh(geo, new THREE.MeshStandardMaterial({ map: page, roughness: .95, side: THREE.DoubleSide }), sd * .078, .004, 0, g); m.rotation.x = -Math.PI / 2;
  }
  rbox(.325, .006, .226, .003, std('#33443f', .75), 0, .002, 0, g);
  const pen = new THREE.Group(); pen.position.set(.11, .021, .03); pen.rotation.set(0, .65, Math.PI / 2); g.add(pen);
  mesh(new THREE.CylinderGeometry(.0036, .0036, .15, 6), std('#d8a03a', .5), 0, 0, 0, pen); mesh(new THREE.ConeGeometry(.0036, .016, 6), std('#e4c79b', .8), 0, .083, 0, pen); cyl(.0038, .0038, .012, std('#c98989', .8), 0, -.08, 0, pen, 8);
  return g;
}
/** 화면에 실제 타이머가 비치는 노트북 */
export function laptop(parent, x, y, z, ry, screenTex, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); parent.add(g);
  const al = std('#a9abad', .38, .85);
  rbox(.31, .012, .215, .006, al, 0, .008, 0, g);
  const keys = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 13; c++) keys.push([-.126 + c * .021, .0148, -.074 + r * .021, .0172, .002, .0172]);
  inst(new THREE.BoxGeometry(1, 1, 1), std('#1d1e20', .7), keys, g); box(.10, .001, .062, std('#97999b', .4, .7), 0, .0146, .066, g);
  const lid = new THREE.Group(); lid.position.set(0, .013, -.106); lid.rotation.x = -.30; g.add(lid);
  rbox(.31, .206, .007, .006, al, 0, .104, 0, lid); box(.302, .198, .001, std('#08090a', .25), 0, .104, .0038, lid);
  const sc = mesh(new THREE.PlaneGeometry(.288, .180), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }), 0, .106, .0046, lid, false);
  sc.material.color.setScalar(.72); return g;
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
/** 미닫이 창: open(0~1)에 따라 옆 창 위로 겹쳐진다 */
export function slidingWindow({ xs, w, h, y, frame, bar = .045, parent, moving = [] }) {
  const glass = glassMaterial(); const clear = new THREE.MeshPhysicalMaterial({ color: '#dfeef2', transparent: true, opacity: .055, roughness: .03, depthWrite: false, envMapIntensity: .8 });
  const panes = [];
  xs.forEach((x, i) => {
    const mv = moving.find((m) => m[0] === i); const g = new THREE.Group(); g.position.set(x, y, mv ? .05 : 0); parent.add(g);
    box(w, bar, .05, frame, 0, h / 2, 0, g); box(w, bar * 1.3, .05, frame, 0, -h / 2, 0, g); box(bar, h, .05, frame, -w / 2 + bar / 2, 0, 0, g); box(bar, h, .05, frame, w / 2 - bar / 2, 0, 0, g);
    if (mv) box(.014, .16, .03, M.brass, (mv[1] > 0 ? -1 : 1) * (w / 2 - .06), -.1, .04, g);
    const pl = new THREE.PlaneGeometry(w - bar, h - bar);
    const wet = mesh(pl, glass, 0, 0, .003, g, false); wet.renderOrder = 1; const dry = mesh(pl, clear, 0, 0, .0, g, false); dry.renderOrder = 2;
    panes.push({ g, x, wet, dry, mv });
  });
  return { glass, panes, set(open, wet, fog, quality) {
    glass.userData.wet.value = wet; glass.userData.fog.value = fog; const on = quality > 0 && (wet > .02 || fog > .02);
    panes.forEach((p) => { p.wet.visible = on; if (p.mv) p.g.position.x = p.x + p.mv[1] * open; });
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
