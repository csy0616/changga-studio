// 한남동 골목이 내려다보이는 2층 카페
import * as THREE from 'three';
import { std, M, mesh, box, rbox, cyl, ball, lathe, tube, inst, mug, books, openBook, laptop, slidingWindow, bulbs } from '../engine/props.js';
import { xmasTree } from '../engine/yule.js';
import { wood, plaster, fabric, brick, draw, rnd, reseed } from '../engine/textures.js';
import { outdoor } from '../engine/materials.js';
import { granite } from '../engine/garden.js';
import { makeBag, shop, makeCar, lushTree, bicycle, planter, terrace, umbrellaGeo } from '../engine/street.js';
import { setFood } from '../engine/bake.js';
import { latteSet } from '../engine/latte.js';
import { makePeople, POSE, outfit } from '../engine/people.js';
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
  const win = slidingWindow({ xs: [-2.76, -.92, .92, 2.76], w: 1.86, h: 2.08, y: 1.63, frame: black, bar: .04, muntin: [0, 1], parent: room, moving: [[1, -1.66], [2, 1.66]] });
  for (const x of [-3.68, 3.68]) box(.09, 2.1, .12, black, x, 1.63, 0, room);
  // 창 위 상부 살
  rbox(7.5, .05, .36, .012, oak, 0, .60, .16, room);
  // 창가 바 테이블
  const T = .80; rbox(6.6, .06, .74, .02, oak, 0, T - .03, 1.55, room).userData.keep = 1;
  for (const x of [-3, 0, 3]) box(.05, .75, .5, black, x, .37, 1.55, room).userData.keep = 1;
  laptop(room, -.40, T, 1.50, .28, screenTex, 1.02); openBook(room, .13, T, 1.72, -.12, .96);
  // 라떼
  latteSet(room, .45, T + .001, 1.47, -.55).add(makeSteam({ count: 8, area: [.028, .028], height: .20, size: .07, speed: .2, alpha: .16, origin: [0, .066, 0] }));
  // 딸기 조각 케이크
  setFood(room, 'cake', ['plate', 's0'], 1.10, T + .001, 1.42, { ry: -.55 });
  // 옆자리 손님이 잠깐 비운 자리: 책 몇 권, 커피, 크루아상이 스툴 앞에 한 세트로 놓여 있다
  const pl = lathe([[0, 0], [.07, 0], [.105, .012], [.107, .016], [.07, .006], [0, .005]], std('#51606a', .35), -1.74, T, 1.64, room);
  for (let i = -4; i <= 4; i++) { const r = .031 * (1 - Math.abs(i) * .15), a = i * .30; const s = ball(r, std(['#c98a45', '#b87535'][Math.abs(i) % 2], .5), -1.74 + Math.sin(a) * .062, T + .008 + r * .85, 1.68 - Math.cos(a) * .062, room, 16); s.scale.set(.72, .95, 1.15); s.rotation.y = -a; }
  lathe([[0, 0], [.05, 0], [.078, .012], [.08, .016], [.05, .006], [0, .005]], M.ceramic, -1.80, T, 1.40, room); mug('#cfd8d3', room, -1.80, T + .006, 1.40, .92); books(room, -2.10, T, 1.55, .22, [['#30443d', .03, .24, .18], ['#c9713f', .022, .22, .16], ['#e5dcc8', .024, .2, .15]]);
  // 스툴
  for (const x of [-1.9, 1.75, 2.7]) { const g = new THREE.Group(); g.position.set(x, 0, 2.25); room.add(g); cyl(.17, .165, .045, oak, 0, .60, 0, g); for (let i = 0; i < 4; i++) { const a = i * 1.57 + .78; const l = cyl(.011, .011, .6, black, Math.cos(a) * .15, .3, Math.sin(a) * .15, g, 8); l.rotation.set(Math.sin(a) * .14, 0, -Math.cos(a) * .14); } mesh(new THREE.TorusGeometry(.155, .007, 8, 32), black, 0, .2, 0, g).rotation.x = Math.PI / 2; }
  // 펜던트 조명
  const pend = [], opal = new THREE.MeshStandardMaterial({ color: '#fff3df', emissive: '#ffbd77', roughness: .35 });
  for (const x of [-1.95, .55, 2.15]) { cyl(.003, .003, .50, black, x, 2.78, 1.25, room, 6); cyl(.022, .026, .06, M.brass, x, 2.56, 1.25, room); lathe([[.026, .10], [.06, .085], [.115, .03], [.135, -.03], [.130, -.03], [.110, .022], [.055, .075]], std('#2f3b34', .35, .2, { side: THREE.DoubleSide }), x, 2.47, 1.25, room, 36); const b = ball(.045, opal, x, 2.46, 1.25, room, 24); b.castShadow = false; const l = new THREE.PointLight('#ffb673', 1, 4.5, 2); l.position.set(x, 2.36, 1.3); room.add(l); pend.push(l); }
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
  lushTree(room, { x: 3.05, y: .3, z: .72, h: 1.85, r: .80, n: 1700, cols: ['#7d8f6a', '#93a37d', '#647a58', '#a3ad8c'], leaf: .066, trunk: '#7a6753', clumps: 13, bare: .40 });
  const tt = new THREE.Group(); tt.position.set(1.62, T, 1.50); tt.rotation.y = -.25; room.add(tt); rbox(.40, .07, .32, .012, dark, 0, .035, 0, tt); cyl(.142, .142, .012, M.steel, -.04, .076, 0, tt, 48);
  const lab = draw(512, 512, (c) => { c.fillStyle = '#101011'; c.fillRect(0, 0, 512, 512); for (let r = 80; r < 250; r += 3) { c.strokeStyle = `rgba(255,255,255,${.03 + Math.random() * .06})`; c.beginPath(); c.arc(256, 256, r, 0, 7); c.stroke(); } c.fillStyle = '#c8663c'; c.beginPath(); c.arc(256, 256, 74, 0, 7); c.fill(); c.fillStyle = '#f1e2c6'; c.fillRect(200, 214, 112, 9); c.fillRect(218, 290, 76, 6); c.fillStyle = '#111'; c.beginPath(); c.arc(256, 256, 7, 0, 7); c.fill(); });
  const vinyl = mesh(new THREE.CircleGeometry(.138, 56), new THREE.MeshStandardMaterial({ map: lab, roughness: .28 }), -.04, .084, 0, tt); vinyl.rotation.x = -Math.PI / 2; cyl(.016, .016, .05, M.steel, .15, .095, -.10, tt); tube([[.15, .115, -.10], [.15, .113, .04], [.085, .098, .10]], .004, M.steel, tt);

  // ── 골목 ─────────────────────────────
  const asphalt = outdoor(plaster('#55575b', [34, 3], 16), { snow: .75, fx: '{float a=vn(vWp.xz*60.),b=fbm(vWp.xz*vec2(.35,1.1));diffuseColor.rgb*=.78+.22*a+.34*(b-.35);float w=exp(-pow(abs(abs(abs(vWp.z+7.4)-1.95)-.80)*3.2,2.));diffuseColor.rgb*=1.-.13*w;float cr=smoothstep(.020,.0,abs(vn(vWp.xz*vec2(.9,1.6))-.5));diffuseColor.rgb*=1.-.35*cr*step(.62,vn(vWp.xz*.3));}' }), curb = granite([20, 1], .12), pave = outdoor(plaster('#a99d8b', [30, 3], 14), { fx: '{vec2 q=vWp.xz*vec2(2.5,5.);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q),i=floor(q);float g=min(min(f.x,1.-f.x)*.4,min(f.y,1.-f.y)*.2);diffuseColor.rgb*=.74+.34*h21(i);diffuseColor.rgb*=mix(vec3(1.05,.97,.90),vec3(.94,.98,1.04),h21(i+3.));diffuseColor.rgb*=.45+.55*smoothstep(.004,.018,g);diffuseColor.rgb*=.86+.24*vn(vWp.xz*.9);}' });
  box(140, .1, 8.4, asphalt, 0, G - .05, -7.4, out); box(140, .24, 2.6, pave, 0, G + .02, -2.0, out); box(140, .24, 3.7, pave, 0, G + .02, -13.35, out); box(140, .26, .18, curb, 0, G + .02, -11.5, out); box(140, .26, .18, curb, 0, G + .02, -3.25, out);
  const pl2 = outdoor(std('#e4dfd0', .8), { fx: 'diffuseColor.rgb*=.72+.40*vn(vWp.xz*vec2(7.,19.));' }), dash = []; for (let i = -22; i < 22; i++) dash.push([i * 3, G + .008, -7.4, 1.5, .01, .11]); const zb = []; for (let i = 0; i < 8; i++) zb.push([4.9, G + .008, -4.2 - i * .92, 2.6, .01, .46]); const UB = new THREE.BoxGeometry(1, 1, 1); inst(UB, pl2, dash, out); inst(UB, pl2, zb, out); const mh = mesh(new THREE.CircleGeometry(.34, 32), std('#3a3b3d', .6, .4), -3.4, G + .006, -9.0, out, false); mh.rotation.x = -Math.PI / 2;
  // 건너편 가게들: 가운데 오른쪽을 비워 언덕길과 남산이 보이게 한다
  const bag = makeBag(out), Y0 = G + .14, FZ = -15, sf = '"Nanum Myeongjo","Batang",serif', bk = (a, b, m) => outdoor(brick(a, b, m, [2.2, 2.2])), pw = (c) => outdoor(plaster(c, [1, 1], 14), { fx: '{float s=vn(vec2(vWp.x*5.+vWp.z*5.,vWp.y*.35));diffuseColor.rgb*=.86+.20*s+.08*vn(vWp.xy*1.3);}' });
  shop(out, bag, { x: -15.6, y: Y0, z: FZ, w: 6.6, h: 8.1, wall: pw('#cfc4b2'), kind: 'clothes', sign: { t: '무드', sub: 'WARDROBE', sp: 20 }, trim: '#4a3a2e' });
  shop(out, bag, { x: -8.75, y: Y0, z: FZ, w: 6.9, h: 5.6, wall: bk('#9c5a45', '#7f4637', '#b7a898'), kind: 'bakery', awn: '#3f6152', sign: { t: '온도 베이커리', sub: 'BREAD & BUTTER', x: 0, z: 1.29 * 0 }, trim: '#2f4a3f' });
  shop(out, bag, { x: -1.95, y: Y0, z: FZ, w: 6.3, h: 5.5, wall: pw('#e6ddcc'), kind: 'books', sign: { t: '책방 여름밤', w: 700, col: '#3a2a1f', px: 112, sp: 10 }, trim: '#6b4a32', inner: '#d9c4a0', door: -1 });
  shop(out, bag, { x: 8.95, y: Y0, z: FZ, w: 6.7, h: 5.6, wall: bk('#c4ab8e', '#a98f72', '#d9ccb9'), kind: 'coffee', sign: { t: 'halmo coffee', sub: '한남동 로스터리', px: 110, w: 700 }, trim: '#232424', door: -1 });
  shop(out, bag, { x: 15.6, y: Y0, z: FZ, w: 6.3, h: 8.2, wall: pw('#b8b9b2'), kind: 'flower', awn: '#b8604a', sign: { t: '꽃집 은방울', w: 700, sp: 10 }, trim: '#3c4440' });
  shop(out, bag, { x: 22.4, y: Y0, z: FZ, w: 7.0, h: 5.5, wall: pw('#dccbb1'), kind: 'ceramic', sign: { t: '결 세라믹' }, trim: '#4a3a2e' }); shop(out, bag, { x: -22.6, y: Y0, z: FZ, w: 7.2, h: 5.6, wall: bk('#8d5340', '#744235', '#b0a08f'), kind: 'ceramic', sign: { t: '손끝 공방' }, trim: '#2b2a29' });
  // 거리의 양 끝: 건너편으로 가게가 이어지고, 우리 카페 옆으로도 이웃 가게가 늘어선다
  shop(out, bag, { x: 29.4, y: Y0, z: FZ, w: 6.8, h: 8.1, wall: bk('#a9654c', '#8a4e3b', '#c4b5a4'), kind: 'books', awn: '#3b5568', sign: { t: '필름 사진관', w: 700 }, trim: '#2b2a29' }); shop(out, bag, { x: -29.6, y: Y0, z: FZ, w: 6.6, h: 8.2, wall: pw('#d8cbb6'), kind: 'flower', awn: '#7d8f6a', sign: { t: '초록 식물점', w: 700 }, trim: '#3a4038', door: -1 });
  const nearG = new THREE.Group(); nearG.rotation.y = Math.PI; out.add(nearG); const bag2 = makeBag(nearG), NZ = .74;
  shop(nearG, bag2, { x: -7.75, y: Y0, z: NZ, w: 6.7, h: 5.7, wall: pw('#ddd0bb'), kind: 'flower', awn: '#c07a5c', sign: { t: '소소 꽃방', w: 700 }, trim: '#3c4440' }); shop(nearG, bag2, { x: -14.7, y: Y0, z: NZ, w: 6.9, h: 8.2, wall: bk('#b9836a', '#9c6a53', '#cdbfae'), kind: 'ceramic', sign: { t: '그릇 가게 담', w: 700 }, trim: '#2b2a29', door: -1 });
  shop(nearG, bag2, { x: 7.75, y: Y0, z: NZ, w: 6.7, h: 5.6, wall: bk('#8f6a55', '#765443', '#bfb0a0'), kind: 'books', awn: '#40605a', sign: { t: '레코드 숲', w: 700 }, trim: '#2f3a36', door: -1 }); shop(nearG, bag2, { x: 14.7, y: Y0, z: NZ, w: 6.9, h: 8.1, wall: pw('#c9cac3'), kind: 'clothes', sign: { t: '느린 옷장', w: 700 }, trim: '#4a3a2e' });
  // 거리 살림: 화분, 노천 자리, 자전거, 벤치, 입간판
  for (const [x, z, k, s, c] of [[-11.7, -14.6, 1, 1.0, '#a7644a'], [-11.2, -14.35, 2, 1.0], [-5.9, -14.55, 0, 1.15], [-4.85, -14.6, 3, 1.0, '#7d8580'], [.95, -14.55, 2, 1.1, '#a7644a'], [1.45, -14.4, 1, 1.0], [5.9, -14.55, 1, 1.15, '#3c3f40'], [12.1, -14.6, 0, 1.2], [13.0, -14.3, 2, 1.1], [13.6, -14.0, 2, .9, '#7d8580'], [14.2, -14.3, 3, 1], [18.4, -14.4, 2, 1.1], [-3.0, -2.55, 0, .9], [3.6, -2.5, 2, .95]]) planter(out, x, Y0, z, k, s, c);
  const seats = [[8.6, -13.75, .3], [10.9, -13.8, -.2], [-7.4, -13.75, .15]]; seats.forEach(([x, z, r]) => terrace(out, x, Y0, z, r)); bicycle(out, -.55, Y0, -13.95, .06, '#5f8a80'); bicycle(out, 2.75, Y0, -12.6, .25, '#c9604a', .10);
  { const wd = wood('#a9774a', '#6f4a2c', 0, [1, .2], .6), ir = std('#26282a', .5, .5); for (const x of [-2.7]) { for (let i = 0; i < 3; i++) box(1.7, .035, .12, wd, x, Y0 + .45, -14.45 + i * .14, out); for (const s of [-.7, .7]) box(.05, .45, .40, ir, x + s, Y0 + .22, -14.31, out); } const bd = draw(256, 384, (c) => { c.fillStyle = '#262b28'; c.fillRect(0, 0, 256, 384); c.strokeStyle = '#b98a55'; c.lineWidth = 18; c.strokeRect(9, 9, 238, 366); c.fillStyle = '#f3ead8'; c.textAlign = 'center'; c.font = '700 40px "Nanum Pen Script","Malgun Gothic",sans-serif'; c.fillText('오늘의 커피', 128, 84); c.font = '500 30px "Malgun Gothic",sans-serif'; ['에티오피아', '아인슈페너', '대추라떼'].forEach((t, i) => c.fillText(t, 128, 156 + i * 56)); c.fillStyle = '#e6a45a'; c.beginPath(); c.arc(128, 324, 15, 0, 7); c.fill(); }); for (const [x, z, r] of [[7.0, -13.5, .25]]) { const m = mesh(new THREE.BoxGeometry(.56, .86, .03), [0, 0, 0, 0, 1, 0].map((k) => (k ? outdoor(new THREE.MeshStandardMaterial({ map: bd, roughness: .9 })) : wd)), x, Y0 + .43, z, out); m.rotation.set(-.2, r, 0); } }
  // 전깃줄
  for (const [a, b, h] of [[-26, -11, 6.4], [-11, 2, 6.0], [2, 10.5, 6.2], [10.5, 26, 6.6]]) for (let k = 0; k < 2; k++) tube([[a, G + h + k * .22, -11.9 - k * .1], [(a + b) / 2, G + h - .55 + k * .2, -11.9], [b, G + h + .1 + k * .22, -11.9 - k * .1]], .011, std('#1a1a1b', .8), out, 24);
  // 계단 언덕길
  const steps = []; for (let i = 0; i < 26; i++) steps.push([3.6, G + .1 + i * .155, -15.2 - i * .75, 3.4, .22, .78]); inst(new THREE.BoxGeometry(1, 1, 1), pave, steps, out, true);
  const ln = []; for (let i = 0; i < 5; i++) { const x = i % 2 ? 5.05 : 2.15, z = -16.5 - i * 4, y = G + .35 + i * .82; cyl(.03, .04, 2.6, black, x, y + 1.3, z, out, 8); ln.push([x, y + 2.7, z, .12]); }
  const lanM = new THREE.MeshBasicMaterial({ color: '#ffc27d' }); inst(new THREE.SphereGeometry(1, 14, 10), lanM, ln, out);
  // 언덕 위 집들
  const hs = [], rf = []; for (let i = 0; i < 300; i++) { const z = -27 - rnd() ** 1.2 * 120, x = (rnd() - .5) * (60 + -z * 1.7); if (Math.abs(x - 3.6) < 2.8 && z > -36) continue; const y = G + 1.5 + (-z - 24) * .125 + Math.sin(x * .06) * 1.4; const w = 3.2 + rnd() * 3, h = 3 + rnd() * 3.6, a = (rnd() - .5) * .5; hs.push([x, y + h / 2 - 2, z, w, h + 4, w * .9, a, 0, 0, ['#ddd3c3', '#c98d6d', '#e9e2d6', '#b8b5ac', '#a9654c', '#cbb9a0'][i % 6]]); rf.push([x, y + h + .15, z, w + .5, .4, w * .9 + .5, a, 0, 0, ['#5a6b62', '#7d8580', '#8a4f3c', '#6b6f73'][i % 4]]); }
  inst(new THREE.BoxGeometry(1, 1, 1), outdoor(std('#fff', .85), { windows: .75, cell: [2.1, 2.8], lit: .42, fx: 'diffuseColor.rgb*=.80+.30*vn(vec2(vWp.x*2.+vWp.z,vWp.y*.7));' }), hs, out); inst(new THREE.BoxGeometry(1, 1, 1), outdoor(std('#fff', .9)), rf, out);
  const slope = mesh(new THREE.PlaneGeometry(500, 150), outdoor(std('#6d6a5c', 1)), 0, G - 1 + 9, -99, out, false); slope.rotation.x = -Math.PI / 2 + .124;
  // 남산과 타워
  const ns = new THREE.PlaneGeometry(620, 1, 140, 1), np = ns.attributes.position; for (let i = 0; i < np.count; i++) { const x = np.getX(i); np.setY(i, np.getY(i) > 0 ? 12 + 40 * Math.exp(-(((x - 40) / 115) ** 2)) + 22 * Math.exp(-(((x + 170) / 90) ** 2)) + Math.sin(x * .09) * 1.6 + Math.sin(x * .41) * .9 + rnd() * .8 : -20); } mesh(ns, outdoor(std('#4a5a48', 1), { snow: 0 }), 0, 0, -300, out, false);
  const tw = new THREE.Group(); tw.position.set(44, 49, -300); tw.scale.setScalar(.86); out.add(tw); const twm = outdoor(std('#dfe3e4', .6), { snow: 0 }); cyl(2.2, 3.4, 30, twm, 0, 14, 0, tw); cyl(5.4, 3.6, 5, twm, 0, 31, 0, tw); const twl = cyl(5.5, 5.5, 2.4, new THREE.MeshBasicMaterial({ color: '#7fc4ff' }), 0, 34.6, 0, tw); cyl(4.6, 5, 2.4, twm, 0, 37, 0, tw); cyl(.5, 1.2, 26, outdoor(std('#c9584a', .6), { snow: 0 }), 0, 51, 0, tw); const tip = ball(.8, new THREE.MeshBasicMaterial({ color: '#ff4a3a' }), 0, 64.5, 0, tw, 10);
  // 계단길 옆 담장과 난간, 담쟁이
  for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) box(.24, 1.5, 2.9, outdoor(brick('#a4684f', '#875240', '#bdae9c', [1, .6])), 3.6 + s * 1.86, G + .75 + i * .56, -16.6 - i * 2.8, out); tube([[3.6 + s * 1.5, G + 1.15, -15.3], [3.6 + s * 1.5, G + 5.0, -34]], .022, std('#2a2b2c', .5, .5), out, 4); const iv = []; for (let i = 0; i < 700; i++) { const t = rnd() ** 1.4; iv.push([3.6 + s * (1.70 + rnd() * .03), G + 1.62 + t * 3.8 - rnd() ** 1.6 * 1.1, -15.4 - t * 19, .10, .11, .1, -s * 1.57 + (rnd() - .5), rnd() - .5, rnd() * 6, ['#5d7d46', '#8a6a3c', '#a8553a', '#74904f'][i & 3]]); } inst(new THREE.CircleGeometry(1, 5), outdoor(std('#fff', .8, 0, { side: THREE.DoubleSide }), { wind: .02 }), iv, out); }
  // 멀리 이어지는 골목: 낮은 건물, 뒷골목 집들, 거리 끝을 막아 서는 큰길 건물, 양옆 산줄기
  { const bs = [], tp = [], WC = ['#d9cdbb', '#b9765c', '#cfc8ba', '#a8a79e', '#8f5a47', '#e2d9c9', '#c3a688'], add = (x, z, w, h, d) => { bs.push([x, G + h / 2, z, w, h, d, 0, 0, 0, WC[rnd() * 7 | 0]]); tp.push([x, G + h + .10, z, w + .34, .22, d + .34, 0, 0, 0, ['#8d8d86', '#6b6f73', '#7d8580'][rnd() * 3 | 0]]); if (rnd() > .4) tp.push([x + (rnd() - .5) * w * .5, G + h + .85, z + (rnd() - .5) * d * .4, 1.6, 1.4, 1.5, 0, 0, 0, '#a9a89f']); };
    for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) { add(s * (36.7 + i * 7), FZ - 3.6, 6.7, [8.4, 5.8, 11.2, 8.6, 6.2][i], 7); add(s * (21.8 + i * 7), 4.3, 6.7, [5.8, 11.0, 8.3, 5.9, 8.8][i], 7); } for (let i = 0; i < 12; i++) add(s * (71 + (i % 2) * 6), -46 + i * 8.2, 7.6, 9 + rnd() * 8, 7.4); for (let i = 0; i < 46; i++) add(s * (8 + rnd() * 86), 14 + rnd() * 70, 6 + rnd() * 4, 5 + rnd() * 8, 6 + rnd() * 3); }
    inst(new THREE.BoxGeometry(1, 1, 1), outdoor(std('#fff', .85), { windows: .75, cell: [2.1, 2.8], lit: .46, fx: 'diffuseColor.rgb*=.80+.30*vn(vec2(vWp.x*2.+vWp.z,vWp.y*.7));' }), bs, out); inst(new THREE.BoxGeometry(1, 1, 1), outdoor(std('#fff', .9)), tp, out);
    const gd = mesh(new THREE.PlaneGeometry(520, 260), outdoor(std('#6f6d66', 1)), 0, G - .12, 92, out, false); gd.rotation.x = -Math.PI / 2; for (const s of [-1, 1]) { const q = mesh(new THREE.PlaneGeometry(420, 60), gd.material, s * 280, G - .12, -20, out, false); q.rotation.x = -Math.PI / 2; }
    for (const s of [-1, 1]) { const rg = new THREE.PlaneGeometry(700, 1, 120, 1), a = rg.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i); a.setY(i, a.getY(i) > 0 ? 16 + 14 * Math.exp(-(((x + 90 * s) / 80) ** 2)) + 9 * Math.exp(-(((x - 110) / 60) ** 2)) + Math.sin(x * .07) * 1.5 + rnd() * .8 : -20); } const m = mesh(rg, outdoor(std('#56665a', 1), { snow: 0 }), s * 290, 0, 0, out, false); m.rotation.y = -s * Math.PI / 2; } }
  // 가로수
  const leafC = ['#a3a04c', '#c2ab4b', '#8c9a4e', '#d4b04e', '#7a8c48', '#c98f42'];
  for (const [x, z, h] of [[-12.2, -12.0, 5.0], [-5.3, -12.0, 4.7], [6.0, -12.0, 4.8], [12.4, -12.0, 5.1], [19, -12, 4.8], [-19, -12, 5], [26, -12, 4.9], [-26, -12, 5], [33, -12, 4.8], [-33, -12, 4.7], [40, -12, 5], [-40, -12, 5], [-13.0, -2.2, 4.5], [13.4, -2.2, 4.6], [20.5, -2.2, 4.4], [-20.5, -2.2, 4.4], [28, -2.2, 4.6], [-28, -2.2, 4.6], [-5.9, -2.2, 4.4], [6.2, -2.2, 4.4]]) { lushTree(out, { x, y: G + .1, z, h, r: h * .36, n: Math.abs(x) > 22 ? 1300 : Math.abs(x) > 13 && z > -5 ? 2000 : 3600, cols: leafC, leaf: .118, clumps: 19, bare: .46 }); box(.95, .03, .95, std('#3b3c3e', .6, .4), x, G + .15, z, out); }
  // 가로등
  const post = []; for (const x of [-11, -3.4, 1.7, 9.6, 17]) { cyl(.045, .06, 4.1, black, x, G + 2.1, -11.8, out, 10); box(.7, .05, .06, black, x + .3, G + 4.1, -11.8, out); post.push([x + .6, G + 4.02, -11.8, .13, .06, .1]); const l = new THREE.PointLight('#ffbd7d', 1, 9, 2); l.position.set(x + .6, G + 3.8, -11.8); if (x > -6 && x < 11) { out.add(l); pend.push(l); l.userData.k = 3.2; } }
  const postM = new THREE.MeshBasicMaterial({ color: '#ffd09a' }); inst(new THREE.SphereGeometry(1, 12, 8), postM, post, out);
  // 자동차
  const cars = [], lit = [];
  [['#e9e9e6', 'sedan'], ['#1d2c44', 'suv'], ['#9aa0a5', 'sedan'], ['#efeae0', 'suv'], ['#25302b', 'sedan'], ['#8a2f28', 'suv']].forEach(([c, k], i) => { const { g, wh } = makeCar(out, k, c), dir = i % 2 ? 1 : -1; g.rotation.y = dir > 0 ? 0 : Math.PI; g.userData = { wh, dir, z: dir > 0 ? -5.35 : -9.45, off: i * 17.5 + 6, v: 3.4 + (i >> 1) * .22 }; cars.push(g); });
  // 행인: 걸음, 노천 자리의 손님. 비가 오면 우산을 편다
  const UC = ['#c8463a', '#e2c055', '#4a7a8a', '#efe8da', '#2f3a4a', '#8fae8a', '#d98fa0'], W = [...Array(12)].map((_, i) => ({ d: i % 2 ? 1 : -1, z: i < 9 ? -12.75 - (i % 4) * .27 : -1.7 - (i % 2) * .3, o: i * 4.7, v: .92 + (i % 4) * .11, s: .94 + rnd() * .11, ph: rnd() * 6, w: 1 })), Q = seats.flatMap(([x, z, r], i) => [-1, 1].filter((s) => i || s > 0 || 1).map((s) => ({ x: x + Math.cos(r) * s * .60, z: z - Math.sin(r) * s * .60, a: r - s * Math.PI / 2, ph: rnd() * 6, s: .97, q: s })));
  const PP = [...W, ...Q, { k: 1, x: -8.6, z: -17.6, a: .1, y: .06 }, { k: 1, x: 10.4, z: -18.2, a: -.2, y: .06 }, { k: 1, x: -3.4, z: -17.1, a: 2.4, y: .06 }, { k: 1, x: 15.2, z: -17.4, a: .3, y: .06 }].map((p) => ({ ph: 1, s: 1, ...p })), folk = makePeople(PP.map((p, i) => ({ ...outfit(i % 5 === 3 ? 'casual' : 'winter', rnd), s: p.s })), out, { q: .46 }), ug = umbrellaGeo(), um = inst(ug, outdoor(std('#fff', .6, 0, { side: THREE.DoubleSide }), { snow: .4 }), W.map((_, i) => [0, -90, 0, .60, .60, .60, 0, 0, 0, UC[i % 7]]), out, true), us = inst(new THREE.CylinderGeometry(.008, .008, 1, 6), black, W.map(() => [0, -90, 0]), out), o3 = new THREE.Object3D();
  const people = (t) => { const rain = U.uRain.value > .25 || U.uSnow.value > .5; PP.forEach((p, i) => { if (p.w) { const x = (((t * p.v + p.o) % 48) - 24) * p.d, f = t * p.v * POSE.rate(p.v, 0, p.s) + p.ph; folk.set(i, x, Y0, p.z, p.d * Math.PI / 2, POSE.walk(f, p.v, { phone: i % 6 === 2 && !rain, umb: rain }), { dy: POSE.bob(f) }); const Y = rain ? Y0 + 1.80 * p.s + Math.sin(f * 2) * .012 : -90; o3.position.set(x + p.d * .12, Y + .16, p.z + p.d * .10); o3.rotation.set(0, i, .05); o3.scale.setScalar(.60); o3.updateMatrix(); um.setMatrixAt(i, o3.matrix); o3.position.y = Y - .22; o3.scale.set(1, .72, 1); o3.updateMatrix(); us.setMatrixAt(i, o3.matrix); } else if (p.q) { if (rain) folk.hide(i); else folk.set(i, p.x, Y0, p.z, p.a, POSE.chair(t, p.ph, { sip: i % 2, cross: i % 3 === 0 }), { dy: -.40 }); } else folk.set(i, p.x, Y0 + p.y, p.z, p.a, POSE.stand(t, p.ph + i, { look: i % 2, bow: 1 })); }); folk.done(); um.instanceMatrix.needsUpdate = us.instanceMatrix.needsUpdate = true; };
  um.userData.folk = us.userData.folk = true; bag.flush(); bag2.flush();

  // ── 크리스마스 ───────────────────────
  // 돌아보면: 카페 안쪽. 긴 벤치와 둥근 탁자, 원두 선반, 포스터, 늘어뜨린 등
  { const bz = 6.7, sg = plaster('#c9b79d', [3, 1.4]), gr = std('#33443c', .75), lt2 = new THREE.MeshBasicMaterial({ color: '#ffdca6' }); box(8, 3.2, .16, sg, 0, 1.5, bz, room); box(7.6, 1.12, .05, gr, 0, .56, bz - .10, room); box(7.6, .05, .09, oak, 0, 1.14, bz - .11, room); for (let i = 0; i < 26; i++) box(.018, 1.08, .02, std('#2b3a33', .75), -3.7 + i * .296, .56, bz - .13, room);
    rbox(6.0, .13, .52, .05, fabric('#8a5a3c', [12, 2]), .6, .44, bz - .42, room); box(6.0, .38, .46, oak, .6, .19, bz - .40, room); rbox(6.0, .42, .12, .05, fabric('#8a5a3c', [12, 2]), .6, .78, bz - .20, room); for (const x of [-1.3, .7, 2.7]) { cyl(.30, .30, .03, oak, x, .74, bz - 1.02, room, 40); cyl(.025, .025, .70, black, x, .38, bz - 1.02, room, 14); cyl(.19, .20, .02, black, x, .02, bz - 1.02, room, 28); mug('#efe6d8', room, x + .08, .755, bz - 1.05, .95); cyl(.16, .16, .05, oak, x, .46, bz - 1.72, room, 28); for (let k = 0; k < 3; k++) { const a = k * 2.094, l = cyl(.012, .010, .46, black, x + Math.cos(a) * .12, .23, bz - 1.72 + Math.sin(a) * .12, room, 8); l.rotation.set(Math.sin(a) * .12, 0, -Math.cos(a) * .12); }
      cyl(.004, .004, .95, black, x, 2.50, bz - 1.02, room, 6); lathe([[.02, .12], [.055, .09], [.15, 0]], new THREE.MeshStandardMaterial({ color: '#2d3d36', roughness: .5, side: THREE.DoubleSide }), x, 1.92, bz - 1.02, room, 36); ball(.042, lt2, x, 1.94, bz - 1.02, room, 16).castShadow = false; }
    [['#e8dfcb', '#c4553c', 'SLOW MORNING'], ['#2f4a45', '#f0d9a6', 'HANNAM ROASTERS'], ['#efc7a8', '#2b3d52', 'NO RUSH']].forEach(([a, b, w], i) => { const x = -2.0 + i * 1.3, m = mesh(new THREE.PlaneGeometry(.72, .96), new THREE.MeshStandardMaterial({ map: draw(384, 512, (c) => { c.fillStyle = a; c.fillRect(0, 0, 384, 512); c.fillStyle = b; if (i === 0) { c.beginPath(); c.ellipse(192, 230, 100, 130, .5, 0, 7); c.fill(); c.strokeStyle = a; c.lineWidth = 9; c.beginPath(); c.moveTo(125, 118); c.bezierCurveTo(230, 190, 150, 280, 262, 340); c.stroke(); } else if (i === 1) { for (let k = 0; k < 7; k++) { c.beginPath(); c.arc(192, 290, 150 - k * 22, Math.PI, 0); c.lineWidth = 8; c.strokeStyle = b; c.stroke(); } } else { c.beginPath(); c.arc(192, 220, 92, 0, 7); c.fill(); c.fillRect(60, 340, 264, 12); } c.fillStyle = b; c.font = '700 30px Georgia'; c.textAlign = 'center'; c.fillText(w, 192, 466); }), roughness: .85 }), x, 1.92, bz - .105, room, false); m.rotation.y = Math.PI; rbox(.78, 1.02, .02, .005, oak, x, 1.92, bz - .09, room); }); }
  const xmas = new THREE.Group(); scene.add(xmas); xmasTree(xmas, 2.42, 0, .62, 1.02);
  bulbs(xmas, [[-3.7, 2.64, .1], [-1.85, 2.56, .1], [0, 2.64, .1], [1.85, 2.56, .1], [3.7, 2.64, .1]], 54, ['#ffc27a', '#ff9d6e', '#ffe0ae'], .011, .15);
  const wr = []; for (let i = 0; i < 420; i++) { const a = rnd() * 6.283, r = .19 + (rnd() - .5) * .08; wr.push([-1.84 + Math.cos(a) * r, 1.98 + Math.sin(a) * r, .10 + (rnd() - .3) * .06, .009, .08, .009, 0, rnd() - .5, a + (rnd() - .5) * 1.6, ['#2c5a3c', '#1f452f', '#3b6c47'][i % 3]]); } inst(new THREE.ConeGeometry(1, 1, 4), std('#fff', .9), wr, xmas, true); for (let i = 0; i < 9; i++) ball(.017, std('#b3332c', .3), -1.84 + Math.cos(i * .7) * .19, 1.98 + Math.sin(i * .7) * .19, .15, xmas, 12);
  for (const [a, b] of [[[-11, G + 4.3, -11.8], [-5, G + 4.3, -11.8]], [[-5, G + 4.3, -11.8], [2, G + 4.3, -11.8]], [[2, G + 4.3, -11.8], [10.5, G + 4.3, -11.8]], [[10.5, G + 4.3, -11.8], [17, G + 4.3, -11.8]]]) bulbs(xmas, [a, b], 22, ['#ffd28e', '#ff7f66', '#9fd3ff', '#ffe9b8'], .045, .5);

  return {
    id: 'cafe', scene, room, xmas, win, near: nearG,
    walk: { n: '창가에서 쉬기', at: '창가 바 자리', path: [[0, 1.46, 3.18], [-.95, 1.5, 2.7], [-1.1, 1.45, 1.6], [-.5, 1.32, 1.0], [-.1, 1.26, .86]], look: [[.12, 1.22, -2], [-.8, 1.2, -4], [-.6, 1.1, -6], [0, .6, -9], [0, .35, -12]], dur: 5.5 },
    cam: { pos: [0, 1.46, 3.18], look: [.12, 1.22, 0], fov: 48, range: [.5, .18] },
    fairy: { home: [.72, T, 1.66], fly: [.9, 1.40, 1.2], s: 1 },
    cine: { dur: 28, pos: [[0, 1.46, 3.18], [0, 1.5, .5], [0, 1.3, -3], [-3, .6, -7.4], [1, .9, -10], [3.6, 2.2, -14.5], [3.7, 4.8, -24], [4, 9, -34]], look: [[0, 1.3, -20], [0, .6, -20], [-4, -.4, -14], [-7, .2, -15], [4, 1.2, -20], [4, 4.5, -32], [18, 16, -120], [40, 44, -300]] },
    precip: { min: new THREE.Vector3(-13, G, -20), max: new THREE.Vector3(13, 8, -.35) }, shadow: 11, env: .30, center: [0, -1, -3.5],
    update(dt, t, e, st) {
      const L = Math.max(.22, e.lamp); pend.forEach((l) => { l.intensity = l.userData.k ? e.lamp * l.userData.k : L * 1.15; }); opal.emissiveIntensity = .35 + L * 1.5;
      U.uShop.value = e.lamp * .80; [...bag.signs, ...bag2.signs].forEach((m) => { m.emissiveIntensity = .06 + e.lamp * 1.5; });
      lanM.color.set('#ffb768').multiplyScalar(.5 + e.lamp * 2); postM.color.copy(lanM.color); twl.material.color.set('#6fb8ff').multiplyScalar(.6 + e.night * 2.4); tip.material.color.set('#ff4433').multiplyScalar(.5 + e.night * 3 * (.5 + .5 * Math.sin(t * 2)));
      lit.forEach(([m, c, k]) => m.color.set(c).multiplyScalar(.7 + e.lamp * k));
      vinyl.rotation.z = -t * (st.playing ? 3.5 : 0);
      hiss.material.uniforms.uK.value = Math.max(.15, Math.min(1, Math.sin(t * .32) * 2.2));
      for (const g of cars) { const u = g.userData; g.position.set((((t * u.v + u.off) % 100) - 50) * u.dir, G, u.z); u.wh.forEach((w) => { w.rotation.z = -t * u.v / .335; }); }
      people(t);
    },
  };
}
