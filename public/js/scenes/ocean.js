// 부산 고층 호텔 오션뷰
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { std, M, mesh, box, rbox, cyl, ball, lathe, tube, inst, mug, books, openBook, laptop, curtain, slidingWindow, bulbs, xmasTree } from '../engine/props.js';
import { wood, plaster, fabric, rnd, reseed, draw } from '../engine/textures.js';
import { outdoor } from '../engine/materials.js';
import { makeSea, bakeShore, foamTexture, sandMaterial } from '../engine/sea.js';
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
  // 원목 창턱과 옆 벽 마감
  rbox(8.1, .035, .34, .01, walnut, 0, .035, .22, room); for (const x of [-4.02, 4.02]) rbox(.04, 2.8, .26, .008, walnut, x, 1.42, .15, room);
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
  // 왼쪽: 화분
  const pot = lathe([[0, 0], [.15, 0], [.20, .34], [.185, .35], [.17, .30], [0, .30]], plaster('#cfc6b6'), -3.2, 0, 1.35, room);
  const lf = []; for (let i = 0; i < 34; i++) { const a = i * 2.4, t = i / 34; lf.push([-3.2 + Math.cos(a) * (.10 + .30 * (1 - t)), .55 + t * 1.0, 1.35 + Math.sin(a) * (.10 + .30 * (1 - t)), .22, .34, .22, -a + Math.PI / 2, .9 - t * .7, 0, ['#3d6247', '#4c7551', '#2f5140'][i % 3]]); }
  const ls = new THREE.Shape(); ls.moveTo(0, -.5); ls.bezierCurveTo(.42, -.2, .34, .3, 0, .6); ls.bezierCurveTo(-.34, .3, -.42, -.2, 0, -.5);
  inst(new THREE.ShapeGeometry(ls, 8), std('#fff', .5, 0, { side: THREE.DoubleSide }), lf, room, true); cyl(.012, .018, 1.2, std('#5a4735', 1), -3.2, .85, 1.35, room, 8);

  // ── 바깥 ─────────────────────────────
  const shore = new THREE.CatmullRomCurve3([[-300, -980], [-262, -760], [-232, -560], [-186, -400], [-138, -282], [-92, -190], [-46, -124], [24, -82], [210, -52], [420, -40]].map((a) => new THREE.Vector3(a[0], 0, a[1])));
  const sp = shore.getSpacedPoints(200), SB = { x0: -640, x1: 460, z0: -1000, z1: 40 }, sdf = bakeShore(sp, SB), foamTex = foamTexture();
  const wakes = { p: Array.from({ length: 6 }, () => new THREE.Vector4(0, 9999, 1, 0)), v: Array.from({ length: 6 }, () => new THREE.Vector2(1, 0)) };
  const sea = makeSea({ sdf, box: SB, level: SEA, foamTex, hide: [room], fogK: .00022, wakes }); out.add(sea);
  // 백사장: 물속으로 완만하게 잠긴다
  const sv = [], si = [], prof = [[-46, -3.2], [-14, -.9], [0, -.10], [9, .42], [22, 1.1], [44, 2.2], [70, 2.9], [320, 3.4]], PN = prof.length;
  sp.forEach((p, i) => { const q = sp[Math.min(i + 1, 200)], o = sp[Math.max(i - 1, 0)]; const n = new THREE.Vector3(-(q.z - o.z), 0, q.x - o.x).normalize(); prof.forEach(([w, y]) => sv.push(p.x + n.x * w, SEA + y, p.z + n.z * w)); if (i < 200) for (let k = 0; k < PN - 1; k++) { const a = i * PN + k; si.push(a, a + PN, a + 1, a + 1, a + PN, a + PN + 1); } });
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sv, 3)); sg.setIndex(si); sg.computeVertexNormals();
  mesh(sg, sandMaterial({ sdf, box: SB, foamTex }), 0, 0, 0, out, false);

  // 도시: 유리 고층 + 낮은 상가
  const B = new THREE.BoxGeometry(1, 1, 1), hi = [], lo = [], cap = [];
  const at = (t, off) => { const p = shore.getPointAt(t), q = shore.getPointAt(Math.min(1, t + .01)); const n = new THREE.Vector3(-(q.z - p.z), 0, q.x - p.x).normalize(); return [p.x + n.x * off, p.z + n.z * off]; };
  const tone = ['#c4ccd2', '#aeb9c2', '#d6d3cc', '#98a7b3', '#bfc4c3'];
  for (let i = 0; i < 30; i++) { const [x, z] = at(.10 + rnd() * .50, 84 + rnd() * 170); const w = 17 + rnd() * 14, h = Math.min(75 + rnd() ** 1.4 * 170, 42 + Math.hypot(x, z) * .36); hi.push([x, SEA + h / 2, z, w, h, w * (.7 + rnd() * .5), rnd() * .8, 0, 0, tone[i % 5]]); cap.push([x, SEA + h + 3, z, w * .6, 7, w * .45, 0, 0, 0, '#8d959b']); }
  for (let i = 0; i < 90; i++) { const [x, z] = at(.08 + rnd() * .58, 72 + rnd() * 190); const h = 12 + rnd() * 24; lo.push([x, SEA + h / 2, z, 12 + rnd() * 16, h, 12 + rnd() * 12, rnd() * .8, 0, 0, ['#d8cfc0', '#c9bfb2', '#bfc3c2', '#e2dccf', '#b7a898'][i % 5]]); }
  inst(B, outdoor(std('#ffffff', .55, .1), { windows: .95, cell: [4.6, 3.6], lit: .34, snow: .9 }), hi, out);
  inst(B, outdoor(std('#ffffff', .8), { windows: 1.0, cell: [4.2, 3.6], lit: .4 }), lo, out); inst(B, outdoor(std('#ffffff', .7)), cap, out);
  // 해변 가로등
  const pl = []; for (let i = 0; i < 46; i++) { const [x, z] = at(.12 + i / 46 * .62, 56); pl.push([x, SEA + 8, z, .85]); }
  const nightDot = (c, k) => { const m = new THREE.MeshBasicMaterial({ color: c, transparent: true }); m.userData.base = new THREE.Color(c).multiplyScalar(k); return m; };
  const lampM = nightDot('#ffc98a', 5); inst(new THREE.SphereGeometry(1, 8, 6), lampM, pl, out);

  // 현수교
  const br = new THREE.Group(); br.position.set(40, SEA, -520); br.rotation.y = -.16; out.add(br);
  const steel = outdoor(std('#dfe4e6', .5, .2)); const DY = 27, TX = 175, TH = 112;
  box(1300, 3.2, 15, steel, 60, DY, 0, br, false); box(1300, 2.6, 15.4, outdoor(std('#a9b3b8', .6)), 60, DY - 5, 0, br, false);
  const truss = []; for (let i = 0; i < 180; i++) truss.push([-585 + i * 7.2, DY - 2.4, 7.4, .5, 6.2, .5, 0, 0, i % 2 ? .75 : -.75]); inst(B, steel, truss, br);
  for (const x of [-TX, TX]) { for (const z of [-9, 9]) { box(6, TH, 5, steel, x, TH / 2, z, br, false); } for (const y of [DY + 24, TH - 26, TH - 3]) box(5, 5, 18, steel, x, y, 0, br, false); box(24, 9, 32, outdoor(plaster('#b8b4aa')), x, 2, 0, br, false); }
  const piers = []; for (let x = -560; x < 720; x += 62) if (Math.abs(Math.abs(x) - TX) > 24 && Math.abs(x) > TX + 90) piers.push([x, DY / 2 - 3, 0, 5, DY, 12]); inst(B, steel, piers, br);
  const cabY = (x) => { const a = Math.abs(x); return a <= TX ? DY + 7 + (TH - DY - 7) * (a / TX) ** 2 : Math.max(DY + 1, TH - (TH - DY) * ((a - TX) / 135) ** .92); };
  const led = new THREE.ShaderMaterial({ uniforms: { ...U }, vertexShader: 'varying float vX;varying float vF;void main(){vX=position.x;vec4 m=modelViewMatrix*vec4(position,1.);vF=-m.z;gl_Position=projectionMatrix*m;}',
    fragmentShader: `varying float vX;varying float vF;uniform float uTime,uNight;uniform vec3 uFogCol,uHor;void main(){vec3 a=mix(vec3(.15,.55,1.),vec3(.95,.35,.7),.5+.5*sin(vX*.012-uTime*.25));a=mix(a,vec3(1.,.75,.35),.5+.5*sin(vX*.007+uTime*.17));
      vec3 c=mix(vec3(.62,.66,.68)*(.25+uHor),a*2.6,smoothstep(.2,.8,uNight));gl_FragColor=vec4(mix(uFogCol,c,exp(-vF*.00045)),1.);}` });
  for (const z of [-9, 9]) { const pts = []; for (let x = -TX - 135; x <= TX + 135; x += 9) pts.push([x, cabY(x), z]); tube(pts, .95, led, br, 180); }
  const hang = []; for (let x = -TX - 126; x <= TX + 126; x += 9) { const y = cabY(x); if (y - DY > 3) hang.push([x, (y + DY) / 2, 9, .28, y - DY, .28]); } inst(B, steel, hang, br);
  const edge = box(1300, .9, .6, led, 60, DY + 2.2, 8.2, br, false);
  // 다리 위 차량 불빛
  const carN = 90, cp = new Float32Array(carN * 3), cs = new Float32Array(carN); for (let i = 0; i < carN; i++) { cp.set([rnd() * 1300, DY + 3.2, i % 2 ? 4 : 7], i * 3); cs[i] = (i % 2 ? 1 : -1) * (14 + rnd() * 8); }
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(cp, 3)); cg.setAttribute('aV', new THREE.BufferAttribute(cs, 1));
  const cars = new THREE.Points(cg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U }, vertexShader: 'attribute float aV;uniform float uTime;varying float vD;void main(){vec3 p=position;p.x=mod(p.x+uTime*aV,1300.)-590.;vD=aV;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=2.6;}', fragmentShader: 'uniform float uNight;varying float vD;void main(){vec3 c=vD>0.?vec3(1.,.93,.78):vec3(1.,.18,.12);gl_FragColor=vec4(c*2.2,smoothstep(.15,.6,uNight));}' })); cars.frustumCulled = false; br.add(cars);

  // 먼 산과 섬
  const hill = (x, z, w, h, sd, c) => { const g = new THREE.PlaneGeometry(w, h, 90, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { const t = p.getX(i) / w + .5; p.setY(i, h * Math.pow(Math.sin(Math.PI * t), .75) * (.52 + .24 * Math.sin(t * 7 + sd) + .14 * Math.sin(t * 17 + sd * 2) + .05 * Math.sin(t * 47 + sd))); } else p.setY(i, -8); mesh(g, outdoor(std(c, 1), { snow: 0 }), x, SEA, z, out, false); };
  hill(900, -1900, 1500, 210, 2, '#4a6a62'); hill(-900, -1500, 1500, 260, 5, '#456258'); hill(260, -3000, 1500, 150, 1, '#58747a'); hill(1300, -2600, 1500, 190, 8, '#557078');
  const isl = mesh(new THREE.SphereGeometry(1, 24, 12, 0, 6.3, 0, 1.57), outdoor(std('#3f5a4a', 1)), 210, SEA - 1, -760, out, false); isl.scale.set(48, 17, 26);
  const lh = new THREE.Group(); lh.position.set(228, SEA + 13, -757); out.add(lh); cyl(2, 2.8, 15, outdoor(std('#eee', .7)), 0, 7, 0, lh); cyl(1.6, 1.6, 3, std('#b23a30', .6), 0, 16, 0, lh); const beam = ball(1.3, nightDot('#fff0cc', 14), 0, 16, 0, lh, 10);

  // 테트라포드 방파제와 빨간·하얀 등대
  const tp = []; for (let i = 0; i < 190; i++) { const t = rnd(); tp.push([118 + t * 150, SEA + rnd() * 2.6 - .8, -300 - t * 34 + (rnd() - .5) * 13, 2.1, 2.1, 2.1, rnd() * 6, rnd() * 6, rnd() * 6]); }
  const legs = []; for (const d of [[0, 1, 0], [.94, -.33, 0], [-.47, -.33, .82], [-.47, -.33, -.82]]) { const g = new THREE.CylinderGeometry(.30, .40, 1.25, 8); g.translate(0, .62, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...d).normalize())); legs.push(g); }
  inst(mergeGeometries(legs), outdoor(std('#b9b6ac', .9)), tp, out); box(156, 2.4, 6, outdoor(std('#c9c4b8', .9)), 193, SEA + 1.4, -317, out, false).rotation.y = .222;
  const pair = [['#c8402f', 120, -301], ['#eceae2', 268, -334]].map(([c, x, z]) => { const g = new THREE.Group(); g.position.set(x, SEA + 2.4, z); out.add(g); const m = outdoor(std(c, .55)); cyl(1.35, 1.9, 10, m, 0, 5, 0, g); cyl(2.0, 2.0, .5, m, 0, 10.2, 0, g); cyl(1.0, 1.0, 1.9, std('#26343a', .1), 0, 11.3, 0, g, 16); lathe([[0, 1.3], [1.25, 0], [0, 0]], m, 0, 12.2, 0, g, 20); return ball(.6, nightDot(c === '#eceae2' ? '#7dffb0' : '#ff5a45', 12), 0, 11.3, 0, g, 10); });
  // 해변 산책로 소나무
  const pn = []; for (let i = 0; i < 70; i++) { const [x, z] = at(.14 + rnd() * .56, 58 + rnd() * 10); const h = 5 + rnd() * 4; for (let k = 0; k < 4; k++) pn.push([x + (rnd() - .5) * 3, SEA + 3 + h * (.62 + k * .13), z + (rnd() - .5) * 3, 2.6 - k * .35, .9, 2.4 - k * .3, rnd() * 6, 0, 0, ['#3c5a3e', '#4a6a48', '#31503a'][k % 3]]); }
  inst(new THREE.IcosahedronGeometry(1, 2), outdoor(std('#fff', .95)), pn, out);

  // 배
  const sails = []; const sailM = outdoor(std('#f4f1ea', .9, 0, { side: THREE.DoubleSide }), { snow: 0 });
  for (let i = 0; i < 4; i++) { const g = new THREE.Group(); const hl = ball(1, outdoor(std(['#f5f3ee', '#28455a', '#f5f3ee', '#8e3a30'][i], .5), { snow: 0 }), 0, .6, 0, g, 16); hl.scale.set(6.4, 1.2, 1.6); cyl(.12, .16, 14, std('#ddd', .4), 0, 7.6, 0, g, 8);
    for (const [a, b] of [[-5.2, 12.8], [4.6, 11]]) { const s = new THREE.Shape(); s.moveTo(a > 0 ? .4 : -.3, 1.8); s.lineTo(a, 1.9); s.quadraticCurveTo(a * .45, b * .5, a > 0 ? .4 : -.3, b); mesh(new THREE.ShapeGeometry(s, 8), sailM, 0, 0, a > 0 ? .3 : 0, g, false); }
    const lt = ball(.3, nightDot('#ffe2b0', 9), 0, 14.8, 0, g, 8); g.userData = { x: [-60, 40, 105, 190][i], z: [-235, -330, -205, -410][i], v: [1.6, -1.2, 1.1, -1.8][i], lt }; g.scale.setScalar(1.15); if (g.userData.v < 0) g.rotation.y = Math.PI; out.add(g); sails.push(g); }
  const ferry = new THREE.Group(); out.add(ferry); { const hs = new THREE.Shape(); hs.moveTo(-32, 5); hs.lineTo(-29, 0); hs.lineTo(27, 0); hs.lineTo(35, 6); const e = mesh(new THREE.ExtrudeGeometry(hs, { depth: 11, bevelEnabled: false }), outdoor(std('#f0f1ee', .5), { snow: 0 }), 0, 0, -5.5, ferry, false); const dk = outdoor(std('#f4f4f1', .5), { windows: 2.4, cell: [2.6, 3], lit: .85, snow: 0 }); box(48, 4, 10, dk, -3, 7.4, 0, ferry, false); box(38, 3.4, 9, dk, -5, 11, 0, ferry, false); box(9, 3, 8, dk, 10, 14, 0, ferry, false); cyl(1.8, 2.2, 6, std('#2e5b78', .5), -12, 15, 0, ferry); }

  // 갈매기: 날개를 따로 접었다 편다
  const gulls = []; const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .10, 0, 0, -.12, .34, .07, -.05, .34, .07, .07, .76, .0, .12], 3)); wg.setIndex([0, 2, 1, 0, 3, 2, 3, 4, 2]); wg.computeVertexNormals();
  const gm = outdoor(std('#f2f3f3', .8, 0, { side: THREE.DoubleSide }), { snow: 0 });
  for (let i = 0; i < 7; i++) { const g = new THREE.Group(); const b = ball(.1, gm, 0, 0, 0, g, 12); b.scale.set(.75, .75, 2.4); const hd = ball(.062, gm, 0, .045, -.25, g, 10); const bk2 = mesh(new THREE.ConeGeometry(.018, .08, 6), std('#e0a03a', .6), 0, .04, -.33, g); bk2.rotation.x = -Math.PI / 2; const R = new THREE.Mesh(wg, gm), L = new THREE.Mesh(wg, gm); L.scale.x = -1; g.add(R, L); g.userData = { R, L, r: 9 + i * 5, cz: -22 - i * 8, y: 1.5 + (i * 1.9) % 7, sp: (.16 + .03 * (i % 3)) * (i % 2 ? 1 : -1), ph: i * 1.7 }; out.add(g); gulls.push(g); }

  // ── 크리스마스 ───────────────────────
  const xmas = new THREE.Group(); room.add(xmas); xmasTree(xmas, 2.02, 0, .72, 1.0);
  bulbs(xmas, [[-3.9, 2.72, .16], [-2.6, 2.60, .16], [-1.3, 2.72, .16], [0, 2.60, .16], [1.3, 2.72, .16], [2.6, 2.60, .16], [3.9, 2.72, .16]], 64, ['#ffb75e', '#ffd9a0', '#ff8f6b', '#ffcf7a'], .011, .13);
  for (const [x, z, c, s] of [[1.62, .98, '#8f2f2b', .22], [2.42, 1.02, '#2f5745', .18], [1.82, 1.12, '#d8c7a4', .13]]) { rbox(s * 1.2, s * .8, s, .006, std(c, .75), x, s * .4, z, xmas); box(s * 1.215, s * .815, s * .13, std('#e8d5a0', .5), x, s * .4, z, xmas); }

  const glowMats = [lampM, beam.material, ...pair.map((p) => p.material), ...sails.map((s) => s.userData.lt.material)];
  return {
    id: 'ocean', scene, room, xmas, win, sea,
    cam: { pos: [0, 1.42, 3.28], look: [.05, 1.24, 0], fov: 47, range: [.55, .20] },
    fairy: { home: [.70, T, 1.60], fly: [.85, 1.40, 1.15], s: 1 },
    cine: { dur: 36, pos: [[0, 1.42, 3.28], [0, 1.5, .5], [0, 1.6, -4], [-6, -6, -34], [-34, -22.5, -92], [-52, -23.6, -150], [-20, -20, -230], [40, -8, -330], [90, 14, -380]], look: [[0, 1.2, -20], [0, 0, -60], [-10, -14, -90], [-50, -26, -130], [-80, -24, -210], [-30, -20, -330], [40, -4, -520], [60, 18, -640], [40, 22, -900]] },
    precip: { min: new THREE.Vector3(-13, -7, -26), max: new THREE.Vector3(13, 8, -.35) }, shadow: 5.2, env: .34, center: [0, 1, 1.6],
    update(dt, t, e, st) {
      openU.value = st.open;
      const L = e.lamp; lampL.intensity = L * 1.5; fl.intensity = L * 2.2; shade.material.emissiveIntensity = L * 1.5; cove.material.color.set('#ffc98c').multiplyScalar(.25 + L * 1.3);
      cl.material.emissiveIntensity = .05 + .25 * e.amb * (1 - e.night);
      for (const m of glowMats) { m.color.copy(m.userData.base).multiplyScalar(.12 + e.night); m.opacity = .25 + .75 * e.night; }
      beam.material.color.multiplyScalar(.15 + Math.pow(Math.max(0, Math.sin(t * 1.1)), 12) * 1.6);
      for (const [i, g] of sails.entries()) { const u = g.userData; const x = ((u.x + t * u.v + 400) % 800 + 800) % 800 - 400; g.position.set(x, SEA + .3 + Math.sin(t * .8 + u.x) * .35, u.z); g.rotation.z = Math.sin(t * .6 + u.x) * .05; wakes.p[i].set(x, u.z, 3.4, 5); wakes.v[i].set(Math.sign(u.v), 0); }
      ferry.position.set(((t * 5 + 700) % 1500) - 750, SEA + .3, -640); wakes.p[4].set(ferry.position.x, -640, 11, 28); wakes.v[4].set(1, 0);
      for (const g of gulls) { const u = g.userData, a = t * u.sp + u.ph; g.visible = e.night < .7 && U.uRain.value < .5; g.position.set(Math.cos(a) * u.r, u.y + Math.sin(a * 2.3) * 1.1, u.cz + Math.sin(a) * u.r * .7); g.rotation.set(0, -a + (u.sp > 0 ? Math.PI : 0), u.sp > 0 ? .35 : -.35); const f = Math.sin(t * 6 + u.ph) * Math.max(0, Math.sin(t * .7 + u.ph)) * .65 + .12; u.R.rotation.z = f; u.L.rotation.z = -f; }
    },
  };
}
