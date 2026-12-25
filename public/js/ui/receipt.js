// 영수증을 사진(PNG)으로: 화면의 영수증과 같은 글꼴로 캔버스에 다시 그린다
export async function saveReceipt(n, d) {
  await Promise.all(['62px Delafield', '13px HomemadeApple', '18px NanumPen', '19px Nothing'].map((f) => document.fonts.load(f, 'Aa가'))); const W = 380, P = 34, c = document.createElement('canvas'), x = c.getContext('2d'), K = 3;
  const wrap = (t, w) => { const o = []; let l = ''; for (const q of t.split(' ')) { const v = l ? l + ' ' + q : q; if (x.measureText(v).width > w && l) { o.push(l); l = q; } else l = v; } return [...o, l]; };
  const paint = (real) => {
    let y = 0; const T = (t, px, f, col, al = 'left', X = al === 'center' ? W / 2 : al === 'right' ? W - P : P) => { x.font = f; x.fillStyle = col; x.textAlign = al; if (real) x.fillText(t, X, y); void px; };
    y = 78; T(n.title, 0, '62px Delafield', '#1c1a17', 'center'); y += 34; T(n.at, 0, '14px HomemadeApple', '#25231f', 'center'); y += 24; T(n.dt, 0, '11.5px HomemadeApple', '#5d5850', 'center'); y += 40;
    for (const [a, b, s] of n.rows) { const f = `${s ? 12 : 14}px HomemadeApple,NanumPen`; x.font = f; const wa = x.measureText(a).width, wb = x.measureText(b).width; T(a, 0, f, s ? '#6b655b' : '#25231f', 'left', P + (s ? 12 : 0)); T(b, 0, f, s ? '#6b655b' : '#25231f', 'right'); if (real) { x.strokeStyle = 'rgba(40,36,30,.28)'; x.lineWidth = 1; x.setLineDash([1, 4]); x.beginPath(); x.moveTo(P + (s ? 12 : 0) + wa + 8, y - 3); x.lineTo(W - P - wb - 8, y - 3); x.stroke(); x.setLineDash([]); } y += s ? 25 : 29; }
    y += 34; T('Total', 0, '16px HomemadeApple', '#25231f'); T(n.pc, 0, '42px HomemadeApple', '#1c1a17', 'right'); y += 24; T(n.of, 0, '12px HomemadeApple', '#5d5850', 'right');
    if (real) { x.save(); x.translate(P + 62, y + 8); x.rotate(-.16); x.fillStyle = x.strokeStyle = '#e0457d'; x.font = '19px Nothing'; x.textAlign = 'center'; x.fillText(n.word, 0, 6); x.lineWidth = 1.6; x.beginPath(); x.ellipse(0, 0, Math.max(58, x.measureText(n.word).width / 2 + 18), 22, 0, .3, 6.2); x.stroke(); x.restore(); }
    y += 62; x.font = '13.5px HomemadeApple'; wrap('P.S. ' + n.en, W - P * 2).forEach((l, i) => { T(l, 0, '13.5px HomemadeApple', '#25231f'); if (!i) T('P.S.', 0, '13.5px HomemadeApple', '#e0457d'); y += 26; });
    y += 6; x.font = '19px NanumPen'; for (const l of wrap(n.ko, W - P * 2)) { T(l, 0, '19px NanumPen', '#6b655b'); y += 23; } y += 26; T(n.by, 0, '42px Delafield', '#25231f', 'right'); y += 30;
    if (real) { x.fillStyle = '#25231f'; let X = P + 36, k = n.s >>> 0; while (X < W - P - 36) { const w = 1 + k % 3; x.fillRect(X, y, w, 34); X += w + 1.5 + (k >> 3) % 4; k = (k * 1103515245 + 12345) >>> 0; } } y += 34 + 34; return y;
  };
  c.width = 10; c.height = 10; const H = Math.ceil(paint(false)); c.width = W * K; c.height = H * K; x.scale(K, K); const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#f1ede4'); g.addColorStop(.09, '#fffdf8'); g.addColorStop(.9, '#fffdf8'); g.addColorStop(1, '#efeae0'); x.fillStyle = g;
  x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(W, H - 6); for (let i = W; i > 0; i -= 11) { x.lineTo(i - 5.5, H); x.lineTo(i - 11, H - 6); } x.closePath(); x.fill(); paint(true);
  const b = await new Promise((ok, no) => c.toBlob((v) => (v ? ok(v) : no(new Error('blob'))), 'image/png')), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `창가작업실_${d}.png`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); return b;
}
