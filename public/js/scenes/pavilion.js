// 연못 정자: 고궁 한옥의 마당은 그대로 두고, 물 위로 나온 정자에 앉아 연못을 바로 앞에 둔다
import * as THREE from 'three';
import { std, box, rbox, cyl, lathe, inst, openBook, laptop, M } from '../engine/props.js';
import { fabric, wood, rnd } from '../engine/textures.js';
import { granite } from '../engine/garden.js';
import { makeSteam } from '../engine/weather.js';
import { build as hanok } from './hanok.js';

export const build = (ctx) => hanok(ctx, ({ place, scene, room, pond, twig, dm, spark, splash, mats, old, dk, maru, G, B, mist }) => {
  // 처마와 풍경, 낙숫물만 남기고 누마루의 방은 걷어 낸다
  const keep = new Set(room.children.filter((o) => o.isLight || o.isGroup || o.material?.isShaderMaterial).filter((o) => o.isLight || o.material || o === place.eave || o === place.bell)); [...room.children].forEach((o) => { if (!keep.has(o)) room.remove(o); });
  for (const o of [twig, spark, splash, dm]) scene.children[1].remove(o);
  const F = G + .62; room.position.set(5.5, F, -6.0); room.rotation.y = .05;
  // 우물마루와 마루 귀틀
  const fl = box(6.5, .10, 5.8, new THREE.MeshStandardMaterial({ map: maru, bumpMap: maru, bumpScale: 1, roughness: .36 }), 0, -.05, 2.35, room); fl.receiveShadow = true; rbox(6.7, .22, .15, .02, dk, 0, -.12, -.52, room); for (const s of [-1, 1]) rbox(.15, .22, 5.8, .02, dk, s * 3.28, -.12, 2.35, room);
  // 물속 돌기둥과 붉은 둥근기둥
  const st = granite([1, 1], .5), red = mats.red, X = 3.02, zs = [-.34, 4.9], pil = [], stone = []; for (const x of [-X, X]) for (const z of zs) { pil.push([x, 1.25, z, .135, 2.55, .135]); stone.push([x, -.95, z, .22, 1.7, .22]); } inst(new THREE.CylinderGeometry(1, 1.05, 1, 30), red, pil, room, true); inst(new THREE.CylinderGeometry(.78, 1, 1, 8), st, stone, room, true);
  // 단청 창방과 낙양각
  box(6.3, .27, .17, mats.beam, 0, 2.41, -.34, room); box(6.5, .10, .28, mats.beam2, 0, 2.60, -.34, room); for (const s of [-1, 1]) { const b = box(5.4, .27, .17, mats.beam, s * X, 2.41, 2.3, room); b.rotation.y = Math.PI / 2; for (const t of [-1, 1]) { const w = box(.44, .20, .05, mats.green, s * (X - .36), 2.18, -.34 + (t > 0 ? 0 : 0), room); w.visible = t > 0; } }
  const ceil = wood('#6f8f7a', '#3f6353', 9, [1.2, 1], .75); box(6.6, .06, 5.6, ceil, 0, 2.94, 2.3, room); const rf = []; for (let i = 0; i < 15; i++) rf.push([-3.0 + i * .43, 2.85, 2.2, .055, .055, 5.4]); inst(new THREE.CylinderGeometry(1, 1, 1, 14).rotateX(Math.PI / 2), wood('#a8734a', '#6b4329', 0, [1, 1], .6), rf, room, true);
  // 계자난간: 가운데는 연못 쪽으로 틔워 둔다
  const rail = std('#8a2f20', .6), hy = std('#2f6d5b', .7), kj = [], pn = [], seg = (x0, z0, x1, z1, ox, oz) => { const L = Math.hypot(x1 - x0, z1 - z0), r = cyl(.030, .030, L + .12, rail, (x0 + x1) / 2 + ox * .13, .435, (z0 + z1) / 2 + oz * .13, room, 16); if (Math.abs(x1 - x0) > .01) r.rotation.z = Math.PI / 2; else r.rotation.x = Math.PI / 2; const n = Math.round(L / .36); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; for (let k = 0; k < 5; k++) { const v = k / 4, c = Math.sin(v * 2.6) * .055 + v * .10; kj.push([x + ox * c, .04 + v * .36, z + oz * c, ox ? .055 : .030, .105, oz ? .055 : .030]); } if (i < n) for (const [y, h] of [[.13, .13], [.27, .035]]) pn.push([x + (x1 - x0) / n / 2 + ox * .03, y, z + (z1 - z0) / n / 2 + oz * .03, ox ? .018 : L / n - .06, h, oz ? .018 : L / n - .06]); } };
  seg(-X + .14, -.48, -1.62, -.48, 0, -1); seg(1.62, -.48, X - .14, -.48, 0, -1); for (const s of [-1, 1]) seg(s * 3.20, -.2, s * 3.20, 4.8, s, 0); inst(B, rail, kj, room, true); inst(B, hy, pn, room, true); for (const x of [-1.62, 1.62]) lathe([[0, .60], [.030, .575], [.042, .545], [.022, .515], [.040, .49], [.040, 0], [0, 0]], rail, x, 0, -.50, room, 22);
  // 낮은 소반 책상, 방석, 다기
  const T = .38; rbox(1.86, .042, .66, .014, dk, 0, T - .021, 1.86, room); for (const a of [-1, 1]) { rbox(.045, T - .04, .50, .01, dk, a * .80, (T - .04) / 2, 1.86, room); } rbox(1.54, .085, .02, .006, dk, 0, T - .09, 1.58, room);
  laptop(room, -.34, T, 1.84, .28, ctx.screenTex, .98); openBook(room, .13, T, 2.00, -.10, .92);
  const cel = new THREE.MeshPhysicalMaterial({ color: '#9fc4b0', roughness: .16, clearcoat: 1, side: THREE.DoubleSide }), tr = cyl(.17, .165, .014, wood('#7a4a30', '#4a2a1a', 0, [1, 1], .4), .64, T + .007, 1.74, room, 40); void tr; const pot = new THREE.Group(); pot.position.set(.60, T + .014, 1.71); room.add(pot); lathe([[0, 0], [.034, 0], [.054, .022], [.053, .046], [.028, .064], [.018, .066]], cel, 0, 0, 0, pot, 36); lathe([[.022, .064], [.012, .074], [.006, .078], [.008, .088], [0, .092]], cel, 0, 0, 0, pot, 24); const sp = cyl(.005, .010, .05, cel, -.062, .042, 0, pot, 12); sp.rotation.z = .9; const hd = cyl(.007, .008, .062, cel, .010, .040, .070, pot, 12); hd.rotation.x = 1.45; pot.add(makeSteam({ count: 8, area: [.01, .01], height: .22, size: .07, speed: .22, alpha: .2, origin: [-.085, .07, 0] })); for (const [x, z] of [[.70, 1.71], [.67, 1.82]]) lathe([[0, 0], [.014, 0], [.016, .005], [.026, .030], [.024, .030], [.014, .008], [0, .007]], cel, x, T + .014, z, room, 28);
  for (const [x, z, c, r] of [[-1.75, 1.6, '#7a3f55', .1], [1.95, 1.3, '#4f7a6d', -.15]]) { const m = rbox(.62, .085, .60, .042, fabric(c, [3, 3]), x, .043, z, room); m.rotation.y = r; }
  // 접은 부채
  { const g = new THREE.Group(); g.position.set(-.72, T + .004, 1.90); g.rotation.y = -.3; room.add(g); for (let i = 0; i < 17; i++) { const b = box(.013, .0014, .19, std(i % 2 ? '#f6ecd6' : '#efe0c2', .9), 0, .0006 * (i % 2), 0, g); const a = -.95 + i * .119; b.position.set(Math.sin(a) * .10, .0006 * (i % 2), -Math.cos(a) * .10); b.rotation.y = -a; } cyl(.008, .008, .004, M.brass, 0, .003, 0, g, 14); }
  // 처마 안쪽 등롱
  const lm = new THREE.MeshStandardMaterial({ color: '#f6e6c4', emissive: '#ffb768', roughness: .9 }); for (const x of [-2.2, 2.2]) { const q = cyl(.105, .105, .24, lm, x, 2.02, .35, room, 6); q.castShadow = false; for (const y of [1.89, 2.15]) cyl(.118, .118, .018, dk, x, y, .35, room, 6); cyl(.003, .003, .5, M.black, x, 2.40, .35, room, 5); for (let k = 0; k < 6; k++) { const a = k * 1.0472; cyl(.005, .005, .25, dk, x + Math.sin(a) * .106, 2.02, .35 + Math.cos(a) * .106, room, 5); } } void rnd;
  room.updateMatrixWorld(true); const old0 = place.update, W = (x, y, z) => room.localToWorld(new THREE.Vector3(x, y, z)).toArray();
  return Object.assign(place, {
    id: 'pavilion', at: room, walk: { n: '물가에 앉기', at: '물가', path: [W(0, 1.22, 3.35), W(-1.3, 1.45, 2.9), W(-1.3, 1.4, 1.2), W(-.4, 1.1, .1), W(0, .72, -.30)], look: [W(0, .86, 0), W(-1.2, .8, -3), W(-.8, .2, -6), W(0, -.4, -7), W(.2, -.55, -7)], dur: 6.5 }, seat: null, win: { set() {} },
    dagwa: { floor: W(0, 0, 0)[1], back: 1.0 },
    dip: { pos: W(0, 0, -.60), yaw: .05, water: pond.wy },
    cam: { pos: [0, 1.22, 3.35], look: [0, .86, 0], fov: 52, range: [.5, .16] }, fairy: { home: [.88, T, 1.98], fly: [.98, 1.05, 1.4], s: 1 },
    cine: { dur: 36, pos: [W(0, 1.22, 3.35), W(0, 1.1, 1.2), W(0, .5, -1.2), W(-1.4, -.45, -3.0), W(-3.2, -.3, -5.4), [0.9, G + .5, -14.6], [4.0, G + 1.6, -17.2], [9.4, G + 2.4, -13.6], [9.2, G + 5, -6]], look: [W(0, .8, -8), W(0, .2, -8), W(0, -.9, -6), [3.4, G - .3, -12], [4.4, G + .4, -13], [8, G + 1.6, -18.6], [8, G + 2.0, -18.8], [3.0, G + 1.4, -12.4], [-1.6, G + 4, -30]] },
    precip: { min: new THREE.Vector3(-13, G - .3, -30), max: new THREE.Vector3(13, 7, -7.6) }, shadow: 9, center: [5.5, G, -8.5], env: .34,
    update(dt, t, e, st) { old0.call(this, dt, t, e, { ...st, open: 1 }); mist.material.uniforms.uK.value *= .35; lm.emissiveIntensity = .10 + e.lamp * 1.9; },
  });
});
