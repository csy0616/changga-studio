// 툇마루에서 바라보는 노천탕
import * as THREE from 'three';
import { std, M, mesh, box, rbox, cyl, ball, lathe, tube, inst, books, openBook, laptop, bulbs, tree, rockGeo } from '../engine/props.js';
import { wood, plaster, fabric, draw, fbm, rnd, reseed } from '../engine/textures.js';
import { outdoor } from '../engine/materials.js';
import { makeWater } from '../engine/water.js';
import { makeSteam } from '../engine/weather.js';
import { U } from '../engine/glsl.js';

export function build({ screenTex }) {
  reseed(37);
  const scene = new THREE.Scene(), room = new THREE.Group(), out = new THREE.Group(); scene.add(room, out);
  scene.fog = new THREE.FogExp2(0xffffff, .0042);
  const cedar = wood('#a87d55', '#6b4629', 0, [1, .6], .55), deckM = wood('#9a7250', '#5e3f29', 9, [1.2, 1], .5), darkW = wood('#80573d', '#472c1e', 0, [1, 1], .5);

  // ── 툇마루와 처마 ────────────────────
  box(8.6, .12, 5.6, deckM, 0, -.06, 3.0, room); box(8.6, .22, .14, darkW, 0, -.14, .18, room);
  for (const x of [-3.05, 3.05]) box(.15, 3.1, .15, cedar, x, 1.3, .34, room);
  box(8.6, .22, .16, cedar, 0, 2.62, .34, room);
  const eave = new THREE.Group(); eave.position.set(0, 2.78, .3); eave.rotation.x = -.16; room.add(eave); box(9.6, .05, 4.6, cedar, 0, .10, 1.3, eave); const raf = []; for (let i = 0; i < 17; i++) raf.push([-4.2 + i * .525, .035, .9, .06, .09, 3.6]); inst(new THREE.BoxGeometry(1, 1, 1), darkW, raf, eave, true); box(9.6, .09, .08, outdoor(std('#3b3f42', .7)), 0, .10, -1.02, eave);
  // 미닫이 장지문: 창문 버튼으로 여닫는다
  const paper = draw(512, 1024, (c, w, h) => { const im = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = fbm(x / 26, y / 26, 256, 4); const f = fbm(x / 5, y / 60, 256, 2); const v = 232 + (n - .5) * 26 + (f - .4) * 14; im.data.set([v, v * .968, v * .90, 255], (y * w + x) * 4); } c.putImageData(im, 0, 0); });
  const pm = new THREE.MeshStandardMaterial({ map: paper, roughness: 1, emissive: '#ffe6c2', emissiveMap: paper, side: THREE.DoubleSide }); const doors = [];
  [-2.24, -.75, .75, 2.24].forEach((x, i) => { const g = new THREE.Group(); g.position.set(x, 1.27, i % 3 ? .60 : .53); room.add(g); const W = 1.52, H = 2.44; mesh(new THREE.PlaneGeometry(W - .04, H - .04), pm, 0, 0, 0, g); for (const s of [-1, 1]) { box(.05, H, .035, darkW, s * (W / 2 - .025), 0, 0, g); box(W, .05, .035, darkW, 0, s * (H / 2 - .025), 0, g); } for (let k = 1; k < 4; k++) box(.014, H, .016, darkW, -W / 2 + W * k / 4, 0, .008, g); for (let k = 1; k < 7; k++) box(W, .014, .016, darkW, 0, -H / 2 + H * k / 7, .008, g); box(W - .06, .30, .02, cedar, 0, -H / 2 + .19, .004, g); g.userData.x = x; doors.push(g); });
  // 좌식 책상
  const T = .40; const low = rbox(1.9, .045, .72, .015, darkW, 0, T - .023, 1.92, room); for (const x of [-.82, .82]) for (const z of [-.26, .26]) box(.055, T - .04, .055, darkW, x, (T - .04) / 2, 1.92 + z, room);
  laptop(room, -.34, T, 1.86, .28, screenTex, 1.0); openBook(room, .15, T, 2.03, -.1, .94); books(room, -.74, T, 1.92, .5, [['#3d5a4c', .028, .2, .15], ['#a9483a', .022, .19, .14]]);
  // 다기
  const tray = rbox(.34, .014, .22, .01, std('#7d3227', .3), .53, T + .007, 1.76, room); tray.rotation.y = -.15; const tp = new THREE.Group(); tp.position.set(.47, T + .014, 1.75); room.add(tp); const clay = std('#4d5b55', .5); lathe([[0, 0], [.035, 0], [.056, .025], [.054, .05], [.026, .068], [0, .07]], clay, 0, 0, 0, tp); ball(.009, clay, 0, .076, 0, tp, 10); const sp = cyl(.006, .011, .05, clay, -.066, .045, 0, tp, 10); sp.rotation.z = .9; mesh(new THREE.TorusGeometry(.037, .004, 8, 24, Math.PI), std('#b5945c', .8), 0, .062, 0, tp); for (const z of [-.035, .045]) lathe([[0, 0], [.018, 0], [.026, .038], [.024, .038], [.016, .005], [0, .005]], M.ceramic, .60, T + .014, 1.76 + z, room, 24); tp.add(makeSteam({ count: 8, area: [.02, .02], height: .22, size: .07, speed: .24, alpha: .2, origin: [-.09, .07, 0] }));
  // 방석, 바구니와 수건
  rbox(.55, .07, .52, .034, fabric('#5b6f7f', [4, 4]), -1.62, .035, 1.55, room); rbox(.55, .07, .52, .034, fabric('#a88f6b', [4, 4]), 1.7, .035, 1.5, room);
  const bk = new THREE.Group(); bk.position.set(2.25, 0, 1.1); room.add(bk); lathe([[0, 0], [.2, 0], [.235, .17], [.22, .17], [.19, .015]], fabric('#a9824f', [8, 2]), 0, 0, 0, bk); for (let i = 0; i < 4; i++) { const r = cyl(.055, .055, .30, fabric(['#efe9dc', '#7f98a0', '#efe9dc', '#c9a08a'][i], [3, 3]), -.06 + (i % 2) * .12, .13 + (i > 1 ? .09 : 0), 0, bk, 20); r.rotation.x = Math.PI / 2; }
  // 처마 등불
  const lan = [], lm = new THREE.MeshStandardMaterial({ color: '#f3e3c2', emissive: '#ffab58', roughness: 1 }); for (const x of [-2.1, 2.1]) { const g = new THREE.Group(); g.position.set(x, 2.42, -.25); room.add(g); cyl(.003, .003, .5, M.black, 0, .3, 0, g, 6); const b = lathe([[.055, -.17], [.12, -.12], [.145, 0], [.12, .12], [.055, .17]], lm, 0, -.1, 0, g, 28); b.castShadow = false; for (let k = -5; k <= 5; k++) { const y = k * .028, r = .147 * Math.sqrt(1 - (y / .23) ** 2); mesh(new THREE.TorusGeometry(r, .0016, 5, 36), std('#8a6a45', 1), 0, -.1 + y, 0, g, false).rotation.x = Math.PI / 2; } for (const s of [-1, 1]) cyl(.06, .06, .025, M.black, 0, -.1 + s * .178, 0, g); const l = new THREE.PointLight('#ff9f55', 1, 8, 2); l.position.set(0, -.15, .1); g.add(l); lan.push({ g, l, k: 2.6 }); }

  // ── 탕 ──────────────────────────────
  const WY = -.42;
  const pool = new THREE.Shape(); const PR = []; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; const r = 1 + .10 * Math.sin(a * 2 + .6) + .07 * Math.sin(a * 3 + 2) + .03 * Math.sin(a * 5); PR.push([Math.cos(a) * 4.5 * r, Math.sin(a) * 3.35 * r]); } PR.forEach((p, i) => pool[i ? 'lineTo' : 'moveTo'](...p)); pool.closePath();
  const PZ = -4.0; const water = makeWater({ geometry: new THREE.ShapeGeometry(pool), res: 768, deep: '#1f6f70', shallow: '#7cc6bb', scale: 1.5, chop: .20, distort: .035, ripple: .55, glow: .012, hide: [room] }); water.rotation.x = -Math.PI / 2; water.position.set(0, WY, PZ); out.add(water);
  // 땅: 탕 모양으로 뚫린 자갈 마당
  const gs = new THREE.Shape(); gs.moveTo(-60, -8); gs.lineTo(60, -8); gs.lineTo(60, 80); gs.lineTo(-60, 80); gs.closePath(); const hole = new THREE.Path(); PR.forEach((p, i) => hole[i ? 'lineTo' : 'moveTo'](p[0] * 1.02, p[1] * 1.02 - PZ)); gs.holes.push(hole);
  const gravel = plaster('#66684a', [.4, .4], 34); const gm = mesh(new THREE.ShapeGeometry(gs), outdoor(gravel), 0, WY + .12, 0, out); gm.rotation.x = -Math.PI / 2; gm.castShadow = false;
  // 바위: 세 가지 원형을 돌려 가며 배치
  const rockM = outdoor(plaster('#77736b', [2, 2], 26)); const RG = [rockGeo(1.3, 3), rockGeo(4.1, 3), rockGeo(7.7, 3)], RL = [[], [], []];
  for (let i = 0; i < 46; i++) { const p = PR[Math.floor(i / 46 * 40)], q = PR[(Math.floor(i / 46 * 40) + 1) % 40], f = i / 46 * 40 % 1; const x = p[0] + (q[0] - p[0]) * f, y = p[1] + (q[1] - p[1]) * f; const front = y < -2.3; const s = (front ? .24 : .34) + rnd() * (front ? .12 : .32); RL[i % 3].push([x * 1.04, WY + s * .22, PZ - y * 1.04, s * 1.25, s * (front ? .75 : 1), s, rnd() * 6.3]); }
  for (const [x, z, s, k] of [[-4.9, -6.3, 1.25, 0], [-3.7, -7.7, .95, 1], [4.6, -6.9, 1.35, 2], [5.6, -5.4, .9, 0], [1.2, -8.0, .8, 1], [-5.9, -3.9, .85, 2], [2.0, -5.2, .33, 0], [-1.9, -3.3, .26, 1]]) RL[k].push([x, WY + s * .25, z, s * 1.2, s, s, rnd() * 6.3]);
  RL.forEach((l, i) => inst(RG[i], rockM, l, out, true));
  const peb = []; for (let i = 0; i < 900; i++) { const a = rnd() * 6.283, r = 1.12 + rnd() * .9; peb.push([Math.cos(a) * 4.5 * r, WY + .13, PZ + Math.sin(a) * 3.35 * r, .04 + rnd() * .07, .03 + rnd() * .04, .04 + rnd() * .06, rnd() * 6, 0, 0, ['#8a857b', '#a39c90', '#6b6862', '#b8b0a2'][i % 4]]); } inst(new THREE.IcosahedronGeometry(1, 1), outdoor(std('#fff', .9)), peb, out, true);
  // 디딤돌
  for (const [x, z, r] of [[-.15, -.12, .42], [.28, -.50, .3]]) { const s = mesh(rockGeo(r * 9, 3), rockM, x, WY + .16, z, out); s.scale.set(r, .1, r * .8); }

  // 석등
  const st = new THREE.Group(); st.position.set(-3.55, WY + .12, -7.15); st.scale.setScalar(1.25); out.add(st); const sm = outdoor(plaster('#9a968c', [1, 1], 24)); cyl(.30, .36, .16, sm, 0, .08, 0, st, 6); cyl(.10, .14, .72, sm, 0, .5, 0, st, 12); cyl(.30, .18, .14, sm, 0, .92, 0, st, 6); const lb = mesh(new THREE.BoxGeometry(.24, .24, .24), new THREE.MeshBasicMaterial({ color: '#ffb868' }), 0, 1.12, 0, st, false); for (const x of [-.13, .13]) for (const z of [-.13, .13]) box(.05, .28, .05, sm, x, 1.12, z, st); lathe([[0, .22], [.09, .17], [.24, .08], [.42, 0], [.38, -.04], [0, -.03]], sm, 0, 1.28, 0, st, 6); ball(.065, sm, 0, 1.53, 0, st, 12); const sl = new THREE.PointLight('#ffa050', 1, 7, 2); sl.position.set(0, 1.2, .45); st.add(sl); lan.push({ l: sl, k: 5 });
  // 대나무 통 물받이 (시시오도시)
  const bamM = outdoor(std('#8a9a5a', .55)); const sh = new THREE.Group(); sh.position.set(3.2, WY + .15, -6.35); sh.rotation.y = -.5; out.add(sh); for (const z of [-.12, .12]) cyl(.03, .03, .6, bamM, 0, .3, z, sh, 12); cyl(.012, .012, .3, bamM, 0, .5, 0, sh, 8).rotation.x = Math.PI / 2; const tip = new THREE.Group(); tip.position.set(0, .5, 0); sh.add(tip); const tb = cyl(.05, .05, 1.0, bamM, 0, 0, 0, tip, 16); tb.rotation.z = Math.PI / 2; for (const x of [-.48, -.1, .25]) { const r = mesh(new THREE.TorusGeometry(.051, .006, 6, 20), bamM, x, 0, 0, tip); r.rotation.y = Math.PI / 2; } const spout = cyl(.035, .035, .9, bamM, -.95, 1.0, 0, sh, 12); spout.rotation.z = Math.PI / 2 - .12; cyl(.04, .04, 1.2, bamM, -1.35, .55, 0, sh, 12); const stream = cyl(.010, .015, .46, new THREE.MeshPhysicalMaterial({ color: '#dff3f0', transparent: true, opacity: .55, roughness: .05 }), -.49, .75, 0, sh, 8);
  // 대나무 숲
  const cul = [], lv = []; const bam = (x, z, h) => { const lean = (rnd() - .5) * .10, n = Math.round(h / .42), c = ['#7f9a55', '#6d8a4c', '#94a65f'][rnd() * 3 | 0], r = .035 + rnd() * .025; for (let i = 0; i < n; i++) { const y = WY + i * .42; cul.push([x + lean * i * i * .022, y + .21, z, r * (1 - i / n * .5), .405, r * (1 - i / n * .5), 0, 0, -lean * i * .05, c]); if (i > n * .38) for (let k = 0; k < 7; k++) { const a = rnd() * 6.283, d = .2 + rnd() * .7; lv.push([x + lean * i * i * .022 + Math.cos(a) * d, y + rnd() * .4 - d * .25, z + Math.sin(a) * d, .055, .34, 1, a, .9 + rnd() * .9, rnd(), ['#8fb05e', '#6f9550', '#a6bd6c', '#5d8447'][k % 4]]); } } };
  for (let i = 0; i < 34; i++) bam(-6.2 - rnd() * 5.5, -2.5 - rnd() * 9, 5 + rnd() * 3.2); for (let i = 0; i < 26; i++) bam(6.4 + rnd() * 5, -3 - rnd() * 8, 4.6 + rnd() * 3.2);
  inst(new THREE.CylinderGeometry(1, 1.06, 1, 7), outdoor(std('#fff', .5), { snow: 0 }), cul, out, true); const ls = new THREE.Shape(); ls.moveTo(0, -.5); ls.quadraticCurveTo(.6, -.1, 0, .5); ls.quadraticCurveTo(-.6, -.1, 0, -.5); inst(new THREE.ShapeGeometry(ls, 3), outdoor(std('#fff', .75, 0, { side: THREE.DoubleSide }), { wind: .22, snow: .75 }), lv, out, true);
  // 대나무 울타리
  const fc = []; for (let i = 0; i < 150; i++) { const x = -9 + i * .12; if (x > -3.0 && x < 3.4) continue; fc.push([x, WY + .75, -9.2, .05, 1.35, .05, 0, 0, 0, ['#a9945f', '#b7a36c', '#978351'][i % 3]]); } inst(new THREE.CylinderGeometry(1, 1, 1, 8), outdoor(std('#fff', .7)), fc, out, true); for (const [x, w] of [[-6, 6], [6.3, 5.6]]) for (const y of [.35, 1.05]) box(w, .05, .06, outdoor(std('#6d5a38', .8)), x, WY + y + .1, -9.12, out);
  // 단풍나무와 소나무
  tree(out, { x: 4.7, y: WY, z: -7.8, h: 4.4, r: 3.0, leaves: 3000, cols: ['#b0402c', '#c8593a', '#94332a', '#d47a45'], leaf: .14, trunk: '#40322a' });
  const pine = (x, y, z, h) => { const nl = []; for (let i = 0; i < 520; i++) { const t = Math.pow(rnd(), .8), yy = h * (1 - t * .85), a = rnd() * 6.283, r = t * h * .23 * (.75 + .25 * Math.sin(yy * 9)) * (.5 + .5 * rnd()); nl.push([x + Math.cos(a) * r, y + yy - r * .25, z + Math.sin(a) * r, h * .017, h * .10 * (.25 + .75 * t), h * .017, -a, 0, -1.3 - rnd() * .3]); } return nl; };
  let pl = []; for (let i = 0; i < 26; i++) { const z = -15 - rnd() * 26, x = (rnd() - .5) * (22 + -z * 1.3); pl = pl.concat(pine(x, WY - .6 + (-z - 15) * .05, z, 4.2 + rnd() * 4.5)); } inst(new THREE.ConeGeometry(1, 1, 4), outdoor(std('#3b5a45', .9), { snow: 1 }), pl, out);
  // 둥글게 다듬은 관목
  const bs = []; for (const [x, z, r] of [[-2.2, -8.6, .55], [-1.3, -9.1, .7], [-.1, -9.3, .5], [2.9, -8.9, .6], [3.7, -9.4, .8], [-5.2, -8.4, .7], [5.9, -7.6, .6], [.7, -10.2, .8], [-2.6, -10.4, .9]]) for (let i = 0; i < 420; i++) { const a = rnd() * 6.283, e = Math.acos(rnd()), q = r * (.86 + rnd() * .16); bs.push([x + Math.cos(a) * Math.sin(e) * q, WY + .1 + Math.cos(e) * q * .72, z + Math.sin(a) * Math.sin(e) * q, .085, .085, 1, rnd() * 6, (rnd() - .5) * 2, rnd() * 3, ['#4f6b3a', '#5f7d44', '#3f5a33', '#6f8a4c'][i % 4]]); }
  inst(new THREE.ShapeGeometry(ls, 3), outdoor(std('#fff', .85, 0, { side: THREE.DoubleSide }), { wind: .03, snow: 1 }), bs, out, true);
  // 산 능선
  const ridge = (z, base, amp, sd, col, sn) => { const w = -z * 3.4, g = new THREE.PlaneGeometry(w, 1, 200, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), v = p.getY(i) + .5, u = x / w * 6; const top = base + amp * (fbm(u * 1.3 + sd, sd, 256, 5) * 1.6 - .25); p.setY(i, v * top); p.setZ(i, -v * top * .8 + (fbm(u * 6 + sd, v * 5, 256, 4) - .5) * top * .34); } g.computeVertexNormals(); mesh(g, outdoor(std(col, 1), { snow: sn }), 0, WY - 2, z, out, false); };
  ridge(-75, 6, 17, 3.1, '#4d6350', 1); ridge(-150, 16, 44, 8.4, '#55695f', 1); ridge(-290, 45, 110, 14.2, '#667a80', 1);
  // 물 위: 유자와 나무 쟁반
  const yuzu = []; for (let i = 0; i < 9; i++) { const y = ball(.062 + rnd() * .012, std(['#e8b52f', '#efc544', '#dba326'][i % 3], .55), 0, 0, 0, out, 18); y.userData = { a: i * 1.9, r: .5 + rnd() * 1.8, sp: .02 + rnd() * .025 }; yuzu.push(y); const s = cyl(.006, .01, .012, std('#5d6b32', .9), 0, .064, 0, y, 6); }
  const ft = new THREE.Group(); out.add(ft); lathe([[0, 0], [.24, 0], [.26, .05], [.245, .05], [.235, .012], [0, .012]], cedar, 0, 0, 0, ft); lathe([[0, 0], [.035, 0], [.045, .05], [.022, .10], [.028, .13], [.024, .13]], M.ceramic, -.06, .012, 0, ft, 20); lathe([[0, 0], [.018, 0], [.027, .03], [.025, .03]], M.ceramic, .08, .012, .05, ft, 16);
  // 김
  const s1 = makeSteam({ count: 46, area: [8, 5.6], height: 1.9, size: 1.5, speed: .055, alpha: .17, origin: [0, WY + .05, PZ - .2] }), s2 = makeSteam({ count: 26, area: [6.4, 3.6], height: .7, size: .9, speed: .07, alpha: .16, origin: [0, WY + .02, PZ + .5] }); out.add(s1, s2);
  // 반딧불
  const fp = new Float32Array(120); for (let i = 0; i < 40; i++) fp.set([(rnd() - .5) * 11, rnd() * 1.6, -2 - rnd() * 7], i * 3); const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3)); const fire = new THREE.Points(fg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U }, vertexShader: 'uniform float uTime;varying float vA;void main(){vec3 p=position;float s=p.x*7.+p.z*3.;p+=vec3(sin(uTime*.4+s),sin(uTime*.6+s*2.)*.5,cos(uTime*.33+s))*.5;vA=pow(max(0.,sin(uTime*.9+s*5.)),3.);vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=46./-m.z;gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform float uNight,uRain,uSnow;varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.85,1.,.45)*2.,smoothstep(.5,0.,d)*vA*smoothstep(.6,.95,uNight)*(1.-uRain)*(1.-uSnow));}' })); fire.frustumCulled = false; out.add(fire);

  // ── 크리스마스: 처마 전구와 눈사람 ───
  const xmas = new THREE.Group(); scene.add(xmas); bulbs(xmas, [[-3.05, 2.46, .12], [-1.5, 2.50, .12], [0, 2.46, .12], [1.5, 2.50, .12], [3.05, 2.46, .12]], 50, ['#ffc070', '#ff8f66', '#ffe0a8', '#a8d4ff'], .012, .13);
  const sn = new THREE.Group(); sn.position.set(1.9, WY + .1, -7.9); sn.scale.setScalar(1.15); xmas.add(sn); const sw = std('#eef3f8', .95); ball(.34, sw, 0, .28, 0, sn); ball(.24, sw, 0, .74, 0, sn); for (const x of [-.07, .07]) ball(.02, std('#15171a', .3), x, .79, .225, sn, 10); const cn = mesh(new THREE.ConeGeometry(.022, .14, 10), std('#d8752e', .7), 0, .73, .29, sn); cn.rotation.x = Math.PI / 2; const sc = mesh(new THREE.TorusGeometry(.20, .045, 10, 28), fabric('#a9382f', [8, 1]), 0, .56, 0, sn); sc.rotation.x = Math.PI / 2; box(.08, .24, .04, sc.material, .12, .45, .22, sn).rotation.z = .15; lathe([[0, .13], [.10, .12], [.15, .02], [.17, 0], [0, 0]], cedar, 0, .94, 0, sn, 20);

  return {
    id: 'onsen', scene, room, xmas, shishi: { hit: 0 },
    win: { set(open) { doors[0].position.x = -2.24 - open * .72; doors[3].position.x = 2.24 + open * .72; doors[1].position.x = -.75 - open * 1.98; doors[2].position.x = .75 + open * 1.98; } },
    cam: { pos: [0, 1.08, 3.55], look: [.02, .80, 0], fov: 47, range: [.5, .16] },
    fairy: { home: [.74, T, 1.92], fly: [.92, 1.0, 1.5], s: 1 },
    cine: { dur: 28, pos: [[0, 1.08, 3.55], [0, 1.0, 1.2], [0, .7, -.6], [-1.6, .05, -2.6], [-1.4, 0, -4.4], [1.2, .5, -6.4], [1.6, 3.2, -10], [0, 7, -16]], look: [[0, .8, -10], [0, .3, -10], [-1, -.3, -5], [-1.5, -.4, -7], [2.8, .2, -7.2], [4.2, 1.4, -10], [0, 5, -40], [0, 16, -150]] },
    precip: { min: new THREE.Vector3(-10, WY, -18), max: new THREE.Vector3(10, 7, -.75) }, shadow: 9, env: .32, center: [0, 0, -2.5],
    update(dt, t, e, st) {
      for (const { g, l, k } of lan) { l.intensity = k * e.lamp * (.92 + .08 * Math.sin(t * 7 + k) * Math.sin(t * 3.1)); if (g) g.rotation.z = Math.sin(t * .9 + g.position.x) * .035 * (1 + U.uWind.value); }
      lm.emissiveIntensity = .12 + e.lamp * 1.7; lb.material.color.set('#ffab55').multiplyScalar(.35 + e.lamp * 3.2);
      pm.emissiveIntensity = .22 + .30 * e.amb * (1 - e.night);
      const cold = .6 + .4 * Math.max(U.uSnow.value, e.night * .8, U.uRain.value * .5); s1.material.uniforms.uK.value = s2.material.uniforms.uK.value = cold; s1.material.uniforms.uWarm.value.set('#ff9a50').multiplyScalar(e.lamp * .10); s2.material.uniforms.uWarm.value.copy(s1.material.uniforms.uWarm.value);
      sn.visible = U.uSnowAcc.value > .25;
      yuzu.forEach((y, i) => { const u = y.userData, a = u.a + t * u.sp; y.position.set(-1.0 + Math.cos(a) * u.r * 1.3, WY + .018 + Math.sin(t * 1.3 + i) * .008, PZ + .9 + Math.sin(a * 1.1) * u.r * .55); y.rotation.set(Math.sin(t * .5 + i) * .3, a * 3, 0); });
      ft.position.set(1.15 + Math.sin(t * .06) * .3, WY - .012 + Math.sin(t * 1.1) * .006, PZ + 1.3 + Math.cos(t * .05) * .2); ft.rotation.set(Math.sin(t * .9) * .015, t * .03, Math.cos(t * .8) * .015);
      // 물이 차오르다 툭 기울고, 되돌아오며 소리를 낸다
      const c = (t % 11) / 11; let a = .30; if (c > .84) { const k = (c - .84) / .16; a = k < .35 ? .30 - (k / .35) ** 2 * .75 : k < .6 ? -.45 : -.45 + ((k - .6) / .4) ** 2 * .75; } tip.rotation.z = -a; if (c < .02 && t - this.shishi.hit > 5) { this.shishi.hit = t; st.onKnock?.(); } stream.visible = true;
    },
  };
}
