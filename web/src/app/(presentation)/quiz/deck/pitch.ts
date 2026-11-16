import type { Formation, Role } from "@/presentation/content";

// Shared pitch geometry and drawing for the three games. Positions are in
// pitch units: x 0-100 across, y 0-100 from your own goal line to theirs.
// The pitch is drawn upright (you attack upwards) so it fits a phone.

export const YELLOW = "#FFD200";
export const WHITE = "#FFFFFF";
export const RED = "#E5484D";
export const LINE = "#4D4D4D";
export const MUTED = "#A3A3A3";

// A real pitch is 68 m wide and 105 m long.
export const PITCH_WIDTH_M = 68;
export const PITCH_LENGTH_M = 105;

export type Point = { x: number; y: number };
export type Player = Point & { role: Role; mine: boolean };

export type View = {
  toPx: (point: Point) => [number, number];
  fromPx: (px: number, py: number) => Point;
  unit: number;
};

export function createView(width: number, height: number, pad = 14): View {
  const unit = Math.min((width - pad * 2) / PITCH_WIDTH_M, (height - pad * 2) / PITCH_LENGTH_M);
  const left = (width - PITCH_WIDTH_M * unit) / 2;
  const top = (height - PITCH_LENGTH_M * unit) / 2;
  return {
    unit,
    toPx: ({ x, y }) => [
      left + (x / 100) * PITCH_WIDTH_M * unit,
      top + (1 - y / 100) * PITCH_LENGTH_M * unit,
    ],
    fromPx: (px, py) => ({
      x: ((px - left) / (PITCH_WIDTH_M * unit)) * 100,
      y: (1 - (py - top) / (PITCH_LENGTH_M * unit)) * 100,
    }),
  };
}

export function drawPitch(ctx: CanvasRenderingContext2D, view: View) {
  const [x0, y0] = view.toPx({ x: 0, y: 100 });
  const [x1, y1] = view.toPx({ x: 100, y: 0 });
  const m = view.unit;
  const midX = (x0 + x1) / 2;
  const midY = (y0 + y1) / 2;

  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1;
  ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
  ctx.beginPath();
  ctx.moveTo(x0, midY);
  ctx.lineTo(x1, midY);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(midX, midY, 9.15 * m, 0, Math.PI * 2);
  ctx.stroke();
  // Penalty and goal areas at both ends.
  for (const [edge, direction] of [
    [y0, 1],
    [y1, -1],
  ] as const) {
    ctx.strokeRect(midX - 20.16 * m, edge, 40.32 * m, 16.5 * m * direction);
    ctx.strokeRect(midX - 9.16 * m, edge, 18.32 * m, 5.5 * m * direction);
  }
}

export function drawPlayer(
  ctx: CanvasRenderingContext2D,
  view: View,
  point: Point,
  colour: string,
  radius = 1.5,
) {
  const [px, py] = view.toPx(point);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(px, py, Math.max(4, radius * view.unit), 0, Math.PI * 2);
  ctx.fill();
}

// Your team as given; the opponent mirrored so they attack downwards.
export function lineUp(mine: Formation, theirs: Formation): Player[] {
  return [
    ...mine.spots.map(([x, y, role]) => ({ x, y, role, mine: true })),
    ...theirs.spots.map(([x, y, role]) => ({ x: 100 - x, y: 100 - y, role, mine: false })),
  ];
}

export function metres(a: Point, b: Point) {
  return Math.hypot(((a.x - b.x) / 100) * PITCH_WIDTH_M, ((a.y - b.y) / 100) * PITCH_LENGTH_M);
}

// Small deterministic generator, so everyone sees the same demo data.
export function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

// How a team stands: how wide its wide players are, and how high the whole
// team sits (-1 deep, 0 normal, 1 high). Positions always derive from the
// formation plus this, so the same stance always gives the same picture.
export type Stance = { width: "base" | "tuck" | "wide"; depth: number };

const WIDE_ROLES: readonly Role[] = ["wide", "fb"];

// `forward` is +1 for your team and -1 for the opponent, who attack downwards.
export function place(player: Player, stance: Stance, forward: number): Point {
  if (player.role === "gk") {
    return { x: player.x, y: player.y };
  }
  let { x, y } = player;
  if (WIDE_ROLES.includes(player.role)) {
    const fromCentre = x - 50;
    if (stance.width === "tuck") {
      x = 50 + fromCentre * 0.45;
    } else if (stance.width === "wide") {
      x = 50 + Math.sign(fromCentre || 1) * 43;
      y += 9 * forward;
    }
  }
  return { x, y: clamp(y + stance.depth * 10 * forward, 4, 96) };
}

// Where the play is at a given minute: -1 deep in your half, +1 deep in theirs.
function depthAt(minute: number) {
  return (
    (Math.sin(minute * 0.37 + 1) +
      0.6 * Math.sin(minute * 0.91 + 2.3) +
      0.3 * Math.sin(minute * 2.1)) /
    1.9
  );
}

const BALL_SEGMENT = 0.4;

// Who has the ball in a given stretch of the match. Possession follows the
// play, and the ball goes to someone near where the play is.
function carrierIn(base: Player[], segment: number) {
  const random = seeded(segment * 7919 + 13);
  const depth = depthAt(segment * BALL_SEGMENT);
  const mine = depth + (random() - 0.5) * 0.9 > 0;
  const focus = 50 + depth * 32;
  let best = 0;
  let bestScore = Number.POSITIVE_INFINITY;
  base.forEach((player, i) => {
    if (player.mine !== mine) {
      return;
    }
    const score = Math.abs(player.y - focus) + random() * 30;
    if (score < bestScore) {
      bestScore = score;
      best = i;
    }
  });
  return best;
}

// The ball: with its carrier, or travelling to the next one at the start of
// each stretch. `players` are the positions at that same minute.
export function ballAt(base: Player[], players: Player[], minute: number) {
  const segment = Math.floor(minute / BALL_SEGMENT);
  const carrier = carrierIn(base, segment);
  const previous = segment > 0 ? carrierIn(base, segment - 1) : carrier;
  const travelled = Math.min(1, (minute / BALL_SEGMENT - segment) / 0.35);
  const from = players[previous];
  const to = players[carrier];
  return {
    carrier: travelled >= 1 ? carrier : null,
    mine: players[carrier].mine,
    point: { x: from.x + (to.x - from.x) * travelled, y: from.y + (to.y - from.y) * travelled },
  };
}

export function drawBall(ctx: CanvasRenderingContext2D, view: View, point: Point) {
  const [px, py] = view.toPx(point);
  const radius = Math.max(3, 0.75 * view.unit);
  ctx.fillStyle = "#0D0D0D";
  ctx.beginPath();
  ctx.arc(px, py, radius + 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = YELLOW;
  ctx.beginPath();
  ctx.arc(px, py, radius, 0, Math.PI * 2);
  ctx.fill();
}

// Position of every player at a given minute of the simulated match. A pure
// function of time, so fast-forwarding and scrubbing need no stored state.
export function positionsAt(base: Player[], minute: number): Player[] {
  const depth = depthAt(minute);
  const side = (Math.sin(minute * 0.53 + 0.4) + 0.5 * Math.sin(minute * 1.37 + 1.9)) / 1.5;

  return base.map((player, i) => {
    if (player.role === "gk") {
      return { ...player, x: player.x + side * 3, y: player.y + depth * 2 };
    }
    // Each player wanders a little around their place in the shape.
    const wanderX = Math.sin(minute * (0.8 + (i % 5) * 0.21) + i * 1.7) * 3.2;
    const wanderY = Math.sin(minute * (0.6 + (i % 7) * 0.17) + i * 2.9) * 3.6;
    // Both teams follow the play; a team squeezes up when it attacks.
    const stretch = player.mine ? 1 + depth * 0.12 : 1 - depth * 0.12;
    const own = player.mine ? player.y : 100 - player.y;
    const shifted = own * stretch + (player.mine ? depth : -depth) * 13;
    const y = player.mine ? shifted : 100 - shifted;
    return {
      ...player,
      x: clamp(player.x + side * 7 + wanderX, 3, 97),
      y: clamp(y + wanderY, 3, 97),
    };
  });
}
