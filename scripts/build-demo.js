// 서버 없이 열리는 정적 데모(dist/)를 만든다. 저장은 브라우저에 한다.
const ejs = require('ejs'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(root, 'dist'), v = (p) => require(path.join(root, 'node_modules', p, 'package.json')).version;
(async () => {
  fs.rmSync(out, { recursive: true, force: true }); fs.cpSync(path.join(root, 'public'), out, { recursive: true });
  const cdn = 'https://cdn.jsdelivr.net/npm/';
  const html = await ejs.renderFile(path.join(root, 'views/index.ejs'), { api: false, base: { assets: '', three: `${cdn}three@${v('three')}`, bootstrap: `${cdn}bootstrap@${v('bootstrap')}/dist` } });
  fs.writeFileSync(path.join(out, 'index.html'), html); console.log('dist/ 완성');
})();
