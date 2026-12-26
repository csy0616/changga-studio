// 부산 고층 호텔 오션뷰
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { std, M, mesh, box, rbox, cyl, ball, lathe, tube, inst, mug, books, openBook, laptop, curtain, slidingWindow, bulbs } from '../engine/props.js';
import { xmasTree } from '../engine/yule.js';
import { wood, plaster, fabric, rnd, reseed, draw } from '../engine/textures.js';
import { City, gwangan } from '../engine/skyline.js';
import { outdoor } from '../engine/materials.js';
import { makeSea, bakeShore, foamTexture, sandMaterial } from '../engine/sea.js';
import { makeWater } from '../engine/water.js';
import { Fireworks } from '../engine/fireworks.js';
import { U } from '../engine/glsl.js';

const SEA = -27;
export function build({ screenTex }) {
  reseed(11);
  const scene = new THREE.Scene(), room = new THREE.Group(), out = new THREE.Group(); scene.add(room, out);
  scene.fog = new THREE.FogExp2(0xffffff, .00026);
  const openU = { value: 0 };

  // ── 방 ───────────────────────────────
  const floor = wood('#a98560', '#6d4c33', 9, [1.4, 1.1], .42), wall = plaster('#d9d2c5', [2, 1]), walnut = wood('#7a5236', '#3f2618', 0, [1.2, .5], .60);
  box(8.4, .1, 7, floor, 0, -.05, 3.2, room);
  box(8.4, .2, 7, plaster('#e6e1d6', [3, 3], 6), 0, 3.0, 3.25, room);
  box(8.4, .16, .5, std('#cfc8ba', .8), 0, 2.86, .5, room);
  box(.2, 3.2, 7, wall, 4.1, 1.5, 3.2, room);
  box(.2, 3.2, 7, wall, -4.1, 1.5, 3.2, room);
  const slat = []; for (let i = 0; i < 46; i++) slat.push([-3.97, 1.45, .5 + i * .085, .04, 2.75, .038]);
  inst(new THREE.BoxGeometry(1, 1, 1), walnut, slat, room, true);
  const cove = mesh(new THREE.PlaneGeometry(7.6, .05), new THREE.MeshBasicMaterial({ color: '#ffcf96' }), 0, 2.79, .78, room, false); cove.rotation.x = Math.PI / 2;
  const frame = std('#34302b', .36, .72);
  const win = slidingWindow({ xs: [-2.66, 0, 2.66], w: 2.7, h: 2.68, y: 1.42, frame, bar: .052, parent: room, moving: [[1, 2.35]] });
  // 원목 창턱과 옆 벽 마감. 벽면(±4.0)보다 조금 앞에 둔다: 같은 면에 겹치면 깜빡인다
  rbox(8.1, .035, .34, .01, walnut, 0, .035, .22, room); for (const x of [-3.985, 3.985]) rbox(.04, 2.8, .26, .008, walnut, x, 1.42, .15, room);
  box(8.1, .11, .16, std('#d8d1c4', .8), 0, 2.80, .26, room);
  box(8.2, .09, .22, std('#3a3936', .4, .6), 0, .03, 0, room);
  // 발코니 난간
  box(8.4, .16, 1.3, plaster('#b9b4aa'), 0, -.12, -.85, room); box(8.2, .035, .05, frame, 0, .98, -1.42, room);
  const bal = mesh(new THREE.PlaneGeometry(8.2, .92), new THREE.MeshPhysicalMaterial({ color: '#cfe6e4', transparent: true, opacity: .10, roughness: .04, depthWrite: false }), 0, .5, -1.42, room, false); bal.renderOrder = 1;
  for (const x of [-4, -1.35, 1.35, 4]) box(.03, 1.0, .03, frame, x, .48, -1.42, room);

  // 커튼
  const cl = curtain(1.15, 2.72, '#efe9dd', 8, openU); cl.position.set(-3.38, 1.40, .24); room.add(cl);
  const cr = curtain(1.0, 2.72, '#efe9dd', 7, openU); cr.position.set(3.45, 1.40, .24); room.add(cr);
  box(8, .03, .05, frame, 0, 2.77, .24, room);

  // 책상
  const desk = new THREE.Group(); desk.position.set(0, 0, 1.62); room.add(desk);
  rbox(2.5, .045, .82, .012, walnut, 0, .75, 0, desk);
  for (const x of [-1.15, 1.15]) for (const z of [-.33, .33]) { const l = cyl(.022, .013, .74, walnut, x, .37, z, desk, 14); l.rotation.set(z > 0 ? .06 : -.06, 0, x > 0 ? .06 : -.06); }
  const T = .7735;
  laptop(desk, -.36, T, -.06, .30, screenTex, 1.02);
  openBook(desk, .16, T, .13, -.10, .98);
  mug('#d8cfbf', desk, .44, T, -.10, 1.05);
  books(desk, -.93, T, -.12, .35, [['#8c3b2e', .032, .23, .17], ['#2f4a5a', .026, .22, .16], ['#c9a868', .02, .19, .14]]);
  // 책상 위 조개·유리 부표 — 바다 마을의 흔적
  const buoy = mesh(new THREE.SphereGeometry(.055, 32, 24), new THREE.MeshPhysicalMaterial({ color: '#5fa79a', roughness: .08, transparent: true, opacity: .62, clearcoat: 1 }), -.93, T + .078 + .055, -.12, desk);
  for (let i = 0; i < 4; i++) { const r = mesh(new THREE.TorusGeometry(.056, .0022, 6, 40), std('#b89a6a', 1), 0, 0, 0, buoy); r.rotation.y = i * Math.PI / 4; }
  const lamp = new THREE.Group(); lamp.position.set(-.70, T, -.24); desk.add(lamp);
  cyl(.075, .08, .014, M.brass, 0, .007, 0, lamp); cyl(.006, .006, .36, M.brass, 0, .18, 0, lamp);
  const shade = lathe([[.045, .13], [.115, 0]], new THREE.MeshStandardMaterial({ color: '#f1e3c6', side: THREE.DoubleSide, roughness: 1, emissive: '#ffb765' }), 0, .31, 0, lamp); shade.castShadow = false;
  const lampL = new THREE.PointLight('#ffb978', 1, 5, 2); lampL.position.set(-.70, T + .36, -.24); lampL.castShadow = false; desk.add(lampL);

  // 오른쪽: 라운지 체어, 플로어 스탠드, 러그
  const rug = box(3.4, .02, 2.2, fabric('#b7aa94', [10, 7]), 1.4, .01, 1.7, room);
  const ch = new THREE.Group(); ch.position.set(2.72, 0, 1.25); ch.rotation.y = -.75; room.add(ch); const cu = fabric('#8b9a94', [3, 3]);
  rbox(.74, .17, .70, .07, cu, 0, .36, 0, ch); const bk = rbox(.74, .66, .17, .08, cu, 0, .70, .34, ch); bk.rotation.x = .22;
  for (const x of [-.40, .40]) { rbox(.07, .045, .70, .02, walnut, x, .56, .02, ch); for (const z of [-.28, .32]) { const l = cyl(.018, .012, .56, walnut, x, .28, z, ch, 12); l.rotation.x = z > 0 ? .12 : -.10; } }
  const cush = rbox(.40, .40, .12, .06, fabric('#c9785a', [2, 2]), .04, .60, .20, ch); cush.rotation.set(.25, 0, .16);
  cyl(.15, .16, .02, M.black, 3.42, .01, 1.0, room); cyl(.009, .009, 1.55, M.black, 3.42, .78, 1.0, room);
  const fs = lathe([[.13, .26], [.19, 0]], shade.material, 3.42, 1.48, 1.0, room); fs.castShadow = false;
  const fl = new THREE.PointLight('#ffb06a', 1, 6, 2); fl.position.set(3.42, 1.55, 1.05); room.add(fl);
  // 왼쪽: 낮은 장 위의 턴테이블과 앰프, 양옆 스피커, 레코드장
  const hifi = new THREE.Group(); hifi.position.set(-3.60, 0, 2.95); hifi.rotation.y = Math.PI / 2; room.add(hifi); const blk = std('#17181a', .5, .3), alu = std('#cfd0cc', .28, .9), cream2 = std('#efe7d8', .7); let disc, arm;
  { const W = 2.0; rbox(W, .035, .46, .008, walnut, 0, .58, 0, hifi); rbox(W, .035, .46, .008, walnut, 0, .15, 0, hifi); for (const x of [-W / 2 + .018, -.34, .34, W / 2 - .018]) box(.034, .40, .44, walnut, x, .365, 0, hifi); box(W - .04, .40, .015, walnut, 0, .365, -.215, hifi); for (const x of [-.9, .9]) for (const z of [-.17, .17]) cyl(.013, .010, .14, M.brass, x, .07, z, hifi, 12);
    // 레코드: 칸마다 색색의 책등
    const sp = [], PC = ['#c8452f', '#e9d8b4', '#2f4d5c', '#d99a3c', '#1f2326', '#8da39a', '#f3ece0', '#7a2f3b', '#4f6f86', '#d7b9a5', '#33473b', '#e0705a']; for (const [x0, x1] of [[-.95, -.37], [-.31, .31], [.37, .95]]) for (let x = x0; x < x1 - .01;) { const w = .0045 + rnd() * .006; if (!(x0 > -.4 && x0 < 0 && x > .12)) sp.push([x + w / 2, .335 - rnd() * .003, .03 + rnd() * .008, w * .86, .315, .315, 0, 0, 0, PC[rnd() * 12 | 0]]); x += w; } inst(new THREE.BoxGeometry(1, 1, 1), std('#ffffff', .6), sp, hifi, true);
    // 턴테이블
    const tt = new THREE.Group(); tt.position.set(-.36, .5975, .01); hifi.add(tt); rbox(.46, .055, .36, .012, wood('#a9744a', '#5f3a22', 0, [.8, .5], .4), 0, .040, 0, tt); for (const x of [-.18, .18]) for (const z of [-.13, .13]) cyl(.018, .021, .014, blk, x, .007, z, tt, 16); cyl(.152, .152, .016, alu, -.055, .078, 0, tt, 64);
    const gr = draw(512, 512, (c) => { c.fillStyle = '#0d0d0f'; c.fillRect(0, 0, 512, 512); for (let r = 88; r < 252; r += 2) { c.strokeStyle = `rgba(255,255,255,${.03 + rnd() * .075})`; c.lineWidth = 1; c.beginPath(); c.arc(256, 256, r, 0, 7); c.stroke(); } for (const r of [128, 171, 212]) { c.strokeStyle = 'rgba(0,0,0,.9)'; c.lineWidth = 4; c.beginPath(); c.arc(256, 256, r, 0, 7); c.stroke(); } c.fillStyle = '#e9694a'; c.beginPath(); c.arc(256, 256, 84, 0, 7); c.fill(); c.fillStyle = '#fff3df'; c.beginPath(); c.arc(256, 256, 60, .3, 2.6); c.fill(); c.fillStyle = '#2b1a14'; c.font = '700 26px Georgia'; c.textAlign = 'center'; c.fillText('by the window', 256, 226); c.beginPath(); c.arc(256, 256, 6, 0, 7); c.fill(); });
    disc = new THREE.Mesh(new THREE.CylinderGeometry(.147, .147, .004, 72), [blk, new THREE.MeshPhysicalMaterial({ map: gr, roughness: .32, clearcoat: .7, clearcoatRoughness: .25 }), blk]); disc.position.set(-.055, .090, 0); disc.castShadow = true; tt.add(disc); cyl(.004, .004, .022, alu, -.055, .098, 0, tt, 12);
    arm = new THREE.Group(); arm.position.set(.165, .07, -.115); tt.add(arm); cyl(.026, .030, .03, alu, 0, .012, 0, arm, 24); cyl(.011, .011, .045, blk, 0, .045, 0, arm, 18); tube([[0, .058, -.045], [0, .058, .02], [-.004, .056, .12], [-.030, .046, .195]], .0042, alu, arm, 24); cyl(.017, .017, .034, alu, 0, .058, -.052, arm, 20).rotation.x = Math.PI / 2; rbox(.020, .012, .034, .003, blk, -.037, .040, .207, arm).rotation.y = -.35; for (const [x, z] of [[.17, .13], [.20, .13]]) cyl(.010, .010, .008, alu, x, .071, z, tt, 16);
    // 앰프와 지금 듣는 음반
    const am = new THREE.Group(); am.position.set(.26, .5975, .02); hifi.add(am); rbox(.40, .115, .30, .008, walnut, 0, .068, 0, am); box(.386, .098, .012, alu, 0, .068, .150, am); for (const [x, r] of [[-.145, .021], [-.085, .012], [-.045, .012], [.145, .026]]) { const k = cyl(r, r * 1.05, .022, alu, x, .064, .166, am, 28); k.rotation.x = Math.PI / 2; } const vu = mesh(new THREE.PlaneGeometry(.12, .042), new THREE.MeshBasicMaterial({ color: '#ffcf8a' }), .045, .080, .1575, am, false); hifi.userData.vu = vu.material; for (const x of [-.03, .03]) { const n = box(.0015, .03, .001, blk, x, -.002, .001, vu); n.rotation.z = -.5; n.castShadow = false; }
    const cv = draw(512, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#f6b8a0'); g.addColorStop(.55, '#f7dfb7'); g.addColorStop(.56, '#4f97a3'); g.addColorStop(1, '#1f4e63'); c.fillStyle = g; c.fillRect(0, 0, 512, 512); c.fillStyle = '#fff6e2'; c.beginPath(); c.arc(256, 238, 74, 0, 7); c.fill(); c.fillStyle = 'rgba(255,246,226,.55)'; for (let i = 0; i < 9; i++) c.fillRect(256 - 70 + i * 5, 300 + i * 17, 140 - i * 10, 5); c.fillStyle = '#7a2b22'; c.font = 'italic 700 46px Georgia'; c.fillText('blue hour', 34, 70); c.font = '400 20px Georgia'; c.fillText('side A', 38, 100); }); const lp = box(.315, .315, .005, [cream2, cream2, cream2, cream2, new THREE.MeshStandardMaterial({ map: cv, roughness: .55 }), cream2], .72, .752, -.10, hifi); lp.rotation.x = -.20;
    // 스피커
    for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * 1.32, 0, .02); g.rotation.y = -s * .22; hifi.add(g); rbox(.36, .03, .34, .008, walnut, 0, .02, 0, g); for (const x of [-.13, .13]) for (const z of [-.12, .12]) cyl(.010, .012, .26, blk, x, .16, z, g, 10); rbox(.30, .56, .30, .014, walnut, 0, .57, 0, g); box(.272, .53, .010, std('#232427', .85), 0, .57, .150, g); const cone = (y, r) => { mesh(new THREE.TorusGeometry(r, r * .085, 10, 44), blk, 0, y, .157, g); const k = lathe([[r * .96, .012], [r * .84, .016], [r * .74, .008], [r * .30, -.022], [r * .28, -.022]], std('#d8c7a2', .85, 0, { side: THREE.DoubleSide }), 0, y, .150, g, 44); k.rotation.x = Math.PI / 2; const c = ball(r * .31, blk, 0, y, .130, g, 24); c.scale.z = .5; return k; }; cone(.46, .108); cone(.70, .046); cyl(.020, .020, .012, blk, .09, .80, .154, g, 20).rotation.x = Math.PI / 2; }
    // 작은 조명과 책
    books(hifi, .72, .5975, .12, .2, [['#e7dcc8', .022, .22, .16], ['#3b5560', .018, .20, .15]]); }
  // 창가의 큰 화분: 줄기마다 잎이 달린 여인초
  { const pt = lathe([[0, 0], [.13, 0], [.175, .30], [.182, .315], [.168, .315], [.160, .27], [0, .27]], plaster('#d8cdb9'), -3.42, 0, 1.02, room, 48); void pt; cyl(.158, .158, .01, std('#3b2a1f', 1), -3.42, .272, 1.02, room, 28); const lg = new THREE.PlaneGeometry(1, 1, 8, 14), p = lg.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = p.getY(i) + .5, w = Math.pow(Math.sin(Math.PI * Math.min(1, v * .93 + .05)), .62) * .17; p.setXYZ(i, u * w, v * .62, -Math.abs(u) * w * -.32 - v * v * .20 + Math.sin(v * 34) * .0035 * Math.abs(u)); } lg.computeVertexNormals();
    const lt = draw(256, 512, (c) => { const g = c.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, '#37693f'); g.addColorStop(.49, '#4c8350'); g.addColorStop(.5, '#a9c48b'); g.addColorStop(.51, '#4c8350'); g.addColorStop(1, '#315f3a'); c.fillStyle = g; c.fillRect(0, 0, 256, 512); c.strokeStyle = 'rgba(190,215,160,.22)'; c.lineWidth = 2; for (let y = -60; y < 560; y += 15) { c.beginPath(); c.moveTo(128, y + 40); c.quadraticCurveTo(60, y + 18, 0, y); c.moveTo(128, y + 40); c.quadraticCurveTo(196, y + 18, 256, y); c.stroke(); } }), lm = new THREE.MeshPhysicalMaterial({ map: lt, side: THREE.DoubleSide, roughness: .42, clearcoat: .25, clearcoatRoughness: .5 }), sm = std('#6f8f52', .6);
    for (let i = 0; i < 11; i++) { const a = i * 2.4 + .4, h = .62 + (i % 5) * .19, r = .10 + (i % 4) * .055, tip = new THREE.Vector3(-3.42 + Math.cos(a) * r * 1.7, .27 + h, 1.02 + Math.sin(a) * r * 1.7); tube([[-3.42 + Math.cos(a) * .04, .27, 1.02 + Math.sin(a) * .04], [-3.42 + Math.cos(a) * r * .5, .27 + h * .55, 1.02 + Math.sin(a) * r * .5], tip.toArray()], .0075, sm, room, 14); const l = new THREE.Mesh(lg, lm); l.position.copy(tip); l.rotation.order = 'YXZ'; l.rotation.set(.35 + (i % 3) * .20, Math.PI / 2 - a, 0); l.scale.setScalar(.82 + (i % 3) * .14); l.castShadow = l.receiveShadow = true; room.add(l); } }
  // 뒤쪽: 돌아보면 보이는 침실. 원목 벽, 침대, 협탁 등, 액자, 문
  { const bz = 6.62, linen = fabric('#f3efe6', [9, 9]), sand = fabric('#c9b79c', [7, 7]); box(8.4, 3.2, .16, wall, 0, 1.5, bz, room); const sl = []; for (let i = 0; i < 62; i++) sl.push([-2.35 + i * .077, 1.02, bz - .10, .052, 1.95, .035]); inst(new THREE.BoxGeometry(1, 1, 1), walnut, sl, room); box(4.86, .05, .10, walnut, .01, 2.02, bz - .11, room);
    rbox(2.12, .26, 2.05, .05, walnut, 0, .20, 5.50, room); rbox(2.02, .26, 1.98, .10, linen, 0, .44, 5.50, room); rbox(2.14, .13, 1.45, .06, linen, 0, .585, 5.16, room); rbox(2.18, .075, .62, .035, sand, 0, .665, 4.78, room); for (const x of [-.52, .52]) { const q = rbox(.80, .20, .46, .095, linen, x, .74, 6.16, room); q.rotation.x = -.42; const r = rbox(.50, .17, .40, .08, fabric('#8fa3a0', [3, 3]), x * .92, .77, 5.88, room); r.rotation.x = -.55; }
    for (const x of [-1.62, 1.62]) { rbox(.52, .42, .42, .02, walnut, x, .28, 6.28, room); cyl(.07, .08, .02, M.brass, x, .50, 6.30, room); cyl(.008, .008, .22, M.brass, x, .61, 6.30, room); const s = lathe([[.085, .20], [.13, 0]], shade.material, x, .70, 6.30, room); s.castShadow = false; }
    const art = draw(512, 384, (c) => { const g = c.createLinearGradient(0, 0, 0, 384); g.addColorStop(0, '#e9dcc6'); g.addColorStop(.52, '#e2b796'); g.addColorStop(.53, '#5d8a90'); g.addColorStop(1, '#28505b'); c.fillStyle = g; c.fillRect(0, 0, 512, 384); c.fillStyle = '#f6ead2'; c.beginPath(); c.arc(350, 150, 40, 0, 7); c.fill(); c.strokeStyle = 'rgba(250,240,220,.5)'; for (let i = 0; i < 16; i++) { c.lineWidth = 2 + i * .3; c.beginPath(); c.moveTo(0, 215 + i * 11); for (let x = 0; x <= 512; x += 16) c.lineTo(x, 215 + i * 11 + Math.sin(x * .03 + i) * 3); c.stroke(); } }); rbox(1.12, .86, .03, .006, walnut, 0, 2.48, bz - .10, room); const am = mesh(new THREE.PlaneGeometry(1.0, .74), new THREE.MeshStandardMaterial({ map: art, roughness: .8 }), 0, 2.48, bz - .118, room, false); am.rotation.y = Math.PI;
    rbox(1.0, 2.2, .05, .01, walnut, -3.32, 1.10, bz - .09, room); const kn = ball(.03, M.brass, -2.93, 1.05, bz - .14, room, 14); void kn; rbox(1.25, .95, .06, .02, walnut, 3.15, .52, bz - .2, room); rbox(1.25, .05, .46, .012, walnut, 3.15, 1.0, bz - .30, room); const mir = mesh(new THREE.CircleGeometry(.42, 48), new THREE.MeshStandardMaterial({ color: '#dfe7e8', metalness: 1, roughness: .06 }), 3.15, 1.72, bz - .095, room, false); mir.rotation.y = Math.PI; const rg = mesh(new THREE.TorusGeometry(.43, .015, 8, 60), M.brass, 3.15, 1.72, bz - .1, room); void rg; for (const x of [-1.4, 1.4]) { const dl = mesh(new THREE.CircleGeometry(.05, 20), cove.material, x, 2.895, 4.6, room, false); dl.rotation.x = Math.PI / 2; } }

  // ── 바깥 ─────────────────────────────
  const shore = new THREE.CatmullRomCurve3([[-300, -980], [-262, -760], [-232, -560], [-186, -400], [-138, -282], [-92, -190], [-46, -124], [24, -82], [210, -52], [420, -40]].map((a) => new THREE.Vector3(a[0], 0, a[1])));
  // 도시는 원래 해안선을 따라 세우고, 바다와 모래는 오른쪽으로 더 이어 붙인다: 발코니에서 옆을 봐도 끊기지 않게
  const coast = new THREE.CatmullRomCurve3([...shore.points, ...[[620, -52], [830, -96], [1010, -196], [1130, -350], [1190, -540], [1230, -760]].map((a) => new THREE.Vector3(a[0], 0, a[1]))]);
  const sp = coast.getSpacedPoints(330), NS = sp.length - 1, SB = { x0: -640, x1: 1420, z0: -1000, z1: 60 }, sdf = bakeShore(sp, SB, 384), foamTex = foamTexture();
  const wakes = { p: Array.from({ length: 6 }, () => new THREE.Vector4(0, 9999, 1, 0)), v: Array.from({ length: 6 }, () => new THREE.Vector2(1, 0)) };
  const seaHide = [room], sea = makeSea({ sdf, box: SB, level: SEA, foamTex, hide: seaHide, fogK: .00022, wakes, span: 3.5, mid: .42 }); out.add(sea);
  // 발을 담그는 동안만 켜는 맑은 물
  const pool = makeWater({ geometry: new THREE.CircleGeometry(12, 72), res: 512, deep: '#0f6f78', shallow: '#59c9bd', scale: 1.15, chop: .24, distort: .035, ripple: .6, glow: .01, hide: [room, sea], clear: .16, pool: 11 }); pool.rotation.x = -Math.PI / 2; pool.position.set(-14, SEA + .06, -112.5); pool.visible = false; out.add(pool); seaHide.push(pool);
  // 백사장: 물속으로 완만하게 잠긴다
  const sv = [], si = [], prof = [[-46, -3.2], [-14, -.9], [0, -.10], [9, .42], [22, 1.1], [44, 2.2], [70, 2.9], [320, 3.4]], PN = prof.length;
  sp.forEach((p, i) => { const q = sp[Math.min(i + 1, NS)], o = sp[Math.max(i - 1, 0)]; const n = new THREE.Vector3(-(q.z - o.z), 0, q.x - o.x).normalize(); prof.forEach(([w, y]) => sv.push(p.x + n.x * w, SEA + y, p.z + n.z * w)); if (i < NS) for (let k = 0; k < PN - 1; k++) { const a = i * PN + k; si.push(a, a + PN, a + 1, a + 1, a + PN, a + PN + 1); } });
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sv, 3)); sg.setIndex(si); sg.computeVertexNormals();
  mesh(sg, sandMaterial({ sdf, box: SB, foamTex }), 0, 0, 0, out, false);

  // 도시: 유리 고층 + 낮은 상가
  const B = new THREE.BoxGeometry(1, 1, 1), hi = [], lo = [], cap = [];
  const at = (t, off) => { const p = shore.getPointAt(t), q = shore.getPointAt(Math.min(1, t + .01)); const n = new THREE.Vector3(-(q.z - p.z), 0, q.x - p.x).normalize(); return [p.x + n.x * off, p.z + n.z * off]; };
  const city = new City(), glassC = ['#a9bcc8', '#c3cfd6', '#8fa6b5', '#b9c6c9', '#9fb0ba'], aptC = ['#e9e4da', '#ded9d0', '#f0ede6', '#d3d6d6', '#e4d8c8'], shopC = ['#e8e0d2', '#c9beb0', '#d9d9d6', '#b99f8a', '#efe9dd', '#a9b2b5', '#d8c4a8'];
  const face = (t) => { const a = at(t, 0), b = at(t, 40); return Math.atan2(a[0] - b[0], a[1] - b[1]); }, capH = (x, z) => 44 + Math.hypot(x, z) * .36;
  // 앞줄: 해변 도로를 따라 이어지는 상가와 호텔
  for (let t = .10, i = 0; t < .70; i++) { const w = 15 + rnd() * 15, d = 16 + rnd() * 8, h = 13 + rnd() ** 1.6 * 34; t += (w + 1.6) / shore.getLength(); const [x, z] = at(t - (w / 2) / shore.getLength(), 88 + d / 2); if (Math.hypot(x, z - 4) < 44) { rnd(); continue; } city.shop(x, SEA + 3, z, face(t), w, d, h, shopC[i % 7], rnd() * 10); }
  // 뒷줄: 아파트 단지
  for (let i = 0; i < 26; i++) { const t = .09 + i / 26 * .54 + rnd() * .01, [x, z] = at(t, 138 + (i % 3) * 38 + rnd() * 12); if (Math.hypot(x, z - 4) < 60) continue; city.slab(x, SEA + 3, z, face(t) + (rnd() - .5) * .5, 34 + rnd() * 16, 12.5, Math.min(52 + rnd() * 34, capH(x, z)), aptC[i % 5], rnd() * 10); }
  // 마린시티 쪽 초고층
  for (const [t, o, w, h, k] of [[.115, 104, 34, 235, 0], [.150, 128, 38, 272, 1], [.185, 100, 32, 210, 0], [.215, 150, 36, 250, 1], [.255, 112, 32, 188, 0], [.30, 160, 34, 205, 1], [.345, 128, 28, 160, 0], [.40, 168, 30, 172, 1], [.455, 142, 27, 138, 0], [.52, 172, 28, 126, 1], [.09, 170, 34, 220, 1]]) { const [x, z] = at(t, o), hh = Math.min(h, capH(x, z) * 1.06); (k ? city.tri(x, SEA + 3, z, face(t) + rnd(), w, hh, glassC[(t * 100 | 0) % 5], rnd() * 10) : city.sail(x, SEA + 3, z, face(t) + .3, w, hh, glassC[(t * 100 | 0) % 5], rnd() * 10)); }
  // 오른쪽 곶: 만을 감싸는 낮은 산자락과 아파트
  { const cl = coast.getLength(), cat = (s, off) => { const p = coast.getPointAt(s), q = coast.getPointAt(Math.min(1, s + .004)), n = new THREE.Vector3(-(q.z - p.z), 0, q.x - p.x).normalize(); return [p.x + n.x * off, p.z + n.z * off, Math.atan2(-n.x, -n.z)]; }; let s = .60; for (let i = 0; s < .985; i++) { const w = 17 + rnd() * 16, d = 16 + rnd() * 8; s += (w + 2) / cl; const [x, z, a] = cat(Math.min(.99, s), 92 + d / 2); city.shop(x, SEA + 3, z, a, w, d, 11 + rnd() ** 1.5 * 26, shopC[i % 7], rnd() * 10); }
    for (let i = 0; i < 16; i++) { const [x, z, a] = cat(.64 + i / 16 * .34, 150 + (i % 2) * 46); city.slab(x, SEA + 3, z, a + (rnd() - .5) * .4, 36 + rnd() * 14, 12.5, 48 + rnd() * 34, aptC[i % 5], rnd() * 10); }
    for (const [q, o, w, h, k] of [[.70, 128, 34, 150, 0], [.735, 170, 32, 178, 1], [.80, 132, 30, 138, 0], [.88, 160, 34, 164, 1]]) { const [x, z, a] = cat(q, o); (k ? city.tri(x, SEA + 3, z, a + rnd(), w, h, glassC[k + 2], rnd() * 10) : city.sail(x, SEA + 3, z, a + .3, w, h, glassC[k], rnd() * 10)); } }
  city.done(out);
  // 산책로와 해변 도로
  { const v = [], c = [], ix = [], R = [[53, 3.05, '#d9cfbd'], [53.2, 3.5, '#d9cfbd'], [63, 3.5, '#cfc4b1'], [63.1, 3.35, '#5c6064'], [77, 3.35, '#5c6064'], [77.1, 3.5, '#bdb7ac'], [88, 3.5, '#bdb7ac'], [330, 3.6, '#8f9486']], K = R.length, cc = new THREE.Color(); for (let i = 0; i <= NS; i++) { const p = sp[i], q = sp[Math.min(i + 1, NS)], o = sp[Math.max(i - 1, 0)], n = new THREE.Vector3(-(q.z - o.z), 0, q.x - o.x).normalize(); R.forEach(([w, y, k]) => { v.push(p.x + n.x * w, SEA + y, p.z + n.z * w); c.push(...cc.set(k).toArray()); }); if (i < NS) for (let k = 0; k < K - 1; k++) { const a = i * K + k; ix.push(a, a + 1, a + K, a + 1, a + K + 1, a + K); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); mesh(g, outdoor(std('#ffffff', .9, 0, { vertexColors: true })), 0, 0, 0, out, false); }
  // 해변 가로등
  const pl = []; for (let i = 0; i < 46; i++) { const [x, z] = at(.12 + i / 46 * .62, 56); pl.push([x, SEA + 8.6, z, .42]); }
  { const po = [], am = []; for (const [x, y, z] of pl) { po.push([x, y - 2.6, z, .11, 5.2, .11]); am.push([x, y + .30, z, .55, .10, .55]); } const m = outdoor(std('#4a5358', .5, .5)); inst(new THREE.CylinderGeometry(1, 1.5, 1, 7), m, po, out); inst(new THREE.CylinderGeometry(.7, 1, 1, 10), m, am, out); }
  const nightDot = (c, k) => { const m = new THREE.MeshBasicMaterial({ color: c, transparent: true }); m.userData.base = new THREE.Color(c).multiplyScalar(k); return m; };
  const lampM = nightDot('#ffc98a', 5); inst(new THREE.SphereGeometry(1, 8, 6), lampM, pl, out);

  // 광안대교
  gwangan(out, { x: 62, y: SEA, z: -600, ry: -.13 });

  // 먼 산과 섬
  const HILL = '{float a=fbm(vWp.xy*vec2(.012,.020)+3.),b=vn(vWp.xy*vec2(.09,.13)),c=vn(vWp.xy*.35);diffuseColor.rgb*=.50+.62*a+.26*b+.14*c;}';
  const hill = (x, z, w, h, sd, c, ry = 0) => { const g = new THREE.PlaneGeometry(w, h, 420, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { const t = p.getX(i) / w + .5; p.setY(i, h * Math.pow(Math.sin(Math.PI * t), .75) * (.52 + .24 * Math.sin(t * 7 + sd) + .14 * Math.sin(t * 17 + sd * 2) + .05 * Math.sin(t * 47 + sd) + .010 * Math.sin(t * 211 + sd) + .007 * Math.sin(t * 487))); } else p.setY(i, -8); mesh(g, outdoor(std(c, 1), { snow: 0, fx: HILL }), x, SEA, z, out, false).rotation.y = ry; };
  hill(1560, -420, 1500, 190, 3, '#4d6c60', -1.35); hill(1500, 420, 1500, 150, 6, '#55705f', -2.0); hill(-1500, -300, 1700, 230, 4, '#4a665a', 1.35);
  hill(900, -1900, 1500, 210, 2, '#4a6a62'); hill(-900, -1500, 1500, 260, 5, '#456258'); hill(260, -3000, 1500, 150, 1, '#58747a'); hill(1300, -2600, 1500, 190, 8, '#557078');
  const isl = mesh(new THREE.SphereGeometry(1, 24, 12, 0, 6.3, 0, 1.57), outdoor(std('#3f5a4a', 1)), 210, SEA - 1, -760, out, false); isl.scale.set(48, 17, 26);
  const lh = new THREE.Group(); lh.position.set(228, SEA + 13, -757); out.add(lh); cyl(2, 2.8, 15, outdoor(std('#eee', .7)), 0, 7, 0, lh); cyl(1.6, 1.6, 3, std('#b23a30', .6), 0, 16, 0, lh); const beam = ball(1.3, nightDot('#fff0cc', 14), 0, 16, 0, lh, 10);

  // 테트라포드 방파제와 빨간·하얀 등대
  const tp = []; for (let i = 0; i < 190; i++) { const t = rnd(); tp.push([118 + t * 150, SEA + rnd() * 2.6 - .8, -300 - t * 34 + (rnd() - .5) * 13, 2.1, 2.1, 2.1, rnd() * 6, rnd() * 6, rnd() * 6]); }
  const legs = []; for (const d of [[0, 1, 0], [.94, -.33, 0], [-.47, -.33, .82], [-.47, -.33, -.82]]) { const g = new THREE.CylinderGeometry(.30, .40, 1.25, 8); g.translate(0, .62, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...d).normalize())); legs.push(g); }
  inst(mergeGeometries(legs), outdoor(std('#b9b6ac', .9)), tp, out); box(156, 2.4, 6, outdoor(std('#c9c4b8', .9)), 193, SEA + 1.4, -317, out, false).rotation.y = .222;
  const pair = [['#c8402f', 120, -301], ['#eceae2', 268, -334]].map(([c, x, z]) => { const g = new THREE.Group(); g.position.set(x, SEA + 2.4, z); out.add(g); const m = outdoor(std(c, .55)); cyl(1.35, 1.9, 10, m, 0, 5, 0, g); cyl(2.0, 2.0, .5, m, 0, 10.2, 0, g); cyl(1.0, 1.0, 1.9, std('#26343a', .1), 0, 11.3, 0, g, 16); lathe([[0, 1.3], [1.25, 0], [0, 0]], m, 0, 12.2, 0, g, 20); return ball(.6, nightDot(c === '#eceae2' ? '#7dffb0' : '#ff5a45', 12), 0, 11.3, 0, g, 10); });
  // 해변 산책로의 해송: 바닷바람에 기운 줄기, 층층이 퍼진 가지 끝에 솔잎 다발
  { const needle = draw(256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.lineCap = 'round'; for (let k = 0; k < 150; k++) { const a = -Math.PI / 2 + (rnd() - .5) * 2.9, L = 70 + rnd() * 52, x = 128 + (rnd() - .5) * 34, y = 176 + (rnd() - .5) * 40, v = 150 + rnd() * 105; c.strokeStyle = `rgb(${v * .86 | 0},${v | 0},${v * .72 | 0})`; c.lineWidth = 1.8 + rnd() * 1.6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * L * .5, y + Math.sin(a) * L * .55, x + Math.cos(a) * L, y + Math.sin(a) * L + 8); c.stroke(); } });
    const lm = new THREE.MeshStandardMaterial({ map: needle, alphaTest: .30, side: THREE.DoubleSide, roughness: .95, vertexColors: true }), bark = outdoor(std('#6b4f3f', .95)), nl = outdoor(lm, { wind: .12 });
    const make = (seed) => { const tr = [], lv = { p: [], n: [], u: [], c: [], i: [] }, bend = (seed % 2 ? 1 : -1) * (.5 + rnd() * .7), H = 7.2 + rnd() * 1.6, at2 = (t) => new THREE.Vector3(Math.sin(t * 1.9) * bend * t * 1.5, H * t, Math.sin(t * 2.6 + seed) * .32 * t);
      tr.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, .2, .45, .7, .9].map(at2)), 9, .19, 6)); { const g = tr[0], a = g.attributes.position; for (let q = 0; q < a.count; q++) { const t = a.getY(q) / H, c = at2(Math.max(0, t)), k = 1.25 - .85 * t; a.setX(q, c.x + (a.getX(q) - c.x) * k); a.setZ(q, c.z + (a.getZ(q) - c.z) * k); } }
      const pads = [[.99, 0, 0, 1.25]]; for (let q = 0; q < 7; q++) { const t = .50 + q * .068, a = q * 2.4 + seed, r = (1.02 - t) * 2.5 + .75 + rnd() * .5; pads.push([t, Math.cos(a) * r, Math.sin(a) * r, .95 + rnd() * .45]); }
      const col = new THREE.Color(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
      for (const [t, dx, dz, R] of pads) { const o = at2(Math.min(t, .95)), e = new THREE.Vector3(o.x + dx, o.y + .35 + (t > .95 ? .4 : 0), o.z + dz); if (dx || dz) tr.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([o, new THREE.Vector3(o.x + dx * .5, o.y + .05, o.z + dz * .5), e]), 4, .055, 4));
        for (let q = 0; q < 46; q++) { const a = rnd() * 6.283, b = Math.sqrt(rnd()), h = (1 - b * b) * .48 * R * (.35 + .65 * rnd()), px = e.x + Math.cos(a) * b * R * 1.25, pz = e.z + Math.sin(a) * b * R * 1.05, py = e.y + h - .12, s = .40 + rnd() * .26, yaw = rnd() * 6.283, tilt = .35 + rnd() * .75; Y.set(Math.cos(a) * Math.sin(tilt) * b, Math.cos(tilt * b), Math.sin(a) * Math.sin(tilt) * b).normalize(); X.set(Math.cos(yaw), 0, Math.sin(yaw)).addScaledVector(Y, -Math.cos(yaw) * Y.x - Math.sin(yaw) * Y.z).normalize(); Z.crossVectors(X, Y);
          const li = .30 + .70 * Math.min(1, h / (.42 * R)) , base = lv.p.length / 3; col.setRGB(.17 * li + .02, .31 * li + .035, .115 * li + .02).multiplyScalar(.85 + rnd() * .5); for (const [u, w] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { lv.p.push(px + X.x * u * s + Y.x * (w * 2 - .55) * s, py + X.y * u * s + Y.y * (w * 2 - .55) * s, pz + X.z * u * s + Y.z * (w * 2 - .55) * s); lv.n.push(Math.cos(a) * b * .6, .8, Math.sin(a) * b * .6); lv.u.push(u * .5 + .5, w); lv.c.push(col.r, col.g, col.b); } lv.i.push(base, base + 1, base + 2, base, base + 2, base + 3); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(lv.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(lv.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(lv.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(lv.c, 3)); g.setIndex(lv.i); return [mergeGeometries(tr), g]; };
    const kinds = [make(1), make(2), make(3)], put = [[], [], []]; for (let i = 0; i < 64; i++) { const g = i / 3 | 0, [x, z] = at(.13 + g / 21 * .57 + (i % 3) * .0042 + rnd() * .003, 57.5 + rnd() * 5), s = .85 + rnd() * .5; put[i % 3].push([x, SEA + 3.3, z, s, s * (.95 + rnd() * .2), s, rnd() * 6.28]); }
    kinds.forEach(([a, b], k) => { inst(a, bark, put[k], out); inst(b, nl, put[k], out); }); }

  // 배
  const sails = []; const sailM = outdoor(std('#f4f1ea', .9, 0, { side: THREE.DoubleSide }), { snow: 0 });
  for (let i = 0; i < 4; i++) { const g = new THREE.Group(); const hl = ball(1, outdoor(std(['#f5f3ee', '#28455a', '#f5f3ee', '#8e3a30'][i], .5), { snow: 0 }), 0, .6, 0, g, 16); hl.scale.set(6.4, 1.2, 1.6); cyl(.12, .16, 14, std('#ddd', .4), 0, 7.6, 0, g, 8);
    for (const [a, b] of [[-5.2, 12.8], [4.6, 11]]) { const s = new THREE.Shape(); s.moveTo(a > 0 ? .4 : -.3, 1.8); s.lineTo(a, 1.9); s.quadraticCurveTo(a * .45, b * .5, a > 0 ? .4 : -.3, b); mesh(new THREE.ShapeGeometry(s, 8), sailM, 0, 0, a > 0 ? .3 : 0, g, false); }
    const lt = ball(.3, nightDot('#ffe2b0', 9), 0, 14.8, 0, g, 8); g.userData = { x: [-60, 40, 105, 190][i], z: [-235, -330, -205, -410][i], v: [1.6, -1.2, 1.1, -1.8][i], lt }; g.scale.setScalar(1.15); out.add(g); sails.push(g); }
  const ferry = new THREE.Group(); out.add(ferry); { const hs = new THREE.Shape(); hs.moveTo(-32, 5); hs.lineTo(-29, 0); hs.lineTo(27, 0); hs.lineTo(35, 6); const e = mesh(new THREE.ExtrudeGeometry(hs, { depth: 11, bevelEnabled: false }), outdoor(std('#f0f1ee', .5), { snow: 0 }), 0, 0, -5.5, ferry, false); const dk = outdoor(std('#f4f4f1', .5), { windows: 2.4, cell: [2.6, 3], lit: .85, snow: 0 }); box(48, 4, 10, dk, -3, 7.4, 0, ferry, false); box(38, 3.4, 9, dk, -5, 11, 0, ferry, false); box(9, 3, 8, dk, 10, 14, 0, ferry, false); cyl(1.8, 2.2, 6, std('#2e5b78', .5), -12, 15, 0, ferry); }

  // 갈매기: 날개를 따로 접었다 편다
  const gulls = []; const wg = new THREE.BufferGeometry(); { const v = [], ix = [], n = 14; for (let i = 0; i <= n; i++) { const u = i / n, x = u * .74, y = .085 * Math.sin(u * 2.4) - .02 * u, le = -.11 + .10 * u * u - .06 * Math.sin(u * 3.14), w = .20 * (1 - u) ** .55 * (1 - .25 * u) + .012; v.push(x, y, le, x, y + .012 * (1 - u), le + w * .4, x, y - .004, le + w); if (i < n) { const a = i * 3; for (const k of [0, 1]) ix.push(a + k, a + k + 1, a + k + 3, a + k + 3, a + k + 1, a + k + 4); } } wg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); wg.setIndex(ix); } wg.computeVertexNormals();
  const gm = outdoor(std('#f2f3f3', .8, 0, { side: THREE.DoubleSide }), { snow: 0 });
  for (let i = 0; i < 7; i++) { const g = new THREE.Group(); const b = ball(.1, gm, 0, 0, 0, g, 12); b.scale.set(.75, .75, 2.4); const hd = ball(.062, gm, 0, .045, -.25, g, 10); const bk2 = mesh(new THREE.ConeGeometry(.018, .08, 6), std('#e0a03a', .6), 0, .04, -.33, g); bk2.rotation.x = -Math.PI / 2; const R = new THREE.Mesh(wg, gm), L = new THREE.Mesh(wg, gm); L.scale.x = -1; g.add(R, L); g.userData = { R, L, r: 9 + i * 5, cz: -22 - i * 8, y: 1.5 + (i * 1.9) % 7, sp: (.16 + .03 * (i % 3)) * (i % 2 ? 1 : -1), ph: i * 1.7 }; out.add(g); gulls.push(g); }

  // 광안대교 앞바다에서 쏘아 올리는 불꽃. 버튼을 켜고 밤이 되면 시작한다
  const ctx = {}, sky = new THREE.Group(); sky.position.set(10, SEA, -470); sky.scale.setScalar(3.1); out.add(sky); const show = new Fireworks({ parent: sky, origin: new THREE.Vector3(0, 1, 0), spread: 58, height: 52, depth: 12, onBoom: (k, p, s) => ctx.st?.onFire?.(k, p, s) });

  // ── 크리스마스 ───────────────────────
  const xmas = new THREE.Group(); room.add(xmas); xmasTree(xmas, 2.02, 0, .72, 1.0);
  bulbs(xmas, [[-3.9, 2.72, .16], [-2.6, 2.60, .16], [-1.3, 2.72, .16], [0, 2.60, .16], [1.3, 2.72, .16], [2.6, 2.60, .16], [3.9, 2.72, .16]], 64, ['#ffb75e', '#ffd9a0', '#ff8f6b', '#ffcf7a'], .011, .13);
  for (const [x, z, c, s] of [[1.62, .98, '#8f2f2b', .22], [2.42, 1.02, '#2f5745', .18], [1.82, 1.12, '#d8c7a4', .13]]) { rbox(s * 1.2, s * .8, s, .006, std(c, .75), x, s * .4, z, xmas); box(s * 1.215, s * .815, s * .13, std('#e8d5a0', .5), x, s * .4, z, xmas); }

  const glowMats = [lampM, beam.material, ...pair.map((p) => p.material), ...sails.map((s) => s.userData.lt.material)];
  return {
    id: 'ocean', scene, room, xmas, win, sea, show,
    cineSea: { dur: 110, loop: 1, pos: [[-6, SEA + 2.1, -112], [4, SEA + 1.7, -134], [22, SEA + 2.4, -168], [48, SEA + 5.5, -214], [74, SEA + 10, -262], [64, SEA + 7, -318], [26, SEA + 3.2, -352], [-14, SEA + 2.2, -330], [-34, SEA + 2.6, -286]], look: [[14, SEA + 1, -230], [34, SEA + .4, -260], [70, SEA - 1, -300], [110, SEA - 4, -340], [120, SEA - 4, -430], [60, SEA + 2, -520], [-10, SEA + 3, -560], [-20, SEA + 3, -600], [30, SEA + 3, -640]] },
    walk: { n: '발코니 나가기', at: '발코니', path: [[0, 1.42, 3.28], [-1.05, 1.5, 2.75], [-1.2, 1.55, 1.3], [-.55, 1.57, .25], [.10, 1.56, -.72]], look: [[0, 1.2, -4], [-1.2, 1.3, -4], [-.8, 1.3, -8], [0, 0, -30], [6, -8, -90]], dur: 6.5, food: ['hotteok', 'ade'] },
    /** 돛단배 수: 0 없음, 1 멀리 한 척, 4 여럿 */
    boats(n) { const o = [1, 0, 3, 2]; o.forEach((i, k) => { sails[i].visible = k < n; }); },
    dip: { pos: [-14, 0, -112.5], water: SEA + .06, dur: 4.6, pool },
    seat: { at: [-10, SEA + 1.55, -86, .02], deck: [3.9, 3.7], tone: ['#c79f72', '#8a6444'], fov: 52 },
    cam: { pos: [0, 1.42, 3.28], look: [.05, 1.24, 0], fov: 47, range: [.55, .20] },
    fairy: { home: [.70, T, 1.60], fly: [.85, 1.40, 1.15], s: 1 },
    cine: { dur: 36, pos: [[0, 1.42, 3.28], [0, 1.5, .5], [0, 1.6, -4], [-6, -6, -34], [-34, -22.5, -92], [-52, -23.6, -150], [-20, -20, -230], [40, -8, -330], [90, 14, -380]], look: [[0, 1.2, -20], [0, 0, -60], [-10, -14, -90], [-50, -26, -130], [-80, -24, -210], [-30, -20, -330], [40, -4, -520], [60, 18, -640], [40, 22, -900]] },
    precip: { min: new THREE.Vector3(-13, -7, -26), max: new THREE.Vector3(13, 8, -.35) }, shadow: 5.2, env: .34, center: [0, 1, 1.6],
    update(dt, t, e, st) {
      ctx.st = st; show.on = !!st.fire && e.night > .3 && U.uRain.value < .4; show.update(dt, (st.px || 700) * 2.3); U.uFlash.value.copy(show.flash).multiplyScalar(.30);
      openU.value = st.open; { const on = st.playing && !this.still; hifi.userData.v = (hifi.userData.v || 0) + ((on ? 3.49 : 0) - (hifi.userData.v || 0)) * Math.min(1, dt * 1.6); disc.rotation.y -= hifi.userData.v * dt; arm.rotation.y += ((on ? -.50 : .02) - arm.rotation.y) * Math.min(1, dt * 1.4); hifi.userData.vu.color.set('#ffcf8a').multiplyScalar(on ? 1.5 + Math.sin(t * 7) * .12 : .35); }
      const L = e.lamp; lampL.intensity = L * 1.5; fl.intensity = L * 2.2; shade.material.emissiveIntensity = L * 1.5; cove.material.color.set('#ffc98c').multiplyScalar(.25 + L * 1.3);
      cl.material.emissiveIntensity = .05 + .25 * e.amb * (1 - e.night);
      for (const m of glowMats) { m.color.copy(m.userData.base).multiplyScalar(.12 + e.night); m.opacity = .25 + .75 * e.night; }
      beam.material.color.multiplyScalar(.15 + Math.pow(Math.max(0, Math.sin(t * 1.1)), 12) * 1.6);
      for (const [i, g] of sails.entries()) { if (!g.visible) { wakes.p[i].z = 0; wakes.p[i].set(0, 9999, 0, 5); continue; } const u = g.userData; const a = [-30, -70, 10, -120][i], b = 330 + i * 40, W = b - a, q = ((u.x - a + t * Math.abs(u.v) * .45) % (2 * W) + 2 * W) % (2 * W), x = a + W * (.5 - .5 * Math.cos(q / W * Math.PI)), way = Math.sin(q / W * Math.PI), dirX = Math.sign(way) || 1; g.rotation.y = Math.PI * (.5 - .5 * THREE.MathUtils.clamp(way * 9, -1, 1)); g.position.set(x, SEA + .3 + Math.sin(t * .8 + u.x) * .35, u.z); g.rotation.z = Math.sin(t * .6 + u.x) * .05; wakes.p[i].set(x, u.z, 3.4, 5); wakes.v[i].set(dirX, 0); wakes.p[i].z = 3.4 * Math.min(1, Math.abs(way) * 3); }
      ferry.position.set(((t * 5 + 700) % 1500) - 750, SEA + .3, -640); wakes.p[4].set(ferry.position.x, -640, 11, 28); wakes.v[4].set(1, 0);
      for (const g of gulls) { const u = g.userData, a = t * u.sp + u.ph; g.position.set(Math.cos(a) * u.r, u.y + Math.sin(a * 2.3) * 1.1, u.cz + Math.sin(a) * u.r * .7); g.rotation.set(0, -a + (u.sp > 0 ? Math.PI : 0), u.sp > 0 ? .35 : -.35); const f = Math.sin(t * 6 + u.ph) * Math.max(0, Math.sin(t * .7 + u.ph)) * .65 + .12; g.visible = e.night < .7 && U.uRain.value < .5 && g.position.distanceTo(st.cam) > 5; u.R.rotation.z = f; u.L.rotation.z = -f; }
    },
  };
}
