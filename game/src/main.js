// main.js — Twin Lanterns, a spot-the-difference hunt in six pictures.
// Two near-identical panels, a clock that bites, three hints per picture,
// and a streak bonus for finding differences back to back. Click either
// panel; a ring lands on both. Wrong clicks cost five seconds.

import { Painter } from './paint.js';
import { SCENES, PANEL_W, PANEL_H } from './scenes.js';
import { Chimes } from './audio.js';

const W = 1280;
const H = 720;
const LEFT = { x: 36, y: 168 };
const RIGHT = { x: 684, y: 168 };
const LEVELS = [
  { scene: 0, diffs: 7, seconds: 150 },
  { scene: 1, diffs: 8, seconds: 150 },
  { scene: 2, diffs: 9, seconds: 165 },
  { scene: 3, diffs: 10, seconds: 180 },
  { scene: 4, diffs: 11, seconds: 195 },
  { scene: 5, diffs: 12, seconds: 210 },
];

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const chimes = new Chimes();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 1);

const game = {
  mode: 'title', // title | play | clear | over | win
  level: 0,
  active: [], // difference indices switched on in the right panel
  found: new Set(),
  timeLeft: 0,
  hints: 3,
  hintPulse: null, // {x, y, until}
  score: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  message: '',
  messageUntil: 0,
  rings: [], // expanding celebration rings {x, y, born, panel}
  wrongMarks: [], // {x, y, panel, until}
  cursor: { x: PANEL_W / 2, y: PANEL_H / 2, panel: 0, shown: false },
  lastTickSecond: -1,
  startedAt: 0,
};

function shuffledDiffs(scene, count, rngSeed) {
  let s = (rngSeed * 2654435761) >>> 0;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const idx = scene.diffs.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx.slice(0, count).sort((a, b) => a - b);
}

function startLevel(level) {
  const spec = LEVELS[level];
  const scene = SCENES[spec.scene];
  game.level = level;
  game.active = shuffledDiffs(scene, spec.diffs, seed + level * 17);
  game.found = new Set();
  game.timeLeft = spec.seconds;
  game.hints = 3;
  game.hintPulse = null;
  game.streak = 0;
  game.rings = [];
  game.wrongMarks = [];
  game.mode = 'play';
  game.message = `${scene.name} — find ${spec.diffs} differences`;
  game.messageUntil = performance.now() + 2600;
}

function startRun() {
  game.score = 0;
  game.mistakes = 0;
  game.bestStreak = 0;
  startLevel(0);
}

function remaining() {
  return game.active.length - game.found.size;
}

function say(text, ms = 2200) {
  game.message = text;
  game.messageUntil = performance.now() + ms;
}

function guess(panelX, panelY, panel) {
  if (game.mode !== 'play') return;
  const scene = SCENES[LEVELS[game.level].scene];
  for (const i of game.active) {
    if (game.found.has(i)) continue;
    const d = scene.diffs[i];
    if (Math.hypot(panelX - d.x, panelY - d.y) <= d.r + 8) {
      game.found.add(i);
      game.streak += 1;
      game.bestStreak = Math.max(game.bestStreak, game.streak);
      const gained = 100 + (game.streak - 1) * 25;
      game.score += gained;
      chimes.found(game.streak - 1);
      const now = performance.now();
      game.rings.push({ x: d.x, y: d.y, panel: 0, born: now });
      game.rings.push({ x: d.x, y: d.y, panel: 1, born: now });
      say(`Found: ${d.label}  +${gained}`, 2400);
      if (remaining() === 0) finishLevel();
      return;
    }
  }
  game.mistakes += 1;
  game.streak = 0;
  game.timeLeft = Math.max(0, game.timeLeft - 5);
  chimes.wrong();
  game.wrongMarks.push({ x: panelX, y: panelY, panel, until: performance.now() + 700 });
  say('Nothing different there — five seconds gone.', 1600);
  if (game.timeLeft <= 0) gameOver();
}

function finishLevel() {
  const bonus = Math.ceil(game.timeLeft) * 2 + game.hints * 50;
  game.score += bonus;
  chimes.clear();
  if (game.level >= LEVELS.length - 1) {
    game.mode = 'win';
  } else {
    game.mode = 'clear';
    say(`Picture complete — time and hint bonus +${bonus}`, 4000);
  }
}

function gameOver() {
  game.mode = 'over';
  chimes.wrong();
}

function useHint() {
  if (game.mode !== 'play' || game.hints <= 0) return;
  const scene = SCENES[LEVELS[game.level].scene];
  const left = game.active.filter((i) => !game.found.has(i));
  if (!left.length) return;
  const pick = left[Math.floor(Math.random() * left.length)];
  const d = scene.diffs[pick];
  game.hints -= 1;
  game.score = Math.max(0, game.score - 40);
  game.hintPulse = { x: d.x, y: d.y, until: performance.now() + 2600 };
  chimes.hint();
  say(`A lantern glows near something different… (${game.hints} hints left)`, 2400);
}

// ---------- drawing ----------

function panelFrame(origin, label) {
  ctx.fillStyle = '#f6ead8';
  ctx.beginPath();
  ctx.roundRect(origin.x - 10, origin.y - 10, PANEL_W + 20, PANEL_H + 20, 18);
  ctx.fill();
  ctx.strokeStyle = '#8a6a52';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#5b4232';
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, origin.x + PANEL_W / 2, origin.y - 22);
}

function drawPanels(now) {
  const scene = SCENES[LEVELS[game.level].scene];
  panelFrame(LEFT, 'THE FIRST PICTURE');
  panelFrame(RIGHT, 'THE SECOND PICTURE');
  for (const [origin, panel] of [[LEFT, 0], [RIGHT, 1]]) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(origin.x, origin.y, PANEL_W, PANEL_H, 10);
    ctx.clip();
    const painter = new Painter(ctx, origin.x, origin.y);
    scene.paint(painter, panel === 1 ? new Set(game.active) : new Set());
    // found markers on both panels
    for (const i of game.found) {
      const d = scene.diffs[i];
      const pulse = 1 + Math.sin(now / 320) * 0.05;
      ctx.strokeStyle = '#2f9e6e';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(origin.x + d.x, origin.y + d.y, Math.max(20, d.r * 0.82) * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(origin.x + d.x, origin.y + d.y, Math.max(20, d.r * 0.82) * pulse + 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#2f9e6e';
      ctx.beginPath();
      ctx.arc(origin.x + d.x + Math.max(20, d.r * 0.82) * 0.72, origin.y + d.y - Math.max(20, d.r * 0.82) * 0.72, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      const bx = origin.x + d.x + Math.max(20, d.r * 0.82) * 0.72;
      const by = origin.y + d.y - Math.max(20, d.r * 0.82) * 0.72;
      ctx.moveTo(bx - 5, by);
      ctx.lineTo(bx - 1.5, by + 4);
      ctx.lineTo(bx + 5.5, by - 4.5);
      ctx.stroke();
    }
    // hint glow
    if (game.hintPulse && now < game.hintPulse.until) {
      const t = (game.hintPulse.until - now) / 2600;
      const r = 86 + Math.sin(now / 160) * 12;
      const g = ctx.createRadialGradient(origin.x + game.hintPulse.x, origin.y + game.hintPulse.y, 0,
        origin.x + game.hintPulse.x, origin.y + game.hintPulse.y, r);
      g.addColorStop(0, `rgba(255,214,120,${0.4 * Math.min(1, t * 2)})`);
      g.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(origin.x + game.hintPulse.x, origin.y + game.hintPulse.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(232,161,60,${0.75 * Math.min(1, t * 2)})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 7]);
      ctx.beginPath();
      ctx.arc(origin.x + game.hintPulse.x, origin.y + game.hintPulse.y, r * 0.82, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }
  // celebration rings and wrong marks float above the frames
  game.rings = game.rings.filter((r) => now - r.born < 650);
  for (const r of game.rings) {
    const origin = r.panel === 0 ? LEFT : RIGHT;
    const t = (now - r.born) / 650;
    ctx.strokeStyle = `rgba(47,158,110,${1 - t})`;
    ctx.lineWidth = 5 * (1 - t) + 1;
    ctx.beginPath();
    ctx.arc(origin.x + r.x, origin.y + r.y, 24 + t * 58, 0, Math.PI * 2);
    ctx.stroke();
  }
  game.wrongMarks = game.wrongMarks.filter((m) => now < m.until);
  for (const m of game.wrongMarks) {
    const origin = m.panel === 0 ? LEFT : RIGHT;
    ctx.strokeStyle = '#d95f4b';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(origin.x + m.x - 13, origin.y + m.y - 13);
    ctx.lineTo(origin.x + m.x + 13, origin.y + m.y + 13);
    ctx.moveTo(origin.x + m.x + 13, origin.y + m.y - 13);
    ctx.lineTo(origin.x + m.x - 13, origin.y + m.y + 13);
    ctx.stroke();
  }
  if (game.cursor.shown && game.mode === 'play') {
    const origin = game.cursor.panel === 0 ? LEFT : RIGHT;
    ctx.strokeStyle = '#33455e';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(origin.x + game.cursor.x, origin.y + game.cursor.y, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(origin.x + game.cursor.x - 24, origin.y + game.cursor.y);
    ctx.lineTo(origin.x + game.cursor.x - 8, origin.y + game.cursor.y);
    ctx.moveTo(origin.x + game.cursor.x + 8, origin.y + game.cursor.y);
    ctx.lineTo(origin.x + game.cursor.x + 24, origin.y + game.cursor.y);
    ctx.moveTo(origin.x + game.cursor.x, origin.y + game.cursor.y - 24);
    ctx.lineTo(origin.x + game.cursor.x, origin.y + game.cursor.y - 8);
    ctx.moveTo(origin.x + game.cursor.x, origin.y + game.cursor.y + 8);
    ctx.lineTo(origin.x + game.cursor.x, origin.y + game.cursor.y + 24);
    ctx.stroke();
  }
}

function drawHud(now) {
  const scene = SCENES[LEVELS[game.level].scene];
  ctx.fillStyle = '#fdf6e9';
  ctx.textAlign = 'left';
  ctx.font = '700 34px Georgia, serif';
  ctx.fillText('Twin Lanterns', 36, 52);
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillStyle = '#d9c9ae';
  ctx.fillText(`${scene.name} · picture ${game.level + 1} of ${LEVELS.length}`, 36, 82);

  // remaining counter, big and unmissable
  const left = remaining();
  ctx.fillStyle = '#f4c95d';
  ctx.beginPath();
  ctx.roundRect(508, 18, 264, 76, 16);
  ctx.fill();
  ctx.fillStyle = '#4c3627';
  ctx.textAlign = 'center';
  ctx.font = '700 44px Georgia, serif';
  ctx.fillText(`${left} to find`, 640, 66);
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText(`${game.found.size} of ${game.active.length} differences found`, 640, 88);

  // timer bar
  const spec = LEVELS[game.level];
  const frac = Math.max(0, game.timeLeft / spec.seconds);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.roundRect(36, 108, 1208, 16, 8);
  ctx.fill();
  ctx.fillStyle = game.timeLeft < 20 ? '#e86a6a' : game.timeLeft < 45 ? '#f4a259' : '#5fb8a6';
  ctx.beginPath();
  ctx.roundRect(36, 108, Math.max(16, 1208 * frac), 16, 8);
  ctx.fill();
  const mm = Math.floor(game.timeLeft / 60);
  const ss = String(Math.floor(game.timeLeft % 60)).padStart(2, '0');
  ctx.fillStyle = '#fdf6e9';
  ctx.textAlign = 'right';
  ctx.font = '700 30px Georgia, serif';
  ctx.fillText(`${mm}:${ss}`, 1244, 56);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#d9c9ae';
  ctx.fillText(`score ${game.score} · streak ×${game.streak}`, 1244, 82);

  // progress pips + hints under the panels
  const total = game.active.length;
  for (let i = 0; i < total; i++) {
    const x = 640 - (total - 1) * 17 + i * 34;
    ctx.fillStyle = i < game.found.size ? '#2f9e6e' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(x, 672, 10, 0, Math.PI * 2);
    ctx.fill();
    if (i < game.found.size) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x - 4.5, 672);
      ctx.lineTo(x - 1, 676);
      ctx.lineTo(x + 5, 667);
      ctx.stroke();
    }
  }
  ctx.textAlign = 'left';
  ctx.font = '700 19px Georgia, serif';
  ctx.fillStyle = '#f4c95d';
  ctx.fillText('●'.repeat(game.hints) + '○'.repeat(3 - game.hints), 36, 678);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#d9c9ae';
  ctx.fillText('H hint (−40) · wrong click −5s', 128, 678);
  ctx.textAlign = 'right';
  ctx.fillText('click either picture · arrows + Enter · P pause · M mute', 1244, 678);

  if (game.message && now < game.messageUntil) {
    ctx.textAlign = 'center';
    ctx.font = 'italic 700 21px Georgia, serif';
    ctx.fillStyle = 'rgba(38,32,48,0.72)';
    const w = ctx.measureText(game.message).width + 44;
    ctx.beginPath();
    ctx.roundRect(640 - w / 2, 128, w, 34, 17);
    ctx.fill();
    ctx.fillStyle = '#fdf6e9';
    ctx.fillText(game.message, 640, 151);
  }
}

function overlay(title, lines, prompt) {
  ctx.fillStyle = 'rgba(24,20,38,0.66)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fdf6e9';
  ctx.beginPath();
  ctx.roundRect(340, 196, 600, 330, 22);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#4c3627';
  ctx.textAlign = 'center';
  ctx.font = '700 44px Georgia, serif';
  ctx.fillText(title, 640, 268);
  ctx.font = '20px Georgia, serif';
  lines.forEach((line, i) => ctx.fillText(line, 640, 316 + i * 32));
  ctx.fillStyle = '#c94f4f';
  ctx.beginPath();
  ctx.roundRect(490, 452, 300, 52, 26);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText(prompt, 640, 486);
}

function draw(now) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#232044');
  g.addColorStop(1, '#3d2c4a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // two paper lanterns flank the counter, clear of the title and clock
  for (const [x, col] of [[468, '#e86a6a'], [812, '#5fb8a6']]) {
    ctx.strokeStyle = 'rgba(240,220,190,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 26);
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(x, 40, 16, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(x - 5, 35, 5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  drawPanels(now);
  drawHud(now);
  if (game.mode === 'title') {
    overlay('Twin Lanterns', [
      'Six pairs of pictures, each hiding small differences:',
      'a colour changed, a detail missing, one jar too many.',
      'Click either picture to mark a find. Rings land on both.',
      'Wrong clicks cost five seconds. Three lantern hints',
      'per picture glow near something different.',
    ], 'Begin the hunt');
  } else if (game.mode === 'clear') {
    overlay('Picture complete!', [
      `${SCENES[LEVELS[game.level].scene].name} — every difference found.`,
      `Score ${game.score} · best streak ×${game.bestStreak} · ${game.mistakes} wrong clicks`,
      `Next: ${SCENES[LEVELS[game.level + 1].scene].name}, ${LEVELS[game.level + 1].diffs} differences.`,
    ], 'Next picture');
  } else if (game.mode === 'over') {
    overlay('The lanterns dim…', [
      `Time ran out with ${remaining()} difference${remaining() === 1 ? '' : 's'} still hiding`,
      `in ${SCENES[LEVELS[game.level].scene].name}.`,
      `Score ${game.score} · best streak ×${game.bestStreak}`,
    ], 'Try again');
  } else if (game.mode === 'win') {
    overlay('Every lantern lit!', [
      'All six pictures solved, difference by difference.',
      `Final score ${game.score} · best streak ×${game.bestStreak} · ${game.mistakes} wrong clicks`,
      'The night market cat approves.',
    ], 'Play again');
  } else if (game.paused) {
    overlay('Paused', ['The pictures wait, patient as cats.'], 'Resume');
  }
}

// ---------- loop & input ----------

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (game.mode === 'play' && !game.paused && !shot) {
    game.timeLeft -= dt;
    const whole = Math.ceil(game.timeLeft);
    if (whole !== game.lastTickSecond) {
      game.lastTickSecond = whole;
      if (whole <= 10 && whole > 0) chimes.tick();
    }
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      gameOver();
    }
  }
  draw(now);
  requestAnimationFrame(frame);
}

function toPanel(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const x = ((clientX - rect.left) / rect.width) * W;
  const y = ((clientY - rect.top) / rect.height) * H;
  for (const [origin, panel] of [[LEFT, 0], [RIGHT, 1]]) {
    if (x >= origin.x && x <= origin.x + PANEL_W && y >= origin.y && y <= origin.y + PANEL_H) {
      return { x: x - origin.x, y: y - origin.y, panel };
    }
  }
  return null;
}

canvas.addEventListener('pointerdown', (ev) => {
  chimes.wake();
  if (game.mode === 'title' || game.mode === 'over' || game.mode === 'win') { startRun(); return; }
  if (game.mode === 'clear') { startLevel(game.level + 1); return; }
  if (game.paused) { game.paused = false; return; }
  const hit = toPanel(ev.clientX, ev.clientY);
  if (hit) guess(hit.x, hit.y, hit.panel);
});

window.addEventListener('keydown', (ev) => {
  chimes.wake();
  const k = ev.key.toLowerCase();
  if (k === 'm') { say(chimes.toggleMute() ? 'Muted' : 'Sound on', 1200); return; }
  if (game.mode === 'title' || game.mode === 'over' || game.mode === 'win') {
    if (k === 'enter' || k === ' ') startRun();
    return;
  }
  if (game.mode === 'clear') {
    if (k === 'enter' || k === ' ') startLevel(game.level + 1);
    return;
  }
  if (k === 'p') { game.paused = !game.paused; return; }
  if (k === 'h') { useHint(); return; }
  if (k === 'r') { startRun(); return; }
  const step = ev.shiftKey ? 34 : 14;
  game.cursor.shown = true;
  if (k === 'arrowleft') game.cursor.x = Math.max(8, game.cursor.x - step);
  else if (k === 'arrowright') game.cursor.x = Math.min(PANEL_W - 8, game.cursor.x + step);
  else if (k === 'arrowup') game.cursor.y = Math.max(8, game.cursor.y - step);
  else if (k === 'arrowdown') game.cursor.y = Math.min(PANEL_H - 8, game.cursor.y + step);
  else if (k === 'tab') { game.cursor.panel = 1 - game.cursor.panel; ev.preventDefault(); }
  else if (k === 'enter' || k === ' ') guess(game.cursor.x, game.cursor.y, game.cursor.panel);
  else return;
  ev.preventDefault();
});

// Deterministic states for screenshots: ?shot=start|play|hint|end&seed=N
if (shot === 'start') {
  startLevel(0);
  game.mode = 'title';
} else if (shot === 'play') {
  startLevel(0);
  game.active.slice(0, 3).forEach((i) => game.found.add(i));
  game.score = 375;
  game.streak = 3;
  game.timeLeft = 96;
  say('Found: the stall sign changes its menu  +150', 60000);
} else if (shot === 'hint') {
  startLevel(4);
  game.active.slice(0, 5).forEach((i) => game.found.add(i));
  game.score = 640;
  game.streak = 2;
  game.hints = 2;
  game.timeLeft = 121;
  const scene = SCENES[LEVELS[game.level].scene];
  const next = game.active.find((i) => !game.found.has(i));
  game.hintPulse = { x: scene.diffs[next].x, y: scene.diffs[next].y, until: performance.now() + 60000 };
  say('A lantern glows near something different… (2 hints left)', 60000);
} else if (shot === 'end') {
  startLevel(5);
  game.active.forEach((i) => game.found.add(i));
  game.score = 4180;
  game.bestStreak = 9;
  game.mistakes = 4;
  game.timeLeft = 74;
  game.mode = 'win';
} else {
  startLevel(0);
  game.mode = 'title';
}

requestAnimationFrame(frame);
