// 한남동 골목이 내려다보이는 2층 카페
import * as THREE from 'three';
import { std, M, mesh, box, rbox, cyl, ball, lathe, tube, inst, mug, books, openBook, laptop, slidingWindow, bulbs, xmasTree, tree } from '../engine/props.js';
import { wood, plaster, fabric, brick, draw, rnd, reseed } from '../engine/textures.js';
import { outdoor } from '../engine/materials.js';
import { makeSteam } from '../engine/weather.js';
import { U } from '../engine/glsl.js';

const G = -1.75;
export function build({ screenTex }) {
  reseed(23);
  const scene = new THREE.Scene(), room = new THREE.Group(), out = new THREE.Group(); scene.add(room, out);
  scene.fog = new THREE.FogExp2(0xffffff, .0021);
  const oak = wood('#c49a68', '#8a5f3a', 0, [1.6, .4], .62), dark = wood('#6e4930', '#38231a', 0, [1, 1], .45), black = std('#1b1b1c', .45, .55);

  // ── 실내 ─────────────────────────────
  box(8, .1, 7, wood('#8f6a4a', '#5a3e2b', 10, [1.3, 1.1], .5), 0, -.05, 3.3, room);
  box(8, .16, 7, plaster('#cdbfa9', [3, 3], 8), 0, 3.02, 3.35, room);
  for (const z of [1.1, 2.7]) box(8, .15, .13, dark, 0, 2.87, z, room);
  box(.2, 3.2, 7, plaster('#d9cbb4', [2, 1]), 3.75, 1.5, 3.3, room);
  box(.2, 3.2, 7, brick('#9c5b43', '#7c4434', '#b9ab99', [3, 1.5]), -3.75, 1.5, 3.3, room);
  box(8, .62, .2, oak, 0, .28, 0, room); box(8, .3, .2, dark, 0, 2.82, 0, room);
  const win = slidingWindow({ xs: [-2.76, -.92, .92, 2.76], w: 1.86, h: 2.08, y: 1.63, frame: black, bar: .04, parent: room, moving: [[1, -1.66], [2, 1.66]] });
  for (const x of [-3.68, 3.68]) box(.09, 2.1, .12, black, x, 1.63, 0, room);
  // 창 위 상부 살
  box(7.4, .025, .03, black, 0, 2.3, -.03, room);
  // 창가 바 테이블
  const T = .80; rbox(6.6, .06, .74, .02, oak, 0, T - .03, 1.55, room);
  for (const x of [-3, 0, 3]) box(.05, .75, .5, black, x, .37, 1.55, room);
  laptop(room, -.40, T, 1.50, .28, screenTex, 1.02); openBook(room, .13, T, 1.72, -.12, .96);
  // 라떼
  const sau = lathe([[0, 0], [.05, 0], [.078, .012], [.08, .016], [.05, .006], [0, .005]], M.ceramic, .45, T, 1.47, room); const latte = mug('#e9e2d4', room, .45, T + .006, 1.47, .98);
  const art = draw(256, 256, (c) => { c.fillStyle = '#8a5a34'; c.fillRect(0, 0, 256, 256); const g = c.createRadialGradient(128, 128, 60, 128, 128, 128); g.addColorStop(0, '#a06a3e'); g.addColorStop(1, '#5d3820'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#f3e6d0'; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { c.lineWidth = 11 - i; c.beginPath(); c.moveTo(128 - 62 + i * 7, 104 + i * 15 - 22); c.quadraticCurveTo(128, 186 + i * 9 - 46, 128 + 62 - i * 7, 104 + i * 15 - 22); c.stroke(); } c.fillStyle = '#f3e6d0'; c.beginPath(); c.ellipse(128, 70, 24, 18, 0, 0, 7); c.fill(); });
  latte.children[2].material = new THREE.MeshStandardMaterial({ map: art, roughness: .35 });
  // 크루아상
  const pl = lathe([[0, 0], [.07, 0], [.105, .012], [.107, .016], [.07, .006], [0, .005]], std('#51606a', .35), -.95, T, 1.62, room);
  for (let i = -4; i <= 4; i++) { const r = .031 * (1 - Math.abs(i) * .15), a = i * .30; const s = ball(r, std(['#c98a45', '#b87535'][Math.abs(i) % 2], .5), -.95 + Math.sin(a) * .062, T + .008 + r * .85, 1.66 - Math.cos(a) * .062, room, 16); s.scale.set(.72, .95, 1.15); s.rotation.y = -a; }
  books(room, -1.52, T, 1.55, .3, [['#30443d', .03, .24, .18], ['#c9713f', .022, .22, .16], ['#e5dcc8', .024, .2, .15]]);
  // 스툴
  for (const x of [-1.9, 1.75, 2.7]) { const g = new THREE.Group(); g.position.set(x, 0, 2.25); room.add(g); cyl(.17, .165, .045, oak, 0, .60, 0, g); for (let i = 0; i < 4; i++) { const a = i * 1.57 + .78; const l = cyl(.011, .011, .6, black, Math.cos(a) * .15, .3, Math.sin(a) * .15, g, 8); l.rotation.set(Math.sin(a) * .14, 0, -Math.cos(a) * .14); } mesh(new THREE.TorusGeometry(.155, .007, 8, 32), black, 0, .2, 0, g).rotation.x = Math.PI / 2; }
  // 펜던트 조명
  const pend = [], opal = new THREE.MeshStandardMaterial({ color: '#fff3df', emissive: '#ffbd77', roughness: .35 });
  for (const x of [-1.75, 0.1, 1.95]) { cyl(.003, .003, .72, black, x, 2.58, 1.25, room, 6); cyl(.026, .026, .05, M.brass, x, 2.23, 1.25, room); const b = ball(.105, opal, x, 2.12, 1.25, room, 32); b.castShadow = false; const l = new THREE.PointLight('#ffb673', 1, 4.5, 2); l.position.set(x, 2.02, 1.3); room.add(l); pend.push(l); }
  // 왼쪽: 에스프레소 바
  const bar = new THREE.Group(); bar.position.set(-2.95, 0, .85); room.add(bar);
  rbox(1.15, .05, .72, .012, std('#3b3a38', .25), 0, 1.0, 0, bar); box(1.1, .98, .66, oak, 0, .49, 0, bar);
  const em = new THREE.Group(); em.position.set(.05, 1.025, -.02); em.rotation.y = .42; bar.add(em);
  rbox(.62, .30, .40, .035, std('#d8d3c6', .3, .15), 0, .30, -.02, em); rbox(.64, .05, .46, .02, M.steel, 0, .035, .02, em); rbox(.64, .03, .42, .012, M.steel, 0, .465, -.02, em); box(.58, .16, .02, M.steel, 0, .15, -.18, em);
  for (const x of [-.16, .14]) { cyl(.034, .034, .05, M.steel, x, .15, .19, em); cyl(.030, .024, .03, black, x, .112, .19, em); const h = cyl(.011, .013, .13, dark, x, .118, .275, em, 12); h.rotation.x = Math.PI / 2; mug('#e9e2d4', em, x, .06, .19, .55); }
  for (const x of [-.29, .29]) { const w = cyl(.005, .005, .22, M.steel, x, .18, .21, em, 8); w.rotation.x = .25; ball(.018, black, x, .32, .2, em, 12); }
  const ga = mesh(new THREE.CircleGeometry(.03, 24), std('#f4efe2', .4), 0, .33, .182, em, false); box(.002, .022, .002, black, 0, .335, .184, em);
  for (let i = 0; i < 8; i++) lathe([[0, 0], [.025, 0], [.036, .045], [.034, .046], [.022, .006]], M.ceramic, -.22 + (i % 4) * .14, .48 + (i > 3 ? .034 : 0), -.05, em, 20);
  const hiss = makeSteam({ count: 14, area: [.04, .04], height: .5, size: .16, speed: .3, alpha: .26, origin: [.29, .12, .24] }); em.add(hiss);
  const gr = new THREE.Group(); gr.position.set(-.45, 1.025, .12); bar.add(gr); rbox(.13, .24, .17, .02, black, 0, .12, 0, gr); lathe([[.03, 0], [.075, .11], [.075, .17], [.068, .17]], new THREE.MeshPhysicalMaterial({ color: '#c9b48e', transparent: true, opacity: .4, roughness: .05, side: THREE.DoubleSide }), 0, .24, 0, gr); lathe([[0, 0], [.03, 0], [.062, .08], [0, .095]], std('#3a2213', .7), 0, .245, 0, gr);
  // 벽 선반
  for (const y of [1.72, 2.12]) { box(.22, .03, 1.7, oak, -3.54, y, 1.3, room); for (let i = 0; i < 9; i++) { const z = .55 + i * .18; if ((i * 7 + y * 10 | 0) % 3) lathe([[0, 0], [.03, 0], [.042, .08], [.04, .082], [.028, .008]], std(['#e9e2d4', '#8a9a8e', '#b9674a', '#394a55'][i % 4], .45), -3.53, y + .015, z, room, 20); else { cyl(.045, .045, .15, new THREE.MeshPhysicalMaterial({ color: '#5a3820', roughness: .15, clearcoat: 1 }), -3.53, y + .09, z, room); cyl(.047, .047, .02, M.brass, -3.53, y + .175, z, room); } } }
  // 오른쪽: 올리브 나무와 턴테이블
  const op = lathe([[0, 0], [.17, 0], [.23, .38], [.215, .39], [.20, .34], [0, .34]], plaster('#a8654a', [1, 1], 20), 3.05, 0, .72, room);
  const ot = tree(room, { x: 3.05, y: .3, z: .72, h: 1.75, r: 1.15, leaves: 900, cols: ['#6f8260', '#8a9a74', '#566b4e'], leaf: .058, trunk: '#6d5a48' });
  const tt = new THREE.Group(); tt.position.set(1.62, T, 1.50); tt.rotation.y = -.25; room.add(tt); rbox(.40, .07, .32, .012, dark, 0, .035, 0, tt); cyl(.142, .142, .012, M.steel, -.04, .076, 0, tt, 48);
  const lab = draw(512, 512, (c) => { c.fillStyle = '#101011'; c.fillRect(0, 0, 512, 512); for (let r = 80; r < 250; r += 3) { c.strokeStyle = `rgba(255,255,255,${.03 + Math.random() * .06})`; c.beginPath(); c.arc(256, 256, r, 0, 7); c.stroke(); } c.fillStyle = '#c8663c'; c.beginPath(); c.arc(256, 256, 74, 0, 7); c.fill(); c.fillStyle = '#f1e2c6'; c.fillRect(200, 214, 112, 9); c.fillRect(218, 290, 76, 6); c.fillStyle = '#111'; c.beginPath(); c.arc(256, 256, 7, 0, 7); c.fill(); });
  const vinyl = mesh(new THREE.CircleGeometry(.138, 56), new THREE.MeshStandardMaterial({ map: lab, roughness: .28 }), -.04, .084, 0, tt); vinyl.rotation.x = -Math.PI / 2; cyl(.016, .016, .05, M.steel, .15, .095, -.10, tt); tube([[.15, .115, -.10], [.15, .113, .04], [.085, .098, .10]], .004, M.steel, tt);

  // ── 골목 ─────────────────────────────
  const asphalt = outdoor(plaster('#5d5f63', [30, 6], 10), { snow: .75 }), pave = outdoor(plaster('#b1a898', [30, 3], 12)), curb = outdoor(std('#c8c2b6', .9));
  box(140, .1, 8.4, asphalt, 0, G - .05, -7.4, out); box(140, .24, 2.6, pave, 0, G + .02, -2.0, out); box(140, .24, 3.4, pave, 0, G + .02, -13.2, out); box(140, .26, .18, curb, 0, G + .02, -11.5, out); box(140, .26, .18, curb, 0, G + .02, -3.25, out);
  const dash = []; for (let i = -22; i < 22; i++) dash.push([i * 3, G + .012, -7.4, 1.5, .012, .11]); inst(new THREE.BoxGeometry(1, 1, 1), outdoor(std('#e9e4d4', .8)), dash, out); const zb = []; for (let i = 0; i < 8; i++) zb.push([5.4, G + .012, -4.2 - i * .92, 2.6, .012, .46]); inst(new THREE.BoxGeometry(1, 1, 1), outdoor(std('#eeeae0', .8)), zb, out);
  // 건너편 가게들: 가운데 오른쪽을 비워 언덕길과 남산이 보이게 한다
  const glowGlass = []; const nb = (x, w, h, d, mat, o = {}) => {
    const g = new THREE.Group(); g.position.set(x, G + .14, -15); out.add(g); box(w, h, d, mat, 0, h / 2, -d / 2, g); box(w + .24, .16, d + .3, outdoor(std('#d8d2c6', .8)), 0, h + .05, -d / 2, g);
    // 1층 쇼윈도
    const inside = draw(512, 220, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, o.a || '#ffdca6'); gr.addColorStop(1, o.b || '#a8693c'); c.fillStyle = gr; c.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(${40 + rnd() * 60},${25 + rnd() * 40},${20 + rnd() * 30},${.35 + rnd() * .4})`; const q = 12 + rnd() * 34; c.fillRect(rnd() * W, H - 40 - rnd() * 110, q, q * (.5 + rnd())); } c.fillStyle = 'rgba(60,35,22,.75)'; c.fillRect(0, H - 34, W, 34); for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(255,240,205,.95)'; c.beginPath(); c.arc(50 + i * 102, 34, 11, 0, 7); c.fill(); } });
    const gm = new THREE.MeshStandardMaterial({ map: inside, emissiveMap: inside, emissive: '#ffffff', roughness: .15 }); glowGlass.push(gm);
    const ww = w * .84; mesh(new THREE.PlaneGeometry(ww, 2.15), gm, 0, 1.42, .03, g, false); for (let i = 0; i <= 4; i++) box(.06, 2.2, .07, black, -ww / 2 + ww * i / 4, 1.42, .05, g); box(ww + .1, .07, .08, black, 0, 2.52, .05, g); box(ww + .1, .32, .10, black, 0, .22, .03, g);
    if (o.awn) { const st = draw(256, 64, (c) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#efe6d6' : o.awn; c.fillRect(i * 16, 0, 16, 64); } }); const a = box(ww + .2, .04, 1.25, outdoor(new THREE.MeshStandardMaterial({ map: st, roughness: .95 })), 0, 2.72, .62, g); a.rotation.x = .38; }
    // 2층 창
    const n = Math.round(w / 1.7); for (let i = 0; i < n; i++) { const xx = -w / 2 + w * (i + .5) / n; for (let y = 3.62; y < h - .6; y += 2.6) { const on = rnd() > .4; const wm = std('#2e3b45', .12, 0, { emissive: '#ffbf80' }); if (on) { wm.userData.k = .9; glowGlass.push(wm); } else wm.emissiveIntensity = 0; box(.92, 1.05, .08, wm, xx, y, .01, g, false); box(1.06, .07, .16, outdoor(std('#ded8cc', .8)), xx, y - .56, .04, g); } }
    return g;
  };
  nb(-14.8, 7.4, 5.4, 8, outdoor(brick('#a4614a', '#86493a', '#c0b4a4', [4, 4])), { awn: '#3c5a4c' });
  nb(-7.4, 6.6, 4.4, 8, outdoor(plaster('#e6dfd2', [3, 3], 10)), { awn: '#b0523c', a: '#fff0cf', b: '#c59a68' });
  nb(-1.2, 5.0, 5.0, 7, outdoor(plaster('#8f9691', [3, 3], 10)), { a: '#ffe7bd', b: '#8a6a4c' });
  nb(9.3, 6.8, 4.7, 8, outdoor(brick('#c7b49c', '#b09a80', '#d8ccba', [4, 3])), { awn: '#2f4658' });
  nb(16.6, 7.2, 5.5, 8, outdoor(plaster('#d8c6ae', [3, 3], 10)), { a: '#ffd9a0', b: '#8a5230' });
  nb(24.5, 7.6, 4.6, 8, outdoor(plaster('#b9bdb8', [3, 3], 10)));  nb(-23, 7.8, 4.8, 8, outdoor(plaster('#cfc4b4', [3, 3], 10)));
  // 계단 언덕길
  const steps = []; for (let i = 0; i < 26; i++) steps.push([3.6, G + .1 + i * .155, -15.2 - i * .75, 3.4, .22, .78]); inst(new THREE.BoxGeometry(1, 1, 1), pave, steps, out, true);
  const ln = []; for (let i = 0; i < 5; i++) { const x = i % 2 ? 5.05 : 2.15, z = -16.5 - i * 4, y = G + .35 + i * .82; cyl(.03, .04, 2.6, black, x, y + 1.3, z, out, 8); ln.push([x, y + 2.7, z, .12]); }
  const lanM = new THREE.MeshBasicMaterial({ color: '#ffc27d' }); inst(new THREE.SphereGeometry(1, 14, 10), lanM, ln, out);
  // 언덕 위 집들
  const hs = [], rf = []; for (let i = 0; i < 300; i++) { const z = -27 - rnd() ** 1.2 * 120, x = (rnd() - .5) * (60 + -z * 1.7); if (Math.abs(x - 3.6) < 2.8 && z > -36) continue; const y = G + 1.5 + (-z - 24) * .125 + Math.sin(x * .06) * 1.4; const w = 3.2 + rnd() * 3, h = 3 + rnd() * 3.6, a = (rnd() - .5) * .5; hs.push([x, y + h / 2 - 2, z, w, h + 4, w * .9, a, 0, 0, ['#ddd3c3', '#c98d6d', '#e9e2d6', '#b8b5ac', '#a9654c', '#cbb9a0'][i % 6]]); rf.push([x, y + h + .15, z, w + .5, .4, w * .9 + .5, a, 0, 0, ['#5a6b62', '#7d8580', '#8a4f3c', '#6b6f73'][i % 4]]); }
  inst(new THREE.BoxGeometry(1, 1, 1), outdoor(std('#fff', .85), { windows: 1.5, cell: [2.1, 2.8], lit: .5 }), hs, out); inst(new THREE.BoxGeometry(1, 1, 1), outdoor(std('#fff', .9)), rf, out);
  const slope = mesh(new THREE.PlaneGeometry(500, 150), outdoor(std('#6d6a5c', 1)), 0, G - 1 + 9, -99, out, false); slope.rotation.x = -Math.PI / 2 + .124;
  // 남산과 타워
  const ns = new THREE.PlaneGeometry(620, 1, 140, 1), np = ns.attributes.position; for (let i = 0; i < np.count; i++) { const x = np.getX(i); np.setY(i, np.getY(i) > 0 ? 12 + 40 * Math.exp(-(((x - 40) / 115) ** 2)) + 22 * Math.exp(-(((x + 170) / 90) ** 2)) + Math.sin(x * .09) * 1.6 + Math.sin(x * .41) * .9 + rnd() * .8 : -20); } mesh(ns, outdoor(std('#4a5a48', 1), { snow: 0 }), 0, 0, -300, out, false);
  const tw = new THREE.Group(); tw.position.set(44, 49, -300); tw.scale.setScalar(.86); out.add(tw); const twm = outdoor(std('#dfe3e4', .6), { snow: 0 }); cyl(2.2, 3.4, 30, twm, 0, 14, 0, tw); cyl(5.4, 3.6, 5, twm, 0, 31, 0, tw); const twl = cyl(5.5, 5.5, 2.4, new THREE.MeshBasicMaterial({ color: '#7fc4ff' }), 0, 34.6, 0, tw); cyl(4.6, 5, 2.4, twm, 0, 37, 0, tw); cyl(.5, 1.2, 26, outdoor(std('#c9584a', .6), { snow: 0 }), 0, 51, 0, tw); const tip = ball(.8, new THREE.MeshBasicMaterial({ color: '#ff4a3a' }), 0, 64.5, 0, tw, 10);
  // 가로수
  const leafC = ['#8a9a55', '#a9a753', '#6f8a4f', '#c2a84e', '#5f7d4a'];
  for (const [x, z, h] of [[-8.6, -11.9, 4.6], [-2.9, -12.1, 4.2], [7.2, -11.9, 4.4], [13.5, -12.1, 4.8], [-5.6, -2.4, 3.6], [5.2, -2.3, 3.4]]) tree(out, { x, y: G + .1, z, h, r: h * .62, leaves: 2600, cols: leafC, leaf: .135 });
  // 가로등
  const post = []; for (const x of [-11, -5, 2.0, 10.5, 17]) { cyl(.045, .06, 4.1, black, x, G + 2.1, -11.8, out, 10); box(.7, .05, .06, black, x + .3, G + 4.1, -11.8, out); post.push([x + .6, G + 4.02, -11.8, .13, .06, .1]); const l = new THREE.PointLight('#ffbd7d', 1, 9, 2); l.position.set(x + .6, G + 3.8, -11.8); if (x > -6 && x < 11) { out.add(l); pend.push(l); l.userData.k = 6; } }
  const postM = new THREE.MeshBasicMaterial({ color: '#ffd09a' }); inst(new THREE.SphereGeometry(1, 12, 8), postM, post, out);
  // 자동차
  const cars = [], lit = [];
  ['#d8d9d6', '#2a3b4d', '#b5432f', '#e6c358', '#3d4a43'].forEach((c, i) => {
    const g = new THREE.Group(); out.add(g); const paint = outdoor(new THREE.MeshPhysicalMaterial({ color: c, roughness: .35, metalness: .3, clearcoat: 1 }), { snow: .5 });
    // 옆모습 윤곽을 그려 폭만큼 밀어낸 차체
    const prof = (pts, d, bev) => { const sh = new THREE.Shape(); sh.moveTo(...pts[0]); for (let k = 1; k < pts.length; k++) pts[k].length === 4 ? sh.quadraticCurveTo(...pts[k]) : sh.lineTo(...pts[k]); const q = new THREE.ExtrudeGeometry(sh, { depth: d - bev * 2, bevelSize: bev, bevelThickness: bev, bevelSegments: 3, curveSegments: 10 }); q.translate(0, 0, -d / 2 + bev); return q; };
    mesh(prof([[-1.92, .36], [-1.98, .78, -1.86, .90], [-1.2, .97], [-.86, 1.40, -.5, 1.42], [.28, 1.42], [.58, 1.40, 1.02, .95], [1.72, .84], [1.98, .78, 1.95, .36]], 1.66, .07), paint, 0, 0, 0, g);
    const glassM = std('#141b21', .06, .3); mesh(prof([[-1.02, .98], [-.78, 1.34, -.5, 1.36], [-.16, 1.36], [-.16, .98]], 1.70, .01), glassM, 0, 0, 0, g); mesh(prof([[-.08, .98], [-.08, 1.36], [.26, 1.36], [.52, 1.32, .84, .98]], 1.70, .01), glassM, 0, 0, 0, g);
    for (const [x, y, r, w] of [[.80, 1.17, .72, .60], [-1.06, 1.19, -.72, .52]]) { const q = box(w, .02, 1.36, glassM, x + (x > 0 ? .06 : -.05), y + .06, 0, g); q.rotation.z = -r; }
    const wh = []; for (const x of [-1.2, 1.22]) for (const z of [-.8, .8]) { const w = cyl(.33, .33, .2, std('#161616', .9), x, .33, z, g, 20); w.rotation.x = Math.PI / 2; wh.push(w); cyl(.19, .19, .21, M.steel, 0, 0, 0, w, 14); }
    for (const z of [-.56, .56]) { const a = ball(.12, new THREE.MeshBasicMaterial({ color: '#fff3d6' }), 1.90, .68, z, g, 10), b = ball(.09, new THREE.MeshBasicMaterial({ color: '#ff3a2a' }), -1.90, .70, z, g, 10); lit.push([a.material, '#fff0cc', 6], [b.material, '#ff3020', 3]); }
    const dir = i % 2 ? 1 : -1; g.rotation.y = dir > 0 ? 0 : Math.PI; g.userData = { wh, dir, z: dir > 0 ? -5.5 : -9.3, off: i * 21, v: 3.6 + i * .35 }; cars.push(g);
  });
  // 행인: 비가 오면 우산을 편다
  const walkers = [];
  ['#8a6a4f', '#39465a', '#a5523f', '#d3c6ae', '#4d5e50', '#6b5872'].forEach((c, i) => {
    const g = new THREE.Group(); out.add(g); const coat = outdoor(std(c, .95), { snow: 0 }); lathe([[0, 0], [.23, 0], [.20, .45], [.17, .72], [.07, .82], [0, .83]], coat, 0, .62, 0, g, 18); ball(.115, std('#d9b091', .8), 0, 1.56, 0, g, 18); const hr = ball(.128, std(['#1d1815', '#3b281c', '#6a4a30'][i % 3], .9), 0, 1.59, -.02, g, 18); hr.scale.set(1, .95, 1); mesh(new THREE.TorusGeometry(.10, .035, 8, 20), std(['#c9a24b', '#a53d34', '#e6ddcb'][i % 3], 1), 0, 1.43, 0, g).rotation.x = Math.PI / 2;
    const legs = [-.07, .07].map((x) => { const p = new THREE.Group(); p.position.set(x, .68, 0); g.add(p); cyl(.05, .045, .66, std('#26262a', .9), 0, -.33, 0, p, 10); rbox(.09, .07, .2, .03, std('#17120f', .7), 0, -.65, .04, p); return p; });
    const um = new THREE.Group(); um.position.set(.12, 1.25, .05); g.add(um); cyl(.008, .008, .85, black, 0, .3, 0, um, 6); mesh(new THREE.SphereGeometry(.56, 20, 8, 0, 6.3, 0, 1.0), std(['#c8463a', '#e2c055', '#4a7a8a', '#efe8da', '#2f3a4a', '#8fae8a'][i], .7, 0, { side: THREE.DoubleSide }), 0, .28, 0, um);
    g.userData = { legs, um, dir: i % 2 ? 1 : -1, z: [-13.0, -12.6, -13.6, -1.8, -13.3, -12.9][i], off: i * 7.3, v: .8 + (i % 3) * .14 }; walkers.push(g);
  });

  // ── 크리스마스 ───────────────────────
  const xmas = new THREE.Group(); scene.add(xmas); xmasTree(xmas, 2.42, 0, .62, 1.02);
  bulbs(xmas, [[-3.7, 2.64, .1], [-1.85, 2.56, .1], [0, 2.64, .1], [1.85, 2.56, .1], [3.7, 2.64, .1]], 54, ['#ffc27a', '#ff9d6e', '#ffe0ae'], .011, .15);
  const wr = []; for (let i = 0; i < 420; i++) { const a = rnd() * 6.283, r = .19 + (rnd() - .5) * .08; wr.push([-1.84 + Math.cos(a) * r, 1.98 + Math.sin(a) * r, .10 + (rnd() - .3) * .06, .009, .08, .009, 0, rnd() - .5, a + (rnd() - .5) * 1.6, ['#2c5a3c', '#1f452f', '#3b6c47'][i % 3]]); } inst(new THREE.ConeGeometry(1, 1, 4), std('#fff', .9), wr, xmas, true); for (let i = 0; i < 9; i++) ball(.017, std('#b3332c', .3), -1.84 + Math.cos(i * .7) * .19, 1.98 + Math.sin(i * .7) * .19, .15, xmas, 12);
  for (const [a, b] of [[[-11, G + 4.3, -11.8], [-5, G + 4.3, -11.8]], [[-5, G + 4.3, -11.8], [2, G + 4.3, -11.8]], [[2, G + 4.3, -11.8], [10.5, G + 4.3, -11.8]], [[10.5, G + 4.3, -11.8], [17, G + 4.3, -11.8]]]) bulbs(xmas, [a, b], 22, ['#ffd28e', '#ff7f66', '#9fd3ff', '#ffe9b8'], .045, .5);

  return {
    id: 'cafe', scene, room, xmas, win,
    cam: { pos: [0, 1.46, 3.18], look: [.12, 1.22, 0], fov: 48, range: [.5, .18] },
    fairy: { home: [.72, T, 1.66], fly: [.9, 1.40, 1.2], s: 1 },
    precip: { min: new THREE.Vector3(-13, G, -20), max: new THREE.Vector3(13, 8, -.35) }, shadow: 11, env: .30, center: [0, -1, -3.5],
    update(dt, t, e, st) {
      const L = Math.max(.22, e.lamp); pend.forEach((l) => { l.intensity = l.userData.k ? e.lamp * l.userData.k : L * 1.15; }); opal.emissiveIntensity = .35 + L * 1.5;
      for (const m of glowGlass) m.emissiveIntensity = (m.userData.k || .85) * (m.userData.k ? e.lamp : .10 + e.lamp * .95);
      lanM.color.set('#ffb768').multiplyScalar(.5 + e.lamp * 3); postM.color.copy(lanM.color); twl.material.color.set('#6fb8ff').multiplyScalar(.6 + e.night * 2.4); tip.material.color.set('#ff4433').multiplyScalar(.5 + e.night * 3 * (.5 + .5 * Math.sin(t * 2)));
      lit.forEach(([m, c, k]) => m.color.set(c).multiplyScalar(.7 + e.lamp * k));
      vinyl.rotation.z = -t * (st.playing ? 3.5 : 0);
      hiss.material.uniforms.uK.value = Math.max(.15, Math.min(1, Math.sin(t * .32) * 2.2));
      for (const g of cars) { const u = g.userData; g.position.set((((t * u.v + u.off) % 100) - 50) * u.dir, G, u.z); u.wh.forEach((w) => { w.rotation.y = -t * u.v / .33; }); }
      for (const g of walkers) { const u = g.userData; g.position.set((((t * u.v + u.off) % 44) - 22) * u.dir, G + .14 + Math.abs(Math.sin(t * 4.2 * u.v)) * .02, u.z); g.rotation.y = u.dir > 0 ? Math.PI / 2 : -Math.PI / 2; const s = Math.sin(t * 4.2 * u.v + u.off) * .5; u.legs[0].rotation.x = s; u.legs[1].rotation.x = -s; u.um.visible = U.uRain.value > .25; }
    },
  };
}
