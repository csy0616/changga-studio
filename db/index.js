const mysql = require('mysql2/promise');
let pool = null;
module.exports = {
  ready: () => !!pool,
  query: async (sql, args) => (await pool.execute(sql, args))[0],
  // DB가 꺼져 있어도 화면은 뜨도록, 실패하면 브라우저 저장 모드로 동작한다
  async init() {
    if (!process.env.DB_NAME) return;
    const p = mysql.createPool({ host: process.env.DB_HOST || '127.0.0.1', port: process.env.DB_PORT || 3306, user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME, charset: 'utf8mb4', connectionLimit: 8, dateStrings: true });
    try { await p.query('SELECT 1 FROM users LIMIT 1'); pool = p; } catch (e) { console.warn('MySQL 연결 실패:', e.message); await p.end(); }
  },
};
