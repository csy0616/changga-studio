// 집중 시계. 세 가지로 쓴다: 정해 둔 만큼 줄어드는 시간(focus), 쉬는 시간(rest), 끝을 정하지 않고 앉아 있는 만큼 쌓이는 시간(flow)
// 시각을 저장하므로 새로고침하거나 탭이 잠들어도 어긋나지 않는다. 중간에 멈추거나 마무리해도 앉아 있던 만큼은 기록에 남는다.
import { store, day } from '../store.js';
const GAP = 18e4; // 이보다 오래 소식이 없으면 컴퓨터가 잠들었거나 창을 닫은 것으로 본다
export class Timer {
  constructor(on) {
    this.on = on; this.len = 25; this.kind = 'focus'; this.left = 25 * 60; this.end = 0; this.el = 0; this.sid = null; this.got = 0; this.add = 0; this.d = day(); this.beat = Date.now(); this.marks = new Set();
    const t = store.temp('timer'); if (t) { for (const k of ['len', 'kind', 'left', 'end', 'el', 'sid', 'got', 'add', 'd', 'beat']) if (t[k] !== undefined) this[k] = t[k]; if (this.kind === 'flow' && this.end && Date.now() - this.beat > GAP) this.sleep(); this.skip(); }
    store.live = () => this.fresh();
  }
  get running() { return this.end > 0; }
  /** 이번에 흐른 초 */
  get gone() { const n = Date.now(); return this.kind === 'flow' ? this.el + (this.end ? (n - this.end) / 1000 : 0) : this.len * 60 - (this.end ? Math.max(0, (this.end - n) / 1000) : this.left); }
  /** 오늘 몫으로 셀 집중 초. add에는 1분이 안 돼 남겨 둔 앞의 자투리가 들어 있다 */
  get spent() { return this.kind === 'rest' ? 0 : Math.max(0, this.gone + this.add); }
  /** 아직 기록으로 옮기지 않은 시간 */
  fresh() { return { d: this.d, m: Math.max(0, Math.min(600, Math.floor(this.spent / 60)) - this.got), s: Math.floor(this.spent), n: this.sid || this.spent < 60 ? 0 : 1 }; }
  get p() { return this.kind === 'flow' ? this.gone / 3600 % 1 : 1 - this.left / (this.len * 60); }
  skip() { if (this.kind === 'focus') for (const m of [.5, .8, .93]) if (this.p >= m) this.marks.add(m); if (this.kind === 'flow') this.marks.add(Math.floor(this.gone / 3000)); }
  save() { store.temp('timer', { len: this.len, kind: this.kind, left: this.left, end: this.end, el: this.el, sid: this.sid, got: this.got, add: this.add, d: this.d, beat: this.beat }); }
  /** 지금까지 앉아 있던 시간을 기록에 남긴다. 같은 자리에서 이어 앉으면 한 기록이 길어진다 */
  bank(at = Date.now()) {
    const m = Math.min(600, Math.floor(this.spent / 60)); if (m < 1 || m === this.got) return; this.got = m;
    if (this.sid && store.s.sessions.some((x) => x.id === this.sid)) store.patch('sessions', this.sid, { minutes: m }); else this.sid = store.add('sessions', { day: this.d, minutes: m, at }).id; this.save();
  }
  /** 이번 시간을 닫고 새로 시작할 준비. 1분이 안 되는 자투리는 다음 시간에 얹는다 */
  close() { this.bank(); const r = this.spent % 60; this.add = this.kind === 'rest' ? this.add : this.d === day() ? r : 0; this.sid = null; this.got = 0; this.d = day(); }
  sleep() { this.el += Math.max(0, (this.beat - this.end) / 1000); this.end = 0; }
  pick(len, kind = 'focus') { this.close(); this.kind = kind; this.len = len || 25; this.left = this.len * 60; this.end = 0; this.el = 0; this.marks.clear(); this.save(); this.on('change'); }
  toggle() {
    const n = Date.now(); this.beat = n; if (this.running) { this.tick(); if (!this.running) return; if (this.kind === 'flow') this.el = this.gone; this.end = 0; this.bank(); this.save(); this.on('pause'); return; }
    if (this.kind !== 'flow' && this.left <= 0) { this.close(); this.left = this.len * 60; } const first = this.gone < 3; if (first) this.d = day(); this.end = this.kind === 'flow' ? n : n + this.left * 1000; this.save(); this.on(first ? 'start' : 'resume');
  }
  reset() { this.pick(this.len, this.kind); }
  tick() {
    if (!this.running) return; const n = Date.now(), quiet = n - this.beat > GAP;
    if (this.kind === 'flow') { if (quiet) { this.sleep(); this.bank(); this.save(); this.on('slept'); return; } }
    // 자정을 넘기면 어제 몫을 닫고 오늘 몫을 새로 센다
    if (this.kind !== 'rest' && this.d !== day() && (this.kind === 'flow' || this.end > n)) { this.bank(); this.add = -this.gone; this.sid = null; this.got = 0; this.d = day(); }
    if (n - this.beat > 1e4) { this.beat = n; this.save(); }
    if (this.kind === 'flow') { const h = Math.floor(this.gone / 3000); if (h && !this.marks.has(h)) { this.marks.add(h); this.on('stretch'); } return; }
    this.left = Math.max(0, (this.end - n) / 1000);
    if (this.left <= 0) { const k = this.kind, late = n - this.end > 36e5, at = this.end; this.end = 0; if (k === 'focus') this.bank(at); this.save(); this.on(late ? 'change' : k === 'focus' ? 'done' : 'rested'); if (late) this.pick(this.len, k); return; }
    if (this.kind === 'focus') for (const m of [.5, .8, .93]) if (this.p >= m && !this.marks.has(m)) { this.marks.add(m); this.on('mark', m); }
  }
  text() { const s = this.kind === 'flow' ? Math.floor(this.gone) : Math.ceil(this.left), h = Math.floor(s / 3600), z = (v) => String(v).padStart(2, '0'); return `${h ? h + ':' : ''}${z(Math.floor(s / 60) % (h ? 60 : 1e4))}:${z(s % 60)}`; }
  soft() { const p = this.p; if (this.kind === 'flow') return this.gone < 1 ? '앉고 싶은 만큼' : this.running ? '편하게 앉아 있어요' : '숨 고르는 중'; return p < .02 ? '해가 막 떴어요' : p < .3 ? '아침 해가 오르는 중' : p < .45 ? '곧 한낮이에요' : p < .58 ? '딱 절반 왔어요' : p < .8 ? '오후로 넘어갔어요' : '노을이 보여요'; }
}
