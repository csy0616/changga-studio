// 영수증을 사진(PNG)으로: 화면의 영수증과 같은 글꼴로 캔버스에 다시 그린다
export async function saveReceipt(n, d) {
  const G = '"Gowun Batang",serif'; await Promise.all([`400 15px ${G}`, `700 30px ${G}`, '42px Delafield'].map((f) => document.fonts.load(f, 'Aa0%창가작업실'))); const W = 380, P = 34, c = document.createElement('canvas'), x = c.getContext('2d'), K = 3;
  const wrap = (t, w) => { const o = []; let l = ''; for (const q of t.split(' ')) { const v = l ? l + ' ' + q : q; if (x.measureText(v).width > w && l) { o.push(l); l = q; } else l = v; } return [...o, l]; };
  const paint = (real) => {
    let y = 0; const T = (t, f, col, al = 'left', X = al === 'center' ? W / 2 : al === 'right' ? W - P : P) => { x.font = `${f} ${G}`; x.fillStyle = col; x.textAlign = al; if (real) x.fillText(t, X, y); };
    y = 66; T(n.title, '700 30px', '#1f1b18', 'center'); y += 30; T(n.at, '400 15px', '#3b352f', 'center'); y += 22; T(n.dt, '400 13px', '#7b736a', 'center'); y += 42;
    for (const [a, b, s] of n.rows) { const f = s ? '400 13.5px' : '400 15px', col = s ? '#7b736a' : '#2a2521'; if (!b) y += 6; T(a, f, col, 'left', P + (s ? 14 : 0)); T(b, f, col, 'right'); y += s ? 25 : 30; }
    y += 2; if (real) { x.fillStyle = '#2a2521'; x.fillRect(P, y, W - P * 2, 1); } y += 48; T(n.pc, '700 44px', '#1f1b18', 'right'); y -= 14; T('오늘 하루', '400 17px', '#2a2521'); y += 36; T(n.of, '400 13px', '#7b736a', 'right');
    if (real) { x.save(); x.translate(P + 58, y + 14); x.rotate(-.12); x.fillStyle = x.strokeStyle = '#d8406f'; x.font = `400 16px ${G}`; x.textAlign = 'center'; x.fillText(n.word, 0, 5.5); x.lineWidth = 1.4; x.beginPath(); x.roundRect(-54, -18, 108, 36, 18); x.stroke(); x.restore(); }
    y += 74; x.font = `400 15px ${G}`; for (const l of wrap(n.ko, W - P * 2)) { T(l, '400 15px', '#2a2521'); y += 27; } y += 24; if (real) { x.font = '42px Delafield'; x.fillStyle = '#2a2521'; x.textAlign = 'right'; x.fillText(n.by, W - P, y); } y += 30;
    if (real) { x.fillStyle = '#2a2521'; let X = P + 36, k = n.s >>> 0; while (X < W - P - 36) { const w = 1 + k % 3; x.fillRect(X, y, w, 34); X += w + 1.5 + (k >> 3) % 4; k = (k * 1103515245 + 12345) >>> 0; } } y += 34 + 34; return y;
  };
  c.width = 10; c.height = 10; const H = Math.ceil(paint(false)); c.width = W * K; c.height = H * K; x.scale(K, K); const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#f1ede4'); g.addColorStop(.09, '#fffdf8'); g.addColorStop(.9, '#fffdf8'); g.addColorStop(1, '#efeae0'); x.fillStyle = g;
  x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(W, H - 6); for (let i = W; i > 0; i -= 11) { x.lineTo(i - 5.5, H); x.lineTo(i - 11, H - 6); } x.closePath(); x.fill(); paint(true);
  const b = await new Promise((ok, no) => c.toBlob((v) => (v ? ok(v) : no(new Error('blob'))), 'image/png')), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `창가작업실_${d}.png`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); return b;
}
