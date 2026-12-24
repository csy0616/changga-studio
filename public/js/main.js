import * as THREE from 'three';
import { Stage } from './engine/stage.js';
import { env } from './engine/sky.js';
import { draw } from './engine/textures.js';
import { build as ocean } from './scenes/ocean.js';
import { build as cafe } from './scenes/cafe.js';
import { build as onsen } from './scenes/onsen.js';
import { makeFairy, stageOf, STAGES } from './fairy.js';
import { Sound, TRACKS, PRESET } from './audio.js';
import { store, day } from './store.js';
import { panels, el } from './ui/panels.js';
import { Timer } from './ui/timer.js';

const $ = (s) => document.querySelector(s), body = document.body;
const PLACES = { ocean: ['부산 오션뷰', '창문'], cafe: ['한남동 카페', '창문'], onsen: ['산속 노천탕', '장지문'] };
const TIMES = { live: '실시간', day: '낮', sunset: '노을', night: '밤' }, HOUR = { day: 13, sunset: 17.7, night: 21.8 };
const WEATHER = { clear: '맑음', rain: '비', snow: '눈', rainbow: '무지개' }, GLASS = { clear: '탁 트인 뷰', frost: '반투명 유리', auto: '날씨 따라' };
const now = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };

await store.load();
const S = store.s.settings, set = (o) => store.set(o);
const month = new Date(), xmasDay = month.getMonth() === 11; // 12월이면 장식을 기본으로 켠다
S.place = PLACES[location.hash.slice(1)] ? location.hash.slice(1) : PLACES[S.place] ? S.place : 'ocean'; S.time ??= 'live'; S.wx = WEATHER[S.wx] ? S.wx : 'clear'; S.glass ??= 'auto'; S.mix ??= {}; S.master ??= .8;
const xmasOn = () => S.deco ?? xmasDay;

// 노트북 화면: 남은 시간과 지금 할 일이 3D 안에 비친다
const screen = draw(1024, 640, () => {});
let stage; try { stage = new Stage($('#view'), { ocean, cafe, onsen }, { screenTex: screen }); } catch (e) { console.error(e); $('#nogl').hidden = false; throw e; }
const sound = new Sound(); const fairy = makeFairy();
stage.state = { get open() { return stage.open; }, get playing() { return sound.on && (sound.vol.music || 0) > 0; }, onKnock: () => sound.knock() };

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
  const { g, w, h } = screen.userData, gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#20363d'); gr.addColorStop(1, '#39545a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,250,240,.3)'; g.lineWidth = 3; g.setLineDash([3, 13]); g.beginPath(); g.moveTo(122, 300); g.quadraticCurveTo(512, -90, 902, 300); g.stroke(); g.setLineDash([]); g.beginPath(); g.moveTo(80, 300); g.lineTo(944, 300); g.stroke();
  g.fillStyle = '#ffc36b'; g.beginPath(); g.arc((1 - t) ** 2 * 122 + 2 * (1 - t) * t * 512 + t * t * 902, (1 - t) ** 2 * 300 + 2 * (1 - t) * t * -90 + t * t * 300, 22, 0, 7); g.fill();
  g.fillStyle = '#fffaf0'; g.textAlign = 'center'; g.font = '500 150px Hahmlet, serif'; g.fillText(S.soft ? '' : timer.text(), 512, 462); g.font = '500 46px "IBM Plex Sans KR", sans-serif'; g.fillText((nowTodo()?.text || (S.soft ? timer.soft() : '오늘도 창가에서')).slice(0, 22), 512, S.soft ? 440 : 560); screen.needsUpdate = true;
}
const P = panels({ say, focusTodo: () => { drawTimer(); } });

const slide = () => { stage.shiftTo = innerWidth > 900 && document.querySelector('.drawer.show:not(.hiding),.drawer.showing') ? 192 : 0; };
for (const n of ['show', 'shown', 'hide', 'hidden']) document.addEventListener(n + '.bs.offcanvas', () => setTimeout(slide)); addEventListener('resize', slide);

// ── 풍경 설정 ──
const seg = (name, opts, cur, fn) => el('div', { class: 'seg', role: 'group', 'aria-label': name }, ...Object.entries(opts).map(([k, t]) => el('button', { type: 'button', text: t, 'aria-pressed': String(k === String(cur)), onclick: () => fn(k) })));
const row = (t, ...k) => el('div', { class: 'row' }, el('h3', {}, ...[].concat(t).map((x) => el('span', { text: x }))), ...k);
const hourIn = el('input', { type: 'range', id: 'hour', min: 0, max: 23.95, step: .05, 'aria-label': '하루 중 시간' }); hourIn.oninput = () => { S.time = 'free'; S.hour = +hourIn.value; stage.hourTo = S.hour; labels(); set({}); };
const hh = (h) => `${h < 12 ? '오전' : '오후'} ${Math.floor(h) % 12 || 12}:${String(Math.floor(h % 1 * 60)).padStart(2, '0')}`;
function settings() {
  const keepScroll = $('#placePanel').scrollTop, a = document.activeElement?.textContent;
  $('#placePanel').replaceChildren(row('장소', seg('장소', Object.fromEntries(Object.entries(PLACES).map(([k, v]) => [k, v[0]])), S.place, travel)), row('시간', hourIn, seg('시간대', TIMES, S.time, (k) => { set({ time: k }); apply(); })), row('날씨', seg('날씨', WEATHER, S.wx, (k) => { set({ wx: k }); apply(); if (k === 'rain') tip('rain'); })), row('도구 유리', seg('도구 유리', GLASS, S.glass, (k) => { set({ glass: k }); apply(); })),
    row('꾸미기', seg('크리스마스 장식', { true: '크리스마스 장식', false: '장식 없이' }, xmasOn(), (k) => { set({ deco: k === 'true' }); apply(); })), row('화면 움직임', seg('화면 움직임', { true: '부드럽게', false: '멈춤' }, !stage.still, (k) => { set({ still: k === 'false' }); stage.still = k === 'false'; settings(); })), row('화질', seg('화질', { auto: '자동', 0: '가볍게', 1: '보통', 2: '선명하게' }, S.q ?? 'auto', (k) => { set({ q: k }); quality(); settings(); })));
  $('#placePanel').scrollTop = keepScroll; if (a) [...$('#placePanel').querySelectorAll('button')].find((b) => b.textContent === a)?.focus();
}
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
  set({ place: k }); const p = stage.go(k); p.scene.add(fairy.g, fairy.dots); fairy.place(p.fairy); if (!first) { try { history.replaceState(null, '', '#' + k); } catch { /* 액자 안에서는 막힐 수 있다 */ } } apply(); if (first) stage.jump(stage.hourTo, S.wx); draw3(0); $('#fade').classList.add('off'); moving = false;
}
addEventListener('hashchange', () => { const k = location.hash.slice(1); if (PLACES[k]) travel(k); });
const toggleWin = (v = !stage.openTo) => { stage.openTo = v ? 1 : 0; labels(); };
$('#winBtn').onclick = () => toggleWin();
const sheet = (b, p, on) => { p.hidden = !on; b.setAttribute('aria-expanded', String(on)); };
const pb = $('#placeBtn'), pp = $('#placePanel'), mb = $('#mixBtn'), mx = $('#mixer'); pb.onclick = () => { sheet(pb, pp, pp.hidden); }; mb.onclick = () => { sheet(mb, mx, mx.hidden); };

// ── 사운드 믹서 ──
const mixOf = () => ({ ...PRESET[S.place], ...(S.wx === 'rain' ? { rain: .55 } : {}), ...(S.wx === 'snow' ? { wind: .35, gulls: 0 } : {}), ...(S.mix[S.place] || {}) });
function mixVol() { const m = mixOf(); for (const k in TRACKS) sound.vol[k] = m[k] || 0; sound.apply(); drawMix(); }
const fill = (i) => { i.style.setProperty('--v', i.value + '%'); return i; };
function drawMix() {
  if (mx.contains(document.activeElement) && document.activeElement.type === 'range') return; const m = mixOf();
  mx.replaceChildren(el('div', { class: 'mixtop' }, el('button', { type: 'button', class: 'link', text: sound.muted ? '소리 켜기' : '모두 끄기', onclick: async () => { if (!sound.on) await sound.start(); sound.muted = !sound.muted; sound.apply(); drawMix(); } }), el('button', { type: 'button', class: 'link', text: '이 장소 기본값', onclick: () => { delete S.mix[S.place]; set({}); mixVol(); } })),
    ...Object.entries(TRACKS).map(([k, t]) => { const i = fill(el('input', { type: 'range', id: 'mx-' + k, min: 0, max: 100, value: Math.round((m[k] || 0) * 100) })); const l = el('label', { class: 'mix' + (m[k] ? '' : ' off'), for: 'mx-' + k }, el('span', { text: t.name }), i); i.oninput = () => { if (!sound.on) sound.start(); (S.mix[S.place] ||= {})[k] = i.value / 100; fill(i); l.classList.toggle('off', !+i.value); sound.set(k, i.value / 100); set({}); }; return l; }));
}

// ── 시점과 단축키 ──
const cv = $('#view'); let drag = null;
addEventListener('pointermove', (e) => { stage.mouse.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); if (drag) { const v = stage.view; v.yawTo = THREE.MathUtils.clamp(drag.y0 + (e.clientX - drag.x) * .0022, -.62, .62); v.pitchTo = THREE.MathUtils.clamp(drag.p0 + (e.clientY - drag.y) * .0016, -.32, .30); } });
cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, y0: stage.view.yawTo, p0: stage.view.pitchTo }; sheet(pb, pp, false); sheet(mb, mx, false); }); addEventListener('pointerup', () => { drag = null; }); addEventListener('pointercancel', () => { drag = null; });
cv.addEventListener('wheel', (e) => { stage.view.zoomTo = THREE.MathUtils.clamp(stage.view.zoomTo * (1 + e.deltaY * .0007), .62, 1.18); }, { passive: true }); cv.addEventListener('dblclick', () => { const v = stage.view; v.yawTo = v.pitchTo = 0; v.zoomTo = 1; });
const bare = (v) => { body.classList.toggle('bare', v); $('#showUi').hidden = !v; if (v) { ['calendar', 'todo', 'dump'].forEach((i) => P.drawer(i).hide()); $('#showUi').focus({ preventScroll: true }); } }; $('#hideUi').onclick = () => bare(true); $('#showUi').onclick = () => bare(false);
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { sheet(pb, pp, false); sheet(mb, mx, false); if (body.classList.contains('bare')) bare(false); } if (body.classList.contains('intro') || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|BUTTON/.test(e.target.tagName)) return;
  const f = { ' ': () => timer.toggle(), KeyT: () => P.open('todo'), KeyD: () => P.open('dump'), KeyC: () => P.open('calendar'), KeyH: () => bare(!body.classList.contains('bare')), KeyW: () => toggleWin(), Digit1: () => travel('ocean'), Digit2: () => travel('cafe'), Digit3: () => travel('onsen') }[e.key === ' ' ? ' ' : e.code]; if (f) { e.preventDefault(); f(); }
});
$('#fairy').onclick = () => { fairy.poke(); const m = store.minutes(day()), g = S.goal || 100, st = STAGES[stageOf(total())][1], left = store.s.todos.filter((t) => t.day === day() && !t.done).length; say(pickR([`오늘 ${m}분 집중했어요. 목표의 ${Math.min(100, Math.round(m / g * 100))}%예요.`, left ? `남은 할 일은 ${left}개예요. 하나씩 해요.` : '오늘 할 일을 하나만 적어 볼까요?', `저는 지금 ${st}이에요. 같이 공부하면 자라요.`, '쉬고 싶으면 쉬어도 괜찮아요.']), {}); };

// 일정 알림과 부드러운 복귀 유도
const told = new Set(); let idleFrom = Date.now(), nudged = false; ['pointerdown', 'keydown'].forEach((k) => addEventListener(k, () => { idleFrom = Date.now(); nudged = false; }));
setInterval(() => { if (body.classList.contains('intro')) return; if (S.time === 'live') { stage.hourTo = now(); labels(); } const d = new Date(), hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; for (const e of store.s.events) if (e.day === day() && e.time === hm && !told.has(e.id)) { told.add(e.id); say(`${e.time}, 지금은 ‘${e.text.slice(0, 26)}’ 할 시간이에요`, { ms: 12000, cheer: true }); } if (!timer.running && !nudged && Date.now() - idleFrom > 6e5) { nudged = true; say('괜찮아요, 쉬다 와도 돼요. 5분만 다시 앉아 볼까요?', { act: [['5분 시작', () => { timer.pick(5); timer.toggle(); }]] }); } }, 5000);

// ── 루프 ──
const fb = $('#fairy'), v3 = new THREE.Vector3(); let shown = '';
stage.hooks.push((dt, t, e) => {
  fairy.update(dt, t, { mode: timer.running ? (timer.kind === 'rest' ? 'fly' : 'study') : bub.hidden && Math.sin(t * .11) > -.2 ? 'sit' : 'fly', minutes: total(), winter: S.wx === 'snow' || xmasOn(), lamp: e.lamp, still: stage.still, kx: Math.max(.36, Math.min(1, innerWidth / innerHeight / 1.45)) });
  sound.open = stage.open; if (sound.on && Math.abs(sound.open - (sound.lastO ?? -1)) > .01) { sound.lastO = sound.open; sound.apply(); }
  v3.copy(fairy.g.position).project(stage.cam); const x = (v3.x + 1) / 2 * innerWidth, y = (1 - v3.y) / 2 * innerHeight; fb.style.left = x + 'px'; fb.style.top = y + 8 + 'px';
  if (!bub.hidden) { v3.copy(fairy.st.head).project(stage.cam); const hw = bub.offsetWidth / 2; bub.style.left = Math.max(hw + 10, Math.min(innerWidth - (stage.shift || 0) * 2 - hw - 10, (v3.x + 1) / 2 * innerWidth)) + 'px'; bub.style.top = Math.max(bub.offsetHeight + 90, (1 - v3.y) / 2 * innerHeight - 4) + 'px'; if (performance.now() > bubT) bub.hidden = true; }
});
function draw3(dt) { stage.step(dt); stage.render(); }
let last = 0, paused = false; const loop = (ts) => { requestAnimationFrame(loop); if (paused || moving) { last = ts; return; } const ms = ts - last; last = ts; timer.tick(); const k = timer.text() + timer.running; if (k !== shown) { shown = k; drawTimer(); if (timer.running) document.title = `${timer.text()} 창가 작업실`; else document.title = '창가 작업실'; } draw3(Math.min(.05, ms / 1000)); stage.measure(ms); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) timer.tick(); }); setInterval(() => { if (document.hidden) timer.tick(); }, 1000);

// ── 시작 ──
if (S.still) stage.still = true; quality(); $('#pick').append(...Object.entries(PLACES).map(([k, v]) => { const i = el('input', { type: 'radio', name: 'place', value: k }); i.checked = k === S.place; i.onchange = () => travel(k); return el('label', {}, i, el('span', { text: v[0] })); }));
$('#enter').onclick = async () => { body.classList.remove('intro'); toggleWin(true); stage.view.dolly = 1; await sound.start(); idleFrom = Date.now(); setTimeout(() => say(timer.running ? '다시 왔네요. 이어서 해요.' : '어서 와요. 시작이 어려우면 5분만 해 봐요.', { ms: 7000 }), 2200); };
window.__changga = { stage, env, fairy, timer, store, say, travel, apply, S, sound, toggleWin, pause: (v) => { paused = v; }, frame: draw3 };
await document.fonts?.ready; await travel(S.place, true); drawTimer(); requestAnimationFrame(loop);
document.fonts?.load('500 40px Hahmlet').then(drawTimer).catch(() => {});
