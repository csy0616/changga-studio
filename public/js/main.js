import * as THREE from 'three';
import { Stage } from './engine/stage.js';
import { env } from './engine/sky.js';
import { softwareGL } from './engine/lean.js';
import { draw } from './engine/textures.js';
import { build as ocean } from './scenes/ocean.js';
import { build as cafe } from './scenes/cafe.js';
import { build as onsen } from './scenes/onsen.js';
import { build as matsuri } from './scenes/matsuri.js';
import { build as hanok } from './scenes/hanok.js';
import { build as newyork } from './scenes/newyork.js';
import { build as hangang } from './scenes/hangang.js';
import { build as pavilion } from './scenes/pavilion.js';
import { build as cinema } from './scenes/cinema.js';
import { makeFairy, stageOf, STAGES, NAMES, PIXIE } from './fairy.js';
import { Sound, TRACKS, PRESET } from './audio.js';
import { store, day } from './store.js';
import { panels, el } from './ui/panels.js';
import { Timer } from './ui/timer.js';
import { music } from './ui/music.js';
import { log } from './ui/log.js';
import { rest, svg } from './ui/rest.js';
import { home } from './ui/home.js';
import { overture } from './ui/overture.js';
import { SIGN, pic } from './ui/foods.js';

const $ = (s) => document.querySelector(s), body = document.body;
const PLACES = { ocean: ['부산 오션뷰', '창문'], cafe: ['한남동 카페', '창문'], onsen: ['산속 노천탕', '장지문'], hanok: ['고궁 한옥', '창호문'], matsuri: ['여름 마츠리', '창문'], newyork: ['뉴욕의 이브', '창문'], hangang: ['한강공원', '창문'], cinema: ['심야 영화관', '영사창'], pavilion: ['연못 정자', ''] };
const TIMES = { live: '실시간', dawn: '아침', day: '낮', sunset: '노을', blue: '블루아워', night: '밤' }, HOUR = { dawn: 7.2, day: 13, sunset: 17.7, blue: 19.7, night: 21.8 };
// 장소마다 가장 예쁜 하늘로 시작하고, 바꾼 하늘은 장소별로 기억한다
const SKY = { ocean: ['live', 'clear'], cafe: ['live', 'clear'], onsen: ['live', 'clear'], hanok: ['dawn', 'clear'], matsuri: ['night', 'clear'], newyork: ['blue', 'snow'], hangang: ['live', 'clear'], cinema: ['sunset', 'clear'], pavilion: ['live', 'clear'] };
const WEATHER = { clear: '맑음', rain: '비', snow: '눈', rainbow: '무지개' }, GLASS = { clear: '탁 트인 뷰', frost: '반투명 유리', auto: '날씨 따라' };
const now = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };

await store.load();
const S = store.s.settings, set = (o) => store.set(o);
const month = new Date(), xmasDay = month.getMonth() === 11; // 12월이면 장식을 기본으로 켠다
S.place = PLACES[location.hash.slice(1)] ? location.hash.slice(1) : PLACES[S.place] ? S.place : 'ocean'; S.sky ??= {}; const loadSky = () => { const k = S.sky[S.place] || SKY[S.place]; S.time = k[0]; S.wx = WEATHER[k[1]] ? k[1] : 'clear'; S.hour = k[2] ?? S.hour; }, keepSky = () => { S.sky[S.place] = [S.time, S.wx, S.hour]; set({}); }; loadSky(); S.fairy = NAMES[S.fairy] ? S.fairy : 'blossom'; S.glass ??= 'auto'; S.mix ??= {}; S.master ??= .8;
const alone = () => !!S.alone?.[S.place]; // 장소마다 따로 기억한다
const xmasOn = () => S.deco ?? xmasDay;

// 노트북 화면: 남은 시간과 지금 할 일이 3D 안에 비친다
const screen = draw(1600, 1000, () => {});
let stage; try { stage = new Stage($('#view'), { ocean, cafe, onsen, hanok, matsuri, newyork, hangang, cinema, pavilion }, { screenTex: screen }); } catch (e) { console.error(e); $('#nogl').hidden = false; throw e; }
const sound = new Sound(); const fairy = makeFairy(); S.wear ??= {}; const wear = () => S.wear[S.fairy] || {}; fairy.setKind(S.fairy, wear());
stage.state = { get open() { return stage.open; }, get fire() { return !!S.fire; }, get playing() { return !!MU?.st.on || (sound.on && sound.lv('music') > 0); }, onKnock: () => sound.knock(), onFire: (k, p, s) => sound.firework(k, p, s), onChime: () => sound.furin(), onSleigh: () => sound.bells(), get cam() { return stage.cam.position; }, get px() { return stage.px || 700; } };

// ── 말풍선 ──
const bub = $('#bubble'); let bubT = 0; const queue = [];
function say(text, { ms = 5200, act, cheer } = {}) { $('#bubble p').textContent = text; $('#bubble div').replaceChildren(...(act || []).map(([t, f, ic]) => el('button', { type: 'button', onclick: () => { bub.hidden = true; f(); } }, ...(ic ? [svg(ic)] : []), el('span', { text: t })))); bub.classList.toggle('ask', !!act); bub.dataset.n = act?.length || 0; bub.hidden = false; bubT = performance.now() + (act ? 20000 : ms); fairy.talk(Math.min(3, text.length * .09)); if (cheer) fairy.cheer(); }

// ── 타이머 ──
const pickR = (a) => a[Math.random() * a.length | 0];
const timer = new Timer((ev, v) => {
  if (stage.away && /^(start|resume|pause|mark|stretch|slept)$/.test(ev)) return drawTimer(); // 쉬는 자리에서는 공부 이야기를 꺼내지 않는다
  if (S.noFairy && /^(start|resume|pause|mark|stretch)$/.test(ev)) return drawTimer(); // 요정을 숨겼으면 응원도 하지 않는다
  if (ev === 'stretch') say('어깨 한 번 펴고, 물 한 모금 어때요?', { ms: 7000 }); if (ev === 'slept') say('자리를 비운 사이 시계를 멈춰 뒀어요. 앉아 있던 시간은 그대로 있어요.', { ms: 8000 });
  if (ev === 'start') say(timer.kind === 'flow' ? '시간은 제가 재고 있을게요. 앉고 싶은 만큼만 있어요.' : timer.kind === 'rest' ? '쉬는 시간이에요. 먼 곳을 바라봐요.' : timer.len === 5 ? '딱 5분만 앉아 있어요. 그걸로 충분해요.' : nowTodo() ? `지금은 ‘${nowTodo().text.slice(0, 26)}’ 할 시간이에요` : '같이 시작해요. 저도 책을 펼게요.');
  if (ev === 'resume') say('돌아왔네요. 이어서 해요.'); if (ev === 'pause') say('잠깐 멈췄어요. 준비되면 다시 눌러요.');
  if (ev === 'mark') say(v === .5 ? '50% 했어요. 지금 잘하고 있어요.' : v === .8 ? '거의 다 왔어요.' : '조금만 더 해요, 화이팅!', { cheer: v === .5 });
  if (ev === 'done') { sound.chime(); if (timer.len === 5) say('5분 해냈어요! 조금 더 해 볼까요?', { cheer: true, act: [['20분 더', () => { timer.pick(20); timer.toggle(); }], ['쉴래요', () => { timer.pick(5, 'rest'); timer.toggle(); }]] }); else say('다 했어요, 수고했어요!', { cheer: true, act: [['쉬러 나가기', () => { timer.pick(5, 'rest'); timer.toggle(); RE.go(); }], ['앉아서 쉬기', () => { timer.pick(5, 'rest'); timer.toggle(); }]] }); const a = stageOf(total() - timer.len), b = stageOf(total()); if (b > a) setTimeout(() => { fairy.react('spin'); say(`같이 공부한 덕분에 ${STAGES[b][1]}이 됐어요!`, { cheer: true }); }, 21000); }
  if (ev === 'rested') { sound.chime(); say('다 쉬었어요. 한 번 더 앉아 볼까요?', { act: [['25분 시작', () => { if (stage.away) RE.leave(); timer.pick(25); timer.toggle(); }]] }); }
  drawTimer();
});
const total = () => store.minutes(), nowTodo = () => store.s.todos.find((t) => t.id === S.now && !t.done);
const MODES = [[5, '5분만'], [25, '25분'], [50, '50분']];
$('#modes').append(...MODES.map(([m, t]) => el('button', { type: 'button', 'data-m': m, text: t, onclick: () => timer.pick(m) })), el('button', { type: 'button', 'data-m': 'f', text: '자유롭게', title: '끝을 정하지 않고 앉아 있는 만큼만 재요', onclick: () => timer.pick(0, 'flow') }), el('button', { type: 'button', 'data-m': 'r', text: '휴식', onclick: () => timer.pick(5, 'rest') }));
$('#go').onclick = () => timer.toggle(); $('#reset').onclick = () => timer.reset(); $('#clock').onclick = () => { set(timer.kind === 'flow' ? { flowNum: !S.flowNum } : { soft: !S.soft }); drawTimer(); };
// 자유롭게 앉을 때는 숫자를 숨기는 쪽이 기본이다. 누르면 언제든 볼 수 있다
const noNum = () => (timer.kind === 'flow' ? !S.flowNum : !!S.soft);
function drawTimer() {
  const p = Math.min(1, Math.max(0, timer.p)), t = p, x = (1 - t) ** 2 * 10 + 2 * (1 - t) * t * 160 + t * t * 310, y = (1 - t) ** 2 * 56 + 2 * (1 - t) * t * -46 + t * t * 56;
  $('#sun').setAttribute('cx', x); $('#sun').setAttribute('cy', y); $('#arcFg').style.strokeDasharray = `${p * 100} 100`;
  $('#time').textContent = noNum() ? timer.soft() : timer.text(); $('#clock').classList.toggle('soft', noNum()); $('#clock').title = noNum() ? '누르면 시간을 숫자로 보여 줘요' : '누르면 숫자를 숨겨요'; $('#phase').textContent = timer.kind === 'rest' ? '쉬는 중' : nowTodo()?.text || (timer.running ? '집중하는 중' : '준비되면 시작해요');
  $('#go').textContent = timer.running ? '잠깐 멈춤' : timer.gone > 1 && (timer.kind === 'flow' || p < 1) ? '이어서' : '시작'; body.classList.toggle('idle', !timer.running);
  document.querySelectorAll('#modes button').forEach((b) => b.setAttribute('aria-pressed', String(timer.kind === 'rest' ? b.dataset.m === 'r' : timer.kind === 'flow' ? b.dataset.m === 'f' : +b.dataset.m === timer.len)));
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
  const soft = noNum(); if (!soft) txt(timer.text(), 540, 660, `700 236px ${serif}`, '#fffaf0', 'center'); txt((nowTodo()?.text || (soft ? timer.soft() : '오늘도 창가에서')).slice(0, 20), 540, soft ? 620 : 762, `400 ${soft ? 76 : 54}px ${sans}`, soft ? '#fffaf0' : 'rgba(255,250,240,.82)', 'center');
  // 오늘 할 일
  g.save(); g.shadowColor = 'rgba(8,18,24,.35)'; g.shadowBlur = 40; g.shadowOffsetY = 16; rr(1040, 96, 480, 470, 28, '#f7f1e4'); rr(1040, 602, 480, 238, 28, '#f0b98a'); g.restore(); txt('오늘 할 일', 1080, 168, `700 40px ${serif}`, '#2c3b3c'); const L = store.s.todos.slice(0, 5); (L.length ? L : [{ text: '창문 열기', done: true }, { text: '따뜻한 차 준비' }, { text: '한 가지만 고르기' }]).forEach((o, i) => { const y = 236 + i * 66; g.lineWidth = 4; g.strokeStyle = o.done ? '#d47d4f' : '#a9ada2'; g.beginPath(); g.roundRect(1080, y - 26, 34, 34, 10); if (o.done) { g.fillStyle = '#d47d4f'; g.fill(); g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(1088, y - 10); g.lineTo(1095, y - 2); g.lineTo(1107, y - 18); } g.stroke(); txt(o.text.length > 13 ? o.text.slice(0, 12) + '…' : o.text, 1134, y + 2, `400 32px ${sans}`, o.done ? '#9a9b8f' : '#2c3b3c'); });
  txt('오늘 집중', 1080, 668, `400 30px ${sans}`, '#5b3422'); const m = total(); txt(m >= 60 ? `${m / 60 | 0}시간 ${m % 60}분` : `${m}분`, 1080, 738, `700 58px ${serif}`, '#43241a'); for (let i = 0; i < 12; i++) rr(1080 + i * 34, 772, 24, 30, 7, i < Math.min(12, m / 25) ? '#43241a' : 'rgba(67,36,26,.20)');
  // 독
  rr(560, 884, 480, 88, 26, 'rgba(255,255,255,.30)'); ['#f0b98a', '#8fc1b5', '#f3d58a', '#b9a8dc', '#e98f8f', '#f7f1e4'].forEach((c, i) => rr(582 + i * 74, 898, 60, 60, 16, c)); screen.needsUpdate = true;
}
const P = panels({ say, focusTodo: () => { drawTimer(); } });
const L = log({ say, fairy, name: () => NAMES[S.fairy], place: () => PLACES[S.place][0], onEnd: () => { if (timer.running) timer.toggle(); else timer.bank(); }, onLeave: () => leave() }), MU = music({ say, onPlay: () => mixVol() }), RE = rest({ stage, fairy, sound, say, log: L, S, onMood: () => mixVol() });
$('#logBtn').onclick = () => L.toggle(); $('#musicBtn').onclick = () => MU.w.toggle(); $('#restBtn').onclick = () => RE.go(); $('#endBtn').onclick = () => L.finish(); $('#homeBtn').onclick = () => { if (timer.running) say('집중 시간이 흐르고 있어요. 멈추고 첫 화면으로 갈까요?', { ms: 9000, act: [['멈추고 가기', () => { timer.toggle(); leave(); }], ['계속 할래요', () => {}]] }); else leave(); };
document.addEventListener('changga:alldone', () => say('오늘 할 일을 다 했어요! 정말 수고했어요.', { cheer: true, ms: 12000, act: [['영수증 받기', () => L.finish()], ['더 할래요', () => {}]] }));
/** 첫 화면으로: 저장을 끝내고, 화면을 덮은 뒤 처음부터 다시 연다 */
async function leave() { $('#fade').classList.remove('off'); await Promise.all([store.flush(), nap(stage.still ? 80 : 750)]); location.reload(); }
 $('#dipBtn').onclick = () => RE.water('dip'); $('#gazeBtn').onclick = () => RE.water('gaze'); $('#hearthBtn').onclick = () => RE.hearth();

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
    row('사람', seg('사람', { true: '사람 있음', false: '사람 없음' }, !alone(), (k) => { (S.alone ||= {})[S.place] = k === 'false'; set({}); apply(); })), row('꾸미기', seg('크리스마스 장식', { true: '크리스마스 장식', false: '장식 없이' }, xmasOn(), (k) => { set({ deco: k === 'true' }); apply(); })), ...(stage.place?.boats ? [row('돛단배', seg('돛단배', { 0: '없음', 1: '한 척만', 4: '여럿' }, S.boats ?? 1, (k) => { set({ boats: +k }); apply(); }))] : []), row('화면 움직임', seg('화면 움직임', { on: '부드럽게', slow: '천천히', off: '멈춤' }, stage.still ? 'off' : S.slow ? 'slow' : 'on', (k) => { set({ still: k === 'off' }); stage.still = k === 'off'; slow(k === 'slow', true); set({}); settings(); })), row('화질', seg('화질', { auto: '자동', 0: '가볍게', 1: '보통', 2: '선명하게' }, S.q ?? 'auto', (k) => { set({ q: k }); quality(); settings(); })));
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
function labels() { const h = stage.hourTo; $('#water').hidden = !stage.place?.dip; $('#hearthBtn').hidden = !stage.place?.hearth; $('#folkBtn').setAttribute('aria-pressed', String(!alone())); $('#fairyBtn').setAttribute('aria-pressed', String(!S.noFairy)); body.classList.toggle('nofairy', !!S.noFairy); $('#placeName').textContent = S.place === 'newyork' && !xmasOn() ? '뉴욕의 겨울' : PLACES[S.place][0]; $('#placeSub').textContent = `${hh(h)}, ${WEATHER[S.wx]}`; if (document.activeElement !== hourIn) hourIn.value = h; $('#winBtn').textContent = `${PLACES[S.place][1]} ${stage.openTo ? '닫기' : '열기'}`; $('#winBtn').setAttribute('aria-pressed', String(!!stage.openTo)); $('#winBtn').hidden = !!stage.out || !PLACES[S.place][1] || !!stage.wideTo; $('#wideBtn').hidden = !!stage.out; $('#wideBtn').textContent = stage.wideTo ? '원래 방으로' : '탁 트인 뷰'; $('#wideBtn').setAttribute('aria-pressed', String(!!stage.wideTo)); $('#seatBtn').textContent = stage.out ? '책상에 앉기' : '앞자리에 앉기'; $('#seatBtn').setAttribute('aria-pressed', String(!!stage.out)); $('#seatBtn').hidden = !stage.place?.seat; $('#restBtn').textContent = stage.place?.walk?.n || '나가서 쉬기'; fires(); }
function apply() {
  stage.hourTo = S.time === 'live' ? now() : S.time === 'free' ? S.hour ?? 13 : HOUR[S.time]; stage.weather(S.wx); const wet = S.wx === 'rain' || S.wx === 'snow'; const frost = S.glass === 'frost' || (S.glass === 'auto' && wet); body.dataset.glass = frost ? 'frost' : 'clear'; stage.fogGlass = S.glass !== 'clear';
  if (stage.place) { stage.xm(); stage.crowd(!alone()); stage.place.boats?.(S.boats ?? 1); } mixVol(); settings(); labels();
}
stage.wantOut = (k) => !!S.front?.[k]; stage.xm = () => { stage.place.deco?.(xmasOn()); stage.place.xmas.visible = xmasOn() && !stage.out && !(stage.wideTo || stage.wideU > 0); };
const seatFairy = () => { const p = stage.spot; (stage.at || p.scene).add(fairy.g, fairy.dots); fairy.place(p.fairy); };
stage.onQuality = (q) => { body.classList.toggle('lite', q < 2); if (stage.autoQ) set({ qAuto: q }); };
function quality() { const q = S.q ?? 'auto'; stage.autoQ = q === 'auto'; stage.setQuality(q === 'auto' ? Math.min(S.qAuto ?? 1, matchMedia('(pointer:coarse)').matches ? 1 : 2) : +q); }
const tips = {}; const tip = (k) => { if (tips[k]) return; tips[k] = 1; say('창문을 닫으면 유리에 빗방울이 맺혀요.'); };
let moving = false, started = false; const paint = () => new Promise((r) => { requestAnimationFrame(() => setTimeout(r, 30)); setTimeout(r, 150); }), nap = (ms) => new Promise((r) => setTimeout(r, ms));
// 장소마다 다른 준비 문구와 그림. 그림은 transform과 opacity만 움직여 준비하느라 바쁠 때도 멈추지 않는다
const PREP = {
  ocean: ['파도를 부르고 있어요', '광안대교에 불을 켜고 있어요', '유리창의 소금기를 닦고 있어요', '갈매기에게 인사하고 있어요'], cafe: ['원두를 갈고 있어요', '첫 잔을 내리는 중이에요', '창가 자리를 맡아 두었어요', '갓 구운 크루아상을 꺼내고 있어요'],
  onsen: ['온천물을 데우고 있어요', '등롱에 불을 붙이고 있어요', '눈길을 쓸고 있어요', '수건을 개어 두고 있어요'], hanok: ['대청마루를 닦고 있어요', '청사초롱을 거는 중이에요', '장독 뚜껑을 열어 볕을 쬐고 있어요', '문살에 창호지를 바르고 있어요'],
  pavilion: ['잉어에게 밥을 주고 있어요', '연잎 위 물방울을 굴리는 중이에요', '정자 마루에 방석을 놓고 있어요', '찻물을 올리고 있어요'], matsuri: ['해가 지고, 상점들이 하나둘 문을 열어요', '골목 끝까지 등불이 켜지는 중이에요', '어디선가 달콤한 냄새가 나요', '북소리가 점점 가까워져요', '곧 첫 불꽃이 올라가요'],
  newyork: ['트리에 전구를 감고 있어요', '벽난로에 장작을 넣고 있어요', '스케이트장 얼음을 고르고 있어요', '핫초코에 마시멜로를 띄우고 있어요'], hangang: ['돗자리를 펴고 있어요', '라면 물을 올렸어요', '오리배를 띄우는 중이에요', '다리 분수를 켜고 있어요'],
  cinema: ['팝콘을 튀기는 중이에요', '객석을 마련하고 있어요', '필름을 걸고 있어요', '불을 하나씩 끄고 있어요'],
};
let prepT; const wait = (k, _, p) => {
  const w = $('#wait'); w.hidden = !k; if (!k) { clearInterval(prepT); w.dataset.k = ''; return; } $('#waitBar').style.transform = `scaleX(${p})`; if (w.dataset.k === k) return; w.dataset.k = k; w.style.backgroundImage = `linear-gradient(rgba(12,18,21,.62),rgba(12,18,21,.78)),url(${window.CHANGGA.assets}img/${k}.jpg)`; $('#waitName').textContent = PLACES[k][0]; if (k === 'matsuri') $('#waitArt').innerHTML = overture(); else $('#waitArt').replaceChildren(el('img', { src: pic(SIGN[k]), alt: '' }));
  let i = k === 'matsuri' ? 0 : Math.random() * 4 | 0; const t = $('#waitText'), next = () => { t.textContent = PREP[k][i++ % PREP[k].length]; t.classList.remove('in'); void t.offsetWidth; t.classList.add('in'); }; next(); clearInterval(prepT); prepT = setInterval(next, k === 'matsuri' ? 2500 : 1900);
};
/** 장소 옮기기: 무거운 준비는 기다림 화면 뒤에서 나눠 한다 */
async function travel(k, first) {
  if (moving || (k === S.place && !first)) return; moving = true; if (stage.away) RE.reset(); $('#fade').classList.remove('off'); await nap(first ? 60 : stage.still ? 60 : 1100);
  set({ place: k }); if (!first) loadSky(); const fresh = !stage.places[k]; if (fresh) { wait(k, '공간을 짓고 있어요', .12); await paint(); }
  stage.wideTo = S.wide?.[k] ? 1 : 0; const p = stage.go(k); seatFairy(); if (stage.wideTo) stage.openTo = stage.open = 1; if (!first) { try { history.replaceState(null, '', '#' + k); } catch { /* 액자 안에서는 막힐 수 있다 */ } } apply(); stage.jump(stage.hourTo, S.wx); stage.step(0);
  if (fresh) { wait(k, '빛과 질감을 입히고 있어요', .45); await paint(); await stage.warm((q) => wait(k, '빛과 질감을 입히고 있어요', .45 + q * .5)); wait(k, '창문을 닦고 있어요', .97); await paint(); }
  draw3(0); await nap(0); wait(null); $('#fade').classList.add('off'); moving = false; stage.skip = 45; stage.fps = [];
  if (!first && stage.place.fw && S.time !== 'night' && S.time !== 'blue') setTimeout(() => say('밤이 되면 불꽃놀이가 시작돼요.', { act: [['밤으로 바꾸기', () => { S.time = 'night'; keepSky(); apply(); }]] }), 1500); if (!first && k === 'cinema' && !S.tipFilm) { set({ tipFilm: 1 }); setTimeout(() => say('시간과 날씨를 바꾸면 영화 속 하늘도 바뀌어요.', { ms: 9000 }), 7000); }
}
addEventListener('hashchange', () => { const k = location.hash.slice(1); if (PLACES[k]) started ? travel(k) : choose(k); });
/** 첫 화면에서 고르기: 3D는 아직 만들지 않고 사진만 바꾼다 */
function choose(k) { set({ place: k }); loadSky(); $('#poster').style.backgroundImage = `url(${window.CHANGGA.assets}img/${k}.jpg)`; try { history.replaceState(null, '', '#' + k); } catch { /* 액자 안 */ } }
/** 부산 밤바다 불꽃놀이 켜고 끄기. 낮이면 밤으로 바꾼다 */
function fires(v) { const has = stage.place?.id === 'ocean' && !!stage.place.show; for (const b of [$('#fireBtn'), $('#filmFire')]) { b.hidden = !has || (b.id === 'fireBtn' && !!stage.away); b.textContent = S.fire ? '불꽃놀이 끄기' : '불꽃놀이'; b.setAttribute('aria-pressed', String(!!S.fire)); } if (v == null || !has) return; set({ fire: v }); if (v) { const h = stage.hourTo; if (h > 5.5 && h < 19) { S.time = 'night'; } if (S.wx === 'rain' || S.wx === 'snow') S.wx = 'clear'; keepSky(); stage.place.show.wait = 1.2; stage.place.show.n = 0; apply(); say('광안대교 쪽을 봐요. 곧 터져요!', { ms: 4200, cheer: true }); } else { apply(); } fires(); }
$('#fireBtn').onclick = $('#filmFire').onclick = () => fires(!S.fire);
const toggleWin = (v = !stage.openTo) => { if (stage.out) return; stage.openTo = v ? 1 : 0; if (!v && stage.wideTo) return openWide(false, true); labels(); };
/** 창문을 통째로 걷어 풍경만 남긴다. 장소마다 기억한다 */
function openWide(v = !stage.wideTo, shut) { if (stage.out || stage.away || stage.cine || moving) return; stage.wideTo = v ? 1 : 0; (S.wide ||= {})[S.place] = v; set({}); if (!shut) stage.openTo = 1; labels(); if (v) say(pickR(['이제 아무것도 안 가려요.', '풍경만 남겼어요. 숨 한번 크게 쉬어 봐요.']), { ms: 3200 }); }
$('#wideBtn').onclick = () => openWide();
// 사람 있음 / 없음을 한 번에 바꾼다
const folks = () => { const v = !alone(); (S.alone ||= {})[S.place] = v; set({}); apply(); say(v ? '조용히 둘만 있어요.' : '사람들이 다시 놀러 왔어요.', { ms: 2600 }); }; $('#folkBtn').onclick = folks;
/** 풍경 앞자리로 나가기 / 방으로 돌아오기 */
async function sit(v = !stage.out) {
  if (moving || !stage.place?.front || stage.cine || stage.away) return; moving = true; const f = $('#fade'); f.classList.remove('off'); await nap(stage.still ? 80 : 700); (S.front ||= {})[S.place] = v; set({}); stage.sit(v); stage.view.dolly = stage.still ? 0 : 1; seatFairy(); if (v) stage.openTo = stage.open = 1; labels(); stage.step(0); draw3(0); await nap(60); f.classList.add('off'); moving = false; stage.skip = 45; stage.fps = [];
}
$('#seatBtn').onclick = () => sit();
$('#winBtn').onclick = () => toggleWin();
const sheet = (b, p, on) => { p.hidden = !on; b.setAttribute('aria-expanded', String(on)); };
const pb = $('#placeBtn'), pp = $('#placePanel'), mb = $('#mixBtn'), mx = $('#mixer'); pb.onclick = () => { sheet(pb, pp, pp.hidden); }; mb.onclick = () => { sheet(mb, mx, mx.hidden); };

// ── 사운드 믹서 ──
const mixOf = () => ({ ...PRESET[S.place], ...(S.wx === 'rain' ? { rain: .46, ...(S.place === 'hanok' || S.place === 'pavilion' ? { drip: .34, birds: 0 } : {}) } : {}), ...(S.wx === 'snow' ? { wind: .3, insects: 0, birds: 0 } : {}), ...(alone() ? { murmur: 0 } : {}), ...(S.place === 'newyork' && !xmasOn() ? { bells: 0 } : {}), ...(S.fire && S.place === 'ocean' ? { fire: .5 } : {}), ...(S.mix[S.place] || {}), ...(RE.flame ? { hearth: .85, city: .03, wind: .04, bells: 0, music: Math.min(.12, S.mix[S.place]?.music ?? .12) } : {}) });
function mixVol() { sound.bgm = (S.bgm ?? true) && !MU?.st.on; sound.asmr = S.asmr ?? true; const m = mixOf(); for (const k in TRACKS) sound.vol[k] = m[k] || 0; sound.apply(); drawMix(); }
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
/** 요정 보이기, 숨기기 */
const pixie = (v = !!S.noFairy) => { set({ noFairy: !v }); bub.hidden = true; labels(); if (v) say('저 왔어요!', { ms: 2600, cheer: true }); else say('요정은 쉬러 갔어요. 별 버튼을 누르면 다시 와요.', { ms: 3600 }); }; $('#fairyBtn').onclick = () => pixie();
const wide = () => (stage.away ? 2.6 : !stage.out && stage.place?.turn || .62);
addEventListener('pointermove', (e) => { stage.mouse.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); if (drag) { const v = stage.view, m = Math.hypot(e.clientX - drag.x, e.clientY - drag.y); if (stage.steady) { if (m > 40 && !drag.told) { drag.told = 1; say('시야가 고정돼 있어요. 풀고 싶으면 V 키나 시야 고정을 눌러요.', { ms: 3200 }); } return; } const dead = stage.focus ? 46 : 8; if (!drag.on) { if (m < dead) return; drag.on = 1; drag.x = e.clientX; drag.y = e.clientY; } v.yawTo = THREE.MathUtils.clamp(drag.y0 + (e.clientX - drag.x) * (stage.slow ? .0010 : .0017) * (wide() > 3 ? 1.8 : 1), -wide(), wide()); v.pitchTo = THREE.MathUtils.clamp(drag.p0 + (e.clientY - drag.y) * (stage.slow ? .0008 : .0013), stage.away ? -.8 : -.32, stage.away ? .7 : .30); } });
cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, y0: stage.view.yawTo, p0: stage.view.pitchTo }; sheet(pb, pp, false); sheet(mb, mx, false); }); addEventListener('pointerup', () => { drag = null; }); addEventListener('pointercancel', () => { drag = null; });
cv.addEventListener('wheel', (e) => { if (stage.steady) return; stage.view.zoomTo = THREE.MathUtils.clamp(stage.view.zoomTo * (1 + e.deltaY * (stage.slow ? .0003 : .0006)), .62, 1.18); }, { passive: true }); cv.addEventListener('dblclick', () => { if (stage.steady) return; const v = stage.view; v.yawTo = v.pitchTo = 0; v.zoomTo = 1; });
// 영화 모드: 도구를 숨기고 카메라가 창밖을 한 바퀴 돈다
/** 시야 고정: 마우스를 움직이거나 끌어도 화면이 그대로 있다. 집중 타이머가 도는 동안에는 저절로 잔잔해진다 */
const steady = (v = !S.steady, quiet) => { S.steady = !!v; stage.steady = S.steady; document.querySelectorAll('[data-steady],#steady').forEach((b) => b.setAttribute('aria-pressed', String(S.steady))); if (!quiet) { set({}); say(S.steady ? '시야를 고정했어요. 마우스를 움직여도 화면이 그대로예요.' : '시야를 풀었어요. 화면을 끌어서 둘러봐요.', { ms: 3200 }); } }; $('#steady').onclick = () => steady();
/** 천천히 보기: 시점이 훨씬 느리고 작게 움직인다. 화면이 휙휙 도는 것이 어지러운 사람을 위한 것 */
const slow = (v = !S.slow, quiet) => { S.slow = !!v; stage.slow = S.slow; document.querySelectorAll('[data-slow],#slow').forEach((b) => b.setAttribute('aria-pressed', String(S.slow))); if (!quiet) { set({}); say(S.slow ? '이제 화면이 아주 천천히 움직여요. 어지러우면 시야 고정도 있어요.' : '원래 빠르기로 돌아왔어요.', { ms: 3200 }); } }; $('#slow').onclick = () => slow();
const film = (key) => { if (stage.cine || moving || stage.away) return; if (stage.place.cineSea && typeof key !== 'string') { bare(false); say('어떻게 볼까요?', { act: [['동네 한 바퀴', () => film('cine')], ['바다만 보기', () => film('cineSea')]] }); return; } bare(false); body.classList.add('film'); stage.film3(true, key); fires(); $('#endFilm').focus({ preventScroll: true }); }; stage.onCine = (on) => { if (!on) { body.classList.remove('film'); stage.view.yawTo = stage.view.pitchTo = 0; } labels(); }; $('#film').onclick = () => film(); $('#endFilm').onclick = () => stage.film3(false);
const bare = (v) => { body.classList.toggle('bare', v); $('#showUi').hidden = !v; if (v) { ['calendar', 'todo', 'dump'].forEach((i) => P.drawer(i).hide()); $('#showUi').focus({ preventScroll: true }); } }; $('#hideUi').onclick = () => bare(true); $('#showUi').onclick = () => bare(false);
let ent = 0;
addEventListener('keydown', (e) => {
  // 음식을 들고 있을 때 스페이스는 한 입. 어떤 버튼에 초점이 남아 있어도 먹기가 먼저다
  if (e.code === 'Space' && RE.on && RE.tray.f && !/INPUT|TEXTAREA/.test(e.target.tagName) && !e.isComposing) { e.preventDefault(); if (e.target.tagName === 'BUTTON') e.target.blur(); if (!e.repeat && (RE.tray.left || RE.tray.busy)) RE.tray.eat(); return; }
  // 쉬는 동안 책상 쪽 버튼에 초점이 남아 있으면 엔터나 스페이스가 타이머를 건드린다
  if (stage.away && /^(Space|Enter|NumpadEnter)$/.test(e.code) && e.target.closest?.('#dock,#place,#tools,#fairy')) { e.preventDefault(); e.target.blur(); }
  if (e.key === 'Enter' && stage.away && !e.repeat && !/INPUT|TEXTAREA/.test(e.target.tagName)) { const t = performance.now(); if (t - ent < 650) { e.preventDefault(); ent = 0; const f = $('#fade'); f.style.transitionDuration = '.18s'; f.classList.remove('off'); setTimeout(() => { RE.skip(); stage.step(0); f.classList.add('off'); setTimeout(() => { f.style.transitionDuration = ''; }, 260); }, stage.still ? 0 : 190); return; } ent = t; }
  if (e.key === 'Escape') { if (stage.cine) stage.film3(false); if (stage.away) RE.back(); sheet(pb, pp, false); sheet(mb, mx, false); if (body.classList.contains('bare')) bare(false); } if (body.classList.contains('intro') || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|BUTTON/.test(e.target.tagName)) return;
  const f = { ' ': () => { if (!stage.away) timer.toggle(); else if (RE.mood === 'wet') RE.kick(.8); }, KeyT: () => P.open('todo'), KeyD: () => P.open('dump'), KeyC: () => P.open('calendar'), KeyH: () => bare(!body.classList.contains('bare')), KeyW: () => toggleWin(), KeyV: () => steady(), KeyK: () => (stage.place?.hearth ? RE.hearth() : RE.water('gaze')), KeyQ: () => RE.water('dip'), KeyJ: () => slow(), KeyO: () => openWide(), KeyG: () => folks(), KeyY: () => pixie(), Digit1: () => travel('ocean'), Digit2: () => travel('cafe'), Digit3: () => travel('onsen'), Digit4: () => travel('hanok'), Digit5: () => travel('matsuri'), Digit6: () => travel('newyork'), Digit7: () => travel('hangang'), Digit8: () => travel('cinema'), KeyM: () => film(), KeyF: () => sit(), KeyR: () => (RE.busy ? RE.back() : RE.go()), KeyL: () => L.toggle(), KeyP: () => MU.w.toggle(), KeyE: () => RE.on && (RE.tray.f ? RE.tray.eat() : RE.open(true)), Digit9: () => travel('pavilion'), KeyB: () => tipSw('bgm'), KeyN: () => tipSw('asmr') }[e.key === ' ' ? ' ' : e.code]; if (f) { e.preventDefault(); f(); }
});
// 요정을 누르면: 어디를, 몇 번, 언제 눌렀는지에 따라 다르게 반응한다
{ const fb = $('#fairy'); let n = 0, tm, hold, rub = 0, held = false; const h = () => new Date().getHours();
  const SAY = { wink: ['찡긋! 봤어요?', '방금 윙크한 거 저예요.', '우리 둘만 아는 신호예요.', '잘하고 있어요. 찡긋.'], shy: ['그렇게 빤히 보면 부끄러워요.', '앗, 머리 만졌죠.', '볼이 빨개진 거 노을 때문이에요.'], wow: ['깜짝이야! 저 불렀어요?', '앗, 책 읽다가 놀랐어요.'], tickle: ['간지러워요, 하하!', '거기 말고요, 하하하!'], sulk: ['자꾸 그러면 삐칠 거예요. 1분만요.', '저 말고 책을 봐 주세요. 흥.'], happy: ['오늘 여기 와 줘서 좋아요.', '같이 있으니까 집중이 잘돼요.', '날개가 저절로 파닥거려요!'], sleepy: ['하아암, 늦었네요. 조금만 더 하고 자요.', '눈꺼풀이 무거워요. 우리 물 한 잔 마실까요?'], bow: ['잘 부탁드려요.', '오늘도 수고가 많으세요.'] };
  const act = (k, o) => { fairy.react(k); say(o || pickR(SAY[k]), { ms: 3400 }); }, info = () => { const m = store.minutes(day()), left = store.s.todos.filter((t) => t.day === day() && !t.done).length, r = L.rate(day()); return pickR([m ? `오늘 ${m}분 앉았어요. 목표의 ${r}%예요.` : '아직 0분이에요. 5분만 같이 앉아 볼까요?', left ? `할 일이 ${left}개 남았어요. 제일 쉬운 것부터 해요.` : '할 일을 하나만 적어 볼까요?', `저는 지금 ${STAGES[stageOf(total())][1]} 단계예요. 같이 앉아 있으면 자라요.`]); };
  fb.addEventListener('pointerdown', (e) => { held = false; rub = 0; hold = setTimeout(() => { held = true; act('happy', '쓰담쓰담, 기분 좋아요.'); fairy.st.joy = 2.4; }, 520); fb.setPointerCapture(e.pointerId); }); fb.addEventListener('pointermove', (e) => { if (e.buttons && (rub += Math.abs(e.movementX) + Math.abs(e.movementY)) > 130 && !held) { clearTimeout(hold); held = true; act('tickle'); } }); for (const k of ['pointerup', 'pointercancel']) fb.addEventListener(k, () => clearTimeout(hold));
  // 쉬는 자리에서 누르면 그 자리에 어울리는 말만 한다
  const CALM = { gaze: ['아무 말 안 해도 좋아요.', '물결이 참 느려요.', '천천히 숨 쉬어요. 저도 같이요.', '여기 있으니까 마음이 조용해져요.'], flame: ['불꽃이 꼭 춤추는 것 같아요.', '손끝이 따뜻해졌어요.', '타닥타닥, 이 소리 좋아요.'], wet: ['발끝이 간질간질하죠?', '첨벙! 재밌어요.', '물이 참 맑아요.'], food: ['맛있어요? 저도 냄새는 맡았어요.', '천천히 드세요. 시간 많아요.', '한 입 먹고, 경치 한 번 보고.'], walk: ['나오길 잘했죠?', '바람이 좋아요.', '저기까지 같이 볼까요?', '오늘은 천천히 가도 돼요.'] };
  fb.onclick = (e) => { if (held) { held = false; return; } if (stage.away) { fairy.react(pickR(['wink', 'happy', 'shy'])); return say(pickR(CALM[RE.mood] || CALM.walk), { ms: 3600 }); } n++; clearTimeout(tm); tm = setTimeout(() => { n = 0; }, 6000); const r = fb.getBoundingClientRect(), y = e.clientY ? (e.clientY - r.top) / r.height : .5; if (n > 7) return act('sulk'); if (n > 4) return act('tickle'); if (L.hungry() && n === 1) { fairy.react('shy'); return say('배가 조금 출출해요. 이슬 한 방울만요.', { act: [['먹이 주기', () => L.show()]] }); } if (n === 1) return act('wink'); if (y < .38 && n === 2) return act('shy'); if (n === 2) { fairy.react('wow'); return say(info(), {}); } if (h() >= 23 || h() < 4) return act('sleepy'); act(pickR(['spin', 'happy', 'bow', 'shy']), pickR([info(), ...SAY.happy, ...SAY.bow])); };
  setInterval(() => { if (!started || moving || stage.cine || stage.away || !$('#bubble').hidden || document.hidden || Math.random() < .5) return; fairy.react(timer.running ? pickR(['wink', 'sleepy', 'happy']) : pickR(['wink', 'shy', 'sleepy', 'bow'])); }, 42000); }

// 일정 알림과 부드러운 복귀 유도
const told = new Set(); let idleFrom = Date.now(), nudged = false; ['pointerdown', 'keydown'].forEach((k) => addEventListener(k, () => { idleFrom = Date.now(); nudged = false; }));
setInterval(() => { if (body.classList.contains('intro')) return; if (S.time === 'live') { stage.hourTo = now(); labels(); } const d = new Date(), hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; for (const e of store.s.events) if (e.day === day() && e.time === hm && !told.has(e.id)) { told.add(e.id); say(`${e.time}, 지금은 ‘${e.text.slice(0, 26)}’ 할 시간이에요`, { ms: 12000, cheer: true }); } if (!timer.running && !nudged && !stage.away && !S.noFairy && Date.now() - idleFrom > 6e5) { nudged = true; say('괜찮아요, 쉬다 와도 돼요. 5분만 다시 앉아 볼까요?', { act: [['5분 시작', () => { timer.pick(5); timer.toggle(); }]] }); } }, 5000);

// ── 루프 ──
const fb = $('#fairy'), v3 = new THREE.Vector3(); let shown = '';
stage.env = env; stage.hooks.push((dt, t, e) => {
  stage.focus = timer.running && timer.kind !== 'rest'; fairy.update(dt, t, { eye: stage.away ? stage.cam.position : null, mode: stage.peek ? 'sit' : timer.running ? (timer.kind === 'rest' ? 'fly' : 'study') : bub.hidden && Math.sin(t * .11) > -.2 ? 'sit' : 'fly', minutes: total(), mouse: stage.mouse, idle: !timer.running && Date.now() - idleFrom > 9e4, lamp: e.lamp, still: stage.still, kx: Math.max(.36, Math.min(1, innerWidth / innerHeight / 1.45)) });
  sound.open = stage.open; if (sound.on && Math.abs(sound.open - (sound.lastO ?? -1)) > .01) { sound.lastO = sound.open; sound.apply(); }
  if (stage.away) { /* 쉬는 동안의 자리는 rest가 정한다 */ } else if (stage.cine) { const d = new THREE.Vector3(.42, -.20 + Math.sin(t * .8) * .06, -1.75).applyQuaternion(stage.cam.quaternion).add(stage.cam.position); fairy.st.lead = fairy.g.parent.worldToLocal(d); } else if (fairy.st.lead) { fairy.st.lead = null; }
  fairy.g.getWorldPosition(v3).project(stage.cam); const x = (v3.x + 1) / 2 * innerWidth, y = (1 - v3.y) / 2 * innerHeight; fb.style.left = x + 'px'; fb.style.top = y + 8 + 'px';
  fairy.g.visible = fairy.dots.visible = !S.noFairy || !!stage.peek;
  if (!bub.hidden && S.noFairy && !stage.peek) { bub.style.left = '50%'; bub.style.top = bub.offsetHeight + (innerWidth > 1860 ? 34 : 172) + 'px'; if (performance.now() > bubT) bub.hidden = true; } else if (!bub.hidden) { fairy.g.parent.localToWorld(v3.copy(fairy.st.head)).project(stage.cam); const hw = bub.offsetWidth / 2; bub.style.left = Math.max(hw + 10, Math.min(innerWidth - (stage.shiftTo || 0) * 2 - hw - 10, (v3.x + 1) / 2 * innerWidth)) + 'px'; bub.style.top = Math.max(bub.offsetHeight + 90, (1 - v3.y) / 2 * innerHeight - 4) + 'px'; if (performance.now() > bubT) bub.hidden = true; }
});
function draw3(dt) { stage.step(dt); stage.render(); }
let last = 0, paused = false; const loop = (ts) => { requestAnimationFrame(loop); if (paused || moving) { last = ts; return; } if (ts - last < 12) return; const ms = ts - last; last = ts; timer.tick(); const k = timer.text() + timer.running; if (k !== shown) { shown = k; drawTimer(); if (timer.running) document.title = `${timer.text()} 창가 작업실`; else document.title = '창가 작업실'; } draw3(Math.min(.05, ms / 1000)); stage.measure(ms); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) timer.tick(); }); setInterval(() => { if (document.hidden || !started || moving) timer.tick(); }, 1000);

// ── 시작 ──
if (S.still) stage.still = true; steady(!!S.steady, true); slow(!!S.slow, true); const gpu = softwareGL(stage.r); if (gpu.soft && S.q == null) S.qAuto = 0; quality(); body.classList.toggle('lite', stage.q < 2); home({ root: $('#hello'), places: PLACES, store, now: { day }, rate: L.rate, fairy: () => (PIXIE.has(S.fairy) ? S.fairy : 'blossom'), onPick: (k) => { choose(k); $('#enter').click(); } });
$('#enter').onclick = async () => { if (started) return; started = true; const au = sound.start(); body.classList.remove('intro'); await travel(S.place, true); $('#poster').hidden = true; drawTimer(); requestAnimationFrame(loop); toggleWin(true); stage.view.dolly = 1; await au; idleFrom = Date.now(); if (gpu.soft) setTimeout(() => say('브라우저의 하드웨어 가속이 꺼져 있어 느려요. 브라우저 설정에서 "가능한 경우 그래픽 가속 사용"을 켜고 다시 시작해 주세요.', { ms: 16000 }), 9500); setTimeout(() => say(timer.running ? '다시 왔네요. 이어서 해요.' : '어서 와요. 시작이 어려우면 5분만 해 봐요.', { ms: 7000 }), 2200); };
window.__changga = { gpu, stage, env, fairy, timer, store, say, travel, sit, seatFairy, L, MU, RE, apply, S, sound, toggleWin, pause: (v) => { paused = v; }, frame: draw3 };
choose(S.place); body.classList.add('ready');
Promise.all([document.fonts?.load('700 40px "Gowun Batang"', '0123'), document.fonts?.load('400 40px "Gowun Dodum"', '오늘')]).then(drawTimer).catch(() => {});
