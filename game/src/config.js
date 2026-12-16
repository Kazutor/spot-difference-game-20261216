// config.js — every tunable number of The Star-Chart Room in one place.
// 3 scenes x 7 differences = 21 finds, 90 seconds, 2 hints, -3s per miss.

export const VIEW = { width: 1280, height: 720 };
export const PANELS = [
  { x: 24, y: 118, w: 596, h: 528 },
  { x: 660, y: 118, w: 596, h: 528 },
];

export const RULES = {
  scenes: 3,
  differencesPerScene: 7,
  totalDifferences: 21,
  startSeconds: 90,
  sceneClearBonusSeconds: 12,
  startHints: 2,
  hintPerSceneClear: 1,
  maxHints: 3,
  missPenaltySeconds: 3,
  pointsPerFind: 100,
  streakBonusPerStep: 15,
  streakBonusCap: 75,
  timeBonusPerSecond: 10,
  accuracyBonusMax: 500,
  hintRingSeconds: 2.6,
  sceneClearBannerSeconds: 1.6,
};

export const COLOURS = {
  page: "#10131f",
  ink: "#e8ecff",
  muted: "#93a3cf",
  gold: "#ffb300",
  goldInk: "#1b2030",
  found: "#69f0ae",
  foundBadge: "#00c853",
  miss: "#ef5350",
  hint: "#ffd54f",
  panelEdge: "#070a16",
};

export const TITLE = "The Star-Chart Room";
export const TAGLINE = "Two observatories. Seven lies among the stars.";
