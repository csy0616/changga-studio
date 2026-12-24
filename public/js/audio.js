// 녹음 파일 없이 Web Audio로 합성하는 소리들.
// 바깥 소리는 '창문' 저역 필터를 지나므로, 창을 열면 실제로 소리가 또렷해진다.
export const TRACKS = {
  music: { name: '로파이 음악' }, waves: { name: '파도', out: 1 }, gulls: { name: '갈매기', out: 1 }, rain: { name: '빗소리', out: 1 }, wind: { name: '바람', out: 1 },
  murmur: { name: '카페 말소리' }, machine: { name: '에스프레소 머신' }, spring: { name: '온천수', out: 1 }, bamboo: { name: '대나무 물받이', out: 1 }, insects: { name: '풀벌레', out: 1 }, pencil: { name: '연필 사각임' }, white: { name: '화이트 노이즈' },
};
export const PRESET = {
  ocean: { music: .35, waves: .6, gulls: .25 }, cafe: { music: .45, murmur: .45, machine: .25 }, onsen: { spring: .55, bamboo: .4, wind: .2 },
};
export class Sound {
  constructor() { this.vol = {}; this.on = false; this.open = 0; this.master = .8; this.muted = false; this.nodes = {}; }
  async start() {
    if (!this.ctx) this.build();
    try { await this.ctx.resume(); } catch { return false; }
    this.on = this.ctx.state === 'running'; this.apply(); return this.on;
  }
  build() {
    const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.out = c.createGain(); this.out.gain.value = 0; const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; this.out.connect(comp).connect(c.destination);
    this.win = c.createBiquadFilter(); this.win.type = 'lowpass'; this.win.frequency.value = 700; this.winG = c.createGain(); this.win.connect(this.winG).connect(this.out);
    const N = c.sampleRate * 4; this.noise = c.createBuffer(1, N, c.sampleRate); this.brown = c.createBuffer(1, N, c.sampleRate); const w = this.noise.getChannelData(0), b = this.brown.getChannelData(0); let l = 0; for (let i = 0; i < N; i++) { w[i] = Math.random() * 2 - 1; l = (l + .02 * w[i]) / 1.02; b[i] = l * 3.5; } for (let i = 0; i < 4000; i++) { const t = i / 4000; w[N - 4000 + i] = w[N - 4000 + i] * (1 - t) + w[i] * t; b[N - 4000 + i] = b[N - 4000 + i] * (1 - t) + b[i] * t; }
    for (const k in TRACKS) { const g = c.createGain(); g.gain.value = 0; g.connect(TRACKS[k].out ? this.win : this.out); this.nodes[k] = g; }
    const src = (buf, f, q, type, gain, to, rate = 1) => { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = rate; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = c.createGain(); g.gain.value = gain; s.connect(fl).connect(g).connect(to); s.start(0, Math.random() * 3); return { fl, g }; };
    const lfo = (hz, amt, param) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = hz; g.gain.value = amt; o.connect(g).connect(param); o.start(); };
    const n = this.nodes;
    for (const [hz, f] of [[.085, 520], [.061, 900]]) { const a = src(this.brown, f, .4, 'lowpass', .55, n.waves); lfo(hz, .42, a.g.gain); lfo(hz, f * .5, a.fl.frequency); const h = src(this.noise, 2600, .5, 'highpass', .035, n.waves); lfo(hz, .034, h.g.gain); }
    src(this.noise, 1500, .3, 'highpass', .13, n.rain); src(this.brown, 420, .4, 'lowpass', .35, n.rain);
    const wi = src(this.brown, 380, 1.4, 'bandpass', 1.3, n.wind); lfo(.07, .8, wi.g.gain); lfo(.11, 170, wi.fl.frequency);
    for (const [f, hz] of [[330, 3.1], [520, 4.3], [840, 2.7], [1250, 5.2]]) { const a = src(this.noise, f, 5, 'bandpass', .22, n.murmur, .8); lfo(hz, .12, a.g.gain); lfo(hz * .13, .1, a.g.gain); lfo(.4, f * .12, a.fl.frequency); }
    src(this.brown, 700, .5, 'lowpass', .5, n.spring); const sp = src(this.noise, 1400, .9, 'bandpass', .12, n.spring); lfo(.5, .04, sp.g.gain); src(this.brown, 2500, .3, 'lowpass', .8, n.white);
    this.wet = c.createDelay(1); this.wet.delayTime.value = .31; const fb = c.createGain(); fb.gain.value = .28; this.wet.connect(fb).connect(this.wet); const wg = c.createGain(); wg.gain.value = .3; this.wet.connect(wg).connect(n.music);
    this.mus = c.createBiquadFilter(); this.mus.type = 'lowpass'; this.mus.frequency.value = 1700; this.mus.connect(n.music); this.mus.connect(this.wet);
    this.next = c.currentTime + .2; this.step = 0; this.ev = {}; this.timer = setInterval(() => this.tick(), 120);
  }
  tone(to, f, t, d, g, type = 'sine', f2) { const c = this.ctx, o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(g, t + Math.min(.02, d * .2)); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(to); o.start(t); o.stop(t + d + .05); }
  hiss(to, t, d, g, f, type = 'bandpass', q = 1, attack = .01) { const c = this.ctx, s = c.createBufferSource(); s.buffer = this.noise; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const a = c.createGain(); a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(g, t + attack); a.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(fl).connect(a).connect(to); s.start(t, Math.random() * 3, d + .1); }
  every(k, min, max, fn) { const t = this.ctx.currentTime; if ((this.ev[k] ??= t + Math.random() * min) < t) { this.ev[k] = t + min + Math.random() * (max - min); fn(t + .03); } }
  tick() {
    if (!this.on) return; const n = this.nodes, R = Math.random, v = this.vol;
    if (v.music > 0) this.music(); else this.next = this.ctx.currentTime + .1;
    if (v.gulls > 0) this.every('g', 5, 14, (t) => { const k = 2 + (R() * 3 | 0), f = 1050 + R() * 350; for (let i = 0; i < k; i++) this.tone(n.gulls, f * (1 + R() * .1), t + i * .34, .28, .07, 'triangle', f * .62); });
    if (v.rain > 0) this.every('r', .04, .22, (t) => this.tone(n.rain, 900 + R() * 2200, t, .03, .025 + R() * .03, 'sine', 500));
    if (v.murmur > 0) this.every('m', 3, 10, (t) => { const f = 2600 + R() * 1500; this.tone(n.murmur, f, t, .35, .05); this.tone(n.murmur, f * 1.52, t, .22, .03); if (R() < .4) this.tone(n.murmur, f * .97, t + .13, .3, .04); });
    if (v.machine > 0) this.every('e', 14, 30, (t) => { this.hiss(n.machine, t, 3.4, .30, 4200, 'bandpass', .8, .3); this.hiss(n.machine, t, 3.2, .3, 260, 'lowpass', .6, .4); for (let i = 0; i < 2; i++) this.hiss(n.machine, t + 4.2 + i * .28, .08, .8, 240, 'lowpass'); });
    if (v.spring > 0) this.every('s', .05, .28, (t) => { const f = 380 + R() * 700; this.tone(n.spring, f, t, .07, .05 + R() * .05, 'sine', f * 1.7); });
    if (v.insects > 0) this.every('i', .9, 2.4, (t) => { const f = 4100 + R() * 500; for (let i = 0; i < 9; i++) this.tone(n.insects, f, t + i * .062, .045, .035); });
    if (v.pencil > 0) this.every('p', .18, .9, (t) => { const k = 1 + (R() * 4 | 0); for (let i = 0; i < k; i++) this.hiss(n.pencil, t + i * .13, .06 + R() * .09, .16 + R() * .12, 3200 + R() * 1800, 'bandpass', 1.6, .02); });
  }
  knock() { if (!this.on || !(this.vol.bamboo > 0)) return; const t = this.ctx.currentTime + .02, n = this.nodes.bamboo; this.tone(n, 620, t, .16, .55, 'sine', 470); this.tone(n, 1240, t, .07, .2, 'triangle', 900); this.hiss(n, t, .05, .3, 1500); }
  chime() { if (!this.on) return; const t = this.ctx.currentTime + .03; [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => { this.tone(this.out, f, t + i * .22, 2.4, .10); this.tone(this.out, f * 2.01, t + i * .22, 1.2, .025); }); }
  music() { // 70bpm, 코드 네 개를 돌며 멜로디는 매번 다르게 고른다
    const c = this.ctx, S = 60 / 70 / 2, CH = [[53, 60, 64, 67, 72], [52, 59, 62, 67, 71], [50, 57, 60, 65, 69], [55, 59, 65, 69, 72]], sc = [72, 74, 76, 79, 81, 84], hz = (m) => 440 * 2 ** ((m - 69) / 12), R = Math.random, to = this.mus;
    while (this.next < c.currentTime + .4) {
      const s = this.step++, t = this.next + (s % 2 ? S * .14 : 0), ch = CH[(s >> 3) % 4], b = s % 8;
      if (b === 0 || (b === 5 && R() < .6)) ch.forEach((m, i) => { const at = t + i * .018; this.tone(to, hz(m), at, b ? 1.4 : 3.0, .075); this.tone(to, hz(m) * 2, at, .8, .016); });
      if (b === 0 || b === 5) this.tone(to, hz(ch[0] - 12), t, 1.1, .16);
      if (b === 0 || b === 4 && R() < .15 || b === 5 && R() < .5) this.tone(to, 105, t, .24, .42, 'sine', 42);
      if (b === 2 || b === 6) this.hiss(to, t, .17, .13, 1700, 'bandpass', .7);
      this.hiss(to, t, .04, b % 2 ? .018 : .032, 7000, 'highpass'); if (R() < .3) this.tone(to, hz(sc[R() * 6 | 0]), t, 1.3, .05); if (R() < .35) this.hiss(this.nodes.music, t + R() * S, .012, .05, 3000);
      this.next += S;
    }
  }
  set(k, v) { this.vol[k] = v; this.apply(); }
  apply() { if (!this.ctx) return; const t = this.ctx.currentTime; for (const k in this.nodes) this.nodes[k].gain.setTargetAtTime((this.vol[k] || 0) ** 1.6, t, .25); this.out.gain.setTargetAtTime(this.on && !this.muted ? this.master : 0, t, .2); this.win.frequency.setTargetAtTime(480 * (36 ** this.open), t, .25); this.winG.gain.setTargetAtTime(.55 + this.open * .55, t, .25); }
}
