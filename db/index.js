const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const LOST = ['ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', 'EAI_AGAIN'];
const nap = (ms) => new Promise((ok) => setTimeout(ok, ms));
let pool = null;

/** 없는 표만 만든다. DB는 이미 만들어져 있다고 보고 CREATE DATABASE와 USE는 건너뛴다 */
async function tables(p) {
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8').replace(/--.*$/gm, '');
  for (const q of sql.split(';').map((v) => v.trim()).filter((v) => /^CREATE TABLE/i.test(v))) await p.query(q);
}

module.exports = {
  ready: () => !!pool,
  async query(sql, args) {
    try { return (await pool.execute(sql, args))[0]; } catch (e) {
      if (!LOST.includes(e.code)) throw e; // DB가 잠들었다 깨는 동안 연결이 안 되면 한 번만 다시 시도한다
      await nap(1500); return (await pool.execute(sql, args))[0];
    }
  },
  // DB가 꺼져 있어도 화면은 뜨도록, 연결될 때까지는 브라우저 저장 모드로 동작한다
  async init(left = 5) {
    if (!process.env.DB_NAME) return;
    const p = mysql.createPool({ host: process.env.DB_HOST || '127.0.0.1', port: process.env.DB_PORT || 3306, user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME, charset: 'utf8mb4', connectionLimit: 8, dateStrings: true });
    try { await tables(p); pool = p; console.log('MySQL 연결됨'); } catch (e) {
      console.warn('MySQL 연결 실패:', e.code || e.message); await p.end().catch(() => {});
      if (left > 0 && LOST.includes(e.code)) setTimeout(() => this.init(left - 1), 4000).unref();
    }
  },
};
