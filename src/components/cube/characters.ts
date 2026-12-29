/*
 * Hoot, the pixel character for the 32 × 32 LED panel. Original pixel art, drawn a whole pixel at a time (no
 * antialiasing), so it reads as a sprite rather than as light. He acts out seven states with his body; signs (thinking
 * dots, the amber "!", an envelope, sparkles, a red ✕) sit in the top-right corner. Copied from silicon-ui-package's
 * lab, which has more characters.
 */

export type State = "idle" | "working" | "thinking" | "blocked" | "done" | "error" | "message";
type Ctx = CanvasRenderingContext2D;
type Memory = Record<string, number>;
/** Draws one frame. t: seconds; u: seconds since the state began; S: the character's own memory between frames. */
export type Draw = (g: Ctx, t: number, st: State, u: number, S: Memory) => void;

const AMBER = "#FFAA28", RED = "#FF3B2E", PINK = "#FF6FB5", WHITE = "#FFFFFF", EYE = "#FFF3DC";
const clamp = (a: number) => Math.max(0, Math.min(1, a));
const step = (t: number, fps: number, n: number) => Math.floor(t * fps) % n;

/** One block of whole pixels. */
function px(g: Ctx, x: number, y: number, w = 1, h = 1, c = WHITE, a = 1) {
  g.globalAlpha = clamp(a); g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h);
}
/** Turns pixels off (black is an unlit LED). */
const off = (g: Ctx, x: number, y: number, w = 1, h = 1) => px(g, x, y, w, h, "#000", 1);

/** Pixel art from rows of letters; "." is empty, a palette value of "off" turns the pixel off. */
function art(g: Ctx, rows: string[], pal: Record<string, string>, x: number, y: number, a = 1) {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const c = pal[row[i] ?? "."];
      if (!c) continue;
      if (c === "off") off(g, x + i, y + j); else px(g, x + i, y + j, 1, 1, c, a);
    }
  });
}

/** True while the eyes are shut: a blink every 2–5 seconds, 0.14 s long. */
function blinking(S: Memory, t: number) {
  if (S.blinkAt == null || t >= S.blinkAt) { S.blinkTo = t + .14; S.blinkAt = t + 2.2 + Math.random() * 3; }
  return t < (S.blinkTo ?? 0);
}
/** Where idle eyes look: centre, left, right, centre, down, up, each for 1.8 s. */
const idleLook = (t: number): [number, number] => {
  const k = step(t, 1 / 1.8, 6);
  return [[0, 0], [-1, 0], [1, 0], [0, 0], [0, 1], [-1, -1]][k] as [number, number];
};
/** A hop every `every` seconds, `height` pixels high, for "done". */
const hop = (u: number, every: number, height: number) => {
  const k = (u % every) / .5;
  return k < 1 ? -Math.round(Math.sin(k * Math.PI) * height) : 0;
};

const ENVELOPE = ["111111111", "110000011", "101000101", "100101001", "100010001", "111111111"];
const SPARKLES: [number, number][] = [[4, 6], [26, 5], [3, 21], [27, 19], [9, 2], [22, 27]];

/** The signs, in the top-right corner (sparkles go all around). */
function signs(g: Ctx, t: number, st: State, color: string) {
  if (st === "thinking") for (let k = 0; k < 3; k++) px(g, 22 + k * 3, 3, 2, 2, WHITE, step(t, 3, 4) > k ? 1 : .22);
  if (st === "blocked") { const a = step(t, 3, 2) ? 1 : .45; px(g, 27, 2, 2, 5, AMBER, a); px(g, 27, 8, 2, 2, AMBER, a); }
  if (st === "message") art(g, ENVELOPE, { 1: color }, 21, 2 + step(t, 2.5, 2), .95);
  if (st === "error") {
    const a = step(t, 2, 2) ? 1 : .35;
    for (let i = 0; i < 3; i++) { px(g, 26 + i, 2 + i, 1, 1, RED, a); px(g, 28 - i, 2 + i, 1, 1, RED, a); }
  }
  if (st === "done") SPARKLES.forEach(([x, y], i) => {
    const k = Math.sin(t * 4 + i * 1.9);
    if (k < .2) return;
    px(g, x, y, 1, 1, PINK, 1);
    if (k > .65) { px(g, x - 1, y, 1, 1, PINK, .55); px(g, x + 1, y, 1, 1, PINK, .55); px(g, x, y - 1, 1, 1, PINK, .55); px(g, x, y + 1, 1, 1, PINK, .55); }
  });
}

// ---------------------------------------------------------------------------------------------------------------------
// Hoot: an owl. Everything happens in the eyes.
// ---------------------------------------------------------------------------------------------------------------------

const OWL = [
  "..D..........D..",
  "..DD........DD..",
  "..DBD......DBD..",
  "..DBBBBBBBBBBD..",
  ".DBBBBBBBBBBBBD.",
  ".DBBBBBBBBBBBBD.",
  ".DBBBBBBBBBBBBD.",
  ".DBBBBBBBBBBBBD.",
  ".DBBBBBBBBBBBBD.",
  ".DBBBBBBBBBBBBD.",
  ".DBBFFFFFFFFBBD.",
  ".DBFFvFFvFFvFBD.",
  ".DBFFFFFFFFFFBD.",
  ".DBFvFFvFFvFFBD.",
  "..DBFFFFFFFFBD..",
  "..DDBBBBBBBBDD..",
  "....YY....YY....",
];
const DISC = [".WWW.", "WWWWW", "WWWWW", "WWWWW", ".WWW."];

export const hoot: Draw = (g, t, st, u, S) => {
  const dim = st === "error" ? .5 : 1;
  const pal = { D: "#7A4E2A", B: "#A66A36", F: "#E2B47A", v: "#7A4E2A", Y: AMBER };
  let oy = 0, lx = 0, ly = 0;
  if (st === "idle") { [lx, ly] = idleLook(t); oy = step(t, .5, 2) && step(t, 4, 4) === 0 ? 1 : 0; }
  if (st === "working") ly = 1;
  if (st === "thinking" || st === "message") { lx = 1; ly = -1; }
  if (st === "blocked") oy = -Math.round(Math.abs(Math.sin(t * Math.PI * 1.6)) * 2);
  if (st === "done") oy = hop(u, 1.2, 2);
  if (st === "error") oy = 1;
  const X = 8, Y = 9 + oy;

  // Wings out to the sides when it is excited.
  const flap = step(t, 6, 2);
  if (st === "blocked" || st === "done") {
    const wy = Y + 7 - (st === "done" ? 3 : flap * 2);
    px(g, X - 1, wy, 2, 5, pal.D, dim); px(g, X - 2, wy + 1, 1, 3, pal.B, dim);
    px(g, X + 15, wy, 2, 5, pal.D, dim); px(g, X + 17, wy + 1, 1, 3, pal.B, dim);
  }
  art(g, OWL, pal, X, Y, dim);

  // Eyes: white discs with dark pupils (pupils are unlit LEDs), lids for a blink.
  const white = st === "error" ? "#BFB6A6" : EYE;
  const shut = (st === "idle" || st === "working" || st === "message") && blinking(S, t);
  for (const [cx, i] of [[X + 4, 0], [X + 11, 1]] as const) {
    const ex = cx - 2, ey = Y + 4;
    if (st === "done") {
      for (const [dx, dy] of [[-2, 2], [-1, 1], [0, 0], [1, 1], [2, 2]] as const) px(g, cx + dx, ey + 1 + dy, 1, 1, white);
      continue;
    }
    if (shut) { px(g, ex, ey + 2, 5, 1, pal.D); continue; }
    art(g, DISC, { W: white }, ex, ey, dim);
    if (st === "thinking" && i === 0) { px(g, ex, ey, 5, 2, pal.B); px(g, ex, ey + 2, 5, 1, pal.D); }
    if (st === "error") for (let k = 0; k < 3; k++) { off(g, cx - 1 + k, ey + 1 + k); off(g, cx + 1 - k, ey + 1 + k); }
    else if (st === "blocked") off(g, cx, ey + 2);
    else off(g, cx + lx - (lx > 0 ? 1 : 0), ey + 1 + ly + (ly < 0 ? 1 : 0), 2, 2);
  }
  px(g, X + 7, Y + 8, 2, 1, AMBER, dim); px(g, X + 7, Y + 9, 2, 1, AMBER, .6 * dim);

  // Working reads a book held in front of its belly; a page turns every second.
  if (st === "working") {
    px(g, X + 2, Y + 10, 12, 6, "#4F8FE8");
    px(g, X + 3, Y + 11, 4, 4, WHITE, .95); px(g, X + 9, Y + 11, 4, 4, WHITE, .95);
    for (let k = 0; k < 2; k++) { px(g, X + 4, Y + 12 + k * 2, 2, 1, "#4F8FE8", .7); px(g, X + 10, Y + 12 + k * 2, 2, 1, "#4F8FE8", .7); }
    const k = step(t, 6, 6);
    if (k < 3) px(g, X + 12 - k * 2, Y + 10, 1, 5, WHITE);
  }
  signs(g, t, st, EYE);
};
