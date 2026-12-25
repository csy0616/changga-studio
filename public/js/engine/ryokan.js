// 노천탕이 딸린 온천 여관의 겉모습: 옆 장지문과 기둥, 쪽마루, 기와지붕, 뒤쪽 본채와 숲
import * as THREE from 'three';
import { std, mesh, box, rbox, cyl, inst } from './props.js';
import { wood, plaster, draw, rnd } from './textures.js';
import { outdoor } from './materials.js';
import { roof, giwaM } from './giwa.js';

/** 붙박이 장지문 한 짝. 여닫는 문과 같은 창살 */
function pane(p, x, z, ry, W, pm, wd, cedar) { const g = new THREE.Group(), H = 2.44; g.position.set(x, 1.27, z); g.rotation.y = ry; p.add(g); mesh(new THREE.PlaneGeometry(W - .04, H - .04), pm, 0, 0, 0, g); const b = []; for (const s of [-1, 1]) { b.push([s * (W / 2 - .025), 0, 0, .05, H, .040], [0, s * (H / 2 - .025), 0, W, .05, .040]); } const n = Math.max(2, Math.round(W / .38)); for (let k = 1; k < n; k++) b.push([-W / 2 + W * k / n, 0, 0, .014, H, .030]); for (let k = 1; k < 7; k++) b.push([0, -H / 2 + H * k / 7, 0, W, .014, .030]); inst(new THREE.BoxGeometry(1, 1, 1), wd, b, g, true); box(W - .06, .30, .026, cedar, 0, -H / 2 + .19, 0, g); }

/** 방의 겉: 앞쪽 옆이 트여 있던 자리를 장지문으로 막고, 쪽마루와 지붕을 얹는다 */
export function shell(room, { pm, darkW, cedar, WY }) {
  const g = new THREE.Group(); room.add(g); const X = 4.24, plas = plaster('#e4dac4', [2, 1], 12);
  for (const s of [-1, 1]) {
    pane(g, s * 3.64, .46, 0, 1.10, pm, darkW, cedar); for (const z of [.97, 1.92]) pane(g, s * X, z, Math.PI / 2, .93, pm, darkW, cedar);
    box(.15, 3.1, .15, cedar, s * X, 1.3, .42, g); box(.14, .14, 2.1, cedar, s * X, 2.56, 1.42, g); box(.06, .36, 2.0, plas, s * X, 2.80, 1.42, g); box(1.16, .30, .06, plas, s * 3.64, 2.84, .42, g);
    // 바깥벽: 아래는 널, 위는 흰 회벽
    box(.05, .95, 3.3, darkW, s * 4.345, .34, 4.08, g); const st = []; for (let i = 0; i < 12; i++) st.push([s * 4.375, .34, 2.52 + i * .285, .022, .95, .035]); inst(new THREE.BoxGeometry(1, 1, 1), cedar, st, g, true); box(.05, .06, 3.36, cedar, s * 4.37, .84, 4.08, g);
  }
  // 쪽마루: 문 앞에 걸터앉을 만큼, 널 사이로 틈이 보인다
  { const b = [], dm = wood('#8f6846', '#573a26', 9, [1.2, .3], .5); for (let i = 0; i < 4; i++) b.push([0, -.045, .035 - i * .108, 9.0, .036, .098]); inst(new THREE.BoxGeometry(1, 1, 1), dm, b, g, true); box(9.0, .07, .05, darkW, 0, -.10, -.32, g); for (let i = 0; i < 8; i++) { cyl(.045, .05, .20, cedar, -4.2 + i * 1.2, -.19, -.26, g, 10); } }
  // 지붕
  const gw = giwaM(), Y = 2.93, D = 8.0, Z = 2.72, H = 1.72, W = 10.2; roof(g, { y: Y, z: Z, W, D, H, wr: 0, vg: 1, lift: .10, out: .05, pitch: .235, mat: gw, rafters: false });
  const wd = outdoor(std('#5b402c', .7)), rf = []; for (let i = 0; i < 25; i++) rf.push([-4.8 + i * .4, Y + .20, -.72, .05, .07, 1.10, 0, -.20]); inst(new THREE.BoxGeometry(1, 1, 1), wd, rf, g);
  for (const s of [-1, 1]) { const v = new THREE.Shape(); v.moveTo(-D / 2 + .55, 0); v.lineTo(D / 2 - .55, 0); v.lineTo(.0, H - .16); v.closePath(); const m = mesh(new THREE.ShapeGeometry(v), outdoor(plaster('#e9dfca', [1, 1], 10), { snow: 0, side: THREE.DoubleSide }), s * 4.42, Y + .02, Z, g); m.rotation.y = s * Math.PI / 2; rbox(.12, .16, D - .7, .01, wd, s * 4.44, Y + .04, Z, g); rbox(.10, 1.45, .12, .01, wd, s * 4.45, Y + .72, Z, g); rbox(.10, .12, D * .52, .01, wd, s * 4.45, Y + .62, Z, g); const n = [[-1, 1], [1, -1]]; for (const [k] of n) { const L = Math.hypot(D / 2, H), b = rbox(.07, .20, L, .01, wd, s * (W / 2 - .05), Y + H / 2 + .02, Z + k * D / 4, g); b.rotation.x = k * Math.atan2(H, D / 2); } }
  return g;
}

/** 뒤쪽: 불 켜진 2층 본채와 그 집으로 이어지는 지붕 낀 복도 */
export function mainHouse(out, WY) {
  const lit = [], g = new THREE.Group(); g.position.set(5.2, WY + .1, 17.5); g.rotation.y = -.14; out.add(g); const W = 21, D = 8, wd = outdoor(std('#4d3524', .75)), wh = outdoor(plaster('#e6dcc6', [4, 1], 10), { snow: 0 });
  const face = draw(2048, 512, (c, w, h) => { c.fillStyle = '#e4d9c2'; c.fillRect(0, 0, w, h); const n = 14; for (let i = 0; i < n; i++) { const x = i * w / n, k = w / n; c.fillStyle = i % 5 === 3 ? '#c9b48e' : '#fff0cf'; c.fillRect(x + 8, 70, k - 16, h - 190); c.fillStyle = '#4a3323'; c.fillRect(x - 7, 0, 14, h); c.fillRect(x, 52, k, 20); c.fillRect(x, h - 126, k, 16); for (let q = 1; q < 5; q++) c.fillRect(x + q * k / 5 - 2, 70, 4, h - 190); for (let q = 1; q < 6; q++) c.fillRect(x, 70 + q * (h - 190) / 6 - 2, k, 4); c.fillStyle = '#7b5a3e'; c.fillRect(x + 8, h - 110, k - 16, 110); c.fillStyle = 'rgba(40,24,14,.5)'; for (let q = 1; q < 7; q++) c.fillRect(x + 8 + q * (k - 16) / 7, h - 110, 3, 110); } }), em = draw(1024, 256, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); const n = 14; for (let i = 0; i < n; i++) { if (i % 5 === 3 || i % 7 === 5) continue; const x = i * w / n, k = w / n, q = c.createLinearGradient(0, 35, 0, h - 60); q.addColorStop(0, '#ffcf8a'); q.addColorStop(1, '#b8752f'); c.fillStyle = q; c.fillRect(x + 5, 36, k - 10, h - 96); c.fillStyle = 'rgba(30,14,4,.75)'; for (let j = 1; j < 5; j++) c.fillRect(x + j * k / 5 - 1, 35, 2, h - 95); for (let j = 1; j < 6; j++) c.fillRect(x, 35 + j * (h - 95) / 6 - 1, k, 2); } });
  const fm = new THREE.MeshStandardMaterial({ map: face, emissive: '#ffffff', emissiveMap: em, emissiveIntensity: 0, roughness: .9 }); lit.push(fm);
  for (const [y, h, w, d] of [[0, 3.0, W, D], [3.55, 2.7, W - 2.6, D - 1.8]]) { box(w, h, d, wh, 0, y + h / 2, 0, g).castShadow = false; for (const s of [-1, 1]) { const m = mesh(new THREE.PlaneGeometry(w, h), fm, 0, y + h / 2, s * (d / 2 + .02), g, false); m.rotation.y = s < 0 ? Math.PI : 0; } }
  const gw = giwaM(); roof(g, { y: 3.0, W: W + 1.9, D: D + 2.0, H: 1.1, wr: W / 2 - 3, vg: 0, lift: .18, out: .1, pitch: .34, mat: gw, rafters: false }); roof(g, { y: 6.2, W: W - .8, D: D + .4, H: 2.1, wr: W / 2 - 4.4, vg: .5, lift: .25, out: .15, pitch: .34, mat: gw, rafters: false });
  // 난간
  { const r = []; for (let i = 0; i <= 64; i++) r.push([-W / 2 + 1.0 + i * (W - 2) / 64, 4.02, -D / 2 - .15, .035, .62, .035]); r.push([0, 4.34, -D / 2 - .15, W - 1.9, .06, .07], [0, 3.80, -D / 2 - .15, W - 1.9, .05, .06]); inst(new THREE.BoxGeometry(1, 1, 1), wd, r, g); }
  // 복도: 방 오른쪽 뒤에서 본채까지
  { const k = new THREE.Group(); k.position.set(5.0, WY + .1, 10.0); out.add(k); box(1.5, .10, 7.6, wd, 0, .34, 0, k); const p = []; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) p.push([s * .72, 1.35, -3.6 + i * 1.44, .10, 2.5, .10]); for (const s of [-1, 1]) p.push([s * .72, 2.55, 0, .10, .12, 7.7], [s * .72, .98, 0, .05, .06, 7.4]); inst(new THREE.BoxGeometry(1, 1, 1), wd, p, k, true); roof(k, { y: 2.62, ry: Math.PI / 2, W: 7.9, D: 2.3, H: .62, wr: 0, vg: 1, lift: .05, out: .03, pitch: .22, mat: gw, rafters: false }); }
  return (L) => { for (const m of lit) m.emissiveIntensity = .04 + L * 1.25; };
}

/** 집 뒤와 옆을 두르는 삼나무 숲. 축 처진 가지를 한 장씩 붙여 가장자리가 성글다 */
export function grove(out, WY, inside) {
  const pl = [], tr = [], cols = ['#2c4636', '#35533f', '#253c30', '#3f5d45']; let n = 0; for (let i = 0; i < 500 && n < 58; i++) { const a = rnd() * 6.283, r = 17 + rnd() ** 1.3 * 26, x = Math.sin(a) * r, z = 4 + Math.cos(a) * r; if (z < 1 || inside(x, z)) continue; n++; const h = 7.5 + rnd() * 6.5, y = WY - .1, wd = .80 + rnd() * .5, B = 92, gap = rnd() * 6; tr.push([x, y + h * .46, z, h * .014, h * .92, h * .014]);
    for (let k = 0; k < B; k++) { const t = (k + rnd() * .8) / B, q = .16 + .84 * t, L = (h * .185 * (1 - t) ** .72 + .16) * wd * (.72 + rnd() * .5) * (1 - .22 * Math.max(0, Math.sin(t * 9 + gap))), c = cols[(k * 7 + n) % 4]; pl.push([x, y + h * q, z, L, L * (.8 + rnd() * .5), L * 1.25, k * 2.4 + rnd() * .7, .10 + (1 - t) * .22 + rnd() * .2, (rnd() - .5) * .3, c]); } pl.push([x, y + h * .985, z, .16, .5, .5, 0, -1.4, 0, cols[1]]); }
  // 가지 한 장: 끝으로 갈수록 처지고 양옆이 깃처럼 갈라진다
  const p = [], ix = [], S = 6; for (let i = 0; i <= S; i++) { const u = i / S, w = .34 * Math.sin(Math.min(1, u * 1.35 + .16) * 1.75) * (1 - u * .55) + .01, y = -.34 * u * u; p.push(0, y + .05 * (1 - u), u, -w, y - .10 * w, u + .15 * (1 - u), w, y - .10 * w, u + .15 * (1 - u)); if (i) { const o = (i - 1) * 3; ix.push(o, o + 3, o + 1, o, o + 2, o + 3); } }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(p.filter((_, i) => i % 3 !== 1), 2)); q.setIndex(ix); q.computeVertexNormals();
  inst(q, outdoor(std('#ffffff', .95, 0, { side: THREE.DoubleSide }), { snow: 1, wind: .015, fx: 'diffuseColor.rgb*=.55+.85*vn(vWp.xz*3.+vWp.y*5.);' }), pl, out); inst(new THREE.CylinderGeometry(.35, 1, 1, 8), outdoor(std('#54402f', .95)), tr, out);
}
