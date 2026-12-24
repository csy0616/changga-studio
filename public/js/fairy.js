// 창가 요정 '몽이'. 몸은 선반 가공(Lathe) 곡면, 표정과 날개는 코드로 움직인다.
import * as THREE from 'three';
import { std, mesh, ball, lathe, tube, inst } from './engine/props.js';
import { fabric } from './engine/textures.js';

export const STAGES = [[0, '씨앗'], [60, '새싹'], [300, '꽃봉오리'], [900, '꽃']]; // 누적 집중(분)
export const stageOf = (min) => STAGES.reduce((a, s, i) => (min >= s[0] ? i : a), 0);

export function makeFairy() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const skin = new THREE.MeshPhysicalMaterial({ color: '#f4e6cf', roughness: .72, sheen: 1, sheenColor: new THREE.Color('#ffd9b0'), sheenRoughness: .5, emissive: '#ffb977', emissiveIntensity: .1 });
  // 물방울처럼 아래가 도톰한 몸
  const pts = []; for (let i = 0; i <= 34; i++) { const t = i / 34, a = t * Math.PI; pts.push([Math.max(0, Math.sin(a) * (.072 - .017 * t - .012 * t * t)), .074 - Math.cos(a) * .074 + t * t * .018]); }
  lathe(pts, skin, 0, 0, 0, body, 48);
  const F = (y) => { const c = (.074 - y) / .074; return Math.sqrt(Math.max(0, 1 - c * c)) * .061; };
  const eyeM = new THREE.MeshPhysicalMaterial({ color: '#2a1d1a', roughness: .08, clearcoat: 1 }), hiM = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const eyes = [-1, 1].map((s) => { const e = new THREE.Group(); e.position.set(s * .0225, .090, .0535); e.rotation.y = s * .30; body.add(e); const b = ball(.0082, eyeM, 0, 0, 0, e, 20); b.scale.set(.86, 1.22, .5); ball(.0024, hiM, -.002, .0042, .0042, e, 10); ball(.0012, hiM, .0026, -.003, .0042, e, 8); return e; });
  const closed = [-1, 1].map((s) => { const m = mesh(new THREE.TorusGeometry(.0078, .0013, 6, 18, Math.PI), std('#3a2723', .6), s * .0225, .087, .0585, body, false); m.rotation.set(0, s * .30, 0); m.visible = false; return m; });
  const mouth = mesh(new THREE.TorusGeometry(.0052, .0011, 6, 16, Math.PI), std('#7a3b32', .6), 0, .0785, .0610, body, false); mouth.rotation.z = Math.PI;
  for (const s of [-1, 1]) { const c = mesh(new THREE.CircleGeometry(.0082, 20), new THREE.MeshBasicMaterial({ color: '#f08c72', transparent: true, opacity: .42, depthWrite: false }), s * .0365, .0755, .0508, body, false); c.rotation.y = s * .66; c.scale.y = .7; }
  const arms = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(s * .058, .064, .016); body.add(a); const m = mesh(new THREE.CapsuleGeometry(.0088, .018, 6, 14), skin, s * .006, -.012, .004, a); m.rotation.z = s * .5; return a; });
  const feet = [-1, 1].map((s) => { const f = ball(.0145, std('#d9a679', .8), s * .027, .006, .018, body, 18); f.scale.set(.95, .6, 1.35); return f; });
  // 날개: 막에 결이 비치는 반투명 재질
  const wingM = new THREE.MeshPhysicalMaterial({ color: '#d8f0ee', transparent: true, opacity: .46, roughness: .15, iridescence: 1, iridescenceIOR: 1.5, side: THREE.DoubleSide, depthWrite: false, emissive: '#9fe0d8', emissiveIntensity: .25 });
  const wing = (w, h) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(w * .3, h * .9, w * .95, h * 1.05, w, h * .55); s.bezierCurveTo(w * 1.02, h * .1, w * .5, -h * .12, 0, 0); return new THREE.ShapeGeometry(s, 14); };
  const wings = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * .018, .075, -.045); body.add(p); const a = mesh(wing(.095, .085), wingM, 0, 0, 0, p, false), b = mesh(wing(.065, .05), wingM, 0, -.008, -.002, p, false); b.rotation.z = -.75; p.scale.x = s; a.renderOrder = b.renderOrder = 4; return p; });
  // 머리 위: 자라는 정도에 따라 바뀐다
  const leafM = std('#6f9d58', .55, 0, { side: THREE.DoubleSide }), stages = [0, 1, 2, 3].map(() => { const s = new THREE.Group(); s.position.y = .160; body.add(s); return s; });
  const leaf = (p, y, a, k = 1) => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(.014, .012, 0, .034); sh.quadraticCurveTo(-.014, .012, 0, 0); const l = mesh(new THREE.ShapeGeometry(sh, 8), leafM, 0, y, 0, p); l.rotation.set(0, 0, a); l.scale.setScalar(k); return l; };
  const stem = (p, h) => tube([[0, -.004, 0], [.002, h * .5, 0], [0, h, 0]], .0017, leafM, p, 10);
  { const a = ball(.0125, std('#a8703f', .55), 0, .007, 0, stages[0], 18); a.scale.set(.85, 1.15, .85); }
  stem(stages[1], .018); leaf(stages[1], .016, .85); leaf(stages[1], .016, -.85);
  stem(stages[2], .026); leaf(stages[2], .012, .95, .8); leaf(stages[2], .012, -.95, .8); { const b = ball(.0105, std('#f0a19a', .5), 0, .034, 0, stages[2], 18); b.scale.set(.8, 1.3, .8); }
  stem(stages[3], .024); leaf(stages[3], .010, 1.05, .8); leaf(stages[3], .010, -1.05, .8); { const f = new THREE.Group(); f.position.set(0, .032, .002); f.rotation.x = .5; stages[3].add(f); for (let i = 0; i < 6; i++) { const p = ball(.0088, std('#f6b9b0', .5), Math.cos(i * 1.047) * .0125, Math.sin(i * 1.047) * .0125, 0, f, 14); p.scale.set(1, 1, .4); } ball(.0065, std('#f2c14e', .5), 0, 0, .003, f, 14); }
  // 겨울 목도리
  const scarf = new THREE.Group(); body.add(scarf); { const m = fabric('#b5483a', [10, 1]); const t = mesh(new THREE.TorusGeometry(.0585, .0095, 10, 36), m, 0, .056, .001, scarf); t.rotation.x = Math.PI / 2; t.scale.set(1.04, 1.04, .85); const e = mesh(new THREE.BoxGeometry(.016, .036, .006), m, .030, .036, .060, scarf); e.rotation.set(-.15, .4, .15); }
  // 공부할 때 드는 작은 책
  const book = new THREE.Group(); book.position.set(0, .048, .079); book.rotation.x = -.75; body.add(book); for (const s of [-1, 1]) { const c = mesh(new THREE.BoxGeometry(.026, .034, .0025), std('#3f6f73', .7), s * .0125, 0, 0, book); c.rotation.y = -s * .28; const p = mesh(new THREE.BoxGeometry(.0235, .031, .003), std('#f5efdf', .9), s * .0122, 0, .0018, book); p.rotation.y = -s * .28; }
  const light = new THREE.PointLight('#ffcf94', .1, .9, 2); light.position.y = .1; g.add(light);
  // 가루 빛
  const N = 26, sp = new Float32Array(N * 3), dust = []; for (let i = 0; i < N; i++) dust.push({ p: new THREE.Vector3(0, -9, 0), v: new THREE.Vector3(), l: 0 });
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); const dots = new THREE.Points(dg, new THREE.PointsMaterial({ color: new THREE.Color('#ffd79a').multiplyScalar(2), size: .009, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .9 })); dots.frustumCulled = false;
  const hit = mesh(new THREE.SphereGeometry(.115, 12, 10), new THREE.MeshBasicMaterial({ visible: false }), 0, .085, 0, g, false);

  const st = { mode: 'sit', anchor: null, t: 0, jump: 0, spin: 0, talk: 0, stage: -1, blink: 2, pos: new THREE.Vector3(), head: new THREE.Vector3(), first: true };
  const to = new THREE.Vector3(), prev = new THREE.Vector3(); let di = 0;
  return {
    g, dots, hit, st,
    place(anchor) { st.anchor = anchor; st.first = true; g.scale.setScalar(1.34 * anchor.s); },
    poke() { st.jump = 1; st.spin = 1; for (let i = 0; i < 16; i++) this.spark(.35); },
    cheer() { st.jump = 1; for (let i = 0; i < 20; i++) this.spark(.5); },
    talk(s = 2.4) { st.talk = s; },
    spark(v) { const d = dust[di = (di + 1) % N]; d.p.copy(g.position); d.p.y += .13; d.p.x += (Math.random() - .5) * .12; d.v.set((Math.random() - .5) * v, Math.random() * v, (Math.random() - .5) * v); d.l = 1; },
    update(dt, t, { mode, minutes, winter, lamp, still, kx = 1 }) {
      if (!st.anchor) return; const A = st.anchor; st.mode = mode; const flying = mode === 'fly';
      if (flying) to.set(A.fly[0] + Math.sin(t * .42) * .34, A.fly[1] + Math.sin(t * .9) * .07 + Math.sin(t * .31) * .06, A.fly[2] + Math.sin(t * .27) * .14); else to.set(...A.home);
      if (still && flying) to.set(...A.fly); to.x *= kx;
      prev.copy(g.position); if (st.first) { g.position.copy(to); st.first = false; } else g.position.lerp(to, 1 - Math.exp(-dt * (flying ? 1.5 : 3)));
      const vx = (g.position.x - prev.x) / Math.max(dt, .001), air = THREE.MathUtils.clamp((g.position.y - A.home[1]) * 14, 0, 1);
      st.jump = Math.max(0, st.jump - dt * 1.7); st.spin = Math.max(0, st.spin - dt * 1.3); st.talk = Math.max(0, st.talk - dt);
      const hop = Math.sin((1 - st.jump) * Math.PI) * (st.jump > 0 ? .055 : 0), br = Math.sin(t * 2.2) * .012;
      body.position.y = hop; body.scale.set(1 - br - hop, 1 + br + hop * 1.6, 1 - br - hop);
      const s1 = 1 - st.spin; body.rotation.y = (flying ? THREE.MathUtils.clamp(vx * 1.6, -.6, .6) : -.22) + (st.spin > 0 ? s1 * s1 * (3 - 2 * s1) * 6.283 : 0); body.rotation.z = flying ? THREE.MathUtils.clamp(-vx * .8, -.3, .3) : Math.sin(t * .8) * .02; body.rotation.x = mode === 'study' ? .13 + Math.sin(t * .7) * .02 : 0;
      const fl = air > .05 || st.jump > 0 ? Math.sin(t * 26) * .55 : Math.sin(t * 1.6) * .12 + .35; wings[0].rotation.y = fl; wings[1].rotation.y = -fl;
      feet.forEach((f, i) => { f.position.y = .006 - air * .004; f.rotation.x = air * .7 + Math.sin(t * 3 + i) * .15 * air; });
      book.visible = mode === 'study'; arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set(book.visible ? -.95 : -st.jump * 2.2 + Math.sin(t * 1.7 + i) * .12, 0, book.visible ? -s * .35 : s * (st.jump * .9 + air * .3)); });
      st.blink -= dt; if (st.blink < -.13) st.blink = 2 + Math.random() * 3.6; const happy = st.jump > 0, shut = st.blink < 0 || happy || mode === 'sleep';
      eyes.forEach((e) => { e.visible = !shut; e.position.y = mode === 'study' ? .0885 : .090; }); closed.forEach((c) => { c.visible = shut; c.rotation.z = happy ? 0 : Math.PI; });
      mouth.scale.set(1, st.talk > 0 ? 1 + Math.abs(Math.sin(t * 11)) * 1.1 : 1, 1);
      const sg = stageOf(minutes); if (sg !== st.stage) { st.stage = sg; stages.forEach((q, i) => { q.visible = i === sg; }); } stages[sg].rotation.z = Math.sin(t * 1.9) * .09 - vx * .3;
      scarf.visible = winter; light.intensity = .05 + lamp * .22; skin.emissiveIntensity = .04 + lamp * .10; wingM.emissiveIntensity = .15 + lamp * .5;
      if (flying && !still && Math.random() < dt * 5) this.spark(.05);
      dust.forEach((d, i) => { if (d.l > 0) { d.l -= dt * .7; d.v.y -= dt * .25; d.v.multiplyScalar(1 - dt * 1.2); d.p.addScaledVector(d.v, dt); } else d.p.y = -99; sp.set([d.p.x, d.p.y, d.p.z], i * 3); }); dg.attributes.position.needsUpdate = true;
      st.head.copy(g.position); st.head.y += .27 + hop;
    },
  };
}
