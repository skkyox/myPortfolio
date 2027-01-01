// Le village : terrain, chemins, bâtiments, habitants.
const MW = 56, MH = 50, CX = 28.5;
const solid = new Uint8Array(MW * MH);
const block = (x, y, w, h, v = 1) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < MW && j < MH) solid[j * MW + i] = v; };
const isSolid = (x, y) => x < 0 || y < 0 || x >= MW || y >= MH || solid[y * MW + x] === 1;

const PATHS = [                                   // [points], demi-largeur (en tuiles)
  [[[28.5, 50], [28.5, 30]], 1.35], [[[28.5, 32], [28.5, 9]], 1.35],
  [[[24, 34], [17, 32.4], [11.5, 32.3]], 0.95], [[[11.5, 32.3], [11.3, 37.5], [14, 42], [21, 41.8], [28.5, 40.5]], 0.95], [[[11.3, 37.6], [5.5, 37.8]], 0.85],
  [[[11.5, 32.3], [9.5, 28.5], [9.5, 18]], 0.95], [[[9.5, 18], [15, 17.6], [20, 16.2]], 0.95],
  [[[33, 34], [40, 31.8], [45.5, 30]], 0.95], [[[45.5, 30.6], [45.5, 18]], 0.95], [[[45.5, 18.3], [40, 16.2], [36, 16]], 0.95],
  [[[32, 36], [38, 41.5], [47, 42.6]], 0.95], [[[28.5, 41], [38, 41.5]], 0.95],
];
const riverY = (x) => 23.3 + Math.sin(x * 0.23) * 0.75 + Math.sin(x * 0.61) * 0.25;
const RIVER_W = 1.45, BRIDGES = [[9.5, 1.3], [28.5, 1.9], [45.5, 1.3]];

function segDist(px, py, [ax, ay], [bx, by]) { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - ax - dx * t, py - ay - dy * t); }
function pathDist(x, y) { let d = 99; for (const [pts, w] of PATHS) for (let i = 1; i < pts.length; i++) d = Math.min(d, segDist(x, y, pts[i - 1], pts[i]) - w); return d; }
const squareDist = (x, y) => (Math.hypot((x - CX) / 7.2, (y - 33.6) / 4.9) - 1) * 4.9;
const marketDist = (x, y) => Math.max(Math.abs(x - CX) - 11.4, Math.abs(y - 15.3) - 5.6);
const onBridge = (x) => BRIDGES.some(([bx, w]) => Math.abs(x - bx) < w);

const objs = [];                                  // objets triés par leur pied
const npcs = [];
const lights = [];
function put(sprite, cx, footY, o = {}) { const e = { s: sprite, x: Math.round(cx * TILE - sprite.width / 2), y: Math.round(footY * TILE - sprite.height + 1), base: footY * TILE + (o.dy || 0), ...o }; objs.push(e); return e; }

function buildWorld() {
  const R = rng(2024);
  // Bâtiments : sprite, centre, pied, empreinte.
  const bat = (s, cx, foot, w, d, sh = 1) => { put(s, cx, foot, { shadow: sh, big: true }); block(Math.round(cx - w / 2), Math.round(foot - d), w, d); };
  bat(Build.guilde(), CX, 8.4, 11, 5); solidRow(23, 8, 11);
  bat(Build.ecole(), 15, 40, 6, 5);
  bat(Build.atelier(), 6, 36, 8, 4);
  bat(Build.echoppe(), 15.5, 30.6, 5, 4);
  bat(Build.tour(), 9.5, 16.2, 4, 4);
  bat(Build.forge(), 46, 16.4, 7, 4);
  bat(Build.taverne(), 46, 39.6, 8, 4);
  put(Build.roulotte(), 37.2, 37, { shadow: 1 }); block(35, 35, 4, 2);

  // Rempart sud et porte.
  put(Build.porte(), CX, 47.2, { dy: -2, solid: true }); block(24, 46, 3, 2); block(30, 46, 3, 2);
  put(Build.rempart(25), 11.5, 47.2); put(Build.rempart(25), 45.5, 47.2); block(0, 46, 24, 1); block(33, 46, 23, 1);
  block(0, 48, MW, 2);

  // Marché : sept projets et le réparateur.
  const g = (fn) => fn;
  const stalls = [
    ['plots', 20.5, 13, 'rust', 'white', g((p) => { for (let i = 0; i < 3; i++) { p.r(8 + i * 5, 31, 4, 5, INK); p.r(7 + i * 5, 30, 6, 2, '#5a5864'); } p.r(35, 32, 12, 2, PAL.wood[3]); p.r(35, 34, 12, 2, PAL.wood[2]); })],
    ['bullehit', 24.5, 13, 'plum', 'teal', g((p) => { [['#8be0ff', 8], ['#c58bff', 14], ['#7dffb0', 36], ['#ff8bc0', 42]].forEach(([c, x]) => { p.r(x + 1, 28, 2, 3, '#efe8d4'); p.r(x, 31, 5, 5, c); p.r(x, 31, 2, 2, '#ffffff'); }); })],
    ['tokima', 32.5, 13, 'red', 'white', g((p) => { p.r(7, 31, 12, 5, '#f7f0da'); p.r(13, 31, 1, 5, '#9a4327'); p.r(8, 33, 4, 1, '#918f99'); p.r(15, 33, 3, 1, '#918f99'); p.r(38, 27, 1, 7, '#efe8d4'); p.r(37, 33, 4, 3, INK); p.r(43, 32, 5, 4, '#9a4327'); })],
    ['boost', 36.5, 13, 'blue', 'white', g((p) => { [['#3a5484', 34], ['#bd5d33', 32], ['#4a9688', 30]].forEach(([c, y]) => p.r(7, y, 11, 2, c)); p.r(36, 28, 11, 8, PAL.wood[1]); p.r(37, 29, 9, 6, '#2f5a48'); p.r(39, 31, 4, 1, '#efe8d4'); p.r(39, 33, 5, 1, '#efe8d4'); })],
    ['deweto', 20.5, 19.4, 'gold', 'slate', g((p) => { p.r(7, 28, 11, 8, PAL.wood[0]); p.r(8, 29, 9, 6, '#f0c419'); p.r(11, 30, 1, 4, INK); p.r(12, 30, 2, 1, INK); p.r(12, 33, 2, 1, INK); p.r(14, 31, 1, 2, INK); [['#e2633b', 36], ['#4a9688', 40], ['#5375a8', 44]].forEach(([c, x]) => { p.r(x, 32, 3, 4, '#b3b2b8'); p.r(x, 31, 3, 2, c); }); })],
    ['callme', 24.5, 19.4, 'leaf', 'white', g((p) => { p.r(8, 32, 9, 2, '#f0c419'); p.r(15, 30, 3, 6, '#f0c419'); p.r(18, 29, 1, 8, '#ffe27a'); p.r(36, 29, 10, 7, '#f7f0da'); p.r(38, 31, 6, 1, '#918f99'); p.r(38, 33, 5, 1, '#918f99'); })],
    ['leads', 32.5, 19.4, 'teal', 'white', g((p) => { p.r(6, 29, 13, 7, '#eddfb9'); p.r(8, 31, 4, 3, '#8fb553'); p.r(13, 30, 4, 4, '#86a5cc'); p.r(12, 32, 1, 1, '#d3472b'); p.r(38, 31, 7, 5, '#d39a12'); p.r(39, 32, 5, 3, '#fffaf0'); p.r(41, 32, 1, 2, '#d3472b'); })],
  ];
  for (const [id, cx, foot, a, b, goods] of stalls) {
    put(Build.etal(a, b, goods), cx, foot, { shadow: 0.5 }); block(Math.floor(cx) - 1, Math.round(foot) - 2, 3, 2);
    npc(id, { plots: 'tailleur', bullehit: 'alchimiste', tokima: 'scribe', boost: 'precepteur', deweto: 'peintre', callme: 'colporteur', leads: 'cartographe' }[id], cx, foot - 0.75, { stall: true, front: [Math.floor(cx), Math.round(foot)] });
  }
  put(Props.charrette(), 37.6, 19.2, { shadow: 0.4 }); block(36, 18, 3, 1); npc('tma', 'reparateur', 35.6, 19.8);

  // Habitants
  npc('garde', 'garde', 26.4, 41.3); npc('crieuse', 'crieuse', 24.6, 32.6); npc('voyageuse', 'voyageuse', 34.5, 37.8);
  npc('ecole', 'moine', 17.4, 41.2); npc('atelier', 'maitre', 8.5, 37.3); npc('echoppe', 'marchande', 17.5, 31.9); npc('tour', 'messager', 11.5, 17.5);
  npc('guilde', 'dame', 26.5, 10.2); npc('forge', 'forgeronne', 44.4, 17.7);
  npc('echecs', 'echecs', 41.5, 27.6); npc('handballeur', 'handballeur', 49.5, 30.6); npc('esport', 'esport', 49.5, 27); npc('cuisinier', 'cuisinier', 48.5, 42.4);
  npc('theo', 'theo', 44.5, 41.2, { front: [44, 43], stall: true });
  put(Props.table(), 44.5, 42.1, { shadow: 0.3 }); block(43, 41, 3, 1);

  // Objets
  put(Props.echiquier(), 41.5, 28.7, { shadow: 0.3 }); block(41, 28, 1, 1);
  put(Props.but(), 51.5, 27.6); block(50, 27, 3, 1); put(Props.arene(), 47.8, 27.4, { shadow: 0.4 }); block(47, 26, 2, 1);
  put(Props.enclume(), 48.6, 17.9, { shadow: 0.3 }); block(48, 17, 1, 1);
  put(Props.puits(), 20, 27.9, { shadow: 0.4 }); block(19, 27, 2, 1);
  const sign = (id, x, y) => { put(Props.panneau(), x, y, { shadow: 0.3 }); block(Math.floor(x), Math.ceil(y) - 1, 1, 1); npcs.push({ id: 'sign:' + id, x: x * TILE, y: y * TILE, sign: id, tile: [Math.floor(x), Math.ceil(y) - 1] }); };
  put(bunting(), 28.5, 21, { dy: 30, y0: true }).y = Math.round(21 * TILE - 42);
  sign('sud', 31.5, 42); sign('nord', 31.5, 27.6); sign('pont', 7.5, 26.6);
  for (const [x, y] of [[21.5, 31.2], [35.5, 31.2], [22.5, 37.6], [32.6, 39], [25.8, 21], [31.2, 21], [26.3, 26.5], [24.4, 9.9], [32.6, 9.9], [41.7, 41], [50, 41.4], [43.2, 25.9], [11.8, 21.2], [11.9, 40.6]]) { put(Props.lampadaire(), x, y, { shadow: 0.2 }); block(Math.floor(x), Math.ceil(y) - 1, 1, 1); lights.push([x * TILE, y * TILE - 31, 26]); }
  for (const [k, x, y] of [['tonneau', 50.6, 40.3], ['tonneau', 51.4, 40.7], ['foin', 24.4, 15.5], ['tonneau', 33.6, 15.3], ['caisse', 34.7, 15.5], ['tonneau', 23, 15.1], ['tonneau', 19, 31.6], ['caisse', 12.3, 31], ['caisse', 2.2, 37], ['tonneau', 42.2, 17.2], ['foin', 40.6, 36.2], ['foin', 22, 45], ['foin', 20, 44.4], ['caisse', 41.2, 12.8], ['tonneau', 41.4, 19.2], ['tonneau', 16, 13], ['caisse', 15.2, 19.6], ['rocher', 13.5, 24.9], ['rocher', 38.3, 21.4], ['rocher', 21, 24.6], ['rocher', 4, 20.6]]) { put(Props[k](), x, y, { shadow: 0.3 }); block(Math.floor(x), Math.ceil(y) - 1, 1, 1); }
  for (let i = 0; i < 6; i++) { put(Props.barriere(), 47.5 + i, 32.6); block(47 + i, 32, 1, 1); }
  for (const [x, y, r] of [[47, 15.7, 34], [4.9, 34, 16], [7.1, 34, 16], [CX - 1.3, 6.2, 16], [CX + 1.3, 6.2, 16], [44.9, 37.3, 22], [47.1, 37.3, 22], [8.75, 14.7, 16], [10.25, 14.7, 16]]) lights.push([x * TILE, y * TILE, r]);

  // Fontaine
  objs.push({ fountain: true, x: CX * TILE - 32, y: 31.3 * TILE, base: 34.6 * TILE }); block(27, 32, 3, 3);

  // Rivière : infranchissable hors des ponts.
  for (let x = 0; x < MW; x++) for (let y = 19; y < 28; y++) { const cx = x + 0.5; if (Math.abs(y + 0.5 - riverY(cx)) < RIVER_W && !onBridge(cx)) block(x, y, 1, 1); }

  // Forêt : dense au bord, clairsemée dedans.
  const near = (x, y) => Math.min(pathDist(x, y), squareDist(x, y), marketDist(x, y));
  const free = (x, y, w) => { for (let j = -2; j <= 0; j++) for (let i = -w; i <= w; i++) if (isSolid(Math.floor(x + i), Math.floor(y + j))) return false; return true; };
  const kinds = [['autumn', 5], ['leaf', 2], ['rust', 2]], cache = {};
  const tree = () => { const r = R() * 11; let k = 'pine', s = r; for (const [n, w] of kinds) { if (s < w) { k = n; break; } s -= w; } const v = Math.floor(R() * 4), key = k + v; return cache[key] ||= k === 'pine' ? pineTree(v + 40, 0.95 + v * 0.1) : blobTree(k, v * 7 + 3, 0.95 + v * 0.08); };
  const placed = [], hides = (x, y, h, w) => npcs.some((n) => { const dy = y - n.y / TILE; return Math.abs(x - n.x / TILE) < w && dy > -0.6 && dy < h; });
  const tryTree = (x, y, gap) => { if (Math.abs(y - riverY(x)) < RIVER_W + 0.5 || placed.some(([a, b]) => Math.hypot(a - x, (b - y) * 1.3) < gap)) return; if (y > 45.6 && y < 48.4) return; if (hides(x, y, 4, 2)) return; if (Math.abs(x - CX) < 7 && y > 39 && y < 48) return; placed.push([x, y]); put(tree(), x, y, { shadow: 0.6, sway: R() * 6 }); block(Math.floor(x), Math.floor(y - 0.3), 1, 1); };
  for (let n = 0; n < 1500; n++) { const x = R() * MW, y = R() * MH, e = Math.min(x, MW - x, y + 1, 99); if (e < 2.6 && near(x, y) > 1 && free(x, y, 1)) tryTree(x, y, 1.45); }
  for (let n = 0; n < 420; n++) { const x = 2 + R() * (MW - 4), y = 3 + R() * 42; if (near(x, y) > 1.3 && free(x, y, 1) && !inMeadow(x, y)) tryTree(x, y, 2.7); }
  for (let n = 0; n < 60; n++) { const x = R() * MW; if (Math.abs(x - CX) > 3.5) tryTree(x, 49.6 + R() * 0.8, 1.6); }
  for (let n = 0; n < 130; n++) { const x = 1 + R() * (MW - 2), y = 2 + R() * 43; if (near(x, y) > 0.35 && free(x, y, 0) && !hides(x, y, 1.6, 1.4) && Math.abs(y - riverY(x)) > RIVER_W + 0.3 && !placed.some(([a, b]) => Math.hypot(a - x, b - y) < 1)) { put(bush(R() < 0.6 ? 'leaf' : R() < 0.6 ? 'autumn' : 'rust', n), x, y, { shadow: 0.3 }); block(Math.floor(x), Math.floor(y - 0.2), 1, 1); } }
  // Les pieds des habitants restent accessibles.
  for (const n of npcs) { if (!n.tile) n.tile = [Math.floor(n.x / TILE), Math.floor((n.y - 2) / TILE)]; if (!n.stall) block(n.tile[0], n.tile[1], 1, 1); }
}
function bunting() {                               // guirlande de fanions tendue entre deux lampadaires
  const p = new Pix(84, 24); for (let x = 1; x < 83; x++) { const y = Math.round(3 + 9 * (1 - ((x - 42) / 41) ** 2)); p.p(x, y, INK); if (x % 9 === 5) { const c = ['#f0c419', '#fff6d8', '#d3472b'][Math.floor(x / 9) % 3]; for (let j = 0; j < 6; j++) p.r(x - 3 + (j >> 1), y + 1 + j, 7 - (j >> 1) * 2, 1, c); } } return p.c;
}
const inMeadow = (x, y) => x > 39.5 && x < 53 && y > 25 && y < 32.5;
function solidRow(x, y, w) { block(x, y, w, 1); block(28, y, 1, 1); }
function npc(id, cast, x, y, o = {}) { const n = { id, sheet: charSheet(CAST[cast]), x: x * TILE, y: y * TILE, dir: 'down', phase: id.length * 1.7 + x, ...o }; npcs.push(n); return n; }

/* ---------- Terrain, calculé au pixel ---------- */
function paintGround() {
  const W = MW * TILE, H = MH * TILE, p = new Pix(W, H), im = p.g.createImageData(W, H), d = im.data, R = rng(7);
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const N = 128, nz = Float32Array.from({ length: N * N }, () => R());
  const noise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, a = (i, j) => nz[((j % N + N) % N) * N + ((i % N + N) % N)], s = (t) => t * t * (3 - 2 * t), u = s(fx), v = s(fy); return (a(xi, yi) * (1 - u) + a(xi + 1, yi) * u) * (1 - v) + (a(xi, yi + 1) * (1 - u) + a(xi + 1, yi + 1) * u) * v; };
  const G = ['#56753a', '#678a40', '#789c48', '#8cae52'].map(hex), D = ['#a07848', '#c39a62', '#d3ac74', '#e2c08a'].map(hex), E = hex('#7b5a38'), Q = ['#8a8378', '#aba396', '#bdb5a6', '#cfc8b9'].map(hex), A = ['#2c5f80', '#3b7897', '#4b8dab', '#7fbccb'].map(hex), F = hex('#d9efe8'), B = hex('#7d6a45'), S = ['#b98f52', '#c9a163', '#d8b376', '#e6c78e'].map(hex);
  // Distances calculées tous les 4 px puis interpolées.
  const gw = W / 4 + 2, gh = H / 4 + 2, mk = (fn) => { const a = new Float32Array(gw * gh); for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) a[j * gw + i] = fn(i * 4 / TILE, j * 4 / TILE); return (x, y) => { const fx = x / 4, fy = y / 4, i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, k = j * gw + i; return (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + gw] * (1 - u) + a[k + gw + 1] * u) * v; }; };
  const fp = mk(pathDist), fs = mk(squareDist), fm = mk(marketDist);
  const stoneAt = (x, y) => {                    // pavés irréguliers
    const row = Math.floor(y / 7), off = (row % 2) * 5 + Math.floor(nz[(row * 37) % (N * N)] * 3), col = Math.floor((x + off) / 10), lx = (x + off) - col * 10, ly = y - row * 7;
    if (lx < 1 || ly < 1) return Q[0];
    const c = nz[(row * 53 + col * 17) % (N * N)], t = c < 0.25 ? 1 : c < 0.8 ? 2 : 3;
    if (((lx === 1 || lx === 9) && (ly === 1 || ly === 6))) return Q[0];
    return ly === 1 ? Q[Math.min(3, t + 1)] : ly === 6 ? Q[Math.max(1, t - 1)] : Q[t];
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const tx = x / TILE, ty = y / TILE, n = noise(x / 9, y / 9), n2 = noise(x / 2.3 + 40, y / 2.3), big = noise(x / 60 + 9, y / 60), w = (n - 0.5) * 0.5 + (n2 - 0.5) * 0.16;
    let c;
    const river = Math.abs(ty - riverY(tx)) - RIVER_W + w * 0.5, sq = fs(x, y) + w * 0.4, mp = Math.min(fm(x, y), 9) + w * 0.8, pd = fp(x, y) + w * 0.75;
    if (river < 0) {
      const wav = noise(x / 11 + 3, y / 2.5 + 50);
      c = river > -0.1 ? F : river > -0.3 ? A[3] : wav > 0.72 ? A[3] : wav > 0.5 ? A[2] : river < -0.9 ? A[0] : A[1];
      if (ty < riverY(tx) && river > -0.45 && river < -0.1) c = river > -0.22 ? B : A[0];        // berge nord dans l'ombre
    } else if (river < 0.22 && pd > 0) c = ty < riverY(tx) ? G[0] : G[3];
    else if (sq < 0) c = sq > -0.16 ? Q[0] : stoneAt(x, y);
    else if (mp < 0) { const t = noise(x / 14 + 70, y / 14), k = t * 0.7 + n2 * 0.3; c = mp > -0.1 ? E : S[k < 0.3 ? 0 : k < 0.55 ? 1 : k < 0.74 ? 2 : 3]; if (((x * 7 + y * 13) % 97) === 0) c = S[0]; }
    else if (pd < 0) { const k = n * 0.5 + n2 * 0.5; c = pd > -0.1 ? E : pd > -0.2 ? D[0] : D[k < 0.34 ? 1 : k < 0.68 ? 2 : 3]; }
    else { const k = big * 0.55 + n * 0.3 + n2 * 0.15; c = pd < 0.07 || sq < 0.07 || mp < 0.07 ? G[0] : G[k < 0.38 ? 0 : k < 0.55 ? 1 : k < 0.72 ? 2 : 3]; }
    const i = (y * W + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
  }
  p.g.putImageData(im, 0, 0);
  // Touffes, fleurs, cailloux, feuilles tombées.
  const clear = (tx, ty) => Math.min(pathDist(tx, ty), squareDist(tx, ty), marketDist(tx, ty)) > 0.25 && Math.abs(ty - riverY(tx)) > RIVER_W + 0.25;
  for (let n = 0; n < 2600; n++) {
    const x = R() * W | 0, y = R() * H | 0; if (!clear(x / TILE, y / TILE)) continue; const k = R();
    if (k < 0.62) { const c = R() < 0.5 ? '#4b6a34' : '#9dbd5c'; p.p(x, y, c).p(x + 1, y - 1, c).p(x + 2, y, c).p(x + 3, y - 2, c).p(x + 4, y, c); }
    else if (k < 0.8) { const c = ['#f0c419', '#f7f2e2', '#e2633b', '#c49adb'][R() * 4 | 0]; p.p(x, y - 1, c).p(x - 1, y, c).p(x + 1, y, c).p(x, y + 1, c).p(x, y, '#9a6510').p(x, y + 2, '#3f5a2c'); }
    else { const c = PAL[R() < 0.6 ? 'autumn' : 'rust'][1 + (R() * 3 | 0)]; p.r(x, y, 2, 1, c).p(x + 1, y + 1, c); }
  }
  for (let n = 0; n < 420; n++) { const x = R() * W | 0, y = R() * H | 0, tx = x / TILE, ty = y / TILE; if (pathDist(tx, ty) < -0.25 || marketDist(tx, ty) < -0.3) { if (squareDist(tx, ty) < 0.2) continue; p.r(x, y, 2, 1, '#8e6a45').p(x, y - 1, '#efd6a8'); } }
  // Champ de blé près de la porte.
  for (const [fx, fy, fw, fh] of [[15.5, 43.3, 5.5, 2.3], [34.4, 43.4, 6.5, 2.4]]) for (let y = fy * TILE | 0; y < (fy + fh) * TILE; y++) for (let x = fx * TILE | 0; x < (fx + fw) * TILE; x++) { const r = y % 5, t = R(); p.p(x, y, r === 0 ? '#7a5426' : r < 3 ? (t < 0.5 ? '#ffd766' : '#f0c419') : (t < 0.6 ? '#d39a12' : '#b9801a')); }
  // Lignes du terrain de hand.
  p.g.fillStyle = 'rgba(247,242,226,.55)'; for (let a = 0; a < 60; a++) { const t = Math.PI * (a / 59); p.g.fillRect(51.5 * TILE + Math.cos(t) * 40 | 0, 27.8 * TILE + Math.sin(t) * 38 | 0, 2, 1); }
  // Ponts
  for (const [bx, bw] of BRIDGES) {
    const x0 = Math.round((bx - bw) * TILE), w = Math.round(bw * 2 * TILE), ry = riverY(bx), y0 = Math.round((ry - RIVER_W - 0.35) * TILE), h = Math.round((RIVER_W * 2 + 0.7) * TILE), P = PAL.wood;
    p.r(x0, y0 + h, w, 5, 'rgba(20,40,60,.35)');
    for (let y = 0; y < h; y += 5) { p.r(x0, y0 + y, w, 5, (y / 5) % 3 === 1 ? '#a06d3e' : P[3]); p.r(x0, y0 + y + 4, w, 1, P[1]); p.r(x0, y0 + y, w, 1, '#c79158'); }
    for (const sx of [x0 - 2, x0 + w - 2]) { p.r(sx, y0 - 3, 4, h + 6, P[1]); p.r(sx, y0 - 3, 1, h + 6, P[2]); for (let y = -3; y < h + 4; y += 14) { p.r(sx - 1, y0 + y - 3, 6, 6, P[0]); p.r(sx, y0 + y - 3, 4, 4, P[2]); p.r(sx, y0 + y - 3, 4, 1, P[3]); } }
  }
  // Ombres portées au sol.
  p.g.fillStyle = 'rgba(28,22,48,.26)';
  for (const o of objs) if (o.shadow) { const w = o.s.width, b = o.base - (o.dy || 0); if (o.big) { p.g.beginPath(); p.g.moveTo(o.x + w - 4, b - o.s.height * 0.5); p.g.lineTo(o.x + w + 15, b - o.s.height * 0.28); p.g.lineTo(o.x + w + 15, b + 4); p.g.lineTo(o.x + 6, b + 4); p.g.lineTo(o.x + 6, b - 4); p.g.fill(); } else for (let j = -3; j <= 3; j++) { const hw = Math.sqrt(1 - (j / 3.6) ** 2) * (w * 0.42); p.g.fillRect(Math.round(o.x + w / 2 - hw + 3), Math.round(b - 1 + j), Math.round(hw * 2), 1); } }
  return p.c;
}
// Lieux : zone d'affichage du nom, point d'arrivée, direction du regard.
const PLACES = {
  porte: { c: [28.5, 42], r: 3, at: [27.6, 41.7] }, place: { c: [28.5, 33.5], r: 5.5, at: [25.6, 33.9] }, ecole: { c: [15, 41], r: 3.4, at: [16.2, 41.9] },
  atelier: { c: [6.5, 37.5], r: 3.6, at: [7.4, 37.9] }, echoppe: { c: [15.5, 31.8], r: 3.4, at: [16.4, 32.4] }, tour: { c: [10, 17.5], r: 3.4, at: [10.4, 18] },
  guilde: { c: [28.5, 9.4], r: 2.6, at: [27.5, 10.7] }, marche: { c: [28.5, 15.5], r: 7.5, at: [28.5, 16.2] }, forge: { c: [46, 17.8], r: 3.6, at: [45.5, 18.3] },
  jeux: { c: [46.5, 29], r: 4.5, at: [45.5, 29.5] }, roulotte: { c: [35.5, 37.6], r: 2, at: [33.6, 38.4] }, taverne: { c: [45.5, 42], r: 4, at: [45.5, 43.4] },
};
