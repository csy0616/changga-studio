// 소리: 비, 파도, 바람, 새, 풀벌레, 카페, 모닥불은 실제 녹음을, 가야금·피아노·피리·북·종은 악기 한 음씩 녹음한 것을 연주한다.
// 녹음의 출처와 사용 조건은 docs/SOUNDS.md에 있다. 배경 음악(bgm)과 자연 소리(ASMR)는 따로 켜고 끌 수 있다.
export const TRACKS = {
  music: { name: '로파이 피아노', bgm: 1 }, gayageum: { name: '가야금', bgm: 1 }, score: { name: '영화 음악', bgm: 1 }, festa: { name: '축제 피리와 북', bgm: 1, out: 1 },
  rain: { name: '빗소리', out: 1 }, drip: { name: '처마 낙숫물', out: 1 }, waves: { name: '파도', out: 1 }, river: { name: '강물', out: 1 }, spring: { name: '온천수', out: 1 }, pond: { name: '연못에 드는 물', out: 1 }, wind: { name: '바람', out: 1 },
  birds: { name: '새소리', out: 1 }, insects: { name: '풀벌레', out: 1 }, city: { name: '먼 도시', out: 1 }, bamboo: { name: '대나무 물받이', out: 1 }, furin: { name: '처마 풍경' }, fire: { name: '불꽃놀이', out: 1 }, bells: { name: '썰매 방울', out: 1 },
  murmur: { name: '사람들 말소리' }, hearth: { name: '모닥불' }, popcorn: { name: '팝콘 튀는 소리' }, projector: { name: '영사기' },
  keyboard: { name: '키보드 도각도각', tool: 1 }, keyfast: { name: '키보드 빠르게', tool: 1 }, white: { name: '화이트 노이즈', tool: 1 }, brown: { name: '브라운 노이즈', tool: 1 },
};
export const PRESET = {
  ocean: { music: .28, waves: .46, wind: .12 }, cafe: { music: .34, murmur: .40 }, onsen: { spring: .42, bamboo: .3, wind: .2 },
  hanok: { gayageum: .36, pond: .16, wind: .24, birds: .24, furin: .14 }, pavilion: { gayageum: .34, pond: .28, wind: .18, birds: .26, furin: .16 }, matsuri: { fire: .5, festa: .24, insects: .22 }, newyork: { music: .28, city: .22, hearth: .42, bells: .18, wind: .14 },
  hangang: { music: .28, river: .36, birds: .2, wind: .14 }, cinema: { score: .40, popcorn: .14, fire: .20 },
};
/** 녹음 틀기: 한 파일을 빠르기와 음색을 달리해 여러 소리로 쓴다. 겹쳐 틀면 되풀이되는 느낌이 줄어든다. [파일, {rate, lp, hp, g}] */
const REC = {
  rain: [['rain', { g: 1 }]], waves: [['waves', { g: 1 }]], river: [['stream', { rate: .94, lp: 1500, g: .5 }], ['waves', { lp: 1300, g: .5 }]],
  spring: [['stream', { rate: .92, lp: 4200, g: .95 }]], pond: [['stream', { rate: .80, lp: 1900, g: .75 }]], wind: [['wind', { lp: 1500, g: .9 }], ['wind', { rate: .74, lp: 900, g: .7 }]],
  birds: [['birds', { g: 2.1 }]], insects: [['night', { rate: .94, lp: 5600, g: .75 }]], city: [['city', { lp: 1700, g: .9 }], ['city', { rate: .81, lp: 800, g: .6 }]], murmur: [['cafe', { lp: 2600, g: .8 }], ['cafe', { rate: .93, lp: 1500, g: .6 }]], hearth: [['fire', { g: 2 }]],
  // 키보드: 이 작업실을 만든 사람이 자기 키보드를 직접 녹음한 소리
  keyboard: [['typing', { g: .75 }]], keyfast: [['typingfast', { g: .75 }]],
  drip: [['rain', { rate: .9, hp: 700, lp: 3600, g: .30 }]],
};
/** 악기 한 음씩의 녹음. [한 칸의 길이(초), 각 칸의 음높이(미디)] */
const SPRITE = {
  string: [5.2, [51, 54, 56, 59, 61, 63, 66, 68, 71, 73, 75, 78]], piano: [5, [36, 42, 46, 50, 54, 58, 62, 66, 70, 74]], pipe: [2.4, [72, 74, 76, 78, 80, 82, 84, 86, 88]], perc: [4, null], keys: [.3, null],
};
const PERC = { sleigh1: 0, sleigh2: 1, logLo: 2, logHi: 3, bell1: 4, bell2: 5, bell3: 6, boom: 7, boomSoft: 8, drum: 9, drumHard: 10, drumSmall: 11, tap: 12, chime: 13 };
/** 되풀이해 트는 짧은 소리들은 OfflineAudioContext에서 한 번 만들어 이어 붙인다. [길이, 크기, 쓰는 악기, 만드는 법] */
const LOOPS = {
  popcorn: [22, .030, 'keys', (k) => { const R = k.R; for (let t = .3; t < k.L; t += .05 + R() ** 2 * .75) k.hit('keys', R() * 5 | 0, t, .25 + R() * .75, 1.5 + R() * .9, (R() - .5) * 1.2, 1900); }],
  projector: [9, .030, 'keys', (k) => { k.noise('brown', 420, .5); for (let t = 0; t < k.L; t += 1 / 12) k.hit('keys', 8, t + k.R() * .002, .32 + k.R() * .06, .8, 0, 700); }],
  // 처마 끝에서 돌확으로 떨어지는 물방울. 드문드문, 멀리, 울림을 넉넉히
  drip: [40, .024, 'perc', (k) => { const R = k.R; k.wet = 1.1; for (let v = 0; v < 4; v++) { const per = 2.3 + R() * 2.4, f = 760 + v * 170 + R() * 90, p = (v - 1.5) * .45; for (let t = R() * per; t < k.L; t += per * (.8 + R() * .5)) k.drop(t, f * (.96 + R() * .08), .5 + R() * .5, p); } }],
  white: [10, .055, null, (k) => k.noise('pink', 8000, .5)], brown: [12, .075, null, (k) => k.noise('brown', 480, 1)],
};
// 가야금 곡. [음높이, 박]의 줄과 마디마다의 바탕음(1 솔b, 5 레b, 6 미b). 첫 곡은 누구나 쓸 수 있는 옛 민요 아리랑이고, 나머지 둘은 이 작업실을 위해 지은 가락이다
const ACC = { 1: [54, 61, 66], 5: [49, 56, 61], 6: [51, 58, 63], 2: [56, 63, 68] };
const N1 = 66, N2 = 68, N3 = 70, N5 = 73, N6 = 75, H1 = 78, L5 = 61, L6 = 63;
const SONGS = [
  { bpm: 72, c: [1, 1, 6, 1, 1, 1, 5, 1, 1, 1, 6, 1, 1, 1, 5, 1], m: [[L5, 1.5], [L6, .5], [L5, .5], [L6, .5], [N1, 1.5], [N2, .5], [N1, .5], [N2, .5], [N3, 1], [N2, .5], [N3, .5], [N1, .5], [L6, .5], [L5, 1.5], [L6, .5], [L5, .5], [L6, .5], [N1, 1.5], [N2, .5], [N1, .5], [N2, .5], [N3, .5], [N2, .5], [N1, .5], [L6, .5], [L5, .5], [L6, .5], [N1, 1.5], [N2, .5], [N1, 1], [N1, 3], [N5, 2], [N5, 1], [N5, 1], [N3, 1], [N2, 1], [N3, 1], [N2, .5], [N3, .5], [N1, .5], [L6, .5], [L5, 1.5], [L6, .5], [L5, .5], [L6, .5], [N1, 1.5], [N2, .5], [N1, .5], [N2, .5], [N3, .5], [N2, .5], [N1, .5], [L6, .5], [L5, .5], [L6, .5], [N1, 1.5], [N2, .5], [N1, 1], [N1, 3]] },
  { bpm: 63, c: [1, 6, 5, 1, 6, 1, 2, 5, 1, 6, 1, 5, 6, 2, 5, 1], m: [[N3, 1.5], [N5, .5], [N3, 1], [N6, 1], [N5, 1], [N3, 1], [N2, 1.5], [N3, .5], [N5, 1], [N3, 3], [N6, 1.5], [H1, .5], [N6, 1], [N5, 1], [N3, 1], [N2, 1], [N1, 1.5], [N2, .5], [N3, 1], [N2, 3], [N3, 1.5], [N5, .5], [N3, 1], [N6, 1], [H1, 1], [N6, 1], [N5, 1.5], [N6, .5], [N5, .5], [N3, .5], [N2, 3], [N1, 1.5], [N2, .5], [L6, 1], [N2, 1], [N3, 1], [N2, 1], [N1, 1], [L6, 1], [L5, 1], [N1, 3]] },
  { bpm: 66, c: [6, 1, 6, 5, 1, 2, 5, 1], m: [[L6, .5], [N1, .5], [N3, 1], [N2, 1], [N1, .5], [N2, .5], [N5, 1], [N3, 1], [L6, .5], [N2, .5], [N3, 1], [N6, 1], [N5, 1.5], [N3, .5], [N2, 1], [N3, .5], [N5, .5], [H1, 1], [N6, 1], [N5, .5], [N3, .5], [N2, 1], [N3, 1], [L5, .5], [L6, .5], [N2, 1], [N1, 1], [N1, 3]] },
];
/** eat.mp3 안의 자리: [첫 칸, 벌 수], 한 칸은 1.2초 */
const BANK = { crisp: [0, 4], crumb: [4, 5], crust: [9, 4], puff: [13, 4], chewC: [17, 5], chewS: [22, 5], snap: [27, 4], chewK: [31, 5], sip: [36, 3], glug: [39, 4], fizz: [43, 3], ice: [46, 3], slurp: [49, 3], coin: [52, 1], pop: [53, 1], set: [54, 1], clink: [55, 1], taiB: [56, 4], taiC: [60, 5], takB: [65, 4], takC: [69, 5], friB: [74, 4], friC: [78, 5], tea: [83, 3], gulp: [86, 4], cupset: [90, 2], glset: [92, 2], bub: [94, 3], omi: [121, 3], swal: [124, 3], canB: [127, 4], canC: [131, 5], rOpen: [136, 2], rGlug: [138, 3], rMar: [141, 4], rFizz: [145, 3], cFizz: [148, 4], cGulp: [152, 4], cooB: [156, 4], cooC: [160, 4], cooD: [164, 4], cakB: [168, 4], cakC: [172, 5], mocB: [177, 4], mocC: [181, 6], soda: [97, 3], ice2: [100, 3], hotB: [103, 4], hotC: [107, 5], popB: [112, 4], popC: [116, 5] };
const CC = (t, g = 1) => [['chewC', t, .62 * g], ['chewC', t + .52, .46 * g], ['chewC', t + 1.07, .28 * g]], CS = (t, g = 1) => [['chewS', t, .66 * g], ['chewS', t + .56, .50 * g], ['chewS', t + 1.15, .30 * g]];
/** 음식마다의 먹는 박자: [소리, 시각, 크기] */
const MEAL = {
  crack: [['canB', 0, 1], ['canC', .72, .82], ['canC', 1.16, .70], ['canC', 1.66, .54], ['canC', 2.10, .42], ['chewC', 2.62, .34]], crisp: [['crisp', 0, .42], ['crust', .01, .60], ...CC(.60, .8)], crunch: [['cooB', 0, .84], ['cooC', 1.02, .92], ['cooC', 1.60, .82], ['cooD', 2.20, .80], ['cooD', 2.80, .62], ['cooD', 3.38, .44]], snow: [['crumb', 0, .34], ['puff', .02, .55], ['crumb', .34, .16], ['crumb', .74, .09]],
  soft: [['cakB', 0, 1], ['cakC', .60, .90], ['cakC', 1.08, .78], ['cakC', 1.60, .66], ['cakC', 2.14, .50], ['cakC', 2.70, .34]], mochi: [['mocB', 0, 1], ['mocC', .72, .95], ['mocC', 1.18, .88], ['mocC', 1.64, .78], ['mocC', 2.12, .66], ['mocC', 2.62, .52], ['mocC', 3.14, .36]], taiyaki: [['taiB', 0, .95], ['taiC', .50, .72], ['taiC', .96, .56], ['takC', 1.46, .42]], tako: [['takB', 0, 1], ['takC', .66, .80], ['takC', 1.22, .66], ['takC', 1.80, .50], ['takC', 2.36, .36]], sip: [['tea', 0, .75], ['gulp', .82, .62], ['tea', 1.02, .55], ['gulp', 1.86, .46]], fizz: [['ice2', 0, .60], ['bub', .02, .85], ['soda', .14, .80], ['gulp', .72, .60], ['soda', .92, .62], ['gulp', 1.52, .50], ['bub', 1.60, .60], ['ice2', 2.05, .42], ['bub', 2.50, .34]], slurp: [['slurp', 0, .85], ...CS(1.05, .8)],
  waffle: [['taiB', 0, .82], ['hotB', .03, .50], ['hotC', .56, .78], ['taiC', .60, .26], ['hotC', 1.10, .64], ['hotC', 1.68, .46]], hotdog: [['hotB', 0, 1], ['hotC', .58, .78], ['hotC', 1.12, .60], ['hotC', 1.70, .40]], popcorn: [['popB', 0, .95], ['popC', .46, .80], ['popC', .74, .72], ['popC', 1.06, .58], ['popC', 1.42, .42]], fried: [['friB', 0, 1], ['friC', .98, .86], ['friC', 1.42, .72], ['friC', 1.90, .56], ['friC', 2.36, .42], ['chewC', 2.86, .32]], coin: [['coin', 0, .8]], pop: [['rOpen', 0, 1], ['rFizz', .62, .9], ['rMar', 1.15, .5], ['rFizz', 1.45, .5]], ramune: [['rFizz', 0, .7], ['rGlug', .10, 1], ['rMar', .92, .62], ['gulp', 1.0, .50], ['rGlug', 1.30, .82], ['rFizz', 1.22, .5], ['gulp', 2.16, .56], ['rMar', 2.42, .80], ['rFizz', 2.40, .42]], cola: [['cFizz', 0, .9], ['ice2', .03, .42], ['cGulp', .42, .92], ['cFizz', .60, 1], ['cGulp', 1.02, 1], ['cFizz', 1.20, .95], ['cGulp', 1.62, .92], ['cFizz', 1.80, .80], ['cGulp', 2.22, .74], ['cFizz', 2.42, .50], ['ice2', 2.60, .75], ['cFizz', 3.05, .26]], rset: [['glset', 0, .8], ['rMar', .13, .8]], set: [['cupset', 0, .9]], clink: [['glset', 0, .9]],
  // 궁중 차: 후루룩 없이. 찻물이 입술에 닿는 여린 물소리, 한참 뒤 조용히 한 번 넘기는 소리
  omija: [['omi', 0, .62], ['swal', 2.15, .50]], lay: [['cupset', 0, .42]],
};
const url = (f) => (window.CHANGGA?.assets ?? '/') + 'audio/' + f + '.mp3';
/** 끝과 처음을 겹쳐 이음매를 없앤다 */
function seam(src, SR, X, trim, ctx) {
  const a = Math.floor(trim * SR), n = src.length - a * 2, x = Math.min(Math.floor(X * SR), n >> 2), m = n - x, out = ctx.createBuffer(2, m, SR);
  for (let ch = 0; ch < 2; ch++) { const s = src.getChannelData(Math.min(ch, src.numberOfChannels - 1)).subarray(a, a + n), d = out.getChannelData(ch); d.set(s.subarray(0, m)); for (let i = 0; i < x; i++) { const t = i / x * 1.5708; d[i] = s[i] * Math.sin(t) + s[m + i] * Math.cos(t); } } return out;
}
const impulse = (c, sec, bright = .5) => { const n = c.sampleRate * sec | 0, b = c.createBuffer(2, n, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let q = 0; for (let i = 0; i < n; i++) { const t = i / n; q += ((Math.random() * 2 - 1) - q) * (bright - bright * .8 * t); d[i] = q * (1 - t) ** 3; } } return b; };

export class Sound {
  constructor() { this.vol = {}; this.on = false; this.open = 0; this.master = .8; this.muted = false; this.nodes = {}; this.bgm = true; this.asmr = true; this.loops = {}; this.files = {}; }
  /** 묶음 스위치까지 반영한 실제 크기 */
  lv(k) { return (TRACKS[k].bgm ? this.bgm : this.asmr) ? this.vol[k] || 0 : 0; }
  file(f) { return this.files[f] ||= fetch(url(f)).then((r) => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then((b) => new Promise((ok, no) => this.ctx.decodeAudioData(b, ok, no))).catch(() => { delete this.files[f]; return null; }); }
  /** 악기 녹음을 준비한다. 준비되면 this.ins에 들어간다 */
  want(f) { this.ins ||= {}; if (this.ins[f] || this.ins['?' + f]) return this.ins[f]; this.ins['?' + f] = 1; this.file(f).then((b) => { this.ins[f] = b; if (!b) setTimeout(() => { this.ins['?' + f] = 0; }, 8000); }); return null; }
  /** 처음 들릴 때 한 번만 준비하고, 부드럽게 끼어든다 */
  async loop(k) {
    if (this.loops[k] || !(REC[k] || LOOPS[k])) return; this.loops[k] = 1; const c = this.ctx, add = (buf, { rate = 1, lp, hp, g = 1 } = {}) => { const s = c.createBufferSource(), a = c.createGain(); s.buffer = buf; s.loop = true; s.playbackRate.value = rate; let n = s; for (const [type, f] of [['lowpass', lp], ['highpass', hp]]) if (f) { const q = c.createBiquadFilter(); q.type = type; q.frequency.value = f; q.Q.value = .3; n.connect(q); n = q; } a.gain.setValueAtTime(0, c.currentTime); a.gain.linearRampToValueAtTime(g, c.currentTime + 2.6); n.connect(a).connect(this.nodes[k]); s.start(0, Math.random() * buf.duration); };
    try {
      for (const [f, o] of REC[k] || []) { const b = await this.file(f); if (!b) throw 0; const m = b.seamless ||= seam(b, b.sampleRate, 1.6, .05, c); add(m, o); }
      if (LOOPS[k]) await (this.queue = (this.queue || Promise.resolve()).then(async () => add(await this.bake(k))));
    } catch { this.loops[k] = 0; }
  }
  async bake(k) {
    const [L, level, ins, fn] = LOOPS[k], SR = 44100, X = 1.2, src = ins && await this.file(ins), c = new OfflineAudioContext(2, (L + X) * SR | 0, SR), dry = c.createGain(), R = Math.random, pan = (p) => { const n = c.createStereoPanner(); n.pan.value = p; n.connect(dry); return n; };
    const K = { R, L, wet: .10, hit(s, i, t, g, r = 1, p = 0, lp) { if (!src) return; const len = SPRITE[s][0], b = c.createBufferSource(), a = c.createGain(); b.buffer = src; b.playbackRate.value = r; a.gain.value = g; let n = b; if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; n.connect(f); n = f; } n.connect(a).connect(pan(p)); b.start(t, i * len, len - .01); },
      drop(t, f, g, p) { const d = pan(p); [[1, 1, .085], [1.52, .26, .05], [2.31, .10, .03]].forEach(([m, q, l]) => { const o = c.createOscillator(), a = c.createGain(); o.frequency.setValueAtTime(f * m * .90, t); o.frequency.exponentialRampToValueAtTime(f * m * 1.10, t + l); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g * q, t + .004); a.gain.setTargetAtTime(0, t + .006, l * .34); o.connect(a).connect(d); o.start(t); o.stop(t + .5); }); },
      noise(kind, lp, g) { const N = SR * 6, b = c.createBuffer(2, N, SR); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let l = 0, a = 0, e = 0, f = 0; for (let i = 0; i < N; i++) { const w = R() * 2 - 1; if (kind === 'brown') { l = (l + .02 * w) / 1.02; d[i] = l * 3.5; } else { a = .99765 * a + w * .099046; e = .963 * e + w * .2965164; f = .57 * f + w * 1.0526913; d[i] = (a + e + f + w * .1848) * .16; } } for (let i = 0; i < 4000; i++) { const t = i / 4000; d[N - 4000 + i] = d[N - 4000 + i] * (1 - t) + d[i] * t; } } const s = c.createBufferSource(), f = c.createBiquadFilter(), q = c.createGain(); s.buffer = b; s.loop = true; f.frequency.value = lp; q.gain.value = g; s.connect(f).connect(q).connect(dry); s.start(); } };
    fn(K); const v = c.createConvolver(), w = c.createGain(); v.buffer = impulse(c, K.wet > .5 ? 2.6 : .7, .4); w.gain.value = K.wet; dry.connect(c.destination); dry.connect(v).connect(w).connect(c.destination);
    const b = seam(await c.startRendering(), SR, X, 0, this.ctx); let sum = 0; for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < d.length; i += 3) sum += d[i] * d[i]; } const G = level / (Math.sqrt(sum * 3 / b.length / 2) || 1); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * G); } return b;
  }
  async start() {
    if (!this.ctx) this.build();
    try { await this.ctx.resume(); } catch { return false; }
    this.on = this.ctx.state === 'running'; this.apply(); return this.on;
  }
  build() {
    const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.out = c.createGain(); this.out.gain.value = 0; const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; this.out.connect(comp).connect(c.destination);
    this.win = c.createBiquadFilter(); this.win.type = 'lowpass'; this.win.frequency.value = 700; this.winG = c.createGain(); this.win.connect(this.winG).connect(this.out);
    for (const k in TRACKS) { const g = c.createGain(); g.gain.value = 0; g.connect(TRACKS[k].out ? this.win : this.out); this.nodes[k] = g; }
    // 공간의 울림. 악기마다 젖는 정도가 다르다
    const ib = impulse(c, 2.8), n = this.nodes; this.send = {}; for (const [k, g] of [['gayageum', .55], ['music', .30], ['score', .75], ['festa', .35], ['furin', 1.1], ['bells', .5], ['bamboo', .6], ['fire', .5]]) { const inn = c.createGain(), s = c.createGain(), v = c.createConvolver(); s.gain.value = g; v.buffer = ib; inn.connect(n[k]); inn.connect(s); s.connect(v).connect(n[k]); this.send[k] = inn; }
    this.lofi = c.createBiquadFilter(); this.lofi.type = 'lowpass'; this.lofi.frequency.value = 2100; this.lofi.connect(this.send.music); this.vals = {}; this.ev = {}; this.timer = setInterval(() => this.tick(), 120);
  }
  /** 악기 한 음. bend는 여음에서 음을 흔드는 농현의 깊이(반음), slide는 밀어 올리며 시작하는 폭 */
  note(to, ins, m, t, g, { dur = 9, bend = 0, slide = 0, lp } = {}) {
    const b = this.want(ins); if (!b) return; const c = this.ctx, [len, keys] = SPRITE[ins]; let i = 0; keys.forEach((k, j) => { if (Math.abs(k - m) < Math.abs(keys[i] - m)) i = j; }); const r = 2 ** ((m - keys[i]) / 12), s = c.createBufferSource(), a = c.createGain(); s.buffer = b; const L = Math.min(dur, len / r - .06);
    if (bend || slide) { const N = 90, v = new Float32Array(N); for (let j = 0; j < N; j++) { const q = j / (N - 1) * L, e = Math.min(1, Math.max(0, (q - .28) / .5)) * Math.exp(-Math.max(0, q - 1.3) * .7); v[j] = r * 2 ** ((bend * e * Math.sin((q - .28) * 6.283 * 4.6) - slide * Math.exp(-q * 13)) / 12); } s.playbackRate.setValueCurveAtTime(v, t, L); } else s.playbackRate.value = r;
    a.gain.setValueAtTime(g, t); a.gain.setValueAtTime(g, t + L * .72); a.gain.linearRampToValueAtTime(0, t + L); let n = s; if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; s.connect(f); n = f; } n.connect(a).connect(to); s.start(t, i * len, len - .02); s.stop(t + L + .02);
  }
  perc(to, name, t, g, r = 1, lp) { const b = this.want('perc'); if (!b) return; const c = this.ctx, s = c.createBufferSource(), a = c.createGain(); s.buffer = b; s.playbackRate.value = r; a.gain.value = g; let n = s; if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; s.connect(f); n = f; } n.connect(a).connect(to); s.start(t, PERC[name] * 4, 3.96); }
  /** 다음 연주 시각을 미리 채워 둔다 */
  play(k, fn) { const now = this.ctx.currentTime, v = this.vals[k] ||= { t: 0, i: 0 }; if (v.t < now) v.t = now + .15; while (v.t < now + .6) v.t += fn(v.t, v.i++, v); }
  tick() {
    if (!this.on) return; const R = Math.random, n = this.send, use = (k, ins) => { if (!(this.lv(k) > 0)) return false; let ok = true; for (const i of ins) if (!this.want(i)) ok = false; return ok; };
    if (use('gayageum', ['string'])) this.play('gayageum', (t, i, v) => this.gayaStep(t, v));
    if (use('music', ['piano', 'perc'])) this.play('music', (t, s, v) => this.lofiStep(t, s, v)); if (use('score', ['piano', 'string'])) this.play('score', (t, i, v) => this.scoreStep(t, i, v));
    if (use('festa', ['pipe', 'perc'])) this.play('festa', (t, i) => { const s = i % 32; if ([0, 3, 6, 8, 11, 14, 16, 19, 22, 24, 26, 28, 29, 30].includes(s)) this.perc(n.festa, s % 8 ? 'drum' : 'drumHard', t, s % 8 ? .38 : .5, 1.02); if (s % 4 === 2) this.perc(n.festa, 'tap', t, .16, 1.5); const m = [81, -1, 79, 76, 79, -1, -1, 81, 83, -1, 81, 79, 76, -1, -1, -1, 79, 81, 83, -1, 86, 83, 81, -1, 79, 76, 79, 81, 76, -1, -1, -1][s]; if (m > 0) this.note(n.festa, 'pipe', m, t, .15, { dur: [12, 28].includes(s) ? 1 : .42, slide: R() < .3 ? .6 : 0 }); return .275; });
  }
  gayaB(v, pos, b) { return 60 / v.s.bpm * (1 + .035 * Math.sin(pos * .7) + (pos % 12 / 12 > .82 ? .10 : 0) + (pos + b >= v.total - .01 ? .3 : 0)); }
  /** 지금부터 min(ms) 뒤에 처음 울리는 가야금 음까지 남은 시간. 다과를 드는 손이 가락에 얹힌다. 음악이 꺼져 있으면 min 그대로 */
  beat(min = 0) {
    const v = this.vals?.gayageum, c = this.ctx; if (!c || !this.on || this.muted || !v?.s || !(this.lv('gayageum') > 0)) return min; const now = c.currentTime, to = now + min / 1000, cap = to + 1.6, out = (t) => (t <= cap ? (t - now) * 1000 : min);
    for (const t of v.on || []) if (t >= to) return out(t); let t = v.t, pos = v.pos; for (const [d, b] of v.q || []) { if (d && t >= to) return out(t); if (t > cap) break; t += b * this.gayaB(v, pos, b); pos += b; } return min;
  }
  /** 가야금 독주. 정해진 곡을 사람이 타듯 연주한다: 오른손 가락에 왼손 저음을 받치고, 구절 끝에서 숨을 고른다 */
  gayaStep(t, v) { // 박 하나의 길이는 gayaB가 정한다
    const R = Math.random, to = this.send.gayageum; if (!v.q?.length) { let k; do k = R() * SONGS.length | 0; while (k === v.k && SONGS.length > 1); v.k = k; v.s = SONGS[k]; v.q = v.s.m.map((a) => [...a]); v.pos = 0; v.total = v.s.m.reduce((a, b) => a + b[1], 0); if (v.once) { v.once = 1; return 5 + R() * 4; } v.once = 1; }
    const S = v.s, [d, b] = v.q.shift(), bar = v.pos / 3 | 0, on = v.pos % 3, ph = (v.pos % 12) / 12, end = v.pos + b >= v.total - .01, B = this.gayaB(v, v.pos, b); if (d) (v.on = (v.on || []).slice(-7)).push(t); const jit = () => (R() - .5) * .018;
    if (d) this.note(to, 'string', d, t + jit() + .01, (.27 + .07 * Math.sin(ph * 3.1416) + (on < .01 ? .035 : 0)) * (.94 + R() * .12), { bend: b >= 1.5 ? .07 : 0, lp: 5200 });
    // 왼손: 첫 박에 뿌리음, 다음 박에 다섯째 음과 옥타브를 여리게
    for (let q = Math.ceil(v.pos - .001); q < v.pos + b - .001; q++) { const c = S.c[(q / 3 | 0) % S.c.length], n = ACC[c][q % 3], at = t + (q - v.pos) * B + jit() + (q % 3 ? 0 : .012); if (q % 3 && R() < .16) continue; if (n !== d) this.note(to, 'string', n, at, q % 3 ? .085 + R() * .02 : .17, { lp: q % 3 ? 3400 : 2800 }); }
    if (end) this.note(to, 'string', d - 12, t + .10, .13, { lp: 3000 }); v.pos += b; return b * B;
  }
  /** 70bpm 로파이: 부드러운 피아노 화음 위에 멜로디를 드문드문 얹는다 */
  lofiStep(t, s) {
    const S = 60 / 70 / 2, CH = [[41, 60, 64, 67, 72], [40, 59, 62, 67, 71], [38, 57, 60, 65, 69], [43, 57, 60, 65, 71]], sc = [72, 74, 76, 79, 81], R = Math.random, to = this.lofi, ch = CH[(s >> 3) % 4], b = s % 8; t += s % 2 ? S * .14 : 0;
    if (b === 0 || (b === 5 && R() < .5)) ch.slice(1).forEach((m, i) => this.note(to, 'piano', m, t + i * .022 + R() * .008, (b ? .11 : .17) * (.85 + R() * .3), { dur: b ? 1.6 : 3.6 })); if (b === 0 || b === 5) this.note(to, 'piano', ch[0], t, .26, { dur: 2 });
    if (b === 0 || (b === 5 && R() < .5)) this.perc(to, 'boomSoft', t, .34, 1.5, 260); if (b === 2 || b === 6) this.perc(to, 'tap', t, .11, 1.25, 1500); if (R() < .26) this.note(to, 'piano', sc[R() * 5 | 0], t, .13, { dur: 2.4 }); return S;
  }
  /** 영화 음악: 피아노가 이끌고 현이 받치는 느린 왈츠. 멜로디는 화음 안에서 그때그때 고른다 */
  scoreStep(t, i, v) {
    const B = .66, R = Math.random, to = this.send.score, CH = [[36, 60, 64, 67, 71], [45, 57, 60, 64, 67], [41, 57, 60, 65, 69], [43, 55, 59, 62, 65], [40, 55, 59, 64, 67], [45, 57, 61, 64, 67], [38, 57, 60, 62, 65], [43, 55, 60, 62, 67]], b = i % 3, ch = CH[(i / 3 | 0) % 8]; t += R() * .014;
    if (b === 0) this.note(to, 'piano', ch[0], t, .30, { dur: 3 }); else for (const m of ch.slice(2, 4)) this.note(to, 'piano', m, t, .10, { dur: 1.5 }); if (b === 0 || R() < .42) { const u = ch.slice(1).map((m) => m + 12), p = u.reduce((q, m) => (Math.abs(m - (v.m ?? 76)) < Math.abs(q - (v.m ?? 76)) && (m !== v.m || R() < .2) ? m : q), u[R() * u.length | 0]); v.m = p; this.note(to, 'piano', p, t, .22, { dur: 3 }); } return B;
  }
  /** 불꽃: 터지면 거리만큼 늦게 도착하는 둔중한 울림 */
  firework(k, p, s = 1) { if (!this.on || k === 'up' || !(this.lv('fire') > 0)) return; const t = this.ctx.currentTime + .02 + Math.hypot(p.x, p.y, p.z) / 340, n = this.send.fire, r = .72 + Math.random() * .2; this.perc(n, 'boom', t, .95 * s, r, 420); this.perc(n, 'boomSoft', t + .09, .4 * s, r * .8, 260); }
  /** 처마 풍경: 멀리서 한두 번 스치는 작은 놋종 */
  furin() { if (!this.on || !(this.lv('furin') > 0)) return; const t = this.ctx.currentTime + .02, R = Math.random, b = ['bell1', 'bell3'][R() * 2 | 0]; this.perc(this.send.furin, b, t, .16, .92 + R() * .06, 3200); if (R() < .5) this.perc(this.send.furin, b, t + .35 + R() * .5, .08, .95, 2600); }
  bells() { if (!this.on || !(this.lv('bells') > 0)) return; const t = this.ctx.currentTime + .1; for (let i = 0; i < 5; i++) this.perc(this.send.bells, i % 2 ? 'sleigh1' : 'sleigh2', t + i * 2.7, .34 * Math.sin((i + .6) / 5.2 * Math.PI), 1, 5200); }
  knock() { if (!this.on || !(this.lv('bamboo') > 0)) return; const t = this.ctx.currentTime + .02; this.perc(this.send.bamboo, 'logHi', t, .5, 1.5, 2400); }
  /** 집중이 끝나면 울리는 종 */
  chime() { if (!this.on) return; const t = this.ctx.currentTime + .05; [0, 4, 7].forEach((m, i) => this.perc(this.out, 'chime', t + i * .34, .16, 2 ** ((m - 12) / 12), 4200)); }
  /** 간식 먹는 소리: 한 입, 다문 입으로 씹는 소리, 꼴깍을 따로 두고 사람이 먹는 박자로 매번 조금씩 다르게 잇는다. 방 울림을 살짝 섞어 귀에 바싹 붙지 않게 했다 */
  /** pace: 마실 때는 꼴깍 사이를 동작만큼 늘린다 */
  bite(kind, pace = 1, relish = 1) {
    if (!this.on || this.muted) return; const b = this.want('eat'); if (kind === 'load' || !b) return; const P = MEAL[kind]; if (!P) return; const c = this.ctx, R = Math.random, t0 = c.currentTime + .01;
    if (!this.mouth) { const m = this.mouth = c.createGain(), v = c.createConvolver(), w = c.createGain(); m.gain.value = .62; v.buffer = impulse(c, .34, .35); w.gain.value = .16; m.connect(this.out); m.connect(v).connect(w).connect(this.out); this.chews = []; }
    for (const q of this.chews) { q.a.gain.cancelScheduledValues(t0); q.a.gain.setTargetAtTime(0, t0, .04); q.s.stop(t0 + .25); } this.chews = []; const tempo = (.93 + R() * .16) * (/^(sip|fizz|omija|ramune|cola)$/.test(kind) ? pace : relish), gone = {};
    for (const [k, t, g] of P) { const [i, n] = BANK[k]; let v; do v = R() * n | 0; while (n > 1 && v === gone[k]); gone[k] = v; const s = c.createBufferSource(), a = c.createGain(), pan = c.createStereoPanner(), at = t0 + (t ? t * tempo + (R() - .5) * .09 : 0); s.buffer = b; s.playbackRate.value = .94 + R() * .12; a.gain.value = g * (.86 + R() * .28); pan.pan.value = (R() - .5) * .22; s.connect(a).connect(pan).connect(this.mouth); s.start(at, (i + v) * 1.2, 1.18); if (t > .3) this.chews.push({ s, a }); }
  }
  /** 발장구: 세기만큼 크게, 첨벙 */
  splash(p = .8, side = 0) { if (!this.on || this.muted) return; const b = this.want('splash'); if (!b) return; const c = this.ctx, s = c.createBufferSource(), a = c.createGain(), q = c.createStereoPanner(); s.buffer = b; s.playbackRate.value = .92 + Math.random() * .16; a.gain.value = .28 + p * .5; q.pan.value = side * .35; let n = this.sp0 ?? 0; this.sp0 = (n + 1 + (Math.random() * 2 | 0)) % 6; if (p < .3) n = 6 + (Math.random() * 2 | 0); s.connect(a).connect(q).connect(this.out); s.start(0, n * 1.6, 1.58); }
  set(k, v) { this.vol[k] = v; this.apply(); }
  apply() { if (!this.ctx) return; const t = this.ctx.currentTime; this.want('perc'); for (const k in this.nodes) { const v = this.lv(k); if (v > 0 && this.on) this.loop(k); this.nodes[k].gain.setTargetAtTime(v ** 1.5 * 2.2, t, .35); } this.out.gain.setTargetAtTime(this.on && !this.muted ? this.master : 0, t, .3); this.win.frequency.setTargetAtTime(480 * (36 ** this.open), t, .3); this.winG.gain.setTargetAtTime(.55 + this.open * .55, t, .3); }
}
