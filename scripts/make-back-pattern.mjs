// Generates src/lib/print/back-pattern.ts. Run by hand: node scripts/make-back-pattern.mjs
// The app never runs this. The output is committed, so the card backs never change by accident.
//
// Two backs are built from the La Matatena jack icon (la-matatena/.github/assets/matatena-icon.svg):
//   colour: filled jacks in four sizes and four purples, scattered on brand purple
//   line:   a sparser scatter of outlined jacks with a hand-drawn wobble, black on white,
//           with a few small solid jacks and the bouncing balls of the game, each with a dotted trail
// Both are point-symmetric about the card centre, so a back looks the same upside down.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const JACK_PATH =
  "M32.6 46.9C32.6 46.9 32.5 47.0 32.5 47.0C31.8 47.3 31.5 47.7 31.2 48.4C30.1 50.9 30.0 53.1 31.2 55.5C31.7 56.6 32.1 57.5 33.3 58.0C33.6 58.1 34.1 58.3 34.3 58.6C34.9 60.0 36.3 60.0 37.4 59.7C38.6 59.4 39.8 59.1 41.0 58.7C41.4 58.5 41.5 58.0 41.8 57.6C44.2 55.9 45.3 52.8 44.5 49.9C43.8 47.4 41.8 45.6 39.4 45.1L37.3 37.4C40.9 38.2 44.1 38.8 44.3 38.5C44.3 38.4 44.3 38.4 44.4 38.3L45.7 38.6C46.4 40.9 48.2 42.7 50.6 43.4C51.3 44.0 52.3 43.9 53.1 43.7C54.3 43.4 55.6 43.1 56.7 42.7C57.2 42.5 57.3 41.8 57.8 41.4C58.4 40.9 58.6 39.9 59.1 39.3C60.2 37.8 60.0 36.5 59.5 35.1C59.3 34.3 59.1 33.6 58.7 32.9C58.7 32.6 58.6 32.3 58.5 32.1C58.3 31.7 57.8 31.5 57.4 31.3C56.5 30.5 55.5 29.9 54.3 29.7C52.1 29.1 49.9 29.7 48.2 31.0C47.8 31.2 47.6 31.4 47.4 31.7L38.9 29.7C38.9 29.6 38.9 29.5 39.0 29.4L39.3 29.0C39.4 29.0 39.4 29.0 39.4 29.0C39.4 29.1 39.5 29.0 39.5 29.0C39.6 28.8 39.7 28.7 39.8 28.6L40.0 28.3C40.6 27.8 41.3 27.5 41.6 26.7L41.6 26.7C42.3 26.3 42.8 25.6 43.4 25.1L44.0 24.5C44.0 24.4 44.0 24.3 44.0 24.2L44.4 23.8C44.4 23.8 47.9 16.2 47.0 15.4C46.2 14.6 39.3 19.0 39.3 19.0L38.9 19.4C38.6 19.6 38.4 19.8 38.1 20.1C37.3 20.9 36.5 21.8 35.8 22.6L34.8 23.7C34.8 23.7 34.8 23.7 34.7 23.7C34.3 24.0 34.0 24.3 33.7 24.7L31.3 16.2C31.6 15.9 31.9 15.5 32.1 15.1C33.4 14.6 33.5 13.2 33.4 12.2C33.4 11.9 33.3 11.7 33.3 11.5C33.3 10.8 33.3 10.0 33.1 9.3C33.0 9.3 33.0 9.2 33.0 9.1C33.0 8.8 32.9 8.5 32.8 8.2C32.8 8.0 32.5 7.8 32.3 7.5C31.6 6.4 30.6 5.6 29.5 5.0C27.9 3.7 26.3 4.0 24.6 4.5C24.6 4.5 24.6 4.5 24.6 4.5C24.6 4.5 24.5 4.5 24.5 4.6C24.4 4.6 24.4 4.6 24.3 4.6C24.1 4.7 23.9 4.7 23.6 4.8C23.6 4.8 23.5 4.8 23.5 4.8C23.0 4.8 22.7 4.7 22.4 4.8C21.8 5.1 21.5 5.9 21.2 6.5C19.5 8.3 18.7 10.9 19.4 13.4C19.5 13.6 19.5 13.7 19.6 13.9C19.6 14.1 19.7 14.4 19.7 14.6C19.7 14.9 19.9 15.2 20.0 15.4C20.2 16.2 20.6 16.6 21.3 17.0C22.4 17.7 23.4 18.1 24.5 18.4L26.8 26.5C26.5 26.5 26.1 26.5 25.7 26.5C25.3 26.5 25.0 26.0 24.6 26.2C23.9 25.7 23.1 25.7 22.4 25.5C22.0 25.4 21.6 25.3 21.2 25.1C21.0 25.1 20.8 25.0 20.7 25.0C20.2 25.3 19.7 24.9 19.3 24.9C19.0 24.8 18.7 24.8 18.4 24.7C19.0 23.4 18.0 22.4 17.1 21.8C16.0 21.0 14.9 20.3 13.8 19.7C13.3 19.4 12.6 19.7 12.0 19.7C11.7 19.6 11.5 19.7 11.2 19.7C10.6 19.7 10.0 19.9 9.4 20.0C9.4 20.0 9.4 20.0 9.4 20.0C7.5 20.2 6.6 21.2 5.8 22.5C5.4 23.1 5.0 23.8 4.8 24.5C4.5 24.7 4.3 25.0 4.2 25.2C4.0 25.7 4.2 26.2 4.4 26.7C4.3 29.9 6.4 32.9 9.7 33.6C9.7 33.6 9.7 33.6 9.7 33.6C9.9 33.8 10.2 33.8 10.4 33.9C11.2 34.2 11.7 34.2 12.5 34.0C14.2 33.5 15.6 32.7 16.6 31.6L18.5 32.1C18.8 32.3 19.1 32.4 19.5 32.5C20.1 32.7 20.7 32.7 21.1 33.1C21.3 33.2 21.7 33.1 22.0 33.1C22.1 33.1 22.3 33.1 22.3 33.0L22.8 33.1C23.2 33.6 23.8 33.7 24.4 33.9C24.6 33.9 24.7 33.9 24.9 34.0C24.8 34.0 24.8 34.0 24.8 34.1L24.4 34.4C24.2 34.7 24.0 34.9 23.8 35.1L22.9 36.0C22.8 36.1 22.8 36.1 22.7 36.1C22.2 36.4 22.1 36.7 22.0 37.0L19.6 39.5L19.6 39.5C19.6 39.5 16.1 47.1 16.9 47.9C17.8 48.7 24.5 44.4 24.6 44.4L24.6 44.4L25.9 43.1C26.0 43.0 26.1 43.0 26.3 42.9C26.5 42.8 26.8 42.7 26.8 42.6C27.1 42.0 27.5 41.8 27.9 41.4C28.4 41.0 28.9 40.4 29.2 39.9C29.6 39.5 29.9 39.2 30.3 38.8L32.6 46.9Z";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const BACKGROUND = "#8367c7";
// The pattern is laid out for a card with 2 mm of bleed, which is more than the 1.5 mm the sheet uses.
const W = 63.5 + 4, H = 88.9 + 4;

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

/**
 * Scatters jacks in the top half, largest first, keeping centres apart, then mirrors them.
 * `taken` is jacks that are already on the card. `blocked` says where else a jack may not go.
 * Only the new jacks are returned.
 */
function scatter(seed, tiers, spacing, taken = [], blocked = () => false) {
  const rnd = rng(seed);
  const placed = [...taken];
  const clear = (x, y, size) =>
    !blocked(x, y, size) &&
    placed.every((p) => Math.hypot(p.x - x, p.y - y) > (p.size + size) * spacing && Math.hypot(-p.x - x, -p.y - y) > (p.size + size) * spacing) &&
    Math.hypot(2 * x, 2 * y) > size * spacing * 2;
  for (const tier of tiers) {
    let made = 0;
    for (let tries = 0; tries < 6000 && made < tier.n; tries++) {
      const x = (rnd() - 0.5) * (W + tier.size * 0.6);
      const y = -rnd() * (H / 2 + tier.size * 0.3);
      if (!clear(x, y, tier.size)) continue;
      placed.push({ x, y, size: tier.size, angle: rnd() * 360, tier });
      made++;
    }
  }
  return placed.slice(taken.length).flatMap((j) => [j, { ...j, x: -j.x, y: -j.y, angle: j.angle + 180 }]);
}

/** Blends a colour over the background, so the PDF needs no transparency. */
function blend(hex, alpha) {
  const parse = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [f, b] = [parse(hex), parse(BACKGROUND)];
  return "#" + f.map((v, i) => Math.round(alpha * v + (1 - alpha) * b[i]).toString(16).padStart(2, "0")).join("");
}

/** Bends every point of the path with a smooth wave, so an outline looks drawn by hand. */
function wobble(d, seed) {
  const rnd = rng(seed);
  const waves = Array.from({ length: 3 }, () => ({ kx: 0.12 + rnd() * 0.22, ky: 0.12 + rnd() * 0.22, px: rnd() * 6.28, py: rnd() * 6.28, a: 0.35 + rnd() * 0.45 }));
  return d.replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, (_, xs, ys) => {
    const x = +xs, y = +ys;
    let dx = 0, dy = 0;
    for (const w of waves) {
      dx += w.a * Math.sin(w.ky * y + w.px);
      dy += w.a * Math.sin(w.kx * x + w.py);
    }
    return `${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`;
  });
}

const round = (n, digits) => +n.toFixed(digits);
const norm = (angle) => round(((angle % 360) + 360) % 360, 1);

export function build(jackPath) {
  const color = scatter(20261130, [
    { size: 19, n: 4, fill: "#6a4fb3", opacity: 1 },
    { size: 11, n: 14, fill: "#9f85e3", opacity: 0.9 },
    { size: 6, n: 40, fill: "#d5c7f7", opacity: 0.75 },
    { size: 3.4, n: 60, fill: "#ffffff", opacity: 0.6 },
  ], 0.47).map((j) => ({ x: round(j.x, 2), y: round(j.y, 2), size: j.size, angle: norm(j.angle), color: blend(j.tier.fill, j.tier.opacity) }));

  const linePaths = [11, 23, 37, 53].map((seed) => wobble(jackPath, seed));
  const lineRnd = rng(99);
  // The large jacks go first, then the balls and their trails, then the small jacks around both.
  const large = scatter(4711, [
    { size: 20, n: 3 },
    { size: 12, n: 7 },
  ], 0.56);
  const dots = bounces(large);
  const onDot = (x, y, size) => dots.some((d) => Math.hypot(d.x - x, d.y - y) < size * 0.5 + d.r + 0.8);
  const small = scatter(815, [
    { size: 7, n: 10 },
    { size: 4, n: 9, filled: true },
  ], 0.56, large, onDot);
  const half = [...large, ...small];
  // Twins share a variant, so the back stays point-symmetric.
  const line = [];
  for (let i = 0; i < half.length; i += 2) {
    const variant = Math.floor(lineRnd() * linePaths.length);
    for (const j of [half[i], half[i + 1]]) {
      line.push({ x: round(j.x, 2), y: round(j.y, 2), size: j.size, angle: norm(j.angle), variant, filled: Boolean(j.tier.filled) });
    }
  }
  return { color, linePaths, line, dots };
}

const BALL_RADIUS = 2.2;
/** A ball is kept only if at least this many dots of its trail are clear and on the card. */
const MIN_TRAIL = 9;
const BALLS_PER_HALF = 3;
/** One hop of a bouncing ball: its length and its height, in millimetres. */
const HOP = { length: 9, height: 5 };

/**
 * The balls of the game of jacks, each with a dotted trail of the bounces that
 * brought it there. A ball is an outlined circle. A trail is solid dots that
 * shrink with distance. A ball is placed only where it and most of its trail
 * are clear of the jacks given, of the other balls and trails, and of the card
 * edge. Everything is placed in the top half and mirrored, like the jacks.
 */
function bounces(jacks) {
  const rnd = rng(2024);
  const clearOfJacks = (x, y, margin) => jacks.every((j) => Math.hypot(j.x - x, j.y - y) > j.size * 0.5 + margin);
  const balls = [];
  const clearOfBalls = (x, y, margin) =>
    balls.every((b) => Math.hypot(b.x - x, b.y - y) > margin && Math.hypot(-b.x - x, -b.y - y) > margin);

  const dots = [];
  const clearOfDots = (x, y, margin) =>
    dots.every((d) => Math.hypot(d.x - x, d.y - y) > d.r + margin && Math.hypot(-d.x - x, -d.y - y) > d.r + margin);
  const onCard = (x, y) => Math.abs(x) < 63.5 / 2 - 2 && Math.abs(y) < 88.9 / 2 - 2;

  for (let tries = 0; tries < 40000 && balls.length < BALLS_PER_HALF; tries++) {
    const x = (rnd() - 0.5) * (W - 10);
    const y = -2 - rnd() * (H / 2 - 8);
    // The ball is at the top of a hop. The trail runs back along the hops before it.
    const heading = rnd() * 2 * Math.PI;
    if (!clearOfJacks(x, y, BALL_RADIUS + 0.8) || !clearOfBalls(x, y, 16) || !clearOfDots(x, y, BALL_RADIUS + 0.8)) continue;

    const along = { x: Math.cos(heading), y: Math.sin(heading) };
    // "Up" is the side of the path that points to the top of the card.
    const up = along.x > 0 ? { x: along.y, y: -along.x } : { x: -along.y, y: along.x };
    const trail = [];
    // Checked against the other trails only: dots of one trail sit close together.
    for (let k = 1; k <= 11; k++) {
      const t = 0.5 + k * 0.17;
      const lift = HOP.height * (Math.abs(Math.sin(Math.PI * t)) - 1);
      const dx = x - along.x * (t - 0.5) * HOP.length + up.x * lift;
      const dy = y - along.y * (t - 0.5) * HOP.length + up.y * lift;
      if (Math.hypot(dx - x, dy - y) < BALL_RADIUS + 0.9) continue;
      // The trail stays in the top half, so it never meets its own mirror image.
      if (dy > -1.5 || !onCard(dx, dy)) continue;
      if (!clearOfJacks(dx, dy, 1) || !clearOfBalls(dx, dy, BALL_RADIUS + 0.9) || !clearOfDots(dx, dy, 3.5)) continue;
      trail.push({ x: dx, y: dy, r: round(0.62 - k * 0.028, 2), filled: true });
    }
    if (trail.length < MIN_TRAIL) continue;
    balls.push({ x, y });
    dots.push({ x, y, r: BALL_RADIUS, filled: false }, ...trail);
  }
  return dots.flatMap((d) => [d, { ...d, x: -d.x, y: -d.y }]).map((d) => ({ x: round(d.x, 2), y: round(d.y, 2), r: d.r, filled: d.filled }));
}

function emit(jackPath) {
  const { color, linePaths, line, dots } = build(jackPath);
  const rows = (items) => items.map((j) => `  ${JSON.stringify(j).replace(/"(\w+)":/g, "$1: ").replace(/,/g, ", ")},`).join("\n");
  return `// Generated by scripts/make-back-pattern.mjs. Do not edit by hand.

/** The La Matatena jack: one closed outline in a ${64}-unit box. Its shape spans about 56 units. */
export const JACK_PATH =
  "${jackPath}";
export const JACK_BOX = 64;
export const JACK_SPAN = 56;

export const placeJack = (j: { x: number; y: number; size: number; angle: number }) =>
  \`translate(\${j.x} \${j.y}) rotate(\${j.angle}) scale(\${j.size / JACK_SPAN}) translate(\${-JACK_BOX / 2} \${-JACK_BOX / 2})\`;

export const BACK_COLOR = "${BACKGROUND}";
export const LINE_COLOR = "#111111";
/** Stroke width of the line-art jacks, in millimetres. */
export const LINE_WIDTH = 0.3;

/** Position is in millimetres from the card centre. Size is the width of the shape in millimetres. */
export interface ColorJack { x: number; y: number; size: number; angle: number; color: string }
/** A filled line-art jack is solid. The others are outlines. */
export interface LineJack { x: number; y: number; size: number; angle: number; variant: number; filled: boolean }
/** A circle on the line-art back. Outlined is a ball. Filled is a dot of a ball's trail. */
export interface LineDot { x: number; y: number; r: number; filled: boolean }

/** Colour back: ${color.length} filled jacks. */
export const BACK_JACKS: ColorJack[] = [
${rows(color)}
];

/** Line-art back: the jack outline bent four ways, so the jacks look drawn by hand. */
export const LINE_JACK_PATHS: string[] = [
${linePaths.map((p) => `  "${p}",`).join("\n")}
];

/** Line-art back: ${line.length} jacks. The smallest are solid, the rest are outlines. */
export const LINE_JACKS: LineJack[] = [
${rows(line)}
];

/** Line-art back: ${dots.filter((d) => !d.filled).length} bouncing balls and the dotted trails behind them. */
export const LINE_DOTS: LineDot[] = [
${rows(dots)}
];
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = path.join(root, "src/lib/print/back-pattern.ts");
  writeFileSync(out, emit(JACK_PATH));
  const { color, line, dots } = build(JACK_PATH);
  console.log(`wrote ${out}: ${color.length} colour jacks, ${line.length} line jacks, ${dots.length} line dots`);
}
