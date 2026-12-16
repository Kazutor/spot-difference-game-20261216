// scenes.js — the three procedural observatory scenes and their 21
// programmed differences. Each scene paints itself twice: once true, once
// with seven quiet lies (variant=true). Difficulty rises scene by scene:
// big thematic lies first, then smaller ones hidden in the machinery,
// then dawn-light details you have to lean in for.
//
// Scene 1 · The Star-Chart Room — telescope, globe, chart board, candles.
// Scene 2 · The Orrery Hall — a brass solar system under arched windows.
// Scene 3 · The Comet Balcony — rooftop dawn, a comet, an owl, the town.

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ---- small canvas helpers, shared by all three painters -----------------

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 7);
  ctx.fillStyle = fill;
  ctx.fill();
}
function starShape(ctx, x, y, r, col) {
  ctx.fillStyle = col;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.45 : r;
    ctx[i ? "lineTo" : "moveTo"](x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
}
function starfield(ctx, rand, count, maxY, col) {
  for (let i = 0; i < count; i++) {
    ctx.globalAlpha = 0.3 + rand() * 0.7;
    circle(ctx, rand() * 596, rand() * maxY, 0.8 + rand() * 1.1, col);
  }
  ctx.globalAlpha = 1;
}
function candle(ctx, x, y, lit, s = 1) {
  ctx.fillStyle = "#f4ecd8";
  rr(ctx, x - 6 * s, y - 28 * s, 12 * s, 28 * s, 3 * s);
  ctx.fill();
  ctx.fillStyle = "#e3d3ae";
  ctx.fillRect(x - 6 * s, y - 8 * s, 12 * s, 3 * s);
  if (lit) {
    const g = ctx.createRadialGradient(x, y - 38 * s, 1, x, y - 38 * s, 30 * s);
    g.addColorStop(0, "rgba(255,200,90,.9)");
    g.addColorStop(1, "rgba(255,200,90,0)");
    circle(ctx, x, y - 38 * s, 30 * s, g);
    ctx.fillStyle = "#ffb300";
    ctx.beginPath();
    ctx.ellipse(x, y - 38 * s, 4.5 * s, 9 * s, 0, 0, 7);
    ctx.fill();
    circle(ctx, x, y - 35 * s, 2.4 * s, "#fff3c4");
  } else {
    ctx.strokeStyle = "rgba(200,200,210,.7)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y - 30 * s);
    ctx.quadraticCurveTo(x + 5 * s, y - 40 * s, x + 1 * s, y - 48 * s);
    ctx.stroke();
  }
}
function bookRow(ctx, x, y, count, seedOff, variant, variantIndex) {
  const cols = ["#8e3b3b", "#3b6e8e", "#c9a86a", "#4a7d4f",
    "#6a4a8e", "#b0622f", "#37506e", "#93355e"];
  let bx = x;
  for (let i = 0; i < count; i++) {
    const bw = 13 + ((i * 7 + seedOff) % 5);
    const bh = 44 + ((i * 11 + seedOff) % 9);
    let col = cols[(i + seedOff) % 8];
    if (variant && i === variantIndex) col = "#2ee6a8";
    ctx.fillStyle = col;
    rr(ctx, bx, y - bh, bw, bh, 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,240,200,.75)";
    ctx.fillRect(bx + 2, y - bh + 6, bw - 4, 3);
    ctx.fillRect(bx + 2, y - 9, bw - 4, 2.4);
    bx += bw + 3;
  }
  return bx;
}

// ---- scene 1 · The Star-Chart Room --------------------------------------

const SCENE1_DIFFS = [
  { id: "saturn", x: 452, y: 128, r: 48, label: "Saturn lost its ring" },
  { id: "telescope", x: 336, y: 292, r: 58, label: "the telescope swung lower" },
  { id: "constellation", x: 128, y: 150, r: 48, label: "a star joined the constellation" },
  { id: "globe", x: 96, y: 392, r: 50, label: "the globe's ocean turned green" },
  { id: "clock", x: 528, y: 240, r: 42, label: "the clock jumped an hour" },
  { id: "candle", x: 238, y: 440, r: 42, label: "a candle blew out" },
  { id: "book", x: 492, y: 438, r: 44, label: "a book changed its spine" },
];

function paintStarChartRoom(ctx, variant, seed) {
  const rand = makeRng(seed + 777);
  const wall = ctx.createLinearGradient(0, 0, 0, 528);
  wall.addColorStop(0, "#1d2440");
  wall.addColorStop(0.7, "#2c3358");
  wall.addColorStop(1, "#3a3350");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 596, 528);
  ctx.strokeStyle = "rgba(160,180,230,.32)";
  ctx.lineWidth = 4;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(298, 600, 220 + i * 85, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  }
  starfield(ctx, rand, 90, 240, "#e8ecff");
  // round window with a crescent moon
  circle(ctx, 298, 96, 52, "#0e1630");
  ctx.beginPath(); ctx.arc(298, 96, 52, 0, 7);
  ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 6; ctx.stroke();
  circle(ctx, 282, 84, 17, "#ffeec2");
  circle(ctx, 290, 78, 14, "#0e1630");
  ctx.strokeStyle = "rgba(201,168,106,.8)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(246, 96); ctx.lineTo(350, 96);
  ctx.moveTo(298, 44); ctx.lineTo(298, 148);
  ctx.stroke();
  // hanging planet mobile — lie 1: Saturn's ring is gone
  ctx.strokeStyle = "rgba(200,210,240,.6)";
  ctx.lineWidth = 2;
  for (const [px, py, pr] of [[150, 96, 17], [452, 128, 24], [392, 72, 12]]) {
    ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, py - pr); ctx.stroke();
  }
  circle(ctx, 150, 96, 17, "#e08a6a");
  circle(ctx, 144, 90, 5, "#c46a4a");
  circle(ctx, 158, 104, 4, "#c46a4a");
  circle(ctx, 392, 72, 12, "#7fb2e0");
  ctx.strokeStyle = "rgba(255,255,255,.5)";
  ctx.beginPath(); ctx.arc(392, 72, 12, 0.4, 2.4); ctx.stroke();
  circle(ctx, 452, 128, 24, "#e6c98a");
  ctx.fillStyle = "#d9b878";
  ctx.fillRect(430, 120, 44, 6);
  ctx.fillRect(432, 134, 40, 5);
  if (!variant) {
    ctx.strokeStyle = "#f2ddae";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(452, 128, 44, 13, -0.28, 0, 7);
    ctx.stroke();
  }
  // star-chart board — lie 3: an extra pink star
  rr(ctx, 48, 86, 168, 132, 8);
  ctx.fillStyle = "#141b36"; ctx.fill();
  ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 4; ctx.stroke();
  const cons = [[76, 120], [104, 104], [128, 132], [156, 112],
    [182, 146], [150, 176], [104, 182]];
  ctx.strokeStyle = "rgba(150,190,255,.75)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  cons.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"](x, y));
  ctx.stroke();
  for (const [x, y] of cons) starShape(ctx, x, y, 6, "#ffe9a8");
  if (variant) starShape(ctx, 128, 150, 8, "#ff9e9e");
  ctx.fillStyle = "#9fb4e8";
  ctx.font = "700 13px Georgia,serif";
  ctx.textAlign = "center";
  ctx.fillText("CHART · VII", 132, 206);
  // moon-phase strip under the chart
  for (let i = 0; i < 5; i++) {
    const mx = 72 + i * 30;
    circle(ctx, mx, 248, 10, "#2a3358");
    ctx.beginPath(); ctx.arc(mx, 248, 10, 0, 7);
    ctx.strokeStyle = "rgba(201,168,106,.7)"; ctx.lineWidth = 2; ctx.stroke();
    circle(ctx, mx, 248, 7.5, "#ffeec2");
    if (i !== 2) circle(ctx, mx + (i < 2 ? 6 - i * 3 : -6 + (i - 3) * 3), 246, 6.5, "#2a3358");
  }
  // bookshelf — lie 7: one spine turns mint
  rr(ctx, 414, 330, 150, 150, 6);
  ctx.fillStyle = "#4a3226"; ctx.fill();
  bookRow(ctx, 426, 404, 8, 0, false, -1);
  ctx.fillStyle = "#5d4030"; ctx.fillRect(420, 404, 138, 7);
  bookRow(ctx, 426, 470, 8, 3, variant, 4);
  ctx.fillStyle = "#5d4030"; ctx.fillRect(420, 470, 138, 7);
  // wall clock — lie 5: the hour hand jumps
  circle(ctx, 528, 240, 32, "#f4ecd8");
  ctx.beginPath(); ctx.arc(528, 240, 32, 0, 7);
  ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 5; ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.strokeStyle = "#4a4030";
    ctx.lineWidth = i % 3 ? 2 : 3.5;
    ctx.beginPath();
    ctx.moveTo(528 + Math.sin(a) * 25, 240 - Math.cos(a) * 25);
    ctx.lineTo(528 + Math.sin(a) * 29, 240 - Math.cos(a) * 29);
    ctx.stroke();
  }
  const hourA = ((variant ? 10 : 9) / 12) * Math.PI * 2;
  const minA = (10 / 60) * Math.PI * 2;
  ctx.strokeStyle = "#263238";
  ctx.lineCap = "round";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(528, 240);
  ctx.lineTo(528 + Math.sin(hourA) * 16, 240 - Math.cos(hourA) * 16);
  ctx.stroke();
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(528, 240);
  ctx.lineTo(528 + Math.sin(minA) * 23, 240 - Math.cos(minA) * 23);
  ctx.stroke();
  circle(ctx, 528, 240, 3.5, "#8e3b3b");
  // floor + rug
  ctx.fillStyle = "#33261e";
  ctx.fillRect(0, 478, 596, 50);
  ctx.strokeStyle = "rgba(0,0,0,.4)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath(); ctx.moveTo(i * 85, 478); ctx.lineTo(i * 85 - 30, 528); ctx.stroke();
  }
  ctx.fillStyle = "#5e2f3e";
  ctx.beginPath(); ctx.ellipse(298, 502, 190, 20, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(298, 502, 168, 15, 0, 0, 7); ctx.stroke();
  // telescope — lie 2: the tube swings lower
  ctx.save();
  ctx.translate(330, 322);
  ctx.rotate(variant ? -0.26 : -0.62);
  const tube = ctx.createLinearGradient(0, -20, 0, 20);
  tube.addColorStop(0, "#d9b878");
  tube.addColorStop(0.5, "#a87f3f");
  tube.addColorStop(1, "#7d5c28");
  ctx.fillStyle = tube;
  rr(ctx, -30, -17, 190, 34, 15); ctx.fill();
  ctx.fillStyle = "#5d4030";
  rr(ctx, 128, -21, 34, 42, 8); ctx.fill();
  circle(ctx, 162, 0, 15, "#9fd8f0");
  circle(ctx, 166, -4, 6, "#e8f7ff");
  ctx.fillStyle = "#4a3226";
  rr(ctx, -52, -8, 24, 16, 5); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "#3e2c20";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  for (const [dx, dy] of [[-52, 152], [6, 156], [58, 148]]) {
    ctx.beginPath(); ctx.moveTo(330, 330); ctx.lineTo(330 + dx, 322 + dy); ctx.stroke();
  }
  circle(ctx, 330, 330, 13, "#c9a86a");
  // globe — lie 4: the ocean turns green
  ctx.fillStyle = "#4a3226";
  rr(ctx, 88, 448, 16, 34, 4); ctx.fill();
  ctx.beginPath(); ctx.ellipse(96, 486, 34, 8, 0, 0, 7); ctx.fill();
  circle(ctx, 96, 392, 46, variant ? "#3fae7a" : "#3b7dc4");
  ctx.fillStyle = "#e6c98a";
  ctx.beginPath(); ctx.ellipse(78, 376, 20, 13, -0.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(112, 404, 16, 11, 0.4, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(96, 424, 11, 7, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.45)";
  ctx.lineWidth = 2;
  for (const ry of [-24, 0, 24]) {
    ctx.beginPath();
    ctx.ellipse(96, 392 + ry, Math.sqrt(46 * 46 - ry * ry), 8, 0, 0, Math.PI);
    ctx.stroke();
  }
  ctx.strokeStyle = "#c9a86a";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(96, 392, 52, 0.5, 2.6); ctx.stroke();
  // desk, chart scroll, candles — lie 6: the middle candle is out
  ctx.fillStyle = "#4a3226";
  rr(ctx, 196, 462, 190, 14, 4); ctx.fill();
  rr(ctx, 208, 476, 12, 44, 3); ctx.fill();
  rr(ctx, 362, 476, 12, 44, 3); ctx.fill();
  ctx.fillStyle = "#e8dcc0";
  rr(ctx, 262, 440, 86, 24, 3); ctx.fill();
  ctx.strokeStyle = "#8e9cc4";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(270, 456); ctx.lineTo(292, 446);
  ctx.lineTo(312, 454); ctx.lineTo(338, 444);
  ctx.stroke();
  candle(ctx, 222, 462, true);
  candle(ctx, 238, 462, !variant);
  candle(ctx, 254, 462, true);
  // brass astrolabe on the floor
  ctx.strokeStyle = "#c9a86a";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(398, 494, 15, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(398, 494, 15, 6, 0.6, 0, 7); ctx.stroke();
  starShape(ctx, 398, 494, 5, "#ffe9a8");
}

// ---- scene 2 · The Orrery Hall ------------------------------------------

const SCENE2_DIFFS = [
  { id: "outer-planet", x: 118, y: 330, r: 44, label: "the outer planet vanished" },
  { id: "sun-face", x: 298, y: 262, r: 46, label: "the brass sun lost its rays" },
  { id: "banner", x: 66, y: 188, r: 44, label: "a banner changed its sign" },
  { id: "comet-window", x: 482, y: 118, r: 44, label: "a comet crossed the window" },
  { id: "candle-stand", x: 96, y: 438, r: 42, label: "a stand candle blew out" },
  { id: "red-planet", x: 404, y: 316, r: 42, label: "the red planet moved along its orbit" },
  { id: "scrolls", x: 470, y: 452, r: 44, label: "a scroll left the pile" },
];

function archedWindow(ctx, x, y, w, h, rand) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + w / 2);
  ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, "#0d1430");
  sky.addColorStop(1, "#2c3a6e");
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  for (let i = 0; i < 26; i++) {
    ctx.globalAlpha = 0.35 + rand() * 0.65;
    circle(ctx, x + rand() * w, y + rand() * h, 1.2, "#e8ecff");
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + w / 2);
  ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.strokeStyle = "#c9a86a";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = "rgba(201,168,106,.65)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 4); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x + 3, y + h * 0.55); ctx.lineTo(x + w - 3, y + h * 0.55);
  ctx.stroke();
}

function banner(ctx, x, y, col, glyph) {
  ctx.strokeStyle = "#c9a86a";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - 26, y); ctx.lineTo(x + 26, y); ctx.stroke();
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(x - 22, y + 2);
  ctx.lineTo(x + 22, y + 2);
  ctx.lineTo(x + 22, y + 96);
  ctx.lineTo(x, y + 78);
  ctx.lineTo(x - 22, y + 96);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(255,240,200,.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 16, y + 10); ctx.lineTo(x + 16, y + 10);
  ctx.lineTo(x + 16, y + 84); ctx.lineTo(x, y + 70); ctx.lineTo(x - 16, y + 84);
  ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = "#ffe9a8";
  ctx.font = "34px Georgia,serif";
  ctx.textAlign = "center";
  ctx.fillText(glyph, x, y + 58);
}

function paintOrreryHall(ctx, variant, seed) {
  const rand = makeRng(seed + 2024);
  const wall = ctx.createLinearGradient(0, 0, 0, 528);
  wall.addColorStop(0, "#232038");
  wall.addColorStop(0.65, "#332c4e");
  wall.addColorStop(1, "#40355a");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 596, 528);
  // arched windows — lie 4: a comet crosses the right one
  archedWindow(ctx, 96, 36, 104, 210, rand);
  archedWindow(ctx, 246, 22, 104, 224, rand);
  archedWindow(ctx, 396, 36, 104, 210, rand);
  circle(ctx, 278, 84, 15, "#ffeec2");
  circle(ctx, 285, 78, 12, "#16204a");
  if (variant) {
    const tail = ctx.createLinearGradient(430, 150, 505, 92);
    tail.addColorStop(0, "rgba(160,220,255,0)");
    tail.addColorStop(1, "rgba(190,235,255,.95)");
    ctx.strokeStyle = tail;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(432, 148); ctx.lineTo(500, 96); ctx.stroke();
    circle(ctx, 504, 93, 7, "#e8f7ff");
    circle(ctx, 504, 93, 13, "rgba(160,220,255,.35)");
  }
  // columns
  for (const cx of [18, 560]) {
    ctx.fillStyle = "#4a4066";
    rr(ctx, cx, 60, 18, 418, 6); ctx.fill();
    ctx.fillStyle = "#c9a86a";
    rr(ctx, cx - 4, 48, 26, 14, 4); ctx.fill();
    rr(ctx, cx - 4, 472, 26, 14, 4); ctx.fill();
  }
  // zodiac banners — lie 3: the left sign changes
  banner(ctx, 66, 128, "#5e2f4e", variant ? "♎︎" : "♌︎");
  banner(ctx, 530, 128, "#2f4e5e", "♓︎");
  // floor
  ctx.fillStyle = "#2e2438";
  ctx.fillRect(0, 478, 596, 50);
  ctx.strokeStyle = "rgba(201,168,106,.35)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath(); ctx.moveTo(40 + i * 86, 478); ctx.lineTo(10 + i * 86, 528); ctx.stroke();
  }
  ctx.fillStyle = "#3d2f52";
  ctx.beginPath(); ctx.ellipse(298, 500, 210, 19, 0, 0, 7); ctx.fill();
  // orrery table
  ctx.fillStyle = "#4a3226";
  ctx.beginPath(); ctx.ellipse(298, 446, 196, 24, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#5d4030";
  ctx.beginPath(); ctx.ellipse(298, 438, 196, 24, 0, 0, 7); ctx.fill();
  rr(ctx, 282, 452, 32, 44, 6);
  ctx.fillStyle = "#4a3226"; ctx.fill();
  ctx.beginPath(); ctx.ellipse(298, 500, 62, 10, 0, 0, 7); ctx.fill();
  // orbit rings
  const cx = 298, cy = 262;
  ctx.strokeStyle = "rgba(201,168,106,.75)";
  for (const [rx, ry, w] of [[72, 30, 3], [126, 53, 3], [182, 76, 3.5]]) {
    ctx.lineWidth = w;
    ctx.beginPath(); ctx.ellipse(cx, cy + 66, rx, ry, 0, 0, 7); ctx.stroke();
  }
  // support column + arms
  ctx.strokeStyle = "#a87f3f";
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(cx, 438); ctx.lineTo(cx, cy + 30); ctx.stroke();
  // planets on their arms — lie 1: outer teal planet gone;
  // lie 6: the red planet sits further along its ring
  const planets = [
    { x: cx + 62, y: cy + 84, r: 11, col: "#e0b48a" },          // inner
    { x: cx - 104, y: cy + 40, r: 15, col: "#7fb2e0" },         // blue
    { x: variant ? cx + 128 : cx + 106, y: variant ? cy + 30 : cy + 54, r: 13, col: "#d96a4a" }, // red
    { x: cx + 168, y: cy + 96, r: 17, col: "#e6c98a" },         // ringed giant
  ];
  for (const pl of planets) {
    ctx.strokeStyle = "rgba(168,127,63,.85)";
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(cx, cy + 52); ctx.lineTo(pl.x, pl.y); ctx.stroke();
    circle(ctx, pl.x, pl.y, pl.r, pl.col);
    circle(ctx, pl.x - pl.r * 0.35, pl.y - pl.r * 0.35, pl.r * 0.3, "rgba(255,255,255,.45)");
  }
  ctx.strokeStyle = "#f2ddae";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(cx + 168, cy + 96, 30, 9, -0.3, 0, 7); ctx.stroke();
  if (!variant) {
    ctx.strokeStyle = "rgba(168,127,63,.85)";
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(cx, cy + 52); ctx.lineTo(118, 330); ctx.stroke();
    circle(ctx, 118, 330, 12, "#3fae9a");
    circle(ctx, 114, 326, 4, "rgba(255,255,255,.5)");
  }
  // brass sun — lie 2: its rays are gone
  const glow = ctx.createRadialGradient(cx, cy, 6, cx, cy, 78);
  glow.addColorStop(0, "rgba(255,205,90,.75)");
  glow.addColorStop(1, "rgba(255,205,90,0)");
  circle(ctx, cx, cy, 78, glow);
  if (!variant) {
    ctx.strokeStyle = "#e8a13a";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 36, cy + Math.sin(a) * 36);
      ctx.lineTo(cx + Math.cos(a) * (i % 2 ? 48 : 56), cy + Math.sin(a) * (i % 2 ? 48 : 56));
      ctx.stroke();
    }
  }
  circle(ctx, cx, cy, 33, "#f2b544");
  circle(ctx, cx, cy, 27, "#ffca5f");
  ctx.fillStyle = "#8a5a1a";
  circle(ctx, cx - 10, cy - 4, 3, "#8a5a1a");
  circle(ctx, cx + 10, cy - 4, 3, "#8a5a1a");
  ctx.strokeStyle = "#8a5a1a";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy + 4, 12, 0.25, Math.PI - 0.25); ctx.stroke();
  // candle stands — lie 5: the left stand's candle is out
  for (const [sx, lit] of [[96, !variant], [548, true]]) {
    ctx.strokeStyle = "#a87f3f";
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(sx, 496); ctx.lineTo(sx, 452); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(sx, 498, 24, 6, 0, 0, 7);
    ctx.fillStyle = "#a87f3f"; ctx.fill();
    candle(ctx, sx, 452, lit, 1.05);
  }
  // scroll pile — lie 7: one scroll leaves
  const scrolls = variant ? 2 : 3;
  for (let i = 0; i < scrolls; i++) {
    const sy = 478 - i * 17;
    ctx.fillStyle = "#e8dcc0";
    rr(ctx, 428, sy - 13, 84, 15, 7); ctx.fill();
    ctx.strokeStyle = "#b8a888";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(428, sy - 5, 5, 7, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = "#8e3b3b";
    ctx.fillRect(462, sy - 13, 7, 15);
  }
  // open atlas on a lectern, left
  ctx.strokeStyle = "#4a3226";
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(150, 496); ctx.lineTo(150, 458); ctx.stroke();
  ctx.fillStyle = "#e8dcc0";
  ctx.beginPath();
  ctx.moveTo(112, 452); ctx.quadraticCurveTo(131, 442, 150, 450);
  ctx.quadraticCurveTo(169, 442, 188, 452);
  ctx.lineTo(188, 428); ctx.quadraticCurveTo(169, 420, 150, 428);
  ctx.quadraticCurveTo(131, 420, 112, 428);
  ctx.closePath(); ctx.fill();
  starShape(ctx, 132, 436, 5, "#c9a86a");
  starShape(ctx, 168, 434, 4, "#8e9cc4");
  ctx.strokeStyle = "#b8a888";
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(150, 428); ctx.lineTo(150, 450); ctx.stroke();
}

// ---- scene 3 · The Comet Balcony ----------------------------------------

const SCENE3_DIFFS = [
  { id: "comet", x: 420, y: 104, r: 46, label: "the comet's tail shrank" },
  { id: "owl", x: 108, y: 352, r: 42, label: "the owl closed its eyes" },
  { id: "window", x: 492, y: 426, r: 36, label: "a town window went dark" },
  { id: "vane", x: 176, y: 148, r: 42, label: "the weather vane swung round" },
  { id: "lantern-string", x: 391, y: 204, r: 40, label: "a string lantern changed colour" },
  { id: "moon", x: 84, y: 84, r: 42, label: "the moon turned crescent" },
  { id: "lens-cap", x: 512, y: 334, r: 40, label: "the telescope got its lens cap" },
];

function paintCometBalcony(ctx, variant, seed) {
  const rand = makeRng(seed + 909);
  const sky = ctx.createLinearGradient(0, 0, 0, 528);
  sky.addColorStop(0, "#1c2a52");
  sky.addColorStop(0.45, "#4a4a7e");
  sky.addColorStop(0.72, "#c46a72");
  sky.addColorStop(1, "#e8a06a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 596, 528);
  starfield(ctx, rand, 80, 230, "#fff4e0");
  // moon — lie 6: crescent in the variant
  circle(ctx, 84, 84, 27, "#ffeec2");
  if (variant) circle(ctx, 98, 76, 23, "#26335e");
  circle(ctx, 76, 94, 5, "rgba(210,180,130,.6)");
  // comet — lie 1: a much shorter tail
  const tailLen = variant ? 58 : 150;
  const tail = ctx.createLinearGradient(452 - tailLen, 132, 452, 96);
  tail.addColorStop(0, "rgba(160,220,255,0)");
  tail.addColorStop(1, "rgba(200,240,255,.95)");
  ctx.strokeStyle = tail;
  ctx.lineCap = "round";
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(452 - tailLen, 96 + tailLen * 0.24); ctx.lineTo(452, 96); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(452 - tailLen * 0.8, 112 + tailLen * 0.2); ctx.lineTo(452, 100); ctx.stroke();
  circle(ctx, 456, 94, 14, "rgba(160,220,255,.4)");
  circle(ctx, 456, 94, 7.5, "#f0faff");
  // observatory dome, left, with slit + weather vane — lie 4: vane flips
  ctx.fillStyle = "#3a3f5e";
  ctx.beginPath(); ctx.arc(150, 330, 118, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#2c3050";
  ctx.fillRect(32, 330, 236, 96);
  ctx.fillStyle = "#171d38";
  rr(ctx, 128, 216, 34, 118, 8); ctx.fill();
  ctx.strokeStyle = "rgba(220,230,255,.35)";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(150, 330, 118, Math.PI * 1.15, Math.PI * 1.7); ctx.stroke();
  ctx.strokeStyle = "#c9a86a";
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(176, 218); ctx.lineTo(176, 150); ctx.stroke();
  const dir = variant ? -1 : 1;
  ctx.fillStyle = "#e6c98a";
  ctx.beginPath();
  ctx.moveTo(176 + dir * 34, 148);
  ctx.lineTo(176 + dir * 12, 140);
  ctx.lineTo(176 + dir * 12, 156);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(176 - dir * 26, 138);
  ctx.lineTo(176 - dir * 26, 158);
  ctx.lineTo(176 - dir * 8, 148);
  ctx.closePath(); ctx.fill();
  starShape(ctx, 176, 132, 7, "#ffe9a8");
  // string of lanterns — lie 5: the middle one turns teal
  ctx.strokeStyle = "rgba(40,30,50,.8)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(250, 150);
  ctx.quadraticCurveTo(420, 216, 588, 140);
  ctx.stroke();
  const lanternCols = ["#f2b544", "#e0788a", "#f2b544", "#7fb2e0", "#f2b544", "#a8d88a"];
  for (let i = 0; i < 6; i++) {
    const t = 0.08 + i * 0.168;
    const lx = 250 + t * 338;
    const ly = 150 + Math.sin(t * Math.PI) * 44 - t * 10;
    let col = lanternCols[i];
    if (variant && i === 2) col = "#2ee6c8";
    const g = ctx.createRadialGradient(lx, ly + 14, 2, lx, ly + 14, 30);
    g.addColorStop(0, "rgba(255,214,120,.55)");
    g.addColorStop(1, "rgba(255,214,120,0)");
    circle(ctx, lx, ly + 14, 30, g);
    ctx.strokeStyle = "rgba(40,30,50,.8)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx, ly + 6); ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(lx, ly + 16, 11, 13, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(90,50,20,.5)";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(lx, ly + 16, 5.5, 13, 0, 0, 7); ctx.stroke();
  }
  // distant town rooftops — lie 3: one lit window goes dark
  ctx.fillStyle = "#2c2440";
  const roofs = [[268, 392, 74], [336, 372, 88], [418, 396, 70], [482, 376, 84], [556, 400, 60]];
  for (const [rx, ry, rw] of roofs) {
    ctx.fillRect(rx, ry, rw, 528 - ry);
    ctx.beginPath();
    ctx.moveTo(rx - 6, ry);
    ctx.lineTo(rx + rw / 2, ry - 30);
    ctx.lineTo(rx + rw + 6, ry);
    ctx.closePath();
    ctx.fill();
  }
  const winRand = makeRng(seed + 55);
  for (const [rx, ry, rw] of roofs) {
    for (let wy = ry + 16; wy < 500; wy += 30) {
      for (let wx = rx + 10; wx < rx + rw - 12; wx += 24) {
        const lit = winRand() > 0.42;
        const isTarget = Math.abs(wx + 6 - 492) < 13 && Math.abs(wy + 8 - 402) < 16;
        ctx.fillStyle = isTarget
          ? (variant ? "#241d38" : "#ffd98a")
          : lit ? "#ffd98a" : "#241d38";
        rr(ctx, wx, wy, 12, 16, 2);
        ctx.fill();
      }
    }
  }
  // guaranteed target window, drawn over the grid
  ctx.fillStyle = variant ? "#241d38" : "#ffd98a";
  rr(ctx, 486, 418, 12, 16, 2);
  ctx.fill();
  // balcony floor + railing
  ctx.fillStyle = "#4a3a34";
  ctx.fillRect(0, 462, 596, 66);
  ctx.strokeStyle = "rgba(0,0,0,.35)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath(); ctx.moveTo(i * 85, 462); ctx.lineTo(i * 85 - 24, 528); ctx.stroke();
  }
  ctx.fillStyle = "#2e2a3e";
  ctx.fillRect(0, 398, 596, 9);
  for (let i = 0; i < 16; i++) ctx.fillRect(14 + i * 38, 407, 6, 58);
  ctx.fillRect(0, 458, 596, 7);
  // owl on the railing — lie 2: its eyes close
  ctx.fillStyle = "#7a5a3e";
  ctx.beginPath(); ctx.ellipse(108, 362, 24, 30, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#a87f52";
  ctx.beginPath(); ctx.ellipse(108, 372, 15, 19, 0, 0, 7); ctx.fill();
  for (const m of [-1, 1]) {
    ctx.fillStyle = "#7a5a3e";
    ctx.beginPath();
    ctx.moveTo(108 + m * 18, 340);
    ctx.lineTo(108 + m * 24, 322);
    ctx.lineTo(108 + m * 6, 334);
    ctx.closePath();
    ctx.fill();
  }
  circle(ctx, 98, 350, 10, "#f4ecd8");
  circle(ctx, 118, 350, 10, "#f4ecd8");
  if (variant) {
    ctx.strokeStyle = "#4a3226";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    for (const ex of [98, 118]) {
      ctx.beginPath(); ctx.arc(ex, 348, 6, 0.2, Math.PI - 0.2); ctx.stroke();
    }
  } else {
    circle(ctx, 98, 350, 4.6, "#263238");
    circle(ctx, 118, 350, 4.6, "#263238");
    circle(ctx, 99.5, 348.5, 1.5, "#fff");
    circle(ctx, 119.5, 348.5, 1.5, "#fff");
  }
  ctx.fillStyle = "#e8a13a";
  ctx.beginPath();
  ctx.moveTo(103, 358); ctx.lineTo(113, 358); ctx.lineTo(108, 365);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#e8a13a";
  ctx.lineWidth = 3.5;
  for (const m of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(108 + m * 10, 392); ctx.lineTo(108 + m * 10, 400); ctx.stroke();
  }
  // chart table with candle + mug
  ctx.fillStyle = "#4a3226";
  rr(ctx, 196, 440, 128, 12, 4); ctx.fill();
  rr(ctx, 206, 452, 10, 42, 3); ctx.fill();
  rr(ctx, 304, 452, 10, 42, 3); ctx.fill();
  ctx.fillStyle = "#e8dcc0";
  rr(ctx, 232, 420, 74, 22, 3); ctx.fill();
  starShape(ctx, 252, 431, 4.5, "#c9a86a");
  starShape(ctx, 282, 429, 3.6, "#8e9cc4");
  candle(ctx, 216, 440, true, 0.9);
  ctx.fillStyle = "#c94f5e";
  rr(ctx, 312, 424, 16, 17, 3); ctx.fill();
  ctx.strokeStyle = "#c94f5e";
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(330, 432, 6, -1.2, 1.2); ctx.stroke();
  // small telescope — lie 7: the lens cap goes on
  ctx.save();
  ctx.translate(420, 392);
  ctx.rotate(-0.55);
  const tube2 = ctx.createLinearGradient(0, -14, 0, 14);
  tube2.addColorStop(0, "#d9b878");
  tube2.addColorStop(1, "#7d5c28");
  ctx.fillStyle = tube2;
  rr(ctx, -18, -13, 128, 26, 11); ctx.fill();
  ctx.fillStyle = "#5d4030";
  rr(ctx, 86, -16, 26, 32, 7); ctx.fill();
  circle(ctx, 112, 0, 11, variant ? "#37474f" : "#9fd8f0");
  if (!variant) circle(ctx, 115, -3, 4, "#e8f7ff");
  ctx.restore();
  ctx.strokeStyle = "#3e2c20";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  for (const [dx, dy] of [[-40, 92], [4, 96], [44, 90]]) {
    ctx.beginPath(); ctx.moveTo(420, 398); ctx.lineTo(420 + dx, 398 + dy); ctx.stroke();
  }
  circle(ctx, 420, 398, 10, "#c9a86a");
  // potted herbs along the rail
  for (const px of [540, 566]) {
    ctx.fillStyle = "#a8562f";
    ctx.beginPath();
    ctx.moveTo(px - 15, 462); ctx.lineTo(px + 15, 462);
    ctx.lineTo(px + 11, 490); ctx.lineTo(px - 11, 490);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#43a05f";
    ctx.lineWidth = 3.5;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(px, 462);
      ctx.quadraticCurveTo(px + i * 7, 444, px + i * 11, 436 + Math.abs(i) * 4);
      ctx.stroke();
    }
  }
}

// ---- the three scenes, in play order ------------------------------------

export const SCENES = [
  {
    name: "The Star-Chart Room",
    sub: "Saturn, a telescope, and seven quiet lies",
    diffs: SCENE1_DIFFS,
    paint: paintStarChartRoom,
  },
  {
    name: "The Orrery Hall",
    sub: "A brass solar system, slightly out of true",
    diffs: SCENE2_DIFFS,
    paint: paintOrreryHall,
  },
  {
    name: "The Comet Balcony",
    sub: "Dawn, a comet, and an owl who saw everything",
    diffs: SCENE3_DIFFS,
    paint: paintCometBalcony,
  },
];
