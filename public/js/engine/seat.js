// 풍경 앞자리: 창문과 벽을 걷고 책상째 풍경 바로 앞에 나가 앉는다. 자리 안의 좌표는 방과 같은 기준을 쓴다
import * as THREE from 'three';
import { std, M, mesh, box, rbox, cyl, ball, lathe, inst, mug, openBook, laptop } from './props.js';
import { wood, fabric, rnd } from './textures.js';
import { outdoor } from './materials.js';

/** o: { at:[x,y,z,ry], low: 바닥에 앉는 낮은 상, deck:[너비,깊이] 또는 0, mat: 돗자리 색, look, fov, tone } */
export function makeSeat(scene, o, { screenTex }) {
  const g = new THREE.Group(); g.position.set(...o.at.slice(0, 3)); g.rotation.y = o.at[3] || 0; g.visible = false; scene.add(g);
  const T = o.low ? .38 : .74, [a, b] = o.tone || ['#b98a5c', '#7a5233'], top = wood(a, b, 0, [1.4, .7], .5), leg = wood(a, b, 0, [1, 1], .55);
  if (o.deck) { const [w, d] = o.deck, L = [], n = Math.round(d / .145); for (let i = 0; i < n; i++) L.push([0, -.03 + (rnd() - .5) * .004, .10 + i * .145 + .07, w, .045, .137, 0, 0, 0, ['#ffffff', '#ece2d4', '#f6eee2', '#ddd0bf'][rnd() * 4 | 0]]); inst(new THREE.BoxGeometry(1, 1, 1), outdoor(wood('#a58260', '#6e4e35', 0, [2.4, .3], .7)), L, g, true); const m = outdoor(leg); rbox(w + .04, .16, .07, .01, m, 0, -.13, .10, g); for (const s of [-1, 1]) rbox(.07, .16, d, .01, m, s * w / 2, -.13, .10 + d / 2, g); for (const x of [-w / 2 + .2, 0, w / 2 - .2]) for (const z of [.35, d - .3]) box(.12, .9, .12, m, x, -.6, z, g); }
  if (o.mat) { const m = rbox(3.3, .018, 2.5, .008, fabric(o.mat, [10, 8]), 0, .012, 2.1, g); m.castShadow = false; for (const s of [-1, 1]) rbox(.10, .020, 2.5, .008, fabric('#f1e7d4', [1, 8]), s * 1.55, .0135, 2.1, g); }
  // 책상: 둥글린 상판과 살짝 벌어진 다리
  rbox(1.78, .036, .74, .017, top, 0, T - .018, 1.80, g); rbox(1.5, .06, .022, .006, leg, 0, T - .066, 1.50, g); rbox(1.5, .06, .022, .006, leg, 0, T - .066, 2.10, g);
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const l = cyl(.024, .017, T - .03, leg, x * .77, (T - .03) / 2, 1.80 + z * .28, g, 14); l.rotation.set(z * .07, 0, x * .07); }
  laptop(g, -.32, T, 1.79, .26, screenTex, .98, { mat: o.pad || '#53645b' }); openBook(g, .15, T, 1.97, -.10, .92); mug(o.cup || '#e9e2d4', g, .52, T, 1.74);
  // 유리 등: 밤이면 촛불이 켜진다
  const fl = new THREE.MeshBasicMaterial({ color: '#ffb45e' }), lt = new THREE.Group(); lt.position.set(-.76, T, 1.66); g.add(lt); const br = std('#3a3a38', .45, .6); cyl(.052, .058, .014, br, 0, .007, 0, lt, 24); cyl(.050, .050, .012, br, 0, .172, 0, lt, 24); lathe([[.05, .180], [.022, .212], [0, .216]], br, 0, 0, 0, lt, 24); for (let i = 0; i < 4; i++) { const q = i * 1.571 + .4; cyl(.0026, .0026, .16, br, Math.cos(q) * .049, .092, Math.sin(q) * .049, lt, 6); } const hd = mesh(new THREE.TorusGeometry(.03, .0024, 6, 24), br, 0, .238, 0, lt); void hd; cyl(.024, .024, .062, std('#f4ead6', .7), 0, .045, 0, lt, 18); const flame = ball(.0095, fl, 0, .092, 0, lt, 10); flame.scale.y = 2; flame.castShadow = false;
  const hal = new THREE.Mesh(new THREE.PlaneGeometry(.75, .75), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 } }, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float uK;varying vec2 vU;void main(){float d=length(vU-.5)*2.;gl_FragColor=vec4(vec3(1.,.62,.28)*uK*(exp(-d*7.)*.8+exp(-d*2.6)*.10)*smoothstep(1.,.6,d),1.);}' })); hal.position.set(0, .10, .02); lt.add(hal);
  // 물새처럼 가벼운 화병과 들꽃
  if (!o.bare) { const v = lathe([[0, 0], [.030, 0], [.036, .03], [.028, .075], [.013, .10], [.016, .112], [.011, .110], [.010, .098], [0, .02]], new THREE.MeshPhysicalMaterial({ color: '#cfdcd6', roughness: .2, clearcoat: 1, side: THREE.DoubleSide }), .80, T, 1.62, g, 28); const st = std('#5c7a45', .8), q = []; for (let i = 0; i < 7; i++) { const an = i * .9, r = .02 + (i % 3) * .018, h = .10 + (i % 4) * .022; const s = cyl(.0013, .0016, h, st, Math.cos(an) * r * .5, .10 + h / 2, Math.sin(an) * r * .5, v, 5); s.rotation.set(Math.sin(an) * .22, 0, -Math.cos(an) * .22); for (let k = 0; k < 7; k++) { const u = k * .8976; q.push([Math.cos(an) * r * 1.1 + Math.cos(u) * .009, .10 + h, Math.sin(an) * r * 1.1 + Math.sin(u) * .009, .0068, .0026, .0068, 0, 0, 0, ['#fff8ef', '#ffe3a0', '#f7c6cf'][i % 3]]); } q.push([Math.cos(an) * r * 1.1, .102 + h, Math.sin(an) * r * 1.1, .0052, .0034, .0052, 0, 0, 0, '#eeb63c']); } inst(new THREE.SphereGeometry(1, 8, 6), std('#fff', .75), q, v, true); }
  const y = o.eye ?? (o.low ? 1.02 : 1.38), z = 3.30;
  return { g, at: g, o, cam: { pos: [0, y, z], look: o.look || [0, y - .34, 0], fov: o.fov || 50, range: [.5, .16] }, fairy: { home: [.60, T, 1.98], fly: [.88, T + .62, 1.4], s: 1 },
    update(e, t) { const f = .92 + .08 * Math.sin(t * 9) * Math.sin(t * 5.3); fl.color.set('#ffb45e').multiplyScalar(.5 + e.lamp * 3.4 * f); flame.scale.set(1, 2 * f, 1); hal.material.uniforms.uK.value = e.lamp * f; hal.visible = e.lamp > .05; } };
}
