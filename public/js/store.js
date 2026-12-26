// 저장소: 서버(MySQL)가 있으면 API로, 없으면 이 브라우저(localStorage)에 저장한다. 화면 코드는 차이를 모른다.
const KEY = 'changga:v1', API = !!window.CHANGGA?.api;
export const uid = () => crypto.randomUUID?.() ?? '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));
export const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const blank = () => ({ todos: [], dumps: [], events: [], sessions: [], settings: {} });
let s = blank(), local = {}; const subs = [];
try { local = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* 저장소가 막힌 환경 */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(API ? { timer: local.timer, draft: local.draft } : { ...local, ...s })); } catch { /* 무시 */ } };
const call = async (method, path, body) => { if (!API) return null; const r = await fetch('/api' + path, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) }); if (!r.ok) throw new Error(`${method} ${path} ${r.status}`); return r.status === 204 ? null : r.json(); };
const emit = (k) => { keep(); subs.forEach((f) => f(k)); };
const push = (p) => p.catch(() => subs.forEach((f) => f('error')));
export const store = {
  get s() { return s; }, on(f) { subs.push(f); },
  async load() { if (API) { try { s = { ...blank(), ...(await call('GET', '/state')) }; } catch { subs.forEach((f) => f('error')); } } else s = { ...blank(), ...Object.fromEntries(Object.keys(blank()).filter((k) => local[k]).map((k) => [k, local[k]])) }; },
  add(kind, o) { const v = { id: uid(), ...o }; s[kind].push(v); push(call('POST', '/' + kind, v)); emit(kind); return v; },
  patch(kind, id, o) { const v = s[kind].find((x) => x.id === id); if (!v) return; Object.assign(v, o); push(call('PATCH', `/${kind}/${id}`, o)); emit(kind); },
  del(kind, id) { s[kind] = s[kind].filter((x) => x.id !== id); push(call('DELETE', `/${kind}/${id}`)); emit(kind); },
  set(o) { Object.assign(s.settings, o); clearTimeout(this.w); this.w = setTimeout(() => push(call('PUT', '/settings', s.settings)), 500); emit('settings'); },
  /** 미뤄 둔 저장을 바로 끝낸다 (화면을 떠나기 전) */
  async flush() { clearTimeout(this.w); try { await call('PUT', '/settings', s.settings); } catch { /* 다음에 다시 저장된다 */ } },
  temp(k, v) { if (v === undefined) return local[k]; local[k] = v; keep(); },
  /** 지금 재고 있는 시간. 시계가 채운다 */
  live: () => ({ d: '', m: 0, n: 0 }),
  /** 집중한 분: 끝낸 기록에 지금 앉아 있는 시간까지 더한다 */
  minutes(d) { const v = this.live(); return s.sessions.filter((x) => !d || x.day === d).reduce((a, x) => a + x.minutes, 0) + (!d || v.d === d ? v.m : 0); },
  sits(d) { const v = this.live(); return s.sessions.filter((x) => x.day === d).length + (v.d === d ? v.n : 0); },
};
