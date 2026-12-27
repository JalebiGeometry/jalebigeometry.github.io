// A 2×2 matrix, stored by columns: (a, b) is where the first unit vector lands
// and (c, d) is where the second one lands. y points up.
export type Matrix = { a: number; b: number; c: number; d: number };
export type Point = { x: number; y: number };

export const IDENTITY: Matrix = { a: 1, b: 0, c: 0, d: 1 };

export const det = (m: Matrix) => m.a * m.d - m.b * m.c;

export const apply = (m: Matrix, { x, y }: Point): Point => ({
  x: m.a * x + m.c * y,
  y: m.b * x + m.d * y,
});

export function invert(m: Matrix): Matrix | null {
  const D = det(m);
  if (Math.abs(D) < 1e-3) return null;
  return { a: m.d / D, b: -m.b / D, c: -m.c / D, d: m.a / D };
}

const multiply = (m: Matrix, n: Matrix): Matrix => ({
  a: m.a * n.a + m.c * n.b,
  b: m.b * n.a + m.d * n.b,
  c: m.a * n.c + m.c * n.d,
  d: m.b * n.c + m.d * n.d,
});

const rotation = (angle: number): Matrix => ({
  a: Math.cos(angle), b: Math.sin(angle), c: -Math.sin(angle), d: Math.cos(angle),
});

const mix = (m: Matrix, n: Matrix, t: number): Matrix => ({
  a: m.a + (n.a - m.a) * t,
  b: m.b + (n.b - m.b) * t,
  c: m.c + (n.c - m.c) * t,
  d: m.d + (n.d - m.d) * t,
});

/** The angle of the rotation in m = rotation × stretch. Only meaningful when det(m) ≥ 0. */
const turnOf = (m: Matrix) => Math.atan2(m.b - m.c, m.a + m.d);

/**
 * The matrix part of the way from doing nothing (t = 0) to m (t = 1).
 *
 * Stretches, shears and mirrors go in a straight line, so a point that ends where
 * it began never moves. Turns follow an arc instead, because in a straight line
 * they would shrink space on the way.
 */
export function between(m: Matrix, t: number): Matrix {
  if (t <= 0) return IDENTITY;
  if (t >= 1) return m;
  const D = det(m);
  const half = (m.a + m.d) / 2;
  const discriminant = half * half - D;

  if (discriminant < -1e-9) {
    const size = Math.sqrt(D);
    const angle = Math.acos(Math.max(-1, Math.min(1, half / size)));
    // m = size × (cos(angle) I + sin(angle) J), where J is a quarter turn in skewed axes.
    const s = size * Math.sin(angle);
    const J: Matrix = { a: (m.a - half) / s, b: m.b / s, c: m.c / s, d: (m.d - half) / s };
    const skew = Math.hypot(J.a, J.b, J.c, J.d);
    if (angle <= Math.PI / 2 || skew < 3) {
      const scale = 1 + (size - 1) * t;
      const cos = scale * Math.cos(angle * t);
      const sin = scale * Math.sin(angle * t);
      return { a: cos + sin * J.a, b: sin * J.b, c: sin * J.c, d: cos + sin * J.d };
    }
  }
  if (D > 1e-6 && half < 0) {
    // Close to a half turn: turn and stretch separately.
    const angle = turnOf(m);
    return multiply(rotation(angle * t), mix(IDENTITY, multiply(rotation(-angle), m), t));
  }
  return mix(IDENTITY, m, t);
}

const FLIP: Matrix = { a: -1, b: 0, c: 0, d: 1 };

/** Splits m into a turn, a possible mirror image before it, and a stretch after it. */
function split(m: Matrix) {
  const mirrored = det(m) < 0;
  const plain = mirrored ? multiply(m, FLIP) : m;
  const angle = turnOf(plain);
  return { stretch: multiply(plain, rotation(-angle)), angle, mirrored };
}

/** Keeps a stretch from squeezing anything thinner than `least`, or making it more than `slim` times as long as wide. */
function thicken(stretch: Matrix, thinnest: number, slim: number): Matrix {
  const half = (stretch.a + stretch.d) / 2;
  const root = Math.hypot((stretch.a - stretch.d) / 2, stretch.b);
  const thin = half - root;
  const thick = half + root;
  const least = Math.max(thinnest, thick / slim);
  if (thin >= least) return stretch;
  // The projection onto the thin direction.
  const p = root < 1e-9
    ? { a: 1, b: 0, c: 0, d: 0 }
    : { a: (thick - stretch.a) / (2 * root), b: -stretch.b / (2 * root), c: -stretch.b / (2 * root), d: (thick - stretch.d) / (2 * root) };
  const across = Math.max(thick, least) - thick;
  const along = least - thin;
  return {
    a: stretch.a + along * p.a + across * (1 - p.a),
    b: stretch.b + (along - across) * p.b,
    c: stretch.b + (along - across) * p.c,
    d: stretch.d + along * p.d + across * (1 - p.d),
  };
}

/**
 * How m warps a character standing in space. An upright character stretches with
 * the space around it but does not turn. `least` and `slim` limit how
 * thin it gets, so that it can still be recognised when space is flat.
 */
export function warpFor(m: Matrix, upright: boolean, least: number, slim: number): Matrix {
  const { stretch, angle, mirrored } = split(m);
  const thick = thicken(stretch, least, slim);
  const turned = upright ? thick : multiply(thick, rotation(angle));
  return mirrored ? multiply(turned, FLIP) : turned;
}

export type Eigen =
  | { kind: 'real'; values: [number, number]; directions: Point[] | 'all' }
  | { kind: 'complex'; re: number; im: number };

export function eigen(m: Matrix): Eigen {
  const half = (m.a + m.d) / 2;
  const discriminant = half * half - det(m);
  if (discriminant < -1e-9) return { kind: 'complex', re: half, im: Math.sqrt(-discriminant) };
  const root = Math.sqrt(Math.max(0, discriminant));
  const values: [number, number] = [half + root, half - root];
  if (Math.abs(m.b) < 1e-9 && Math.abs(m.c) < 1e-9 && root < 1e-9) return { kind: 'real', values, directions: 'all' };
  const directions = (root < 1e-6 ? [values[0]] : values).map((value) => {
    // Any non-zero row of (m − value·I) is perpendicular to the direction.
    const first = { x: -m.c, y: m.a - value };
    const second = { x: m.d - value, y: -m.b };
    const v = Math.hypot(first.x, first.y) > Math.hypot(second.x, second.y) ? first : second;
    const length = Math.hypot(v.x, v.y);
    return { x: v.x / length, y: v.y / length };
  });
  return { kind: 'real', values, directions };
}

/** Two decimals at most, with a real minus sign and no "−0". */
export function format(value: number, digits = 2): string {
  const rounded = Number(value.toFixed(digits)) || 0;
  return rounded.toFixed(digits).replace('-', '−');
}
