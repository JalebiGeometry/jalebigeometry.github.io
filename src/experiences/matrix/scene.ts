import type { View } from '../../site';
import { LOGO, residentAt, type Character, type Pack } from './characters';
import { IDENTITY, apply, format, invert, warpFor, type Matrix, type Point } from './math';
import type { Theme } from './theme';

export type Scene = {
  matrix: Matrix; // what space looks like now
  target: Matrix; // where it is going
  pack: Pack;
  view: View;
  /** How far the celebration of an arrival has run, from 0 to 1. */
  cheer?: number;
};

/** A window onto space, in pixels: its size, where the centre of space is, and how long one grid unit is. */
export type Frame = { width: number; height: number; x: number; y: number; unit: number };

export const MONO = '"JetBrains Mono", "Fira Code", monospace';
export const HEAD = 'Montserrat, "Noto Sans", Futura, sans-serif';

/** Half the width of the window on the site, in grid units. */
export const RANGE = 2.75;
/** How far the axes and their labels go, in grid units. */
const AXIS_REACH = 2.45;

/** How much larger the two in the lead are drawn. Shapes also stretch with space. */
const LEAD = { rigid: 1.35, stretchy: 1.1 };

const paths = new Map<string, Path2D>();
function path(d: string) {
  let p = paths.get(d);
  if (!p) paths.set(d, (p = new Path2D(d)));
  return p;
}

/** Draws a character at a point in pixels. `m` warps it and has y pointing up. */
export function drawCharacter(ctx: CanvasRenderingContext2D, character: Character, { tones }: Theme, x: number, y: number, scale: number, m: Matrix = IDENTITY) {
  ctx.save();
  ctx.translate(x, y);
  ctx.transform(m.a * scale, -m.b * scale, -m.c * scale, m.d * scale, 0, 0);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const part of character) {
    const p = path(part.d);
    if (part.fill) {
      ctx.fillStyle = tones[part.fill];
      ctx.fill(p);
    }
    if (part.stroke) {
      ctx.strokeStyle = tones[part.stroke];
      ctx.lineWidth = part.width ?? 2;
      ctx.stroke(p);
    }
  }
  ctx.restore();
}

export function drawArrow(ctx: CanvasRenderingContext2D, from: Point, to: Point, colour: string, width: number) {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  if (length < width * 3) return;
  const ux = (to.x - from.x) / length;
  const uy = (to.y - from.y) / length;
  const head = width * 2;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.moveTo(to.x - head * (ux + uy * 0.8), to.y - head * (uy - ux * 0.8));
  ctx.lineTo(to.x, to.y);
  ctx.lineTo(to.x - head * (ux - uy * 0.8), to.y - head * (uy + ux * 0.8));
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

type Place = (p: Point) => Point;

function strokeGrid(ctx: CanvasRenderingContext2D, m: Matrix, reach: number, at: Place) {
  ctx.beginPath();
  for (let i = -reach; i <= reach; i++) {
    for (const [p, q] of [[{ x: i, y: -reach }, { x: i, y: reach }], [{ x: -reach, y: i }, { x: reach, y: i }]]) {
      const from = at(apply(m, p));
      const to = at(apply(m, q));
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
    }
  }
  ctx.stroke();
}

/** Draws the window onto space, with its top left corner at the origin. */
export function drawScene(ctx: CanvasRenderingContext2D, frame: Frame, theme: Theme, scene: Scene) {
  const { matrix } = scene;
  const { width, height, x, y, unit } = frame;
  const thin = Math.max(unit / 73, 1);
  const at: Place = (p) => ({ x: x + p.x * unit, y: y - p.y * unit });
  const farthest = Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) / unit;

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, height);
  ctx.clip();
  ctx.fillStyle = theme.space;
  ctx.fillRect(0, 0, width, height);

  // Space at rest.
  ctx.strokeStyle = theme.rest;
  ctx.lineWidth = thin;
  ctx.setLineDash([unit / 20, unit / 14]);
  strokeGrid(ctx, IDENTITY, Math.ceil(farthest), at);
  ctx.setLineDash([]);

  // Space as it is now. A shrunken grid needs more lines to fill the window.
  const inverse = invert(matrix);
  const needed = inverse ? farthest * Math.hypot(inverse.a, inverse.b, inverse.c, inverse.d) : 12;
  ctx.strokeStyle = theme.line;
  ctx.lineWidth = thin * 1.2;
  strokeGrid(ctx, matrix, Math.min(30, Math.ceil(needed)), at);

  if (scene.view === 'numbers') drawAxesAndVectors(ctx, frame, theme, scene, thin, at);
  else drawResidents(ctx, theme, scene, unit, at);
  ctx.restore();
}

/** The logo at the centre of space. It never moves or stretches. */
function drawLogo(ctx: CanvasRenderingContext2D, theme: Theme, unit: number, at: Place, size = 1) {
  const { x, y } = at({ x: 0, y: 0 });
  drawCharacter(ctx, LOGO, theme, x, y, (unit / 80) * size);
}

/** Tints the tile between the two unit vectors, to show what happens to one piece of space. */
function tintTile(ctx: CanvasRenderingContext2D, theme: Theme, matrix: Matrix, at: Place) {
  ctx.beginPath();
  for (const corner of [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }]) {
    const p = at(apply(matrix, corner));
    ctx.lineTo(p.x, p.y);
  }
  ctx.fillStyle = theme.tones.orange;
  ctx.globalAlpha = 0.22;
  ctx.fill();
  ctx.globalAlpha = 1;
}

/** Moves two points apart until there is a `gap` between them, so that both can be seen. */
function keepApart(p: Point, q: Point, gap: number): [Point, Point] {
  const distance = Math.hypot(p.x - q.x, p.y - q.y);
  if (distance >= gap) return [p, q];
  // On top of each other they part along the line on which they came together.
  const [ux, uy] = distance > 1e-6 ? [(p.x - q.x) / distance, (p.y - q.y) / distance] : [Math.SQRT1_2, -Math.SQRT1_2];
  const push = (gap - distance) / 2;
  return [{ x: p.x + ux * push, y: p.y + uy * push }, { x: q.x - ux * push, y: q.y - uy * push }];
}

function drawResidents(ctx: CanvasRenderingContext2D, theme: Theme, { matrix, target, pack, cheer = 1 }: Scene, unit: number, at: Place) {
  const { orange, second } = theme.tones;
  const k = unit / 80; // characters are designed for 80 pixels per grid unit
  const warp = pack.rigid ? IDENTITY : warpFor(matrix, 0.06, 40, 2.2);
  const leadWarp = pack.rigid ? IDENTITY : warpFor(matrix, 0.5, 1.9, 2.2);

  const lead = pack.rigid ? LEAD.rigid : LEAD.stretchy;

  tintTile(ctx, theme, matrix, at);

  const place = (p: Point, spot = apply(matrix, p), shape = warp, scale = 1.1) => {
    const { art, size = 1 } = residentAt(pack, p);
    const q = at(spot);
    // Everyone jumps for joy, starting beside the centre and spreading outwards.
    const t = Math.min(1, Math.max(0, cheer * 1.6 - Math.hypot(p.x, p.y) * 0.2));
    const hop = Math.abs(Math.sin(t * Math.PI * 2)) * (1 - t) * 26 * k;
    drawCharacter(ctx, art, theme, q.x, q.y - hop, k * size * scale, shape);
  };
  const isLead = (x: number, y: number) => (x === 1 && y === 0) || (x === 0 && y === 1);

  for (let y = 2; y >= -2; y--) {
    for (let x = -2; x <= 2; x++) if ((x || y) && !isLead(x, y)) place({ x, y });
  }

  // The places the two unit vectors are going to, and a trace of who lived there.
  const shared = target.a === target.c && target.b === target.d;
  const homes = [
    { p: { x: target.c, y: target.d }, colour: second, radius: 34 },
    { p: { x: target.a, y: target.b }, colour: orange, radius: shared ? 28 : 34 },
  ];
  for (const { p, colour, radius } of homes) {
    const q = at(p);
    const { art, size = 1 } = residentAt(pack, p);
    ctx.beginPath();
    ctx.arc(q.x, q.y, radius * k, 0, 2 * Math.PI);
    ctx.fillStyle = theme.space;
    ctx.fill();
    ctx.strokeStyle = colour;
    ctx.lineWidth = 3 * k;
    ctx.setLineDash([7 * k, 7 * k]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 0.6;
    drawCharacter(ctx, art, theme, q.x, q.y, k * size);
    ctx.globalAlpha = 1;
    if (cheer < 1) {
      ctx.lineWidth = 8 * k * (1 - cheer);
      for (const delay of [0, 0.18]) {
        const r = Math.max(0, cheer - delay);
        if (!r) continue;
        ctx.beginPath();
        ctx.arc(q.x, q.y, (30 + 110 * Math.sqrt(r)) * k, 0, 2 * Math.PI);
        ctx.stroke();
      }
    }
  }

  const first = { x: 1, y: 0 };
  const other = { x: 0, y: 1 };
  const [firstSpot, otherSpot] = keepApart(apply(matrix, first), apply(matrix, other), 0.75);
  const leads = [
    { p: other, spot: otherSpot, colour: second },
    { p: first, spot: firstSpot, colour: orange },
  ];
  const unwarp = invert(leadWarp);
  for (const { spot, colour } of leads) {
    const distance = Math.hypot(spot.x, spot.y);
    // Stop short of the character, whose edge moves as it stretches.
    const back = unwarp && apply(unwarp, spot);
    const edge = back ? (25 * lead * distance) / Math.hypot(back.x, back.y) : 0;
    const reach = distance - (edge + 3) / 80;
    if (reach > 0.12) drawArrow(ctx, at({ x: 0, y: 0 }), at({ x: (spot.x / distance) * reach, y: (spot.y / distance) * reach }), colour, 6 * k);
  }
  drawLogo(ctx, theme, unit, at);
  for (const { p, spot } of leads) place(p, spot, leadWarp, lead);
}

function drawAxesAndVectors(ctx: CanvasRenderingContext2D, { width, height, x: middle, unit }: Frame, theme: Theme, { matrix }: Scene, thin: number, at: Place) {
  const { orange, second, dark } = theme.tones;
  const origin = at({ x: 0, y: 0 });
  const end = at({ x: AXIS_REACH, y: AXIS_REACH });
  const small = Math.max(unit * 0.18, 12);

  // The axes stay put, like the paper that space moves over.
  drawArrow(ctx, { x: 0, y: origin.y }, { x: end.x, y: origin.y }, theme.axis, thin * 1.5);
  drawArrow(ctx, { x: origin.x, y: height }, { x: origin.x, y: end.y }, theme.axis, thin * 1.5);

  /** Centred text that covers the lines behind it. */
  const write = (text: string, x: number, y: number, colour: string) => {
    const box = ctx.measureText(text).width + small * 0.4;
    ctx.fillStyle = theme.space;
    ctx.fillRect(x - box / 2, y - small * 0.7, box, small * 1.4);
    ctx.fillStyle = colour;
    ctx.fillText(text, x, y);
  };

  ctx.font = `400 ${small}px ${MONO}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  for (const i of [-2, -1, 1, 2]) {
    write(format(i), at({ x: i, y: 0 }).x, origin.y + small * 1.1, theme.axis);
    write(format(i), origin.x - small * 1.1, at({ x: 0, y: i }).y, theme.axis);
  }
  // Each axis is named in the colour of its unit vector.
  ctx.font = `700 ${small * 1.6}px ${HEAD}`;
  write('X', end.x - small * 0.3, origin.y + small * 1.4, orange);
  write('Y', origin.x + small * 1.4, end.y + small * 0.4, second);

  tintTile(ctx, theme, matrix, at);

  const vectors = [
    { rest: { x: 0, y: 1 }, colour: second, ink: theme.onSecond },
    { rest: { x: 1, y: 0 }, colour: orange, ink: dark },
  ];
  // Where each unit vector began.
  ctx.globalAlpha = 0.7;
  for (const { rest, colour } of vectors) {
    ctx.setLineDash([unit / 14, unit / 9]);
    drawArrow(ctx, origin, at(rest), colour, unit / 30);
    ctx.setLineDash([]);
  }
  ctx.globalAlpha = 1;
  for (const { rest, colour } of vectors) drawArrow(ctx, origin, at(apply(matrix, rest)), colour, unit / 12);
  drawLogo(ctx, theme, unit, at, 0.8);

  // Each tip carries its own column of the matrix.
  const tall = small * 1.8;
  const left = Math.max(0, middle - unit * 2.6);
  const right = Math.min(width, middle + unit * 2.55);
  const top = Math.max(0, end.y - small * 0.4);
  const bottom = Math.min(height, origin.y + unit * RANGE);
  ctx.font = `700 ${small * 1.2}px ${MONO}`;
  const tips = vectors.map(({ rest, colour, ink }) => {
    const tip = apply(matrix, rest);
    const length = Math.hypot(tip.x, tip.y);
    const text = `(${format(tip.x)}, ${format(tip.y)})`;
    const half = ctx.measureText(text).width / 2 + small * 0.5;
    // Beyond the tip. Along an axis that would cover the axis, so there it goes beside the
    // tip: above when the arrow lies flat, and to the right when it stands up.
    let out = length > 0.05 ? { x: tip.x / length, y: tip.y / length } : { x: 0.7, y: 0.7 };
    if (Math.abs(out.y) < 0.2) out = { x: 0, y: 1 };
    else if (Math.abs(out.x) < 0.2) out = { x: 1, y: 0 };
    const p = at(tip);
    return {
      text, colour, ink, half,
      x: Math.min(right - half, Math.max(left + half, p.x + out.x * (half + small * 0.4))),
      y: Math.min(bottom - tall / 2, Math.max(top + tall / 2, p.y - out.y * small * 1.7)),
    };
  });
  const [other, first] = tips;
  // Keep the two labels apart when both arrows point the same way.
  const overlap = tall * 1.1 - Math.abs(first.y - other.y);
  if (overlap > 0 && Math.abs(first.x - other.x) < first.half + other.half) {
    const lower = first.y >= other.y ? first : other;
    const upper = lower === first ? other : first;
    lower.y = Math.min(bottom - tall / 2, lower.y + overlap);
    upper.y = Math.max(top + tall / 2, lower.y - tall * 1.1);
  }
  for (const { text, x, y, half, colour, ink } of tips) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.roundRect(x - half, y - tall / 2, half * 2, tall, small * 0.3);
    ctx.fill();
    ctx.fillStyle = ink;
    ctx.fillText(text, x, y);
  }
}
