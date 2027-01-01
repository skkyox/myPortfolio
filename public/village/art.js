// Pixel art du village : tout est dessiné ici, au pixel, sans image externe.
const TILE = 16;
const INK = '#1b1a20';
const PAL = {
  wood: ['#3f2619', '#6b4428', '#8a5a34', '#b07a45'],
  plaster: ['#b79c6c', '#d8c396', '#eddfb9', '#f8efd2'],
  stone: ['#55525e', '#777480', '#918f99', '#b3b2b8'],
  gold: ['#9a6510', '#d39a12', '#f0c419', '#ffe27a'],
  slate: ['#232128', '#34323c', '#474551', '#686673'],
  red: ['#6e2b1d', '#9a4327', '#bd5d33', '#db8550'],
  blue: ['#25375a', '#3a5484', '#5375a8', '#86a5cc'],
  teal: ['#1f4a4c', '#2f6f6c', '#4a9688', '#83c3a8'],
  plum: ['#40264a', '#66406f', '#8c5d93', '#b98dba'],
  autumn: ['#8a4d14', '#c47a1a', '#ecaa2a', '#ffd766'],
  rust: ['#6f2c16', '#a8481f', '#d76e2c', '#f2a057'],
  leaf: ['#27452c', '#3c6636', '#5b8a3f', '#8fb553'],
  pine: ['#1d3a30', '#2b5440', '#3f7350', '#6b9a62'],
};

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
class Pix {
  constructor(w, h) { this.c = canvas(w, h); this.g = this.c.getContext('2d', { willReadFrequently: true }); this.w = w; this.h = h; }
  r(x, y, w, h, col) { this.g.fillStyle = col; this.g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); return this; }
  p(x, y, col) { return this.r(x, y, 1, 1, col); }
  clear(x, y, w = 1, h = 1) { this.g.clearRect(x, y, w, h); return this; }
  // Contour automatique autour des pixels opaques.
  outline(col = INK, diag = false) {
    const { w, h } = this, im = this.g.getImageData(0, 0, w, h), d = im.data, on = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) on[i] = d[i * 4 + 3] > 0;
    const at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && on[y * w + x];
    this.g.fillStyle = col;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (at(x, y)) continue;
      if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1) || (diag && (at(x - 1, y - 1) || at(x + 1, y - 1) || at(x - 1, y + 1) || at(x + 1, y + 1)))) this.g.fillRect(x, y, 1, 1);
    }
    return this;
  }
  blit(o, x, y) { this.g.drawImage(o.c || o, x, y); return this; }
}

/* ---------- Morceaux de bâtiments ---------- */
const Parts = {
  plaster(p, x, y, w, h, seed = 1, beams = true) {
    const R = rng(seed), P = PAL.plaster, W = PAL.wood;
    p.r(x, y, w, h, P[2]);
    for (let i = 0; i < w * h / 26; i++) p.r(x + R() * (w - 3), y + R() * (h - 1), 1 + R() * 3, 1, R() < 0.5 ? P[3] : P[1]);
    p.r(x + w - 4, y, 4, h, P[1]);
    if (beams) {
      const beam = (bx, by, bw, bh) => { p.r(bx, by, bw, bh, W[1]); if (bw > bh) p.r(bx, by, bw, 1, W[2]); else p.r(bx, by, 1, bh, W[2]); };
      beam(x, y, 3, h); beam(x + w - 3, y, 3, h); beam(x, y + h - 3, w, 3); beam(x, y, w, 3);
    }
  },
  stone(p, x, y, w, h, seed = 2) {
    const R = rng(seed), S = PAL.stone;
    p.r(x, y, w, h, S[1]);
    for (let j = 0, k = 0; j < h; j += 5, k++) {
      for (let i = k % 2 ? -4 : 0; i < w; i += 9) {
        const c = R(), x0 = Math.max(0, i), x1 = Math.min(w, i + 8);
        if (x1 <= x0) continue;
        const hh = Math.min(4, h - j);
        p.r(x + x0, y + j, x1 - x0, hh, c < 0.2 ? S[3] : c < 0.72 ? S[2] : '#84818c');
        p.r(x + x0, y + j, x1 - x0, 1, S[3]);
        if (hh > 3) p.r(x + x0, y + j + 3, x1 - x0, 1, S[1]);
      }
    }
    for (let j = 4; j < h; j += 5) p.r(x, y + j, w, 1, S[0]);
    p.r(x + w - 3, y, 3, h, 'rgba(40,36,60,.28)');
  },
  // Pan de toit vu de face, en tuiles.
  roof(p, x, y, w, h, pal, inset = 6, seed = 3) {
    const R = rng(seed), C = PAL[pal];
    for (let j = 0; j < h; j++) {
      const ins = Math.round(inset * (1 - j / h)), row = Math.floor(j / 5), k = j % 5;
      p.r(x + ins, y + j, w - ins * 2, 1, k === 0 ? C[3] : k === 4 ? C[0] : k === 3 ? C[1] : C[2]);
      for (let i = (row % 2) * 4; i < w; i += 8) if (i > ins && i < w - ins && k > 0) p.p(x + i, y + j, C[1]);
    }
    for (let n = 0; n < w * h / 60; n++) {
      const row = Math.floor(R() * Math.floor(h / 5)), i = (row % 2) * 4 + 8 * Math.floor(R() * w / 8);
      if (i > inset + 2 && i < w - inset - 9) p.r(x + i + 1, y + row * 5 + 1, 7, 2, R() < 0.5 ? C[1] : C[3]);
    }
    p.r(x + inset, y - 2, w - inset * 2, 3, C[1]); p.r(x + inset, y - 2, w - inset * 2, 1, C[3]);
    for (let j = 0; j < h; j++) { const ins = Math.round(inset * (1 - j / h)); p.r(x + w - ins - 4, y + j, 4, 1, 'rgba(30,18,40,.25)'); p.p(x + ins, y + j, C[3]); }
  },
  // Pignon à colombages, vu de face.
  gable(p, cx, y, w, h, pal, seed = 4) {
    const C = PAL[pal], P = PAL.plaster, W = PAL.wood, R = rng(seed);
    for (let j = 0; j < h; j++) {
      const hw = Math.round((j + 1) * (w / 2) / h);
      p.r(cx - hw, y + j, hw * 2, 1, P[2]);
      if (R() < 0.5) p.r(cx - hw + R() * hw, y + j, 3, 1, P[1]);
    }
    p.r(cx - 1, y + 6, 3, h - 6, W[1]); p.r(cx - 1, y + 6, 1, h - 6, W[2]);
    p.r(cx - w / 2 + 6, y + h - 3, w - 12, 3, W[1]); p.r(cx - w / 2 + 6, y + h - 3, w - 12, 1, W[2]);
    for (let j = 0; j < h + 3; j++) {
      const hw = Math.round((j + 1) * (w / 2) / h);
      for (const s of [-1, 1]) {
        const ex = s < 0 ? cx - hw - 2 : cx + hw - 4;
        const k = j % 4;
        p.r(ex, y + j, 6, 1, k === 3 ? C[0] : s < 0 ? C[3] : C[2]);
        p.r(ex + (s < 0 ? 2 : 0), y + j, 4, 1, k === 3 ? C[0] : s < 0 ? C[2] : C[1]);
      }
    }
    p.r(cx - 3, y - 2, 6, 3, C[2]); p.r(cx - 3, y - 2, 6, 1, C[3]);
  },
  window(p, x, y, w = 9, h = 10, lit = true) {
    const W = PAL.wood;
    p.r(x - 1, y - 1, w + 2, h + 2, W[0]); p.r(x, y, w, h, lit ? '#ffcf4a' : '#4b6a86');
    p.r(x, y, w, 3, lit ? '#ffeaa0' : '#7fa4b8'); p.r(x, y + h - 2, w, 2, lit ? '#e79b28' : '#3b5570');
    p.r(x + (w >> 1), y, 1, h, W[0]); p.r(x, y + (h >> 1), w, 1, W[0]);
    p.r(x - 2, y + h + 1, w + 4, 2, W[2]); p.r(x - 2, y + h + 2, w + 4, 1, W[0]);
  },
  shutters(p, x, y, h, col) { const C = PAL[col]; for (const dx of [-5, 10]) { p.r(x + dx, y - 1, 4, h + 2, C[1]); p.r(x + dx, y - 1, 1, h + 2, C[3]); p.r(x + dx, y + 3, 4, 1, C[0]); p.r(x + dx, y + h - 3, 4, 1, C[0]); } },
  flowers(p, x, y, w, seed = 9) { const R = rng(seed); p.r(x, y, w, 3, PAL.wood[1]); for (let i = 0; i < w; i += 2) { p.p(x + i, y - 1, PAL.leaf[2]); p.p(x + i + 1, y - 1, PAL.leaf[1]); p.p(x + i + (R() * 2 | 0), y - 2, ['#f0c419', '#e2633b', '#f4efe0'][R() * 3 | 0]); } },
  door(p, x, y, w = 12, h = 18, col = 'wood') {
    const W = PAL[col]; x -= 1; w += 2; y -= 4; h += 4;
    p.r(x - 2, y + 3, w + 4, h - 3, PAL.stone[0]); p.r(x, y - 1, w, 4, PAL.stone[0]); p.r(x - 1, y + 1, w + 2, 2, PAL.stone[0]);
    p.r(x, y + 3, w, h - 3, W[1]); p.r(x + 1, y + 1, w - 2, 2, W[1]); p.r(x + 2, y, w - 4, 1, W[1]);
    for (let i = 2; i < w; i += 3) p.r(x + i, y + 1, 1, h - 1, W[0]);
    p.r(x, y + 6, w, 1, '#2a2833'); p.r(x, y + h - 5, w, 1, '#2a2833'); p.r(x + w - 3, y + 10, 1, 2, '#f0c419');
    p.r(x - 2, y + h, w + 4, 2, PAL.stone[3]); p.r(x - 2, y + h + 1, w + 4, 1, PAL.stone[1]);
  },
  chimney(p, x, y, h) { Parts.stone(p, x, y, 9, h, 7); p.r(x - 1, y - 2, 11, 3, PAL.stone[3]); p.r(x - 1, y, 11, 1, PAL.stone[0]); p.r(x + 2, y - 2, 5, 1, INK); },
  lantern(p, x, y) { p.r(x, y - 3, 1, 3, INK); p.r(x - 2, y, 5, 6, INK); p.r(x - 1, y + 1, 3, 4, '#ffd34d'); p.p(x, y + 2, '#fff6cf'); },
  sign(p, x, y, draw) { p.r(x - 1, y - 3, 17, 2, PAL.wood[0]); p.r(x + 2, y - 1, 1, 2, INK); p.r(x + 12, y - 1, 1, 2, INK); p.r(x, y + 1, 15, 12, PAL.wood[0]); p.r(x + 1, y + 2, 13, 10, PAL.wood[3]); p.r(x + 1, y + 11, 13, 1, PAL.wood[1]); draw(x + 1, y + 2); },
  banner(p, x, y, w, h, mark) {
    const G = PAL.gold; p.r(x - 1, y - 2, w + 2, 2, PAL.wood[0]);
    for (let j = 0; j < h; j++) { const cut = Math.max(0, j - (h - 5)); const half = (w >> 1) + 1 - cut; p.r(x, y + j, cut ? half : w, 1, G[2]); if (cut) p.r(x + w - half, y + j, half, 1, G[2]); p.r(x + w - 2, y + j, 2, 1, G[1]); }
    p.r(x, y + 2, w, 1, INK); if (mark) mark(x, y);
  },
  awning(p, x, y, w, h, a, b) {
    for (let i = 0; i < w; i++) { const s = Math.floor(i / 6) % 2, c = s ? b : a; p.r(x + i, y, 1, h, c[2]); p.r(x + i, y, 1, 2, c[3]); p.r(x + i, y + h - 4, 1, 3, c[1]); const scal = i % 6; if (scal > 0 && scal < 5) p.r(x + i, y + h, 1, 2, c[1]); }
  },
};
const finish = (p) => p.outline(INK).c;
const WHITE = ['#8f8672', '#cfc6ae', '#efe8d4', '#fffaf0'];

/* ---------- Bâtiments ---------- */
const Build = {
  ecole() {
    const p = new Pix(108, 122);
    Parts.stone(p, 74, 44, 26, 76, 5);                       // clocher
    for (let j = 0; j < 30; j++) { const hw = Math.round(j * 16 / 30) + 1; p.r(87 - hw, 14 + j, hw * 2, 1, PAL.blue[j % 5 === 4 ? 0 : j % 5 === 0 ? 3 : 2]); p.r(87 + hw - Math.ceil(hw / 2), 14 + j, Math.ceil(hw / 2), 1, PAL.blue[j % 5 === 4 ? 0 : 1]); }
    p.r(87, 4, 1, 10, PAL.gold[1]); p.r(82, 7, 9, 2, PAL.gold[2]); p.r(91, 6, 2, 4, PAL.gold[2]); p.r(81, 6, 2, 4, PAL.gold[3]);
    p.r(81, 50, 12, 15, INK); p.r(82, 49, 10, 1, INK); p.r(84, 54, 6, 7, PAL.gold[2]); p.r(83, 60, 8, 2, PAL.gold[1]); p.r(84, 54, 2, 5, PAL.gold[3]); p.r(86, 62, 2, 2, PAL.gold[0]);
    Parts.stone(p, 6, 72, 70, 48, 6);
    Parts.roof(p, 2, 40, 78, 34, 'blue', 9, 11);
    Parts.gable(p, 28, 46, 42, 30, 'blue', 12);
    p.r(20, 64, 17, 12, PAL.stone[0]); for (let i = 0; i < 2; i++) { p.r(21 + i * 8, 65, 7, 10, ['#e2633b', '#4f8fb0'][i]); p.r(21 + i * 8, 68, 7, 3, '#ffd34d'); p.r(23 + i * 8, 65, 2, 10, '#ffeaa0'); }
    Parts.door(p, 22, 100, 13, 18); Parts.window(p, 48, 86); Parts.window(p, 62, 86); Parts.window(p, 83, 88, 9, 12);
    Parts.sign(p, 4, 84, (x, y) => { p.r(x + 1, y + 2, 5, 6, '#f7f0da'); p.r(x + 7, y + 2, 5, 6, '#f7f0da'); p.r(x + 6, y + 2, 1, 7, '#9a4327'); p.r(x + 2, y + 4, 3, 1, '#777480'); p.r(x + 8, y + 4, 3, 1, '#777480'); });
    return finish(p);
  },
  atelier() {
    const p = new Pix(126, 104);
    const cols = ['red', 'teal', 'gold'];
    cols.forEach((c, i) => {
      const x = 4 + i * 40;
      Parts.plaster(p, x, 58, 38, 44, 20 + i);
      Parts.gable(p, x + 19, 22 + (i === 1 ? -8 : 0), 42, 38 + (i === 1 ? 8 : 0), c, 30 + i);
      Parts.window(p, x + 15, 42 - (i === 1 ? 4 : 0), 9, 9);
    });
    Parts.door(p, 12, 83, 12, 18); Parts.door(p, 97, 83, 12, 18);
    p.r(50, 66, 28, 36, PAL.wood[0]); p.r(52, 68, 24, 34, '#2a2128');                       // grand établi ouvert
    p.r(52, 88, 24, 3, PAL.wood[3]); p.r(53, 91, 2, 10, PAL.wood[2]); p.r(73, 91, 2, 10, PAL.wood[2]);
    p.r(55, 72, 1, 8, '#b3b2b8'); p.r(54, 72, 3, 2, PAL.wood[2]); p.r(61, 71, 6, 2, '#b3b2b8'); p.r(63, 73, 2, 7, PAL.wood[2]); p.r(71, 71, 2, 9, '#b3b2b8');
    p.r(56, 84, 7, 4, '#f0c419'); p.r(66, 85, 6, 3, '#4a9688');
    Parts.window(p, 30, 70, 8, 10); Parts.window(p, 88, 70, 6, 10); Parts.lantern(p, 46, 68); Parts.lantern(p, 81, 68);
    return finish(p);
  },
  echoppe() {
    const p = new Pix(90, 96);
    Parts.chimney(p, 66, 8, 22);
    Parts.plaster(p, 7, 48, 76, 46, 41);
    Parts.roof(p, 2, 18, 86, 34, 'red', 8, 42);
    Parts.gable(p, 24, 22, 34, 26, 'red', 43); Parts.window(p, 20, 36, 8, 8);
    Parts.awning(p, 32, 58, 48, 11, PAL.gold, PAL.slate);
    p.r(35, 71, 42, 13, '#33262a'); p.r(33, 84, 46, 3, PAL.wood[3]); p.r(34, 87, 44, 6, PAL.wood[1]); for (let i = 36; i < 78; i += 7) p.r(i, 87, 1, 6, PAL.wood[0]);
    [[38, '#e2633b'], [45, '#f0c419'], [52, '#4a9688'], [60, '#b98dba'], [68, '#efe8d4']].forEach(([x, c]) => { p.r(x, 78, 5, 6, c); p.r(x, 78, 5, 1, '#fff6cf'); });
    Parts.door(p, 14, 75, 12, 18);
    return finish(p);
  },
  tour() {
    const p = new Pix(74, 168);
    Parts.stone(p, 13, 62, 48, 104, 51);
    for (let j = 62; j < 166; j++) { p.r(13, j, 2, 1, 'rgba(255,255,255,.16)'); p.r(51, j, 10, 1, 'rgba(30,24,50,.26)'); p.r(56, j, 5, 1, 'rgba(30,24,50,.22)'); }
    p.r(8, 54, 58, 9, PAL.wood[1]); p.r(8, 54, 58, 2, PAL.wood[3]); p.r(8, 61, 58, 2, PAL.wood[0]); for (let i = 10; i < 66; i += 7) p.r(i, 56, 1, 5, PAL.wood[0]);
    Parts.stone(p, 12, 38, 50, 17, 52);
    for (let i = 0; i < 4; i++) { const x = 16 + i * 11; p.r(x, 41, 8, 11, INK); p.r(x + 1, 40, 6, 1, INK); }
    const bird = (x, y, f) => { p.r(x, y, 5, 3, '#e9e6ec'); p.r(x + (f ? 4 : -1), y - 2, 2, 3, '#e9e6ec'); p.r(x + 1, y + 1, 3, 2, '#a7a4b4'); p.p(x + (f ? 6 : -2), y - 1, '#f0c419'); };
    bird(18, 48, 1); bird(41, 48, 0);
    for (let j = 0; j < 34; j++) { const hw = Math.round(j * 32 / 34) + 1, k = j % 5; p.r(37 - hw, 6 + j, hw * 2, 1, PAL.slate[k === 4 ? 0 : k === 0 ? 3 : 2]); p.r(37 + Math.round(hw * 0.25), 6 + j, hw - Math.round(hw * 0.25), 1, PAL.slate[k === 4 ? 0 : 1]); }
    Parts.window(p, 32, 74, 9, 13); Parts.window(p, 32, 104, 9, 13);
    Parts.banner(p, 17, 84, 11, 30, (x, y) => { p.r(x + 2, y + 8, 7, 5, INK); p.r(x + 3, y + 9, 5, 1, PAL.gold[3]); p.p(x + 5, y + 10, PAL.gold[2]); p.p(x + 4, y + 9, INK); p.p(x + 6, y + 9, INK); });
    Parts.door(p, 30, 146, 14, 19); Parts.lantern(p, 25, 140); Parts.lantern(p, 49, 140);
    return finish(p);
  },
  guilde() {
    const p = new Pix(164, 144);
    for (const x of [6, 126]) {                                                            // tourelles
      Parts.stone(p, x, 46, 32, 96, x);
      for (let j = 0; j < 34; j++) { const hw = Math.round(j * 21 / 34) + 1, k = j % 5, cx = x + 16; p.r(cx - hw, 14 + j, hw * 2, 1, PAL.gold[k === 4 ? 0 : k === 0 ? 3 : 2]); p.r(cx + Math.round(hw * 0.2), 14 + j, hw - Math.round(hw * 0.2), 1, PAL.gold[k === 4 ? 0 : 1]); }
      Parts.window(p, x + 12, 58, 8, 13);
    }
    Parts.stone(p, 36, 82, 92, 60, 61);
    Parts.roof(p, 32, 34, 100, 50, 'slate', 10, 62);
    Parts.gable(p, 82, 40, 60, 46, 'slate', 63);
    p.r(72, 62, 20, 20, INK); p.r(74, 60, 16, 24, INK); p.r(74, 62, 16, 20, PAL.gold[2]); p.r(74, 62, 16, 5, PAL.gold[3]);      // blason D
    p.r(77, 65, 4, 14, INK); p.r(81, 65, 4, 3, INK); p.r(81, 76, 4, 3, INK); p.r(84, 67, 3, 10, INK);
    Parts.banner(p, 42, 90, 13, 36, (x, y) => p.r(x + 4, y + 9, 5, 10, INK)); Parts.banner(p, 109, 90, 13, 36, (x, y) => p.r(x + 4, y + 9, 5, 10, INK));
    Parts.banner(p, 16, 78, 11, 34); Parts.banner(p, 136, 78, 11, 34);
    p.r(66, 102, 32, 40, PAL.stone[0]); p.r(69, 99, 26, 4, PAL.stone[0]); p.r(68, 106, 28, 36, PAL.wood[1]); p.r(71, 102, 22, 4, PAL.wood[1]);
    for (let i = 72; i < 96; i += 4) p.r(i, 103, 1, 39, PAL.wood[0]); p.r(81, 102, 2, 40, INK); p.r(68, 112, 28, 2, INK); p.r(68, 132, 28, 2, INK); p.r(78, 122, 2, 3, PAL.gold[2]); p.r(84, 122, 2, 3, PAL.gold[2]);
    Parts.lantern(p, 61, 104); Parts.lantern(p, 102, 104);
    return finish(p);
  },
  forge() {
    const p = new Pix(108, 102);
    Parts.chimney(p, 78, 6, 40); p.r(76, 30, 13, 16, PAL.stone[1]);
    Parts.stone(p, 6, 54, 96, 46, 71);
    Parts.roof(p, 2, 24, 104, 34, 'slate', 9, 72);
    p.r(44, 62, 50, 38, INK); p.r(46, 64, 46, 36, '#2b1c20');                              // foyer
    p.r(58, 76, 24, 24, PAL.stone[0]); p.r(60, 80, 20, 16, '#7a2415'); p.r(62, 84, 16, 12, '#e2571e'); p.r(65, 88, 10, 8, '#ffb02e'); p.r(67, 91, 6, 5, '#fff0a8');
    p.r(56, 74, 28, 3, PAL.stone[2]); p.r(48, 66, 1, 12, '#b3b2b8'); p.r(47, 76, 3, 2, PAL.wood[3]); p.r(52, 66, 2, 9, PAL.wood[3]); p.r(50, 66, 6, 3, '#918f99'); p.r(86, 66, 1, 12, '#b3b2b8'); p.r(84, 77, 5, 1, PAL.gold[2]);
    Parts.door(p, 16, 80, 13, 18); Parts.window(p, 17, 62, 10, 9);
    Parts.sign(p, 30, 66, (x, y) => { p.r(x + 2, y + 3, 9, 3, INK); p.r(x + 4, y + 6, 5, 2, INK); p.r(x + 3, y + 8, 7, 1, INK); });
    return finish(p);
  },
  taverne() {
    const p = new Pix(128, 112);
    Parts.chimney(p, 94, 6, 24);
    Parts.stone(p, 6, 92, 116, 18, 81); Parts.plaster(p, 6, 56, 116, 38, 82);
    Parts.roof(p, 2, 20, 124, 40, 'gold', 10, 83);
    Parts.gable(p, 64, 20, 48, 38, 'gold', 84);
    p.r(53, 40, 22, 15, INK); p.r(55, 42, 18, 11, '#fffaf0');                               // enseigne : bol de ramen
    p.r(58, 47, 12, 2, INK); p.r(59, 49, 10, 3, '#bd5d33'); p.r(59, 45, 10, 2, '#f0c419'); p.r(61, 44, 2, 1, '#f0c419'); p.r(65, 42, 1, 4, INK); p.r(67, 42, 1, 4, INK);
    p.r(50, 78, 28, 32, PAL.wood[0]); p.r(52, 80, 24, 30, '#3a2420'); p.r(52, 100, 24, 10, '#5a3526');
    for (let i = 0; i < 4; i++) { const x = 52 + i * 6; p.r(x, 80, 5, 11 + (i % 2), '#232128'); p.r(x, 80, 5, 1, '#474551'); p.p(x + 2, 85, '#f0c419'); p.p(x + 2, 86, '#f0c419'); }
    Parts.window(p, 16, 70, 10, 12); Parts.window(p, 34, 70, 8, 12); Parts.window(p, 86, 70, 8, 12); Parts.window(p, 102, 70, 10, 12);
    Parts.flowers(p, 13, 86, 16, 3); Parts.flowers(p, 99, 86, 16, 4);
    for (const x of [46, 81]) { p.r(x - 3, 70, 7, 10, '#d3472b'); p.r(x - 3, 70, 7, 1, INK); p.r(x - 3, 79, 7, 1, INK); p.r(x - 1, 72, 2, 6, '#ff9a5c'); p.r(x, 80, 1, 3, '#f0c419'); }
    return finish(p);
  },
  etal(a, b, goods) {
    const p = new Pix(54, 54);
    p.r(5, 14, 2, 38, PAL.wood[1]); p.r(47, 14, 2, 38, PAL.wood[0]);
    p.r(4, 36, 46, 4, PAL.wood[3]); p.r(4, 39, 46, 1, PAL.wood[1]); p.r(5, 40, 44, 12, PAL.wood[2]);
    for (let i = 5; i < 49; i += 6) p.r(i, 40, 1, 12, PAL.wood[0]); p.r(5, 50, 44, 2, PAL.wood[1]);
    Parts.awning(p, 2, 3, 50, 14, PAL[a] || WHITE, b === 'white' ? WHITE : PAL[b]);
    goods(p);
    return finish(p);
  },
  porte() {
    const p = new Pix(150, 96);
    Parts.stone(p, 34, 34, 82, 60, 91); p.clear(51, 54, 48, 40); p.clear(54, 50, 42, 4); p.clear(59, 47, 32, 3);
    for (let i = 0; i < 9; i++) Parts.stone(p, 36 + i * 9, 27, 6, 8, 100 + i);
    for (let i = 0; i < 48; i += 1) { }
    for (const x of [6, 106]) {
      Parts.stone(p, x, 22, 38, 72, x + 2); for (let i = 0; i < 4; i++) Parts.stone(p, x - 2 + i * 11, 12, 8, 11, x + i);
      p.r(x + 16, 34, 5, 12, INK); Parts.banner(p, x + 12, 52, 13, 30, (bx, by) => { p.r(bx + 3, by + 8, 7, 2, INK); p.r(bx + 5, by + 8, 3, 9, INK); });
    }
    p.outline(INK);
    return p.c;
  },
  rempart(w) { const p = new Pix(w * TILE, 42); Parts.stone(p, 0, 12, w * TILE, 29, w * 3); p.r(0, 12, w * TILE, 2, PAL.stone[3]); for (let i = 2; i < w * TILE; i += 12) Parts.stone(p, i, 4, 8, 9, i); p.outline(INK); return p.c; },
  roulotte() {
    const p = new Pix(64, 58);
    for (let j = 0; j < 14; j++) { const ins = Math.round(8 - Math.sqrt(j) * 2.1); p.r(4 + ins, 4 + j, 54 - ins * 2, 1, PAL.plum[j < 2 ? 3 : j % 4 === 3 ? 1 : 2]); }
    p.r(8, 18, 46, 24, PAL.gold[2]); p.r(8, 18, 46, 2, PAL.gold[0]); for (let i = 8; i < 54; i += 6) p.r(i, 20, 1, 22, PAL.gold[1]); p.r(50, 18, 4, 24, PAL.gold[1]);
    Parts.window(p, 15, 24, 10, 10); Parts.shutters(p, 15, 24, 10, 'plum'); p.r(36, 22, 11, 20, PAL.plum[0]); p.r(37, 23, 9, 19, PAL.plum[2]); p.r(44, 33, 1, 2, PAL.gold[3]);
    p.r(6, 42, 50, 4, PAL.wood[1]); p.r(6, 42, 50, 1, PAL.wood[3]);
    for (const x of [18, 44]) { for (let y = -8; y <= 8; y++) for (let i = -8; i <= 8; i++) { const d = Math.hypot(i, y); if (d < 8.3 && d > 5.6) p.p(x + i, 47 + y, PAL.wood[2]); else if (d < 2) p.p(x + i, 47 + y, PAL.gold[2]); else if (d <= 5.6 && (Math.abs(i) < 1 || Math.abs(y) < 1)) p.p(x + i, 47 + y, PAL.wood[3]); } }
    return finish(p);
  },
};

/* ---------- Nature et petits objets ---------- */
function blobTree(pal, seed, size = 1) {
  const R = rng(seed), W = Math.round(46 * size), H = Math.round(56 * size), p = new Pix(W, H), C = PAL[pal];
  const cx = W / 2, blobs = [[cx, H * 0.34, W * 0.33], [cx - W * 0.2, H * 0.44, W * 0.25], [cx + W * 0.21, H * 0.43, W * 0.25], [cx - W * 0.04, H * 0.56, W * 0.28], [cx + W * 0.1, H * 0.25, W * 0.22]];
  for (const b of blobs) { b[0] += (R() - 0.5) * 3; b[1] += (R() - 0.5) * 3; }
  const tw = Math.round(6 * size), tx = Math.round(cx - tw / 2);
  p.r(tx, H * 0.62, tw, H * 0.35, PAL.wood[1]); p.r(tx, H * 0.62, 2, H * 0.35, PAL.wood[2]); p.r(tx + tw - 2, H * 0.62, 2, H * 0.35, PAL.wood[0]);
  p.r(tx - 2, H - 4, tw + 4, 2, PAL.wood[0]);
  const noise = []; for (let i = 0; i < 64; i++) noise.push(R());
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let best = null;
    for (const [bx, by, br] of blobs) { const dx = (x - bx) / br, dy = (y - by) / br, d = dx * dx + dy * dy; if (d < 1) { const l = -dx * 0.55 - dy * 0.8 + (1 - d) * 0.15; if (best === null || l > best) best = l; } }
    if (best === null) continue;
    const n = noise[((x >> 1) * 7 + (y >> 1) * 13) % 64] - 0.5, v = best + n * 0.55;
    p.p(x, y, v > 0.55 ? C[3] : v > 0.08 ? C[2] : v > -0.42 ? C[1] : C[0]);
  }
  p.outline(pal === 'autumn' ? '#4c2a14' : pal === 'rust' ? '#3f1c14' : '#18291f');
  return p.c;
}
function pineTree(seed, size = 1) {
  const R = rng(seed), W = Math.round(34 * size), H = Math.round(58 * size), p = new Pix(W, H), C = PAL.pine, cx = W / 2;
  p.r(cx - 2, H * 0.8, 5, H * 0.17, PAL.wood[1]); p.r(cx + 1, H * 0.8, 2, H * 0.17, PAL.wood[0]);
  const tiers = [[0.04, 0.34, 0.24], [0.2, 0.56, 0.36], [0.4, 0.84, 0.46]];
  for (const [a, b, hwR] of tiers) for (let y = Math.round(H * a); y < H * b; y++) {
    const f = (y - H * a) / (H * (b - a)), hw = Math.round(f * W * hwR) + 1 - (y % 3 === 0 ? 1 : 0);
    for (let x = Math.round(cx - hw); x < cx + hw; x++) { const s = (x - cx) / hw, v = -s * 0.6 - f * 0.5 + 0.35 + (R() - 0.5) * 0.5; p.p(x, y, f > 0.86 ? C[0] : v > 0.5 ? C[3] : v > 0.05 ? C[2] : C[1]); }
  }
  p.outline('#13241e');
  return p.c;
}
function bush(pal, seed) {
  const R = rng(seed), p = new Pix(22, 17), C = PAL[pal];
  for (let y = 0; y < 17; y++) for (let x = 0; x < 22; x++) { let b = null; for (const [bx, by, br] of [[7, 10, 5.5], [14, 9, 6.2], [11, 7, 5]]) { const dx = (x - bx) / br, dy = (y - by) / br; if (dx * dx + dy * dy < 1) b = Math.max(b ?? -9, -dx * 0.5 - dy * 0.8); } if (b !== null) { const v = b + (R() - 0.5) * 0.5; p.p(x, y, v > 0.45 ? C[3] : v > 0 ? C[2] : v > -0.5 ? C[1] : C[0]); } }
  p.outline('#1c2a1d'); return p.c;
}
const Props = {
  rocher() { const p = new Pix(20, 15), S = PAL.stone; p.r(3, 5, 14, 8, S[2]); p.r(5, 3, 9, 3, S[3]); p.r(4, 5, 5, 3, S[3]); p.r(11, 8, 6, 5, S[1]); p.r(3, 11, 14, 2, S[0]); return finish(p); },
  tonneau() { const p = new Pix(16, 20), W = PAL.wood; p.r(3, 3, 10, 14, W[2]); p.r(2, 5, 12, 10, W[2]); p.r(3, 3, 3, 14, W[3]); p.r(11, 4, 3, 12, W[1]); p.r(2, 6, 12, 1, '#3c3a45'); p.r(2, 13, 12, 1, '#3c3a45'); p.r(4, 2, 8, 2, W[1]); return finish(p); },
  caisse() { const p = new Pix(18, 18), W = PAL.wood; p.r(2, 3, 14, 13, W[2]); p.r(2, 3, 14, 2, W[3]); p.r(2, 14, 14, 2, W[1]); p.r(2, 3, 2, 13, W[3]); p.r(14, 3, 2, 13, W[1]); for (let i = 0; i < 10; i++) p.p(4 + i, 5 + i * 0.9, W[1]); return finish(p); },
  foin() { const p = new Pix(28, 20), A = PAL.autumn; p.r(2, 6, 24, 12, A[2]); p.r(4, 4, 20, 3, A[3]); for (let i = 0; i < 40; i++) p.r(3 + (i * 7) % 21, 6 + (i * 5) % 11, 3, 1, i % 2 ? A[3] : A[1]); p.r(9, 4, 2, 14, A[0]); p.r(18, 4, 2, 14, A[0]); return finish(p); },
  lampadaire() { const p = new Pix(14, 40); p.r(6, 12, 2, 24, '#3a3843'); p.r(4, 35, 6, 3, '#3a3843'); p.r(3, 3, 8, 9, '#3a3843'); p.r(4, 4, 6, 7, '#ffd34d'); p.r(5, 5, 3, 4, '#fff3bd'); p.r(5, 1, 4, 2, '#3a3843'); return finish(p); },
  panneau() { const p = new Pix(28, 28), W = PAL.wood; p.r(13, 6, 3, 20, W[1]); p.r(3, 3, 21, 7, W[3]); p.r(24, 5, 2, 3, W[3]); p.r(5, 12, 20, 7, W[2]); p.r(3, 14, 2, 3, W[2]); p.r(6, 6, 12, 1, W[0]); p.r(9, 15, 12, 1, W[0]); return finish(p); },
  barriere() { const p = new Pix(18, 16), W = PAL.wood; p.r(1, 5, 16, 2, W[2]); p.r(1, 10, 16, 2, W[2]); p.r(3, 2, 3, 12, W[3]); p.r(12, 2, 3, 12, W[3]); return finish(p); },
  enclume() { const p = new Pix(22, 20), S = ['#26242c', '#4a4854', '#6f6d7a', '#a9a8b2']; p.r(3, 3, 16, 5, S[2]); p.r(1, 4, 3, 2, S[2]); p.r(3, 3, 16, 1, S[3]); p.r(7, 8, 8, 3, S[1]); p.r(5, 11, 12, 2, S[1]); p.r(4, 13, 14, 5, PAL.wood[1]); p.r(4, 13, 14, 1, PAL.wood[2]); return finish(p); },
  table() {
    const p = new Pix(46, 24), W = PAL.wood; p.r(2, 7, 42, 8, W[3]); p.r(2, 13, 42, 3, W[1]); p.r(5, 16, 4, 6, W[1]); p.r(37, 16, 4, 6, W[1]); for (let i = 8; i < 42; i += 9) p.r(i, 8, 5, 1, W[2]);
    p.r(17, 5, 12, 3, '#fffaf0'); p.r(18, 8, 10, 3, '#bd5d33'); p.r(20, 11, 6, 1, '#6e2b1d'); p.r(18, 4, 10, 2, '#f0c419'); p.r(20, 3, 3, 1, '#ffe27a'); p.r(24, 4, 3, 1, '#e2633b');  // bol
    p.r(6, 5, 4, 6, '#5375a8'); p.r(6, 5, 4, 1, '#86a5cc'); p.r(34, 8, 7, 3, '#efe8d4'); return finish(p);
  },
  echiquier() { const p = new Pix(30, 26), W = PAL.wood; p.r(3, 6, 24, 11, W[2]); p.r(3, 15, 24, 3, W[1]); p.r(13, 18, 4, 6, W[1]); for (let y = 0; y < 4; y++) for (let x = 0; x < 9; x++) p.r(6 + x * 2, 7 + y * 2, 2, 2, (x + y) % 2 ? '#2a2833' : '#f4ead0'); [[7, '#f4ead0'], [11, '#f0c419'], [17, '#2a2833'], [21, '#2a2833']].forEach(([x, c]) => { p.r(x, 4, 2, 4, c); }); return finish(p); },
  but() { const p = new Pix(40, 34); for (let y = 6; y < 30; y += 4) p.r(6, y, 28, 1, 'rgba(244,239,224,.55)'); for (let x = 8; x < 34; x += 4) p.r(x, 5, 1, 26, 'rgba(244,239,224,.55)'); for (let i = 0; i < 28; i += 4) { const c = (i / 4) % 2 ? '#f4efe0' : '#d3472b'; p.r(3, 3 + i, 3, 4, c); p.r(34, 3 + i, 3, 4, c); } for (let i = 0; i < 32; i += 4) p.r(4 + i, 2, 4, 3, (i / 4) % 2 ? '#f4efe0' : '#d3472b'); p.g.globalCompositeOperation = 'destination-over'; p.r(3, 2, 34, 1, INK); p.g.globalCompositeOperation = 'source-over'; return p.c; },
  arene() {                                                                                  // borne magique d'e-sport
    const p = new Pix(38, 40), S = PAL.stone; Parts.stone(p, 4, 26, 30, 12, 77); p.r(6, 3, 26, 24, INK); p.r(4, 5, 30, 20, PAL.gold[1]); p.r(4, 5, 30, 1, PAL.gold[3]); p.r(7, 8, 24, 14, '#17304a');
    p.r(9, 18, 8, 2, '#4a9688'); p.r(20, 15, 8, 2, '#4a9688'); p.r(11, 14, 3, 4, '#f0c419'); p.r(23, 11, 3, 4, '#e2633b'); p.r(16, 12, 3, 1, '#fff3bd'); p.r(8, 9, 7, 1, '#f0c419'); p.r(23, 9, 7, 1, '#e2633b'); return finish(p);
  },
  charrette() { const p = new Pix(40, 30), W = PAL.wood; p.r(3, 10, 28, 9, W[2]); p.r(3, 10, 28, 2, W[3]); for (let i = 6; i < 30; i += 6) p.r(i, 12, 1, 7, W[0]); p.r(30, 15, 8, 2, W[1]); for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { const d = Math.hypot(x, y); if (d < 6.3 && d > 4) p.p(14 + x, 21 + y, W[1]); else if (d < 1.6 || (d <= 4 && (x === 0 || y === 0))) p.p(14 + x, 21 + y, W[3]); } p.r(6, 5, 7, 5, '#d76e2c'); p.r(14, 6, 6, 4, '#8fb553'); p.r(21, 4, 6, 6, '#f0c419'); return finish(p); },
  puits() { const p = new Pix(34, 42); Parts.stone(p, 5, 24, 24, 15, 31); p.r(7, 22, 20, 4, '#23404f'); p.r(5, 21, 24, 2, PAL.stone[3]); p.r(7, 10, 2, 14, PAL.wood[1]); p.r(25, 10, 2, 14, PAL.wood[1]); Parts.roof(p, 2, 4, 30, 10, 'red', 6, 8); p.r(16, 14, 1, 8, '#d8c396'); p.r(14, 20, 5, 4, PAL.wood[2]); return finish(p); },
};

/* ---------- Personnages : 16 x 26, pieds en bas ---------- */
function drawChar(o, dir, f) {
  const p = new Pix(18, 28), X = 1, Y = 5, H = PAL[o.hairPal] || o.hair, sk = o.skin || ['#c98b5e', '#efbd8e'];
  const r = (x, y, w, h, c) => p.r(X + x, Y + y, w, h, c), top = o.top, side = dir === 'left' || dir === 'right';
  const legA = f === 1 ? -1 : 0, legB = f === 2 ? -1 : 0, pants = o.pants || '#3a3843', boot = o.boot || '#4a2e1e';
  // jambes
  if (o.robe) { r(4, 16, 8, 3, top[1]); r(5, 19, 2, 1 + legA * 0, boot); r(9, 19, 2, 1, boot); if (f) r(f === 1 ? 5 : 9, 19, 2, 1, top[0]); }
  else if (side && f) { const s = f === 1 ? 1 : -1; r(6 - 2 * (s > 0 ? 1 : 0), 17, 3, 2, pants); r(8 + (s > 0 ? 1 : 0), 17, 3, 2, pants); r(3 + (s > 0 ? 0 : 2), 19, 3, 1, boot); r(9 + (s > 0 ? 1 : 0), 18, 2, 2, boot); }
  else if (side) { r(6, 17, 4, 2, pants); r(5, 19, 5, 1, boot); }
  else { r(5, 17, 2, 2 + legA, pants); r(5, 19 + legA, 2, 1, boot); r(9, 17, 2, 2 + legB, pants); r(9, 19 + legB, 2, 1, boot); }
  // corps
  const bw = side ? 6 : 8, bx = side ? 5 : 4;
  r(bx, 11, bw, 6, top[2]); r(bx, 11, bw, 1, top[3]); r(bx + bw - 2, 12, 2, 5, top[1]); if (o.robe) r(bx, 15, bw, 4, top[2]), r(bx + bw - 2, 15, 2, 4, top[1]);
  if (!side) { r(3, 12, 1, 4, top[1]); r(12, 12, 1, 4, top[1]); r(3, 15, 1, 1, sk[1]); r(12, 15, 1, 1, sk[1]); }
  else { const sw = f === 1 ? 1 : f === 2 ? -1 : 0; r(7 + sw, 12, 2, 4, top[1]); r(7 + sw, 15, 2, 1, sk[1]); }
  if (o.belt) r(bx, 15, bw, 1, o.belt);
  if (o.apron && dir !== 'up') { r(side ? 5 : 5, 12, side ? 2 : 6, 6, o.apron); }
  if (o.cape) { if (dir === 'up') { r(4, 11, 8, 7, o.cape[2]); r(10, 11, 2, 7, o.cape[1]); r(4, 11, 8, 1, o.cape[3]); } else if (side) { r(9, 11, 3, 7, o.cape[2]); r(11, 12, 1, 6, o.cape[1]); } else { r(3, 11, 1, 6, o.cape[1]); r(12, 11, 1, 6, o.cape[1]); } }
  if (o.scarf) { r(bx, 10, bw, 2, o.scarf[2]); r(bx, 11, bw, 1, o.scarf[1]); if (!side && dir === 'down') r(9, 12, 2, 3, o.scarf[2]); }
  // tête
  r(4, 3, 8, 8, sk[1]); r(4, 10, 8, 1, sk[0]); p.clear(X + 4, Y + 10); p.clear(X + 11, Y + 10);
  const hair = H;
  if (dir === 'up') { if (o.hairStyle !== 'bald') { r(4, 2, 8, 7, hair[1]); r(5, 2, 6, 2, hair[2]); if (o.hairStyle === 'long') r(3, 4, 10, 9, hair[1]), r(4, 3, 5, 2, hair[2]); } else r(4, 2, 8, 2, sk[1]); }
  else if (side) {
    if (o.hairStyle !== 'bald') { r(4, 2, 8, 3, hair[1]); r(8, 4, 4, 5, hair[1]); r(5, 2, 5, 1, hair[2]); if (o.hairStyle === 'long') r(9, 5, 4, 8, hair[1]); }
    r(5, 6, 1, 2, INK); r(3, 7, 1, 1, sk[1]); r(6, 9, 1, 1, '#e09a77');
  } else {
    if (o.hairStyle !== 'bald') { r(4, 2, 8, 3, hair[1]); r(5, 2, 5, 1, hair[2]); r(4, 5, 1, 3, hair[1]); r(11, 5, 1, 3, hair[1]); r(5, 5, 1, 1, hair[1]); r(8, 5, 2, 1, hair[1]); if (o.hairStyle === 'long') { r(3, 4, 1, 8, hair[1]); r(12, 4, 1, 8, hair[1]); } }
    else r(4, 2, 8, 2, sk[1]);
    r(6, 6, 1, 2, INK); r(9, 6, 1, 2, INK); r(5, 8, 1, 1, '#e09a77'); r(10, 8, 1, 1, '#e09a77');
  }
  if (o.hairStyle === 'spiky') { for (const [x, y] of [[4, 1], [6, 0], [8, 0], [10, 1], [3, 2], [12, 2]]) r(x, y, 2, 2, hair[1]); r(6, 1, 1, 1, hair[2]); }
  if (o.hairStyle === 'bun') { r(6, 0, 4, 2, hair[1]); r(6, 0, 2, 1, hair[2]); }
  if (o.beard && dir !== 'up') { r(side ? 4 : 5, 9, side ? 5 : 6, 2, o.beard[1]); r(side ? 4 : 6, 11, side ? 3 : 4, o.beardLong ? 3 : 1, o.beard[2]); if (!side) r(7, 9, 2, 1, sk[0]); }
  // couvre-chefs
  const hat = o.hat, hc = o.hatPal && PAL[o.hatPal];
  if (hat === 'bandeau') { r(4, 4, 8, 2, '#fffaf0'); r(4, 5, 8, 1, '#cfc6ae'); if (dir === 'up') r(7, 5, 2, 4, '#efe8d4'); if (side) r(12, 4, 2, 1, '#fffaf0'), r(12, 6, 1, 2, '#efe8d4'); }
  if (hat === 'casque') { r(4, 1, 8, 4, PAL.stone[2]); r(5, 0, 6, 1, PAL.stone[3]); r(4, 1, 3, 2, PAL.stone[3]); r(3, 4, 10, 1, PAL.stone[1]); if (dir === 'down') r(7, 4, 2, 3, PAL.stone[1]); r(7, -2, 2, 2, PAL.gold[2]); }
  if (hat === 'capuche') { r(3, 2, 10, 3, hc[2]); r(4, 1, 8, 1, hc[3]); r(3, 5, 1, 6, hc[1]); r(12, 5, 1, 6, hc[1]); if (dir === 'up') r(3, 2, 10, 9, hc[2]), r(10, 3, 3, 8, hc[1]); if (side) r(8, 3, 5, 8, hc[1]), r(4, 2, 7, 2, hc[2]); }
  if (hat === 'chapeau') { r(2, 4, 12, 1, hc[1]); r(4, 1, 8, 3, hc[2]); r(5, 0, 6, 1, hc[3]); r(4, 3, 8, 1, o.ribbon || INK); }
  if (hat === 'paille') { r(1, 4, 14, 1, PAL.autumn[1]); r(2, 3, 12, 1, PAL.autumn[3]); r(5, 1, 6, 2, PAL.autumn[2]); r(5, 2, 6, 1, '#9a4327'); }
  if (hat === 'pointu') { r(2, 4, 12, 1, hc[1]); r(4, 2, 8, 2, hc[2]); r(5, 0, 6, 2, hc[2]); r(7, -2, 4, 2, hc[2]); r(9, -4, 3, 2, hc[1]); r(4, 3, 8, 1, PAL.gold[2]); }
  if (hat === 'beret') { r(3, 2, 10, 2, hc[2]); r(4, 1, 8, 1, hc[3]); r(3, 4, 9, 1, hc[1]); r(8, 0, 1, 1, hc[1]); }
  if (hat === 'couronne') { r(4, 2, 8, 2, PAL.gold[2]); r(4, 0, 1, 2, PAL.gold[2]); r(7, 0, 2, 2, PAL.gold[3]); r(11, 0, 1, 2, PAL.gold[1]); }
  if (hat === 'foulard') { r(4, 1, 8, 3, hc[2]); r(4, 1, 6, 1, hc[3]); r(4, 4, 8, 1, hc[1]); if (dir !== 'down') r(11, 4, 2, 4, hc[1]); }
  if (hat === 'toque') { r(3, -2, 10, 4, '#f4efe0'); r(4, -3, 8, 1, '#fffaf0'); r(4, 2, 8, 2, '#f4efe0'); r(4, 3, 8, 1, '#cfc6ae'); r(11, -2, 2, 4, '#cfc6ae'); }
  if (hat === 'plume') { r(3, 3, 10, 1, hc[1]); r(4, 1, 8, 2, hc[2]); r(10, -2, 1, 4, PAL.gold[3]); r(11, -3, 1, 4, PAL.gold[2]); }
  if (dir === 'down' && o.hold) o.hold(r);
  p.outline(INK);
  if (dir !== 'right') return p.c;
  const q = new Pix(18, 28); q.g.translate(18, 0); q.g.scale(-1, 1); q.g.drawImage(p.c, 0, 0); return q.c;
}
function charSheet(o) { const s = {}; for (const d of ['down', 'up', 'left', 'right']) s[d] = [0, 1, 2].map((f) => drawChar(o, d, f)); return s; }

const SKIN = { a: ['#c98b5e', '#efbd8e'], b: ['#a86a42', '#d39a6a'], c: ['#6d4129', '#935c3b'], d: ['#d8a077', '#f7d0a8'] };
const HAIR = { noir: [INK, '#2a2833', '#4a4858'], brun: ['#3f2619', '#5f3a24', '#8a5a34'], roux: ['#7a2f16', '#b4512e', '#db8550'], blond: ['#a8730f', '#e0ab33', '#ffe08a'], gris: ['#77747f', '#a9a7b0', '#dcdbe0'] };
const CAST = {
  joueur: { skin: SKIN.a, hair: HAIR.brun, top: PAL.teal, pants: '#3a2c2c', belt: '#3f2619', scarf: PAL.gold, cape: PAL.slate, hairStyle: 'short' },
  theo: { skin: SKIN.a, hair: HAIR.noir, hairStyle: 'spiky', hat: 'bandeau', top: PAL.slate, pants: '#2b2931', belt: '#f0c419', hold: (r) => { r(6, 12, 4, 1, '#f0c419'); } },
  garde: { skin: SKIN.a, hair: HAIR.brun, hat: 'casque', top: PAL.gold, pants: '#3a3843', belt: INK, hold: (r) => { r(13, 1, 1, 18, PAL.wood[2]); r(13, -2, 1, 3, PAL.stone[3]); r(6, 12, 4, 3, INK); r(7, 13, 2, 1, PAL.gold[3]); } },
  crieuse: { skin: SKIN.b, hair: HAIR.noir, hairStyle: 'long', hat: 'plume', hatPal: 'red', top: PAL.red, belt: PAL.gold[2], hold: (r) => { r(11, 13, 3, 4, '#f7f0da'); r(11, 13, 3, 1, '#cfc6ae'); } },
  moine: { skin: SKIN.d, hair: HAIR.gris, hairStyle: 'bald', beard: HAIR.gris, beardLong: true, top: PAL.wood, robe: true, belt: '#eddfb9', hold: (r) => { r(5, 14, 6, 3, '#9a4327'); r(6, 14, 4, 2, '#f7f0da'); } },
  maitre: { skin: SKIN.b, hair: HAIR.brun, beard: HAIR.brun, top: PAL.blue, apron: '#8a5a34', belt: '#3f2619' },
  marchande: { skin: SKIN.a, hair: HAIR.roux, hairStyle: 'bun', top: PAL.leaf, apron: '#f4efe0', robe: true },
  messager: { skin: SKIN.d, hair: HAIR.blond, hat: 'chapeau', hatPal: 'blue', ribbon: '#f0c419', top: PAL.blue, belt: '#3f2619', hold: (r) => { r(11, 9, 3, 2, '#e9e6ec'); r(13, 8, 1, 1, '#e9e6ec'); r(14, 8, 1, 1, '#f0c419'); } },
  dame: { skin: SKIN.c, hair: HAIR.noir, hairStyle: 'long', hat: 'couronne', top: PAL.gold, robe: true, belt: INK, cape: PAL.slate },
  reparateur: { skin: SKIN.a, hair: HAIR.gris, hat: 'beret', hatPal: 'rust', beard: HAIR.gris, top: PAL.teal, apron: '#6b4428' },
  forgeronne: { skin: SKIN.b, hair: HAIR.roux, hairStyle: 'bun', hat: 'foulard', hatPal: 'red', top: PAL.slate, apron: '#6b4428', hold: (r) => { r(13, 9, 1, 7, PAL.wood[2]); r(12, 7, 3, 3, PAL.stone[2]); } },
  tailleur: { skin: SKIN.b, hair: HAIR.brun, hat: 'beret', hatPal: 'rust', beard: HAIR.brun, top: PAL.rust },
  alchimiste: { skin: SKIN.d, hair: HAIR.roux, hairStyle: 'long', hat: 'pointu', hatPal: 'plum', top: PAL.plum, robe: true },
  scribe: { skin: SKIN.c, hair: HAIR.noir, hairStyle: 'bun', top: PAL.red },
  precepteur: { skin: SKIN.a, hair: HAIR.gris, hat: 'chapeau', hatPal: 'plum', top: PAL.plum, beard: HAIR.gris },
  peintre: { skin: SKIN.d, hair: HAIR.brun, hat: 'beret', hatPal: 'teal', top: PAL.blue },
  colporteur: { skin: SKIN.b, hair: HAIR.brun, hat: 'chapeau', hatPal: 'leaf', ribbon: '#f0c419', top: PAL.leaf },
  cartographe: { skin: SKIN.a, hair: HAIR.blond, hairStyle: 'long', hat: 'capuche', hatPal: 'teal', top: PAL.teal },
  voyageuse: { skin: SKIN.c, hair: HAIR.noir, hairStyle: 'long', hat: 'foulard', hatPal: 'plum', top: PAL.rust, robe: true, belt: '#f0c419' },
  handballeur: { skin: SKIN.a, hair: HAIR.blond, top: ['#6e2b1d', '#d3472b', '#e2633b', '#f2a057'], pants: '#f4efe0', hold: (r) => { r(12, 13, 4, 4, '#f0c419'); r(12, 15, 4, 1, '#9a6510'); r(13, 13, 1, 1, '#ffe27a'); } },
  echecs: { skin: SKIN.d, hair: HAIR.gris, beard: HAIR.gris, beardLong: true, hat: 'capuche', hatPal: 'slate', top: PAL.slate, robe: true },
  esport: { skin: SKIN.c, hair: HAIR.noir, hairStyle: 'spiky', top: PAL.teal, belt: '#f0c419', hold: (r) => { r(5, 13, 6, 3, INK); r(6, 14, 1, 1, '#f0c419'); r(9, 14, 1, 1, '#e2633b'); } },
  cuisinier: { skin: SKIN.b, hair: HAIR.roux, beard: HAIR.roux, hat: 'toque', top: PAL.red, apron: '#f4efe0', hold: (r) => { r(13, 8, 1, 7, PAL.wood[2]); r(12, 15, 3, 2, PAL.stone[2]); } },
};

// Petits animaux : poule, chat, pigeon en vol.
function hen(f) { const p = new Pix(14, 13); p.r(3, 5, 7, 4, '#f4efe0'); p.r(2, 3, 2, 4, '#f4efe0'); p.r(9, 3, 3, 4, '#f4efe0'); p.r(5, 7, 5, 2, '#cfc6ae'); p.r(10, 1, 2, 2, '#d3472b'); p.r(12, 5, 1, 1, '#f0c419'); p.p(10, 4, INK); p.r(5 - (f ? 1 : 0), 9, 1, 2, '#d39a12'); p.r(8 + (f ? 1 : 0), 9, 1, 2, '#d39a12'); return finish(p); }
function cat(f) { const p = new Pix(18, 15); p.r(4, 6, 8, 6, '#2b2931'); p.r(9, 3, 6, 6, '#2b2931'); p.r(9, 1, 2, 2, '#2b2931'); p.r(13, 1, 2, 2, '#2b2931'); p.p(10, 5, '#f0c419'); p.p(13, 5, '#f0c419'); p.r(10, 11, 2, 2, '#2b2931'); p.r(2, f ? 4 : 5, 2, 6, '#2b2931'); p.r(1, f ? 3 : 4, 2, 2, '#474551'); p.r(5, 6, 4, 1, '#474551'); return finish(p); }
function pigeon(f) { const p = new Pix(15, 12); p.r(4, 5, 7, 3, '#e9e6ec'); p.r(10, 4, 3, 2, '#e9e6ec'); p.p(13, 5, '#f0c419'); p.r(2, 6, 3, 1, '#a7a4b4'); if (f) p.r(5, 1, 3, 4, '#c9c6d4'); else p.r(5, 7, 3, 3, '#a7a4b4'); return finish(p); }
