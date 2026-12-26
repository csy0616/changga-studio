// 창가 작업실 서버: Express + EJS + MySQL
require('dotenv').config({ quiet: true });
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const db = require('./db');
const api = require('./routes/api');

const app = express();
const vendor = (p) => express.static(path.join(__dirname, 'node_modules', p), { maxAge: '30d' });
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.disable('x-powered-by');
if (process.env.TRUST_PROXY) app.set('trust proxy', 1);
app.use(express.json({ limit: '128kb' }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/vendor/three', vendor('three'));
app.use('/vendor/bootstrap', vendor('bootstrap/dist'));

app.get('/', (req, res) => res.render('index', {
  api: db.ready(),
  base: { assets: '/', three: '/vendor/three', bootstrap: '/vendor/bootstrap' },
}));
app.use('/api', api);
app.use((req, res) => res.status(404).json({ error: '없는 주소예요.' }));
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  if (err.status !== 400) console.error(err);
  res.status(err.status || 500).json({ error: err.status === 400 ? '입력값을 확인해 주세요.' : '서버에서 처리하지 못했어요.' });
});

const port = process.env.PORT || 3000;
db.init().finally(() => app.listen(port, () => console.log(`http://localhost:${port} (${db.ready() ? 'MySQL 저장' : 'DB 없음: 브라우저에 저장'})`)));
