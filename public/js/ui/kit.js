// 창(window) 모양 패널 하나: 끌어서 옮기고 닫을 수 있다
import { el } from './panels.js';
export const ic = (d, f) => { const t = document.createElement('template'); t.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"${f ? ' class="fl"' : ''}><path d="${d}"/></svg>`; return t.content.firstChild; };
export function drag(box, bar) {
  let s = null; bar.addEventListener('pointerdown', (e) => { if (e.target.closest('button,input')) return; const r = box.getBoundingClientRect(); s = { x: e.clientX - r.left, y: e.clientY - r.top }; bar.setPointerCapture(e.pointerId); box.classList.add('drag'); box.style.zIndex = drag.z = (drag.z || 20) + 1; });
  bar.addEventListener('pointermove', (e) => { if (!s) return; box.style.left = Math.max(-box.offsetWidth * .6, Math.min(innerWidth - 60, e.clientX - s.x)) + 'px'; box.style.top = Math.max(0, Math.min(innerHeight - 40, e.clientY - s.y)) + 'px'; box.style.right = box.style.bottom = 'auto'; box.style.transform = 'none'; });
  const up = () => { s = null; box.classList.remove('drag'); }; bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up);
}
/** more: 닫기 버튼 앞에 놓을 버튼들 */
export function win(id, title, onClose, more = []) {
  const x = el('button', { type: 'button', class: 'wx', 'aria-label': `${title} 닫기` }, ic('M6.500 6.500l11 11M17.500 6.500l-11 11')), bar = el('div', { class: 'wbar' }, el('span', { text: title }), ...more, x), body = el('div', { class: 'wbody' }), box = el('section', { id, class: 'win', role: 'dialog', 'aria-label': title, tabindex: -1, hidden: true }, bar, body); document.body.append(box); drag(box, bar); let from;
  const w = { box, body, get open() { return !box.hidden; }, show() { from = document.activeElement; box.hidden = false; box.style.zIndex = drag.z = (drag.z || 20) + 1; box.focus({ preventScroll: true }); }, hide() { box.hidden = true; onClose?.(); from?.focus?.({ preventScroll: true }); }, toggle() { w.open ? w.hide() : w.show(); }, x }; x.onclick = () => w.hide(); box.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); w.hide(); } }); return w;
}
