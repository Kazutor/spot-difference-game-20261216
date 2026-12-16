// main.js — game loop, HUD counter, rings, hints, keyboard magnifier,
// title / pause / win / lose cards, seeded decor and screenshot staging.
// Click either picture: a green ring lands on BOTH panels for every find,
// and the big counter up top always says how many lies remain.

import { VIEW, PANELS, RULES, COLOURS, TITLE, TAGLINE } from "./config.js";
import { SCENES, makeRng } from "./scenes.js";
import * as sfx from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");
const params = new URLSearchParams(location.search);
const seed = (parseInt(params.get("seed") || "16", 10) || 16) >>> 0;
const shot = params.get("shot");

const game = {
  state: "title", // title | playing | paused | scene-clear | won | lost
  sceneIndex: 0,
  found: new Set(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  clicks: 0,
  hits: 0,
  hints: RULES.startHints,
  timeLeft: RULES.startSeconds,
  message: "",
  hintId: null,
  hintUntil: 0,
  bannerUntil: 0,
  flash: null, // miss X marker {x, y, at}
  particles: [],
  magnifier: { panel: 0, x: 298, y: 264, visible: false },
  lastTick: performance.now(),
  finalBreakdown: null,
};

function scene() {
  return SCENES[game.sceneIndex];
}
function remaining() {
  return RULES.differencesPerScene - game.found.size;
}
function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function resetRun() {
  game.sceneIndex = 0;
  game.found = new Set();
  game.score = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.clicks = 0;
  game.hits = 0;
  game.hints = RULES.startHints;
  game.timeLeft = RULES.startSeconds;
  game.hintId = null;
  game.flash = null;
  game.particles = [];
  game.finalBreakdown = null;
  game.message = "Find the 7 lies in the Star-Chart Room";
}

function startGame() {
  resetRun();
  game.state = "playing";
  sfx.playClick();
  announce("Scene 1, The Star-Chart Room. 7 differences to find.");
}

function burst(panelX, panelY, d) {
  const rand = makeRng(seed + game.hits * 131 + game.sceneIndex * 17);
  for (const p of PANELS) {
    for (let i = 0; i < 14; i++) {
      const a = rand() * Math.PI * 2;
      const v = 40 + rand() * 90;
      game.particles.push({
        x: p.x + d.x, y: p.y + d.y,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30,
        born: performance.now(), life: 620 + rand() * 320,
        col: i % 3 ? COLOURS.found : COLOURS.hint,
      });
    }
  }
  void panelX; void panelY;
}

function findDifference(d) {
  game.found.add(d.id);
  game.hits++;
  game.streak++;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  const bonus = Math.min(
    (game.streak - 1) * RULES.streakBonusPerStep, RULES.streakBonusCap);
  game.score += RULES.pointsPerFind + bonus;
  game.message = "Found: " + d.label +
    (bonus ? "  (+" + (RULES.pointsPerFind + bonus) + ")" : "  (+100)");
  if (game.hintId === d.id) game.hintId = null;
  burst(0, 0, d);
  sfx.playFind(game.streak - 1);
  announce(d.label + ". " + remaining() + " left.");
  if (remaining() === 0) sceneCleared();
}

function sceneCleared() {
  if (game.sceneIndex === RULES.scenes - 1) {
    winGame();
    return;
  }
  game.state = "scene-clear";
  game.bannerUntil = performance.now() + RULES.sceneClearBannerSeconds * 1000;
  game.timeLeft += RULES.sceneClearBonusSeconds;
  game.hints = Math.min(RULES.maxHints, game.hints + RULES.hintPerSceneClear);
  sfx.playSceneClear();
  announce("Scene clear. Plus " + RULES.sceneClearBonusSeconds + " seconds.");
}

function advanceScene() {
  game.sceneIndex++;
  game.found = new Set();
  game.hintId = null;
  game.state = "playing";
  game.message = "Scene " + (game.sceneIndex + 1) + ": " + scene().name;
  announce(game.message + ". 7 differences to find.");
}

function winGame() {
  game.state = "won";
  const timeBonus = Math.floor(game.timeLeft) * RULES.timeBonusPerSecond;
  const accuracy = game.clicks ? game.hits / game.clicks : 1;
  const accuracyBonus = Math.round(accuracy * RULES.accuracyBonusMax);
  game.score += timeBonus + accuracyBonus;
  game.finalBreakdown = { timeBonus, accuracyBonus, accuracy };
  sfx.playWin();
  announce("All 21 differences found. Final score " + game.score + ".");
}

function loseGame() {
  game.state = "lost";
  game.timeLeft = 0;
  sfx.playLose();
  announce("Time up. The unfound differences are revealed in gold.");
}

function useHint() {
  if (game.state !== "playing" || game.hints <= 0) return;
  const unfound = scene().diffs.filter((d) => !game.found.has(d.id));
  if (!unfound.length) return;
  const rand = makeRng(seed + game.hits * 977 + game.hints * 31);
  const pick = unfound[Math.floor(rand() * unfound.length)];
  game.hints--;
  game.hintId = pick.id;
  game.hintUntil = performance.now() + RULES.hintRingSeconds * 1000;
  game.message = "A gold ring circles one lie…";
  sfx.playHint();
}

function clickAt(mx, my) {
  if (game.state === "title" || game.state === "won" || game.state === "lost") {
    startGame();
    return;
  }
  if (game.state !== "playing") return;
  // HINT button (bottom right)
  if (mx >= 1096 && mx <= 1256 && my >= 656 && my <= 704) {
    useHint();
    return;
  }
  for (const p of PANELS) {
    if (mx < p.x || mx > p.x + p.w || my < p.y || my > p.y + p.h) continue;
    const lx = mx - p.x;
    const ly = my - p.y;
    game.clicks++;
    const hit = scene().diffs.find(
      (d) => !game.found.has(d.id) && Math.hypot(lx - d.x, ly - d.y) <= d.r);
    if (hit) {
      findDifference(hit);
    } else {
      game.streak = 0;
      game.timeLeft -= RULES.missPenaltySeconds;
      game.flash = { x: mx, y: my, at: performance.now() };
      game.message = "Not a lie — minus " + RULES.missPenaltySeconds + " seconds";
      sfx.playMiss();
      if (game.timeLeft <= 0) loseGame();
    }
    return;
  }
}

canvas.addEventListener("pointerdown", (e) => {
  const r = canvas.getBoundingClientRect();
  const mx = ((e.clientX - r.left) * VIEW.width) / r.width;
  const my = ((e.clientY - r.top) * VIEW.height) / r.height;
  game.magnifier.visible = false;
  clickAt(mx, my);
});

window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (k === "h") useHint();
  else if (k === "m") {
    game.message = sfx.toggleMute() ? "Sound off" : "Sound on";
  } else if (k === "r") startGame();
  else if (k === "p" || k === "escape") {
    if (game.state === "playing") game.state = "paused";
    else if (game.state === "paused") game.state = "playing";
  } else if (k === "enter" || k === " ") {
    e.preventDefault();
    if (game.state !== "playing" && game.state !== "paused" &&
        game.state !== "scene-clear") startGame();
    else if (game.state === "playing" && game.magnifier.visible) {
      const p = PANELS[game.magnifier.panel];
      clickAt(p.x + game.magnifier.x, p.y + game.magnifier.y);
    }
  } else if (["arrowleft", "arrowright", "arrowup", "arrowdown",
              "a", "d", "w", "s"].includes(k)) {
    e.preventDefault();
    const m = game.magnifier;
    m.visible = true;
    const step = e.shiftKey ? 42 : 16;
    if (k === "arrowleft" || k === "a") m.x -= step;
    if (k === "arrowright" || k === "d") m.x += step;
    if (k === "arrowup" || k === "w") m.y -= step;
    if (k === "arrowdown" || k === "s") m.y += step;
    if (m.x < 0) { m.panel = 0; m.x = Math.max(0, m.x); }
    if (m.x > PANELS[0].w) {
      if (m.panel === 0) { m.panel = 1; m.x -= PANELS[0].w; }
      else m.x = PANELS[0].w;
    }
    m.y = Math.max(0, Math.min(PANELS[0].h, m.y));
  }
});

// ---- drawing -------------------------------------------------------------

function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circle(x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 7);
  ctx.fillStyle = fill;
  ctx.fill();
}
function formatTime(s) {
  const t = Math.max(0, Math.ceil(s));
  return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0");
}

function drawPanel(p, variant) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(p.x, p.y, p.w, p.h);
  ctx.clip();
  ctx.translate(p.x, p.y);
  scene().paint(ctx, variant, seed);
  ctx.restore();
  rr(p.x - 3, p.y - 3, p.w + 6, p.h + 6, 16);
  ctx.strokeStyle = COLOURS.panelEdge;
  ctx.lineWidth = 6;
  ctx.stroke();
  rr(p.x, p.y, p.w, p.h, 13);
  ctx.strokeStyle = "rgba(255,255,255,.32)";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawRings(now) {
  for (const d of scene().diffs) {
    const isFound = game.found.has(d.id);
    const isHint = game.hintId === d.id && now < game.hintUntil;
    const isRevealed = game.state === "lost" && !isFound;
    if (!isFound && !isHint && !isRevealed) continue;
    for (const p of PANELS) {
      const cx = p.x + d.x;
      const cy = p.y + d.y;
      if (isFound) {
        ctx.beginPath();
        ctx.arc(cx, cy, d.r * 0.72, 0, 7);
        ctx.strokeStyle = COLOURS.found;
        ctx.lineWidth = 6;
        ctx.stroke();
        circle(cx + d.r * 0.55, cy - d.r * 0.55, 15, COLOURS.foundBadge);
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 3.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx + d.r * 0.55 - 7, cy - d.r * 0.55);
        ctx.lineTo(cx + d.r * 0.55 - 2, cy - d.r * 0.55 + 6);
        ctx.lineTo(cx + d.r * 0.55 + 8, cy - d.r * 0.55 - 6);
        ctx.stroke();
      } else {
        const pulse = isHint ? 1 + Math.sin(now / 160) * 0.08 : 1;
        const ringR = Math.max(d.r * 0.95, 40) * pulse;
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, 0, 7);
        ctx.strokeStyle = "rgba(7,10,22,.85)";
        ctx.lineWidth = 10;
        ctx.setLineDash(isRevealed ? [10, 8] : []);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, 0, 7);
        ctx.strokeStyle = COLOURS.hint;
        ctx.lineWidth = 5.5;
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }
}

function drawHud(now) {
  ctx.fillStyle = COLOURS.page;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = "left";
  ctx.fillStyle = COLOURS.ink;
  ctx.font = "700 33px Georgia,serif";
  ctx.fillText(TITLE, 26, 50);
  ctx.font = "400 16.5px system-ui,sans-serif";
  ctx.fillStyle = COLOURS.muted;
  ctx.fillText(TAGLINE, 26, 79);
  ctx.fillText(
    "Scene " + (game.sceneIndex + 1) + " of 3 · " + scene().name, 26, 103);
  // the big remaining counter — the heart of the game
  const left = remaining();
  rr(516, 14, 248, 76, 38);
  ctx.fillStyle = left ? COLOURS.gold : COLOURS.foundBadge;
  ctx.fill();
  ctx.fillStyle = COLOURS.goldInk;
  ctx.font = "900 46px system-ui,sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(left + " LEFT", 640, 68);
  // timer + score, timer reddens under 15 seconds
  ctx.textAlign = "right";
  ctx.font = "800 31px system-ui,sans-serif";
  ctx.fillStyle = game.timeLeft <= 15 && game.state === "playing"
    ? COLOURS.miss : COLOURS.ink;
  ctx.fillText("⏱ " + formatTime(game.timeLeft), 1062, 52);
  ctx.fillStyle = COLOURS.ink;
  ctx.fillText("★ " + game.score, 1254, 52);
  ctx.font = "400 16.5px system-ui,sans-serif";
  ctx.fillStyle = COLOURS.muted;
  const streakText = game.streak >= 2 ? "streak ×" + game.streak + " · " : "";
  ctx.fillText(streakText + "hints " + "✦".repeat(game.hints) +
    "☆".repeat(Math.max(0, RULES.maxHints - game.hints)), 1254, 80);
  // timer bar
  rr(516, 96, 248, 7, 3.5);
  ctx.fillStyle = "rgba(255,255,255,.16)";
  ctx.fill();
  const frac = Math.max(0, Math.min(1, game.timeLeft / RULES.startSeconds));
  rr(516, 96, 248 * frac, 7, 3.5);
  ctx.fillStyle = game.timeLeft <= 15 ? COLOURS.miss : COLOURS.gold;
  ctx.fill();
  void now;
}

function drawFooter() {
  ctx.textAlign = "left";
  ctx.font = "400 16.5px system-ui,sans-serif";
  ctx.fillStyle = COLOURS.muted;
  ctx.fillText(game.message || "Click either picture", 26, 680);
  ctx.font = "400 14.5px system-ui,sans-serif";
  ctx.fillText("H hint · P pause · R restart · M mute · arrows + Space", 26, 704);
  // scene progress dots
  for (let i = 0; i < RULES.scenes; i++) {
    const x = 600 + i * 40;
    circle(x, 686, 11, i < game.sceneIndex || game.state === "won"
      ? COLOURS.foundBadge
      : i === game.sceneIndex ? COLOURS.gold : "rgba(255,255,255,.22)");
    ctx.fillStyle = COLOURS.goldInk;
    ctx.font = "800 13px system-ui,sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(i + 1), x, 691);
  }
  // HINT button
  const canHint = game.state === "playing" && game.hints > 0;
  rr(1096, 656, 160, 48, 24);
  ctx.fillStyle = canHint ? COLOURS.gold : "rgba(255,255,255,.16)";
  ctx.fill();
  ctx.fillStyle = canHint ? COLOURS.goldInk : COLOURS.muted;
  ctx.font = "900 20px system-ui,sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("✦ HINT (" + game.hints + ")", 1176, 687);
}

function drawCard(title, lines, accent) {
  ctx.fillStyle = "rgba(7,10,22,.62)";
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  rr(340, 168, 600, 384, 26);
  ctx.fillStyle = "rgba(20,26,48,.96)";
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = accent;
  ctx.font = "700 46px Georgia,serif";
  ctx.fillText(title, 640, 248);
  ctx.fillStyle = COLOURS.ink;
  ctx.font = "400 20px system-ui,sans-serif";
  lines.forEach((line, i) => ctx.fillText(line, 640, 302 + i * 33));
}

function draw(now) {
  drawHud(now);
  drawPanel(PANELS[0], false);
  drawPanel(PANELS[1], true);
  drawRings(now);
  // particles
  game.particles = game.particles.filter((pt) => now - pt.born < pt.life);
  for (const pt of game.particles) {
    const age = (now - pt.born) / 1000;
    ctx.globalAlpha = Math.max(0, 1 - (now - pt.born) / pt.life);
    circle(pt.x + pt.vx * age, pt.y + pt.vy * age + 90 * age * age, 3.4, pt.col);
  }
  ctx.globalAlpha = 1;
  // miss X
  if (game.flash && now - game.flash.at < 520) {
    ctx.strokeStyle = COLOURS.miss;
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    const { x, y } = game.flash;
    ctx.beginPath();
    ctx.moveTo(x - 15, y - 15); ctx.lineTo(x + 15, y + 15);
    ctx.moveTo(x + 15, y - 15); ctx.lineTo(x - 15, y + 15);
    ctx.stroke();
  }
  // keyboard magnifier
  if (game.magnifier.visible && game.state === "playing") {
    const p = PANELS[game.magnifier.panel];
    const mx = p.x + game.magnifier.x;
    const my = p.y + game.magnifier.y;
    ctx.beginPath();
    ctx.arc(mx, my, 30, 0, 7);
    ctx.strokeStyle = COLOURS.hint;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(mx + 21, my + 21);
    ctx.lineTo(mx + 40, my + 40);
    ctx.stroke();
    circle(mx, my, 3, COLOURS.hint);
  }
  drawFooter();
  if (game.state === "title") {
    drawCard(TITLE, [
      "Two observatories. Seven lies among the stars —",
      "in each of 3 scenes. 21 finds in all.",
      "",
      "⏱ 90 seconds · ✦ 2 hints · a miss costs −3s",
      "Clear a scene: +12s and +1 hint",
      "Click either picture · H hint · P pause",
      "",
      "▶  Click or press Enter to begin",
    ], COLOURS.gold);
  } else if (game.state === "paused") {
    drawCard("Paused", [
      "The candles wait. The stars wait.",
      "",
      "Press P to keep hunting",
      "R restarts the whole night",
    ], COLOURS.muted);
  } else if (game.state === "scene-clear") {
    drawCard("Scene clear! ✦", [
      scene().name + " — all 7 lies found",
      "+" + RULES.sceneClearBonusSeconds + " seconds · +1 hint",
      "",
      "Next: " + SCENES[game.sceneIndex + 1].name,
    ], COLOURS.found);
  } else if (game.state === "won") {
    const b = game.finalBreakdown || { timeBonus: 0, accuracyBonus: 0, accuracy: 1 };
    drawCard("Chart Master ✦", [
      "All 21 lies found across 3 scenes",
      "Time bonus +" + b.timeBonus +
        " · accuracy " + Math.round(b.accuracy * 100) + "% (+" + b.accuracyBonus + ")",
      "Best streak ×" + game.bestStreak,
      "",
      "Final score  ★ " + game.score,
      "",
      "▶  Click or press R to play again",
    ], COLOURS.gold);
  } else if (game.state === "lost") {
    drawCard("The candles died", [
      "Time up in " + scene().name + " — " + remaining() + " lies unfound",
      "They are ringed in dashed gold behind this card",
      "",
      "Score  ★ " + game.score,
      "",
      "▶  Click or press R to try again",
    ], COLOURS.miss);
  }
}

function tick(now) {
  const dt = Math.min(0.1, (now - game.lastTick) / 1000);
  game.lastTick = now;
  if (!shot) {
    if (game.state === "playing") {
      game.timeLeft -= dt;
      if (game.timeLeft <= 0) loseGame();
    } else if (game.state === "scene-clear" && now >= game.bannerUntil) {
      advanceScene();
    }
  }
  draw(now);
  requestAnimationFrame(tick);
}

// ---- screenshot staging (?shot=cover|start|orrery|end&seed=) ------------

function stageShot(name) {
  resetRun();
  if (name === "cover") {
    game.state = "playing";
    game.found = new Set(["saturn", "globe", "clock"]);
    game.hits = 3; game.clicks = 3; game.streak = 3; game.bestStreak = 3;
    game.score = 345; game.timeLeft = 73;
    game.message = "Found: the clock jumped an hour  (+130)";
  } else if (name === "start") {
    game.state = "title";
    game.message = "Click either picture";
  } else if (name === "orrery") {
    game.state = "playing";
    game.sceneIndex = 1;
    game.found = new Set(["outer-planet", "banner"]);
    game.hits = 9; game.clicks = 10; game.streak = 2; game.bestStreak = 5;
    game.score = 1125; game.timeLeft = 64; game.hints = 1;
    game.hintId = "sun-face";
    game.hintUntil = performance.now() + 60000;
    game.message = "A gold ring circles one lie…";
  } else if (name === "end") {
    game.state = "won";
    game.sceneIndex = 2;
    game.found = new Set(scene().diffs.map((d) => d.id));
    game.hits = 21; game.clicks = 24; game.bestStreak = 8;
    game.timeLeft = 38;
    game.score = 3678;
    game.finalBreakdown = { timeBonus: 380, accuracyBonus: 438, accuracy: 0.875 };
    game.message = "All 21 lies found";
  }
}

if (shot) stageShot(shot);
else resetRun();

// Read-only handle for scripted playtests.
window.__game = {
  get state() { return game.state; },
  get sceneIndex() { return game.sceneIndex; },
  get foundCount() { return game.found.size; },
  get remaining() { return remaining(); },
  get score() { return game.score; },
  get hints() { return game.hints; },
  get timeLeft() { return game.timeLeft; },
  get diffs() { return scene().diffs; },
  panels: PANELS,
};

requestAnimationFrame(tick);
