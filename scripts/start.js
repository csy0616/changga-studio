// 더블클릭 실행용: 처음이면 설치하고, 빈 포트를 찾아 서버를 켠 뒤 브라우저를 연다.
const fs = require('fs'), net = require('net'), path = require('path');
const { spawnSync, spawn } = require('child_process');
const root = path.join(__dirname, '..'); process.chdir(root);

if (+process.versions.node.split('.')[0] < 20) { console.log(`Node.js 20 이상이 필요해요. 지금은 ${process.version} 이에요. https://nodejs.org 에서 새로 설치해 주세요.`); process.exit(1); }
const need = ['express', 'ejs', 'mysql2', 'three', 'bootstrap', 'dotenv', 'cookie-parser'];
if (!need.every((n) => fs.existsSync(path.join(root, 'node_modules', n, 'package.json')))) {
  console.log('처음 실행이라 필요한 파일을 내려받고 있어요. 잠시만 기다려 주세요.\n');
  const r = spawnSync('npm install --no-audit --no-fund', { shell: true, stdio: 'inherit' });
  if (r.status !== 0) { console.log('\n설치에 실패했어요. 인터넷 연결을 확인하고 다시 실행해 주세요.'); process.exit(1); }
}
const free = (p) => new Promise((ok) => { const s = net.createServer(); s.once('error', () => ok(false)); s.once('listening', () => s.close(() => ok(true))); s.listen(p); });
(async () => {
  let port = 3000; while (port < 3020 && !(await free(port))) port++;
  process.env.PORT = port; const url = `http://localhost:${port}`;
  require('../app.js');
  for (let i = 0; i < 60; i++) { try { if ((await fetch(url)).ok) break; } catch { /* 아직 켜지는 중 */ } await new Promise((r) => setTimeout(r, 250)); }
  console.log(`\n창가 작업실이 켜졌어요: ${url}\n이 창을 닫으면 꺼져요.`);
  if (process.platform === 'win32' && !process.env.NO_OPEN) spawn('cmd', ['/c', 'start', '', url], { stdio: 'ignore', detached: true });
})();
