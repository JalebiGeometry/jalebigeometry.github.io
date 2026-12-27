import type { View } from '../../site';
import { IRON, ORANGE, SLATE, WHITE, residentAt, type Character, type Pack } from './characters';
import { IDENTITY, apply, format, invert, warpFor, type Matrix, type Point } from './math';

export type Scene = {
  matrix: Matrix; // what space looks like now
  target: Matrix; // where it is going
  pack: Pack;
  view: View;
  /** How far the celebration of an arrival has run, from 0 to 1. */
  cheer?: number;
};

const LINE = '#5C6673';
const AXIS = '#AEB6C0';
export const MONO = '"JetBrains Mono", "Fira Code", monospace';
export const HEAD = 'Montserrat, Futura, sans-serif';

/** Half the width of the window onto space, in grid units. */
const RANGE = 2.75;

const paths = new Map<string, Path2D>();
function path(d: string) {
  let p = paths.get(d);
  if (!p) paths.set(d, (p = new Path2D(d)));
  return p;
}

/** Draws a character at a point in pixels. `m` warps it and has y pointing up. */
export function drawCharacter(ctx: CanvasRenderingContext2D, character: Character, x: number, y: number, scale: number, m: Matrix = IDENTITY) {
  ctx.save();
  ctx.translate(x, y);
  ctx.transform(m.a * scale, -m.b * scale, -m.c * scale, m.d * scale, 0, 0);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const part of character) {
    const p = path(part.d);
    if (part.fill) {
      ctx.fillStyle = part.fill;
      ctx.fill(p);
    }
    if (part.stroke) {
      ctx.strokeStyle = part.stroke;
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

/** Draws the window onto space, `size` pixels square, with its top left corner at the origin. */
export function drawScene(ctx: CanvasRenderingContext2D, size: number, scene: Scene) {
  const { matrix } = scene;
  const unit = size / 2 / RANGE;
  const thin = Math.max(size / 400, 1);
  const at: Place = (p) => ({ x: size / 2 + p.x * unit, y: size / 2 - p.y * unit });

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, size, size);
  ctx.clip();
  ctx.fillStyle = IRON;
  ctx.fillRect(0, 0, size, size);

  // Space at rest.
  ctx.strokeStyle = SLATE;
  ctx.lineWidth = thin;
  ctx.setLineDash([unit / 20, unit / 14]);
  strokeGrid(ctx, IDENTITY, Math.ceil(RANGE), at);
  ctx.setLineDash([]);

  // Space as it is now. A shrunken grid needs more lines to fill the window.
  const inverse = invert(matrix);
  const needed = inverse ? RANGE * Math.SQRT2 * Math.hypot(inverse.a, inverse.b, inverse.c, inverse.d) : 12;
  ctx.strokeStyle = LINE;
  ctx.lineWidth = thin * 1.2;
  strokeGrid(ctx, matrix, Math.min(24, Math.ceil(needed)), at);

  if (scene.view === 'numbers') drawAxesAndVectors(ctx, size, scene, unit, thin, at);
  else drawResidents(ctx, scene, unit, at);
  ctx.restore();
}

function drawResidents(ctx: CanvasRenderingContext2D, { matrix, target, pack, cheer = 1 }: Scene, unit: number, at: Place) {
  const k = unit / 80; // characters are designed for 80 pixels per grid unit
  const warp = warpFor(matrix, pack.upright, pack.upright ? 0.4 : 0.06, pack.upright ? 3 : 40);
  const leadWarp = warpFor(matrix, pack.upright, 0.5, 1.9);

  const place = (p: Point, shape = warp) => {
    const { art, size = 1 } = residentAt(pack, p);
    const q = at(apply(matrix, p));
    // Everyone jumps for joy, starting beside the centre and spreading outwards.
    const t = Math.min(1, Math.max(0, cheer * 1.6 - Math.hypot(p.x, p.y) * 0.2));
    const hop = Math.abs(Math.sin(t * Math.PI * 2)) * (1 - t) * 26 * k;
    drawCharacter(ctx, art, q.x, q.y - hop, k * size, shape);
  };
  const isLead = (x: number, y: number) => (x === 1 && y === 0) || (x === 0 && y === 1);

  for (let y = 2; y >= -2; y--) {
    for (let x = -2; x <= 2; x++) if ((x || y) && !isLead(x, y)) place({ x, y });
  }

  // The places the two unit vectors are going to, and a trace of who lived there.
  const homes = [
    { p: { x: target.c, y: target.d }, colour: WHITE, radius: 34 },
    { p: { x: target.a, y: target.b }, colour: ORANGE, radius: 29 },
  ];
  for (const { p, colour, radius } of homes) {
    const q = at(p);
    const { art, size = 1 } = residentAt(pack, p);
    ctx.globalAlpha = 0.4;
    drawCharacter(ctx, art, q.x, q.y, k * size);
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(q.x, q.y, radius * k, 0, 2 * Math.PI);
    ctx.strokeStyle = colour;
    ctx.lineWidth = 3 * k;
    ctx.setLineDash([7 * k, 7 * k]);
    ctx.stroke();
    ctx.setLineDash([]);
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

  const leads = [
    { p: { x: 0, y: 1 }, colour: WHITE },
    { p: { x: 1, y: 0 }, colour: ORANGE },
  ];
  const unwarp = invert(leadWarp);
  for (const { p, colour } of leads) {
    const tip = apply(matrix, p);
    const distance = Math.hypot(tip.x, tip.y);
    // Stop short of the character, whose edge moves as it stretches.
    const back = unwarp && apply(unwarp, tip);
    const edge = back ? (25 * distance) / Math.hypot(back.x, back.y) : 0;
    const reach = distance - (edge + 5) / 80;
    if (reach > 0.12) drawArrow(ctx, at({ x: 0, y: 0 }), at({ x: (tip.x / distance) * reach, y: (tip.y / distance) * reach }), colour, 5 * k);
  }
  place({ x: 0, y: 0 });
  for (const { p } of leads) place(p, leadWarp);
}

function drawAxesAndVectors(ctx: CanvasRenderingContext2D, size: number, { matrix }: Scene, unit: number, thin: number, at: Place) {
  const origin = at({ x: 0, y: 0 });
  const small = Math.max(size / 34, 12);

  // The axes stay put, like the paper that space moves over.
  drawArrow(ctx, { x: 0, y: origin.y }, { x: size - thin * 2, y: origin.y }, AXIS, thin * 1.5);
  drawArrow(ctx, { x: origin.x, y: size }, { x: origin.x, y: thin * 2 }, AXIS, thin * 1.5);

  /** Centred text that covers the lines behind it. */
  const write = (text: string, x: number, y: number, colour: string) => {
    const width = ctx.measureText(text).width + small * 0.4;
    ctx.fillStyle = IRON;
    ctx.fillRect(x - width / 2, y - small * 0.7, width, small * 1.4);
    ctx.fillStyle = colour;
    ctx.fillText(text, x, y);
  };

  ctx.font = `400 ${small}px ${MONO}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  for (const i of [-2, -1, 1, 2]) {
    write(format(i), at({ x: i, y: 0 }).x, origin.y + small * 1.1, AXIS);
    write(format(i), origin.x - small * 1.1, at({ x: 0, y: i }).y, AXIS);
  }
  ctx.font = `700 ${small * 1.4}px ${HEAD}`;
  write('X', size - small, origin.y + small * 1.3, WHITE);
  write('Y', origin.x - small * 1.3, small, WHITE);

  const vectors = [
    { rest: { x: 0, y: 1 }, colour: WHITE },
    { rest: { x: 1, y: 0 }, colour: ORANGE },
  ];
  // Where each unit vector began.
  ctx.globalAlpha = 0.7;
  for (const { rest, colour } of vectors) {
    ctx.setLineDash([unit / 14, unit / 9]);
    drawArrow(ctx, origin, at(rest), colour, unit / 30);
    ctx.setLineDash([]);
  }
  ctx.globalAlpha = 1;
  for (const { rest, colour } of vectors) drawArrow(ctx, origin, at(apply(matrix, rest)), colour, unit / 14);

  // Each tip carries its own column of the matrix.
  ctx.font = `700 ${small * 1.1}px ${MONO}`;
  const tips = vectors.map(({ rest, colour }) => {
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
      text, colour, half,
      x: Math.min(size - half, Math.max(half, p.x + out.x * (half + small * 0.4))),
      y: Math.min(size - small, Math.max(small, p.y - out.y * small * 1.5)),
    };
  });
  const [second, first] = tips;
  // Keep the two labels apart when both arrows point the same way.
  const overlap = small * 1.6 - Math.abs(first.y - second.y);
  if (overlap > 0 && Math.abs(first.x - second.x) < first.half + second.half) {
    const lower = first.y >= second.y ? first : second;
    const upper = lower === first ? second : first;
    lower.y = Math.min(size - small, lower.y + overlap);
    upper.y = Math.max(small, lower.y - small * 1.6);
  }
  for (const { text, x, y, colour } of tips) write(text, x, y, colour);
}
