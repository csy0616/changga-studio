import * as THREE from 'three';
import { Stage } from './engine/stage.js';
import { env } from './engine/sky.js';
import { draw } from './engine/textures.js';
import { build as ocean } from './scenes/ocean.js';
import { build as cafe } from './scenes/cafe.js';
import { build as onsen } from './scenes/onsen.js';
import { build as matsuri } from './scenes/matsuri.js';
import { build as hanok } from './scenes/hanok.js';
import { build as newyork } from './scenes/newyork.js';
import { build as hangang } from './scenes/hangang.js';
import { build as cinema } from './scenes/cinema.js';
import { makeFairy, stageOf, STAGES, NAMES, PIXIE } from './fairy.js';
import { Sound, TRACKS, PRESET } from './audio.js';
import { store, day } from './store.js';
import { panels, el } from './ui/panels.js';
import { Timer } from './ui/timer.js';

const $ = (s) => document.querySelector(s), body = document.body;
const PLACES = { ocean: ['부산 오션뷰', '창문'], cafe: ['한남동 카페', '창문'], onsen: ['산속 노천탕', '장지문'], hanok: ['고궁 한옥', '창호문'], matsuri: ['여름 마츠리', '창문'], newyork: ['뉴욕의 이브', '창문'], hangang: ['한강공원', '창문'], cinema: ['심야 영화관', '영사창'] };
const TIMES = { live: '실시간', dawn: '아침', day: '낮', sunset: '노을', blue: '블루아워', night: '밤' }, HOUR = { dawn: 7.2, day: 13, sunset: 17.7, blue: 19.7, night: 21.8 };
// 장소마다 가장 예쁜 하늘로 시작하고, 바꾼 하늘은 장소별로 기억한다
const SKY = { ocean: ['live', 'clear'], cafe: ['live', 'clear'], onsen: ['live', 'clear'], hanok: ['dawn', 'clear'], matsuri: ['night', 'clear'], newyork: ['blue', 'snow'], hangang: ['live', 'clear'], cinema: ['sunset', 'clear'] };
const WEATHER = { clear: '맑음', rain: '비', snow: '눈', rainbow: '무지개' }, GLASS = { clear: '탁 트인 뷰', frost: '반투명 유리', auto: '날씨 따라' };
const now = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };

await store.load();
const S = store.s.settings, set = (o) => store.set(o);
const month = new Date(), xmasDay = month.getMonth() === 11; // 12월이면 장식을 기본으로 켠다
S.place = PLACES[location.hash.slice(1)] ? location.hash.slice(1) : PLACES[S.place] ? S.place : 'ocean'; S.sky ??= {}; const loadSky = () => { const k = S.sky[S.place] || SKY[S.place]; S.time = k[0]; S.wx = WEATHER[k[1]] ? k[1] : 'clear'; S.hour = k[2] ?? S.hour; }, keepSky = () => { S.sky[S.place] = [S.time, S.wx, S.hour]; set({}); }; loadSky(); S.fairy = NAMES[S.fairy] ? S.fairy : 'blossom'; S.glass ??= 'auto'; S.mix ??= {}; S.master ??= .8;
const xmasOn = () => S.deco ?? xmasDay;

// 노트북 화면: 남은 시간과 지금 할 일이 3D 안에 비친다
const screen = draw(1600, 1000, () => {});
let stage; try { stage = new Stage($('#view'), { ocean, cafe, onsen, hanok, matsuri, newyork, hangang, cinema }, { screenTex: screen }); } catch (e) { console.error(e); $('#nogl').hidden = false; throw e; }
const sound = new Sound(); const fairy = makeFairy(); S.wear ??= {}; const wear = () => S.wear[S.fairy] || {}; fairy.setKind(S.fairy, wear());
stage.state = { get open() { return stage.open; }, get playing() { return sound.on && sound.lv('music') > 0; }, onKnock: () => sound.knock(), onFire: (k, p, s) => sound.firework(k, p, s), onChime: () => sound.furin(), onSleigh: () => sound.bells(), get cam() { return stage.cam.position; }, get px() { return stage.px || 700; } };

// ── 말풍선 ──
const bub = $('#bubble'); let bubT = 0; const queue = [];
function say(text, { ms = 5200, act, cheer } = {}) { $('#bubble p').textContent = text; $('#bubble div').replaceChildren(...(act || []).map(([t, f]) => el('button', { type: 'button', text: t, onclick: () => { bub.hidden = true; f(); } }))); bub.hidden = false; bubT = performance.now() + (act ? 20000 : ms); fairy.talk(Math.min(3, text.length * .09)); if (cheer) fairy.cheer(); }

// ── 타이머 ──
const pickR = (a) => a[Math.random() * a.length | 0];
const timer = new Timer((ev, v) => {
  if (ev === 'start') say(timer.kind === 'rest' ? '쉬는 시간이에요. 먼 곳을 바라봐요.' : timer.len === 5 ? '딱 5분만 앉아 있어요. 그걸로 충분해요.' : nowTodo() ? `지금은 ‘${nowTodo().text.slice(0, 26)}’ 할 시간이에요` : '같이 시작해요. 저도 책을 펼게요.');
  if (ev === 'resume') say('돌아왔네요. 이어서 해요.'); if (ev === 'pause') say('잠깐 멈췄어요. 준비되면 다시 눌러요.');
  if (ev === 'mark') say(v === .5 ? '50% 했어요. 지금 잘하고 있어요.' : v === .8 ? '거의 다 왔어요.' : '조금만 더 해요, 화이팅!', { cheer: v === .5 });
  if (ev === 'done') { sound.chime(); if (timer.len === 5) say('5분 해냈어요! 조금 더 해 볼까요?', { cheer: true, act: [['20분 더', () => { timer.pick(20); timer.toggle(); }], ['쉴래요', () => { timer.pick(5, 'rest'); timer.toggle(); }]] }); else say('다 했어요, 수고했어요!', { cheer: true, act: [['5분 쉬기', () => { timer.pick(5, 'rest'); timer.toggle(); }]] }); const a = stageOf(total() - timer.len), b = stageOf(total()); if (b > a) setTimeout(() => say(`같이 공부한 덕분에 ${STAGES[b][1]}이 됐어요!`, { cheer: true }), 21000); }
  if (ev === 'rested') { sound.chime(); say('다 쉬었어요. 한 번 더 앉아 볼까요?', { act: [['25분 시작', () => { timer.pick(25); timer.toggle(); }]] }); }
  drawTimer();
});
const total = () => store.minutes(), nowTodo = () => store.s.todos.find((t) => t.id === S.now && !t.done);
const MODES = [[5, '5분만'], [25, '25분'], [50, '50분']];
$('#modes').append(...MODES.map(([m, t]) => el('button', { type: 'button', 'data-m': m, text: t, onclick: () => timer.pick(m) })), el('button', { type: 'button', 'data-m': 'r', text: '휴식', onclick: () => timer.pick(5, 'rest') }));
$('#go').onclick = () => timer.toggle(); $('#reset').onclick = () => timer.reset(); $('#clock').onclick = () => { set({ soft: !S.soft }); drawTimer(); };
function drawTimer() {
  const p = Math.min(1, Math.max(0, timer.p)), t = p, x = (1 - t) ** 2 * 10 + 2 * (1 - t) * t * 160 + t * t * 310, y = (1 - t) ** 2 * 56 + 2 * (1 - t) * t * -46 + t * t * 56;
  $('#sun').setAttribute('cx', x); $('#sun').setAttribute('cy', y); $('#arcFg').style.strokeDasharray = `${p * 100} 100`;
  $('#time').textContent = S.soft ? timer.soft() : timer.text(); $('#clock').classList.toggle('soft', !!S.soft); $('#phase').textContent = timer.kind === 'rest' ? '쉬는 중' : nowTodo()?.text || (timer.running ? '집중하는 중' : '준비되면 시작해요');
  $('#go').textContent = timer.running ? '잠깐 멈춤' : p > .002 && p < 1 ? '이어서' : '시작'; body.classList.toggle('idle', !timer.running);
  document.querySelectorAll('#modes button').forEach((b) => b.setAttribute('aria-pressed', String(timer.kind === 'rest' ? b.dataset.m === 'r' : +b.dataset.m === timer.len)));
  drawScreen(t);
}
/** 책상 위 노트북 화면: 창밖 풍경을 닮은 배경 위에 타이머와 오늘 할 일이 뜬다 */
function drawScreen(t) {
  const { g, w, h } = screen.userData, sans = '"Pretendard Variable","Gowun Dodum","Malgun Gothic",sans-serif', serif = '"Gowun Batang",serif', rr = (x, y, a, b, r, f) => { g.beginPath(); g.roundRect(x, y, a, b, r); g.fillStyle = f; g.fill(); }, txt = (s, x, y, f, c, al = 'left') => { g.font = f; g.fillStyle = c; g.textAlign = al; g.fillText(s, x, y); };
  const sky = g.createLinearGradient(0, 0, 0, h); [[0, '#23404f'], [.45, '#5b8088'], [.72, '#d9a988'], [1, '#e8c9a2']].forEach((a) => sky.addColorStop(...a)); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  [['#7d8f8d', 640, 46, .0046], ['#50706f', 740, 60, .0062], ['#2f5052', 850, 44, .0085]].forEach(([c, y, a, f], i) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x * f + i * 2) * a + Math.sin(x * f * 2.7 + i) * a * .35); g.lineTo(w, h); g.fill(); });
  g.fillStyle = 'rgba(14,26,32,.45)'; g.fillRect(0, 0, w, 40); txt('창가 작업실', 28, 28, `600 22px ${sans}`, '#fff'); ['타이머', '할 일', '달력', '소리'].forEach((k, i) => txt(k, 190 + i * 88, 28, `400 21px ${sans}`, 'rgba(255,255,255,.85)')); const d = new Date(); txt(`${d.getMonth() + 1}월 ${d.getDate()}일 ${'일월화수목금토'[d.getDay()]}요일`, w - 28, 28, `400 21px ${sans}`, '#fff', 'right');
  // 타이머 창
  g.save(); g.shadowColor = 'rgba(8,18,24,.45)'; g.shadowBlur = 50; g.shadowOffsetY = 20; rr(80, 96, 920, 744, 28, '#1c3138'); g.restore(); ['#e9695c', '#e8b64c', '#68b36b'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(120 + i * 32, 132, 10, 0, 7); g.fill(); });
  g.strokeStyle = 'rgba(255,250,240,.30)'; g.lineWidth = 5; g.setLineDash([4, 16]); g.beginPath(); g.moveTo(190, 440); g.quadraticCurveTo(540, 0, 890, 440); g.stroke(); g.setLineDash([]); const q = (a, b, c) => (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t * t * c, X = q(190, 540, 890), Y = q(440, 0, 440), sg = g.createRadialGradient(X, Y, 8, X, Y, 110); sg.addColorStop(0, 'rgba(255,205,120,.9)'); sg.addColorStop(1, 'rgba(255,190,100,0)'); g.fillStyle = sg; g.fillRect(X - 110, Y - 110, 220, 220); g.fillStyle = '#ffcf7e'; g.beginPath(); g.arc(X, Y, 30, 0, 7); g.fill(); g.fillStyle = 'rgba(255,250,240,.35)'; g.fillRect(130, 440, 820, 3);
  const soft = S.soft; if (!soft) txt(timer.text(), 540, 660, `700 236px ${serif}`, '#fffaf0', 'center'); txt((nowTodo()?.text || (soft ? timer.soft() : '오늘도 창가에서')).slice(0, 20), 540, soft ? 620 : 762, `400 ${soft ? 76 : 54}px ${sans}`, soft ? '#fffaf0' : 'rgba(255,250,240,.82)', 'center');
  // 오늘 할 일
  g.save(); g.shadowColor = 'rgba(8,18,24,.35)'; g.shadowBlur = 40; g.shadowOffsetY = 16; rr(1040, 96, 480, 470, 28, '#f7f1e4'); rr(1040, 602, 480, 238, 28, '#f0b98a'); g.restore(); txt('오늘 할 일', 1080, 168, `700 40px ${serif}`, '#2c3b3c'); const L = store.s.todos.slice(0, 5); (L.length ? L : [{ text: '창문 열기', done: true }, { text: '따뜻한 차 준비' }, { text: '한 가지만 고르기' }]).forEach((o, i) => { const y = 236 + i * 66; g.lineWidth = 4; g.strokeStyle = o.done ? '#d47d4f' : '#a9ada2'; g.beginPath(); g.roundRect(1080, y - 26, 34, 34, 10); if (o.done) { g.fillStyle = '#d47d4f'; g.fill(); g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(1088, y - 10); g.lineTo(1095, y - 2); g.lineTo(1107, y - 18); } g.stroke(); txt(o.text.length > 13 ? o.text.slice(0, 12) + '…' : o.text, 1134, y + 2, `400 32px ${sans}`, o.done ? '#9a9b8f' : '#2c3b3c'); });
  txt('오늘 집중', 1080, 668, `400 30px ${sans}`, '#5b3422'); const m = total(); txt(m >= 60 ? `${m / 60 | 0}시간 ${m % 60}분` : `${m}분`, 1080, 738, `700 58px ${serif}`, '#43241a'); for (let i = 0; i < 12; i++) rr(1080 + i * 34, 772, 24, 30, 7, i < Math.min(12, m / 25) ? '#43241a' : 'rgba(67,36,26,.20)');
  // 독
  rr(560, 884, 480, 88, 26, 'rgba(255,255,255,.30)'); ['#f0b98a', '#8fc1b5', '#f3d58a', '#b9a8dc', '#e98f8f', '#f7f1e4'].forEach((c, i) => rr(582 + i * 74, 898, 60, 60, 16, c)); screen.needsUpdate = true;
}
const P = panels({ say, focusTodo: () => { drawTimer(); } });

const slide = () => { stage.shiftTo = innerWidth > 900 && document.querySelector('.drawer.show:not(.hiding),.drawer.showing') ? 192 : 0; const c = document.querySelector('#closet.show:not(.hiding),#closet.showing'); stage.peek = c ? fairy.g.position : null; stage.riseTo = c && innerWidth <= 900 ? innerHeight * .24 : 0; };
for (const n of ['show', 'shown', 'hide', 'hidden']) document.addEventListener(n + '.bs.offcanvas', () => setTimeout(slide)); addEventListener('resize', slide);

// ── 풍경 설정 ──
const seg = (name, opts, cur, fn) => el('div', { class: 'seg', role: 'group', 'aria-label': name }, ...Object.entries(opts).map(([k, t]) => el('button', { type: 'button', text: t, 'aria-pressed': String(k === String(cur)), onclick: () => fn(k) })));
const row = (t, ...k) => el('div', { class: 'row' }, el('h3', {}, ...[].concat(t).map((x) => el('span', { text: x }))), ...k);
const hourIn = el('input', { type: 'range', id: 'hour', min: 0, max: 23.95, step: .05, 'aria-label': '하루 중 시간' }); hourIn.oninput = () => { S.time = 'free'; S.hour = +hourIn.value; stage.hourTo = S.hour; labels(); keepSky(); };
const hh = (h) => `${h < 12 ? '오전' : '오후'} ${Math.floor(h) % 12 || 12}:${String(Math.floor(h % 1 * 60)).padStart(2, '0')}`;
function settings() {
  const keepScroll = $('#placePanel').scrollTop, a = document.activeElement?.textContent;
  $('#placePanel').replaceChildren(row('장소', seg('장소', Object.fromEntries(Object.entries(PLACES).map(([k, v]) => [k, v[0]])), S.place, travel)), row('시간', hourIn, seg('시간대', TIMES, S.time, (k) => { S.time = k; keepSky(); apply(); })), row('날씨', seg('날씨', WEATHER, S.wx, (k) => { S.wx = k; keepSky(); apply(); if (k === 'rain' && S.place !== 'hanok' && S.place !== 'onsen') tip('rain'); })), row('도구 유리', seg('도구 유리', GLASS, S.glass, (k) => { set({ glass: k }); apply(); })),
    row('꾸미기', seg('크리스마스 장식', { true: '크리스마스 장식', false: '장식 없이' }, xmasOn(), (k) => { set({ deco: k === 'true' }); apply(); })), row('화면 움직임', seg('화면 움직임', { true: '부드럽게', false: '멈춤' }, !stage.still, (k) => { set({ still: k === 'false' }); stage.still = k === 'false'; settings(); })), row('화질', seg('화질', { auto: '자동', 0: '가볍게', 1: '보통', 2: '선명하게' }, S.q ?? 'auto', (k) => { set({ q: k }); quality(); settings(); })));
  $('#placePanel').scrollTop = keepScroll; if (a) [...$('#placePanel').querySelectorAll('button')].find((b) => b.textContent === a)?.focus();
}
// ── 옷장: 친구를 고르고 옷, 머리 장식, 날개를 따로 갈아입힌다 ──
// 얼굴과 머리는 친구마다 고유한 모습이라 바꾸지 않는다. 예전에 저장된 머리 설정은 지운다
for (const w of Object.values(S.wear || {})) { delete w.hair; delete w.tone; }
const OUTFIT = { blossom: ['꽃잎 치마', '#ffb1c3'], lily: ['은방울꽃 치마', '#d9f3dc'], hanbok: ['한복', '#ef8ca2'], moon: ['별자리 드레스', '#6f73d6'], boy: ['도포', '#7db9c4'] }, HAT = { none: ['장식 없이'], blossom: ['벚꽃 핀', '#ffd3dd'], lily: ['은방울꽃 모자', '#eef9ea'], hanbok: ['배씨댕기', '#e2475a'], moon: ['초승달 핀', '#ffd76a'], boy: ['갓', '#2a2a32'] }, WING = { none: ['날개 없이'], blossom: ['벚꽃 날개', '#ffc4d8'], lily: ['이슬 날개', '#b5ecef'], hanbok: ['매화 날개', '#e3f3e6'], moon: ['달빛 날개', '#c9c1ff'], boy: ['옥빛 날개', '#a9dfe3'] };
function closet() {
  const box = $('#closet .offcanvas-body'), top = box.scrollTop, k = S.fairy, w = wear(), put = (o) => { S.wear[k] = { ...wear(), ...o }; set({}); fairy.setKind(k, wear()); fairy.poke(); closet(); };
  const pick = (t, L, key) => row(t, seg(t, Object.fromEntries(Object.entries(L).map(([a, b]) => [a, b[0]])), w[key] || k, (v) => put({ [key]: v }))), tint = (r, L) => { [...r.querySelectorAll('button')].forEach((b, i) => { const c = Object.values(L)[i][1]; if (c) b.prepend(el('i', { class: 'dot', style: `background:${c}` })); }); return r; };
  const who = row('친구', seg('친구', NAMES, k, (v) => { set({ fairy: v }); fairy.setKind(v, wear()); fairy.poke(); closet(); say(`안녕하세요, ${NAMES[v]}${(NAMES[v].charCodeAt(NAMES[v].length - 1) - 44032) % 28 ? '이에요' : '예요'}!`); }));
  box.replaceChildren(who, ...(PIXIE.has(k) ? [tint(pick('옷', OUTFIT, 'outfit'), OUTFIT), tint(pick('머리 장식', HAT, 'hat'), HAT), tint(pick('날개', WING, 'wing'), WING), el('div', { class: 'row seg' }, el('button', { type: 'button', text: '마음대로 섞기', onclick: () => { const r = (o) => pickR(Object.keys(o)); put({ outfit: r(OUTFIT), hat: r(HAT), wing: r(WING) }); } }), el('button', { type: 'button', text: '처음 옷으로', onclick: () => { S.wear[k] = {}; put({}); } }))] : [el('p', { class: 'hint', text: '요정과 도령은 옷을 갈아입을 수 있어요.' })]));
  box.scrollTop = top;
}
$('#closet').addEventListener('show.bs.offcanvas', closet);
function labels() { const h = stage.hourTo; $('#placeName').textContent = PLACES[S.place][0]; $('#placeSub').textContent = `${hh(h)}, ${WEATHER[S.wx]}`; if (document.activeElement !== hourIn) hourIn.value = h; $('#winBtn').textContent = `${PLACES[S.place][1]} ${stage.openTo ? '닫기' : '열기'}`; $('#winBtn').setAttribute('aria-pressed', String(!!stage.openTo)); }
function apply() {
  stage.hourTo = S.time === 'live' ? now() : S.time === 'free' ? S.hour ?? 13 : HOUR[S.time]; stage.weather(S.wx); const wet = S.wx === 'rain' || S.wx === 'snow'; const frost = S.glass === 'frost' || (S.glass === 'auto' && wet); body.dataset.glass = frost ? 'frost' : 'clear'; stage.fogGlass = S.glass !== 'clear';
  if (stage.place) stage.place.xmas.visible = xmasOn(); mixVol(); settings(); labels();
}
function quality() { const q = S.q ?? 'auto'; stage.autoQ = q === 'auto'; stage.setQuality(q === 'auto' ? (matchMedia('(pointer:coarse)').matches ? 1 : 2) : +q); }
const tips = {}; const tip = (k) => { if (tips[k]) return; tips[k] = 1; say('창문을 닫으면 유리에 빗방울이 맺혀요.'); };
let moving = false;
async function travel(k, first) {
  if (moving || (k === S.place && !first)) return; moving = true; $('#fade').classList.remove('off'); await new Promise((r) => setTimeout(r, first ? 60 : stage.still ? 60 : 1100));
  set({ place: k }); if (!first) loadSky(); const p = stage.go(k); p.scene.add(fairy.g, fairy.dots); fairy.place(p.fairy); if (!first) { try { history.replaceState(null, '', '#' + k); } catch { /* 액자 안에서는 막힐 수 있다 */ } } apply(); stage.jump(stage.hourTo, S.wx); if (!first && stage.place.fw && S.time !== 'night' && S.time !== 'blue') setTimeout(() => say('밤이 되면 불꽃놀이가 시작돼요.', { act: [['밤으로 바꾸기', () => { S.time = 'night'; keepSky(); apply(); }]] }), 1500); if (!first && k === 'cinema' && !S.tipFilm) { set({ tipFilm: 1 }); setTimeout(() => say('시간과 날씨를 바꾸면 영화 속 하늘도 바뀌어요.', { ms: 9000 }), 7000); } draw3(0); $('#fade').classList.add('off'); moving = false;
}
addEventListener('hashchange', () => { const k = location.hash.slice(1); if (PLACES[k]) travel(k); });
const toggleWin = (v = !stage.openTo) => { stage.openTo = v ? 1 : 0; labels(); };
$('#winBtn').onclick = () => toggleWin();
const sheet = (b, p, on) => { p.hidden = !on; b.setAttribute('aria-expanded', String(on)); };
const pb = $('#placeBtn'), pp = $('#placePanel'), mb = $('#mixBtn'), mx = $('#mixer'); pb.onclick = () => { sheet(pb, pp, pp.hidden); }; mb.onclick = () => { sheet(mb, mx, mx.hidden); };

// ── 사운드 믹서 ──
const mixOf = () => ({ ...PRESET[S.place], ...(S.wx === 'rain' ? { rain: .55, ...(S.place === 'hanok' ? { drip: .55, birds: 0 } : {}) } : {}), ...(S.wx === 'snow' ? { wind: .35, gulls: 0 } : {}), ...(S.mix[S.place] || {}) });
function mixVol() { sound.bgm = S.bgm ?? true; sound.asmr = S.asmr ?? true; const m = mixOf(); for (const k in TRACKS) sound.vol[k] = m[k] || 0; sound.apply(); drawMix(); }
const fill = (i) => { i.style.setProperty('--v', i.value + '%'); return i; };
const SW = { bgm: ['배경 음악', 'B'], asmr: ['자연 소리 ASMR', 'N'] };
function toggleSound(k) { const on = !(S[k] ?? true); set({ [k]: on }); sound[k] = on; if (!sound.on) sound.start(); if (on) sound.muted = false; sound.apply(); drawMix(); return on; }
const tipSw = (k) => { const on = toggleSound(k); say(`${k === 'bgm' ? '배경 음악을' : '자연 소리를'} ${on ? '켰어요' : '껐어요'}.`, { ms: 2200 }); };
function drawMix() {
  if (mx.contains(document.activeElement) && document.activeElement.type === 'range') return; const m = mixOf(), here = PRESET[S.place], foc = document.activeElement?.dataset?.sw;
  const row = ([k, t]) => { const i = fill(el('input', { type: 'range', id: 'mx-' + k, min: 0, max: 100, value: Math.round((m[k] || 0) * 100) })); const l = el('label', { class: 'mix' + (m[k] ? '' : ' off'), for: 'mx-' + k }, el('span', { text: t.name }), i); i.oninput = () => { if (!sound.on) sound.start(); (S.mix[S.place] ||= {})[k] = i.value / 100; fill(i); l.classList.toggle('off', !+i.value); sound.set(k, i.value / 100); set({}); }; return l; };
  const all = Object.entries(TRACKS), inHere = ([k, t]) => !t.bgm && !t.tool && (here[k] || m[k]), group = (title, list, sw) => list.length ? [el('section', { class: 'mixsec' + (sw && S[sw] === false ? ' mute' : '') }, el('h3', { text: title }), ...list.map(row))] : [];
  mx.replaceChildren(el('div', { class: 'sw2' }, ...Object.entries(SW).map(([k, [name, key]]) => { const on = S[k] ?? true; return el('button', { type: 'button', role: 'switch', 'aria-checked': String(on), 'data-sw': k, title: `단축키 ${key}`, onclick: () => toggleSound(k) }, el('span', { class: 'swn', text: name }), el('span', { class: 'swo', text: on ? '켜짐' : '꺼짐' })); })),
    ...group('배경 음악', all.filter(([, t]) => t.bgm).sort((a, b) => (here[b[0]] || 0) - (here[a[0]] || 0)), 'bgm'), ...group('이곳에서 들리는 소리', all.filter(inHere), 'asmr'), ...group('공부할 때 곁들이는 소리', all.filter(([, t]) => t.tool), 'asmr'), ...group('다른 장소의 소리', all.filter((a) => !a[1].bgm && !a[1].tool && !inHere(a)), 'asmr'),
    el('div', { class: 'mixtop' }, el('button', { type: 'button', class: 'link', text: sound.muted ? '소리 켜기' : '모두 끄기', onclick: async () => { if (!sound.on) await sound.start(); sound.muted = !sound.muted; sound.apply(); drawMix(); } }), el('button', { type: 'button', class: 'link', text: '이 장소 기본값', onclick: () => { delete S.mix[S.place]; set({}); mixVol(); } })));
  if (foc) mx.querySelector(`[data-sw=${foc}]`)?.focus();
}

// ── 시점과 단축키 ──
const cv = $('#view'); let drag = null;
addEventListener('pointermove', (e) => { stage.mouse.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); if (drag) { const v = stage.view; v.yawTo = THREE.MathUtils.clamp(drag.y0 + (e.clientX - drag.x) * .0022, -.62, .62); v.pitchTo = THREE.MathUtils.clamp(drag.p0 + (e.clientY - drag.y) * .0016, -.32, .30); } });
cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, y0: stage.view.yawTo, p0: stage.view.pitchTo }; sheet(pb, pp, false); sheet(mb, mx, false); }); addEventListener('pointerup', () => { drag = null; }); addEventListener('pointercancel', () => { drag = null; });
cv.addEventListener('wheel', (e) => { stage.view.zoomTo = THREE.MathUtils.clamp(stage.view.zoomTo * (1 + e.deltaY * .0007), .62, 1.18); }, { passive: true }); cv.addEventListener('dblclick', () => { const v = stage.view; v.yawTo = v.pitchTo = 0; v.zoomTo = 1; });
// 영화 모드: 도구를 숨기고 카메라가 창밖을 한 바퀴 돈다
const film = () => { if (stage.cine || moving) return; bare(false); body.classList.add('film'); stage.film3(true); $('#endFilm').focus({ preventScroll: true }); }; stage.onCine = (on) => { if (!on) { body.classList.remove('film'); stage.view.yawTo = stage.view.pitchTo = 0; } labels(); }; $('#film').onclick = film; $('#endFilm').onclick = () => stage.film3(false);
const bare = (v) => { body.classList.toggle('bare', v); $('#showUi').hidden = !v; if (v) { ['calendar', 'todo', 'dump'].forEach((i) => P.drawer(i).hide()); $('#showUi').focus({ preventScroll: true }); } }; $('#hideUi').onclick = () => bare(true); $('#showUi').onclick = () => bare(false);
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (stage.cine) stage.film3(false); sheet(pb, pp, false); sheet(mb, mx, false); if (body.classList.contains('bare')) bare(false); } if (body.classList.contains('intro') || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|BUTTON/.test(e.target.tagName)) return;
  const f = { ' ': () => timer.toggle(), KeyT: () => P.open('todo'), KeyD: () => P.open('dump'), KeyC: () => P.open('calendar'), KeyH: () => bare(!body.classList.contains('bare')), KeyW: () => toggleWin(), Digit1: () => travel('ocean'), Digit2: () => travel('cafe'), Digit3: () => travel('onsen'), Digit4: () => travel('hanok'), Digit5: () => travel('matsuri'), Digit6: () => travel('newyork'), Digit7: () => travel('hangang'), Digit8: () => travel('cinema'), KeyM: () => film(), KeyB: () => tipSw('bgm'), KeyN: () => tipSw('asmr') }[e.key === ' ' ? ' ' : e.code]; if (f) { e.preventDefault(); f(); }
});
$('#fairy').onclick = () => { fairy.poke(); const m = store.minutes(day()), g = S.goal || 100, st = STAGES[stageOf(total())][1], left = store.s.todos.filter((t) => t.day === day() && !t.done).length; say(pickR([`오늘 ${m}분 집중했어요. 목표의 ${Math.min(100, Math.round(m / g * 100))}%예요.`, left ? `남은 할 일은 ${left}개예요. 하나씩 해요.` : '오늘 할 일을 하나만 적어 볼까요?', `저는 지금 ${st}이에요. 같이 공부하면 자라요.`, '쉬고 싶으면 쉬어도 괜찮아요.']), {}); };

// 일정 알림과 부드러운 복귀 유도
const told = new Set(); let idleFrom = Date.now(), nudged = false; ['pointerdown', 'keydown'].forEach((k) => addEventListener(k, () => { idleFrom = Date.now(); nudged = false; }));
setInterval(() => { if (body.classList.contains('intro')) return; if (S.time === 'live') { stage.hourTo = now(); labels(); } const d = new Date(), hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; for (const e of store.s.events) if (e.day === day() && e.time === hm && !told.has(e.id)) { told.add(e.id); say(`${e.time}, 지금은 ‘${e.text.slice(0, 26)}’ 할 시간이에요`, { ms: 12000, cheer: true }); } if (!timer.running && !nudged && Date.now() - idleFrom > 6e5) { nudged = true; say('괜찮아요, 쉬다 와도 돼요. 5분만 다시 앉아 볼까요?', { act: [['5분 시작', () => { timer.pick(5); timer.toggle(); }]] }); } }, 5000);

// ── 루프 ──
const fb = $('#fairy'), v3 = new THREE.Vector3(); let shown = '';
stage.hooks.push((dt, t, e) => {
  fairy.update(dt, t, { mode: stage.peek ? 'sit' : timer.running ? (timer.kind === 'rest' ? 'fly' : 'study') : bub.hidden && Math.sin(t * .11) > -.2 ? 'sit' : 'fly', minutes: total(), mouse: stage.mouse, idle: !timer.running && Date.now() - idleFrom > 9e4, lamp: e.lamp, still: stage.still, kx: Math.max(.36, Math.min(1, innerWidth / innerHeight / 1.45)) });
  sound.open = stage.open; if (sound.on && Math.abs(sound.open - (sound.lastO ?? -1)) > .01) { sound.lastO = sound.open; sound.apply(); }
  if (stage.cine) { const d = new THREE.Vector3(.42, -.20 + Math.sin(t * .8) * .06, -1.75).applyQuaternion(stage.cam.quaternion).add(stage.cam.position); fairy.st.lead = d; } else if (fairy.st.lead) { fairy.st.lead = null; }
  v3.copy(fairy.g.position).project(stage.cam); const x = (v3.x + 1) / 2 * innerWidth, y = (1 - v3.y) / 2 * innerHeight; fb.style.left = x + 'px'; fb.style.top = y + 8 + 'px';
  if (!bub.hidden) { v3.copy(fairy.st.head).project(stage.cam); const hw = bub.offsetWidth / 2; bub.style.left = Math.max(hw + 10, Math.min(innerWidth - (stage.shiftTo || 0) * 2 - hw - 10, (v3.x + 1) / 2 * innerWidth)) + 'px'; bub.style.top = Math.max(bub.offsetHeight + 90, (1 - v3.y) / 2 * innerHeight - 4) + 'px'; if (performance.now() > bubT) bub.hidden = true; }
});
function draw3(dt) { stage.step(dt); stage.render(); }
let last = 0, paused = false; const loop = (ts) => { requestAnimationFrame(loop); if (paused || moving) { last = ts; return; } const ms = ts - last; last = ts; timer.tick(); const k = timer.text() + timer.running; if (k !== shown) { shown = k; drawTimer(); if (timer.running) document.title = `${timer.text()} 창가 작업실`; else document.title = '창가 작업실'; } draw3(Math.min(.05, ms / 1000)); stage.measure(ms); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) timer.tick(); }); setInterval(() => { if (document.hidden) timer.tick(); }, 1000);

// ── 시작 ──
if (S.still) stage.still = true; quality(); $('#pick').append(...Object.entries(PLACES).map(([k, v]) => { const i = el('input', { type: 'radio', name: 'place', value: k }); i.checked = k === S.place; i.onchange = () => travel(k); return el('label', {}, i, el('img', { src: `${window.CHANGGA.assets}img/${k}.jpg`, alt: '', width: 176, height: 110 }), el('span', { text: v[0] })); }));
$('#enter').onclick = async () => { body.classList.remove('intro'); toggleWin(true); stage.view.dolly = 1; await sound.start(); idleFrom = Date.now(); setTimeout(() => say(timer.running ? '다시 왔네요. 이어서 해요.' : '어서 와요. 시작이 어려우면 5분만 해 봐요.', { ms: 7000 }), 2200); };
window.__changga = { stage, env, fairy, timer, store, say, travel, apply, S, sound, toggleWin, pause: (v) => { paused = v; }, frame: draw3 };
await document.fonts?.ready; await travel(S.place, true); drawTimer(); requestAnimationFrame(loop);
Promise.all([document.fonts?.load('700 40px "Gowun Batang"', '0123'), document.fonts?.load('400 40px "Gowun Dodum"', '오늘')]).then(drawTimer).catch(() => {});
