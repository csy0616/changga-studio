// 가볍게 그리기: 보이지 않는 것은 건너뛰고, 그림자와 물 반사에서는 잔 물건을 뺀다. 겉모습은 바뀌지 않는다.
import * as THREE from 'three';

const S = new THREE.Vector3();
/** 장면을 처음 열 때 한 번 훑는다. 움직이지 않는 인스턴스는 화면 밖에 있으면 통째로 건너뛴다 */
export function lean(scene, eye) {
  const inst = [], tiny = []; scene.updateMatrixWorld(true);
  // 전등은 방 묶음에서 꺼내 둔다. 물 반사에서 방을 숨길 때 전등까지 사라지면, 전등 수가 바뀌어 모든 재질의 셰이더를 두 벌 만들고 매 프레임 갈아 끼우게 된다
  const L = []; scene.traverse((o) => { if (o.isLight && o.parent !== scene) L.push(o); }); L.forEach((l) => scene.attach(l));
  scene.traverse((o) => {
    if (!o.isMesh || o.isReflector) return; const g = o.geometry; if (!g.attributes.position) return; if (!o.isInstancedMesh) return;
    if (!g.boundingSphere) g.computeBoundingSphere(); let r = 0; const m = o.instanceMatrix.array; for (let i = 0; i < o.count; i++) { const k = i * 16; r = Math.max(r, S.set(m[k], m[k + 1], m[k + 2]).length(), S.set(m[k + 4], m[k + 5], m[k + 6]).length(), S.set(m[k + 8], m[k + 9], m[k + 10]).length()); }
    r *= g.boundingSphere.radius; if (r < .05) o.castShadow = false; if (r < .10) tiny.push(o); inst.push({ o, v: o.instanceMatrix.version, moved: false });
  });
  // 가까운 것부터 그리면 뒤에 가려지는 면은 색을 계산하지 않고 버려진다
  const E = new THREE.Vector3(...eye); scene.traverse((o) => { if (!o.isMesh || o.isReflector || o.renderOrder || !o.geometry.attributes.position) return; for (const m of [].concat(o.material)) if (m.transparent || !m.depthWrite || !m.depthTest || m.transmission > 0) return; let b; if (o.isInstancedMesh) { o.computeBoundingSphere(); b = o.boundingSphere; } else { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); b = o.geometry.boundingSphere; } if (!(b.radius >= 0)) return; S.copy(b.center).applyMatrix4(o.matrixWorld); const k = o.matrixWorld.getMaxScaleOnAxis(); o.renderOrder = 1 + Math.min(8000, Math.round((S.distanceTo(E) + b.radius * k * .6) * 2)); });
  let frames = 0;
  return {
    tiny,
    /** 서른 프레임 동안 한 번도 안 움직인 것만 가려 낸다. 나중에 움직이면 곧바로 되돌린다 */
    watch() {
      frames++; for (const a of inst) { const v = a.o.instanceMatrix.version; if (v !== a.v) { a.v = v; a.moved = true; a.o.frustumCulled = false; } }
      if (frames === 30) for (const a of inst) if (!a.moved) { a.o.computeBoundingSphere(); a.o.boundingSphere.radius += .6; a.o.frustumCulled = true; }
    },
  };
}
/** 오래 안 간 장소는 그래픽 메모리에서 내린다. 다시 가면 저절로 올라온다 */
export function release(p) { p.scene.traverse((o) => { o.geometry?.dispose?.(); if (o.isReflector) { o.getRenderTarget().dispose(); return; } for (const m of [].concat(o.material || [])) { for (const k in m) if (m[k]?.isTexture && !m[k].isRenderTargetTexture) m[k].dispose(); } }); } // 셰이더는 남겨 둔다: 다시 만들면 한참 멈춘다
/** 브라우저의 하드웨어 가속이 꺼져 CPU로 그리고 있는지 */
export function softwareGL(r) { const gl = r.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'), n = String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); return { name: n, soft: /swiftshader|llvmpipe|basic render|software/i.test(n) }; }
