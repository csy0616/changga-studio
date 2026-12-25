// 오른쪽 서랍 세 개: 캘린더, 할 일, 생각 덤프. 사용자 글은 모두 textContent로만 넣는다.
import { store, day } from '../store.js';
const $ = (s, r = document) => r.querySelector(s);
export const el = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'text') e.textContent = v; else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v); } e.append(...kids.filter(Boolean)); return e; };
const svg = (d) => { const t = document.createElement('template'); t.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`; return t.content.firstChild; };
const X = 'M6 6l12 12M18 6L6 18';

export function panels({ say, focusTodo }) {
  const drawer = (id) => bootstrap.Offcanvas.getOrCreateInstance('#' + id);
  const ids = ['calendar', 'todo', 'dump']; const open = (id) => { ids.forEach((i) => i !== id && drawer(i).hide()); drawer(id).toggle(); };
  document.querySelectorAll('[data-drawer]').forEach((b) => b.addEventListener('click', () => open(b.dataset.drawer)));

  // ── 할 일 ──
  const tb = $('#todo .offcanvas-body'); const tIn = el('input', { id: 'todoText', 'aria-label': '새 할 일', placeholder: '예: 영어 단어 30개', maxlength: 120, autocomplete: 'off' });
  const goal = el('div', { class: 'goal' }), tl = el('ul', { class: 'list' }), tn = el('p', { class: 'note' });
  tb.append(goal, el('form', { class: 'field', onsubmit: (e) => { e.preventDefault(); const v = tIn.value.trim(); if (!v) return; store.add('todos', { text: v, done: false, day: day() }); tIn.value = ''; } }, tIn, el('button', { class: 'pri', text: '추가' })), tn, tl);
  const drawTodo = () => {
    const today = day(), list = store.s.todos.filter((t) => t.day === today || !t.done), g = store.s.settings.goal || 100, m = store.minutes(today), cur = store.s.settings.now;
    const step = (d) => () => store.set({ goal: Math.max(10, Math.min(600, g + d)) });
    const bar = el('i'); bar.style.width = Math.min(100, m / g * 100) + '%';
    goal.replaceChildren(el('b', { text: `오늘 ${m}분 집중` }), el('div', { class: 'meter' }, bar), el('span', { class: 'step' }, el('button', { type: 'button', 'aria-label': '목표 10분 줄이기', text: '−', onclick: step(-10) }), el('span', { text: `목표 ${g}분` }), el('button', { type: 'button', 'aria-label': '목표 10분 늘리기', text: '+', onclick: step(10) })));
    tn.textContent = list.length ? '하나만 골라 ‘지금’을 누르면 노트북 화면에 떠요.' : '가장 작은 일 하나만 적어 보세요. 5분이면 끝나는 것도 좋아요.';
    tl.replaceChildren(...list.map((t) => el('li', { class: t.done ? 'done' : '' },
      el('input', { type: 'checkbox', checked: t.done, 'aria-label': `${t.text} 완료`, onchange: (e) => { store.patch('todos', t.id, { done: e.target.checked }); if (e.target.checked) { const left = store.s.todos.filter((x) => x.day === today && !x.done).length; if (left) say('하나 끝냈어요! 잘하고 있어요.', { cheer: true }); else document.dispatchEvent(new CustomEvent('changga:alldone')); if (cur === t.id) store.set({ now: null }); } } }),
      el('span', { text: t.text }), !t.done && el('button', { type: 'button', class: 'now', 'aria-pressed': String(cur === t.id), text: '지금', onclick: () => { store.set({ now: cur === t.id ? null : t.id }); focusTodo(); } }),
      el('button', { type: 'button', class: 'x', 'aria-label': `${t.text} 지우기`, onclick: () => store.del('todos', t.id) }, svg(X)))));
  };

  // ── 생각 덤프 ──
  const db = $('#dump .offcanvas-body'); const dIn = el('textarea', { id: 'dumpText', 'aria-label': '떠오른 생각', placeholder: '갑자기 떠오른 생각을 여기 내려놓으세요', maxlength: 1000 }); dIn.value = store.temp('draft') || ''; const dl = el('ul', { class: 'list' });
  const save = () => { const v = dIn.value.trim(); if (!v) return; store.add('dumps', { text: v, at: Date.now() }); dIn.value = ''; store.temp('draft', ''); drawer('dump').hide(); say('잘 맡아 둘게요. 다시 돌아가요.'); };
  dIn.addEventListener('input', () => store.temp('draft', dIn.value)); dIn.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); save(); } });
  db.append(el('form', { onsubmit: (e) => { e.preventDefault(); save(); } }, el('div', { class: 'field' }, dIn), el('button', { class: 'pri', text: '내려놓기' })), el('p', { class: 'note', text: 'Enter를 누르면 저장하고 바로 닫혀요. 정리는 쉬는 시간에 해요.' }), dl);
  $('#dump').addEventListener('shown.bs.offcanvas', () => dIn.focus()); $('#todo').addEventListener('shown.bs.offcanvas', () => tIn.focus());
  const drawDump = () => dl.replaceChildren(...[...store.s.dumps].reverse().map((d) => el('li', {}, el('span', { text: d.text }), el('button', { type: 'button', class: 'now', text: '할 일로', onclick: () => { store.add('todos', { text: d.text.slice(0, 120), done: false, day: day() }); store.del('dumps', d.id); } }), el('button', { type: 'button', class: 'x', 'aria-label': '이 생각 지우기', onclick: () => store.del('dumps', d.id) }, svg(X)))));

  // ── 캘린더 ──
  const cb = $('#calendar .offcanvas-body'); let cur = new Date(), sel = day(); cur.setDate(1); const head = el('div', { class: 'month' }), grid = el('div', { class: 'cal' }), dn = el('p', { class: 'note' }), cl = el('ul', { class: 'list' });
  const cIn = el('input', { id: 'evText', 'aria-label': '새 일정', placeholder: '일정 이름', maxlength: 80, autocomplete: 'off' }), cT = el('input', { id: 'evTime', type: 'time', 'aria-label': '시간', value: '09:00' });
  cb.append(head, grid, dn, el('form', { onsubmit: (e) => { e.preventDefault(); const v = cIn.value.trim(); if (!v) return; store.add('events', { text: v, day: sel, time: cT.value || '09:00' }); cIn.value = ''; } }, el('div', { class: 'field' }, cT, cIn), el('button', { class: 'pri', text: '일정 추가' })), el('div', { style: 'height:16px' }), cl);
  const drawCal = () => {
    const y = cur.getFullYear(), m = cur.getMonth(), move = (d) => () => { cur = new Date(y, m + d, 1); drawCal(); };
    head.replaceChildren(el('button', { type: 'button', 'aria-label': '이전 달', onclick: move(-1) }, svg('M14 6l-6 6 6 6')), el('span', { text: `${y}년 ${m + 1}월` }), el('button', { type: 'button', 'aria-label': '다음 달', onclick: move(1) }, svg('M10 6l6 6-6 6')));
    const cells = [...'일월화수목금토'].map((w) => el('span', { text: w })); for (let i = 0; i < new Date(y, m, 1).getDay(); i++) cells.push(el('i'));
    for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) { const k = day(new Date(y, m, d)), ev = store.s.events.some((e) => e.day === k), mn = store.minutes(k); const b = el('button', { type: 'button', text: d, class: `${k === day() ? 'today ' : ''}${ev ? 'ev' : ''}`, 'aria-pressed': String(k === sel), 'aria-label': `${m + 1}월 ${d}일${ev ? ', 일정 있음' : ''}${mn ? `, ${mn}분 집중` : ''}`, onclick: () => { sel = k; drawCal(); } }); b.style.setProperty('--f', Math.min(.5, mn / 240)); cells.push(b); }
    grid.replaceChildren(...cells); const [, mm, dd] = sel.split('-'), mn = store.minutes(sel), ev = store.s.events.filter((e) => e.day === sel).sort((a, b) => a.time.localeCompare(b.time));
    dn.textContent = `${+mm}월 ${+dd}일${mn ? `, ${mn}분 집중했어요` : ''}${ev.length ? '' : '. 아직 일정이 없어요'}`;
    cl.replaceChildren(...ev.map((e) => el('li', {}, el('b', { text: e.time }), el('span', { text: e.text }), el('button', { type: 'button', class: 'x', 'aria-label': `${e.text} 지우기`, onclick: () => store.del('events', e.id) }, svg(X)))));
  };
  const all = () => { drawTodo(); drawDump(); drawCal(); }; all();
  store.on((k) => { if (k === 'error') say('저장이 안 됐어요. 연결을 확인해 주세요.'); else all(); });
  return { open, drawer };
}
