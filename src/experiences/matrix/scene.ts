import { CHARCOAL, IRON, ORANGE, SLATE, WHITE, type Character, type Pack } from './characters';
import type { View } from '../../site';
import { IDENTITY, apply, det, eigen, invert, warpFor, type Matrix, type Point } from './math';

export type Scene = {
  matrix: Matrix; // what space looks like now
  target: Matrix; // where it is going
  pack: Pack;
  strokes: Point[][];
  drawing: boolean;
  probe: Point;
  showDirections: boolean;
  view: View;
  /** Half the width of the window, in grid units. */
  range: number;
  /** How far the celebration of an arrival has run, from 0 to 1. */
  cheer?: number;
};

const LINE = '#5C6673';
const AXIS = '#8B95A1';
export const MONO = '"JetBrains Mono", "Fira Code", monospace';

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

function strokeGrid(ctx: CanvasRenderingContext2D, m: Matrix, reach: number, at: (p: Point) => Point) {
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
  const { matrix, target, pack, strokes, range, view } = scene;
  const unit = size / 2 / range;
  const k = unit / 80; // characters and lines are designed for 80 pixels per grid unit
  const thin = Math.max(size / 400, 1);
  const at = (p: Point): Point => ({ x: size / 2 + p.x * unit, y: size / 2 - p.y * unit });
  const origin = at({ x: 0, y: 0 });

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, size, size);
  ctx.clip();
  ctx.fillStyle = IRON;
  ctx.fillRect(0, 0, size, size);

  // Space at rest.
  ctx.strokeStyle = SLATE;
  ctx.lineWidth = thin;
  ctx.setLineDash([4 * k, 6 * k]);
  strokeGrid(ctx, IDENTITY, Math.ceil(range), at);
  ctx.setLineDash([]);

  // Space as it is now. A shrunken grid needs more lines to fill the window.
  const inverse = invert(matrix);
  const needed = inverse ? range * Math.SQRT2 * Math.hypot(inverse.a, inverse.b, inverse.c, inverse.d) : 12;
  ctx.strokeStyle = LINE;
  ctx.lineWidth = thin * 1.2;
  strokeGrid(ctx, matrix, Math.min(24, Math.ceil(needed)), at);

  if (view === 'numbers') {
    // The unit square: its area is the determinant. White means space has flipped over.
    const corners = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }].map((p) => at(apply(matrix, p)));
    ctx.beginPath();
    corners.forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.closePath();
    ctx.globalAlpha = 0.24;
    ctx.fillStyle = det(matrix) < 0 ? WHITE : ORANGE;
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.strokeStyle = AXIS;
    ctx.lineWidth = thin;
    ctx.beginPath();
    ctx.moveTo(0, origin.y);
    ctx.lineTo(size, origin.y);
    ctx.moveTo(origin.x, 0);
    ctx.lineTo(origin.x, size);
    ctx.stroke();

    if (scene.showDirections) {
      const e = eigen(target);
      if (e.kind === 'real' && e.directions !== 'all') {
        ctx.strokeStyle = WHITE;
        ctx.lineWidth = thin * 2;
        ctx.setLineDash([thin * 8, thin * 7]);
        for (const v of e.directions) {
          const far = range * 1.5;
          const from = at({ x: -v.x * far, y: -v.y * far });
          const to = at({ x: v.x * far, y: v.y * far });
          ctx.beginPath();
          ctx.moveTo(from.x, from.y);
          ctx.lineTo(to.x, to.y);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }
    }
  }

  const warp = warpFor(matrix, pack.upright, pack.upright ? 0.4 : 0.06, pack.upright ? 3 : 40);
  const leadWarp = warpFor(matrix, pack.upright, 0.5, 1.9);
  const cheer = scene.cheer ?? 1;
  const place = (character: Character, p: Point, shape = warp) => {
    const q = at(apply(matrix, p));
    // Everyone jumps for joy, starting beside the centre and spreading outwards.
    const t = Math.min(1, Math.max(0, cheer * 1.6 - Math.hypot(p.x, p.y) * 0.2));
    const hop = Math.abs(Math.sin(t * Math.PI * 2)) * (1 - t) * 26 * k;
    drawCharacter(ctx, character, q.x, q.y - hop, k, shape);
  };

  // The residents step aside for numbers and for the visitor's own drawing.
  const busy = view === 'numbers' || scene.drawing || strokes.length > 0;
  pack.residents.forEach((row, r) => row.forEach((character, c) => {
    if (!character) return;
    const p = { x: c - 2, y: 2 - r };
    if (!busy) return place(character, p);
    const q = at(apply(matrix, p));
    ctx.beginPath();
    ctx.arc(q.x, q.y, 4 * k, 0, 2 * Math.PI);
    ctx.fillStyle = AXIS;
    ctx.fill();
  }));

  ctx.strokeStyle = ORANGE;
  ctx.lineWidth = 7 * k;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const stroke of strokes) {
    ctx.beginPath();
    for (const p of stroke) {
      const q = at(apply(matrix, p));
      ctx.lineTo(q.x, q.y);
    }
    ctx.stroke();
  }

  // The places the two unit vectors are going to.
  const homes = [
    { character: pack.yHome, p: at({ x: target.c, y: target.d }), colour: WHITE },
    { character: pack.xHome, p: at({ x: target.a, y: target.b }), colour: ORANGE },
  ];
  for (const { character, p, colour } of homes) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 29 * k, 0, 2 * Math.PI);
    ctx.fillStyle = CHARCOAL;
    ctx.fill();
    ctx.strokeStyle = colour;
    ctx.lineWidth = 2.5 * k;
    ctx.setLineDash([7 * k, 7 * k]);
    ctx.stroke();
    ctx.setLineDash([]);
    drawCharacter(ctx, character, p.x, p.y, 0.8 * k);
  }

  const leads = [
    { character: pack.y, p: { x: 0, y: 1 }, colour: WHITE },
    { character: pack.x, p: { x: 1, y: 0 }, colour: ORANGE },
  ];
  const w = invert(leadWarp);
  for (const { p, colour } of leads) {
    const tip = apply(matrix, p);
    const distance = Math.hypot(tip.x, tip.y);
    // Stop short of the character, whose edge moves as it stretches.
    const back = w ? apply(w, tip) : null;
    const edge = back ? (25 * distance) / Math.hypot(back.x, back.y) : 0;
    const reach = distance - (edge + 5) / 80;
    if (reach > 0.12) drawArrow(ctx, origin, at({ x: (tip.x / distance) * reach, y: (tip.y / distance) * reach }), colour, 5 * k);
  }
  if (cheer < 1) {
    // Rings spread from both homes.
    const fade = 1 - cheer;
    ctx.lineWidth = 8 * k * fade;
    for (const { p, colour } of homes) {
      ctx.strokeStyle = colour;
      for (const delay of [0, 0.18]) {
        const r = Math.max(0, cheer - delay);
        if (!r) continue;
        ctx.beginPath();
        ctx.arc(p.x, p.y, (30 + 110 * Math.sqrt(r)) * k, 0, 2 * Math.PI);
        ctx.stroke();
      }
    }
  }

  if (!busy) place(pack.centre, { x: 0, y: 0 });
  for (const { character, p } of leads) place(character, p, leadWarp);

  if (view === 'numbers') {
    const v = at(apply(matrix, scene.probe));
    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y);
    ctx.lineTo(v.x, v.y);
    ctx.strokeStyle = AXIS;
    ctx.lineWidth = 2.5 * k;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(v.x, v.y, 10 * k, 0, 2 * Math.PI);
    ctx.fillStyle = CHARCOAL;
    ctx.fill();
    ctx.strokeStyle = WHITE;
    ctx.lineWidth = 4 * k;
    ctx.stroke();

    ctx.font = `400 ${Math.max(size / 42, 11)}px ${MONO}`;
    ctx.fillStyle = '#AEB6C0';
    const pad = size / 90;
    for (let i = -Math.floor(range); i <= Math.floor(range); i++) {
      if (!i) continue;
      const label = String(i).replace('-', '−');
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(label, at({ x: i, y: 0 }).x, size - pad);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, pad, at({ x: 0, y: i }).y);
    }
  }
  ctx.restore();
}

