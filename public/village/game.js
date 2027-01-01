// Moteur : déplacement, caméra, dialogues, carnet et carte.
{
  const $ = (s) => document.querySelector(s), esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cvs = $('#game'), ctx = cvs.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer: coarse)').matches;
  const store = { get(k) { try { return JSON.parse(localStorage.getItem('village-' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('village-' + k, JSON.stringify(v)); } catch { /* stockage indisponible */ } } };

  let lang = document.documentElement.lang === 'fr' ? 'fr' : 'en', T = TXT[lang];   // langue choisie par l'adresse : / ou /fr
  const found = new Set((store.get('found') || []).filter((id) => ALL.includes(id)));
  const saved = store.get('pos');

  buildWorld();
  const ground = paintGround();
  const heroSheet = charSheet(CAST.joueur), hero = { x: 28.5 * TILE, y: 47.6 * TILE, dir: 'up', walk: 0, moving: false };
  const mode = { now: 'title' };                 // title | play | talk | panel
  const FONT = (() => {                          // fontaine, bassin fixe
    const p = new Pix(64, 62), S = PAL.stone, ell = (cx, cy, rx, ry, c) => { for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(1 - (y / (ry + 0.3)) ** 2)); p.r(cx - w, cy + y, w * 2, 1, c); } };
    ell(32, 48, 29, 12, S[0]); ell(32, 44, 29, 12, S[2]); ell(32, 43, 28, 11, S[3]); ell(32, 44, 24, 9, '#2c5f80'); ell(32, 45, 23, 8, '#3b7897');
    for (let i = 4; i < 62; i += 9) p.r(i, 46 + Math.round(9 * Math.sqrt(Math.max(0, 1 - ((i - 32) / 29) ** 2))) - 1, 1, 6, S[0]);
    p.r(28, 22, 8, 24, S[2]); p.r(28, 22, 2, 24, S[3]); p.r(33, 22, 3, 24, S[1]); p.r(26, 42, 12, 4, S[1]);
    ell(32, 20, 13, 4, S[1]); ell(32, 18, 13, 4, S[3]); ell(32, 18, 11, 3, '#4b8dab'); p.r(30, 8, 4, 10, S[2]); p.r(30, 8, 1, 10, S[3]);
    p.r(26, 5, 12, 2, PAL.gold[3]); p.r(27, 7, 10, 2, PAL.gold[2]); p.r(29, 9, 6, 1, PAL.gold[1]); p.r(28, 3, 8, 2, PAL.gold[2]);
    return p.outline(INK).c;
  })();
  const MARK = (() => { const p = new Pix(13, 16); p.r(2, 1, 9, 10, '#f0c419'); p.r(1, 2, 11, 8, '#f0c419'); p.r(5, 11, 3, 2, '#f0c419'); p.r(6, 13, 1, 1, '#f0c419'); p.r(2, 1, 9, 1, '#ffe27a'); p.r(6, 3, 2, 4, INK); p.r(6, 8, 2, 1, INK); return p.outline(INK).c; })();
  const GLOW = (() => { const c = canvas(64, 64), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(255,196,84,.62)'); r.addColorStop(0.45, 'rgba(255,170,60,.2)'); r.addColorStop(1, 'rgba(255,160,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c; })();
  const HEN = [hen(0), hen(1)], CAT = [cat(0), cat(1)], PIG = [pigeon(0), pigeon(1)];
  const hens = [[19.5, 33.4], [20.4, 29.6], [13.4, 33.6], [40.2, 44], [24, 43.6]].map(([x, y]) => ({ x: x * TILE, y: y * TILE, hx: x * TILE, hy: y * TILE, vx: 0, vy: 0, t: Math.random() * 3, flip: false }));
  const catObj = { id: 'cat', x: 41.2 * TILE, y: 42.5 * TILE, tile: [41, 42], cat: true }; npcs.push(catObj); block(41, 42, 1, 1);
  const leaves = Array.from({ length: calm ? 0 : 26 }, (_, i) => ({ x: Math.random() * 600, y: Math.random() * 600, s: 7 + Math.random() * 12, p: i, c: PAL[i % 3 ? 'autumn' : 'rust'][1 + i % 3] }));
  const smokeAt = [[15.5 * TILE - 45 + 71, 30.6 * TILE - 88], [46 * TILE - 54 + 83, 16.4 * TILE - 96], [46 * TILE - 64 + 99, 39.6 * TILE - 106]];

  /* ---------- Vue ---------- */
  let S = 3, VW = 0, VH = 0, buf = canvas(1, 1), b = buf.getContext('2d');
  const cam = { x: CX * TILE, y: 9 * TILE };
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 3), w = Math.round(cvs.clientWidth * dpr), h = Math.round(cvs.clientHeight * dpr);
    if (!w || !h) return;
    cvs.width = w; cvs.height = h;
    const tiles = mode.now === 'title' ? (w < h ? 12.2 : 17) : w < h ? 10.2 : 13.5; S = Math.max(1, Math.round(Math.min(w, h) / (TILE * tiles)));
    VW = Math.ceil(w / S) + 1; VH = Math.ceil(h / S) + 1; buf = canvas(VW, VH); b = buf.getContext('2d'); b.imageSmoothingEnabled = false; ctx.imageSmoothingEnabled = false;
  }
  new ResizeObserver(resize).observe(cvs); resize();

  /* ---------- Déplacement ---------- */
  const keys = {}, stick = { on: false, x: 0, y: 0, ox: 0, oy: 0, id: null };
  let route = [], goal = null, near = null;
  const KEYMAP = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
  const free = (x, y) => { for (const [dx, dy] of [[-4, -5], [4, -5], [-4, 0], [4, 0]]) if (isSolid(Math.floor((x + dx) / TILE), Math.floor((y + dy) / TILE))) return false; return true; };
  const tileOf = (e) => [Math.floor(e.x / TILE), Math.floor((e.y - 2) / TILE)];
  function nearestFree(tx, ty, max = 4) { let best = null, bd = 1e9; for (let y = ty - max; y <= ty + max; y++) for (let x = tx - max; x <= tx + max; x++) if (!isSolid(x, y)) { const d = (x - tx) ** 2 + (y - ty) ** 2; if (d < bd) { bd = d; best = [x, y]; } } return best; }
  function findPath(from, to) {
    const key = (x, y) => y * MW + x, start = key(...from), end = key(...to), dist = new Float32Array(MW * MH).fill(1e9), prev = new Int32Array(MW * MH).fill(-1), heap = [[0, start]]; dist[start] = 0;
    while (heap.length) {
      let bi = 0; for (let i = 1; i < heap.length; i++) if (heap[i][0] < heap[bi][0]) bi = i;
      const [, k] = heap.splice(bi, 1)[0]; if (k === end) break; const x = k % MW, y = (k / MW) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const nx = x + dx, ny = y + dy; if (isSolid(nx, ny) || (dx && dy && (isSolid(nx, y) || isSolid(x, ny)))) continue;
        const nk = key(nx, ny), d = dist[k] + (dx && dy ? 1.414 : 1); if (d < dist[nk] - 1e-4) { dist[nk] = d; prev[nk] = k; heap.push([d + Math.hypot(nx - to[0], ny - to[1]), nk]); }
      }
    }
    if (prev[end] < 0 && start !== end) return null;
    const out = []; for (let k = end; k !== start && k >= 0; k = prev[k]) out.unshift([(k % MW + 0.5) * TILE, ((k / MW | 0) + 0.72) * TILE]); return out;
  }
  function walkTo(tx, ty, then) { const t = isSolid(tx, ty) ? nearestFree(tx, ty) : [tx, ty], f = tileOf(hero), from = isSolid(...f) ? nearestFree(...f) : f; if (!t || !from) return false; const p = findPath(from, t); if (!p) return false; route = p; goal = then || null; if (!p.length && goal) { const g = goal; goal = null; g(); } return true; }
  function walkToNpc(n) {
    if (isNear(n)) { talk(n); return; }
    let spots = n.front ? [n.front] : [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1]].map(([x, y]) => [n.tile[0] + x, n.tile[1] + y]);
    spots = spots.filter(([x, y]) => !isSolid(x, y));
    for (const s of spots) if (walkTo(s[0], s[1], () => talk(n))) return;
  }
  const anchor = (n) => n.front ? [(n.front[0] + 0.5) * TILE, (n.front[1] + 0.5) * TILE] : [n.x, n.y];
  const isNear = (n) => { const [x, y] = anchor(n); return Math.hypot(hero.x - x, (hero.y - y) * 1.1) < (n.front ? 23 : 25); };
  function face(from, x, y) { const dx = x - from.x, dy = y - from.y; return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down'; }

  function step(dt) {
    let vx = 0, vy = 0;
    if (keys.left) vx--; if (keys.right) vx++; if (keys.up) vy--; if (keys.down) vy++;
    if (stick.on) { vx = stick.x; vy = stick.y; }
    const speed = 86; hero.moving = false;
    if (vx || vy) {
      route = []; goal = null; const m = Math.hypot(vx, vy), k = Math.min(1, m) / m * speed * dt, nx = hero.x + vx * k, ny = hero.y + vy * k, stuck = !free(hero.x, hero.y);
      if (stuck || free(nx, hero.y)) hero.x = nx; if (stuck || free(hero.x, ny)) hero.y = ny;
      hero.dir = Math.abs(vx) > Math.abs(vy) * 1.05 ? (vx < 0 ? 'left' : 'right') : vy < 0 ? 'up' : 'down'; hero.moving = true;
    } else if (route.length) {
      let left = speed * dt; hero.moving = true;
      while (left > 0 && route.length) { const [x, y] = route[0], dx = x - hero.x, dy = y - hero.y, d = Math.hypot(dx, dy); if (d <= left) { hero.x = x; hero.y = y; left -= d; route.shift(); } else { hero.x += dx / d * left; hero.y += dy / d * left; left = 0; if (d > 1) hero.dir = face(hero, x, y); } }
      if (!route.length && goal) { const g = goal; goal = null; g(); }
    }
    hero.x = Math.max(8, Math.min(MW * TILE - 8, hero.x)); hero.y = Math.max(24, Math.min(47.9 * TILE, hero.y));
    hero.walk = hero.moving ? hero.walk + dt : 0;
  }

  /* ---------- Entrées ---------- */
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (mode.now === 'play') {
      const d = KEYMAP[e.code]; if (d) { keys[d] = true; hideHint(); e.preventDefault(); return; }
      if ((e.code === 'Space' || e.key === 'Enter') && !(document.activeElement && document.activeElement.closest('#hud'))) { e.preventDefault(); if (near && !e.repeat) talk(near); }
      if (e.key === 'c') openBook(); if (e.key === 'm') openMap();
    } else if (mode.now === 'talk') {
      if (e.key === 'Escape') { endTalk(); e.preventDefault(); }
      else if ((e.code === 'Space' || e.key === 'Enter') && !e.repeat) { if (typing) { finishTyping(); e.preventDefault(); } else if (!document.activeElement?.closest('#dlg')) { e.preventDefault(); $('#opts .btn')?.click(); } }
    } else if (mode.now === 'panel' && e.key === 'Escape') closePanel();
  });
  addEventListener('keyup', (e) => { const d = KEYMAP[e.code]; if (d) keys[d] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; stick.on = false; });
  const down = { x: 0, y: 0, t: 0 };
  cvs.addEventListener('pointerdown', (e) => { if (mode.now === 'talk') { if (typing) finishTyping(); return; } if (mode.now !== 'play' || stick.id !== null) return; stick.id = e.pointerId; down.x = e.clientX; down.y = e.clientY; down.t = performance.now(); try { cvs.setPointerCapture(e.pointerId); } catch { /* pointeur déjà relâché */ } });
  cvs.addEventListener('pointermove', (e) => {
    if (mode.now === 'play' && e.pointerType === 'mouse') { const w = toWorld(e); cvs.style.cursor = npcAt(w) ? 'pointer' : 'default'; }
    if (e.pointerId !== stick.id || mode.now !== 'play') return; const dx = e.clientX - down.x, dy = e.clientY - down.y, d = Math.hypot(dx, dy);
    if (!stick.on && d > 16) { stick.on = true; hideHint(); } if (stick.on) { const k = Math.min(d, 46) / 46; stick.x = dx / d * k; stick.y = dy / d * k; if (k < 0.2) stick.x = stick.y = 0; stick.cx = e.clientX; stick.cy = e.clientY; }
  });
  const release = (e) => { if (e.pointerId !== stick.id) return; stick.id = null; if (stick.on) { stick.on = false; stick.x = stick.y = 0; return; } if (e.type === 'pointerup' && mode.now === 'play') tap(toWorld(e)); };
  cvs.addEventListener('pointerup', release); cvs.addEventListener('pointercancel', release);
  const view = () => { const mx = Math.max(0, MW * TILE - (VW - 1)), my = Math.max(0, MH * TILE - (VH - 1)); return [Math.max(0, Math.min(mx, cam.x - (VW - 1) / 2)), Math.max(0, Math.min(my, cam.y - (VH - 1) / 2))]; };
  const toWorld = (e) => { const r = cvs.getBoundingClientRect(), k = cvs.width / r.width / S, [vx, vy] = view(); return [(e.clientX - r.left) * k + vx, (e.clientY - r.top) * k + vy]; };
  const npcAt = ([x, y]) => { let best = null, bd = touch ? 20 : 15; for (const n of npcs) { const d = Math.hypot(n.x - x, (n.y - (n.cat ? 6 : 13) - y) * 0.75); if (d < bd) { bd = d; best = n; } } if (best) return best; for (const n of npcs) if (n.front && Math.abs(n.x - x) < 24 && y > n.y - 42 && y < n.y + 12) return n; return null; };
  let ping = null;
  function tap(w) { hideHint(); const n = npcAt(w); if (n) { walkToNpc(n); ping = [n.front ? n.x : n.x, n.y + 1, 0]; return; } const t = [Math.floor(w[0] / TILE), Math.floor(w[1] / TILE)]; if (walkTo(...t)) { const e = route.at(-1); ping = e ? [e[0], e[1], 0] : null; } }

  /* ---------- Son : désactivé par défaut ---------- */
  let ac = null, sound = false, timer = null, beat = 0;
  const note = (f, t, len, vol, type = 'triangle') => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + 0.02); };
  const hz = (n) => 220 * 2 ** (n / 12);
  const blip = () => { if (sound) note(hz(12 + (beat++ % 3) * 2), ac.currentTime, 0.05, 0.025, 'square'); };
  const chime = () => { if (sound) [12, 16, 19, 24].forEach((n, i) => note(hz(n), ac.currentTime + i * 0.08, 0.35, 0.07)); };
  function music() {                             // petite boucle pincée, en la mineur
    const chords = [[0, 7, 12, 15], [-4, 3, 8, 12], [3, 10, 15, 19], [-2, 5, 10, 14]], tune = [12, null, 15, 14, 12, null, 10, 7, 8, null, 12, 15, 14, null, 10, null], q = 0.27; let bar = 0, next = ac.currentTime + 0.1;
    timer = setInterval(() => { while (next < ac.currentTime + 1.2) { const c = chords[bar % 4]; for (let i = 0; i < 8; i++) note(hz(c[[0, 2, 1, 3, 2, 1, 3, 2][i]]), next + i * q, 0.7, 0.035); for (let i = 0; i < 4; i++) { const n = tune[(bar % 4) * 4 + i]; if (n !== null) note(hz(n + 12), next + i * 2 * q, 0.9, 0.03); } next += 8 * q; bar++; } }, 300);
  }
  function setSound(on) { sound = on; if (on) { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); music(); } else clearInterval(timer); if (ac && !on) ac.suspend(); $('#btn-sound').setAttribute('aria-pressed', on); $('#btn-sound').setAttribute('aria-label', on ? T.soundOff : T.soundOn); }

  /* ---------- Fiches ---------- */
  function cardHTML(id, inBook) {
    const pr = PROJECTS[id], c = id === 'jeux' ? T.jeux : T.npc[id].card, tags = pr?.tags || c.tags;
    const body = `<h3>${esc(pr?.name || c.t)}</h3>` + (c.s || c.d ? `<p class="sub"><span>${esc(c.s || '')}</span>${c.d ? `<span>${esc(c.d)}</span>` : ''}</p>` : '')
      + (c.p || []).map((p) => `<p>${esc(p)}</p>`).join('') + (c.l ? `<ul>${c.l.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>` : '')
      + (c.figs ? `<div class="figs">${c.figs.map(([n, l]) => `<div><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join('')}</div>` : '')
      + (c.rows ? `<dl>${c.rows.map(([a, x, y]) => `<div><dt>${esc(a)}</dt><dd><span>${esc(x)}</span>${y ? `<span>${esc(y)}</span>` : ''}</dd></div>`).join('')}</dl>` : '')
      + (c.groups ? `<dl>${c.groups.map(([a, l]) => `<div><dt>${esc(a)}</dt><dd class="tags">${l.map((x) => `<span>${esc(x)}</span>`).join('')}</dd></div>`).join('')}</dl>` : '')
      + (tags ? `<div class="tags">${tags.map((x) => `<span>${esc(x)}</span>`).join('')}</div>` : '')
      + (pr?.url && inBook ? `<div class="row"><a class="btn" href="${pr.url}" target="_blank" rel="noopener">${esc(T.visit)}</a></div>` : '')
      + (c.page ? `<div class="row"><a class="btn" href="${c.page.url}">${esc(c.page.t)}</a></div>` : '')
      + (c.contact ? `<div class="row"><a class="btn" data-cv href="${LINKS.cv[lang]}" download>${esc(T.cv)}</a></div><div class="contact"><a href="mailto:${LINKS.mail}"><span>${esc(T.email)}</span><b>${LINKS.mail}</b></a><a href="${LINKS.telHref}"><span>${esc(T.phone)}</span><b>${LINKS.tel}</b></a><a href="${LINKS.linkedin}" target="_blank" rel="noopener"><span>LinkedIn</span><b>Théo Le Sommier</b></a></div>` : '');
    return pr ? `<article class="fiche proj"><img src="/village/img/${pr.img}.webp" alt="${esc(pr.name)}" width="1120" height="700"><div>${body}</div></article>` : `<article class="fiche">${body}</article>`;
  }

  /* ---------- Dialogues ---------- */
  let typing = null, talking = null;
  function type(text, done) {
    const el = $('#say'); let i = 0; if (calm) { el.textContent = text; done(); return; }
    const draw = () => { el.textContent = text.slice(0, i); const rest = document.createElement('i'); rest.textContent = text.slice(i); rest.setAttribute('aria-hidden', 'true'); el.append(rest); };
    draw(); typing = { end() { clearInterval(typing.id); typing = null; el.textContent = text; done(); } };
    typing.id = setInterval(() => { i += 2; if (i % 6 === 0) blip(); if (i >= text.length) typing.end(); else draw(); }, 32);
  }
  const finishTyping = () => typing?.end();
  function options(list) { const o = $('#opts'); o.replaceChildren(...list.map(([label, fn, line]) => { const x = document.createElement('button'); x.className = 'btn' + (line ? ' line' : ''); x.textContent = label; x.onclick = fn; return x; })); if (!touch) o.firstChild?.focus({ preventScroll: true }); }
  function portrait(n) { const g = $('#face').getContext('2d'); g.clearRect(0, 0, 18, 17); if (n.cat) g.drawImage(CAT[0], 0, 2); else if (n.sign) { g.imageSmoothingEnabled = false; g.drawImage(Props.panneau(), 0, 0, 28, 28, 0, 1, 18, 18); } else g.drawImage(n.sheet.down[0], 0, n.sheet === undefined ? 0 : -1); }
  function talk(n) {
    route = []; goal = null; for (const k in keys) keys[k] = false; stick.on = false; stick.id = null; stick.x = stick.y = 0; mode.now = 'talk'; $('#hud').hidden = true; talking = n; hideHint(); $('#act').hidden = true; $('#zone').classList.remove('on');
    hero.dir = face(hero, n.x, n.y - (n.front ? 14 : 0)); if (!n.stall && n.sheet) n.dir = face(n, hero.x, hero.y);
    const d = $('#dlg'); d.hidden = false; $('#card').replaceChildren(); $('#opts').replaceChildren(); portrait(n);
    const close = [[T.close, endTalk]];
    if (n.sign || n.cat) { d.querySelector('h2').textContent = n.sign ? T.signName : T.catName; type(n.sign ? T.signs[n.sign] : T.cat, () => options(close)); return; }
    const t = T.npc[n.id], cardId = CARD_OF[n.id] || n.id, others = ALL.filter((x) => x !== 'theo').every((x) => found.has(x)); d.querySelector('h2').textContent = t.name;
    type(n.id === 'theo' && others ? t.all[0] : t.say[0], () => {
      discover(cardId); const c = $('#card'); c.innerHTML = cardHTML(cardId); c.scrollTop = 0;
      if (!t.after) { options(close); const u = PROJECTS[n.id]?.url; if (u) { const a = document.createElement('a'); a.className = 'btn'; a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = T.visit; $('#opts .btn').classList.add('line'); $('#opts').append(a); } return; }
      options([[T.next, () => { c.replaceChildren(); $('#opts').replaceChildren(); type(t.after, () => options(t.choices.map(([k, label], i) => [label, k === 'walk' ? endTalk : () => { $('#opts').replaceChildren(); type(t.rush, () => options([[T.notebook, () => { endTalk(); revealAll(); openBook(); }]])); }, i > 0]))); }]]);
    });
  }
  function endTalk() { if (typing) { clearInterval(typing.id); typing = null; } $('#dlg').hidden = true; $('#hud').hidden = false; if (fresh) { fresh = false; $('#btn-book').classList.add('new'); setTimeout(() => $('#btn-book').classList.remove('new'), 700); } if (talking?.sheet && !talking.stall) talking.dir = 'down'; talking = null; mode.now = 'play'; if (!touch) cvs.focus({ preventScroll: true }); savePos(); if (firstTalk) { firstTalk = false; showHint(); } }
  let firstTalk = false, fresh = false;
  function discover(id) { if (!ALL.includes(id) || found.has(id)) return; found.add(id); store.set('found', [...found]); chime(); count(); fresh = true; }
  function revealAll() { ALL.forEach((id) => found.add(id)); store.set('found', [...found]); count(); }
  const count = () => { $('#count').textContent = `${found.size}/${ALL.length}`; };
  const savePos = () => store.set('pos', [Math.round(hero.x), Math.round(hero.y)]);

  /* ---------- Carnet et carte ---------- */
  const PLACE_OF = { garde: 'porte', crieuse: 'place', guilde: 'guilde', tma: 'marche', tour: 'tour', echoppe: 'echoppe', atelier: 'atelier', ecole: 'ecole', forge: 'forge', voyageuse: 'roulotte', jeux: 'jeux', theo: 'taverne' };
  const placeOf = (id) => PLACE_OF[id] || 'marche';
  let tab = 'profil', panel = null, opener = null;
  function openPanel(kind) { if (mode.now !== 'play') return; for (const k in keys) keys[k] = false; opener = document.activeElement; mode.now = 'panel'; panel = kind; route = []; goal = null; $('#panel').hidden = false; $('#act').hidden = true; hideHint(); drawPanel(); $('#panel-body').scrollTop = 0; $('#panel-close').focus({ preventScroll: true }); }
  const openBook = () => openPanel('book'), openMap = () => openPanel('map');
  function closePanel() { $('#panel').hidden = true; mode.now = 'play'; panel = null; (touch ? null : opener || cvs)?.focus?.({ preventScroll: true }); }
  function drawPanel() {
    $('#panel-close').textContent = T.back; $('#panel-title').textContent = panel === 'book' ? T.notebookTitle : T.mapTitle; const body = $('#panel-body');
    if (panel === 'book') {
      const ids = SECTIONS.find(([k]) => k === tab)[1];
      body.innerHTML = `<div class="lead"><p>${esc(T.notebookText)}</p>${found.size < ALL.length ? `<button class="btn line" id="reveal">${esc(T.reveal)}</button>` : ''}</div><div class="tabs" role="tablist">${SECTIONS.map(([k]) => `<button role="tab" id="tab-${k}" aria-selected="${k === tab}">${esc(T.sections[k])}</button>`).join('')}</div><div class="pages">${ids.map((id) => found.has(id) ? cardHTML(id, true) : `<div class="lock"><div><span>${esc(T.locked)}</span><b>${esc(T.places[placeOf(id)][0])}</b></div><button class="btn line" data-go="${placeOf(id)}">${esc(T.go)}</button></div>`).join('')}</div>`;
      body.querySelectorAll('[role=tab]').forEach((x) => { x.onclick = () => { tab = x.id.slice(4); const s = $('.tabs').scrollLeft; drawPanel(); $('.tabs').scrollLeft = s; $('#tab-' + tab).scrollIntoView({ block: 'nearest', inline: 'center' }); body.scrollTop = 0; $('#tab-' + tab).focus({ preventScroll: true }); }; });
      const rv = $('#reveal'); if (rv) rv.onclick = () => { revealAll(); drawPanel(); };
    } else {
      const keysP = Object.keys(PLACES), here = zoneNow();
      body.innerHTML = `<p class="lead">${esc(T.mapText)}</p><div class="mapwrap"><div class="mapbox"><canvas id="mini" width="${MW * 8}" height="${Math.round(47.6 * 8)}"></canvas>${keysP.map((k, i) => `<button data-go="${k}" class="${k === here ? 'me' : ''}" style="left:${PLACES[k].c[0] / MW * 100}%;top:${(PLACES[k].c[1] - 2.6) / 47.6 * 100}%" aria-label="${esc(T.places[k][0])}">${i + 1}</button>`).join('')}</div><div class="places">${keysP.map((k, i) => `<button data-go="${k}"><i>${i + 1}</i><span><b>${esc(T.places[k][1])}</b><span>${esc(T.places[k][0])}</span></span></button>`).join('')}</div></div>`;
      const g = $('#mini').getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(mini(), 0, 0, MW * 8, MH * 8);
    }
    body.querySelectorAll('[data-go]').forEach((x) => { x.onclick = () => travel(x.dataset.go); });
  }
  let miniC = null; const mini = () => { if (miniC) return miniC; miniC = canvas(MW * TILE, MH * TILE); const g = miniC.getContext('2d'); g.drawImage(ground, 0, 0); for (const o of [...objs].sort((p, q) => p.base - q.base)) g.drawImage(o.fountain ? FONT : o.s, o.x, o.fountain ? o.base - 62 : o.y); return miniC; };
  const wait = (ms) => new Promise((r) => { setTimeout(r, calm ? 0 : ms); });
  async function travel(k) { $('#fade').classList.add('on'); await wait(300); closePanel(); const [x, y] = PLACES[k].at; hero.x = x * TILE; hero.y = y * TILE; hero.dir = 'up'; cam.x = hero.x; cam.y = hero.y; zone = null; savePos(); await wait(120); $('#fade').classList.remove('on'); }

  /* ---------- Interface ---------- */
  const showHint = () => { const h = $('#hint'); h.textContent = touch ? T.hintTouch : T.hintKeys; h.hidden = false; };
  const hideHint = () => { $('#hint').hidden = true; };
  let zone = null, zoneT;
  const zoneNow = () => { let best = null, bd = 1; for (const k in PLACES) { const { c, r } = PLACES[k], d = Math.hypot(hero.x / TILE - c[0], hero.y / TILE - c[1]) / r; if (d < bd) { bd = d; best = k; } } return best; };
  function checkZone() { const z = zoneNow(); if (z === zone || !z) { if (!z) zone = null; return; } zone = z; const el = $('#zone'); el.children[0].textContent = T.places[z][0]; el.children[1].textContent = T.places[z][1]; el.classList.add('on'); clearTimeout(zoneT); zoneT = setTimeout(() => el.classList.remove('on'), 2600); }
  function texts() {
    T = TXT[lang]; document.documentElement.lang = lang; $('#title .job').textContent = T.job; $('#title .avail').textContent = T.avail; $('#start').textContent = saved ? T.resume : T.enter;
    $('#title-lang').textContent = lang === 'fr' ? 'English' : 'Français'; $('#title h1').textContent = T.title.replace('Le ', 'Le\u00a0'); $('#btn-book span').textContent = T.notebook; $('#btn-map span').textContent = T.map; $('#btn-lang').textContent = lang === 'fr' ? 'EN' : 'FR'; $('#btn-lang').setAttribute('aria-label', T.lang); $('#btn-sound').setAttribute('aria-label', sound ? T.soundOff : T.soundOn); count(); zone = null;
  }
  const swap = () => { lang = lang === 'fr' ? 'en' : 'fr'; texts(); window.villageLang?.(lang); if (!$('#act').hidden) near = undefined; };
  $('#title-lang').onclick = swap; $('#btn-lang').onclick = () => { if (mode.now === 'play') swap(); }; $('#btn-sound').onclick = () => setSound(!sound); $('#btn-book').onclick = openBook; $('#btn-map').onclick = openMap; $('#panel-close').onclick = closePanel; $('#act').onclick = () => near && talk(near);
  $('#dlg').addEventListener('click', (e) => { if (typing && !e.target.closest('button,a')) finishTyping(); });
  $('#start').onclick = async () => {
    $('#fade').classList.add('on'); await wait(300); $('#title').hidden = true; $('#hud').hidden = false;
    if (saved) { [hero.x, hero.y] = saved; hero.dir = 'down'; } cam.x = hero.x; cam.y = hero.y; mode.now = 'play'; resize(); $('#fade').classList.remove('on'); cvs.focus({ preventScroll: true });
    if (saved) { showHint(); return; }
    firstTalk = true; await wait(350); const g = npcs.find((n) => n.id === 'garde'); if (mode.now === 'play') walkTo(27, 41, () => talk(g));
  };
  texts();

  /* ---------- Dessin ---------- */
  const list = [...objs];
  function draw(t, dt) {
    let tx, ty;
    if (mode.now === 'title') { tx = CX * TILE + (calm ? 0 : Math.sin(t * 0.16) * 30); ty = (VH - 1) / 2; }
    else { tx = hero.x; ty = hero.y - 12; if (mode.now === 'talk' && talking) { const q = cvs.width / cvs.clientWidth / S, top = $('#dlg').getBoundingClientRect().top * q; tx = (hero.x + talking.x) / 2; ty = talking.y - (talking.stall ? 12 : 15) + Math.min(10, Math.abs(hero.y - talking.y) / 2) - top / 2 + (VH - 1) / 2; } }
    const k = mode.now === 'title' || calm ? 1 : 1 - Math.exp(-dt * 7); cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
    let [vx, vy] = view(); if (mode.now === 'talk') vy = Math.min(vy + Math.max(0, cam.y - (VH - 1) / 2 - vy), MH * TILE + 400);
    const ox = Math.floor(vx), oy = Math.floor(vy);
    b.fillStyle = '#18291f'; b.fillRect(0, 0, VW, VH); b.drawImage(ground, -ox, -oy);
    if (oy + VH > MH * TILE) { const gy = MH * TILE - oy; b.save(); b.translate(0, gy); b.scale(1, -1); b.drawImage(ground, 0, MH * TILE - 200, MW * TILE, 200, -ox, -200, MW * TILE, 200); b.restore(); }
    // Reflets sur l'eau
    for (let i = 0; i < 90; i++) { const x = (i * 97 + 13) % (MW * TILE), wy = riverY(x / TILE) * TILE + ((i * 37) % 34) - 15; if (x < ox - 8 || x > ox + VW || wy < oy || wy > oy + VH || BRIDGES.some(([bx, w]) => Math.abs(x / TILE + 0.3 - bx) < w + 0.5)) continue; const ph = (t * 0.55 + i * 0.37) % 1; if (ph < 0.5) { b.fillStyle = ph < 0.25 ? '#a9d9dc' : '#7fbccb'; b.fillRect(x - ox + Math.round(ph * 8), Math.round(wy) - oy, ph < 0.25 ? 5 : 3, 1); } }
    if (ping) { ping[2] += dt; const r = Math.round(3 + ping[2] * 14); if (ping[2] > 0.45) ping = null; else { b.fillStyle = '#ffe27a'; const px = Math.round(ping[0]) - ox, py = Math.round(ping[1]) - oy; for (const [dx, dy] of [[-r, 0], [r, 0], [0, -r * 0.6], [0, r * 0.6]]) b.fillRect(px + dx - 1, Math.round(py + dy) - 1, 3, 2); } }
    // Personnages et décor, du fond vers l'avant
    const draws = [];
    for (const o of list) { if (o.fountain) draws.push([o.base, () => fountain(o, ox, oy, t)]); else if (o.x < ox + VW && o.x + o.s.width > ox && o.y < oy + VH && o.y + o.s.height > oy) draws.push([o.base, () => { const hide = mode.now !== 'title' && !o.solid && o.base > hero.y && hero.x > o.x + 3 && hero.x < o.x + o.s.width - 3 && hero.y - 10 > o.y + 4 && hero.y < o.y + o.s.height - 2 && o.s.height > 30; if (hide) b.globalAlpha = 0.45; b.drawImage(o.s, o.x - ox, o.y - oy); b.globalAlpha = 1; }]); }
    for (const n of npcs) { if (n.sign || n.x < ox - 20 || n.x > ox + VW + 20 || n.y < oy - 20 || n.y > oy + VH + 40) continue; draws.push([n.y, () => { if (n.cat) { b.drawImage(CAT[Math.floor(t * 1.4) % 2], Math.round(n.x - 9) - ox, Math.round(n.y - 14) - oy); return; } person(n.sheet[n.dir][0], n.x, n.y, Math.sin(t * 2.4 + n.phase) > 0.35 && !calm, ox, oy, !n.stall); }]); }
    for (const h of hens) draws.push([h.y, () => { const s = HEN[h.vx || h.vy ? Math.floor(t * 9) % 2 : 0]; b.save(); b.translate(Math.round(h.x) - ox, Math.round(h.y) - oy); if (h.flip) b.scale(-1, 1); b.fillStyle = 'rgba(28,22,48,.26)'; b.fillRect(-5, -2, 10, 2); b.drawImage(s, -7, -13); b.restore(); }]);
    if (mode.now !== 'title') draws.push([hero.y, () => person(heroSheet[hero.dir][hero.moving ? [1, 0, 2, 0][Math.floor(hero.walk * 8) % 4] : 0], hero.x, hero.y, !hero.moving && Math.sin(t * 2.2) > 0.4 && !calm, ox, oy, true)]);
    draws.sort((p, q) => p[0] - q[0]); for (const d of draws) d[1]();
    // Fumées, lumières, feuilles, pigeons
    if (!calm) for (const [x, y] of smokeAt) for (let i = 0; i < 5; i++) { const a = (t * 0.28 + i / 5) % 1, r = Math.round(2 + a * 4); b.globalAlpha = (1 - a) * 0.55; b.fillStyle = '#efe9e2'; const px = Math.round(x + Math.sin(a * 5 + i) * 3 + a * 12) - ox, py = Math.round(y - a * 30) - oy; b.fillRect(px - r, py - r + 1, r * 2, r * 2 - 2); b.fillRect(px - r + 1, py - r, r * 2 - 2, r * 2); } b.globalAlpha = 1;
    { const sx = Math.round(44.4 * TILE) - ox, sy = Math.round(42.1 * TILE) - 22 - oy; if (!calm) for (let i = 0; i < 3; i++) { const a = (t * 0.5 + i / 3) % 1; b.globalAlpha = (1 - a) * 0.8; b.fillStyle = '#fffaf0'; b.fillRect(sx - 3 + i * 3 + Math.round(Math.sin(a * 7 + i)), sy - Math.round(a * 9), 1, 3); } b.globalAlpha = 1; }
    b.globalCompositeOperation = 'lighter'; for (const [x, y, r] of lights) { if (x < ox - 40 || x > ox + VW + 40 || y < oy - 40 || y > oy + VH + 40) continue; const f = r * (calm ? 1 : 1 + Math.sin(t * 7 + x) * 0.04); b.globalAlpha = 0.6; b.drawImage(GLOW, x - ox - f, y - oy - f, f * 2, f * 2); } b.globalAlpha = 1; b.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 4; i++) { const a = t * (0.5 + i * 0.07) + i * 1.7, x = 9.5 * TILE + Math.cos(a) * (46 + i * 7), y = 9 * TILE + Math.sin(a) * (20 + i * 4), s = PIG[Math.floor(t * 8 + i) % 2]; b.save(); b.translate(Math.round(x) - ox, Math.round(y) - oy); if (Math.sin(a) > 0) b.scale(-1, 1); b.drawImage(s, -7, -6); b.restore(); }
    for (const l of leaves) { l.y += l.s * dt; l.x += Math.sin(t * 1.3 + l.p) * 9 * dt + 5 * dt; const x = ((l.x - ox) % (VW + 20) + VW + 20) % (VW + 20) - 10, y = ((l.y - oy) % (VH + 20) + VH + 20) % (VH + 20) - 10, f = Math.sin(t * 3 + l.p * 2) > 0; b.fillStyle = l.c; b.fillRect(x | 0, y | 0, f ? 3 : 2, f ? 1 : 2); }
    // Bulles « ! » des habitants pas encore rencontrés
    if (mode.now === 'play') for (const n of npcs) { if (n.sign || n.cat || found.has(CARD_OF[n.id] || n.id)) continue; const y = n.y - (n.stall && n.id !== 'theo' ? 59 : 46) + Math.round(calm ? 0 : Math.sin(t * 4 + n.phase) * 1.4); b.drawImage(MARK, Math.round(n.x - 6) - ox, Math.round(y) - oy); }
    ctx.fillStyle = INK; ctx.fillRect(0, 0, cvs.width, cvs.height); ctx.drawImage(buf, -Math.round((vx - ox) * S), -Math.round((vy - oy) * S), VW * S, VH * S);
    if (stick.on) { const q = cvs.width / cvs.clientWidth, dx = stick.cx - down.x, dy = stick.cy - down.y, d = Math.hypot(dx, dy) || 1, m = Math.min(46, d); ctx.globalAlpha = 0.5; ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(down.x * q, down.y * q, 52 * q, 0, 7); ctx.fill(); ctx.globalAlpha = 0.95; ctx.fillStyle = '#f0c419'; ctx.beginPath(); ctx.arc((down.x + dx / d * m) * q, (down.y + dy / d * m) * q, 22 * q, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  }
  function person(s, x, y, breathe, ox, oy, shadow) { const px = Math.round(x - 9) - ox, py = Math.round(y - 26) - oy; if (shadow) { b.fillStyle = 'rgba(28,22,48,.3)'; b.fillRect(px + 3, py + 24, 13, 3); b.fillRect(px + 5, py + 23, 9, 5); } if (breathe) { b.drawImage(s, 0, 17, 18, 11, px, py + 17, 18, 11); b.drawImage(s, 0, 0, 18, 17, px, py + 1, 18, 17); } else b.drawImage(s, px, py); }
  function fountain(o, ox, oy, t) { const x = o.x - ox, y = Math.round(o.base - 62) - oy; b.drawImage(FONT, x, y); b.fillStyle = '#cfeeea'; for (let i = 0; i < 16; i++) { const a = ((calm ? 0.4 : t * 0.9) + i / 16) % 1, s = i % 2 ? 1 : -1, r = 8 + (i % 4) * 3.4; b.fillRect(Math.round(x + 32 + s * (11 + a * r * 0.7)), Math.round(y + 19 + a * a * 25), 1, 3); } b.fillStyle = '#7fbccb'; for (let i = 0; i < 6; i++) { const a = ((calm ? 0.3 : t * 0.7) + i / 6) % 1; b.globalAlpha = 1 - a; b.fillRect(Math.round(x + 32 + (i % 2 ? 1 : -1) * (14 + a * 8)) - 2, y + 44 + (i % 3) * 2, 4, 1); } b.globalAlpha = 1; }
  function animals(dt) { if (calm) return; for (const h of hens) { h.t -= dt; if (h.t < 0) { h.t = 0.6 + Math.random() * 2.4; if (h.vx || h.vy || Math.random() < 0.3) h.vx = h.vy = 0; else { const a = Math.hypot(h.hx - h.x, h.hy - h.y) > 26 ? Math.atan2(h.hy - h.y, h.hx - h.x) : Math.random() * 6.28; h.vx = Math.cos(a) * 14; h.vy = Math.sin(a) * 9; h.flip = h.vx < 0; } } const nx = h.x + h.vx * dt, ny = h.y + h.vy * dt; if (!isSolid(Math.floor(nx / TILE), Math.floor(ny / TILE))) { h.x = nx; h.y = ny; } else h.vx = h.vy = 0; } }

  let last = 0, clock = 0;
  function frame(ms) {
    const dt = Math.min(0.05, (ms - last) / 1000 || 0); last = ms; clock += dt;
    if (mode.now !== 'panel') {
      if (mode.now === 'play') { step(dt); checkZone(); let n = null, bd = 1e9; for (const c of npcs) if (isNear(c)) { const [x, y] = anchor(c), d = Math.hypot(hero.x - x, hero.y - y); if (d < bd) { bd = d; n = c; } } if (n !== near) { near = n; const a = $('#act'); a.hidden = !n; if (n) { a.textContent = n.sign ? T.read : T.talk; hideHint(); } } else if (n && $('#act').hidden && mode.now === 'play') $('#act').hidden = false; }
      animals(dt); draw(clock, dt);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  addEventListener('pagehide', () => { if (mode.now !== 'title') savePos(); });
  // Pratique pour déboguer depuis la console.
  window.__village = { hero, npcs, found, mode, isSolid, findPath, tileOf, travel, talk, endTalk, cam, get S() { return S; }, view };
}
