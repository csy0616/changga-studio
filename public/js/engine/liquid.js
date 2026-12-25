// 잔 속의 액체: 중력과 잔의 움직임을 풀어 수면을 기울이고, 관성으로 출렁이다 가라앉힌다. 띄운 것도 함께 떠다닌다
import * as THREE from 'three';

const TAU = Math.PI * 2, cl = THREE.MathUtils.clamp, UP = new THREE.Vector3(0, 1, 0);
/**
 * cup: 잔 그룹(원점이 잔 바닥 가운데), prof(y): 안쪽 반지름, y0: 안쪽 바닥, top: 가득 찬 높이, rim: 넘치지 않을 높이
 * body: 옆에서 비치는 액체 재질(불투명한 잔이면 생략), skin: 수면 재질, tint(u): 바닥 0 ~ 수면 1의 색(층층이 다른 음료)
 */
export function makeLiquid({ cup, prof, y0, top, rim, body, skin, tint, fade, thick = 0, map = false, stiff = 230, damp = 4.6 }) {
  const nA = 56, nR = 14, nB = tint ? 26 : 12, bp = new Float32Array((nA + 1) * (nB + 2) * 3), tp = new Float32Array((nA + 1) * (nR + 1) * 3);
  const geo = (arr, rows, f) => { const q = new THREE.BufferGeometry(), ix = []; q.setAttribute('position', new THREE.BufferAttribute(arr, 3).setUsage(THREE.DynamicDrawUsage)); for (let i = 0; i < rows - 1; i++) for (let j = 0; j < nA; j++) { const o = i * (nA + 1) + j, n = o + nA + 1; f ? ix.push(o, n, o + 1, o + 1, n, n + 1) : ix.push(o, o + 1, n, o + 1, n + 1, n); } q.setIndex(ix); return q; };
  const bg = body && geo(bp, nB + 2, true), tg = geo(tp, nR + 1, false), g = new THREE.Group(); cup.add(g); let mb = null;
  if (body) { if (tint) { const c = new Float32Array(bp.length / 3 * 4), k = new THREE.Color(); for (let i = 0; i <= nB + 1; i++) { const u = Math.max(0, i - 1) / nB, q = tint(u); k.set(q); for (let j = 0; j <= nA; j++) c.set([k.r, k.g, k.b, fade ? fade[0] + (fade[1] - fade[0]) * u : 1], (i * (nA + 1) + j) * 4); } bg.setAttribute('color', new THREE.BufferAttribute(c, 4)); body.vertexColors = true; } mb = new THREE.Mesh(bg, body); mb.renderOrder = 3; mb.frustumCulled = false; g.add(mb); }
  if (map) { const uv = new Float32Array((nA + 1) * (nR + 1) * 2); for (let i = 0; i <= nR; i++) for (let j = 0; j <= nA; j++) { const a = j / nA * TAU, o = (i * (nA + 1) + j) * 2; uv[o] = .5 + Math.cos(a) * i / nR * .5; uv[o + 1] = .5 - Math.sin(a) * i / nR * .5; } tg.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); }
  const mt = new THREE.Mesh(tg, skin); mt.renderOrder = 4; mt.frustumCulled = false; g.add(mt);
  const Q = new THREE.Quaternion(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), last = new THREE.Vector3(), vel = new THREE.Vector3(), acc = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), floats = []; let first = true, t = 0;
  const L = { lv: top, to: top, sx: 0, sz: 0, vx: 0, vz: 0, w: .4, sw: 0, floats, g, mb, mt, top, y0,
    /** 표면에 띄우기. sink: 표면에서 잠기는 깊이, r: 서로 밀어내는 반지름 */
    float(o, x, z, r, { lift = 0, sink = 0, spin = 1, keep = false } = {}) { o.renderOrder = o.renderOrder || 2; g.add(o); const f = { o, x, z, vx: 0, vz: 0, a: Math.random() * 6, r, lift: lift - sink, spin, keep, e: o.rotation.clone(), q: o.quaternion.clone(), b: Math.random() * 6 }; floats.push(f); return f; },
    y(x, z) { const r = Math.hypot(x, z); return cl(L.lv + L.sx * x + L.sz * z + L.w * .0016 * Math.cos(r * 330 - t * 15) * (1 - r * 9) + L.w * .0009 * Math.sin(x * 210 + t * 11) * Math.cos(z * 190 - t * 9), y0 + .0008, rim); },
    reset() { first = true; L.sx = L.sz = L.vx = L.vz = 0; },
    /** 수면이 가장 높이 오른 쪽(입가)의 높이 */
    lip() { return L.lv + Math.hypot(L.sx, L.sz) * prof(L.lv); },
    update(dt) {
      t += dt; cup.getWorldPosition(A); if (first) { last.copy(A); vel.set(0, 0, 0); first = false; } if (dt > 0) { B.copy(A).sub(last).divideScalar(dt); acc.lerp(C.copy(B).sub(vel).divideScalar(dt).clampLength(0, 9), .6); vel.copy(B); last.copy(A); }
      cup.getWorldQuaternion(Q).invert(); up.set(0, 9.8, 0).add(acc).applyQuaternion(Q).normalize(); const uy = Math.max(.24, up.y), gx = cl(-up.x / uy, -1.9, 1.9), gz = cl(-up.z / uy, -1.9, 1.9), h = Math.min(dt, .033); L.gx = gx; L.gz = gz;
      for (let k = 0; k < 3; k++) { L.vx += ((gx - L.sx) * stiff - L.vx * damp) * h / 3; L.vz += ((gz - L.sz) * stiff - L.vz * damp) * h / 3; L.sx += L.vx * h / 3; L.sz += L.vz * h / 3; }
      L.w = Math.min(1.2, Math.max(.05, L.w * Math.exp(-dt * (1.5 + thick * 3))) + (Math.abs(L.vx) + Math.abs(L.vz)) * dt * .16 * (1 - thick * .7)); L.sw = L.sw * Math.exp(-dt * .6) + (L.vx - L.vz) * dt * .08; L.lv += (L.to - L.lv) * (1 - Math.exp(-dt * 2.4)); const on = L.lv > y0 + .0022; if (mb) mb.visible = on; mt.visible = on;
      for (let j = 0; j <= nA; j++) {
        const a = j / nA * TAU, c = Math.cos(a), s = Math.sin(a); let y = L.lv, r = prof(y); for (let k = 0; k < 3; k++) { y = L.y(c * r, s * r); r = prof(y); }
        for (let i = 0; i <= nR; i++) { const q = r * i / nR, o = (i * (nA + 1) + j) * 3; tp[o] = c * q; tp[o + 1] = i === nR ? y + .0005 : L.y(c * q, s * q); tp[o + 2] = s * q; }
        if (mb) for (let i = 0; i <= nB + 1; i++) { const o = (i * (nA + 1) + j) * 3, yy = i ? y0 + (y - y0) * (i - 1) / nB : y0, q = i ? prof(yy) - .0004 : 0; bp[o] = c * q; bp[o + 1] = yy; bp[o + 2] = s * q; }
      }
      tg.attributes.position.needsUpdate = true; tg.computeVertexNormals(); if (mb) { bg.attributes.position.needsUpdate = true; bg.computeVertexNormals(); }
      const Rm = prof(L.lv) - .001;
      for (const f of floats) { f.vx += (-(L.sx - L.gx) * 1.1 - f.vx * 2.6 + f.z * L.sw * 3 + Math.sin(t * .7 + f.a) * .0035) * dt; f.vz += (-(L.sz - L.gz) * 1.1 - f.vz * 2.6 - f.x * L.sw * 3 + Math.cos(t * .6 + f.a * 2) * .0035) * dt; f.x += f.vx * dt; f.z += f.vz * dt; f.b += (L.sw * 2 + .10) * dt * f.spin; }
      for (const f of floats) {
        if (!f.free) for (const q of floats) if (q !== f && !q.free) { const dx = f.x - q.x, dz = f.z - q.z, d = Math.hypot(dx, dz) + 1e-6, m = (f.r + q.r) * .92; if (d < m) { const p = (m - d) * .25 / d; f.x += dx * p; f.z += dz * p; } }
        const d = Math.hypot(f.x, f.z), m = Math.max(.0006, Rm - f.r); if (d > m) { f.x *= m / d; f.z *= m / d; f.vx *= .5; f.vz *= .5; }
        const y = L.y(f.x, f.z); f.o.position.set(f.x, Math.max(y + f.lift, y0 + (f.min || 0)), f.z); f.o.quaternion.setFromUnitVectors(UP, C.set(-L.sx * .9, 1, -L.sz * .9).normalize()); Q.setFromAxisAngle(UP, f.b); f.o.quaternion.multiply(Q).multiply(f.q);
      }
    } };
  return L;
}
