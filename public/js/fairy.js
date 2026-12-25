// 책상 위 친구의 움직임: 앉고, 날고, 공부하고, 반응한다. 생김새는 fairies.js에서 고른다.
import * as THREE from 'three';
import { std, mesh } from './engine/props.js';
import { buildFriend, NAMES, PIXIE, PT } from './fairies.js';
export { NAMES, PIXIE };
export const STAGES = [[0, '씨앗'], [60, '새싹'], [300, '꽃봉오리'], [900, '꽃']]; // 누적 집중(분)
export const stageOf = (min) => STAGES.reduce((a, s, i) => (min >= s[0] ? i : a), 0);
const V = () => new THREE.Vector3(), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

export function makeFairy() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); const made = new Map(); let cur = null, kind = '', worn = '';
  const book = new THREE.Group(); body.add(book); for (const s of [-1, 1]) { const c = mesh(new THREE.BoxGeometry(.42, .54, .03), std('#3f7477', .6), s * .205, 0, 0, book); c.rotation.y = -s * .26; const p = mesh(new THREE.BoxGeometry(.39, .50, .045), std('#fbf5e6', .9), s * .200, 0, .028, book); p.rotation.y = -s * .26; } book.rotation.x = -.62;
  const light = new THREE.PointLight('#ffe9d6', .1, 1.5, 1.5); light.position.set(1.8, 3.6, 6.2); g.add(light);
  // 펄 가루: 대부분은 아주 고운 알갱이, 드물게 십자로 빛나는 별. 색은 진주처럼 분홍·금·민트·라벤더 사이를 오간다
  const N = 1100, sp = new Float32Array(N * 3), sa = new Float32Array(N), sz = new Float32Array(N), sh = new Float32Array(N), dust = Array.from({ length: N }, () => ({ p: new THREE.Vector3(0, -99, 0), v: V(), l: 0, k: 1 })), dg = new THREE.BufferGeometry();
  for (const [n, a, w] of [['position', sp, 3], ['aA', sa, 1], ['aS', sz, 1], ['aH', sh, 1]]) dg.setAttribute(n, new THREE.BufferAttribute(a, w));
  const dots = new THREE.Points(dg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: PT, uP: { value: 1 } }, vertexShader: `attribute float aA,aS,aH;uniform float uT,uP;varying float vA,vS;varying vec3 vC;
void main(){float tw=pow(.5+.5*sin(uT*(3.+9.*aH)+aH*97.),3.);vA=aA*mix(.45,1.,tw);vS=step(1.,aS);vec3 ir=.62+.38*cos(6.2832*(aH*3.+uT*.13+vec3(0.,.33,.67)));vC=mix(vec3(1.,.95,.84),ir,.62)*(1.8+4.2*tw);vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(uP*aS*(vS>.5?16.:11.)*(.6+.5*tw)/-m.z,1.6,90.);gl_Position=projectionMatrix*m;}`,
    fragmentShader: 'varying float vA,vS;varying vec3 vC;void main(){vec2 q=(gl_PointCoord-.5)*2.;float d=length(q),core=exp(-d*d*(vS>.5?42.:7.)),st=vS*(.020/(abs(q.x*q.y)+.020))*smoothstep(1.,.15,d)*.75;float a=(core+st)*vA*smoothstep(1.,.82,d);gl_FragColor=vec4(vC*a,a);}' })); dots.frustumCulled = false; let owe = 0;
  const st = { anchor: null, jump: 0, spin: 0, talk: 0, joy: 0, blink: 2, head: V(), first: true, look: 0, nod: 0, vx: 0, lead: null, grow: 1 }, to = V(), prev = V(); let di = 0; const K = .098;
  return {
    g, dots, st, get kind() { return kind; },
    setKind(k, w = {}) { // w: 머리 모양(hair)과 색(tone), 옷(outfit), 머리 장식(hat), 날개(wing)
      if (!NAMES[k]) return; const id = [k, w.outfit, w.hat, w.wing, w.hair, w.tone].join(); if (id === worn) return; if (cur) cur.g.removeFromParent(); cur = made.get(id) || buildFriend(k, w); made.delete(id); made.set(id, cur); worn = id; kind = k;
      if (made.size > 5) { const [old, f] = made.entries().next().value; made.delete(old); f.g.traverse((o) => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) { m.map?.dispose(); m.dispose(); } }); }
      body.add(cur.g); const px = PIXIE.has(k); book.position.set(0, px ? 1.02 : .52, px ? .52 : 1.22); book.scale.setScalar(px ? .58 : 1); },
    place(a) { st.anchor = a; st.first = true; },
    /** 반응: wink 찡긋, shy 부끄, happy 신남, spin 한 바퀴, bow 꾸벅, sleepy 하품, sulk 볼 부풀리기, tickle 간질간질, wow 깜짝 */
    react(k) { st.re = { k, t: 0, d: { wink: 1.1, shy: 2.2, happy: 2.0, spin: 1.5, bow: 1.7, sleepy: 3.0, sulk: 2.2, tickle: 1.8, wow: 1.4 }[k] || 1.5, side: Math.random() < .5 ? 0 : 1 }; if (k === 'happy' || k === 'spin') { st.jump = 1; for (let i = 0; i < 180; i++) this.spark(.5); } if (k === 'spin') st.spin = 1; if (k === 'wow') st.jump = .7; if (k === 'wink') for (let i = 0; i < 46; i++) this.spark(.3); },
    poke() { st.jump = st.spin = 1; st.joy = 2; for (let i = 0; i < 150; i++) this.spark(.42); }, cheer() { st.jump = 1; st.joy = 3; for (let i = 0; i < 230; i++) this.spark(.6); }, talk(s = 2.4) { st.talk = s; },
    spark(v) { // 날개 둘레에서 흩어진다
      const i = di = (di + 1) % N, d = dust[i], a = Math.random() * 6.2832, r = .05 + Math.random() * .10, star = Math.random() < .045; d.p.copy(g.position); d.p.x += Math.cos(a) * r; d.p.y += .12 + Math.sin(a) * r * .9; d.p.z += (Math.random() - .6) * .07; d.v.set((Math.random() - .5) * v - st.vx * .12, (Math.random() - .35) * v * .8, (Math.random() - .5) * v); d.l = 1; d.k = .24 + Math.random() * .42; sz[i] = star ? 1.1 + Math.random() * 1.1 : .24 + Math.random() ** 3 * .55; sh[i] = Math.random(); dg.attributes.aS.needsUpdate = dg.attributes.aH.needsUpdate = true; },
    update(dt, t, { mode, minutes, lamp, still, kx = 1, mouse, idle }) {
      if (!st.anchor || !cur) return; const A = st.anchor, px = PIXIE.has(kind); if (st.lead) mode = 'fly'; const flying = mode === 'fly', study = mode === 'study';
      if (st.lead) to.copy(st.lead); else { if (flying && !still) to.set(A.fly[0] + Math.sin(t * .42) * .28, A.fly[1] + Math.sin(t * .9) * .06 + Math.sin(t * .31) * .05, A.fly[2] + Math.sin(t * .27) * .12); else to.set(...(flying ? A.fly : A.home)); to.x *= kx; }
      prev.copy(g.position); if (st.first) { g.position.copy(to); st.first = false; } else g.position.lerp(to, 1 - Math.exp(-dt * (st.lead ? 5 : flying ? 1.6 : 3)));
      st.vx = damp(st.vx, (g.position.x - prev.x) / Math.max(dt, .001), 6, dt); const vx = THREE.MathUtils.clamp(st.vx, -1.2, 1.2), air = st.lead ? 1 : THREE.MathUtils.clamp((g.position.y - A.home[1]) * 12, 0, 1);
      for (const k of ['jump', 'spin']) st[k] = Math.max(0, st[k] - dt * (k === 'jump' ? 1.5 : 1.15)); st.talk = Math.max(0, st.talk - dt); st.joy = Math.max(0, st.joy - dt); st.grow = damp(st.grow, .94 + stageOf(minutes) * .05, 2, dt); g.scale.setScalar(K * A.s * st.grow * (px ? 1.02 : .93));
      // 통통 튀는 몸: 숨쉬기, 말할 때 들썩임, 착지할 때 납작해짐
      const j = 1 - st.jump, hop = st.jump > 0 ? Math.abs(Math.sin(j * Math.PI * 2)) * (1 - j * .55) * .62 : 0, sq = st.jump > 0 ? Math.sin(j * Math.PI * 4) * .10 * (1 - j) : 0, amp = px ? .35 : 1, br = Math.sin(t * 2.1) * .018 * amp + (st.talk > 0 ? Math.abs(Math.sin(t * 10)) * .035 * amp : 0) + (st.joy > 0 ? Math.sin(t * 13) * .022 * amp : 0);
      body.position.y = hop + air * Math.sin(t * 2.4) * .06; body.scale.set(1 - br * .6 - sq * .6, 1 + br + sq, 1 - br * .6 - sq * .6);
      const s1 = 1 - st.spin; st.look = damp(st.look, study ? 0 : (mouse?.x ?? 0) * .26, 4, dt); st.nod = damp(st.nod, study ? .16 + Math.sin(t * .6) * .03 : -(mouse?.y ?? 0) * .08, 4, dt); body.rotation.set(st.nod + air * (.06 + Math.abs(vx) * .14), (flying ? THREE.MathUtils.clamp(vx * 1.4, -.7, .7) : -.18) + st.look + (st.spin > 0 ? s1 * s1 * (3 - 2 * s1) * 6.2832 : 0), Math.sin(t * .85) * .035 - vx * .45 * air + (st.joy > 0 ? Math.sin(t * 7) * .07 : 0));
      const fast = air > .05 || st.jump > 0; cur.rig.wings.forEach(([w, k, b], i) => { w.rotation.y = k * (b + (fast ? Math.sin(t * 28 - (i % 2) * .8) * .50 : Math.sin(t * 1.5 - (i % 2) * .5) * .20)); });
      const R = cur.rig, gust = .5 + .5 * Math.sin(t * .37); if (px) { // 관절: 머리, 팔, 다리, 머리카락, 옷자락이 저마다 늦게 따라온다
        const wv = st.talk > 0 && !study ? Math.sin(t * 8) * .22 + .20 : 0, jy = st.joy > 0 ? 1 : 0; R.head.rotation.set(study ? .20 + Math.sin(t * .6) * .03 : Math.sin(t * 1.1) * .03 - (mouse?.y ?? 0) * .10, (mouse?.x ?? 0) * .22 * (study ? .3 : 1), -.05 + Math.sin(t * .7) * .055 + (jy ? Math.sin(t * 7) * .09 : 0) - vx * .12);
        R.back.rotation.set(Math.sin(t * 1.5) * .025 + air * (.05 + gust * .06) - hop * .35, Math.sin(t * .8) * .02, vx * .20 + Math.sin(t * 1.2 - .8) * .030); R.arms[0].rotation.set(Math.sin(t * 1.3) * .05 - jy * .2, Math.sin(t * .9) * .04, Math.sin(t * 1.7) * .06 + wv + jy * (.35 + Math.sin(t * 12) * .14)); R.arms[1].rotation.set(Math.sin(t * 1.2 + 1) * .06, 0, -Math.sin(t * 1.6 + .6) * .07 - jy * (.75 + Math.sin(t * 12) * .16) - air * .14);
        R.legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 2.0 + i * 1.7) * (.05 + air * .13) + air * .18 - st.jump * .3; }); R.skirt.forEach(([m, b, ph]) => { m.rotation.x = b + Math.sin(t * (1.6 + air) + ph) * (.018 + air * .035) + air * .06 - hop * .22; m.rotation.z = Math.sin(t * 1.2 + ph * 1.3) * (.014 + air * .025) + vx * .10; }); }
      st.blink -= dt; if (st.blink < -.13) st.blink = Math.random() < .2 ? .22 : 2 + Math.random() * 3.8; const shut = st.blink < 0 ? .10 : st.joy > 0 ? .30 : study || idle ? .72 : 1; cur.rig.eyes.forEach((e) => { e.scale.y = damp(e.scale.y, shut, 38, dt); });
      if (st.re) { const q = st.re, E = cur.rig.eyes, H = R.head || body; q.t += dt; const u = Math.min(1, q.t / q.d), h = Math.sin(u * Math.PI), pop = Math.min(1, u * 6) * Math.min(1, (1 - u) * 5), ey = (i, y, x = 1) => { if (E[i]) { E[i].scale.y = E[i].scale.y * (1 - pop) + y * pop; E[i].scale.x = 1 + (x - 1) * pop; } }, both = (y, x) => { ey(0, y, x); ey(1, y, x); };
        if (q.k === 'wink') { ey(q.side, .07, 1.14); ey(1 - q.side, 1.08); H.rotation.z += (q.side ? -.17 : .17) * pop; if (px) R.arms[q.side].rotation.z += (q.side ? -1 : 1) * .5 * pop; } else if (q.k === 'shy') { both(.42); H.rotation.x += .22 * pop; H.rotation.y += Math.sin(u * 19) * .07 * pop + .20 * pop; body.rotation.z += Math.sin(u * 13) * .05; if (px) { R.arms[0].rotation.z += .55 * pop; R.arms[1].rotation.z -= .55 * pop; } } else if (q.k === 'happy') { both(.14, 1.14); body.rotation.z += Math.sin(q.t * 11) * .10 * pop; if (px) { R.arms[0].rotation.z += (.8 + Math.sin(q.t * 15) * .2) * pop; R.arms[1].rotation.z -= (.8 + Math.sin(q.t * 15) * .2) * pop; } } else if (q.k === 'bow') { both(.12, 1.08); body.rotation.x += .62 * Math.sin(Math.min(1, u * 1.15) * Math.PI) ** .8; } else if (q.k === 'sleepy') { both(.16 + .2 * Math.abs(Math.sin(u * 7))); H.rotation.x += (-.20 + .34 * u) * pop; H.rotation.z += .14 * h; body.scale.y *= 1 + .05 * h; if (px) R.arms[1].rotation.z -= .9 * h; } else if (q.k === 'sulk') { both(.55); H.rotation.y += .62 * pop; body.scale.x *= 1 + .05 * h; body.scale.z *= 1 + .05 * h; } else if (q.k === 'tickle') { both(.10, 1.16); body.rotation.z += Math.sin(q.t * 26) * .07 * pop; body.position.y += Math.abs(Math.sin(q.t * 13)) * .07 * pop; } else if (q.k === 'wow') { both(1.24, 1.16); body.scale.y *= 1 + .06 * h; }
        if (u >= 1) { E.forEach((e) => { e.scale.x = 1; }); st.re = null; } }
      PT.value = t; if (!still) { owe += dt * (air > .05 ? 210 + stageOf(minutes) * 30 + Math.abs(vx) * 420 : 26); while (owe > 1) { owe--; this.spark(air > .05 ? .07 : .035); } }
      book.visible = study; light.intensity = .55 - lamp * .33; // 창을 등지고 있어 앞에서 부드럽게 비춘다
      dust.forEach((d, i) => { if (d.l > 0) { d.l -= dt * d.k; const h = sh[i] * 6.2832; d.v.x += Math.sin(t * 1.3 + h + d.p.y * 14) * dt * .055; d.v.z += Math.cos(t * 1.1 + h + d.p.x * 12) * dt * .04; d.v.y -= dt * .030; d.v.multiplyScalar(1 - Math.min(.9, dt * 1.5)); d.p.addScaledVector(d.v, dt); sa[i] = Math.max(0, Math.min(1, (1 - d.l) * 9) * Math.min(1, d.l * 2.2)); sp[i * 3] = d.p.x; sp[i * 3 + 1] = d.p.y; sp[i * 3 + 2] = d.p.z; } else if (sa[i]) { sa[i] = 0; sp[i * 3 + 1] = -99; } }); dots.material.uniforms.uP.value = (globalThis.devicePixelRatio || 1) * (globalThis.innerHeight || 800) / 800; dg.attributes.position.needsUpdate = dg.attributes.aA.needsUpdate = true;
      st.head.copy(g.position); st.head.y += (cur.h + .25 + hop) * g.scale.y;
    },
  };
}
