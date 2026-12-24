// 이미지 파일 없이 캔버스로 만드는 재질 텍스처 (색 + 거칠기/요철)
import * as THREE from 'three';

let seed = 7; export const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
export const reseed = (s) => { seed = s; };
const P = new Uint8Array(512); for (let i = 0; i < 256; i++) P[i] = P[i + 256] = Math.floor(rnd() * 256);
export function noise(x, y, per = 256) { // 타일링되는 값 노이즈
  const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const m = (v) => ((v % per) + per) % per; const h = (a, b) => P[P[m(a) & 255] + (m(b) & 255)] / 255;
  const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
export const fbm = (x, y, per = 256, o = 4) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * noise(x, y, per); x *= 2; y *= 2; per *= 2; a *= .5; } return s; };

function bake(size, fn, srgb = true) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  const im = g.createImageData(size, size), d = im.data;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const o = (y * size + x) * 4; const v = fn(x / size, y / size); d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255; }
  g.putImageData(im, 0, 0); return tex(c, srgb);
}
export function tex(canvas, srgb = true) {
  const t = new THREE.CanvasTexture(canvas); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

const cache = {};
const once = (k, f) => (cache[k] ||= f());

/** 나뭇결 + 널 이음매. planks=0이면 통판 */
export const wood = (light, dark, planks = 0, rep = [1, 1], rough = .55) => {
  const key = `w${light}${dark}${planks}`;
  const A = rgb(light), B = rgb(dark);
  const f = (u, v) => {
    let pl = 0, seam = 0, off = 0;
    if (planks) { const r = v * planks; pl = Math.floor(r); const e = Math.min(r - pl, 1 - (r - pl)); off = noise(pl * 7.3, 3.1); const j = (u + off) % 1; seam = (e < .018 || j < .0018) ? 1 : 0; }
    const y = v * (planks || 1) * 3 + pl * 11.7;
    const warp = fbm(u * 3 + pl * 5, y * 1.5, 256, 3) * 2.2;
    const ring = .5 + .5 * Math.sin((y * 5 + warp * 5) * 2.4);
    const fine = noise(u * 10 + pl * 3, v * 150, 1e6);
    return { t: Math.min(1, ring * .42 + fine * .26 + off * .34), seam, fine };
  };
  const map = once(key, () => bake(1024, (u, v) => { const s = f(u, v); const c = mix(A, B, s.t); return s.seam ? c.map((x) => x * .38) : c; })).clone();
  const bump = once(key + 'b', () => bake(512, (u, v) => { const s = f(u, v); const g = s.seam ? 20 : 170 - s.t * 60 - s.fine * 30; return [g, g, g]; }, false)).clone();
  map.repeat.set(...rep); bump.repeat.set(...rep); map.needsUpdate = bump.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 1.2, roughness: rough });
};
export const plaster = (col, rep = [1, 1], k = 14) => {
  const A = rgb(col);
  const map = once('p' + col + k, () => bake(512, (u, v) => { const n = fbm(u * 6, v * 6, 6, 5) - .48; const s = fbm(u * 60, v * 60, 60, 2) - .4; return A.map((c) => c + n * k * 2 + s * k * .8); })).clone();
  const bump = once('pb', () => bake(512, (u, v) => { const g = 90 + fbm(u * 24, v * 24, 24, 5) * 150; return [g, g, g]; }, false)).clone();
  map.repeat.set(...rep); bump.repeat.set(...rep); map.needsUpdate = bump.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: .8, roughness: .92 });
};
export const fabric = (col, rep = [4, 4]) => {
  const A = rgb(col);
  const w = (u, v) => .5 + .25 * Math.sin(u * 402) * (Math.floor(v * 64) % 2 ? 1 : -1) + .25 * Math.sin(v * 402);
  const map = once('f' + col, () => bake(256, (u, v) => { const n = w(u, v); const l = fbm(u * 8, v * 8, 8, 3) - .45; return A.map((c) => c * (.78 + n * .3 + l * .2)); })).clone();
  map.repeat.set(...rep); map.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 1.4, roughness: .96 });
};
export const brick = (a, b, mortar, rep = [1, 1]) => {
  const A = rgb(a), B = rgb(b), M = rgb(mortar);
  const map = once('b' + a, () => bake(512, (u, v) => {
    const R = 16, Cn = 8; const r = Math.floor(v * R); const x = u * Cn + (r % 2) * .5; const c = Math.floor(x); const fx = x - c, fy = v * R - r;
    const n = fbm(u * 40, v * 40, 40, 3); if (fx < .035 || fy < .08) return M.map((q) => q * (.8 + n * .4));
    return mix(A, B, noise(c % Cn + r * 3.7, r * 1.3)).map((q) => q * (.78 + n * .42));
  })).clone();
  map.repeat.set(...rep); map.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 1.5, roughness: .9 });
};
/** 자유롭게 그리는 캔버스 텍스처 */
export function draw(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h); const t = tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.userData = { g, w, h }; return t; }
