// 첫 화면: 풍경을 바탕화면으로 깔고, 아홉 곳을 앨범처럼 늘어놓는다. 고르면 그 표지가 화면 가득 커지며 들어간다.
// 물과 눈, 불빛은 이 사이트의 3D 장면을 5초씩 찍어 이어 붙인 영상(img/loop)이다
import { el } from './panels.js';
import { SIGN, FOOD, pic } from './foods.js';

const MOOD = { ocean: '파도 소리', cafe: '재즈와 말소리', onsen: '물 흐르는 소리', hanok: '가야금과 처마 끝', pavilion: '연못과 새소리', matsuri: '불꽃놀이', newyork: '벽난로와 눈', hangang: '강바람', cinema: '밤새 상영 중' };
const ORDER = ['ocean', 'hanok', 'pavilion', 'cafe', 'hangang', 'matsuri', 'onsen', 'newyork', 'cinema'], two = (n) => String(n).padStart(2, '0');
export function home({ root, places, store, now, onPick, rate, fairy }) {
  const A = window.CHANGGA.assets, S = store.s.settings, m = store.minutes(now.day()), r = rate(now.day()), last = places[S.place] ? S.place : 'ocean', still = () => S.still || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const calm = still() || navigator.connection?.saveData, clip = (k, s = '') => { const v = el('video', { src: `${A}img/loop/${k}${s}.mp4`, poster: `${A}img/loop/${k}${s}.jpg`, preload: 'auto', 'aria-hidden': 'true', tabindex: '-1' }); v.muted = v.defaultMuted = v.loop = v.playsInline = true; v.setAttribute('playsinline', ''); return v; }, photo = (k, s = '') => (calm ? el('img', { src: `${A}img/loop/${k}${s}.jpg`, alt: '' }) : clip(k, s)), go = (v) => v.play?.()?.catch(() => {});
  const wall = el('div', { class: 'wall', 'aria-hidden': 'true' }), clock = el('time'); let cur = '', sw;
  const paint = (k, now2) => { if (k === cur) return; clearTimeout(sw); sw = setTimeout(() => { cur = k; const i = photo(k), on = () => { if (cur !== k || i.parentNode) return; wall.append(i); go(i); if (!still() && !now2) i.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-out' }).finished.then(() => { while (wall.firstChild !== i && wall.children.length > 1) { wall.firstChild.pause?.(); wall.firstChild.remove(); } }).catch(() => {}); }; if (now2 || calm) on(); else { i.addEventListener('loadeddata', on, { once: true }); i.addEventListener('error', on, { once: true }); setTimeout(on, 900); i.load(); } }, now2 ? 0 : 110); };
  const cover = (k) => el('button', { type: 'button', class: 'cov', 'data-k': k, onclick: (e) => pick(k, e.currentTarget.querySelector('.ph')) }, el('span', { class: 'ph' }, photo(k, '_s')), el('b', { text: places[k][0] }), el('small', { text: k === last && m ? '마지막에 앉은 곳' : MOOD[k] }));
  const any = el('button', { type: 'button', class: 'cov any', onclick: (e) => { const L = ORDER.filter((k) => k !== last); pick(L[Math.random() * L.length | 0], e.currentTarget.querySelector('.ph')); } }, el('span', { class: 'ph' }, ...['matsuri', 'hanok', 'ocean'].map((k) => el('img', { src: `${A}img/loop/${k}_s.jpg`, alt: '' }))), el('b', { text: '아무 데나' }), el('small', { text: '창문이 골라 줄게요' }));
  const grid = el('div', { id: 'pick', role: 'group', 'aria-label': '장소 고르기' }, ...ORDER.map(cover), any);
  // 오늘: 해가 지평선을 따라 목표까지 걸어간다
  const goal = Math.max(1, store.s.goals?.[now.day()] || S.goal || 100), today = el('div', { class: 'sunl', role: 'img', 'aria-label': `오늘 ${m}분, 목표의 ${r}%`, style: `--r:${Math.min(100, r)}` }, el('b', { text: `${m}` }), el('span', { text: '분' }), el('i', {}, el('u')), el('small', { text: `${goal}분` }));
  // 창틀에 걸터앉은 요정. 누르면 마지막 자리로 바로 간다
  const f0 = el('i', { style: `background-image:url(${A}img/f_${fairy()}.webp)` }), msg = el('button', { type: 'button', class: 'perch', 'aria-label': `${places[last][0]}에 바로 앉기`, onclick: () => pick(last, grid.querySelector(`[data-k=${last}] .ph`)) }, el('span', { text: S.rcpt?.[now.day()] ? '오늘 영수증 받았어요. 푹 쉬어요' : m ? (r >= 100 ? '오늘은 구경만 해도 돼요' : `${places[last][0]}, 자리 그대로예요`) : '5분만 앉았다 가요' }), f0);
  const win = el('section', { class: 'hwin', 'aria-label': '작업실 고르기' }, msg, today, grid);
  const dock = el('nav', { class: 'hdock', 'aria-label': '간식으로 고르기' }, ...ORDER.map((k) => el('button', { type: 'button', 'data-k': k, 'aria-label': `${places[k][0]}, ${FOOD[SIGN[k]].n}`, onclick: () => pick(k, grid.querySelector(`[data-k=${k}] .ph`)) }, el('img', { src: pic(SIGN[k]), alt: '' }), el('span', { text: FOOD[SIGN[k]].n }))));
  root.replaceChildren(wall, el('header', {}, el('h1', { text: '창가 작업실' }), clock), el('div', { class: 'desk' }, win), dock); paint(last, true);
  // 보이는 표지만 움직인다
  const io = new IntersectionObserver((L) => L.forEach((q) => (q.isIntersecting ? go(q.target) : q.target.pause()))); if (!calm) grid.querySelectorAll('video').forEach((v) => io.observe(v));
  const tick = () => { const d = new Date(); clock.textContent = `${d.getMonth() + 1}월 ${d.getDate()}일 ${'일월화수목금토'[d.getDay()]}요일  ${two(d.getHours())}:${two(d.getMinutes())}`; }; tick(); const tm = setInterval(tick, 10000);
  for (const ev of ['pointerover', 'focusin']) root.addEventListener(ev, (e) => { const c = e.target.closest?.('[data-k]'); if (c) paint(c.dataset.k); });
  // 도크: 마우스에 가까울수록 커진다
  const it = [...dock.children]; dock.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch' || still()) return; for (const b of it) { const q = b.getBoundingClientRect(), d = Math.abs(e.clientX - q.left - q.width / 2); b.style.setProperty('--z', (1 + .55 * Math.max(0, 1 - d / 130) ** 1.4).toFixed(3)); } }); dock.addEventListener('pointerleave', () => it.forEach((b) => b.style.removeProperty('--z')));
  let busy = false; async function pick(k, ph) {
    if (busy) return; busy = true; clearInterval(tm); const quit = () => { io.disconnect(); root.querySelectorAll('video').forEach((v) => { v.pause(); v.removeAttribute('src'); v.load(); }); }; const q = ph.getBoundingClientRect(), g = el('div', { class: 'grow' }, el('img', { src: `${A}img/${k}.jpg`, alt: '' })), at = { left: q.left + 'px', top: q.top + 'px', width: q.width + 'px', height: q.height + 'px' }; Object.assign(g.style, at); document.body.append(g); root.classList.add('leaving');
    if (!still()) await g.animate([{ ...at, borderRadius: '12px' }, { left: 0, top: 0, width: '100vw', height: '100dvh', borderRadius: '0px' }], { duration: 680, easing: 'cubic-bezier(.65,0,.2,1)', fill: 'forwards' }).finished; quit(); onPick(k); setTimeout(() => g.remove(), 900);
  }
  return { pick: (k) => pick(k, grid.querySelector(`[data-k=${k}] .ph`)) };
}
