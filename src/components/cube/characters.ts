/*
 * Pixel characters for the cube's 32 × 32 screen. Each one is original pixel art, drawn a whole pixel at a time (no
 * antialiasing), so it reads as a sprite rather than as light. Every character acts out the same seven states with its
 * own body; a few shared signs (thinking dots, the amber "!", an envelope, sparkles, a red ✕) sit in the top-right
 * corner so a state reads the same on every character.
 */

export type State = "idle" | "working" | "thinking" | "blocked" | "done" | "error" | "message";
type Ctx = CanvasRenderingContext2D;
type Memory = Record<string, number>;
/** Draws one frame. t: seconds; u: seconds since the state began; S: the character's own memory between frames. */
export type Draw = (g: Ctx, t: number, st: State, u: number, S: Memory) => void;

export const STATES: { value: State; label: string }[] = [
  { value: "idle", label: "Idle" }, { value: "working", label: "Working" }, { value: "thinking", label: "Thinking" },
  { value: "blocked", label: "Needs you" }, { value: "done", label: "Done" }, { value: "error", label: "Error" },
  { value: "message", label: "Message" },
];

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
function art(g: Ctx, rows: string[], pal: Record<string, string>, x: number, y: number, a = 1, flip = false) {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const c = pal[row[i] ?? "."];
      if (!c) continue;
      const xx = x + (flip ? row.length - 1 - i : i);
      if (c === "off") off(g, xx, y + j); else px(g, xx, y + j, 1, 1, c, a);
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

/** The shared signs, in the top-right corner (sparkles go all around). */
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
// 1 · Pip: a small robot with a screen for a face and a bulb on its antenna.
// ---------------------------------------------------------------------------------------------------------------------

const pip: Draw = (g, t, st, u, S) => {
  const steel = "#8FA3B8";
  const eye = st === "error" ? RED : st === "blocked" ? AMBER : st === "done" ? PINK : "#5FE8FF";
  let oy = 0, lx = 0, ly = 0;
  if (st === "idle") { oy = step(t, 1.2, 2); [lx, ly] = idleLook(t); }
  if (st === "working") { oy = step(t, 5, 2); ly = 1; lx = [-1, 0, 1, 0][step(t, 4, 4)] ?? 0; }
  if (st === "thinking" || st === "message") { lx = 1; ly = -1; }
  if (st === "blocked") oy = -Math.round(Math.abs(Math.sin(t * Math.PI * 1.4)) * 2);
  if (st === "done") oy = hop(u, 1.4, 3);
  if (st === "error") oy = 1;
  const p = (x: number, y: number, w: number, h: number, c: string, a = 1) => px(g, x, y + oy, w, h, c, a);

  // Antenna and its bulb, which says the state on its own.
  const bulb = st === "idle" || st === "thinking" || st === "message" ? "#5FE8FF" : eye;
  const lit = st === "working" ? (step(t, 8, 2) ? 1 : .3) : st === "blocked" ? (step(t, 4, 2) ? 1 : .35)
    : st === "error" ? (Math.random() < .15 ? .15 : .8) : st === "thinking" ? (step(t, 2, 2) ? 1 : .4) : .55 + .45 * Math.sin(t * 2);
  p(15, 6, 2, 2, steel, .7); p(15, 4, 2, 2, bulb, lit);

  // Head: an outline with a dim screen inside, and ears.
  p(10, 8, 12, 1, steel); p(10, 18, 12, 1, steel); p(9, 9, 1, 9, steel); p(22, 9, 1, 9, steel);
  p(10, 9, 12, 9, steel, .1); p(7, 12, 2, 3, steel, .8); p(23, 12, 2, 3, steel, .8);

  // Eyes and mouth on the screen.
  const shut = (st === "idle" || st === "message") && blinking(S, t);
  for (const ex of [12, 18]) {
    if (st === "done") { p(ex - 1, 13, 1, 1, eye); p(ex, 12, 2, 1, eye); p(ex + 2, 13, 1, 1, eye); }
    else if (st === "error") for (let i = 0; i < 3; i++) { p(ex - 1 + i, 11 + i, 1, 1, eye); p(ex + 1 - i, 11 + i, 1, 1, eye); }
    else if (st === "blocked") p(ex - 1, 11, 3, 4, eye);
    else if (shut) p(ex + lx, 13 + ly, 2, 1, eye);
    else p(ex + lx, 12 + ly, 2, 3, eye);
  }
  if (st === "done") { p(13, 15, 1, 1, eye); p(14, 16, 4, 1, eye); p(18, 15, 1, 1, eye); }
  else if (st === "error") { p(14, 16, 4, 1, eye, .8); p(13, 17, 1, 1, eye, .8); p(18, 17, 1, 1, eye, .8); }
  else if (st === "blocked") p(15, 16, 2, 1, eye);
  else if (st === "working") p(14 + lx, 16, 4, 1, eye, .5);
  else p(14, 16, 4, 1, eye, .6);

  // Body, arms and legs. Working types (arms tap in turn); needs-you waves; done throws both arms up.
  p(14, 19, 4, 1, steel, .6);
  p(11, 20, 10, 1, steel); p(11, 26, 10, 1, steel); p(11, 21, 1, 5, steel); p(20, 21, 1, 5, steel); p(12, 21, 8, 5, steel, .1);
  p(15, 22, 2, 2, bulb, lit * .8);
  const wave = step(t, 4, 2);
  const [la, ra] = st === "working" ? [wave, 1 - wave] : [0, 0];
  if (st === "done") { p(9, 17, 1, 4, steel); p(22, 17, 1, 4, steel); }
  else if (st === "blocked") { p(9, 21, 1, 4, steel); p(22, 16 + wave, 1, 4, steel); }
  else { p(9, 21 + la, 1, 4, steel); p(22, 21 + ra, 1, 4, steel); }
  p(13, 27, 2, 2, steel); p(17, 27, 2, 2, steel);

  signs(g, t, st, "#5FE8FF");
};

// ---------------------------------------------------------------------------------------------------------------------
// 2 · Hoot: an owl. Everything happens in the eyes.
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

const hoot: Draw = (g, t, st, u, S) => {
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

// ---------------------------------------------------------------------------------------------------------------------
// 3 · Puff: a cloud. It rains while it works, flashes lightning when it needs you and makes a rainbow when it is done.
// ---------------------------------------------------------------------------------------------------------------------

const BOLT = ["..AA", ".AA.", "AAAA", "..A.", ".A..", "A..."];
const RAINBOW = ["#FF4A4A", "#FFA238", "#FFE14A", "#5BE37A", "#4FA8FF"];

const puff: Draw = (g, t, st, u, S) => {
  let dx = 0, dy = 0, lx = 0, ly = 0;
  if (st === "idle") { dx = Math.round(Math.sin(t * .6) * 1.5); dy = step(t, 1, 2); [lx, ly] = idleLook(t); }
  if (st === "working") dy = step(t, 3, 2);
  if (st === "thinking" || st === "message") { lx = 1; ly = -1; dy = Math.round(Math.sin(t * 1.5)); }
  if (st === "blocked") dx = step(t, 10, 2) ? 1 : 0;
  if (st === "error") dy = 2;
  const color = st === "error" ? "#7C8696" : "#C7DAFF";

  if (st === "done") {
    const reveal = Math.min(1, u / 1.2) * Math.PI;
    for (let y = 0; y < 21; y++) for (let x = 0; x < 32; x++) {
      const d = Math.hypot(x + .5 - 16, y + .5 - 21), a = Math.atan2(21 - (y + .5), 16 - (x + .5));
      const band = Math.floor(14.5 - d);
      if (band >= 0 && band < 5 && a <= reveal) px(g, x, y, 1, 1, RAINBOW[band], .85);
    }
  }

  const blobs: [number, number, number][] = [[10.5, 18, 4.5], [16, 14.5, 6.2], [21.5, 17.5, 4.8], [16, 19, 5]];
  const inside = (x: number, y: number) => y + .5 <= 22 && blobs.some(([cx, cy, r]) => Math.hypot(x + .5 - cx - dx, y + .5 - cy - dy) <= r);
  for (let y = 4; y < 26; y++) for (let x = 2; x < 30; x++) {
    if (!inside(x, y - dy)) continue;
    const edge = !inside(x - 1, y - dy) || !inside(x + 1, y - dy) || !inside(x, y - 1 - dy) || !inside(x, y + 1 - dy);
    px(g, x, y, 1, 1, color, edge ? 1 : .12);
  }

  const eye = st === "error" ? "#FFB0A8" : WHITE, ey = 16 + dy, xL = 13 + dx, xR = 18 + dx;
  const shut = (st === "idle" || st === "working") && blinking(S, t);
  if (st === "done") for (const x of [xL, xR]) { px(g, x - 1, ey + 1, 1, 1, eye); px(g, x, ey, 1, 1, eye); px(g, x + 1, ey + 1, 1, 1, eye); }
  else if (st === "error") for (const x of [xL, xR]) { px(g, x - 1, ey - 1, 1, 1, eye); px(g, x + 1, ey - 1, 1, 1, eye); px(g, x, ey, 1, 1, eye); px(g, x - 1, ey + 1, 1, 1, eye); px(g, x + 1, ey + 1, 1, 1, eye); }
  else if (shut) for (const x of [xL, xR]) px(g, x, ey + 1, 2, 1, eye);
  else for (const x of [xL, xR]) px(g, x + lx, ey + ly, st === "blocked" ? 2 : 1, st === "blocked" ? 3 : 2, eye);
  if (st !== "error") { px(g, xL - 2, ey + 3, 2, 1, PINK, .6); px(g, xR + 2, ey + 3, 2, 1, PINK, .6); }
  if (st === "done" || st === "idle") px(g, 15 + dx, ey + 3, 2, 1, eye, .8);

  if (st === "working") for (let i = 0; i < 5; i++) {
    const x = 10 + i * 3 + (i % 2), y = 23 + ((t * 12 + i * 3.7) % 9);
    px(g, x, y, 1, 2, "#5FB4FF", 1);
  }
  if (st === "blocked" && step(t, 3, 3) !== 2) art(g, BOLT, { A: AMBER }, 15, 23);
  if (st === "error" && Math.random() < .5) for (let i = 0; i < 3; i++) px(g, 11 + i * 4, 24 + ((t * 6 + i * 2) % 5), 1, 1, "#7C8696", .8);
  signs(g, t, st, WHITE);
};

// ---------------------------------------------------------------------------------------------------------------------
// 4 · Gloop: a slime that squashes and stretches.
// ---------------------------------------------------------------------------------------------------------------------

const gloop: Draw = (g, t, st, u, S) => {
  const base = 28, cx = 16;
  let w = 9.5 + Math.sin(t * 2) * .4, h = 11 - Math.sin(t * 2) * .5, lift = 0, lx = 0, ly = 0;
  if (st === "idle") [lx, ly] = idleLook(t);
  if (st === "working") {
    const k = (t * 2.2) % 1, air = Math.sin(k * Math.PI);
    lift = Math.round(air * 5); w = 9.5 - air * 1.4 + (k < .12 || k > .9 ? 2 : 0); h = 11 + air * 1.5 - (k < .12 || k > .9 ? 2.5 : 0); ly = 1;
  }
  if (st === "thinking" || st === "message") { lx = 1; ly = -1; w = 9.5 + Math.sin(t * 1.2) * .6; }
  if (st === "blocked") { w = 8; h = 14 + Math.sin(t * 9) * .8; lift = step(t, 3, 2); }
  if (st === "done") { lift = -hop(u, 1.1, 6); w = lift ? 8.5 : 11; h = lift ? 12.5 : 9.5; }
  if (st === "error") { w = 12.5; h = 4.2 + Math.sin(t * 1.5) * .3; }
  const color = st === "error" ? "#3F9A56" : "#5BE37A", floor = base - lift;

  const inside = (x: number, y: number) => {
    const fx = (x + .5 - cx) / w, fy = (y + .5 - floor) / h;
    return y + .5 <= floor && fx * fx + fy * fy <= 1;
  };
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    if (!inside(x, y)) continue;
    const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || y + 1.5 > floor;
    px(g, x, y, 1, 1, color, edge ? 1 : .12);
  }
  if (lift > 0) px(g, cx - 3, base, 6, 1, color, .2);  // its shadow on the floor while it is in the air
  if (st !== "error") { px(g, Math.round(cx - w * .55), Math.round(floor - h * .72), 2, 1, WHITE, .9); px(g, Math.round(cx - w * .55), Math.round(floor - h * .72) + 1, 1, 1, WHITE, .6); }

  const ey = Math.round(floor - h * .45), xL = cx - 4, xR = cx + 3;
  const shut = (st === "idle" || st === "thinking") && blinking(S, t);
  if (st === "done") for (const x of [xL, xR]) { px(g, x - 1, ey + 1, 1, 1, EYE); px(g, x, ey, 1, 1, EYE); px(g, x + 1, ey + 1, 1, 1, EYE); }
  else if (st === "error") { px(g, xL - 1, floor - 2, 2, 1, EYE, .7); px(g, xR, floor - 2, 2, 1, EYE, .7); }
  else if (shut) for (const x of [xL, xR]) px(g, x, ey + 1, 2, 1, EYE);
  else for (const x of [xL, xR]) px(g, x + lx, ey + ly, st === "blocked" ? 2 : 1, st === "blocked" ? 3 : 2, EYE);
  if (st === "blocked") px(g, cx - 1, ey + 4, 2, 2, EYE, .8);
  if (st === "error") { const k = (t * 1.4) % 1; px(g, cx + 6, floor + Math.round(k * 3), 1, 1, color, 1 - k); }
  signs(g, t, st, EYE);
};

// ---------------------------------------------------------------------------------------------------------------------
// 5 · Flit: a moth. It says everything with its wings and where it flies.
// ---------------------------------------------------------------------------------------------------------------------

const WING = [
  "..WWW...",
  ".WWWWWW.",
  "WWWSSWWW",
  "WWWSSWWW",
  ".WWWWWWW",
  "...WWWWW",
  "..wwwwww",
  ".wwwswww",
  ".wwwwww.",
  "..www...",
];

const flit: Draw = (g, t, st, u) => {
  let bx = 0, by = 11, frames = [8, 6, 3, 6], fps = 5, antenna = 0;
  if (st === "idle") { bx = Math.round(Math.sin(t * .7) * 2); by = 11 + Math.round(Math.sin(t * 1.3) * 1.5); }
  if (st === "working") { bx = Math.round(Math.cos(t * 2.4) * 6); by = 11 + Math.round(Math.sin(t * 2.4) * 3); fps = 14; }
  if (st === "thinking" || st === "message") { frames = [8]; antenna = step(t, 3, 4) === 0 ? 1 : 0; by = 12; }
  if (st === "blocked") { fps = 16; by = 10 + step(t, 3, 2); }
  if (st === "done") { const a = u * 3; bx = Math.round(Math.sin(a) * 5); by = 10 - Math.round(Math.abs(Math.sin(a)) * 3); fps = 12; }
  if (st === "error") { frames = [3]; by = 17; }
  const tw = frames[step(t, fps, frames.length)] ?? 8;
  const dim = st === "error" ? .5 : 1;
  const pal = { W: "#A98BFF", w: "#7C63D6", S: st === "blocked" ? AMBER : "#FFC857", s: "#FFC857" };
  const spotA = st === "blocked" ? (step(t, 4, 2) ? 1 : .4) : 1;

  for (let row = 0; row < WING.length; row++) for (let c = 0; c < tw; c++) {
    const ch = WING[row]?.[Math.floor(c * 8 / tw)] ?? ".";
    const col = pal[ch as keyof typeof pal];
    if (!col) continue;
    const a = (ch === "S" ? spotA : 1) * dim * (st === "error" ? .8 : 1);
    const droop = st === "error" ? Math.floor((tw - c) / 2) : 0;
    px(g, 15 - tw + c + bx, by + row + droop, 1, 1, col, a);
    px(g, 17 + (tw - 1 - c) + bx, by + row + droop, 1, 1, col, a);
  }
  const body = "#F0DDBB";
  px(g, 15 + bx, by - 1, 2, 2, body, dim); px(g, 15 + bx, by + 1, 2, 8, body, .85 * dim);
  for (let k = 0; k < 3; k += 2) px(g, 15 + bx, by + 3 + k * 2, 2, 1, "#A88E66", dim);
  off(g, 15 + bx, by); off(g, 16 + bx, by);
  const tip = st === "error" ? 1 : -antenna;
  px(g, 14 + bx, by - 2, 1, 1, body, dim); px(g, 13 + bx, by - 3, 1, 1, body, dim); px(g, 12 + bx, by - 4 - tip, 1, 1, body, dim);
  px(g, 17 + bx, by - 2, 1, 1, body, dim); px(g, 18 + bx, by - 3, 1, 1, body, dim); px(g, 19 + bx, by - 4 + (st === "error" ? 1 : 0), 1, 1, body, dim);
  if (st === "working") px(g, 15, 15, 2, 2, "#FFE7A8", .5 + .3 * Math.sin(t * 9));  // the light it circles
  signs(g, t, st, "#F0DDBB");
};

// ---------------------------------------------------------------------------------------------------------------------
// 6 · Sprout: a seedling in a pot with a face. Its leaves are its arms; it flowers when it is done.
// ---------------------------------------------------------------------------------------------------------------------

const POT: [number, number][] = [[10, 21], [10, 21], [11, 20], [11, 20], [12, 19], [12, 19], [12, 19], [13, 18]];
const LEAF = ["GGG..", "GGGG.", ".GGGG"];
const LEAF_UP = ["G....", "GG...", ".GG..", "..GGG"];
const LEAF_FLAT = ["GGGGG"];
const LEAF_DROOP = ["...GG", ".GGG.", "GG..."];

const sprout: Draw = (g, t, st, u, S) => {
  let oy = 0, lx = 0, ly = 0, sway = 0;
  const leafC = st === "error" ? "#9A7A40" : "#62D96B";
  if (st === "idle") { sway = step(t, 1, 2); [lx, ly] = idleLook(t); }
  if (st === "working") oy = -2 - step(t, 4, 2);
  if (st === "thinking" || st === "message") { lx = 1; ly = -1; sway = step(t, .5, 2); }
  if (st === "blocked") oy = -Math.round(Math.abs(Math.sin(t * Math.PI * 1.4)) * 2);
  if (st === "done") oy = hop(u, 1.6, 2);

  // Pot: a bright rim and outline, a dim fill, and the face on the pot.
  const potC = st === "error" ? "#9A5236" : "#E8784A", rimC = st === "error" ? "#B0664A" : "#FF9A68";
  POT.forEach(([x0, x1], i) => {
    const y = 20 + i + oy;
    if (i < 2) { px(g, x0, y, x1 - x0 + 1, 1, rimC, i ? .7 : 1); return; }
    px(g, x0, y, 1, 1, potC); px(g, x1, y, 1, 1, potC); px(g, x0 + 1, y, x1 - x0 - 1, 1, potC, i === POT.length - 1 ? 1 : .14);
  });
  if (st === "working") for (let i = 0; i < 3; i++) px(g, 12 + i * 4 + step(t, 8, 2), 29 + step(t + i * .3, 6, 2), 1, 1, "#B0664A", .6);

  const ey = 23 + oy, shut = (st === "idle" || st === "working") && blinking(S, t);
  for (const x of [13, 18]) {
    if (st === "done") { px(g, x - 1, ey + 1, 1, 1, EYE); px(g, x, ey, 1, 1, EYE); px(g, x + 1, ey + 1, 1, 1, EYE); }
    else if (st === "error") { px(g, x - 1, ey, 1, 1, EYE, .7); px(g, x + 1, ey, 1, 1, EYE, .7); px(g, x, ey + 1, 1, 1, EYE, .7); }
    else if (shut) px(g, x, ey + 1, 1, 1, EYE);
    else px(g, x + lx, ey + ly, 1, st === "blocked" ? 3 : 2, EYE);
  }
  if (st === "done" || st === "idle") px(g, 15, ey + 3, 2, 1, EYE, .7);
  if (st === "blocked") px(g, 15, ey + 3, 2, 1, EYE, 1);

  // Stem and leaves.
  const bend = st === "error" ? 1 : 0;
  px(g, 15, 15 + oy, 1, 5, leafC); px(g, 15 + bend, 13 + oy, 1, 2, leafC);
  const top = 11 + oy;
  if (st === "working") {
    const spin = step(t, 12, 2);
    if (spin) { art(g, LEAF_FLAT, { G: leafC }, 10, top + 2); art(g, LEAF_FLAT, { G: leafC }, 16, top + 2); }
    else { art(g, LEAF, { G: leafC }, 10, top); art(g, LEAF, { G: leafC }, 16, top, 1, true); }
  } else if (st === "blocked" || st === "done") {
    const w = st === "blocked" ? step(t, 4, 2) : 0;
    art(g, LEAF_UP, { G: leafC }, 10, top - 1 - w); art(g, LEAF_UP, { G: leafC }, 16, top - 1 - (1 - w), 1, true);
  } else if (st === "error") {
    art(g, LEAF_DROOP, { G: leafC }, 10 + bend, top + 2); art(g, LEAF_DROOP, { G: leafC }, 16 + bend, top + 2, 1, true);
  } else {
    art(g, LEAF, { G: leafC }, 10, top - sway); art(g, LEAF, { G: leafC }, 16, top - (1 - sway), 1, true);
  }

  // A bud when it needs you; a flower that opens when it is done.
  if (st === "blocked") px(g, 15, 11 + oy, 1, 2, AMBER, step(t, 3, 2) ? 1 : .5);
  if (st === "done") {
    const y = 9 + oy, open = u > .5;
    if (!open) px(g, 15, y + 1, 1, 2, PINK);
    else { px(g, 14, y, 3, 3, PINK, .9); px(g, 15, y - 1, 1, 1, PINK); px(g, 13, y + 1, 1, 1, PINK); px(g, 17, y + 1, 1, 1, PINK); px(g, 15, y + 1, 1, 1, "#FFE14A"); }
  }
  signs(g, t, st, EYE);
};

export const CHARACTERS: { name: string; line: string; draw: Draw }[] = [
  { name: "Pip", line: "a small robot", draw: pip },
  { name: "Hoot", line: "an owl", draw: hoot },
  { name: "Puff", line: "a cloud", draw: puff },
  { name: "Gloop", line: "a slime", draw: gloop },
  { name: "Flit", line: "a moth", draw: flit },
  { name: "Sprout", line: "a seedling in a pot", draw: sprout },
];
