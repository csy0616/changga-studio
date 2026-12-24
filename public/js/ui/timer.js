// 뽀모도로 + 5분 시작. 끝나는 시각을 저장하므로 새로고침하거나 탭이 잠들어도 어긋나지 않는다.
import { store, day } from '../store.js';
export class Timer {
  constructor(on) { this.on = on; this.len = 25; this.kind = 'focus'; this.left = 25 * 60; this.end = 0; this.marks = new Set(); const t = store.temp('timer'); if (t) { Object.assign(this, { len: t.len, kind: t.kind, left: t.left, end: t.end }); if (this.end && this.end < Date.now() - 36e5) { this.end = 0; this.left = this.len * 60; } this.skip(); } }
  get running() { return this.end > 0; }
  get p() { return 1 - this.left / (this.len * 60); }
  skip() { for (const m of [.5, .8, .93]) if (this.p >= m) this.marks.add(m); }
  save() { store.temp('timer', { len: this.len, kind: this.kind, left: this.left, end: this.end }); }
  pick(len, kind = 'focus') { this.len = len; this.kind = kind; this.left = len * 60; this.end = 0; this.marks.clear(); this.save(); this.on('change'); }
  toggle() { if (this.running) { this.tick(); this.end = 0; this.save(); this.on('pause'); } else { if (this.left <= 0) this.left = this.len * 60; const fresh = this.p < .002; this.end = Date.now() + this.left * 1000; this.save(); this.on(fresh ? 'start' : 'resume'); } }
  reset() { this.pick(this.len, this.kind); }
  tick() {
    if (!this.running) return; this.left = Math.max(0, (this.end - Date.now()) / 1000);
    if (this.left <= 0) { this.end = 0; const k = this.kind; if (k === 'focus') store.add('sessions', { day: day(), minutes: this.len, at: Date.now() }); this.save(); this.on(k === 'focus' ? 'done' : 'rested'); return; }
    if (this.kind === 'focus') for (const m of [.5, .8, .93]) if (this.p >= m && !this.marks.has(m)) { this.marks.add(m); this.on('mark', m); }
  }
  text() { const s = Math.ceil(this.left); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
  soft() { const p = this.p; return p < .02 ? '해가 막 떴어요' : p < .3 ? '아침 해가 오르는 중' : p < .45 ? '곧 한낮이에요' : p < .58 ? '딱 절반 왔어요' : p < .8 ? '오후로 넘어갔어요' : '노을이 보여요'; }
}
