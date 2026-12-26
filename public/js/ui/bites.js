// 간식 먹기: 손에 든 3D 음식(engine/feast.js)과 화면의 버튼·기록을 이어 준다
import * as THREE from 'three';
import { FOOD } from './foods.js';
import { el } from './panels.js';

const R = (a = 1, b = 0) => b + Math.random() * (a - b);
/** 화면 위에 튀는 동전과 거품 */
class Bits {
  constructor() { this.cv = el('canvas', { id: 'bits', 'aria-hidden': 'true' }); this.g = this.cv.getContext('2d'); this.p = []; this.on = false; }
  add(o) { this.p.push({ life: 1, dur: 1, rot: R(6.3), vr: R(9, -9), g: 1500, a: 1, ...o }); if (!this.on) { this.on = true; this.last = performance.now(); const d = Math.min(2, devicePixelRatio || 1); this.d = d; this.cv.width = innerWidth * d; this.cv.height = innerHeight * d; requestAnimationFrame((t) => this.tick(t)); } }
  tick(t) {
    const dt = Math.min(.04, (t - this.last) / 1000), g = this.g; this.last = t; g.setTransform(this.d, 0, 0, this.d, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
    this.p = this.p.filter((p) => (p.life -= dt / p.dur) > 0 && p.y < innerHeight + 60);
    for (const p of this.p) { p.vy += p.g * dt; p.vx *= 1 - (p.drag || .6) * dt; p.vy *= 1 - (p.drag || .2) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; g.save(); g.globalAlpha = p.a * Math.min(1, p.life * 3); g.translate(p.x, p.y); g.rotate(p.rot); SHAPE[p.k](g, p); g.restore(); }
    if (this.p.length) requestAnimationFrame((q) => this.tick(q)); else { this.on = false; g.clearRect(0, 0, innerWidth, innerHeight); }
  }
}
const SHAPE = {
  bubble(g, p) { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, p.s, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,.16)'; g.fill(); },
  coin(g, p) { const w = Math.abs(Math.cos(p.rot * 2)); g.rotate(-p.rot); g.scale(Math.max(.12, w), 1); const q = g.createLinearGradient(-p.s, -p.s, p.s, p.s); q.addColorStop(0, '#fff3c4'); q.addColorStop(.5, '#e2b13f'); q.addColorStop(1, '#8a5a12'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, p.s, 0, 7); g.fill(); g.strokeStyle = 'rgba(120,75,10,.7)'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, p.s * .76, 0, 7); g.stroke(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(0, 0, p.s * .2, 0, 7); g.fill(); },
};

/** 톡톡 두 번 누르면 그 한 입을 빨리 먹는다. 먹는 중에 한 번 더 누르면 다음 한 입을 예약한다 */
export const RUSH = 2.6, twice = (o) => { const t = performance.now(), d = t - (o.tap ?? -1e4); o.tap = t; return d < 420; };

export class Tray {
  constructor(stage) {
    this.stage = stage; this.bits = new Bits(); this.box = el('div', { id: 'tray', hidden: true }); document.body.append(this.box, this.bits.cv); this.f = null; this.k = null; this.left = 0; this.busy = false; this.run = 0;
    // 음식을 톡 누르면 한 입. 끌면 둘러보기
    let d = null; const ray = new THREE.Raycaster(), v = new THREE.Vector2(), over = (e) => { if (!this.f || !this.stage.feast) return false; v.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(v, this.stage.cam); return this.stage.feast.hit(ray); }, view = document.getElementById('view');
    view?.addEventListener('pointerdown', (e) => { d = { x: e.clientX, y: e.clientY, t: performance.now() }; }); view?.addEventListener('pointerup', (e) => { if (!d || !this.f) return; const m = Math.hypot(e.clientX - d.x, e.clientY - d.y), q = performance.now() - d.t; d = null; if (m < 8 && q < 450 && over(e)) this.left ? this.onTap?.() : 0; });
    let n = 0; view?.addEventListener('pointermove', (e) => { if (!this.f || e.buttons || ++n % 6) return; view.style.cursor = over(e) ? 'pointer' : ''; });
  }
  get calm() { return this.still?.() || matchMedia('(prefers-reduced-motion: reduce)').matches; }
  /** 자리에 놓기. from은 노점에서 건네받을 때의 출발점(px) */
  async serve(k, from) {
    const f = this.f = FOOD[k], me = ++this.run, st = this.stage; this.k = k; this.left = f.bites; this.i = 0; this.busy = true; this.fast = this.next = false; this.more = 0; st.feast ||= new (await import('../engine/feast.js')).Feast(); if (me !== this.run) return; st.feast.where = st.place.id; st.feast.still = this.calm; st.feast.sy = this.sy || 'berry'; st.feast.pace = st.pace; st.feast.relish = st.relish; st.feast.warm = (o) => st.prewarm(o); let p = null; if (from) { p = new THREE.Vector3(from.x / innerWidth * 2 - 1, 1 - from.y / innerHeight * 2, .5).unproject(st.cam); st.cam.worldToLocal(p); p.multiplyScalar(-1.25 / p.z).multiplyScalar(1); p.z = -1.25; }
    await st.feast.serve(st.place.scene, st.cam, k, f.hot, p).catch((e) => console.error('음식을 불러오지 못했어요', e.message)); if (me === this.run) this.busy = false;
  }
  async eat(auto = false) {
    const f = this.f, st = this.stage.feast; if (!f) return false; const quick = auto ? this.next : twice(this); if (this.busy) { if (quick && !this.fast && st) { this.fast = true; st.rush = RUSH; } else { this.more = 1; this.next = quick; } return false; } if (this.left < 1) return false; this.more = 0; this.next = false; this.busy = true; this.fast = auto && quick; if (st) st.rush = this.fast ? RUSH : 1; const me = this.run, i = this.i++; let told = 0; const say = () => { if (told++) return; this.left--; this.onBite?.(f, this.left); };
    const ok = await this.stage.feast.eat(i, f.bites, (e) => { if (me !== this.run) return; if (e === 'bite') { say(); if (/fizz|ramune|cola/.test(f.snd)) this.bubbles(12); } else if (e === 'nib') this.onNib?.(f); else this.onSet?.(); }).catch((e) => { console.error('먹는 동작이 끊겼어요', e.message); return true; }); if (me !== this.run) return false; if (ok) say(); this.busy = false; const q = this.fast; this.fast = false; if (st) st.rush = 1; if (this.more && this.left > 0) { this.more = 0; setTimeout(() => this.f === f && this.eat(true), q ? 60 : 300); } return true;
  }
  async away() { const f = this.stage.feast; this.run++; this.busy = false; this.f = null; this.k = null; if (f?.g.visible) await f.away(); }
  hide() { this.run++; this.busy = false; this.f = null; this.k = null; this.stage.feast?.hide(); }
  bubbles(n = 22) { if (this.calm) return; const q = { left: innerWidth / 2 - 180, top: innerHeight - 380, width: 360, height: 380 }, u = .8; for (let i = 0; i < n; i++) this.bits.add({ k: 'bubble', x: q.left + q.width * R(.60, .40), y: q.top + q.height * R(.5, .2), vx: R(50, -50), vy: -R(190, 60), g: -60, s: R(4.5, 1.2) * u, dur: R(1.1, .4), vr: 0 }); }
  /** 동전 건네기: 화면 아래에서 판매대로 */
  coins(x, y) { if (this.calm) return; for (let i = 0; i < 3; i++) { const X = innerWidth * .56 + i * 26, Y = innerHeight - 30, T = .62; setTimeout(() => this.bits.add({ k: 'coin', x: X, y: Y, vx: (x + R(24, -24) - X) / T, vy: (y - Y) / T - .5 * 1500 * T, drag: .0001, s: 15 - i, dur: T, vr: R(11, 7) }), i * 110); } }
}
