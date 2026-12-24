// 할 일·생각·일정·집중 기록은 모양이 비슷해서, 칸 정의와 검증 규칙만 다르게 두고 한 라우터로 처리한다.
const { Router } = require('express');
const { randomUUID } = require('crypto');
const db = require('../db');
const r = Router();

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const str = (max) => (v) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
const isDay = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const int = (a, b) => (v) => Number.isInteger(v) && v >= a && v <= b;
const KINDS = {
  todos: { cols: { text: str(120), done: (v) => typeof v === 'boolean', day: isDay }, order: 'created_at' },
  dumps: { cols: { text: str(1000), at: int(0, 9e15) }, order: 'at' },
  events: { cols: { text: str(80), day: isDay, time: (v) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v) }, order: 'day, time' },
  sessions: { cols: { day: isDay, minutes: int(1, 600), at: int(0, 9e15) }, order: 'at' },
};
const bad = () => Object.assign(new Error('bad request'), { status: 400 });

r.use(async (req, res, next) => {
  if (!db.ready()) return res.status(503).json({ error: '데이터베이스가 연결되지 않았어요.' });
  let id = req.cookies.guest;
  if (!UUID.test(id || '')) {
    id = randomUUID();
    res.cookie('guest', id, { httpOnly: true, sameSite: 'lax', secure: req.secure, maxAge: 365 * 864e5 });
  }
  await db.query('INSERT IGNORE INTO users (id) VALUES (?)', [id]);
  req.uid = id; next();
});

r.get('/state', async (req, res) => {
  const out = {};
  for (const [k, d] of Object.entries(KINDS)) out[k] = await db.query(`SELECT id, ${Object.keys(d.cols).join(', ')} FROM ${k} WHERE user_id = ? ORDER BY ${d.order}`, [req.uid]);
  out.todos.forEach((t) => { t.done = !!t.done; });
  const [u] = await db.query('SELECT settings FROM users WHERE id = ?', [req.uid]);
  out.settings = typeof u.settings === 'string' ? JSON.parse(u.settings) : u.settings || {};
  res.json(out);
});
r.put('/settings', async (req, res) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) throw bad();
  await db.query('UPDATE users SET settings = ? WHERE id = ?', [JSON.stringify(req.body), req.uid]);
  res.sendStatus(204);
});
r.param('kind', (req, res, next, k) => { if (!Object.hasOwn(KINDS, k)) return res.sendStatus(404); req.def = KINDS[k]; next(); });
r.post('/:kind', async (req, res) => {
  const b = req.body || {}, cols = Object.keys(req.def.cols);
  if (!UUID.test(b.id || '') || !cols.every((c) => req.def.cols[c](b[c]))) throw bad();
  await db.query(`INSERT INTO ${req.params.kind} (id, user_id, ${cols.join(', ')}) VALUES (?, ?${', ?'.repeat(cols.length)})`, [b.id, req.uid, ...cols.map((c) => b[c])]);
  res.status(201).json({ id: b.id });
});
r.patch('/:kind/:id', async (req, res) => {
  const b = req.body || {}, cols = Object.keys(b);
  if (!cols.length || !cols.every((c) => Object.hasOwn(req.def.cols, c) && req.def.cols[c](b[c]))) throw bad();
  await db.query(`UPDATE ${req.params.kind} SET ${cols.map((c) => `${c} = ?`).join(', ')} WHERE id = ? AND user_id = ?`, [...cols.map((c) => b[c]), req.params.id, req.uid]);
  res.sendStatus(204);
});
r.delete('/:kind/:id', async (req, res) => {
  await db.query(`DELETE FROM ${req.params.kind} WHERE id = ? AND user_id = ?`, [req.params.id, req.uid]);
  res.sendStatus(204);
});
module.exports = r;
